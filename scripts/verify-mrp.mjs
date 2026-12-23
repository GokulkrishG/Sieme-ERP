import { runMrpAcceptanceSuite, MRP_REPORT_DEFINITIONS, generateMrpReportData } from '../src/services/mrpReportService.js';
import { runSiemeMrpEngine, selectEffectiveBom } from '../src/services/mrpEngineService.js';
import { DEPARTMENT_KEYS, ROUTE_PERMISSIONS, MRP_PERMISSION_MATRIX, evaluateMrpPermission } from '../src/types/permissions.js';
import { SECTIONS, SECTION_TABS } from '../src/config/sections.js';
import { WORKSPACES } from '../src/types/roles.js';
import { INITIAL_ENTERPRISE_SEED } from '../src/store/seedData.js';
import { INITIAL_PURCHASE_ORDERS } from '../src/store/initialPurchaseOrders.js';
import { INITIAL_MANUFACTURING_ORDERS } from '../src/store/productionSeed.js';
import { INITIAL_SALES_ORDERS } from '../src/store/initialSalesSeed.js';
import { INITIAL_COMPONENT_IDENTITIES } from '../src/store/initialComponentIdentities.js';
import { INITIAL_JOB_WORK_MO, INITIAL_JW_RETURNS } from '../src/store/jobWorkProductionSeed.js';
import { INITIAL_MRP_CONFIG, INITIAL_SALES_FORECASTS, INITIAL_MRP_DEMAND_ORDERS, INITIAL_MRP_MANUAL_PLANNED } from '../src/store/mrpSeed.js';

const liveLikeState = {
  mrpConfig: INITIAL_MRP_CONFIG,
  items: INITIAL_ENTERPRISE_SEED.items,
  boms: INITIAL_ENTERPRISE_SEED.boms,
  vendors: INITIAL_ENTERPRISE_SEED.vendors,
  salesOrders: INITIAL_SALES_ORDERS,
  salesForecasts: INITIAL_SALES_FORECASTS,
  mrpDemandOrders: INITIAL_MRP_DEMAND_ORDERS,
  manufacturingOrders: INITIAL_MANUFACTURING_ORDERS,
  purchaseOrders: INITIAL_PURCHASE_ORDERS,
  grns: [],
  okstReleases: [],
  rjstRecords: [],
  qcInspections: [],
  componentIdentities: INITIAL_COMPONENT_IDENTITIES,
  jwManufacturingOrders: INITIAL_JOB_WORK_MO,
  jobWorkDispatches: [],
  jobWorkReturns: INITIAL_JW_RETURNS,
  mrpManualPlanned: INITIAL_MRP_MANUAL_PLANNED,
  mrpProposals: [],
  mrpRuns: [],
  mrpLastFingerprints: {}
};

const results = runMrpAcceptanceSuite(liveLikeState);
let failed = 0;
for (const r of results) {
  const badge = r.passed ? 'PASS' : 'FAIL';
  console.log(`[${badge}] ${r.id} — ${r.scenario}: ${r.detail}`);
  if (!r.passed) failed += 1;
}

const mrpOut = runSiemeMrpEngine(liveLikeState);
console.log(`\nLive Engine Summary: ${mrpOut.runHeader.summaryMetrics.totalMaterialsPlanned} items planned, ${mrpOut.runHeader.summaryMetrics.totalProposals} proposals, ${mrpOut.runHeader.summaryMetrics.totalExceptions} exceptions, ${mrpOut.runHeader.summaryMetrics.overallReadinessPct}% pump readiness`);

for (const def of MRP_REPORT_DEFINITIONS) {
  const rep = generateMrpReportData(def.id, mrpOut, liveLikeState);
  if (!Array.isArray(rep.columns) || rep.columns.length === 0) {
    console.error(`[FAIL] Report ${def.id} has no columns`);
    failed += 1;
  } else {
    console.log(`[PASS] Report ${def.id}: ${rep.rows.length} rows, ${rep.columns.length} cols`);
  }
}

if (failed > 0) {
  console.error(`\nVerification FAILED (${failed} failures).`);
  process.exit(1);
}

// Section Placement & Section 16 Permission Matrix Checks
const checkAssert = (name, cond, detail = '') => {
  if (!cond) {
    console.error(`[FAIL] ${name}: ${detail}`);
    failed += 1;
  } else {
    console.log(`[PASS] ${name}`);
  }
};

