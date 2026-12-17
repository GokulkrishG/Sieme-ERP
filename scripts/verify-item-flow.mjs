import {
  receiveGrnIntoFlow,
  inspectIqcBatch,
  transferBatchBucket,
  receiveJobWorkReturnInFlow,
  validateMoClosure,
  reconcileBatchFlow,
  traceForwardByBatch,
  traceBackwardBySerial
} from '../src/services/itemFlowService.js';

let failed = 0;
const assert = (name, cond, detail = '') => {
  if (!cond) {
    console.error(`[FAIL] ${name}: ${detail}`);
    failed += 1;
  } else {
    console.log(`[PASS] ${name}`);
  }
};

let state = { batchBuckets: [], bucketLedger: [] };
const BATCH = 'BATCH-2026-089';
const ITEM = 'RM-CAST-1530';

// Test 1: Receive 50, inspect 8 with 3 rejects -> 47 OKST, 3 RJST, variance reason enforced
let grnVarianceBlocked = false;
try {
  receiveGrnIntoFlow(state, { itemCode: ITEM, batchNumber: BATCH, grnNumber: 'GRN-2026-0001', billedQty: 52, receivedQty: 50 });
} catch {
  grnVarianceBlocked = true;
}
assert('P25-01a: Billed vs Received mismatch without variance reason is blocked', grnVarianceBlocked);

state = receiveGrnIntoFlow(state, { itemCode: ITEM, batchNumber: BATCH, grnNumber: 'GRN-2026-0001', billedQty: 50, receivedQty: 50 });
state = inspectIqcBatch(state, { itemCode: ITEM, batchNumber: BATCH, inspectedQty: 8, rejectedQty: 3, drawingRevision: 'Rev B' });
const b1 = state.batchBuckets[0];
assert('P25-01b: Receive 50, reject 3 -> OKST 47, RJST 3, 100% reconciled',
  b1.buckets.OKST === 47 && b1.buckets.RJST === 3 && b1.buckets.IQC_HOLD === 0 && reconcileBatchFlow(b1).reconciled
);

// Test 2: Issue 45 to MO -> OKST 2, WIP 45. Issuing 48 when 47 accepted -> refused
let overIssueBlocked = false;
try {
  transferBatchBucket(state, { itemCode: ITEM, batchNumber: BATCH, fromBucket: 'OKST', toBucket: 'WIP', qty: 48, refDoc: 'MO-2026-0001' });
} catch {
  overIssueBlocked = true;
}
assert('P25-02a: Issue above OKST (48 > 47) is refused', overIssueBlocked);

state = transferBatchBucket(state, { itemCode: ITEM, batchNumber: BATCH, fromBucket: 'OKST', toBucket: 'WIP', qty: 45, refDoc: 'MO-2026-0001' });
assert('P25-02b: Issue 45 to MO -> OKST 2, WIP 45',
  state.batchBuckets[0].buckets.OKST === 2 && state.batchBuckets[0].buckets.WIP === 45 && reconcileBatchFlow(state.batchBuckets[0]).reconciled
);

// Test 3: Leak test 44 pass, 1 fail -> 1 to REWORK_HOLD
state = transferBatchBucket(state, { itemCode: ITEM, batchNumber: BATCH, fromBucket: 'WIP', toBucket: 'REWORK_HOLD', qty: 1, stageNo: 2, refDoc: 'MO-2026-0001', reason: 'Pin-hole leak' });
assert('P25-03: Leak test fail moves 1 to REWORK_HOLD',
  state.batchBuckets[0].buckets.REWORK_HOLD === 1 && state.batchBuckets[0].buckets.WIP === 44
);

// Test 4: Job work send 44 -> AT_SUBCONTRACTOR; over-loss blocked; exact return closes
state = transferBatchBucket(state, { itemCode: ITEM, batchNumber: BATCH, fromBucket: 'WIP', toBucket: 'AT_SUBCONTRACTOR', qty: 44, stageNo: 4, refDoc: 'DC-26-0001' });
let overLossBlocked = false;
try {
  receiveJobWorkReturnInFlow(state, { itemCode: ITEM, batchNumber: BATCH, dcNo: 'DC-26-0001', sentQty: 44, returnedQty: 42, allowedLossQty: 1 });
} catch {
  overLossBlocked = true;
}
assert('P25-04a: Job work return with loss above allowance (2 > 1) is blocked', overLossBlocked);

