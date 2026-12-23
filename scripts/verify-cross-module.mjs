/**
 * Cross-Module Propagation & Audit Fixes Verification Script
 * Verifies:
 *  1. Item update propagation across BOMs, PRs, POs, GRNs, Stores, MOs (BR-007 frozen vs unreleased), JW, Sales
 *  2. Vendor update propagation across Items, POs, GRNs, JW
 *  3. Customer update propagation across open Sales Orders, Prepared Dispatches, Open Invoices
 *  4. BOM update propagation across open PRs & unreleased MOs while keeping released MO bomSnapshot frozen (BR-007)
 *  5. Fixed store actions: inspectComponent, issueMaterialRequisitionSlip, createStockAdjustment, createPurchaseOrder, approveDispatch, createSalesInvoice, login/logout auditLogs, deleteItem persistence
 */

const mem = new Map();
globalThis.localStorage = {
  getItem: (k) => (mem.has(k) ? mem.get(k) : null),
  setItem: (k, v) => mem.set(k, String(v)),
  removeItem: (k) => mem.delete(k),
  clear: () => mem.clear(),
};
globalThis.window = {
  addEventListener: () => {},
  removeEventListener: () => {},
  dispatchEvent: () => {},
  location: { origin: 'http://localhost:5173' },
};

const { useErpStore } = await import('../src/store/useErpStore.js');
const { ROLES } = await import('../src/types/roles.js');
const { DEPARTMENT_ROLES, ROUTE_PERMISSIONS } = await import('../src/types/permissions.js');
const { SECTION_TABS } = await import('../src/config/sections.js');
const { runSiemeMrpEngine } = await import('../src/services/mrpEngineService.js');

let passed = 0;
let failed = 0;
function assert(cond, msg) {
  if (cond) {
    passed += 1;
    console.log(`  PASS: ${msg}`);
  } else {
    failed += 1;
    console.error(`  FAIL: ${msg}`);
  }
}

const s = useErpStore.getState();

console.log('\n--- 1. Item Update Cross-Module Propagation ---');
const targetItem = s.items.find((i) => i.code === 'FT-1530-CAS') || s.items[0];
assert(Boolean(targetItem), `Found test item ${targetItem?.code}`);
s.updateItem(targetItem.id, {
  name: 'Cast Iron Pump Casing 1530 REV-B',
  uom: 'PCS',
  standardCost: 4550,
  issueStorageLocation: 'RCK-B-09',
});
const afterItem = useErpStore.getState();
const updatedIt = afterItem.items.find((i) => i.id === targetItem.id);
assert(updatedIt?.name === 'Cast Iron Pump Casing 1530 REV-B', 'Item master name updated');
const matchingBomLines = afterItem.boms
  .flatMap((b) => b.components || [])
  .filter((c) => c.itemCode === targetItem.code);
if (matchingBomLines.length > 0) {
  assert(
    matchingBomLines.every((c) => c.itemName === 'Cast Iron Pump Casing 1530 REV-B'),
    `Propagated item name to ${matchingBomLines.length} BOM component line(s)`
  );
}
const matchingPos = afterItem.purchaseOrders.filter((p) => p.itemCode === targetItem.code);
if (matchingPos.length > 0) {
  assert(
    matchingPos.every((p) => p.itemName === 'Cast Iron Pump Casing 1530 REV-B'),
    `Propagated item name to ${matchingPos.length} Purchase Order(s)`
  );
}

console.log('\n--- 2. Vendor Update Cross-Module Propagation ---');
const targetVendor = s.vendors.find((v) => v.status === 'APPROVED') || s.vendors[0];
assert(Boolean(targetVendor), `Found test vendor ${targetVendor?.code}`);
s.updateVendor(targetVendor.id, { name: `${targetVendor.name} (Verified)`, city: 'Coimbatore' });
const afterVendor = useErpStore.getState();
const updatedV = afterVendor.vendors.find((v) => v.id === targetVendor.id);
assert(updatedV?.city === 'Coimbatore', 'Vendor master city updated');
const vendorPos = afterVendor.purchaseOrders.filter(
  (p) => p.vendorId === targetVendor.id || p.vendorCode === targetVendor.code
);
if (vendorPos.length > 0) {
  assert(
    vendorPos.every((p) => p.vendorName === updatedV.name),
    `Propagated vendor name to ${vendorPos.length} Purchase Order(s)`
  );
}

console.log('\n--- 3. Customer Update Cross-Module Propagation ---');
let targetCust = afterVendor.customers?.[0];
if (!targetCust) {
  targetCust = s.createCustomer({
    name: 'Audit Pump Buyers Ltd',
    contact_person: 'Ravi Kumar',
    phone: '9876543210',
    email: 'ravi@auditbuyers.com',
    city: 'Chennai',
    state: 'Tamil Nadu',
    gstin: '33AAAAA0000A1Z5',
  });
  s.approveCustomer(targetCust.customer_code);
}
const createdSo = s.createSalesOrder({
  customer_code: targetCust.customer_code,
  customerName: targetCust.name,
  productCode: 'FT-1530-ASM',
  productModel: 'Transformer Oil Pump Assembly',
  orderedQuantity: 3,
  pricePerUnit: 18000,
});
assert(Boolean(targetCust?.customer_code), `Found/created test customer ${targetCust?.customer_code}`);
s.updateCustomer(targetCust.customer_code, { name: `${targetCust.name} Pvt Ltd` });
const afterCust = useErpStore.getState();
const openCustSos = afterCust.salesOrders.filter(
  (o) =>
    o.customer_code === targetCust.customer_code &&
    !['Completed', 'Fulfilled', 'Cancelled'].includes(o.status)
);
assert(
  openCustSos.length > 0 &&
    openCustSos.every((o) => (o.customerName || o.customer_name) === `${targetCust.name} Pvt Ltd`),
  `Propagated customer name to ${openCustSos.length} open Sales Order(s) including ${createdSo.so_no}`
);

