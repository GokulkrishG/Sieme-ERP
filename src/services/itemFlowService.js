/**
 * SIEME BEE — End-to-End Item Flow, 9-Bucket Double-Entry Ledger,
 * Stage Routing, Reconciliation & Forward/Backward Serial Genealogy Service.
 * Strictly additive to the existing ERP store and MRP engine.
 */

export const ITEM_FLOW_BUCKETS = [
  { key: 'IQC_HOLD', label: 'IQC Hold (Locked)', usableInMrp: false, color: 'amber' },
  { key: 'OKST', label: 'OKST (Usable Stores)', usableInMrp: true, color: 'emerald' },
  { key: 'RJST', label: 'RJST (Rejected)', usableInMrp: false, color: 'rose' },
  { key: 'REWORK_HOLD', label: 'Rework Hold', usableInMrp: false, color: 'orange' },
  { key: 'WIP', label: 'WIP (On MO)', usableInMrp: false, color: 'indigo' },
  { key: 'AT_SUBCONTRACTOR', label: 'At Subcontractor', usableInMrp: false, color: 'teal' },
  { key: 'SCRAP', label: 'Scrap (Written Off)', usableInMrp: false, color: 'slate' },
  { key: 'FG_STOCK', label: 'FG Stock (Serialised)', usableInMrp: true, color: 'green' },
  { key: 'HELD_SERIAL', label: 'Held Serial (Test Fail)', usableInMrp: false, color: 'red' }
];

export const ITEM_STAGE_ROUTINGS = {
  'RM-CAST-1530': { stages: [1, 2, 4], defaultLossPct: { 1: 2, 2: 2, 4: 2 }, inspectionMode: 'SAMPLE', sampleSize: 8, acceptNo: 0, rejectNo: 1, drawingRevision: 'Rev B' },
  'SFG-CAS-1530': { stages: [1, 2, 4], defaultLossPct: { 1: 2, 2: 2, 4: 2 }, inspectionMode: 'SAMPLE', sampleSize: 8, acceptNo: 0, rejectNo: 1, drawingRevision: 'Rev B' },
  'SFG-WND-1530': { stages: [3], defaultLossPct: { 3: 1 }, inspectionMode: 'SAMPLE', sampleSize: 5, acceptNo: 0, rejectNo: 1, drawingRevision: 'Rev A' },
  'FG-PUMP-1530': { stages: [5, 6, 7, 8], defaultLossPct: { 5: 0, 6: 0, 7: 0, 8: 0 }, inspectionMode: '100%', sampleSize: 0, acceptNo: 0, rejectNo: 1, drawingRevision: 'Rev C' },
  'FT-1530-ASM': { stages: [5, 6, 7, 8], defaultLossPct: { 5: 0, 6: 0, 7: 0, 8: 0 }, inspectionMode: '100%', sampleSize: 0, acceptNo: 0, rejectNo: 1, drawingRevision: 'Rev C' },
  'FT-CP-100': { stages: [5, 6, 7, 8], defaultLossPct: { 5: 0, 6: 0, 7: 0, 8: 0 }, inspectionMode: '100%', sampleSize: 0, acceptNo: 0, rejectNo: 1, drawingRevision: 'Rev C' }
};

export const CONCESSION_APPROVER_ROLES = ['QC_MANAGER', 'PRODUCTION_MANAGER', 'ADMIN', 'SUPER_ADMIN'];
export const DISPOSITION_APPROVER_ROLES = ['QC_MANAGER', 'PRODUCTION_MANAGER', 'PURCHASE_MANAGER', 'ADMIN', 'SUPER_ADMIN'];

export const getRoutingForItem = (itemCode) => {
  const key = String(itemCode || '').toUpperCase();
  return ITEM_STAGE_ROUTINGS[key] || {
    stages: [1, 2, 3, 4, 5, 6, 7, 8],
    defaultLossPct: { 1: 2, 2: 2, 3: 1, 4: 2, 5: 0, 6: 0, 7: 0, 8: 0 },
    inspectionMode: 'SAMPLE',
    sampleSize: 8,
    acceptNo: 0,
    rejectNo: 1,
    drawingRevision: 'Rev A'
  };
};

