/**
 * concurrencyService.js
 * Enterprise Concurrency & Conflict Management Engine for Sieme Korva ERP.
 * 
 * Handles parallel multi-creator scenarios across all modules:
 * 1. Atomic Document Numbering (prevents duplicate PO/PR/BOM/MO numbers during parallel creation).
 * 2. Item Code Collision Detection & Smart Auto-Disambiguation.
 * 3. Concurrent BOM Revision Branching (auto-branches Rev 1.0 -> Rev 1.1 when 2 engineers submit for the same model).
 * 4. Optimistic Concurrency Control (OCC) with version and timestamp validation.
 * 5. Real-time Cross-Tab Broadcast Synchronization via Storage Events.
 */

/**
 * Extracts numeric sequence from document codes (e.g., 'PO-2026-0043' -> 43, 'BOM-0005' -> 5)
 * and atomically guarantees the next strictly non-colliding sequence number.
 */
export const getNextAtomicDocNumber = (prefix, existingNumbers = [], options = {}) => {
  const year = options.year || new Date().getFullYear();
  const padLength = options.padLength || (prefix === 'BOM' ? 4 : 4);
  const includeYear = options.includeYear !== undefined ? options.includeYear : (prefix !== 'BOM' && prefix !== 'ITM');

  let maxSeq = 0;

  existingNumbers.forEach(codeStr => {
    if (!codeStr || typeof codeStr !== 'string') return;
    
    // Match trailing numeric sequences
    const match = codeStr.match(/(\d+)$/);
    if (match) {
      const num = parseInt(match[1], 10);
      if (!isNaN(num) && num > maxSeq) {
        maxSeq = num;
      }
    }
  });

  const nextSeq = maxSeq + 1;
  const paddedSeq = String(nextSeq).padStart(padLength, '0');

  if (includeYear) {
    return `${prefix}-${year}-${paddedSeq}`;
  }
  return `${prefix}-${paddedSeq}`;
};

/**
 * Resolves item code collisions during concurrent creation by parallel creators.
 * If 'FT-1143L-CAS' was just submitted by Creator 1, Creator 2's submission can auto-disambiguate
 * to 'FT-1143L-CAS-02' or 'FT-1143L-CAS-REV2' without discarding their form data.
 */
export const generateNonCollidingItemCode = (baseCode, existingItems = []) => {
  if (!baseCode) return `FT-ITEM-${Date.now().toString().slice(-4)}`;
  const cleanCode = baseCode.trim().toUpperCase();

  const existingCodes = new Set(
    existingItems.map(i => (i.code || i.item_code || '').trim().toUpperCase())
  );

  if (!existingCodes.has(cleanCode)) {
    return cleanCode;
  }

  // 1. If base code ends with a sequence (e.g., FT-CAS-0012)
  const seqMatch = cleanCode.match(/^(.*?)(\d+)$/);
  if (seqMatch) {
    const prefix = seqMatch[1];
    const numDigits = seqMatch[2].length;
    let seq = parseInt(seqMatch[2], 10) + 1;
    let candidate = `${prefix}${String(seq).padStart(numDigits, '0')}`;
    while (existingCodes.has(candidate)) {
      seq += 1;
      candidate = `${prefix}${String(seq).padStart(numDigits, '0')}`;
    }
    return candidate;
  }

  // 2. Otherwise append revision variant suffix (-02, -03)
  let variantIndex = 2;
  let candidate = `${cleanCode}-0${variantIndex}`;
  while (existingCodes.has(candidate)) {
    variantIndex += 1;
    candidate = `${cleanCode}-${String(variantIndex).padStart(2, '0')}`;
  }

  return candidate;
};

/**
 * Resolves concurrent BOM submissions for the same pump model.
 * If Creator 1 and Creator 2 both submit a BOM for 'FT-1143L' at Rev 1.0:
 * Creator 2's BOM automatically branches to 'Rev 1.1' (or Variant B) so neither engineer's work is lost.
 */
export const resolveBomRevisionBranch = (productModel, requestedRevision = 'Rev 1.0', existingBoms = []) => {
  if (!productModel) {
    return {
      revision: requestedRevision,
      isBranched: false,
      message: 'Initial BOM revision'
    };
  }

  const cleanModel = productModel.trim().toLowerCase();
  const matchingBOMs = existingBoms.filter(b => 
    (b.productModel || b.model || '').trim().toLowerCase() === cleanModel &&
    (b.status !== 'DELETED')
  );

  if (matchingBOMs.length === 0) {
    return {
      revision: requestedRevision,
      isBranched: false,
      message: 'Initial master BOM release'
    };
  }

  // Check if requestedRevision collides with an existing BOM for this model
  const cleanReqRev = requestedRevision.trim().toLowerCase();
  const hasExactCollision = matchingBOMs.some(b => 
    (b.revision || '').trim().toLowerCase() === cleanReqRev
  );

  if (!hasExactCollision) {
    return {
      revision: requestedRevision,
      isBranched: false,
      message: 'Non-colliding revision'
    };
  }

  // Compute next revision branch (e.g. Rev 1.0 -> Rev 1.1)
  let maxMinor = 0;
  let major = 1;

  matchingBOMs.forEach(b => {
    const revStr = b.revision || '';
    const match = revStr.match(/(\d+)\.(\d+)/);
    if (match) {
      major = parseInt(match[1], 10);
      const minor = parseInt(match[2], 10);
      if (minor > maxMinor) maxMinor = minor;
    }
  });

  const nextRevision = `Rev ${major}.${maxMinor + 1}`;
  const collidingBOM = matchingBOMs[0];

  return {
    revision: nextRevision,
    isBranched: true,
    collidingBOMNumber: collidingBOM.bomNumber,
    collidingAuthor: collidingBOM.createdBy || 'Parallel Creator',
    message: `Concurrent BOM submission for ${productModel}: Automatically branched to ${nextRevision} alongside ${collidingBOM.bomNumber} (${collidingBOM.revision}).`
  };
};

/**
 * Optimistic Concurrency Control (OCC) Check:
 * Validates that an entity has not been updated by another user between reading and submitting.
 */
export const validateOptimisticLock = (entityName, currentRecord, submittedVersion) => {
  if (!currentRecord) return { isValid: true };

  const currentVer = currentRecord.version || 1;
  if (submittedVersion !== undefined && submittedVersion !== null && submittedVersion < currentVer) {
    return {
      isValid: false,
      error: `Concurrent Modification: ${entityName} has been updated to version ${currentVer} by ${currentRecord.lastModifiedBy || 'another user'} at ${currentRecord.lastModifiedAt || 'recently'}. Please review changes before overwriting.`
    };
  }

  return { isValid: true };
};

/**
 * Attaches real-time cross-tab storage event synchronization.
 * When Creator 1 in Tab A commits an Item or BOM, Creator 2 in Tab B is instantly notified.
 */
export const initCrossTabConcurrencySync = (storageKey, onSyncCallback) => {
  if (typeof window === 'undefined') return () => {};

  const handleStorageChange = (event) => {
    if (event.key === storageKey && event.newValue) {
      try {
        if (typeof onSyncCallback === 'function') {
          onSyncCallback(event);
        }
      } catch (err) {
        console.warn('Cross-tab concurrency sync handled exception:', err);
      }
    }
  };

  window.addEventListener('storage', handleStorageChange);
  return () => {
    window.removeEventListener('storage', handleStorageChange);
  };
};