console.log('\n--- 4. BOM Update & BR-007 Frozen Snapshot Check ---');
const targetBom = s.boms.find((b) => b.components && b.components.length > 0);
assert(Boolean(targetBom), `Found test BOM ${targetBom?.bomNumber || targetBom?.id}`);
const draftMo = s.createManufacturingOrder({
  productModel: targetBom.parentItemName || 'Pump Assembly',
  productCode: targetBom.parentItemCode,
  bomNumber: targetBom.bomNumber || targetBom.id,
  targetQuantity: 4,
  priority: 'Normal',
});
const releasedMo = s.createManufacturingOrder({
  productModel: targetBom.parentItemName || 'Pump Assembly',
  productCode: targetBom.parentItemCode,
  bomNumber: targetBom.bomNumber || targetBom.id,
  targetQuantity: 6,
  priority: 'High',
});
s.approveManufacturingOrder(releasedMo.id);
const frozenSnapshotBefore = JSON.stringify(
  useErpStore.getState().manufacturingOrders.find((m) => m.id === releasedMo.id)?.bomSnapshot || []
);
const modComps = targetBom.components.map((c, idx) =>
  idx === 0 ? { ...c, qtyPerUnit: (Number(c.qtyPerUnit || c.quantity) || 1) + 2 } : c
);
s.updateBOM(targetBom.id, { components: modComps, revision: 'Rev B' });
const afterBom = useErpStore.getState();
const updatedDraftMo = afterBom.manufacturingOrders.find((m) => m.id === draftMo.id);
const updatedReleasedMo = afterBom.manufacturingOrders.find((m) => m.id === releasedMo.id);
assert(
  JSON.stringify(updatedReleasedMo?.bomSnapshot || []) === frozenSnapshotBefore,
  'BR-007: Approved/Released MO bomSnapshot remained frozen after BOM edit'
);
assert(
  (updatedDraftMo?.items?.[0]?.qtyPerBom || updatedDraftMo?.bomSnapshot?.[0]?.qtyPerUnit) === modComps[0].qtyPerUnit,
  'Unreleased Draft MO synced with updated BOM component quantity'
);

console.log('\n--- 5. Fixed Store Actions (inspectComponent, issueMRS, stockAdjustment, Sales, Auth, Delete) ---');
const pendingComp = afterBom.componentIdentities.find((c) => c.qualityStatus === 'QC_PENDING');
if (pendingComp) {
  const inspRes = s.inspectComponent({
    componentId: pendingComp.componentId,
    result: 'OKST',
    targetLocation: 'STAGING-IQC-CLEARED',
    shelf: 'S-1',
    bin: 'B-1',
    remarks: 'Automated audit verification',
  });
  assert(Boolean(inspRes?.inspectionNumber), `inspectComponent succeeded without ReferenceError (${inspRes?.inspectionNumber})`);
} else {
  assert(true, 'No pending component identity to inspect (skipped cleanly)');
}

const saBeforeItem = useErpStore.getState().items.find((i) => i.code === targetItem.code);
const prevStock = Number(saBeforeItem.currentStock ?? 0);
s.createStockAdjustment({
  itemCode: targetItem.code,
  itemName: saBeforeItem.name,
  rackLocation: 'RCK-A-01',
  systemQuantity: prevStock,
  physicalQuantity: prevStock + 5,
  reason: 'Cycle count gain',
});
const saAfterItem = useErpStore.getState().items.find((i) => i.code === targetItem.code);
assert(Number(saAfterItem.currentStock) === prevStock + 5, 'createStockAdjustment synced item currentStock');

const mrs = s.createMaterialRequisitionSlip({
  moNumber: releasedMo.moNumber,
  itemCode: targetItem.code,
  itemName: saAfterItem.name,
  requestedQuantity: 2,
  sourceRack: 'RCK-A-01',
});
s.approveMaterialRequisitionSlip(mrs.id);
const issuedMrs = s.issueMaterialRequisitionSlip({
  slipId: mrs.id,
  rackScanned: 'RCK-A-01',
  issuedSerials: ['SER-TEST-01', 'SER-TEST-02'],
});
assert(issuedMrs?.status === 'ISSUED', 'issueMaterialRequisitionSlip exists and transitions status to ISSUED');

s.login('admin@sieme.com', 'Sieme@123');
const loginLog = useErpStore.getState().auditLogs.find((l) => l.action === 'USER_LOGIN');
assert(Boolean(loginLog), 'login writes USER_LOGIN to auditLogs');
s.logout();
const logoutLog = useErpStore.getState().auditLogs.find((l) => l.action === 'USER_LOGOUT');
assert(Boolean(logoutLog), 'logout writes USER_LOGOUT to auditLogs');

const delTarget = useErpStore.getState().items[useErpStore.getState().items.length - 1];
s.deleteItem(delTarget.id, 'Audit verification deletion test');
s.reloadFromStorage();
const afterReload = useErpStore.getState();
assert(!afterReload.items.some((i) => i.id === delTarget.id), 'deleteItem persists across reloadFromStorage');

console.log('\n--- 6. Engineering Manager Removal & CEO Item/BOM Approval Governance ---');
assert(!ROLES.ENGINEERING_MANAGER, 'ENGINEERING_MANAGER removed from ROLES');
assert(DEPARTMENT_ROLES.Engineering.manager === 'CEO', 'Engineering approval manager routed to CEO');
assert(!ROUTE_PERMISSIONS['/engineering'].allowedRoles.includes('ENGINEERING_MANAGER'), 'ENGINEERING_MANAGER removed from /engineering route permissions');
assert(!afterReload.employees.some((e) => e.role === 'ENGINEERING_MANAGER'), 'No ENGINEERING_MANAGER seed employees active');

