/**
 * SIEME BEE - Material Requirements Planning (MRP) Core Engine
 * Implements the 12-Step SIEME BEE Execution Sequence, BR-001..BR-043,
 * EX-001..EX-014, Demand-to-Supply Pegging, Batch Segregation & Run Diffing.
 * Strictly SIEME BEE native terminology (no SAP T-codes).
 */

import { hydrateItemMrpFields, INITIAL_MRP_CONFIG, PUMP_PRODUCTION_STAGES } from '../store/mrpSeed.js';

// ============================================================================
// CALENDAR & BACKWARD SCHEDULING HELPERS (BR-035..037, Section 11)
// ============================================================================
export const parseIsoDate = (str) => {
  if (!str) return new Date();
  const s = String(str).slice(0, 10);
  const d = new Date(`${s}T00:00:00`);
  return Number.isNaN(d.getTime()) ? new Date() : d;
};

export const toIsoDate = (d) => {
  const dt = d instanceof Date ? d : parseIsoDate(d);
  return dt.toISOString().slice(0, 10);
};

export const addCalendarDays = (d, days) => {
  const dt = d instanceof Date ? new Date(d.getTime()) : parseIsoDate(d);
  dt.setDate(dt.getDate() + Number(days || 0));
  return dt;
};

export const isWorkingDay = (dateObj, config = INITIAL_MRP_CONFIG) => {
  const d = dateObj instanceof Date ? dateObj : parseIsoDate(dateObj);
  const workingDays = config.workingDays || [1, 2, 3, 4, 5, 6]; // Mon-Sat
  const holidays = new Set(config.holidays || []);
  return workingDays.includes(d.getDay()) && !holidays.has(toIsoDate(d));
};

export const nextWorkingDay = (dateObj, config = INITIAL_MRP_CONFIG) => {
  let d = dateObj instanceof Date ? new Date(dateObj.getTime()) : parseIsoDate(dateObj);
  let guard = 0;
  while (!isWorkingDay(d, config) && guard++ < 30) {
    d = addCalendarDays(d, 1);
  }
  return d;
};

export const minusWorkingDays = (dateObj, workingDaysCount, config = INITIAL_MRP_CONFIG) => {
  let d = dateObj instanceof Date ? new Date(dateObj.getTime()) : parseIsoDate(dateObj);
  let remaining = Math.max(0, Math.round(Number(workingDaysCount || 0)));
  let guard = 0;
  while (remaining > 0 && guard++ < 730) {
    d = addCalendarDays(d, -1);
    if (isWorkingDay(d, config)) {
      remaining -= 1;
    }
  }
  return d;
};

export const buildHorizonPeriods = (config = INITIAL_MRP_CONFIG) => {
  const horizonMonths = Math.min(6, Math.max(1, Number(config.horizonMonths || 6)));
  const start = parseIsoDate(config.fromDate || '2026-10-01');
  const startYear = start.getFullYear();
  const startMonth = start.getMonth();
  const months = [];
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  for (let i = 0; i < horizonMonths; i++) {
    const dt = new Date(startYear, startMonth + i, 1);
    const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
    months.push({
      key,
      label: `${monthNames[dt.getMonth()]} ${dt.getFullYear()}`,
      short: monthNames[dt.getMonth()],
      startDate: `${key}-01`,
      index: i
    });
  }
  return months;
};

// ============================================================================
// STEP 1: MASTER DATA VALIDATION (BR-001..008, TC-024)
// ============================================================================
export const validateItemMaster = (rawItem, boms = [], vendors = []) => {
  const it = hydrateItemMrpFields(rawItem);
  const errors = [];
  const code = (it.code || it.item_code || '').toUpperCase();

  if (!code) errors.push({ code: 'EX-005', message: 'Missing unique item code' });
  if (!it.isActive || String(it.status || '').toUpperCase() === 'OBSOLETE' || String(it.status || '').toUpperCase() === 'BLOCKED') {
    errors.push({ code: 'EX-011', message: `Item ${code} is inactive/obsolete (${it.status || 'INACTIVE'})` });
  }
  if (!['MRP', 'Reorder', 'Manual', 'Excluded'].includes(it.planningMethod)) {
    errors.push({ code: 'EX-005', message: `Invalid planning method "${it.planningMethod}"` });
  }
  if (!it.uom) {
    errors.push({ code: 'EX-005', message: 'Base UOM is mandatory' });
  }
  if (it.purchaseUom && it.purchaseUom !== it.uom && !(Number(it.uomConversionFactor) > 0)) {
    errors.push({ code: 'EX-005', message: `Invalid UOM conversion factor from ${it.purchaseUom} to ${it.uom}` });
  }

  if (it.planningMethod === 'Excluded') {
    return { item: it, errors, excluded: true };
  }

  if (it.procurementType === 'Make') {
    const hasApprovedBom = (boms || []).some(
      (b) =>
        ((b.parentItemCode || b.itemCode || b.parentItemId || '').toUpperCase() === code ||
          (b.parentItemId && b.parentItemId === it.id)) &&
        String(b.status || '').toUpperCase() === 'APPROVED' &&
        (b.components || []).length > 0
    );
    if (!hasApprovedBom) {
      errors.push({ code: 'EX-005', message: `Make item ${code} has no approved effective BOM (BR-001)` });
    }
    if (!(Number(it.manufacturingLeadTimeDays) > 0)) {
      errors.push({ code: 'EX-006', message: `Manufacturing lead time missing or zero for ${code}` });
    }
  }

  if (it.procurementType === 'Buy') {
    const supCode = (it.preferredSupplier || '').toUpperCase();
    const vendorObj = (vendors || []).find(
      (v) =>
        (v.code || v.partner_code || v.id || '').toUpperCase() === supCode ||
        (v.name || v.partner_name || '').toUpperCase() === supCode
    );
    if (!it.preferredSupplier) {
      errors.push({ code: 'EX-005', message: `Buy item ${code} has no preferred supplier configured (BR-002)` });
    } else if (vendorObj && String(vendorObj.status || vendorObj.partner_status || '').toUpperCase() === 'BLOCKED') {
      errors.push({ code: 'EX-005', message: `Preferred supplier ${it.preferredSupplier} is blocked` });
    }
    if (!(Number(it.procurementLeadTimeDays) > 0)) {
      errors.push({ code: 'EX-006', message: `Procurement lead time missing or zero for ${code}` });
    }
  }

  if (it.procurementType === 'Subcontract') {
    if (!it.preferredSubcontractor && !it.subcontractProcess) {
      errors.push({ code: 'EX-005', message: `Subcontract item ${code} lacks subcontractor/process (BR-003)` });
    }
    if (!(Number(it.jobWorkLeadTimeDays) > 0)) {
      errors.push({ code: 'EX-006', message: `Job work lead time missing or zero for ${code}` });
    }
  }

  if (it.procurementType === 'Both') {
    const hasBom = (boms || []).some(
      (b) =>
        ((b.parentItemCode || b.itemCode || b.parentItemId || '').toUpperCase() === code ||
          (b.parentItemId && b.parentItemId === it.id)) &&
        String(b.status || '').toUpperCase() === 'APPROVED' &&
        (b.components || []).length > 0
    );
    if (!hasBom && !it.preferredSupplier) {
      errors.push({ code: 'EX-005', message: `Dual-source item ${code} requires an approved BOM or preferred supplier` });
    }
  }

  if (it.planningMethod === 'Reorder' && !(Number(it.reorderLevel) > 0)) {
    errors.push({ code: 'EX-005', message: `Reorder level missing for Reorder-planned item ${code}` });
  }
  if (it.lotSizingMethod === 'Fixed' && !(Number(it.fixedLotSize) > 0)) {
    errors.push({ code: 'EX-005', message: `Fixed lot size must be > 0 for Fixed lot procedure (${code})` });
  }
  if (it.lotSizingMethod === 'Multiple' && !(Number(it.orderMultiple) >= 1)) {
    errors.push({ code: 'EX-005', message: `Order multiple / rounding value must be >= 1 (${code})` });
  }
  if (it.lotSizingMethod === 'Period' && !(Number(it.periodMonths) >= 1)) {
    errors.push({ code: 'EX-005', message: `Period months must be >= 1 for Period lot sizing (${code})` });
  }
  if (Number(it.maxOrderQty) > 0 && Number(it.moq) > Number(it.maxOrderQty)) {
    errors.push({ code: 'EX-005', message: `MOQ (${it.moq}) exceeds Max Order Qty (${it.maxOrderQty})` });
  }

  return { item: it, errors, excluded: false };
};

export const validateUomConversion = (qty, fromUom, toUom, conversionFactor = 1) => {
  if (!fromUom || !toUom) return { valid: false, error: 'Missing UOM for conversion (TC-024)' };
  if (String(fromUom).toUpperCase() === String(toUom).toUpperCase()) {
    return { valid: true, convertedQty: Number(qty || 0) };
  }
  const factor = Number(conversionFactor);
  if (!Number.isFinite(factor) || factor <= 0) {
    return { valid: false, error: `Invalid UOM conversion factor (${conversionFactor}) from ${fromUom} to ${toUom}` };
  }
  return { valid: true, convertedQty: Number(qty || 0) * factor };
};