export const createEmptyBatchRecord = ({ itemCode, batchNumber, grnNumber = '', supplierBatch = '', receivedQty = 0 }) => ({
  itemCode: String(itemCode || '').toUpperCase(),
  batchNumber,
  grnNumber,
  supplierBatch: supplierBatch || batchNumber,
  receivedQty: Number(receivedQty || 0),
  buckets: {
    IQC_HOLD: 0,
    OKST: 0,
    RJST: 0,
    REWORK_HOLD: 0,
    WIP: 0,
    AT_SUBCONTRACTOR: 0,
    SCRAP: 0,
    FG_STOCK: 0,
    HELD_SERIAL: 0
  },
  reworkDispositions: [],
  iqcRecords: [],
  updatedAt: new Date().toISOString()
});

/**
 * Atomic double-entry transfer between stock buckets for a specific batch.
 * Never edits balances directly without equal-and-opposite ledger entries.
 */
export const transferBatchBucket = (flowState, params) => {
  const {
    itemCode,
    batchNumber,
    grnNumber = '',
    supplierBatch = '',
    fromBucket = null,
    toBucket,
    qty,
    refDoc = '',
    stageNo = null,
    reason = '',
    actor = 'System',
    actorRole = 'SYSTEM',
    approvedBy = '',
    isConcession = false
  } = params;

  const moveQty = Number(qty || 0);
  if (!(moveQty > 0)) {
    throw new Error(`Invalid transfer quantity (${qty}): must be greater than zero.`);
  }
  if (!ITEM_FLOW_BUCKETS.some((b) => b.key === toBucket)) {
    throw new Error(`Invalid target stock bucket "${toBucket}".`);
  }
  if (fromBucket && !ITEM_FLOW_BUCKETS.some((b) => b.key === fromBucket)) {
    throw new Error(`Invalid source stock bucket "${fromBucket}".`);
  }

  // Enforce concession / out-of-flow governance (Prompt 25 Sec 3 & 7)
  if (isConcession) {
    if (!approvedBy) {
      throw new Error('Out-of-flow concession move requires an authorized approver.');
    }
    if (actorRole && actorRole !== 'SYSTEM' && !CONCESSION_APPROVER_ROLES.includes(actorRole)) {
      throw new Error(`Role "${actorRole}" is not authorized to approve concession bucket moves.`);
    }
  } else if ((toBucket === 'WIP' || toBucket === 'AT_SUBCONTRACTOR') && fromBucket !== 'OKST' && fromBucket !== 'WIP') {
    throw new Error(`Normal issue to ${toBucket} must come from OKST (attempted from ${fromBucket}). Use an approved Concession if exceptional.`);
  }

  const batchBuckets = [...(flowState.batchBuckets || [])];
  const idx = batchBuckets.findIndex((b) => b.batchNumber === batchNumber && b.itemCode === String(itemCode || '').toUpperCase());
  const current = idx >= 0
    ? { ...batchBuckets[idx], buckets: { ...batchBuckets[idx].buckets } }
    : createEmptyBatchRecord({ itemCode, batchNumber, grnNumber, supplierBatch, receivedQty: 0 });

  if (fromBucket) {
    const avail = Number(current.buckets[fromBucket] || 0);
    if (avail < moveQty) {
      throw new Error(`Insufficient balance in ${fromBucket} for ${itemCode} / ${batchNumber}: available ${avail}, requested ${moveQty}. Negative balances are prohibited.`);
    }
    current.buckets[fromBucket] = Math.round((avail - moveQty) * 1000) / 1000;
  } else if (toBucket === 'IQC_HOLD') {
    current.receivedQty = Math.round((Number(current.receivedQty || 0) + moveQty) * 1000) / 1000;
  }

  current.buckets[toBucket] = Math.round((Number(current.buckets[toBucket] || 0) + moveQty) * 1000) / 1000;
  current.updatedAt = new Date().toISOString();

  if (idx >= 0) batchBuckets[idx] = current;
  else batchBuckets.unshift(current);

  const ts = new Date().toISOString();
  const txGroupId = `BFX-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const newLedgerEntries = [];

  if (fromBucket) {
    newLedgerEntries.push({
      id: `${txGroupId}-OUT`,
      txGroupId,
      timestamp: ts,
      itemCode: current.itemCode,
      batchNumber,
      bucket: fromBucket,
      deltaQty: -moveQty,
      balanceAfter: current.buckets[fromBucket],
      counterBucket: toBucket,
      refDoc,
      stageNo,
      reason,
      isConcession,
      approvedBy: approvedBy || null,
      actor,
      actorRole
    });
  }
  newLedgerEntries.push({
    id: `${txGroupId}-IN`,
    txGroupId,
    timestamp: ts,
    itemCode: current.itemCode,
    batchNumber,
    bucket: toBucket,
    deltaQty: moveQty,
    balanceAfter: current.buckets[toBucket],
    counterBucket: fromBucket || 'SUPPLIER_RECEIPT',
    refDoc,
    stageNo,
    reason,
    isConcession,
    approvedBy: approvedBy || null,
    actor,
    actorRole
  });

  return {
    batchBuckets,
    bucketLedger: [...newLedgerEntries, ...(flowState.bucketLedger || [])],
    batchRecord: current
  };
};

/**
 * Step 1: GRN Receipt -> IQC_HOLD (requires varianceReason if billedQty !== receivedQty)
 */
export const receiveGrnIntoFlow = (flowState, grnInput) => {
  const billed = Number(grnInput.billedQty ?? grnInput.receivedQty ?? 0);
  const received = Number(grnInput.receivedQty ?? 0);
  if (billed !== received && !String(grnInput.varianceReason || '').trim()) {
    throw new Error(`Billed qty (${billed}) differs from received qty (${received}). A variance reason is mandatory before GRN submission.`);
  }
  return transferBatchBucket(flowState, {
    itemCode: grnInput.itemCode,
    batchNumber: grnInput.batchNumber,
    grnNumber: grnInput.grnNumber,
    supplierBatch: grnInput.supplierBatch || grnInput.batchNumber,
    fromBucket: null,
    toBucket: 'IQC_HOLD',
    qty: received,
    refDoc: grnInput.grnNumber,
    reason: billed !== received ? `GRN Receipt (Variance: ${grnInput.varianceReason})` : 'GRN Inward Receipt',
    actor: grnInput.actor || 'Stores Staff',
    actorRole: grnInput.actorRole || 'STORES_STAFF'
  });
};

/**
 * Step 2: IQC Inspection -> OKST (accepted) + RJST (rejected)
 */
export const inspectIqcBatch = (flowState, params) => {
  const { itemCode, batchNumber, inspectedQty, rejectedQty = 0, acceptedQty, drawingRevision = 'Rev B', remarks = '', actor = 'QC Inspector', actorRole = 'QC_STAFF' } = params;
  let state = flowState;
  const batch = (state.batchBuckets || []).find((b) => b.batchNumber === batchNumber && b.itemCode === String(itemCode || '').toUpperCase());
  if (!batch) throw new Error(`Batch ${batchNumber} not found for IQC.`);
  const holdQty = Number(batch.buckets.IQC_HOLD || 0);
  const rej = Number(rejectedQty || 0);
  const acc = acceptedQty !== undefined ? Number(acceptedQty) : Math.max(0, holdQty - rej);
  if (acc + rej > holdQty) {
    throw new Error(`Accepted (${acc}) + Rejected (${rej}) exceeds IQC Hold balance (${holdQty}).`);
  }

  if (acc > 0) {
    state = transferBatchBucket(state, {
      itemCode,
      batchNumber,
      fromBucket: 'IQC_HOLD',
      toBucket: 'OKST',
      qty: acc,
      refDoc: `IQC-${batchNumber}`,
      reason: `IQC Accepted (${inspectedQty} inspected, ${drawingRevision})`,
      actor,
      actorRole
    });
  }
  if (rej > 0) {
    state = transferBatchBucket(state, {
      itemCode,
      batchNumber,
      fromBucket: 'IQC_HOLD',
      toBucket: 'RJST',
      qty: rej,
      refDoc: `IQC-${batchNumber}`,
      reason: `IQC Rejected (${remarks || 'Failed inspection'})`,
      actor,
      actorRole
    });
  }

  const nextBuckets = (state.batchBuckets || []).map((b) =>
    b.batchNumber === batchNumber && b.itemCode === String(itemCode || '').toUpperCase()
      ? {
          ...b,
          iqcRecords: [
            ...(b.iqcRecords || []),
            { id: `IQC-${Date.now()}`, inspectedQty, acceptedQty: acc, rejectedQty: rej, drawingRevision, remarks, inspectedBy: actor, inspectedAt: new Date().toISOString() }
          ]
        }
      : b
  );
  return { ...state, batchBuckets: nextBuckets };
};

/**
 * Step 6: Job Work DC Return Reconciliation (allows loss within stage allowance, blocks over-loss)
 */
export const receiveJobWorkReturnInFlow = (flowState, params) => {
  const { itemCode, batchNumber, dcNo, sentQty, returnedQty, allowedLossQty = 0, requireIqc = false, actor = 'Job Work Staff', actorRole = 'JOB_WORK_STAFF' } = params;
  const sent = Number(sentQty || 0);
  const ret = Number(returnedQty || 0);
  const loss = Math.max(0, sent - ret);
  if (loss > Number(allowedLossQty || 0)) {
    throw new Error(`Job Work DC ${dcNo} blocked: vendor loss (${loss}) exceeds allowed allowance (${allowedLossQty}).`);
  }
  let state = flowState;
  if (ret > 0) {
    state = transferBatchBucket(state, {
      itemCode,
      batchNumber,
      fromBucket: 'AT_SUBCONTRACTOR',
      toBucket: requireIqc ? 'IQC_HOLD' : 'OKST',
      qty: ret,
      refDoc: dcNo,
      stageNo: 4,
      reason: `Job Work DC ${dcNo} Return`,
      actor,
      actorRole
    });
  }
  if (loss > 0) {
    state = transferBatchBucket(state, {
      itemCode,
      batchNumber,
      fromBucket: 'AT_SUBCONTRACTOR',
      toBucket: 'SCRAP',
      qty: loss,
      refDoc: dcNo,
      stageNo: 4,
      reason: `Job Work DC ${dcNo} Vendor Loss (within allowance ${allowedLossQty})`,
      actor,
      actorRole
    });
  }
  return state;
};

/**
 * Step 11: MO Closure Reconciliation Guard (Prompt 25 Sec 4.11 & Sec 6.2)
 */
export const validateMoClosure = (moSummary) => {
  const issued = Number(moSummary.issuedQty || 0);
  const good = Number(moSummary.goodPumps || 0);
  const scrap = Number(moSummary.scrapQty || 0);
  const rejected = Number(moSummary.rejectedQty || 0);
  const reworkHold = Number(moSummary.reworkHoldQty || 0);
  const held = Number(moSummary.heldQty || 0);
  const wip = Number(moSummary.wipQty || 0);
  const pendingDisposition = Boolean(moSummary.hasPendingReworkDisposition);

  const accounted = good + scrap + rejected + reworkHold + held + wip;
  const diff = Math.round((issued - accounted) * 1000) / 1000;

  if (wip > 0) {
    return { canClose: false, diff, reason: `Cannot close MO: ${wip} units still remaining in WIP.` };
  }
  if (pendingDisposition) {
    return { canClose: false, diff, reason: 'Cannot close MO: REWORK_HOLD quantity requires an approved disposition before closure.' };
  }
  if (Math.abs(diff) > 1e-6) {
    return {
      canClose: false,
      diff,
      reason: `MO reconciliation mismatch: Issued (${issued}) != Good (${good}) + Scrap (${scrap}) + Rejected (${rejected}) + Rework Hold (${reworkHold}) + Held (${held}) + WIP (${wip}). Variance: ${diff}`
    };
  }
  return { canClose: true, diff: 0, reason: '100% Reconciled' };
};

/**
 * Section 6.1: Batch-level Conservation Reconciliation
 * Received = OKST + RJST + SCRAP + REWORK_HOLD + AT_SUBCONTRACTOR + WIP + FG_STOCK + HELD_SERIAL (+ IQC_HOLD)
 */
export const reconcileBatchFlow = (batchRecord) => {
  const b = batchRecord?.buckets || {};
  const received = Number(batchRecord?.receivedQty || 0);
  const bucketKeys = Object.keys(b);
  const hasNegative = bucketKeys.some((k) => Number(b[k] || 0) < 0);
  const totalInBuckets = bucketKeys.reduce((s, k) => s + Number(b[k] || 0), 0);
  const variance = Math.round((received - totalInBuckets) * 1000) / 1000;
  return {
    batchNumber: batchRecord?.batchNumber,
    itemCode: batchRecord?.itemCode,
    receivedQty: received,
    totalInBuckets,
    variance,
    hasNegative,
    reconciled: !hasNegative && Math.abs(variance) < 1e-6
  };
};

export const traceForwardByBatch = (batchNumber, serialGenealogies = []) =>
  (serialGenealogies || []).filter((g) =>
    [g.casingBatch, g.statorBatch, g.shaftBatch, g.sealBatch].includes(batchNumber)
  );

export const traceBackwardBySerial = (serialNo, serialGenealogies = []) =>
  (serialGenealogies || []).find((g) => g.serialNo === serialNo) || null;