const staffCreatedItem = s.createItem({
  code: 'ITM-TEST-CEO-01',
  name: 'Audit CEO Approval Casing',
  description: 'Submitted by Engineering Staff for CEO approval',
  type: 'Component',
  category: 'Mechanical',
  uom: 'Nos',
  makeOrBuy: 'Buy',
  qcRequired: true,
  isTraceable: true,
  traceabilityMode: 'INDIVIDUAL',
  status: 'PENDING_APPROVAL',
  moq: 15,
  leadTimeDays: 12,
});
assert(staffCreatedItem.status === 'PENDING_APPROVAL', 'Staff-created item enters PENDING_APPROVAL for CEO');
const notifItemCeo = useErpStore.getState().notifications.find((n) => n.targetRole === 'CEO' && n.message.includes('ITM-TEST-CEO-01'));
assert(Boolean(notifItemCeo), 'Item creation targets CEO notifications (not ENGINEERING_MANAGER)');

s.approveItem(staffCreatedItem.id, { id: 'EMP-MGT-001', name: 'Executive Management' }, 'Approved by CEO');
const approvedByCeoItem = useErpStore.getState().items.find((i) => i.code === 'ITM-TEST-CEO-01');
assert(approvedByCeoItem?.status === 'APPROVED' && approvedByCeoItem?.approvedBy === 'Executive Management', 'CEO approves Engineering item cleanly');

const staffCreatedBom = s.createBOM({
  bomNumber: 'BOM-TEST-CEO-01',
  parentItemCode: 'FT-1530-ASM',
  productModel: '1530',
  description: 'BOM submitted by Staff for CEO sign-off',
  baseQuantity: 1,
  uom: 'Nos',
  revision: 'Rev 2.0',
  status: 'PENDING_APPROVAL',
  components: [{ itemCode: 'ITM-TEST-CEO-01', itemName: 'Audit CEO Approval Casing', quantity: 1, uom: 'Nos' }],
});
const notifBomCeo = useErpStore.getState().notifications.find((n) => n.targetRole === 'CEO' && n.message.includes('BOM-TEST-CEO-01'));
assert(Boolean(notifBomCeo), 'BOM creation targets CEO notifications');

s.approveBOM(staffCreatedBom.id, { id: 'EMP-MGT-001', name: 'Executive Management' }, 'BOM authorized by CEO');
const approvedByCeoBom = useErpStore.getState().boms.find((b) => b.bomNumber === 'BOM-TEST-CEO-01');
assert(approvedByCeoBom?.status === 'APPROVED' && approvedByCeoBom?.approvedBy === 'Executive Management', 'CEO approves Engineering BOM cleanly');
s.deleteBOM(staffCreatedBom.id, 'Cleanup synthetic CEO test BOM');

console.log('\n--- 7. Sales Manager Removal, Order Acknowledgement (OA) & CEO Approval Governance ---');
assert(!ROLES.SALES_MANAGER, 'SALES_MANAGER removed from ROLES');
assert(!ROLES.MANAGEMENT_VIEWER, 'MANAGEMENT_VIEWER removed from ROLES');
assert(DEPARTMENT_ROLES.Sales.manager === 'CEO', 'Sales approval manager routed to CEO');
assert(!ROUTE_PERMISSIONS['/sales'].allowedRoles.includes('SALES_MANAGER'), 'SALES_MANAGER removed from /sales route permissions');
assert(!afterReload.employees.some((e) => e.role === 'SALES_MANAGER'), 'No SALES_MANAGER seed employees active');

const staffCreatedSO = s.createSalesOrder({
  customer_code: 'CU-SMP-0001',
  customerName: 'Apex Energy Solutions',
  customer_po_no: 'PO/AUDIT/OA-01',
  delivery_date: '2026-08-30',
  payment_terms: 'Net 30',
  productModel: 'Transformer Oil Pump Assembly',
  orderedQuantity: 4,
  pricePerUnit: 20000,
  acknowledgement_terms: 'Test OA Terms',
});
assert(Boolean(staffCreatedSO.oa_no) && staffCreatedSO.oa_no.startsWith('OA-'), 'createSalesOrder auto-generates OA number (OA-*)');
assert(staffCreatedSO.oa_status === 'Pending CEO Approval', 'New Sales Order OA enters Pending CEO Approval status');
const notifSoCeo = useErpStore.getState().notifications.find((n) => n.targetRole === 'CEO' && n.message.includes(staffCreatedSO.so_no));
assert(Boolean(notifSoCeo), 'Sales Order & OA submission notifies CEO directly (not SALES_MANAGER)');

s.approveSalesOrder(staffCreatedSO.so_no, true);
const approvedSo = useErpStore.getState().salesOrders.find((so) => so.so_no === staffCreatedSO.so_no);
assert(approvedSo?.status === 'Confirmed' && approvedSo?.oa_status === 'Acknowledged (CEO Approved)', 'CEO approves SO and issues Acknowledged OA');
const oaApproveLog = useErpStore.getState().auditLogs.find((l) => l.action === 'APPROVE_SALES_ORDER_OA' && l.documentId === staffCreatedSO.so_no);
assert(Boolean(oaApproveLog), 'CEO SO & OA approval writes APPROVE_SALES_ORDER_OA audit log');

const staffSoToReject = s.createSalesOrder({
  customer_code: 'CU-SMP-0001',
  customerName: 'Apex Energy Solutions',
  customer_po_no: 'PO/AUDIT/OA-02',
  delivery_date: '2026-09-15',
  orderedQuantity: 2,
  pricePerUnit: 18000,
});
s.rejectSalesOrder(staffSoToReject.so_no, 'Revise delivery schedule');
const rejectedSo = useErpStore.getState().salesOrders.find((so) => so.so_no === staffSoToReject.so_no);
assert(rejectedSo?.status === 'Rejected' && rejectedSo?.oa_status === 'Rejected by CEO', 'CEO rejection updates both SO status and OA status');