// ============================================================================
// STEP 2: INVENTORY AVAILABILITY & BATCH SEGREGATION (BR-009..012, BR-022..034)
// ============================================================================
export const computeInventorySnapshot = (state, config = INITIAL_MRP_CONFIG) => {
  const items = (state.items || []).map(hydrateItemMrpFields);
  const compIds = state.componentIdentities || [];
  const okstReleases = state.okstReleases || [];
  const rjstRecords = state.rjstRecords || [];
  const qcInspections = state.qcInspections || [];
  const grns = state.grns || [];
  const jwDispatches = state.jobWorkDispatches || [];
  const jwReturns = state.jobWorkReturns || [];
  const jwMOs = state.jwManufacturingOrders || [];
  const manufacturingOrders = state.manufacturingOrders || [];
  const purchaseOrders = state.purchaseOrders || [];
  const manualPlanned = state.mrpManualPlanned || [];
  const proposals = state.mrpProposals || [];

  const byItem = {};
  const batchAllocations = [];
  const jobWorkSupplies = [];

  const ensureItemBucket = (code) => {
    const key = String(code || '').toUpperCase();
    if (!byItem[key]) {
      byItem[key] = {
        itemCode: key,
        usableStock: 0,
        qualityHoldStock: 0,
        rejectedStock: 0,
        blockedStock: 0,
        scrapStock: 0,
        jobWorkerStock: 0,
        reservedStock: 0,
        openPoQty: 0,
        pendingCeoPoQty: 0,
        pendingCeoPoRefs: [],
        openMoQty: 0,
        expectedJwReturnQty: 0,
        batches: [],
        scheduledReceipts: []
      };
    }
    return byItem[key];
  };

  // Seed buckets for all items
  const itemsByCode = new Map();
  items.forEach((it) => {
    const code = (it.code || it.item_code || '').toUpperCase();
    itemsByCode.set(code, it);
    const b = ensureItemBucket(code);
    b.unitRate = Number(it.standardCost ?? it.rate ?? 0);
  });

  // 1. Discrete piece identities (componentIdentities) -> Batch-wise FIFO tracking with Expiry & Value
  const todayIso = toIsoDate(new Date());
  const batchMap = new Map();
  compIds.forEach((c) => {
    const code = (c.itemCode || c.item_code || '').toUpperCase();
    if (!code) return;
    const bucket = ensureItemBucket(code);
    const itObj = itemsByCode.get(code);
    const supplierBatch = c.batchNumber || c.supplierBatchNo || 'SUP-BATCH-01';
    const grnBatch = c.grnNumber || c.grnId || 'GRN-INIT';
    const warehouse = c.warehouseId || config.warehouse || 'WH-BLR-01';
    const rack = c.currentRack || c.custodyLocation || 'STORES_RACK';
    const receivedDate = String(c.receivedDate || c.createdAt || '2026-10-01').slice(0, 10);
    const expiryDate = c.expiryDate ? String(c.expiryDate).slice(0, 10) : '';
    const isExpired = Boolean(expiryDate && expiryDate < todayIso);

    let stockStatus = 'AVAILABLE';
    const qStatus = String(c.qualityStatus || c.quality_status || '').toUpperCase();
    const custody = String(c.custodyLocation || '').toUpperCase();
    const lifecycle = String(c.lifecycleStatus || '').toUpperCase();

    if (lifecycle === 'CONSUMED' || lifecycle === 'DISPATCHED' || lifecycle === 'SOLD') return;
    if (isExpired) {
      stockStatus = 'EXPIRED';
      bucket.blockedStock += 1;
    } else if (qStatus === 'RJST' || custody.includes('RED') || custody === 'QUARANTINE_RED') {
      stockStatus = 'REJECTED';
      bucket.rejectedStock += 1;
    } else if (custody === 'SCRAP' || lifecycle === 'SCRAPPED') {
      stockStatus = 'SCRAP';
      bucket.scrapStock += 1;
    } else if (custody === 'JOB_WORKER' || custody === 'SUBCON' || lifecycle === 'JOB_WORK') {
      stockStatus = 'JOB_WORKER';
      bucket.jobWorkerStock += 1;
    } else if (qStatus === 'QC_PENDING' || custody === 'STAGING-INWARD' || custody === 'QC_HOLD' || custody === 'QUARANTINE') {
      stockStatus = 'QUALITY_HOLD';
      bucket.qualityHoldStock += 1;
    } else if (qStatus === 'BLOCKED') {
      stockStatus = 'BLOCKED';
      bucket.blockedStock += 1;
    } else {
      stockStatus = 'AVAILABLE';
      bucket.usableStock += 1;
    }

    const bKey = `${code}|${supplierBatch}|${grnBatch}|${stockStatus}`;
    const unitRate = Number(itObj?.standardCost ?? itObj?.rate ?? 0);
    if (!batchMap.has(bKey)) {
      batchMap.set(bKey, {
        itemCode: code,
        warehouse,
        location: rack,
        supplierBatchNo: supplierBatch,
        grnBatchNo: grnBatch,
        receivedDate,
        expiryDate,
        isExpired,
        unitRate,
        stockValue: 0,
        qty: 0,
        status: stockStatus,
        countedInMrp: !isExpired && (stockStatus === 'AVAILABLE' || (Boolean(config.includeQualityHold) && stockStatus === 'QUALITY_HOLD'))
      });
    }
    const batchEntry = batchMap.get(bKey);
    batchEntry.qty += 1;
    batchEntry.stockValue = Math.round(batchEntry.qty * unitRate * 100) / 100;
  });

  // 2. Bulk OKST / RJST / Pending QC if not already represented by discrete serials
  okstReleases.forEach((o) => {
    const code = (o.itemCode || o.item_code || '').toUpperCase();
    if (!code) return;
    const bucket = ensureItemBucket(code);
    const hasDiscreteAvailable = [...batchMap.values()].some(
      (b) => b.itemCode === code && b.status === 'AVAILABLE'
    );
    const qty = Number(o.releasedQty ?? o.releasedQuantity ?? o.released_qty ?? 0);
    if (!hasDiscreteAvailable && qty > 0) {
      bucket.usableStock += qty;
      const unitRate = Number(bucket.unitRate || 0);
      const grnDate = String(o.grnDate || o.receivedDate || o.releaseDate || o.createdAt || '').slice(0, 10);
      const expiryDate = o.expiryDate ? String(o.expiryDate).slice(0, 10) : '';
      batchMap.set(`${code}|${o.batchNumber || o.releaseNo || o.id}|${o.grn_id || o.id}|AVAILABLE`, {
        itemCode: code,
        warehouse: o.warehouse_id || config.warehouse || 'WH-BLR-01',
        location: o.releaseLocation || o.release_location || 'STORES_RACK',
        supplierBatchNo: o.batchNumber || o.releaseNo || o.id,
        grnBatchNo: o.grn_id || o.releaseNo || o.id,
        grnDate,
        expiryDate,
        isExpired: Boolean(expiryDate && expiryDate < todayIso),
        qty,
        unitRate,
        stockValue: Math.round(qty * unitRate * 100) / 100,
        status: 'AVAILABLE',
        countedInMrp: true
      });
    }
  });

  rjstRecords.forEach((r) => {
    const code = (r.itemCode || r.item_code || '').toUpperCase();
    if (!code) return;
    const bucket = ensureItemBucket(code);
    const hasDiscreteRjst = [...batchMap.values()].some(
      (b) => b.itemCode === code && b.status === 'REJECTED'
    );
    const qty = Number(r.rejectedQty ?? r.rejected_qty ?? r.qty ?? 0);
    if (!hasDiscreteRjst && qty > 0) {
      bucket.rejectedStock += qty;
      const unitRate = Number(bucket.unitRate || 0);
      const grnDate = String(r.grnDate || r.receivedDate || r.rejectedDate || r.createdAt || '').slice(0, 10);
      batchMap.set(`${code}|${r.batchNumber || r.rjst_no || r.id}|${r.grn_id || r.id}|REJECTED`, {
        itemCode: code,
        warehouse: r.warehouse_id || config.warehouse || 'WH-BLR-01',
        location: 'RED-BIN',
        supplierBatchNo: r.batchNumber || r.rjst_no || r.id,
        grnBatchNo: r.grn_id || r.id,
        grnDate,
        expiryDate: '',
        isExpired: false,
        qty,
        unitRate,
        stockValue: Math.round(qty * unitRate * 100) / 100,
        status: 'REJECTED',
        countedInMrp: false
      });
    }
  });

  // Pending GRNs / QC Hold
  grns.forEach((g) => {
    const st = String(g.status || g.qcStatus || '').toUpperCase();
    if (st.includes('PENDING') || st.includes('AWAITING') || st === 'QUARANTINE') {
      const lines = (g.items && g.items.length) ? g.items : [{ item_code: g.itemCode || g.item_code, received_qty: g.receivedQuantity || g.received_qty || 0 }];
      lines.forEach((ln) => {
        const code = (ln.itemCode || ln.item_code || '').toUpperCase();
        if (!code) return;
        const bucket = ensureItemBucket(code);
        const qty = Number(ln.received_qty ?? ln.receivedQuantity ?? 0);
        const hasDiscreteHold = [...batchMap.values()].some(
          (b) => b.itemCode === code && b.status === 'QUALITY_HOLD'
        );
        if (!hasDiscreteHold && qty > 0) {
          bucket.qualityHoldStock += qty;
          const unitRate = Number(bucket.unitRate || 0);
          const grnDate = String(g.grnDate || g.receivedDate || g.createdAt || '').slice(0, 10);
          const expiryDate = ln.expiryDate || g.expiryDate ? String(ln.expiryDate || g.expiryDate).slice(0, 10) : '';
          batchMap.set(`${code}|${g.batchNumber || g.supplierDcNo || g.id}|${g.grnNumber || g.id}|QUALITY_HOLD`, {
            itemCode: code,
            warehouse: g.warehouseId || config.warehouse || 'WH-BLR-01',
            location: g.rackLocation || 'QUARANTINE',
            supplierBatchNo: g.batchNumber || g.supplierDcNo || g.id,
            grnBatchNo: g.grnNumber || g.id,
            grnDate,
            expiryDate,
            isExpired: Boolean(expiryDate && expiryDate < todayIso),
            qty,
            unitRate,
            stockValue: Math.round(qty * unitRate * 100) / 100,
            status: 'QUALITY_HOLD',
            countedInMrp: Boolean(config.includeQualityHold)
          });
        }
      });
    }
  });

  // Fall back to item.currentStock if an item has zero batch records in stores yet
  items.forEach((it) => {
    const code = (it.code || it.item_code || '').toUpperCase();
    const bucket = ensureItemBucket(code);
    const hasAnyBatch = [...batchMap.values()].some((b) => b.itemCode === code && b.status === 'AVAILABLE');
    const baseCurrent = Number(it.currentStock ?? it.current_stock ?? 0);
    if (!hasAnyBatch && baseCurrent > 0) {
      bucket.usableStock += baseCurrent;
      batchMap.set(`${code}|OPENING-SUP|OPENING-${code}|AVAILABLE`, {
        itemCode: code,
        warehouse: it.warehouse || config.warehouse || 'WH-BLR-01',
        location: it.defaultRack || it.assignedRack || 'STORES_RACK',
        supplierBatchNo: `SUP-${code}-INIT`,
        grnBatchNo: `GRN-OPEN-${code}`,
        qty: baseCurrent,
        status: 'AVAILABLE',
        countedInMrp: true
      });
    }
  });

  // 3. Job Worker Custody & Scheduled Returns (BR-022..028)
  jwMOs.forEach((jw) => {
    const st = String(jw.status || '').toUpperCase();
    const code = (jw.outputItemCode || jw.itemCode || '').toUpperCase();
    if (!code || st === 'COMPLETED' || st === 'CLOSED' || st === 'CANCELLED') return;
    const issued = Number(jw.plannedQuantity ?? jw.issuedQty ?? 0);
    // Reconcile against returns
    const linkedReturns = jwReturns.filter(
      (r) => (r.jwMoNumber === jw.moNumber || r.jwMoId === jw.id || r.outputItemCode === code)
    );
    const receivedOk = linkedReturns.reduce((s, r) => s + Number(r.acceptedQty ?? r.receivedQty ?? 0), 0);
    const rejected = linkedReturns.reduce((s, r) => s + Number(r.rejectedQty ?? 0), 0);
    const scrap = linkedReturns.reduce((s, r) => s + Number(r.scrapQty ?? 0), 0);
    const remaining = Math.max(0, issued - receivedOk - rejected - scrap);

    if (remaining > 0) {
      const bucket = ensureItemBucket(code);
      bucket.jobWorkerStock += remaining;
      const isConfirmed = st === 'APPROVED' || st === 'IN_PROGRESS' || st === 'DISPATCHED';
      const expDate = jw.expectedCompletionDate || jw.expectedReturnDate || '';
      if (isConfirmed && (!config.jwConfirmedOnly || st !== 'DRAFT')) {
        bucket.expectedJwReturnQty += remaining;
        bucket.scheduledReceipts.push({
          sourceType: 'JOB_WORK',
          docNo: jw.moNumber || jw.id,
          itemCode: code,
          qty: remaining,
          expectedDate: expDate,
          period: expDate ? expDate.slice(0, 7) : '',
          vendor: jw.vendorName || jw.vendorId || '',
          confirmed: true
        });
      }
      jobWorkSupplies.push({
        jwOrderNo: jw.moNumber || jw.id,
        itemCode: code,
        subcontractor: jw.vendorName || jw.vendorId || 'Subcontractor',
        issued,
        processedOk: receivedOk,
        rejected,
        scrap,
        remaining,
        reconciled: issued === receivedOk + rejected + scrap + remaining,
        expectedReturnDate: expDate,
        confirmed: isConfirmed
      });
    }
  });

  // Also include unreturned DCs if not covered by jwMOs
  jwDispatches.forEach((dc) => {
    const st = String(dc.status || '').toUpperCase();
    if (st === 'RETURNED' || st === 'CLOSED' || st === 'CANCELLED') return;
    (dc.items || []).forEach((ln) => {
      const code = (ln.itemCode || '').toUpperCase();
      if (!code) return;
      const qty = Number(ln.dispatchedQty || ln.qty || 0);
      if (qty > 0) {
        const bucket = ensureItemBucket(code);
        const alreadyTracked = jobWorkSupplies.some((j) => j.jwOrderNo === (dc.jwMoNumber || dc.dcNumber) && j.itemCode === code);
        if (!alreadyTracked) {
          bucket.jobWorkerStock += qty;
          jobWorkSupplies.push({
            jwOrderNo: dc.dcNumber || dc.id,
            itemCode: code,
            subcontractor: dc.vendorName || 'Subcontractor',
            issued: qty,
            processedOk: 0,
            rejected: 0,
            scrap: 0,
            remaining: qty,
            reconciled: true,
            expectedReturnDate: dc.expectedReturnDate || '',
            confirmed: st === 'DISPATCHED' || st === 'APPROVED'
          });
        }
      }
    });
  });

  // 4. Open Purchase Orders as Scheduled Receipts (BR-012)
  // Track PENDING_APPROVAL (awaiting CEO) strictly separately as informational only!
  purchaseOrders.forEach((po) => {
    const st = String(po.status || '').toUpperCase();
    const isPendingCeo = st === 'PENDING_APPROVAL';
    const isApprovedOpen = ['APPROVED', 'SENT_TO_SUPPLIER', 'PARTIALLY_RECEIVED', 'OPEN'].includes(st);
    if (!isApprovedOpen && !isPendingCeo) return;
    const lines = (po.lines && po.lines.length > 0) ? po.lines : (po.items || []);
    lines.forEach((ln) => {
      const code = (ln.itemCode || ln.item_code || '').toUpperCase();
      if (!code) return;
      const ordered = Number(ln.orderedQty ?? ln.qty ?? 0);
      const received = Number(ln.receivedQty ?? 0);
      const openQty = Math.max(0, ordered - received);
      if (openQty <= 0) return;
      const bucket = ensureItemBucket(code);
      if (isPendingCeo) {
        bucket.pendingCeoPoQty += openQty;
        const pRef = po.poNumber || po.id;
        if (pRef && !bucket.pendingCeoPoRefs.includes(pRef)) bucket.pendingCeoPoRefs.push(pRef);
        if (!config.includePendingCeoPos) return;
      }
      const expDate = ln.expectedDeliveryDate || po.expectedDeliveryDate || po.requiredBy || '';
      bucket.openPoQty += openQty;
      bucket.scheduledReceipts.push({
        sourceType: 'PO',
        docNo: po.poNumber || po.id,
        itemCode: code,
        qty: openQty,
        orderDate: (po.poDate || po.orderDate || po.createdAt || '').slice(0, 10),
        expectedDate: expDate,
        requiredDate: ln.requiredDate || po.expectedDeliveryDate || expDate,
        period: expDate ? expDate.slice(0, 7) : '',
        vendor: po.vendorName || ln.supplierName || '',
        confirmed: true
      });
    });
  });

  // 5. Open Manufacturing Orders as Scheduled Receipts for Make items
  manufacturingOrders.forEach((mo) => {
    const st = String(mo.status || '').toUpperCase();
    if (!['APPROVED', 'IN_PROGRESS', 'RELEASED'].includes(st)) return;
    const code = (mo.productCode || mo.itemCode || '').toUpperCase();
    if (!code) return;
    const openQty = Math.max(0, Number(mo.targetQuantity || 0) - Number(mo.completedQuantity || 0));
    if (openQty <= 0) return;
    const bucket = ensureItemBucket(code);
    const expDate = mo.plannedCompletionDate || mo.startDate || '';
    bucket.openMoQty += openQty;
    bucket.scheduledReceipts.push({
      sourceType: 'MO',
      docNo: mo.moNumber || mo.id,
      itemCode: code,
      qty: openQty,
      expectedDate: expDate,
      period: expDate ? expDate.slice(0, 7) : '',
      confirmed: true
    });
  });

  // 6. Firmed Manual Planned Orders & Firmed MRP Proposals as Scheduled Receipts
  manualPlanned.forEach((mp) => {
    if (!mp.firmed && !mp.firm) return;
    const code = (mp.itemCode || mp.item || '').toUpperCase();
    if (!code || !(Number(mp.qty) > 0)) return;
    const bucket = ensureItemBucket(code);
    bucket.scheduledReceipts.push({
      sourceType: 'FIRMED_PLANNED',
      docNo: mp.id,
      itemCode: code,
      qty: Number(mp.qty),
      expectedDate: mp.requiredDate || (mp.period ? `${mp.period}-01` : ''),
      period: mp.period || (mp.requiredDate ? mp.requiredDate.slice(0, 7) : ''),
      confirmed: true
    });
  });

  proposals.forEach((prp) => {
    if ((!prp.firmed && prp.status !== 'FIRMED' && prp.status !== 'APPROVED') || prp.converted) return;
    const code = (prp.itemCode || '').toUpperCase();
    if (!code || !(Number(prp.qty) > 0)) return;
    const bucket = ensureItemBucket(code);
    bucket.scheduledReceipts.push({
      sourceType: 'FIRMED_PROPOSAL',
      docNo: prp.id,
      itemCode: code,
      qty: Number(prp.qty),
      expectedDate: prp.requiredDate || '',
      period: prp.period || (prp.requiredDate ? prp.requiredDate.slice(0, 7) : ''),
      confirmed: true
    });
  });

  // 7. Demand-Specific Reservations (only when Flowtech monthStartFreeStockRule is OFF)
  if (!config.monthStartFreeStockRule) {
    manufacturingOrders.forEach((mo) => {
      const st = String(mo.status || '').toUpperCase();
      if (!['APPROVED', 'RELEASED'].includes(st)) return;
      (mo.items || []).forEach((ln) => {
        const code = (ln.itemCode || '').toUpperCase();
        if (!code) return;
        const bucket = ensureItemBucket(code);
        bucket.reservedStock += Number(ln.requestedQty || 0);
      });
    });
  }

  // Finalize batch arrays and net usable quantity
  batchMap.forEach((b) => {
    const bucket = ensureItemBucket(b.itemCode);
    bucket.batches.push(b);
    batchAllocations.push(b);
  });

  Object.values(byItem).forEach((bucket) => {
    const qHoldAdd = config.includeQualityHold ? bucket.qualityHoldStock : 0;
    bucket.netUsableStock = Math.max(0, bucket.usableStock + qHoldAdd - bucket.reservedStock);
    bucket.totalStockValue = Math.round(bucket.usableStock * Number(bucket.unitRate || 0) * 100) / 100;
  });

  // FIFO sort by receivedDate ascending
  batchAllocations.sort((a, b) => String(a.receivedDate || '').localeCompare(String(b.receivedDate || '')));

  return { byItem, batchAllocations, jobWorkSupplies };
};