checkAssert('MRP is NOT a separate department', !DEPARTMENT_KEYS.includes('MRP & Planning'), JSON.stringify(DEPARTMENT_KEYS));
checkAssert('MRP has NO standalone header workspace', !WORKSPACES.some((w) => w.id === 'mrp'));
checkAssert('MRP has NO standalone top-level section', !SECTIONS.some((s) => s.id === 'mrp') && !ROUTE_PERMISSIONS['/mrp']);
const expectedMrpTabs = [
  'mrp_dashboard', 'mrp_run', 'mrp_pump', 'mrp_md04', 'mrp_proposals', 'mrp_messages',
  'mrp_exceptions', 'mrp_batches', 'mrp_comparison', 'mrp_reports', 'mrp_checks'
];
const prodTabIds = (SECTION_TABS.production || []).map((t) => t.id || t);
checkAssert(
  'All 11 MRP views embedded under SECTION_TABS.production (mrp_settings removed)',
  expectedMrpTabs.every((t) => prodTabIds.includes(t)) && !prodTabIds.includes('mrp_settings'),
  `Found: ${prodTabIds.join(', ')}`
);
checkAssert('Section 16 Matrix has all 8 functions', MRP_PERMISSION_MATRIX.length === 8);

const baseCfg = INITIAL_MRP_CONFIG;
checkAssert('Execute MRP: Planner Yes, Purchase No, Production No, Admin Yes, Mgmt Optional(off)',
  evaluateMrpPermission('PRODUCTION_PLANNER', 'EXECUTE_MRP', baseCfg).allowed === true &&
  evaluateMrpPermission('PURCHASE_MANAGER', 'EXECUTE_MRP', baseCfg).allowed === false &&
  evaluateMrpPermission('PRODUCTION_MANAGER', 'EXECUTE_MRP', baseCfg).allowed === false &&
  evaluateMrpPermission('ADMIN', 'EXECUTE_MRP', baseCfg).allowed === true &&
  evaluateMrpPermission('MANAGEMENT_VIEWER', 'EXECUTE_MRP', baseCfg).allowed === false &&
  evaluateMrpPermission('MANAGEMENT_VIEWER', 'EXECUTE_MRP', { ...baseCfg, rolePermissions: { ...baseCfg.rolePermissions, managementCanExecuteMrp: true } }).allowed === true
);

checkAssert('View MRP Results: Planner, Purchase, Production, Management, Admin all Yes',
  ['PRODUCTION_PLANNER', 'PURCHASE_MANAGER', 'PRODUCTION_MANAGER', 'MANAGEMENT_VIEWER', 'ADMIN']
    .every((r) => evaluateMrpPermission(r, 'VIEW_RESULTS', baseCfg).allowed === true)
);

checkAssert('Approvals: Purchase buys, Production makes, JW configurable, Admin all',
  evaluateMrpPermission('PURCHASE_MANAGER', 'APPROVE_PURCHASE', baseCfg).allowed === true &&
  evaluateMrpPermission('PRODUCTION_PLANNER', 'APPROVE_PURCHASE', baseCfg).allowed === false &&
  evaluateMrpPermission('PRODUCTION_MANAGER', 'APPROVE_PRODUCTION', baseCfg).allowed === true &&
  evaluateMrpPermission('PURCHASE_MANAGER', 'APPROVE_PRODUCTION', baseCfg).allowed === false &&
  evaluateMrpPermission('JOB_WORK_MANAGER', 'APPROVE_JOB_WORK', baseCfg).allowed === true &&
  evaluateMrpPermission('PURCHASE_MANAGER', 'APPROVE_JOB_WORK', baseCfg).allowed === false &&
  evaluateMrpPermission('PURCHASE_MANAGER', 'APPROVE_JOB_WORK', { ...baseCfg, rolePermissions: { ...baseCfg.rolePermissions, purchaseCanApproveJobWork: true } }).allowed === true
);

checkAssert('Change Params: Admin Global+Item, Purchase/Production Item-Limited only, Planner/Mgmt No',
  evaluateMrpPermission('ADMIN', 'CHANGE_PARAMS', baseCfg, { scope: 'GLOBAL_CONFIG' }).allowed === true &&
  evaluateMrpPermission('PURCHASE_MANAGER', 'CHANGE_PARAMS', baseCfg, { scope: 'GLOBAL_CONFIG' }).allowed === false &&
  evaluateMrpPermission('PURCHASE_MANAGER', 'CHANGE_PARAMS', baseCfg, { scope: 'ITEM' }).allowed === true &&
  evaluateMrpPermission('PRODUCTION_MANAGER', 'CHANGE_PARAMS', baseCfg, { scope: 'ITEM' }).allowed === true &&
  evaluateMrpPermission('PRODUCTION_PLANNER', 'CHANGE_PARAMS', baseCfg, { scope: 'ITEM' }).allowed === false &&
  evaluateMrpPermission('MANAGEMENT_VIEWER', 'CHANGE_PARAMS', baseCfg, { scope: 'ITEM' }).allowed === false
);