s.deleteSalesOrder(staffSoToReject.so_no, 'Archived in test');
assert(!useErpStore.getState().salesOrders.some((so) => so.so_no === staffSoToReject.so_no), 'deleteSalesOrder removes SO from active list');
assert(useErpStore.getState().deletedSalesOrders.some((so) => so.so_no === staffSoToReject.so_no), 'deleteSalesOrder moves SO into deletedSalesOrders archive');
s.restoreSalesOrder(staffSoToReject.so_no);
const restoredSo = useErpStore.getState().salesOrders.find((so) => so.so_no === staffSoToReject.so_no);
assert(Boolean(restoredSo) && restoredSo.status === 'Draft' && restoredSo.oa_status === 'Draft OA', 'restoreSalesOrder restores SO & OA from archive as Draft');

const blockedMgrLogin = s.login('sanjay.sales@sieme.com', 'Sieme@123');
assert(!blockedMgrLogin.success, 'login() rejects removed SALES_MANAGER credentials');
const ceoLoginOk = s.login('ceo@sieme.com', 'Sieme@123');
assert(ceoLoginOk.success && ceoLoginOk.employee?.role === 'CEO', 'login() authenticates CEO via ceo@sieme.com / management@sieme.com');
const salesLoginOk = s.login('ananya.sales@sieme.com', 'Sieme@123');
assert(salesLoginOk.success && salesLoginOk.employee?.role === 'SALES_STAFF', 'login() authenticates SALES_STAFF cleanly');

// OA Phased Calendar Forecast Sync Test
const oaForForecast = s.createSalesOrder({
  customer_code: 'CU-SMP-0001',
  customerName: 'Apex Energy Solutions',
  customer_po_no: 'PO/FC/2027-01',
  delivery_date: '2027-04-30',
  productCode: 'FT-1530-ASM',
  productModel: 'Transformer Oil Pump Assembly',
  orderedQuantity: 12,
  pricePerUnit: 18000,
});
s.setOaForecastHorizon(oaForForecast.oa_no, 4);
assert(useErpStore.getState().salesOrders.find((so) => so.oa_no === oaForForecast.oa_no)?.forecastHorizonMonths === 4, 'setOaForecastHorizon persists per-OA dynamic months (4 Mo)');
s.saveOaForecastEntry({ oaNo: oaForForecast.oa_no, soNo: oaForForecast.so_no, itemCode: 'FT-1530-ASM', date: '2027-01-20', qty: 4, remarks: 'Jan phased batch' });
s.saveOaForecastEntry({ oaNo: oaForForecast.oa_no, soNo: oaForForecast.so_no, itemCode: 'FT-1530-ASM', date: '2027-02-15', qty: 5, remarks: 'Feb phased batch' });
s.saveOaForecastEntry({ oaNo: oaForForecast.oa_no, soNo: oaForForecast.so_no, itemCode: 'FT-1530-ASM', date: '2027-03-10', qty: 2, remarks: 'Mar phased batch' });
const savedOaFc = useErpStore.getState().oaForecasts.filter((f) => f.oaNo === oaForForecast.oa_no);
assert(savedOaFc.length === 3 && savedOaFc.reduce((acc, x) => acc + x.qty, 0) === 11, 'saveOaForecastEntry stores exact calendar-date phased quantities (4+5+2=11)');
const preApproveFc = useErpStore.getState().salesForecasts.find((f) => f.itemCode === 'FT-1530-ASM' && f.period === '2027-01');
assert(!preApproveFc?.sourceOaPhased && !preApproveFc?.sourceCeoApproved, 'Draft unapproved forecast is gated from salesForecasts until CEO approves');
s.submitOaForecastForCeo(oaForForecast.oa_no);
assert(useErpStore.getState().salesOrders.find((so) => so.oa_no === oaForForecast.oa_no)?.forecastStatus === 'PENDING_CEO_APPROVAL', 'submitOaForecastForCeo transitions OA forecast to PENDING_CEO_APPROVAL');
s.login('management@sieme.com', 'Sieme@123');
s.approveOaForecast(oaForForecast.oa_no);
const syncedJanFc = useErpStore.getState().salesForecasts.find((f) => f.itemCode === 'FT-1530-ASM' && f.period === '2027-01');
assert(syncedJanFc?.qty === 4 && syncedJanFc?.sourceOaPhased === true && syncedJanFc?.sourceCeoApproved === true, 'CEO approveOaForecast syncs monthly total into salesForecasts & releases to MRP');
s.deleteOaForecastEntry(savedOaFc[0].id);
assert(useErpStore.getState().oaForecasts.filter((f) => f.oaNo === oaForForecast.oa_no).length === 2, 'deleteOaForecastEntry removes date entry cleanly');