// ============================================================================
// STEP 3: DEMAND COLLECTION & FORECAST CONSUMPTION (Section 4)
// ============================================================================
export const collectAndConsumeDemands = (state, periods, config = INITIAL_MRP_CONFIG) => {
  const salesOrders = state.salesOrders || [];
  const salesForecasts = state.salesForecasts || [];
  const oaForecasts = state.oaForecasts || [];
  const manufacturingOrders = state.manufacturingOrders || [];
  const demandOrders = state.mrpDemandOrders || [];
  const itemsByCode = new Map(
    (state.items || []).map((i) => [(i.code || i.item_code || '').toUpperCase(), hydrateItemMrpFields(i)])
  );

  // Index ONLY CEO-Approved Sales OA phased calendar dates (e.g. OA-2026-0001 -> 2027-01-15: 4 Nos)
  const oaPhasedByRef = new Map();
  oaForecasts.forEach((fc) => {
    const fcStatus = String(fc.approvalStatus || fc.status || '').toUpperCase();
    if (fcStatus !== 'APPROVED') return; // Gate Production/MRP strictly on CEO approval
    const k1 = String(fc.oaNo || '').toUpperCase();
    const k2 = String(fc.soNo || '').toUpperCase();
    if (k1) {
      if (!oaPhasedByRef.has(k1)) oaPhasedByRef.set(k1, []);
      oaPhasedByRef.get(k1).push(fc);
    }
    if (k2 && k2 !== k1) {
      if (!oaPhasedByRef.has(k2)) oaPhasedByRef.set(k2, []);
      oaPhasedByRef.get(k2).push(fc);
    }
  });

  const periodKeys = new Set(periods.map((p) => p.key));
  const todayStr = toIsoDate(new Date());
  const demands = []; // MRP_DEMAND rows
  const forecastConsumptionLog = [];

  // Demand Source Mode: COMBINED | CONFIRMED_OA_ONLY | APPROVED_FORECAST_ONLY
  const demandSourceMode = String(config.demandSourceMode || 'COMBINED').toUpperCase();
  const includeOaDemand = demandSourceMode !== 'APPROVED_FORECAST_ONLY';
  const includeForecastDemand = demandSourceMode !== 'CONFIRMED_OA_ONLY';

  // Optional Single-OA Scope (when Planner selects a specific CEO-approved OA before running MRP)
  const selectedOaUpper = config.selectedOaNo && config.selectedOaNo !== 'ALL'
    ? String(config.selectedOaNo).trim().toUpperCase()
    : null;
  let selectedOaItemUpper = null;

  // 1. Confirmed Sales Orders / OAs (Strictly CEO-Approved Only)
  const validSoStatuses = new Set(['CONFIRMED', 'PARTIALLY DISPATCHED', 'APPROVED', 'OPEN']);
  const soByItemPeriod = {};

  if (includeOaDemand) salesOrders.forEach((so) => {
    const oaRef = String(so.oa_no || so.oaNumber || so.so_no || so.soNumber || so.id || '').toUpperCase();
    const soRef = String(so.so_no || so.soNumber || so.id || '').toUpperCase();
    if (selectedOaUpper && oaRef !== selectedOaUpper && soRef !== selectedOaUpper) return;
    const st = String(so.status || '').toUpperCase();
    if (!validSoStatuses.has(st)) {
      return;
    }
    const code = (so.item_code || so.productCode || '').toUpperCase();
    if (!code) return;
    if (selectedOaUpper) selectedOaItemUpper = code;
    const ordered = Number(so.orderedQuantity ?? so.qty ?? 0);
    const dispatched = Number(so.dispatchedQuantity ?? 0);
    let openQty = Math.max(0, ordered - dispatched);
    if (openQty <= 0) return;

    const phasedDates = (oaPhasedByRef.get(oaRef) || oaPhasedByRef.get(String(so.so_no || '').toUpperCase()) || []).filter(
      (x) => Number(x.qty || 0) > 0
    );

    if (phasedDates.length > 0) {
      let scheduledUsed = 0;
      phasedDates.forEach((ph, idx) => {
        const phQty = Math.min(openQty - scheduledUsed, Number(ph.qty || 0));
        if (phQty <= 0) return;
        scheduledUsed += phQty;
        const reqDate = ph.date || periods[0]?.startDate || todayStr;
        let periodKey = reqDate.slice(0, 7);
        if (!periodKeys.has(periodKey) && periods.length > 0) {
          if (reqDate < periods[0].startDate) periodKey = periods[0].key;
          else return;
        }
        const isOverdue = reqDate < todayStr;
        soByItemPeriod[`${code}|${periodKey}`] = (soByItemPeriod[`${code}|${periodKey}`] || 0) + phQty;
        demands.push({
          id: `DMD-OA-${oaRef}-${idx + 1}`,
          sourceType: 'SALES_ORDER',
          sourceRef: `${so.oa_no || so.so_no || oaRef}`,
          customer: so.customerName || '',
          itemCode: code,
          itemName: itemsByCode.get(code)?.name || so.productModel || code,
          qty: phQty,
          requiredDate: reqDate,
          period: periodKey,
          priority: isOverdue ? 1 : 2,
          priorityLabel: isOverdue ? 'P1 · Overdue OA Schedule' : `P2 · OA Scheduled (${reqDate})`
        });
      });
      openQty = Math.max(0, openQty - scheduledUsed);
      if (openQty <= 0) return;
    }

    const reqDate = so.delivery_date || so.requiredDate || (so.month ? `${so.month}-01` : periods[0]?.startDate || todayStr);
    let periodKey = reqDate.slice(0, 7);
    if (!periodKeys.has(periodKey) && periods.length > 0) {
      // Bucket overdue SO into first period if before horizon start
      if (reqDate < periods[0].startDate) periodKey = periods[0].key;
      else return;
    }

    const isOverdue = reqDate < todayStr;
    const priorityRank = isOverdue ? 1 : 2; // 1 = Overdue SO, 2 = Near-term/Confirmed SO
    soByItemPeriod[`${code}|${periodKey}`] = (soByItemPeriod[`${code}|${periodKey}`] || 0) + openQty;

    demands.push({
      id: `DMD-SO-${so.id || so.so_no}`,
      sourceType: 'SALES_ORDER',
      sourceRef: so.oa_no || so.soNumber || so.so_no || so.id,
      customer: so.customerName || '',
      itemCode: code,
      itemName: itemsByCode.get(code)?.name || so.productModel || code,
      qty: openQty,
      requiredDate: reqDate,
      period: periodKey,
      priority: priorityRank,
      priorityLabel: isOverdue ? 'P1 · Overdue Confirmed SO' : 'P2 · Confirmed Sales Order'
    });
  });

  // 2. Released / Approved Production Orders (MOs) needing components
  if (!selectedOaUpper && config.includeOpenMos !== false) manufacturingOrders.forEach((mo) => {
    const st = String(mo.status || '').toUpperCase();
    if (!['APPROVED', 'RELEASED', 'IN_PROGRESS'].includes(st)) return;
    const code = (mo.productCode || mo.itemCode || '').toUpperCase();
    if (!code) return;
    const remaining = Math.max(0, Number(mo.targetQuantity || 0) - Number(mo.completedQuantity || 0));
    if (remaining <= 0) return;
    const reqDate = mo.plannedCompletionDate || mo.startDate || periods[0]?.startDate || todayStr;
    let periodKey = reqDate.slice(0, 7);
    if (!periodKeys.has(periodKey) && periods.length > 0) {
      if (reqDate < periods[0].startDate) periodKey = periods[0].key;
      else return;
    }
    const isReleased = st === 'IN_PROGRESS' || st === 'RELEASED';
    demands.push({
      id: `DMD-MO-${mo.id || mo.moNumber}`,
      sourceType: 'PRODUCTION_ORDER',
      sourceRef: mo.moNumber || mo.id,
      itemCode: code,
      itemName: itemsByCode.get(code)?.name || mo.productModel || code,
      qty: remaining,
      requiredDate: reqDate,
      period: periodKey,
      priority: isReleased ? 3 : 4,
      priorityLabel: isReleased ? 'P3 · Released MO' : 'P4 · Approved Production Req',
      frozenBomRevision: mo.bomNumber || mo.bomId || null
    });
  });

  // 3. Spare Parts / Internal / Project Demand Orders
  if (!selectedOaUpper && config.includeSparesDemand !== false) demandOrders.forEach((d) => {
    const st = String(d.status || '').toUpperCase();
    if (st === 'CANCELLED' || st === 'DRAFT') return;
    const code = (d.itemCode || '').toUpperCase();
    if (!code || !(Number(d.qty) > 0)) return;
    const reqDate = d.requiredDate || periods[0]?.startDate || todayStr;
    let periodKey = reqDate.slice(0, 7);
    if (!periodKeys.has(periodKey) && periods.length > 0) {
      if (reqDate < periods[0].startDate) periodKey = periods[0].key;
      else return;
    }
    demands.push({
      id: d.id,
      sourceType: d.sourceType || 'SPARES',
      sourceRef: d.demandNo || d.id,
      itemCode: code,
      itemName: itemsByCode.get(code)?.name || d.itemName || code,
      qty: Number(d.qty),
      requiredDate: reqDate,
      period: periodKey,
      priority: 5,
      priorityLabel: `P5 · ${d.sourceType || 'Spares / Internal'}`
    });
  });

  // 4. Sales Forecasts with Configurable Forecast Consumption (Section 4.2)
  if (includeForecastDemand) salesForecasts.forEach((fc) => {
    if (String(fc.status || 'ACTIVE').toUpperCase() === 'INACTIVE') return;
    const code = (fc.itemCode || '').toUpperCase();
    if (selectedOaUpper && (!selectedOaItemUpper || code !== selectedOaItemUpper)) return;
    if (!code || !periodKeys.has(fc.period)) return;
    const fcQty = Math.max(0, Number(fc.qty || 0));
    const it = itemsByCode.get(code);
    const strategy = fc.strategyGroup || it?.strategyGroup || 'MTS_CONSUMPTION';

    if (strategy === 'MTO') {
      forecastConsumptionLog.push({
        itemCode: code,
        period: fc.period,
        forecastQty: fcQty,
        consumedBySo: 0,
        remainingForecast: 0,
        totalDemand: soByItemPeriod[`${code}|${fc.period}`] || 0,
        doubleCountRisk: false,
        strategy: 'MTO (Forecast Ignored)'
      });
      return;
    }

    const soQty = soByItemPeriod[`${code}|${fc.period}`] || 0;
    const shouldConsume = Boolean(config.consumeForecast) && strategy !== 'GROSS_FORECAST';
    const consumedBySo = shouldConsume ? Math.min(fcQty, soQty) : 0;
    const remainingForecast = shouldConsume ? Math.max(0, fcQty - soQty) : fcQty;
    const doubleCountRisk = !shouldConsume && fcQty > 0 && soQty > 0;

    forecastConsumptionLog.push({
      itemCode: code,
      period: fc.period,
      forecastQty: fcQty,
      consumedBySo,
      remainingForecast,
      totalDemand: remainingForecast + soQty,
      doubleCountRisk,
      strategy
    });

    if (remainingForecast > 0) {
      const exactEntries = fc.sourceOaPhased
        ? oaForecasts.filter((x) => String(x.itemCode || '').toUpperCase() === code && x.period === fc.period && Number(x.qty || 0) > 0)
        : [];
      if (exactEntries.length > 0) {
        let left = remainingForecast;
        exactEntries.forEach((ent, eIdx) => {
          const take = Math.min(left, Number(ent.qty || 0));
          if (take <= 0) return;
          left -= take;
          demands.push({
            id: `DMD-OAFC-${ent.id || `${code}-${ent.date}-${eIdx}`}`,
            sourceType: 'FORECAST',
            sourceRef: ent.oaNo || fc.id || `FC-${fc.period}`,
            itemCode: code,
            itemName: itemsByCode.get(code)?.name || fc.itemName || code,
            qty: take,
            requiredDate: ent.date || `${fc.period}-01`,
            period: fc.period,
            priority: 6,
            priorityLabel: `P6 · OA Calendar Forecast (${ent.oaNo})`
          });
        });
        if (left > 0) {
          demands.push({
            id: `DMD-FC-${fc.id || `${code}-${fc.period}`}-REM`,
            sourceType: 'FORECAST',
            sourceRef: fc.id || `FC-${fc.period}`,
            itemCode: code,
            itemName: itemsByCode.get(code)?.name || fc.itemName || code,
            qty: left,
            requiredDate: `${fc.period}-01`,
            period: fc.period,
            priority: 6,
            priorityLabel: 'P6 · Unconsumed Forecast'
          });
        }
      } else {
        demands.push({
          id: `DMD-FC-${fc.id || `${code}-${fc.period}`}`,
          sourceType: 'FORECAST',
          sourceRef: fc.id || `FC-${fc.period}`,
          itemCode: code,
          itemName: itemsByCode.get(code)?.name || fc.itemName || code,
          qty: remainingForecast,
          requiredDate: `${fc.period}-01`,
          period: fc.period,
          priority: 6,
          priorityLabel: 'P6 · Unconsumed Forecast'
        });
      }
    }
  });

  demands.sort((a, b) => a.priority - b.priority || a.requiredDate.localeCompare(b.requiredDate));
  return { demands, forecastConsumptionLog };
};