checkAssert('Firm Proposal & Audit Scope levels match Section 16',
  evaluateMrpPermission('PRODUCTION_PLANNER', 'FIRM_PROPOSAL', baseCfg).allowed === true &&
  evaluateMrpPermission('PURCHASE_MANAGER', 'FIRM_PROPOSAL', baseCfg, { proposalType: 'PURCHASE' }).allowed === true &&
  evaluateMrpPermission('PURCHASE_MANAGER', 'FIRM_PROPOSAL', baseCfg, { proposalType: 'PRODUCTION' }).allowed === false &&
  evaluateMrpPermission('PRODUCTION_PLANNER', 'VIEW_AUDIT_LOGS', baseCfg).level === 'Limited' &&
  evaluateMrpPermission('MANAGEMENT_VIEWER', 'VIEW_AUDIT_LOGS', baseCfg).level === 'Yes' &&
  evaluateMrpPermission('ADMIN', 'VIEW_AUDIT_LOGS', baseCfg).level === 'Yes'
);

checkAssert('Tenant / Plant / Warehouse scope restrictions enforced for non-Admin',
  evaluateMrpPermission('PRODUCTION_PLANNER', 'EXECUTE_MRP', baseCfg, { employee: { plantAccess: 'Coimbatore Plant' } }).allowed === false &&
  evaluateMrpPermission('PRODUCTION_PLANNER', 'EXECUTE_MRP', baseCfg, { employee: { warehouseAccess: 'WH-CBE-01' } }).allowed === false &&
  evaluateMrpPermission('PRODUCTION_PLANNER', 'EXECUTE_MRP', baseCfg, { employee: { tenantId: 'OTHER-TENANT' } }).allowed === false &&
  evaluateMrpPermission('ADMIN', 'EXECUTE_MRP', baseCfg, { employee: { plantAccess: 'Coimbatore Plant' } }).allowed === true
);

const expiredBomCheck = selectEffectiveBom('TEST-PUMP', '2026-11-01', [
  { id: 'BOM-OLD', parentItemCode: 'TEST-PUMP', status: 'APPROVED', effectiveFrom: '2025-01-01', effectiveTo: '2025-12-31', components: [{ itemCode: 'X', quantity: 1 }] }
]);
checkAssert('BR-005: Expired approved BOM is rejected for out-of-range requirement date', expiredBomCheck.bom === null);

const dampOut = runSiemeMrpEngine({
  ...liveLikeState,
  items: [{ code: 'DAMP-ITEM', name: 'Damp Test', uom: 'NOS', planningMethod: 'MRP', procurementType: 'Buy', preferredSupplier: 'VEN002', procurementLeadTimeDays: 5, dampenerQty: 20, safetyStock: 0, currentStock: 0 }],
  mrpDemandOrders: [{ id: 'D-1', demandNo: 'SPR-D1', sourceType: 'SPARES', itemCode: 'DAMP-ITEM', qty: 5, requiredDate: '2026-11-15', status: 'CONFIRMED' }],
  salesForecasts: [],
  salesOrders: [],
  manufacturingOrders: []
});
checkAssert('Item-level dampenerQty suppresses sub-threshold proposal (5 < 20)', dampOut.proposals.length === 0);

const engMrpOut = runSiemeMrpEngine({
  ...liveLikeState,
  items: [{
    code: 'ENG-MRP-NEW', name: 'Eng Created Valve', uom: 'NOS',
    makeOrBuy: 'Buy', procurementType: 'Buy', planningMethod: 'MRP',
    preferredSupplier: 'VEN009', leadTimeDays: 22, procurementLeadTimeDays: 22,
    moq: 25, safetyStock: 0, receivingInspectionDays: 2, internalHandlingDays: 1, supplierTransitDays: 2
  }],
  mrpDemandOrders: [{ id: 'D-ENG', demandNo: 'SPR-ENG', sourceType: 'SPARES', itemCode: 'ENG-MRP-NEW', qty: 10, requiredDate: '2026-11-20', status: 'CONFIRMED' }],
  salesForecasts: [],
  salesOrders: [],
  manufacturingOrders: []
});
checkAssert('Engineering Item MRP fields (MOQ=25, Vendor=VEN009, LT=27d) propagate to MRP Proposal',
  engMrpOut.proposals.length === 1 &&
  engMrpOut.proposals[0].qty === 25 &&
  engMrpOut.proposals[0].vendorCode === 'VEN009' &&
  engMrpOut.proposals[0].totalLeadDays === 27
);

if (failed > 0) {
  console.error(`\nVerification FAILED (${failed} failures).`);
  process.exit(1);
}
console.log(`\nAll ${results.length} acceptance tests, ${MRP_REPORT_DEFINITIONS.length} reports, and Section 16 RBAC/Section checks PASSED.`);