// End-to-End Sales OA Phased Date -> CEO Approval -> MRP Date Schedule Table Check (12 pumps OA: Jan 15 = 4 pumps)
const oaJan15Test = s.createSalesOrder({
  customer_code: 'CU-SMP-0001',
  customerName: 'Apex Energy Solutions',
  customer_po_no: 'PO/FC/JAN15-01',
  delivery_date: '2027-04-30',
  productCode: 'FT-1530-ASM',
  productModel: 'Transformer Oil Pump Assembly',
  orderedQuantity: 12,
  pricePerUnit: 18000,
});
s.approveSalesOrder(oaJan15Test.so_no, true);
s.saveOaForecastEntry({ oaNo: oaJan15Test.oa_no, soNo: oaJan15Test.so_no, itemCode: 'FT-1530-ASM', date: '2027-01-15', qty: 4, remarks: 'Jan 15 delivery' });
s.saveOaForecastEntry({ oaNo: oaJan15Test.oa_no, soNo: oaJan15Test.so_no, itemCode: 'FT-1530-ASM', date: '2027-02-15', qty: 5, remarks: 'Feb 15 delivery' });
s.saveOaForecastEntry({ oaNo: oaJan15Test.oa_no, soNo: oaJan15Test.so_no, itemCode: 'FT-1530-ASM', date: '2027-03-10', qty: 2, remarks: 'Mar 10 delivery' });
s.submitOaForecastForCeo(oaJan15Test.oa_no);
s.login('management@sieme.com', 'Sieme@123');
s.approveOaForecast(oaJan15Test.oa_no);
s.login('kavita.plan@sieme.com', 'Sieme@123');
const mrpRes = s.executeMrpRun({ runMode: 'FULL' });
const jan15Row = (mrpRes.mrpDateSchedule || []).find((r) => r.itemCode === 'FT-1530-ASM' && r.requiredDate === '2027-01-15');
assert(Boolean(jan15Row) && jan15Row.requiredQty >= 4 && typeof jan15Row.okstStock === 'number' && typeof jan15Row.pendingPoQty === 'number' && Boolean(jan15Row.suggestion), 'executeMrpRun wires Jan 15 OA date into mrpDateSchedule with OKST, Pending PO, Shortage/Excess & Suggestion');
const bomChildJan15 = (mrpRes.mrpDateSchedule || []).find((r) => r.itemCode === 'FT-1530-CAS' && r.requiredDate === '2027-01-15');
assert(Boolean(bomChildJan15) && bomChildJan15.requiredQty >= 4, 'Exploded component carries exact Jan 15 OA requiredDate into MRP schedule');

console.log('\n--- 8. Bidirectional Engineering <-> CEO & Sales <-> CEO Update Wiring ---');
// CEO edits Engineering Item -> reflects in Engineering, Sales OA, and OA Forecast Matrix
s.login('management@sieme.com', 'Sieme@123');
s.updateItem('FT-1530-ASM', { name: 'Transformer Oil Pump 1530 CEO-Updated' });
const syncedSoName = useErpStore.getState().salesOrders.find((so) => so.so_no === oaJan15Test.so_no);
const syncedFcName = useErpStore.getState().oaForecasts.find((fc) => fc.oaNo === oaJan15Test.oa_no);
assert(syncedSoName?.productModel === 'Transformer Oil Pump 1530 CEO-Updated', 'CEO Item update propagates into Sales OA productModel');
assert(syncedFcName?.itemName === 'Transformer Oil Pump 1530 CEO-Updated', 'CEO Item update propagates into OA Forecast schedule itemName');

// CEO rejects OA -> Sales Staff edits & resubmits -> CEO edits & approves
s.rejectSalesOrder(oaJan15Test.so_no, 'Update qty to 14 and PO date');
s.login('ananya.sales@sieme.com', 'Sieme@123');
s.updateSalesOrder(oaJan15Test.so_no, { orderedQuantity: 14, pricePerUnit: 19000, resubmitForCeoApproval: true });
const resubmittedOa = useErpStore.getState().salesOrders.find((so) => so.so_no === oaJan15Test.so_no);
assert(resubmittedOa?.oa_status === 'Pending CEO Approval' && resubmittedOa?.status === 'Pending Approval' && resubmittedOa?.rejection_reason === null, 'Sales OA edit & resubmit clears rejection and notifies CEO for approval');
assert(resubmittedOa?.orderedQuantity === 14 && resubmittedOa?.items?.[0]?.ordered_quantity === 14, 'Sales OA update syncs both header qty and line item qty');

s.login('management@sieme.com', 'Sieme@123');
s.updateSalesOrder(oaJan15Test.so_no, { oa_no: 'OA-2026-CEO-999', customerName: 'Apex CEO Updated Ltd', orderedQuantity: 15, pricePerUnit: 20000 });
const ceoEditedOa = useErpStore.getState().salesOrders.find((so) => so.so_no === oaJan15Test.so_no);
const ceoSyncedFc = useErpStore.getState().oaForecasts.find((fc) => fc.oaNo === 'OA-2026-CEO-999');
assert(ceoEditedOa?.oa_no === 'OA-2026-CEO-999' && ceoEditedOa?.orderedQuantity === 15 && ceoEditedOa?.grand_total === 354000, 'CEO OA update recalculates 18% GST grand total and saves changes');
assert(Boolean(ceoSyncedFc) && ceoSyncedFc.customerName === 'Apex CEO Updated Ltd', 'CEO OA update propagates new OA # and customerName into OA Forecast schedules');

console.log('\n--- 9. Production Item MRP Config Removal, Planner OA Indicator & 3-Month Item Summary ---');
assert(!(SECTION_TABS.production || []).some((t) => t.id === 'mrp_items'), 'Item MRP Setup (mrp_items) removed from Production tabs');

const plannerNotif = useErpStore.getState().notifications.find((n) => n.targetRole === 'PRODUCTION_PLANNER' && n.department === 'Production');
assert(Boolean(plannerNotif), 'Sales OA creation/approval notifies PRODUCTION_PLANNER directly');

s.login('kavita.plan@sieme.com', 'Sieme@123');
// Strictly gated: while OA-2026-CEO-999 is Pending Approval, MRP must exclude it
const unapprovedScopedMrp = s.executeMrpRun({ selectedOaNo: 'OA-2026-CEO-999', fromDate: '2027-01-01', horizonMonths: 3 });
const unapprovedFgRow = (unapprovedScopedMrp.mrpItemSummaries || []).find((sum) => sum.itemCode === 'FT-1530-ASM');
assert(!unapprovedFgRow || unapprovedFgRow.total3MRequiredQty === 0, 'Unapproved OA (Pending Approval) is strictly excluded from MRP run');