state = receiveJobWorkReturnInFlow(state, { itemCode: ITEM, batchNumber: BATCH, dcNo: 'DC-26-0001', sentQty: 44, returnedQty: 44, allowedLossQty: 1 });
assert('P25-04b: Job work return 44 -> OKST back up cleanly with 0 loss',
  state.batchBuckets[0].buckets.AT_SUBCONTRACTOR === 0 && state.batchBuckets[0].buckets.OKST === 46
);

// Test 5: Re-issue 44 for Assembly -> 42 FG_STOCK, 2 HELD_SERIAL
state = transferBatchBucket(state, { itemCode: ITEM, batchNumber: BATCH, fromBucket: 'OKST', toBucket: 'WIP', qty: 44, stageNo: 5, refDoc: 'MO-2026-0001' });
state = transferBatchBucket(state, { itemCode: ITEM, batchNumber: BATCH, fromBucket: 'WIP', toBucket: 'FG_STOCK', qty: 42, stageNo: 6, refDoc: 'TEST-PASS' });
state = transferBatchBucket(state, { itemCode: ITEM, batchNumber: BATCH, fromBucket: 'WIP', toBucket: 'HELD_SERIAL', qty: 2, stageNo: 6, refDoc: 'TEST-FAIL', reason: 'High vibration' });
assert('P25-05: Assembly & Final test -> 42 FG_STOCK, 2 HELD_SERIAL, WIP 0',
  state.batchBuckets[0].buckets.FG_STOCK === 42 && state.batchBuckets[0].buckets.HELD_SERIAL === 2 && state.batchBuckets[0].buckets.WIP === 0 && reconcileBatchFlow(state.batchBuckets[0]).reconciled
);

// Test 6: MO closure check (blocked if WIP > 0 or pending disposition or variance; passes when 45 = 42 + 1 + 1 + 1 + 0)
const blockedClose = validateMoClosure({ issuedQty: 45, goodPumps: 42, scrapQty: 1, rejectedQty: 1, reworkHoldQty: 1, heldQty: 0, wipQty: 0, hasPendingReworkDisposition: true });
const okClose = validateMoClosure({ issuedQty: 45, goodPumps: 42, scrapQty: 1, rejectedQty: 1, reworkHoldQty: 1, heldQty: 0, wipQty: 0, hasPendingReworkDisposition: false });
assert('P25-06: MO closure blocked on pending rework disposition and passes on 100% reconciliation', !blockedClose.canClose && okClose.canClose);

// Test 7: Forward & Backward Serial Genealogy
const serials = [
  { serialNo: 'FT-1530-0001', casingBatch: BATCH, statorBatch: 'BAT-WND-01', shaftBatch: 'BAT-SHA-01', sealBatch: 'BAT-SEAL-01', moNumber: 'MO-2026-0001' },
  { serialNo: 'FT-1530-0002', casingBatch: BATCH, statorBatch: 'BAT-WND-01', shaftBatch: 'BAT-SHA-01', sealBatch: 'BAT-SEAL-01', moNumber: 'MO-2026-0001' }
];
assert('P25-07: Forward trace by batch & Backward trace by serial return full genealogy',
  traceForwardByBatch(BATCH, serials).length === 2 && traceBackwardBySerial('FT-1530-0001', serials)?.statorBatch === 'BAT-WND-01'
);

// Test 8: Out-of-flow concession requires authorized approver
let unapprovedConcessionBlocked = false;
try {
  transferBatchBucket(state, { itemCode: ITEM, batchNumber: BATCH, fromBucket: 'HELD_SERIAL', toBucket: 'FG_STOCK', qty: 1, isConcession: true, approvedBy: '', actorRole: 'QC_MANAGER' });
} catch {
  unapprovedConcessionBlocked = true;
}
state = transferBatchBucket(state, { itemCode: ITEM, batchNumber: BATCH, fromBucket: 'HELD_SERIAL', toBucket: 'FG_STOCK', qty: 1, isConcession: true, approvedBy: 'QC Manager', actorRole: 'QC_MANAGER', reason: 'Engineering concession' });
assert('P25-08: Concession move requires approver and updates buckets with zero variance',
  unapprovedConcessionBlocked && state.batchBuckets[0].buckets.FG_STOCK === 43 && state.batchBuckets[0].buckets.HELD_SERIAL === 1 && reconcileBatchFlow(state.batchBuckets[0]).reconciled
);

if (failed > 0) {
  console.error(`\nItem Flow Verification FAILED (${failed} failures).`);
  process.exit(1);
}
console.log('\nAll Prompt 25 Item Flow acceptance checks PASSED.');