// ============================================================================
// STEP 4: MULTI-LEVEL BOM EXPLOSION (BR-005..008, BR-013..014)
// ============================================================================
export const selectEffectiveBom = (parentCode, reqDate, boms = [], frozenBomNumber = null) => {
  const code = String(parentCode || '').toUpperCase();
  const candidates = (boms || []).filter(
    (b) => (b.parentItemCode || b.itemCode || '').toUpperCase() === code
  );
  if (frozenBomNumber) {
    const frozen = candidates.find(
      (b) => (b.bomNumber || b.bomCode || b.id) === frozenBomNumber
    );
    if (frozen) return { bom: frozen, error: null };
  }
  const approved = candidates.filter((b) => String(b.status || '').toUpperCase() === 'APPROVED');
  if (approved.length === 0) {
    return {
      bom: null,
      error: candidates.length > 0 ? `BOM for ${code} is not approved (EX-005)` : `Missing BOM for ${code} (EX-005)`
    };
  }
  const dateStr = String(reqDate || toIsoDate(new Date())).slice(0, 10);
  const effective = approved.filter((b) => {
    const from = (b.effectiveFrom || b.optionalValues?.effectiveFrom || '').slice(0, 10);
    const to = (b.effectiveTo || b.optionalValues?.effectiveTo || '').slice(0, 10);
    if (from && dateStr < from) return false;
    if (to && dateStr > to) return false;
    return true;
  });
  const chosen = effective.find((b) => b.isDefault) || effective[0] || null;
  if (!chosen) {
    return {
      bom: null,
      error: `No effective BOM for ${code} on ${dateStr} (EX-005)`
    };
  }
  return { bom: chosen, error: null };
};

// ============================================================================
// STEP 5 & 6: LOT SIZING & BACKWARD SCHEDULING
// ============================================================================
export const applyLotSizing = (netNeed, item, periodIdx, periodGrossArray = []) => {
  if (!(netNeed > 1e-9)) return { qty: 0, splits: 1, splitQtyList: [] };

  const method = item.lotSizingMethod || 'Lot-for-Lot';
  const moq = Math.max(0, Number(item.moq || 0));
  const fixed = Math.max(0, Number(item.fixedLotSize || 0));
  const multiple = Math.max(1, Number(item.orderMultiple || 1));
  const maxLot = Math.max(0, Number(item.maxOrderQty || 0));
  const periodMonths = Math.max(1, Number(item.periodMonths || 2));

  let qty = netNeed;
  if (method === 'Fixed' && fixed > 0) {
    qty = Math.ceil(netNeed / fixed) * fixed;
  } else if (method === 'MOQ' && moq > 0) {
    qty = Math.max(netNeed, moq);
  } else if (method === 'Multiple' && multiple > 1) {
    qty = Math.ceil(netNeed / multiple) * multiple;
  } else if (method === 'Period') {
    let futureExtra = 0;
    for (let k = periodIdx + 1; k < Math.min(periodGrossArray.length, periodIdx + periodMonths); k++) {
      futureExtra += Number(periodGrossArray[k] || 0);
    }
    qty = netNeed + futureExtra;
  }

  // Apply rounding multiple & MOQ guard if not exact Lot-for-Lot
  if (method !== 'Lot-for-Lot') {
    if (multiple > 1 && method !== 'Fixed') {
      qty = Math.ceil(qty / multiple) * multiple;
    }
    if (moq > qty) qty = moq;
  }

  // Round to whole units for discrete NOS UOM
  const uomUpper = String(item.uom || 'NOS').toUpperCase();
  if (uomUpper === 'NOS' || uomUpper === 'PCS' || uomUpper === 'SET') {
    qty = Math.ceil(qty - 1e-9);
  } else {
    qty = Math.round(qty * 1000) / 1000;
  }

  let splits = 1;
  const splitQtyList = [];
  if (maxLot > 0 && qty > maxLot && item.maxOrderSplitAllowed !== false) {
    splits = Math.ceil(qty / maxLot);
    let rem = qty;
    while (rem > 1e-9) {
      const chunk = Math.min(maxLot, rem);
      splitQtyList.push(chunk);
      rem = Math.round((rem - chunk) * 1000) / 1000;
    }
  } else {
    splitQtyList.push(qty);
  }

  return { qty, splits, splitQtyList };
};

export const calculateBackwardSchedule = (item, requiredDateStr, config = INITIAL_MRP_CONFIG) => {
  const baseReqDate = nextWorkingDay(parseIsoDate(requiredDateStr), config);
  const safetyTimeDays = Number(item.safetyTimeDays || 0);
  const reqDate = safetyTimeDays > 0 ? minusWorkingDays(baseReqDate, safetyTimeDays, config) : baseReqDate;
  const kind = item.procurementType || 'Buy';

  let totalLeadDays = 0;
  if (kind === 'Make') {
    totalLeadDays =
      Number(item.manufacturingLeadTimeDays || 0) +
      Number(item.floatBeforeProdDays || 0) +
      Number(item.floatAfterProdDays || 0) +
      Number(item.internalHandlingDays || 0) +
      Number(item.schedulingMarginDays || 0);
  } else if (kind === 'Subcontract') {
    totalLeadDays =
      Number(item.jobWorkLeadTimeDays || 0) +
      Number(item.supplierTransitDays || 0) +
      Number(item.receivingInspectionDays || 0) +
      Number(item.internalHandlingDays || 0) +
      Number(item.schedulingMarginDays || 0);
  } else {
    totalLeadDays =
      Number(item.procurementLeadTimeDays || 0) +
      Number(item.supplierTransitDays || 0) +
      Number(item.receivingInspectionDays || 0) +
      Number(item.internalHandlingDays || 0) +
      Number(item.schedulingMarginDays || 0);
  }

  const bufferDays = Math.max(0, Number(config.leadTimeBufferDays || 0));
  const releaseDate = minusWorkingDays(reqDate, totalLeadDays + bufferDays, config);
  const today = parseIsoDate(toIsoDate(new Date()));
  const fenceDays = Number(item.planningTimeFenceDays ?? config.planningTimeFenceDays ?? 10);
  const fenceBoundary = addCalendarDays(today, fenceDays);

  return {
    requiredDate: toIsoDate(reqDate),
    releaseDate: toIsoDate(releaseDate),
    totalLeadDays: totalLeadDays + bufferDays,
    isPastDue: releaseDate < today,
    // B2 Fix: Freeze fence applies only from today through today + fenceDays (not past months)
    isInsideFreezeFence: reqDate >= today && reqDate <= fenceBoundary
  };
};