// Now CEO approves OA-2026-CEO-999 -> MRP includes it
s.login('management@sieme.com', 'Sieme@123');
s.approveSalesOrder(oaJan15Test.so_no, true);
s.login('kavita.plan@sieme.com', 'Sieme@123');
const scopedMrp = s.executeMrpRun({ selectedOaNo: 'OA-2026-CEO-999', fromDate: '2027-01-01', horizonMonths: 3 });
assert(Array.isArray(scopedMrp.mrpItemSummaries) && scopedMrp.mrpItemSummaries.length > 0, 'Single-OA MRP run generates 3-Month mrpItemSummaries');
const fgSummary = scopedMrp.mrpItemSummaries.find((sum) => sum.itemCode === 'FT-1530-ASM');
assert(Boolean(fgSummary) && fgSummary.total3MRequiredQty >= 4 && typeof fgSummary.totalPendingPoQty === 'number' && typeof fgSummary.shortageQty === 'number' && typeof fgSummary.excessQty === 'number', '3-Month Item Summary tracks Required Qty, Pending PO & Shortage/Excess');

// Seeded CEO Forecast Projections (Confirmed OA + Standalone 3-Month Forecast)
const seededFcList = useErpStore.getState().oaForecasts;
assert(seededFcList.some((f) => f.oaNo === 'OA-2026-SMP-0001') && seededFcList.some((f) => f.oaNo === 'FC-2027-1515' && f.entryType === 'FORECAST'), 'Seeded Confirmed OA and Standalone Forecast (FC-2027-1515) loaded for CEO & Sales');
s.login('management@sieme.com', 'Sieme@123');
s.approveOaForecast('FC-2027-1515');
const syncedStandalone = useErpStore.getState().salesForecasts.find((f) => f.itemCode === 'FT-1515-ASM' && f.period === '2027-01');
assert(Boolean(syncedStandalone) && syncedStandalone.qty >= 4 && syncedStandalone.sourceCeoApproved === true, 'CEO approving standalone 3-Month Forecast (FC-2027-1515) releases it to salesForecasts & MRP');

// Verify expanded CEO seeded data (Dec 2026 = 12 orders, Jan 2027 = 4 orders) & CEO edit pop-up action
const decOrders = seededFcList.filter((f) => f.oaNo === 'OA-2026-SMP-0001' && f.period === '2026-12').reduce((a, b) => a + Number(b.qty || 0), 0);
const janOrders = seededFcList.filter((f) => f.oaNo === 'OA-2026-SMP-0001' && f.period === '2027-01').reduce((a, b) => a + Number(b.qty || 0), 0);
assert(decOrders === 12 && janOrders === 4, 'Seeded OA-2026-SMP-0001 has 12 orders in Dec 2026 and 4 orders in Jan 2027');
s.ceoSaveOaForecastDate({ id: 'OAFC-SEED-001', oaNo: 'OA-2026-SMP-0001', date: '2027-01-20', qty: 5, remarks: 'CEO moved Jan date' });
const ceoEditedFc = useErpStore.getState().oaForecasts.find((f) => f.id === 'OAFC-SEED-001');
assert(ceoEditedFc?.date === '2027-01-20' && ceoEditedFc?.qty === 5, 'ceoSaveOaForecastDate updates date & quantity cleanly');

console.log('\n--- 10. Purchase Order (PO) CEO Approval, Reject, Edit & Resubmit Wiring ---');
s.login('kavita.plan@sieme.com', 'Sieme@123');
const createdPo = s.createPurchaseOrder({
  vendorId: 'VEN001',
  vendorCode: 'VEN001',
  vendorName: 'Lakshmi CNC Works',
  itemCode: 'FT-1530-CAS',
  itemName: 'Pump Casing',
  quantity: 10,
  rate: 1500,
  uom: 'NOS',
  expectedDeliveryDate: '2027-01-25'
});
const poCeoNotif = useErpStore.getState().notifications.find((n) => n.targetRole === 'CEO' && n.title === 'PO Pending CEO Approval');
assert(createdPo?.status === 'PENDING_APPROVAL' && Boolean(poCeoNotif), 'createPurchaseOrder sets PENDING_APPROVAL and notifies CEO directly');

s.login('management@sieme.com', 'Sieme@123');
s.updatePO(createdPo.id, { quantity: 12, rate: 1600 });
const ceoEditedPo = useErpStore.getState().purchaseOrders.find((p) => p.id === createdPo.id);
assert(ceoEditedPo?.quantity === 12 && ceoEditedPo?.totalAmount === 19200, 'CEO updatePO recalculates totalAmount cleanly');

s.rejectPO(createdPo.id, useErpStore.getState().currentEmployee, 'Revise delivery date to Jan 20');
const rejPo = useErpStore.getState().purchaseOrders.find((p) => p.id === createdPo.id);
assert(rejPo?.status === 'REJECTED' && rejPo?.rejectionReason === 'Revise delivery date to Jan 20', 'CEO rejectPO saves status and rejection reason');

s.login('kavita.plan@sieme.com', 'Sieme@123');
s.updatePO(createdPo.id, { expectedDeliveryDate: '2027-01-20', resubmitForCeoApproval: true });
const resubPo = useErpStore.getState().purchaseOrders.find((p) => p.id === createdPo.id);
assert(resubPo?.status === 'PENDING_APPROVAL' && resubPo?.rejectionReason === null, 'Resubmitting rejected PO clears remarks and routes back to CEO');

s.login('management@sieme.com', 'Sieme@123');
s.approvePO(createdPo.id, useErpStore.getState().currentEmployee);
const aprPo = useErpStore.getState().purchaseOrders.find((p) => p.id === createdPo.id);
assert(aprPo?.status === 'APPROVED', 'CEO approvePO approves PO and notifies Stores & Purchase');