// ============================================================================
// MAIN 12-STEP SIEME BEE MRP EXECUTION ENGINE
// ============================================================================
export const runSiemeMrpEngine = (state, runOverrides = {}) => {
  const config = { ...INITIAL_MRP_CONFIG, ...(state.mrpConfig || {}), ...runOverrides };
  const runMode = String(config.runMode || 'FULL').toUpperCase(); // FULL | REGENERATIVE | NET_CHANGE | SELECTIVE | SIMULATION | EMERGENCY
  const selectiveItem = config.selectiveItem ? String(config.selectiveItem).toUpperCase() : null;
  const singleLevelOnly = Boolean(config.singleLevelOnly);
  const isSimulation = runMode === 'SIMULATION';
  const periods = buildHorizonPeriods(config);
  const periodIdxMap = new Map(periods.map((p, idx) => [p.key, idx]));

  const items = (state.items || []).map(hydrateItemMrpFields);
  const itemMap = new Map(items.map((it) => [(it.code || it.item_code || '').toUpperCase(), it]));
  const boms = state.boms || [];
  const vendors = state.vendors || [];

  const exceptions = [];
  const exceptionDedupMap = new Map();
  const addException = (code, itemCode, detail, severity, dept, extra = {}) => {
    // B9 Fix: Deduplicate repeated exceptions per (code, itemCode) so monthly loops don't flood planner
    const dedupKey = `${code}|${String(itemCode || '').toUpperCase()}`;
    const existing = exceptionDedupMap.get(dedupKey);
    const reqPeriod = extra.requiredDate && extra.requiredDate !== '—' ? String(extra.requiredDate).slice(0, 7) : '';
    const relDemand = extra.relatedDemand && extra.relatedDemand !== '—' ? String(extra.relatedDemand) : '';
    if (existing) {
      existing.occurrenceCount = (existing.occurrenceCount || 1) + 1;
      if (reqPeriod && !existing.affectedPeriods.includes(reqPeriod)) existing.affectedPeriods.push(reqPeriod);
      if (relDemand && !existing.relatedDemands.includes(relDemand)) {
        existing.relatedDemands.push(relDemand);
        existing.relatedDemand = existing.relatedDemands.slice(0, 3).join(', ');
      }
      if (Number(extra.shortageQty || 0) > existing.shortageQty) {
        existing.shortageQty = Math.max(existing.shortageQty, Number(extra.shortageQty || 0));
      }
      if (severity === 'HIGH') {
        existing.severity = 'HIGH';
        existing.priority = 'High';
      }
      return;
    }
    const obj = {
      id: `EX-${Date.now()}-${exceptions.length + 1}`,
      code,
      itemCode,
      relatedDemand: relDemand || '—',
      relatedDemands: relDemand ? [relDemand] : [],
      affectedPeriods: reqPeriod ? [reqPeriod] : [],
      occurrenceCount: 1,
      plant: config.plant || 'Bangalore Plant',
      warehouse: config.warehouse || 'WH-BLR-01',
      requiredDate: extra.requiredDate || '—',
      shortageQty: Number(extra.shortageQty || 0),
      responsibleDepartment: dept,
      priority: severity === 'HIGH' ? 'High' : severity === 'MEDIUM' ? 'Medium' : 'Low',
      severity,
      status: 'Open',
      detail,
      recommendedAction: extra.recommendedAction || 'Review & resolve',
      resolutionRemarks: '',
      closureDate: null
    };
    exceptionDedupMap.set(dedupKey, obj);
    exceptions.push(obj);
  };

  // Step 1: Master Data Validation & Inventory Snapshot
  const validationResults = new Map();
  items.forEach((it) => {
    const code = (it.code || it.item_code || '').toUpperCase();
    const val = validateItemMaster(it, boms, vendors);
    validationResults.set(code, val);
    val.errors.forEach((err) => {
      addException(
        err.code,
        code,
        err.message,
        err.code === 'EX-011' ? 'MEDIUM' : 'HIGH',
        err.code === 'EX-006' || err.code === 'EX-005' ? 'Engineering' : 'MRP & Planning',
        { recommendedAction: err.code === 'EX-005' ? 'Correct BOM or Item Master' : 'Update lead time / master data' }
      );
    });
  });

  const inventory = computeInventorySnapshot(state, config);

  // Stock-based exceptions (EX-007, EX-012, EX-014)
  Object.values(inventory.byItem).forEach((b) => {
    if (b.qualityHoldStock > 0) {
      addException('EX-012', b.itemCode, `${b.qualityHoldStock} units on Quality Hold (excluded until IQC release)`, 'MEDIUM', 'Quality (IQC)', {
        recommendedAction: 'Complete IQC inspection to release OKST stock'
      });
    }
    if (b.rejectedStock > 0) {
      addException('EX-007', b.itemCode, `${b.rejectedStock} units rejected in Red Bin (excluded from usable stock)`, 'MEDIUM', 'Quality (IQC)', {
        recommendedAction: 'Process RJST scrap/RTV & recalculate'
      });
    }
    if (b.jobWorkerStock > 0) {
      addException('EX-014', b.itemCode, `${b.jobWorkerStock} units in Subcontractor custody (tracked separately)`, 'LOW', 'Job Work', {
        recommendedAction: 'Track expected job-work return challan'
      });
    }
  });

  // Overdue Job Work & Delayed Supplier PO exceptions (EX-003, EX-004)
  const todayStr = toIsoDate(new Date());
  inventory.jobWorkSupplies.forEach((jw) => {
    if (jw.remaining > 0 && jw.expectedReturnDate && jw.expectedReturnDate < todayStr) {
      addException('EX-004', jw.itemCode, `Job Work ${jw.jwOrderNo}: ${jw.remaining} units overdue from ${jw.subcontractor} (Expected ${jw.expectedReturnDate})`, 'HIGH', 'Job Work', {
        requiredDate: jw.expectedReturnDate,
        shortageQty: jw.remaining,
        recommendedAction: 'Follow up with subcontractor for return DC'
      });
    }
  });

  (state.purchaseOrders || []).forEach((po) => {
    const st = String(po.status || '').toUpperCase();
    if (!['APPROVED', 'SENT_TO_SUPPLIER', 'PARTIALLY_RECEIVED', 'OPEN'].includes(st)) return;
    ((po.lines && po.lines.length ? po.lines : po.items) || []).forEach((ln) => {
      const code = (ln.itemCode || ln.item_code || '').toUpperCase();
      const exp = (ln.expectedDeliveryDate || po.expectedDeliveryDate || '').slice(0, 10);
      if (exp && exp < todayStr) {
        addException('EX-003', code, `PO ${po.poNumber || po.id} delayed (Expected ${exp})`, 'HIGH', 'Purchase', {
          requiredDate: exp,
          recommendedAction: 'Expedite supplier delivery or reschedule'
        });
      }
    });
  });

  // Step 2: Demand Collection & Forecast Consumption
  const { demands, forecastConsumptionLog } = collectAndConsumeDemands(state, periods, config);

  forecastConsumptionLog.forEach((fc) => {
    if (fc.doubleCountRisk) {
      addException('EX-010', fc.itemCode, `${fc.period}: Forecast (${fc.forecastQty}) and Sales Orders both counted. Enable forecast consumption.`, 'MEDIUM', 'MRP & Planning', {
        recommendedAction: 'Enable Forecast Consumption in MRP Config'
      });
    }
  });

  // Step 3: Multi-Level BOM Explosion & Time-Phased Bucket Accumulation
  // Map of itemCode -> { grossByPeriod: [..], netUsableByPeriod: [..], pegsByPeriod: [[]..], bomRevisionsUsed: Set }
  const requirements = new Map();
  const bomExplosionRows = [];

  const ensureReq = (code) => {
    const k = String(code || '').toUpperCase();
    if (!requirements.has(k)) {
      requirements.set(k, {
        itemCode: k,
        grossByPeriod: periods.map(() => 0),
        netUsableByPeriod: periods.map(() => 0),
        pegsByPeriod: periods.map(() => []),
        bomRevisionsUsed: new Set()
      });
    }
    return requirements.get(k);
  };

  const dateRequirementMap = new Map();
  const recordDateReq = (itemCode, reqDateStr, periodIdx, qty, sourceRef) => {
    if (!(qty > 0)) return;
    const k = `${itemCode}|${reqDateStr}`;
    if (!dateRequirementMap.has(k)) {
      dateRequirementMap.set(k, {
        itemCode,
        requiredDate: reqDateStr,
        periodIdx,
        rawQty: 0,
        sources: new Set()
      });
    }
    const row = dateRequirementMap.get(k);
    row.rawQty += qty;
    if (sourceRef) row.sources.add(sourceRef);
  };

  // Recursive BOM explosion helper (with cycle protection and BR-013 non-double-counting scrap)
  const explodeDemand = (itemCode, netUsableQty, periodIdx, rootDemand, level, visitedPath, frozenBomNo = null, skipLevel0Record = false) => {
    const code = String(itemCode || '').toUpperCase();
    if (visitedPath.has(code)) {
      addException('EX-005', code, `Circular BOM reference detected at ${code}`, 'HIGH', 'Engineering');
      return;
    }

    const it = itemMap.get(code);
    const val = validationResults.get(code);
    if (!it || val?.excluded || it.planningMethod === 'Excluded') return;
    if (selectiveItem && level === 0 && code !== selectiveItem) return;

    const reqDate = rootDemand.requiredDate || periods[periodIdx]?.startDate || todayStr;
    const reqEntry = ensureReq(code);

    // Apply item-level yield if manufactured/subcontracted at top level
    const applyScrapYield = config.applyScrapYield !== false;
    const itemYieldFactor = applyScrapYield ? ((Number(it.yieldPct || 100) / 100) || 1) : 1;
    const grossForItem = level === 0 ? netUsableQty : netUsableQty;

    // If Phantom assembly or level-0 Production Order (which is supply for itself), do not add to parent gross demand
    const isParentProductionSupply = level === 0 && rootDemand.sourceType === 'PRODUCTION_ORDER';
    if (!it.isPhantomAssembly && !isParentProductionSupply && !(level === 0 && skipLevel0Record)) {
      reqEntry.netUsableByPeriod[periodIdx] += netUsableQty;
      reqEntry.grossByPeriod[periodIdx] += grossForItem;
      reqEntry.pegsByPeriod[periodIdx].push({
        demandId: rootDemand.id,
        sourceType: rootDemand.sourceType,
        sourceRef: rootDemand.sourceRef,
        parentItemCode: rootDemand.itemCode,
        requiredDate: reqDate,
        qty: grossForItem,
        priority: rootDemand.priority,
        priorityLabel: rootDemand.priorityLabel
      });
      recordDateReq(code, reqDate, periodIdx, grossForItem, `${rootDemand.sourceRef || rootDemand.itemCode} (${rootDemand.itemCode})`);
    }

    // Explode children if Make or Subcontract or Phantom (or has approved BOM)
    if (singleLevelOnly && level >= 1) return;

    const shouldExplode = it.procurementType === 'Make' || it.procurementType === 'Subcontract' || it.isPhantomAssembly;
    if (!shouldExplode) return;

    const { bom, error } = selectEffectiveBom(code, reqDate, boms, frozenBomNo);
    if (!bom) {
      if (it.procurementType === 'Make') {
        addException('EX-005', code, error || `Missing approved BOM for ${code}`, 'HIGH', 'Engineering', {
          relatedDemand: rootDemand.sourceRef,
          requiredDate: reqDate,
          recommendedAction: 'Approve an effective BOM revision'
        });
      }
      return;
    }

    reqEntry.bomRevisionsUsed.add(`${bom.bomNumber || bom.id} (${bom.revision || 'A'})`);
    const baseQty = Math.max(1, Number(bom.baseQuantity || 1));
    const nextVisited = new Set(visitedPath);
    nextVisited.add(code);

    (bom.components || []).forEach((comp) => {
      const childCode = (comp.itemCode || comp.code || '').toUpperCase();
      if (!childCode) return;
      const qtyPerParent = Number(comp.quantity ?? comp.qtyPerBom ?? 1) / baseQty;
      const scrapPct = Math.min(95, Math.max(0, Number(comp.scrapPct ?? comp.scrapPercentage ?? 0)));
      const processLossPct = Math.min(95, Math.max(0, Number(comp.processLossPct ?? 0)));
      // BR-013: Combine component scrap & process loss cleanly without double counting
      const combinedLoss = applyScrapYield ? Math.min(0.95, (scrapPct + processLossPct) / 100) : 0;
      const netChildQty = netUsableQty * qtyPerParent;
      const grossChildInput = combinedLoss > 0 ? netChildQty / (1 - combinedLoss) : netChildQty;

      const uomCheck = validateUomConversion(grossChildInput, comp.unit || comp.uom || 'NOS', itemMap.get(childCode)?.uom || comp.unit || 'NOS', 1);
      if (!uomCheck.valid) {
        addException('EX-005', childCode, uomCheck.error, 'HIGH', 'Engineering');
        return;
      }

      bomExplosionRows.push({
        parentItemCode: code,
        bomNumber: bom.bomNumber || bom.id,
        bomRevision: bom.revision || 'A',
        sourceBomRevision: `${bom.bomNumber || bom.id} (${bom.revision || 'A'})`,
        effectiveFrom: bom.effectiveFrom || bom.optionalValues?.effectiveFrom || '',
        effectiveTo: bom.effectiveTo || bom.optionalValues?.effectiveTo || '',
        level: level + 1,
        componentCode: childCode,
        componentName: comp.itemName || comp.name || itemMap.get(childCode)?.name || childCode,
        operationSequence: Number(comp.operationSequence ?? comp.sequence ?? 10),
        issueLocation: comp.issueLocation || itemMap.get(childCode)?.issueStorageLocation || 'WH-BLR-01 / RCK-A-01',
        alternativeIndicator: comp.alternativeIndicator || comp.alternateItem ? 'Alternative' : 'Primary',
        processLossPct,
        scrapPercentage: scrapPct,
        qtyPerUnit: qtyPerParent,
        scrapPct,
        processLossPct,
        netUsableQty: Math.round(netChildQty * 1000) / 1000,
        grossInputQty: Math.round(grossChildInput * 1000) / 1000,
        uom: comp.unit || comp.uom || 'NOS',
        period: periods[periodIdx]?.key || '',
        demandRef: rootDemand.sourceRef
      });

      explodeDemand(childCode, grossChildInput / itemYieldFactor, periodIdx, rootDemand, level + 1, nextVisited, null);
    });
  };

  const externalExplodedByParentPeriod = {};
  // B3 Fix: Optional FG OKST netting pool (default: net FG OKST before exploding child BOM components)
  const netFgPool = new Map();
  const explodeGrossFg = Boolean(config.explodeGrossFg);
  const getNetFgBuildQty = (code, qty, sourceType) => {
    const upper = String(code || '').toUpperCase();
    const it = itemMap.get(upper);
    const isFg = Boolean(it && (String(it.type || '').toLowerCase().includes('finished') || upper.endsWith('-ASM')));
    if (explodeGrossFg || !isFg || sourceType === 'PRODUCTION_ORDER') return qty;
    if (!netFgPool.has(upper)) {
      const b = inventory.byItem[upper];
      netFgPool.set(upper, Math.max(0, Number(b?.netUsableStock ?? b?.usableStock ?? 0)));
    }
    const avail = netFgPool.get(upper);
    const covered = Math.min(avail, qty);
    netFgPool.set(upper, avail - covered);
    return Math.max(0, qty - covered);
  };

  demands
    .filter((d) => d.sourceType !== 'PRODUCTION_ORDER')
    .forEach((d) => {
      const pIdx = periodIdxMap.get(d.period);
      if (pIdx === undefined) return;
      const k = `${d.itemCode}|${pIdx}`;
      externalExplodedByParentPeriod[k] = (externalExplodedByParentPeriod[k] || 0) + Number(d.qty || 0);
      const childBuildQty = getNetFgBuildQty(d.itemCode, Number(d.qty || 0), d.sourceType);
      // Record level-0 FG demand row always so FG schedule & excess show accurately
      if (childBuildQty <= 0) {
        const it = itemMap.get(String(d.itemCode || '').toUpperCase());
        const reqDate = d.requiredDate || periods[pIdx]?.startDate || todayStr;
        const reqEntry = ensureReq(String(d.itemCode || '').toUpperCase());
        if (!it?.isPhantomAssembly) {
          reqEntry.netUsableByPeriod[pIdx] += Number(d.qty || 0);
          reqEntry.grossByPeriod[pIdx] += Number(d.qty || 0);
          reqEntry.pegsByPeriod[pIdx].push({
            demandId: d.id,
            sourceType: d.sourceType,
            sourceRef: d.sourceRef,
            parentItemCode: d.itemCode,
            requiredDate: reqDate,
            qty: Number(d.qty || 0),
            priority: d.priority,
            priorityLabel: d.priorityLabel
          });
          recordDateReq(String(d.itemCode || '').toUpperCase(), reqDate, pIdx, Number(d.qty || 0), `${d.sourceRef || d.itemCode} (${d.itemCode})`);
        }
        return;
      }
      if (childBuildQty < Number(d.qty || 0)) {
        // Record full FG demand, then explode only the unbuilt balance
        const upper = String(d.itemCode || '').toUpperCase();
        const reqDate = d.requiredDate || periods[pIdx]?.startDate || todayStr;
        const reqEntry = ensureReq(upper);
        reqEntry.netUsableByPeriod[pIdx] += Number(d.qty || 0);
        reqEntry.grossByPeriod[pIdx] += Number(d.qty || 0);
        reqEntry.pegsByPeriod[pIdx].push({
          demandId: d.id, sourceType: d.sourceType, sourceRef: d.sourceRef,
          parentItemCode: d.itemCode, requiredDate: reqDate, qty: Number(d.qty || 0),
          priority: d.priority, priorityLabel: d.priorityLabel
        });
        recordDateReq(upper, reqDate, pIdx, Number(d.qty || 0), `${d.sourceRef || d.itemCode} (${d.itemCode})`);
        explodeDemand(d.itemCode, childBuildQty, pIdx, d, 0, new Set(), d.frozenBomRevision || null, true);
      } else {
        explodeDemand(d.itemCode, d.qty, pIdx, d, 0, new Set(), d.frozenBomRevision || null);
      }
    });

  // For released/open MOs, explode only the portion not already exploded by external SO/Forecast demand
  demands
    .filter((d) => d.sourceType === 'PRODUCTION_ORDER')
    .forEach((d) => {
      const pIdx = periodIdxMap.get(d.period);
      if (pIdx === undefined) return;
      const k = `${d.itemCode}|${pIdx}`;
      const already = externalExplodedByParentPeriod[k] || 0;
      const uncoveredMoQty = Math.max(0, Number(d.qty || 0) - already);
      externalExplodedByParentPeriod[k] = already + uncoveredMoQty;
      if (uncoveredMoQty > 0) {
        explodeDemand(d.itemCode, uncoveredMoQty, pIdx, d, 0, new Set(), d.frozenBomRevision || null);
      }
    });

  // Also ensure Reorder-point items (even with 0 BOM demand) are evaluated
  items.forEach((it) => {
    const code = (it.code || it.item_code || '').toUpperCase();
    if (selectiveItem && code !== selectiveItem) return;
    if (it.planningMethod === 'Reorder' && it.isActive) {
      ensureReq(code);
    }
  });

  // Step 4: Time-Phased Net Requirements, Lot Sizing, Backward Scheduling & Proposal Generation
  const runId = `MRP-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${String((state.mrpRuns || []).length + 1).padStart(3, '0')}`;
  const runAt = new Date().toISOString();
  const runDetails = [];
  const netRequirementsList = [];
  const newProposals = [];
  const peggingRows = [];
  const actionMessages = [];
  const fingerprints = {};

  // Build fingerprint for Net-Change detection
  const computeFingerprint = (code) => {
    const inv = inventory.byItem[code] || {};
    const req = requirements.get(code);
    return JSON.stringify([
      itemMap.get(code),
      inv.netUsableStock || 0,
      (inv.scheduledReceipts || []).map((s) => [s.docNo, s.qty, s.period]),
      req ? req.grossByPeriod : []
    ]);
  };

  const prevFingerprints = state.mrpLastFingerprints || {};

  requirements.forEach((reqEntry, code) => {
    const it = itemMap.get(code);
    if (!it || it.planningMethod === 'Excluded' || !it.isActive) return;

    const fpNow = computeFingerprint(code);
    fingerprints[code] = fpNow;
    if (runMode === 'NET_CHANGE' && prevFingerprints[code] === fpNow) {
      // Carry forward existing unfirmed proposals for unchanged item in Net-Change mode
      (state.mrpProposals || [])
        .filter((p) => p.itemCode === code && !p.converted)
        .forEach((p) => newProposals.push(p));
      return;
    }

    const inv = inventory.byItem[code] || {
      usableStock: 0,
      netUsableStock: 0,
      qualityHoldStock: 0,
      rejectedStock: 0,
      jobWorkerStock: 0,
      reservedStock: 0,
      scheduledReceipts: []
    };

    const safety = config.considerSafetyStock ? Number(it.safetyStock || 0) : 0;
    const reorderLvl = Number(it.reorderLevel || 0);
    const maxStock = Number(it.maximumStock || 0);
    const reschedHorizon = Number(it.reschedulingHorizonDays ?? config.reschedulingHorizonDays ?? 5);

    // Round gross requirements to discrete UOM
    const grossRounded = reqEntry.grossByPeriod.map((g) => {
      const uomUpper = String(it.uom || 'NOS').toUpperCase();
      return uomUpper === 'NOS' || uomUpper === 'PCS' || uomUpper === 'SET'
        ? Math.ceil(g - 1e-9)
        : Math.round(g * 1000) / 1000;
    });

    let runningBal = inv.netUsableStock;
    const periodBuckets = [];
    let totalShortage = 0;

    periods.forEach((period, pIdx) => {
      const opening = runningBal;
      // B6 Fix: Include past-due / undated scheduled receipts in Period 0 so cards & table always reconcile
      const receiptsInPeriod = (inv.scheduledReceipts || []).filter((r) =>
        pIdx === 0
          ? (r.period === period.key || !r.period || r.period < period.key)
          : r.period === period.key
      );
      const scheduledQty = receiptsInPeriod.reduce((s, r) => s + Number(r.qty || 0), 0);
      const grossQty = grossRounded[pIdx] || 0;
      const netUsableQty = Math.round((reqEntry.netUsableByPeriod[pIdx] || 0) * 1000) / 1000;

      const availableBeforeGross = opening + scheduledQty;
      const projectedBeforeProposal = availableBeforeGross - grossQty;

      if (projectedBeforeProposal < 0) {
        addException('EX-008', code, `${period.label}: Negative projected stock (${projectedBeforeProposal} ${it.uom})`, 'HIGH', 'MRP & Planning', {
          requiredDate: period.startDate,
          shortageQty: Math.abs(projectedBeforeProposal),
          recommendedAction: 'Prioritize replenishment or expedite open supply'
        });
      }

      let rawNetNeed = 0;
      if (it.planningMethod === 'Reorder') {
        if (projectedBeforeProposal < reorderLvl) {
          rawNetNeed = maxStock > 0 ? Math.max(0, maxStock - projectedBeforeProposal) : Math.max(0, reorderLvl - projectedBeforeProposal);
        }
      } else {
        // Section 5.2 Formula: Net = max(MRP qty / safety stock qty) + scheduled receipts - Available -> covered when projected < safety
        if (projectedBeforeProposal < safety) {
          rawNetNeed = safety - projectedBeforeProposal;
        }
      }

      const lotResult = applyLotSizing(rawNetNeed, it, pIdx, grossRounded);
      const plannedOrderQty = lotResult.qty;
      const closingBalance = projectedBeforeProposal + plannedOrderQty;
      runningBal = closingBalance;

      if (rawNetNeed > 0) totalShortage += rawNetNeed;

      const sched = calculateBackwardSchedule(it, period.startDate, config);

      // Action messages: Reschedule In / Out / Cancel within Rescheduling Horizon
      receiptsInPeriod.forEach((rec) => {
        if (rec.sourceType === 'PO' && rec.expectedDate && rec.requiredDate) {
          const diffDays = Math.round((parseIsoDate(rec.expectedDate) - parseIsoDate(rec.requiredDate)) / 86400000);
          const effectiveReschedDays = Math.max(reschedHorizon, Number(config.dampenerDays || 0));
          if (diffDays > effectiveReschedDays) {
            actionMessages.push({
              id: `ACT-${actionMessages.length + 1}`,
              type: 'Reschedule In',
              itemCode: code,
              period: period.label,
              docRef: rec.docNo,
              suggestedDate: rec.requiredDate,
              detail: `${rec.docNo} arrives ${diffDays}d late (${rec.expectedDate} vs ${rec.requiredDate}). Move to ${rec.requiredDate}.`
            });
          } else if (diffDays < -effectiveReschedDays && grossQty === 0) {
            actionMessages.push({
              id: `ACT-${actionMessages.length + 1}`,
              type: 'Reschedule Out',
              itemCode: code,
              period: period.label,
              docRef: rec.docNo,
              suggestedDate: rec.requiredDate,
              detail: `${rec.docNo} arrives early (${rec.expectedDate}) with zero demand in ${period.label}. Postpone to ${rec.requiredDate}.`
            });
          }
        }
        if (rec.sourceType === 'PO' && grossRounded.every((g) => g === 0) && it.planningMethod === 'MRP') {
          actionMessages.push({
            id: `ACT-${actionMessages.length + 1}`,
            type: 'Cancel',
            itemCode: code,
            period: period.label,
            docRef: rec.docNo,
            detail: `${rec.docNo}: No requirement across planning horizon. Review cancellation.`
          });
        }
      });

      const effectiveDampenerQty = Math.max(Number(config.dampenerQty || 0), Number(it.dampenerQty || 0));
      if (plannedOrderQty > 0 && plannedOrderQty >= effectiveDampenerQty) {
        const proposalType = it.procurementType === 'Make' ? 'PRODUCTION' : it.procurementType === 'Subcontract' ? 'JOB_WORK' : 'PURCHASE';
        let targetDoc = proposalType === 'PRODUCTION' ? 'Manufacturing Order (MO)' : proposalType === 'JOB_WORK' ? 'Job Work MO' : 'Direct PO (CEO Approval)';
        if (proposalType === 'PURCHASE' && config.creationIndicator === 'PLANNED_ORDERS_ONLY') {
          targetDoc = 'Planned Order';
        }

        // Split proposals if exceeding maxOrderQty (BR-016)
        lotResult.splitQtyList.forEach((splitQty, sIdx) => {
          const propKey = `${code}|${period.key}|${sIdx + 1}`;
          const existingProtected = (state.mrpProposals || []).find(
            (p) => p.key === propKey && (p.firmed || p.status === 'FIRMED' || p.status === 'APPROVED' || p.converted)
          );

          if (existingProtected) {
            // BR-040 / TC-022: Protect firmed & approved proposals from automatic overwrite
            newProposals.push(existingProtected);
          } else {
            const propId = `MRP-PROP-${code}-${period.key.replace('-', '')}-${sIdx + 1}`;
            const rawVendorKey = it.procurementType === 'Subcontract'
              ? (it.preferredSubcontractor || '')
              : it.procurementType === 'Make'
              ? 'In-House'
              : (it.preferredSupplier || '');
            const matchedVendor = rawVendorKey && rawVendorKey !== 'In-House'
              ? (vendors || []).find(
                  (v) =>
                    (v.code || v.partner_code || v.id || '').toUpperCase() === String(rawVendorKey).toUpperCase() ||
                    (v.name || v.partner_name || '').toUpperCase() === String(rawVendorKey).toUpperCase()
                )
              : null;
            const resolvedVendorName = it.procurementType === 'Make'
              ? 'Flowtech Shop Floor'
              : matchedVendor
              ? `${matchedVendor.code || matchedVendor.id} — ${matchedVendor.name || matchedVendor.partner_name}`
              : rawVendorKey
              ? `${rawVendorKey} (${it.procurementLeadTimeDays || 0}d)`
              : 'Unassigned Vendor';
            if (it.procurementType !== 'Make' && !matchedVendor && !rawVendorKey) {
              addException('EX-005', code, `No preferred vendor mapped for ${it.procurementType} item ${code}`, 'MEDIUM', 'Purchase', {
                recommendedAction: 'Assign preferred supplier in Item Master'
              });
            }
            const vendorName = resolvedVendorName;

            const unitRate = Number(it.standardCost ?? it.rate ?? 0);
            const gstPct = Number(it.gstRate ?? 18);
            const estimatedTotalWithGst = Math.round(splitQty * unitRate * (1 + gstPct / 100) * 100) / 100;
            const stageObj = PUMP_PRODUCTION_STAGES.find((s) => s.stageNo === Number(it.productionStage || 5)) || PUMP_PRODUCTION_STAGES[4];
            const capacityLoadPct = it.procurementType === 'Make'
              ? Math.round(((stageObj.setupTimeHrs * 60 + splitQty * stageObj.runTimeMinPerUnit) / 480) * 100)
              : 0;

            const proposalObj = {
              id: propId,
              key: propKey,
              runId,
              itemCode: code,
              itemName: it.name,
              uom: it.uom || 'NOS',
              proposalType, // PURCHASE | PRODUCTION | JOB_WORK
              procurementType: it.procurementType,
              targetDoc,
              period: period.key,
              periodLabel: period.label,
              requiredDate: sched.requiredDate,
              plannedReleaseDate: sched.releaseDate,
              totalLeadDays: sched.totalLeadDays,
              grossQty,
              netUsableQty,
              netRequirementQty: Math.round(rawNetNeed * 1000) / 1000,
              qty: splitQty,
              splitsCount: lotResult.splits,
              unitRate,
              gstPct,
              estimatedTotalWithGst,
              issueStorageLocation: it.issueStorageLocation || 'WH-BLR-01 / RCK-A-01',
              capacityLoadPct,
              vendorCode: rawVendorKey,
              vendorName,
              subcontractProcess: it.subcontractProcess || '',
              bomRevisions: [...reqEntry.bomRevisionsUsed],
              isPastDue: sched.isPastDue,
              isInsideFreezeFence: sched.isInsideFreezeFence,
              blockedByQcHold: inv.qualityHoldStock > 0 && inv.usableStock === 0,
              firmed: false,
              approved: false,
              converted: false,
              convertedDocNo: null,
              status: 'PROPOSED',
              pegs: reqEntry.pegsByPeriod[pIdx] || [],
              createdAt: runAt
            };
            newProposals.push(proposalObj);

            // Pegging records (MRP_PEGGING)
            (reqEntry.pegsByPeriod[pIdx] || []).forEach((peg) => {
              peggingRows.push({
                id: `PEG-${peggingRows.length + 1}`,
                runId,
                proposalId: propId,
                itemCode: code,
                period: period.key,
                demandSourceType: peg.sourceType,
                demandSourceRef: peg.sourceRef,
                parentItemCode: peg.parentItemCode,
                peggedQty: Math.round(peg.qty * 1000) / 1000,
                proposedQty: splitQty,
                priorityLabel: peg.priorityLabel
              });
            });
          }
        });

        actionMessages.push({
          id: `ACT-${actionMessages.length + 1}`,
          type: 'Create',
          itemCode: code,
          period: period.label,
          docRef: `${code}-${period.key}`,
          detail: `Create ${it.procurementType} proposal for ${plannedOrderQty} ${it.uom} (Release ${sched.releaseDate})`
        });
        if (lotResult.splits > 1) {
          actionMessages.push({
            id: `ACT-${actionMessages.length + 1}`,
            type: 'Split',
            itemCode: code,
            period: period.label,
            docRef: `${code}-${period.key}`,
            detail: `${plannedOrderQty} exceeds max lot ${it.maxOrderQty}: split into ${lotResult.splits} orders`
          });
        }
        if (sched.isPastDue) {
          actionMessages.push({
            id: `ACT-${actionMessages.length + 1}`,
            type: 'Expedite',
            itemCode: code,
            period: period.label,
            docRef: `${code}-${period.key}`,
            detail: `Calculated release date ${sched.releaseDate} is in the past!`
          });
          addException('EX-013', code, `Planned release date ${sched.releaseDate} is overdue for ${period.label}`, 'HIGH', it.procurementType === 'Buy' ? 'Purchase' : 'Production', {
            requiredDate: sched.requiredDate,
            shortageQty: plannedOrderQty,
            recommendedAction: 'Expedite release or reschedule demand'
          });
        }
        if (sched.isInsideFreezeFence) {
          actionMessages.push({
            id: `ACT-${actionMessages.length + 1}`,
            type: 'Frozen',
            itemCode: code,
            period: period.label,
            docRef: `${code}-${period.key}`,
            detail: `Inside ${it.planningTimeFenceDays}-day planning freeze fence; requires planner/manager sign-off`
          });
        }
      } else {
        // BR-040 / TC-022: Even when net need is 0 (e.g., firmed proposal already covers it), preserve firmed/approved proposals
        (state.mrpProposals || [])
          .filter(
            (p) =>
              p.itemCode === code &&
              p.period === period.key &&
              (p.firmed || p.status === 'FIRMED' || p.status === 'APPROVED' || p.converted) &&
              !newProposals.some((np) => np.key === p.key)
          )
          .forEach((p) => newProposals.push(p));
      }

      const pegsInPeriod = reqEntry.pegsByPeriod[pIdx] || [];
      const peggedSources = [...new Set(pegsInPeriod.map((pg) => pg.sourceRef).filter(Boolean))];
      periodBuckets.push({
        period: period.key,
        periodLabel: period.label,
        exactRequiredDate: sched.requiredDate,
        peggedSources,
        opening,
        scheduledReceipts: scheduledQty,
        grossRequirement: grossQty,
        netUsableRequirement: netUsableQty,
        netShortage: Math.round(rawNetNeed * 1000) / 1000,
        plannedOrderQty,
        closingBalance,
        ready: availableBeforeGross >= grossQty
      });

      netRequirementsList.push({
        id: `NR-${code}-${period.key}`,
        runId,
        itemCode: code,
        itemName: it.name,
        uom: it.uom,
        period: period.key,
        periodLabel: period.label,
        grossQty,
        netUsableQty,
        availableStock: opening,
        scheduledReceipts: scheduledQty,
        safetyStock: safety,
        netRequirement: Math.round(rawNetNeed * 1000) / 1000,
        plannedOrderQty,
        projectedBalance: closingBalance
      });
    });

    // Excess inventory & shortage exceptions (EX-001, EX-002)
    const finalBalance = periodBuckets[periodBuckets.length - 1]?.closingBalance ?? inv.netUsableStock;
    if (totalShortage > 0) {
      addException('EX-001', code, `Net shortage of ${Math.round(totalShortage * 100) / 100} ${it.uom} across horizon`, 'HIGH', it.procurementType === 'Buy' ? 'Purchase' : 'Production', {
        shortageQty: Math.round(totalShortage * 100) / 100,
        recommendedAction: `Approve ${it.procurementType} proposal`
      });
    }
    if (maxStock > 0 && finalBalance > maxStock) {
      addException('EX-002', code, `Projected ending surplus ${finalBalance} exceeds max stock ${maxStock} ${it.uom}`, 'LOW', 'Stores & Inventory', {
        recommendedAction: 'Review surplus stock or postpone open orders'
      });
    }

    runDetails.push({
      itemCode: code,
      itemName: it.name,
      category: it.category,
      uom: it.uom,
      planningMethod: it.planningMethod,
      procurementType: it.procurementType,
      usableStock: inv.usableStock,
      netUsableStock: inv.netUsableStock,
      qualityHoldStock: inv.qualityHoldStock,
      rejectedStock: inv.rejectedStock,
      jobWorkerStock: inv.jobWorkerStock,
      openPoQty: inv.openPoQty,
      openMoQty: inv.openMoQty,
      expectedJwReturnQty: inv.expectedJwReturnQty,
      safetyStock: safety,
      totalGross: grossRounded.reduce((a, b) => a + b, 0),
      totalShortage: Math.round(totalShortage * 100) / 100,
      endingBalance: finalBalance,
      stdCost: Number(it.standardCost || it.purchase_price || 0),
      periodBuckets
    });
  });

  // Build Exact Date-Wise Material Requirement, OKST Stock, Pending PO, Shortage/Excess & Suggestions Rows
  // Plus 3-Month Item Summary Rows for Planner visibility
  const mrpDateSchedule = [];
  const mrpItemSummaries = [];
  const threeMonthPeriods = periods.slice(0, 3);
  const threeMonthKeys = new Set(threeMonthPeriods.map((p) => p.key));
  const threeMonthLabel = threeMonthPeriods.length > 0
    ? `${threeMonthPeriods[0].label} – ${threeMonthPeriods[threeMonthPeriods.length - 1].label}`
    : '3-Month Horizon';

  requirements.forEach((reqEntry, code) => {
    const it = itemMap.get(code);
    if (!it || it.planningMethod === 'Excluded' || !it.isActive) return;
    const inv = inventory.byItem[code] || { usableStock: 0, netUsableStock: 0, openPoQty: 0, scheduledReceipts: [] };
    const uomUpper = String(it.uom || 'NOS').toUpperCase();
    const isDiscrete = uomUpper === 'NOS' || uomUpper === 'PCS' || uomUpper === 'SET';
    const poReceipts = (inv.scheduledReceipts || []).filter((r) => r.sourceType === 'PO');
    const totalPendingPo = Math.round(poReceipts.reduce((s, r) => s + Number(r.qty || 0), 0) * 1000) / 1000;
    const poRefs = [...new Set(poReceipts.map((r) => r.docNo).filter(Boolean))];
    const pendingPoDetails = poReceipts.map((r) => ({
      docNo: r.docNo,
      qty: r.qty,
      orderDate: r.orderDate || '',
      expectedDate: r.expectedDate || ''
    }));
    const vendorName = it.procurementType === 'Make'
      ? 'In-House Production'
      : (it.preferredSubcontractor || it.preferredSupplier || 'Approved Vendor');

    const rowsForItem = [...dateRequirementMap.values()]
      .filter((r) => r.itemCode === code)
      .sort((a, b) => String(a.requiredDate).localeCompare(String(b.requiredDate)));

    if (rowsForItem.length === 0) {
      rowsForItem.push({
        itemCode: code,
        requiredDate: periods[0]?.startDate || todayStr,
        periodIdx: 0,
        rawQty: 0,
        sources: new Set(['Safety / Reorder'])
      });
    }

    let remOkst = Number(inv.netUsableStock ?? inv.usableStock ?? 0);
    let remPo = totalPendingPo;
    let total3MRequired = 0;

    rowsForItem.forEach((dr) => {
      const reqQty = isDiscrete ? Math.ceil(dr.rawQty - 1e-9) : Math.round(dr.rawQty * 1000) / 1000;
      const drPeriod = String(dr.requiredDate || '').slice(0, 7);
      if (threeMonthKeys.size === 0 || threeMonthKeys.has(drPeriod) || dr.periodIdx < 3) {
        total3MRequired += reqQty;
      }
      const availableBefore = remOkst + remPo;
      const netVar = Math.round((availableBefore - reqQty) * 1000) / 1000;
      const shortageQty = netVar < 0 ? Math.abs(netVar) : 0;
      const excessQty = netVar >= 0 ? netVar : 0;

      // Consume OKST first, then PO pool across chronological dates
      let need = reqQty;
      const usedOkst = Math.min(remOkst, need);
      remOkst = Math.max(0, remOkst - usedOkst);
      need -= usedOkst;
      const usedPo = Math.min(remPo, need);
      remPo = Math.max(0, remPo - usedPo);

      // Check if any Pending PO arrives AFTER the requirement date
      const latePo = pendingPoDetails.find((p) => p.expectedDate && dr.requiredDate && p.expectedDate > dr.requiredDate);
      const onTimePo = pendingPoDetails.find((p) => p.expectedDate && dr.requiredDate && p.expectedDate <= dr.requiredDate);
      const hasDelayedPo = Boolean(latePo && !onTimePo && usedPo > 0);

      const sched = calculateBackwardSchedule(it, dr.requiredDate, config);
      const isPastDue = Boolean(shortageQty > 0 && sched.releaseDate && sched.releaseDate < todayStr);
      const srcArr = [...dr.sources];
      const hasOaSrc = srcArr.some((s) => String(s).toUpperCase().startsWith('OA-') || String(s).toUpperCase().startsWith('SO-'));
      const hasFcSrc = srcArr.some((s) => String(s).toUpperCase().startsWith('FC-') || String(s).toUpperCase().includes('FORECAST'));
      const demandKind = hasOaSrc && hasFcSrc
        ? 'OA + Forecast'
        : hasOaSrc
        ? 'Confirm Order (OA)'
        : hasFcSrc
        ? 'Forecast'
        : srcArr.some((s) => String(s).toUpperCase().includes('MO'))
        ? 'Production Order'
        : 'Dependent / Safety';

      let suggestion = 'Sufficient OKST Stock — No order needed';
      if (shortageQty > 0) {
        const pastTag = isPastDue ? ' [PAST DUE]' : '';
        if (it.procurementType === 'Make') {
          suggestion = `Schedule MO for ${shortageQty} ${it.uom} · Start by ${sched.releaseDate}${pastTag}`;
        } else if (it.procurementType === 'Subcontract') {
          suggestion = `Issue Job Work DC for ${shortageQty} ${it.uom} · By ${sched.releaseDate} (${vendorName})${pastTag}`;
        } else {
          suggestion = `Raise Direct PO for ${shortageQty} ${it.uom} · Release by ${sched.releaseDate} (${vendorName})${pastTag}`;
        }
      } else if (hasDelayedPo) {
        suggestion = `Expedite ${latePo.docNo} (Due ${latePo.expectedDate} > Req ${dr.requiredDate})`;
      } else if (usedPo > 0) {
        suggestion = `Covered by OKST + Approved PO (${poRefs.slice(0, 2).join(', ') || 'Open PO'})`;
      }

      mrpDateSchedule.push({
        id: `DS-${code}-${dr.requiredDate}`,
        itemCode: code,
        itemName: it.name,
        okstStock: Number(inv.usableStock ?? 0),
        iqcHoldStock: Number(inv.qualityHoldStock ?? 0),
        reservedStock: Number(inv.reservedStock ?? 0),
        jobWorkerStock: Number(inv.jobWorkerStock ?? 0),
        uom: it.uom,
        procurementType: it.procurementType,
        requiredDate: dr.requiredDate,
        sources: srcArr,
        demandKind,
        requiredQty: reqQty,
        pendingPoQty: totalPendingPo,
        pendingPoRefs: poRefs,
        pendingPoDetails,
        pendingCeoPoQty: Number(inv.pendingCeoPoQty ?? 0),
        pendingCeoPoRefs: inv.pendingCeoPoRefs || [],
        hasDelayedPo,
        delayedPoRef: hasDelayedPo ? latePo?.docNo : null,
        delayedPoDate: hasDelayedPo ? latePo?.expectedDate : null,
        variance: netVar,
        shortageQty,
        excessQty,
        releaseDate: sched.releaseDate,
        isPastDue,
        suggestion
      });
    });

    const okstVal = Number(inv.usableStock ?? 0);
    const sumReq = Math.round(total3MRequired * 1000) / 1000;
    const sumVariance = Math.round(((okstVal + totalPendingPo) - sumReq) * 1000) / 1000;
    const sumShortage = sumVariance < 0 ? Math.abs(sumVariance) : 0;
    const sumExcess = sumVariance >= 0 ? sumVariance : 0;
    const isFgItem = String(it.type || '').toLowerCase().includes('finished') || code.endsWith('-ASM');

    // Compute lot-sized Recommended Order Qty applying MOQ & Order Multiple (Rounding)
    const moqVal = Math.max(0, Number(it.moq || 0));
    const multVal = Math.max(0, Number(it.orderMultiple || it.roundingValue || 0));
    let recommendedOrderQty = sumShortage;
    if (recommendedOrderQty > 0) {
      if (moqVal > 0 && recommendedOrderQty < moqVal) recommendedOrderQty = moqVal;
      if (multVal > 1) recommendedOrderQty = Math.ceil(recommendedOrderQty / multVal) * multVal;
      if (isDiscrete) recommendedOrderQty = Math.ceil(recommendedOrderQty - 1e-9);
    }

    const firstShortRow = rowsForItem.find((dr) => dr.rawQty > 0) || rowsForItem[0];
    const sumSched = calculateBackwardSchedule(it, firstShortRow?.requiredDate || todayStr, config);
    const sumPastDue = Boolean(sumShortage > 0 && sumSched.releaseDate && sumSched.releaseDate < todayStr);

    mrpItemSummaries.push({
      id: `SUM-3M-${code}`,
      itemCode: code,
      itemName: it.name,
      uom: it.uom,
      procurementType: it.procurementType,
      isFgItem,
      horizonLabel: threeMonthLabel,
      okstStock: okstVal,
      iqcHoldStock: Number(inv.qualityHoldStock ?? 0),
      reservedStock: Number(inv.reservedStock ?? 0),
      jobWorkerStock: Number(inv.jobWorkerStock ?? 0),
      total3MRequiredQty: sumReq,
      totalPendingPoQty: totalPendingPo,
      pendingPoRefs: poRefs,
      pendingPoDetails,
      pendingCeoPoQty: Number(inv.pendingCeoPoQty ?? 0),
      pendingCeoPoRefs: inv.pendingCeoPoRefs || [],
      netVariance: sumVariance,
      shortageQty: sumShortage,
      excessQty: sumExcess,
      moq: moqVal,
      orderMultiple: multVal,
      recommendedOrderQty,
      releaseDate: sumSched.releaseDate,
      isPastDue: sumPastDue,
      summarySuggestion: sumShortage > 0
        ? (it.procurementType === 'Make'
            ? `3M Net Short: ${sumShortage} → Build MO ${recommendedOrderQty} ${it.uom}`
            : it.procurementType === 'Subcontract'
            ? `3M Net Short: ${sumShortage} → JW DC ${recommendedOrderQty} ${it.uom} (${vendorName})`
            : `3M Net Short: ${sumShortage} → Direct PO ${recommendedOrderQty} ${it.uom}${recommendedOrderQty > sumShortage ? ` (MOQ/Mult)` : ''} (${vendorName})`)
        : (totalPendingPo > 0
            ? `3M Covered by OKST (${okstVal}) + Approved PO (${totalPendingPo})`
            : `3M Fully Covered by OKST Stock (${okstVal} ${it.uom})`)
    });
  });
  mrpDateSchedule.sort((a, b) => String(a.requiredDate).localeCompare(String(b.requiredDate)) || b.shortageQty - a.shortageQty);

  // CRP Capacity Hook (EX-009) when enabled
  if (config.enableCapacityCheck) {
    const makeCount = newProposals.filter((p) => p.proposalType === 'PRODUCTION').length;
    if (makeCount > 25) {
      addException('EX-009', 'PLANT-CAPACITY', `${makeCount} production proposals exceed standard work-center threshold`, 'MEDIUM', 'Production', {
        recommendedAction: 'Refer to CRP engine for work-center leveling'
      });
    }
  }

  // Step 5: Run Comparison against Previous Run (BR-041)
  const prevProposals = state.mrpProposals || [];
  const prevMap = new Map(prevProposals.map((p) => [p.key, p]));
  const curMap = new Map(newProposals.map((p) => [p.key, p]));
  const comparisonRows = [];

  newProposals.forEach((cur) => {
    const prev = prevMap.get(cur.key);
    let changeType = 'New';
    if (prev) {
      if (cur.qty > prev.qty) changeType = 'Increased';
      else if (cur.qty < prev.qty) changeType = 'Reduced';
      else if (cur.requiredDate !== prev.requiredDate) changeType = 'Rescheduled';
      else changeType = 'Unchanged';
    }
    cur.changeType = changeType;
    comparisonRows.push({
      key: cur.key,
      itemCode: cur.itemCode,
      itemName: cur.itemName,
      period: cur.periodLabel,
      previousQty: prev ? prev.qty : 0,
      currentQty: cur.qty,
      changeType
    });
  });

  prevProposals.forEach((prev) => {
    if (!curMap.has(prev.key) && !prev.converted) {
      comparisonRows.push({
        key: prev.key,
        itemCode: prev.itemCode,
        itemName: prev.itemName,
        period: prev.periodLabel || prev.period,
        previousQty: prev.qty,
        currentQty: 0,
        changeType: 'Cancelled'
      });
    }
  });

  const comparisonSummary = {
    newCount: comparisonRows.filter((r) => r.changeType === 'New').length,
    increasedCount: comparisonRows.filter((r) => r.changeType === 'Increased').length,
    reducedCount: comparisonRows.filter((r) => r.changeType === 'Reduced').length,
    cancelledCount: comparisonRows.filter((r) => r.changeType === 'Cancelled').length,
    rescheduledCount: comparisonRows.filter((r) => r.changeType === 'Rescheduled').length,
    unchangedCount: comparisonRows.filter((r) => r.changeType === 'Unchanged').length
  };

  // Production Readiness by FG Pump Model
  const pumpDemands = demands.filter((d) => {
    const it = itemMap.get(d.itemCode);
    return it && ((it.type || '').toLowerCase().includes('finished') || (it.code || '').endsWith('-ASM') || d.sourceType === 'SALES_ORDER' || d.sourceType === 'FORECAST');
  });

  const pumpReadinessMap = new Map();
  pumpDemands.forEach((pd) => {
    if (!pumpReadinessMap.has(pd.itemCode)) {
      pumpReadinessMap.set(pd.itemCode, {
        pumpCode: pd.itemCode,
        pumpName: pd.itemName,
        totalDemand: 0,
        blockingShortages: [],
        readinessPct: 100
      });
    }
    pumpReadinessMap.get(pd.itemCode).totalDemand += pd.qty;
  });

  pumpReadinessMap.forEach((entry, pCode) => {
    const childLines = bomExplosionRows.filter((b) => b.parentItemCode === pCode);
    const uniqueChildren = [...new Set(childLines.map((c) => c.componentCode))];
    const shortChildren = uniqueChildren.filter((cCode) => {
      const det = runDetails.find((d) => d.itemCode === cCode);
      return det && det.totalShortage > 0;
    });
    entry.totalComponents = uniqueChildren.length;
    entry.shortComponents = shortChildren.length;
    entry.blockingShortages = shortChildren;
    entry.readinessPct = uniqueChildren.length > 0
      ? Math.round(((uniqueChildren.length - shortChildren.length) / uniqueChildren.length) * 100)
      : 100;
  });

  const summaryMetrics = {
    totalMaterialsPlanned: runDetails.length,
    itemsWithShortage: runDetails.filter((d) => d.totalShortage > 0).length,
    totalShortageQty: Math.round(runDetails.reduce((s, d) => s + d.totalShortage, 0) * 100) / 100,
    totalProposals: newProposals.length,
    purchaseProposals: newProposals.filter((p) => p.proposalType === 'PURCHASE').length,
    productionProposals: newProposals.filter((p) => p.proposalType === 'PRODUCTION').length,
    jobWorkProposals: newProposals.filter((p) => p.proposalType === 'JOB_WORK').length,
    totalExceptions: exceptions.length,
    highSeverityExceptions: exceptions.filter((e) => e.severity === 'HIGH').length,
    totalActionMessages: actionMessages.length,
    overallReadinessPct: pumpReadinessMap.size > 0
      ? Math.round([...pumpReadinessMap.values()].reduce((s, p) => s + p.readinessPct, 0) / pumpReadinessMap.size)
      : 100
  };

  const runHeader = {
    runId,
    runMode,
    isSimulation,
    plant: config.plant,
    warehouse: config.warehouse,
    fromDate: config.fromDate,
    toDate: config.toDate,
    runDate: config.runDate || toIsoDate(new Date()),
    notes: config.notes || '',
    horizonMonths: periods.length,
    selectiveItem,
    initiatedBy: state.currentEmployee?.name || 'MRP Planner',
    runAt,
    configSnapshot: config,
    summaryMetrics,
    comparisonSummary
  };

  return {
    runHeader,
    periods,
    demands,
    forecastConsumptionLog,
    inventory,
    bomExplosionRows,
    runDetails,
    mrpDateSchedule,
    mrpItemSummaries,
    netRequirements: netRequirementsList,
    proposals: newProposals,
    pegging: peggingRows,
    exceptions,
    actionMessages,
    comparisonRows,
    pumpReadiness: [...pumpReadinessMap.values()],
    fingerprints
  };
};