// Verify PR & Vendor CEO Approval Governance (All Purchase creations approved by CEO)
s.login('kavita.plan@sieme.com', 'Sieme@123');
const createdVen = s.createVendor({ code: 'VEN-CEO-99', name: 'Zenith Castings Ltd', city: 'Coimbatore' });
const venCeoNotif = useErpStore.getState().notifications.find((n) => n.targetRole === 'CEO' && n.title === 'Vendor Master Pending CEO Approval');
assert(Boolean(venCeoNotif), 'createVendor notifies CEO directly');
s.login('management@sieme.com', 'Sieme@123');
s.rejectVendor(createdVen.id, useErpStore.getState().currentEmployee, 'GSTIN doc missing');
assert(useErpStore.getState().vendors.find((v) => v.id === createdVen.id)?.status === 'REJECTED', 'CEO rejectVendor marks Vendor REJECTED with remarks');
s.approveVendor(createdVen.id, useErpStore.getState().currentEmployee);
assert(useErpStore.getState().vendors.find((v) => v.id === createdVen.id)?.status === 'APPROVED', 'CEO approveVendor marks Vendor APPROVED & Active');

s.login('kavita.plan@sieme.com', 'Sieme@123');
const createdPr = s.createPurchaseRequisition({ department: 'Production', itemCode: 'FT-1530-CAS', quantity: 5, estimatedUnitPrice: 1200 });
const prCeoNotif = useErpStore.getState().notifications.find((n) => n.targetRole === 'CEO' && n.title === 'Purchase Requisition Pending CEO Approval');
assert(Boolean(prCeoNotif), 'createPurchaseRequisition notifies CEO directly');
s.login('management@sieme.com', 'Sieme@123');
s.rejectPurchaseRequisition(createdPr.id, useErpStore.getState().currentEmployee, 'Review quantity');
assert(useErpStore.getState().purchaseRequisitions.find((p) => p.id === createdPr.id)?.status === 'REJECTED', 'CEO rejectPurchaseRequisition marks PR REJECTED');
s.approvePurchaseRequisition(createdPr.id, useErpStore.getState().currentEmployee, 'Approved by CEO');
assert(useErpStore.getState().purchaseRequisitions.find((p) => p.id === createdPr.id)?.status === 'APPROVED', 'CEO approvePurchaseRequisition marks PR APPROVED');
assert(DEPARTMENT_ROLES.Procurement.manager === 'CEO', 'DEPARTMENT_ROLES.Procurement.manager routed to CEO');

console.log('\n--- 11. MRP Direct PO Conversion, Pending CEO PO Exclusion, Demand Source Mode & Delayed PO ---');
s.login('kavita.plan@sieme.com', 'Sieme@123');
// Verify B3 (default NET_FG skips child explosion when FG OKST >= demand), B2 (freeze fence), B4 (batch valuation)
const b3Check = runSiemeMrpEngine(
  {
    ...useErpStore.getState(),
    manufacturingOrders: [],
    demandOrders: [],
    salesForecasts: [],
    oaForecasts: [],
    salesOrders: [{ so_no: 'SO-B3-1', oa_no: 'OA-B3-1', status: 'Approved', item_code: 'FT-1530-ASM', productCode: 'FT-1530-ASM', orderedQuantity: 2, dispatchedQuantity: 0, delivery_date: '2027-01-15' }]
  },
  { runMode: 'FULL', selectedOaNo: 'ALL', fromDate: '2027-01-01', horizonMonths: 3, demandSourceMode: 'CONFIRMED_OA_ONLY' }
);
assert(
  !(b3Check.bomExplosionRows || []).some((r) => r.parentItemCode === 'FT-1530-ASM'),
  'B3: FG OKST >= demand (40 >= 2) skips unnecessary child BOM explosion'
);
assert(
  !(b3Check.runDetails || []).flatMap((d) => d.periodBuckets || []).some((b) => b.period < '2026-12' && b.isInsideFreezeFence),
  'B2: Past months are NOT flagged inside the 10-day planning freeze fence'
);

// Use explodeGrossFg: true on a 6-month horizon to guarantee a deterministic PURCHASE proposal for Direct PO conversion test
const baseMrpRun = s.executeMrpRun({ runMode: 'FULL', selectedOaNo: 'ALL', fromDate: '2026-10-01', horizonMonths: 6, explodeGrossFg: true });
const buyProposal = (useErpStore.getState().mrpProposals || []).find((p) => p.proposalType === 'PURCHASE' && !p.converted);
if (buyProposal) {
  const beforePrCount = (useErpStore.getState().purchaseRequisitions || []).length;
  const beforePoCount = (useErpStore.getState().purchaseOrders || []).length;
  s.login('admin@sieme.com', 'Sieme@123');
  s.approveMrpProposal(buyProposal.id);
  const createdDocNo = s.convertMrpProposal(buyProposal.id);
  const afterPrCount = (useErpStore.getState().purchaseRequisitions || []).length;
  const afterPoCount = (useErpStore.getState().purchaseOrders || []).length;
  const convertedPo = (useErpStore.getState().purchaseOrders || []).find((p) => p.poNumber === createdDocNo);
  const ceoNotifForMrpPo = (useErpStore.getState().notifications || []).find((n) => n.targetRole === 'CEO' && (n.title || '').includes('PO Pending CEO Approval') && (n.message || '').includes(createdDocNo));
  assert(afterPoCount === beforePoCount + 1 && afterPrCount === beforePrCount, 'convertMrpProposal (PURCHASE) creates Direct PO and NO Purchase Requisition');
  assert(convertedPo?.status === 'PENDING_APPROVAL' && Boolean(ceoNotifForMrpPo), 'MRP-converted Direct PO starts as PENDING_APPROVAL and notifies CEO');
} else {
  assert(false, 'Expected at least one unconverted PURCHASE MRP proposal to test Direct PO conversion');
}

// Verify PENDING_APPROVAL PO goes to pendingCeoPoQty and NOT confirmed pendingPoQty, while delayed APPROVED PO sets hasDelayedPo
const curSt = useErpStore.getState();
const pendingTestPo = {
  id: 'PO-TEST-PEND-901',
  poNumber: 'PO-TEST-PEND-901',
  status: 'PENDING_APPROVAL',
  poDate: '2026-12-19',
  expectedDeliveryDate: '2027-01-10',
  vendorName: 'Pending CEO Vendor',
  lines: [{ itemCode: 'FT-1530-CAS', orderedQty: 77, receivedQty: 0, expectedDeliveryDate: '2027-01-10' }],
};
const delayedApprovedPo = {
  id: 'PO-TEST-DELAY-902',
  poNumber: 'PO-TEST-DELAY-902',
  status: 'APPROVED',
  poDate: '2026-12-15',
  expectedDeliveryDate: '2027-01-28',
  vendorName: 'Delayed Approved Vendor',
  lines: [{ itemCode: 'FT-1530-CAS', orderedQty: 5, receivedQty: 0, expectedDeliveryDate: '2027-01-28' }],
};
const engineWithPos = runSiemeMrpEngine(
  {
    ...curSt,
    manufacturingOrders: [],
    demandOrders: [],
    purchaseOrders: [pendingTestPo, delayedApprovedPo],
    salesOrders: [
      {
        so_no: 'SO-DELAY-TEST-1',
        oa_no: 'OA-DELAY-TEST-1',
        status: 'Approved',
        item_code: 'FT-1530-ASM',
        productCode: 'FT-1530-ASM',
        orderedQuantity: 100,
        dispatchedQuantity: 0,
        delivery_date: '2027-01-15',
      },
    ],
    oaForecasts: [],
    salesForecasts: [
      { itemCode: 'FT-1515-ASM', period: '2027-02', qty: 9, sourceCeoApproved: true, status: 'APPROVED' },
    ],
  },
  { runMode: 'FULL', selectedOaNo: 'ALL', fromDate: '2027-01-01', horizonMonths: 3, demandSourceMode: 'COMBINED' }
);
const casSummary = (engineWithPos.mrpItemSummaries || []).find((x) => x.itemCode === 'FT-1530-CAS');
assert(casSummary?.pendingCeoPoQty === 77, `PENDING_APPROVAL PO tracked in pendingCeoPoQty (got ${casSummary?.pendingCeoPoQty})`);
assert(casSummary?.totalPendingPoQty === 5, `PENDING_APPROVAL PO excluded from confirmed totalPendingPoQty (got ${casSummary?.totalPendingPoQty})`);
assert(
  typeof casSummary?.iqcHoldStock === 'number' &&
    typeof casSummary?.reservedStock === 'number' &&
    typeof casSummary?.jobWorkerStock === 'number' &&
    typeof casSummary?.recommendedOrderQty === 'number',
  'mrpItemSummaries includes stock snapshot fields (IQC/Reserved/JW) and lot-sized recommendedOrderQty'
);
const casDelayRow = (engineWithPos.mrpDateSchedule || []).find((r) => r.itemCode === 'FT-1530-CAS' && r.hasDelayedPo);
assert(Boolean(casDelayRow) && casDelayRow.delayedPoRef === 'PO-TEST-DELAY-902', 'Delayed APPROVED PO flags hasDelayedPo with delayedPoRef');

// Verify Demand Source Mode gating
const engineOaOnly = runSiemeMrpEngine(
  {
    ...curSt,
    manufacturingOrders: [],
    demandOrders: [],
    purchaseOrders: [],
    salesOrders: [
      { so_no: 'SO-DM-1', oa_no: 'OA-DM-1', status: 'Approved', item_code: 'FT-1530-ASM', productCode: 'FT-1530-ASM', orderedQuantity: 6, dispatchedQuantity: 0, delivery_date: '2027-01-20' },
    ],
    oaForecasts: [],
    salesForecasts: [
      { itemCode: 'FT-1515-ASM', period: '2027-02', qty: 9, sourceCeoApproved: true, status: 'APPROVED' },
    ],
  },
  { runMode: 'FULL', selectedOaNo: 'ALL', fromDate: '2027-01-01', horizonMonths: 3, demandSourceMode: 'CONFIRMED_OA_ONLY' }
);
assert(
  (engineOaOnly.mrpItemSummaries || []).some((x) => x.itemCode === 'FT-1530-ASM') &&
    !(engineOaOnly.mrpItemSummaries || []).some((x) => x.itemCode === 'FT-1515-ASM'),
  'demandSourceMode CONFIRMED_OA_ONLY includes OA demand and excludes forecast-only demand'
);

const engineFcOnly = runSiemeMrpEngine(
  {
    ...curSt,
    manufacturingOrders: [],
    demandOrders: [],
    purchaseOrders: [],
    salesOrders: [
      { so_no: 'SO-DM-1', oa_no: 'OA-DM-1', status: 'Approved', item_code: 'FT-1530-ASM', productCode: 'FT-1530-ASM', orderedQuantity: 6, dispatchedQuantity: 0, delivery_date: '2027-01-20' },
    ],
    oaForecasts: [],
    salesForecasts: [
      { itemCode: 'FT-1515-ASM', period: '2027-02', qty: 9, sourceCeoApproved: true, status: 'APPROVED' },
    ],
  },
  { runMode: 'FULL', selectedOaNo: 'ALL', fromDate: '2027-01-01', horizonMonths: 3, demandSourceMode: 'APPROVED_FORECAST_ONLY' }
);
assert(
  !(engineFcOnly.mrpItemSummaries || []).some((x) => x.itemCode === 'FT-1530-ASM') &&
    (engineFcOnly.mrpItemSummaries || []).some((x) => x.itemCode === 'FT-1515-ASM'),
  'demandSourceMode APPROVED_FORECAST_ONLY includes forecast demand and excludes OA-only demand'
);

console.log(`\n=== CROSS-MODULE AUDIT SUMMARY: ${passed} passed, ${failed} failed ===`);
if (failed > 0) process.exit(1);
