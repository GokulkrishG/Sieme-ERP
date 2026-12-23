import { create } from 'zustand';
import { initialErpState } from './defaultState.js';
import { INITIAL_ENTERPRISE_SEED } from './seedData.js';
import { INITIAL_PURCHASE_REQUISITIONS } from './initialPurchaseRequisitions.js';
import { INITIAL_PURCHASE_ORDERS } from './initialPurchaseOrders.js';
import { INITIAL_PARTNERS } from './initialPartners.js';
import { 
  INITIAL_ACCEPTED_MATERIALS, 
  INITIAL_REJECTED_MATERIALS, 
  INITIAL_STOCK_ADJUSTMENTS, 
  INITIAL_STOCK_LEDGER, 
  INITIAL_QC_INSPECTIONS,
  INITIAL_CORP_PARTNERS 
} from './initialSeedMaterials.js';
import { 
  INITIAL_JOB_WORK_MO,
  INITIAL_JW_MATERIAL_SLIPS,
  INITIAL_JW_POS,
  INITIAL_JW_DISPATCHES,
  INITIAL_JW_RETURNS,
  INITIAL_GENEALOGIES 
} from './jobWorkProductionSeed.js';
import { INITIAL_MANUFACTURING_ORDERS, INITIAL_MATERIAL_REQUISITIONS } from './productionSeed.js';
import {
  INITIAL_JWT_ORDERS,
  INITIAL_JWT_INPUT_LINES,
  INITIAL_JWT_OUTPUT_LINES,
  INITIAL_GENEALOGY_LINKS
} from './initialTransformationSeed.js';
import { INITIAL_SEEDED_GRNS } from './initialGrns.js';
import { INITIAL_COMPONENT_IDENTITIES } from './initialComponentIdentities.js';
import { INITIAL_PUMP_ASSEMBLIES, INITIAL_PUMP_TESTS, INITIAL_FASTENER_COUNTS } from './initialAssemblySeed.js';
import { INITIAL_CUSTOMERS, INITIAL_SALES_ORDERS, INITIAL_DISPATCHES, INITIAL_INVOICES, INITIAL_WARRANTY_CLAIMS, INITIAL_OA_FORECASTS } from './initialSalesSeed.js';
import {
  INITIAL_MRP_CONFIG,
  INITIAL_SALES_FORECASTS,
  INITIAL_MRP_DEMAND_ORDERS,
  INITIAL_MRP_MANUAL_PLANNED,
  PUMP_PRODUCTION_STAGES,
  hydrateItemMrpFields
} from './mrpSeed.js';
import { runSiemeMrpEngine } from '../services/mrpEngineService.js';
import {
  transferBatchBucket,
  receiveGrnIntoFlow,
  inspectIqcBatch,
  receiveJobWorkReturnInFlow,
  validateMoClosure
} from '../services/itemFlowService.js';
import { evaluateMrpPermission } from '../types/permissions.js';

const assertMrpPermission = (state, actionKey, context = {}) => {
  const role = state?.activeRole;
  if (!role) return;
  const res = evaluateMrpPermission(role, actionKey, state.mrpConfig || INITIAL_MRP_CONFIG, {
    employee: state.currentEmployee,
    ...context
  });
  if (!res.allowed) {
    throw new Error(res.reason || `MRP action "${actionKey}" not permitted for role ${role}.`);
  }
};

export const DEFAULT_DELETED_ITEMS = [
  {
    id: 'ITM-DEL-001',
    code: 'FT-LEGACY-001',
    item_code: 'FT-LEGACY-001',
    name: 'Legacy Gland Packing Seal Ring (Obsolete)',
    category: 'Mechanical',
    type: 'Raw Material',
    productFamily: 'Glandless Transformer Oil Pump',
    productModel: '1520',
    uom: 'NOS',
    standardCost: 450,
    minSafetyStock: 0,
    currentStock: 0,
    status: 'DELETED',
    isDeleted: true,
    deletedBy: 'Vikram Patel (ENG-MGR)',
    deletedAt: '2026-02-12T14:20:00.000Z',
    deletionReason: 'Superseded by mechanical face seal standard DIN EN 12756; model 1520 phased out.',
    createdAt: '2025-10-15T09:00:00.000Z'
  },
  {
    id: 'ITM-DEL-002',
    code: 'FT-TEST-999',
    item_code: 'FT-TEST-999',
    name: 'Prototype Cast Iron Impeller Blank (V1 Trial)',
    category: 'Precision Machined',
    type: 'Raw Material',
    productFamily: 'Centrifugal Process Pump',
    productModel: 'CP-100',
    uom: 'NOS',
    standardCost: 1850,
    minSafetyStock: 0,
    currentStock: 0,
    status: 'DELETED',
    isDeleted: true,
    deletedBy: 'Vikram Patel (ENG-MGR)',
    deletedAt: '2026-02-28T11:45:00.000Z',
    deletionReason: 'Failed destructive stress test during hydro testing; replaced by forged steel blank.',
    createdAt: '2026-01-10T11:00:00.000Z'
  }
];

export const DEFAULT_DELETED_BOMS = [
  {
    id: 'BOM-DEL-001',
    bomNumber: 'BOM-1520-LEGACY',
    bomCode: 'BOM-1520-LEGACY',
    bom_no: 'BOM-1520-LEGACY',
    parentItemId: 'ITM-DEL-001',
    parentItemCode: 'FT-1520-ASM',
    parentItemName: 'Transformer Oil Pump Assembly 1520',
    productModel: '1520',
    revision: '0',
    version: '0',
    description: 'Legacy Model 1520 Pump BOM - Revision 0 (Archived)',
    bomType: 'Manufacturing',
    baseQuantity: 1,
    unit: 'NOS',
    base_uom: 'NOS',
    status: 'DELETED',
    isDeleted: true,
    deletedBy: 'Vikram Patel (ENG-MGR)',
    deletedAt: '2026-02-14T16:30:00.000Z',
    deletionReason: 'Product end-of-life phase out effective Q4 2025. Phased into 1530 standard series.',
    components: [],
    operations: []
  },
  {
    id: 'BOM-DEL-002',
    bomNumber: 'BOM-PILOT-EXP',
    bomCode: 'BOM-PILOT-EXP',
    bom_no: 'BOM-PILOT-EXP',
    parentItemId: 'ITM-TEST-999',
    parentItemCode: 'FT-CP-100-EXP',
    parentItemName: 'Process Pump CP-100 Experimental Trial',
    productModel: 'CP-100',
    revision: 'X1',
    version: 'X1',
    description: 'Experimental Pilot Assembly BOM with high-viscosity trial impellers',
    bomType: 'Manufacturing',
    baseQuantity: 1,
    unit: 'NOS',
    base_uom: 'NOS',
    status: 'DELETED',
    isDeleted: true,
    deletedBy: 'Vikram Patel (ENG-MGR)',
    deletedAt: '2026-03-01T10:15:00.000Z',
    deletionReason: 'Pilot trial concluded; experimental parameters merged into master production BOM.',
    components: [],
    operations: []
  }
];

export const DEFAULT_DELETED_PRS = [
  {
    id: 'PR0099',
    requisitionNo: 'PR-2026-0099',
    requisitionDate: '2026-01-18',
    requestedBy: 'EMP002',
    department: 'Production',
    plant: 'Bangalore Plant',
    parentItemCode: 'FT-1530-CAS',
    parentItemName: 'Pump Casing Casting',
    priority: 'NORMAL',
    status: 'DELETED',
    deletedBy: 'Priya Nair (Manager)',
    deletedAt: '2026-01-20T10:15:00Z',
    deletionReason: 'Obsolete material requirement; design revision v2 eliminates this line.',
    lines: [
      {
        lineId: 'PR0099-L01',
        itemCode: 'FT-1530-CAS',
        itemName: 'Pump Casing Casting',
        requestedQty: 10,
        uom: 'NOS',
        unitCostEstimate: 12000,
        estimatedTotal: 120000
      }
    ]
  }
];

export const DEFAULT_DELETED_POS = [
  {
    id: 'PO0099',
    poNumber: 'PO-2026-0099',
    orderDate: '2026-01-19',
    requisitionNo: 'PR-2026-0010',
    vendorName: 'Apex Mechanical Works',
    vendorCode: 'VEN002',
    totalQuantity: 15,
    totalAmount: 180000,
    expectedDeliveryDate: '2026-02-15',
    buyer: 'Purchase Staff',
    status: 'DELETED',
    deletedBy: 'Priya Nair (Manager)',
    deletedAt: '2026-01-21T15:40:00Z',
    deletionReason: 'Duplicate order entry created inadvertently during system trial.',
    lines: [
      {
        itemCode: 'FT-1530-CAS',
        itemName: 'Pump Casing',
        orderedQty: 15,
        unitPrice: 12000,
        lineTotal: 180000
      }
    ]
  }
];

export const DEFAULT_DELETED_GRNS = [
  {
    id: 'GRN-DEL-001',
    grnNumber: 'GRN-2026-0065',
    poId: 'PO-003',
    poNumber: 'PO-2026-003',
    vendorCode: 'VEN004',
    vendorName: 'Shakti Steel & Shaft Works',
    itemCode: 'FT-FAPP-SHA',
    itemName: 'Process Pump Shaft EN-8',
    receivedQuantity: 12,
    uom: 'Nos',
    status: 'DELETED',
    isDeleted: true,
    deletedBy: 'Ramesh Patel (Store Manager)',
    deletedAt: '2026-11-14T11:20:00.000Z',
    deletionReason: 'Supplier delivery challan mismatch; duplicate entry recorded.',
    previousStatus: 'PENDING_STORE_APPROVAL',
    rackLocation: 'QUARANTINE-01'
  }
];

export const DEFAULT_PENDING_JW_RETURNS = [
  {
    id: 'JWR-GRN-2026-0003',
    returnNumber: 'JWR-GRN-2026-0003',
    dcNumber: 'DC-2026-0003',
    jwMoNumber: 'JW-MO-2026-0003',
    vendorId: 'VEN002',
    vendorName: 'Apex Mechanical Works',
    returnDate: '2026-11-20',
    supplierDcIn: 'DC-APEX-891',
    supplierInvoiceNo: 'INV-APEX-442',
    sentQuantity: 8,
    returnedQuantity: 8,
    acceptedQuantity: 0,
    rejectedQuantity: 0,
    reworkQuantity: 0,
    pendingQuantity: 8,
    reconciliationStatus: 'PENDING_IQC',
    status: 'QC_PENDING',
    source: 'JOB_WORK',
    outputItemCode: 'FT-IMP-01',
    outputItemName: 'Precision CNC Milled Impeller',
    uom: 'NOS',
    rackLocation: 'STAGING-INWARD',
    receivedBy: 'Ramesh Patel (Store)',
    inspectedBy: null,
    timestamp: '2026-11-20T10:30:00Z'
  }
];

const STORAGE_KEY = 'flowtech_erp_storage_v2';

export const DEFAULT_RACKS = [
  { id: 'RCK-01-A', code: 'RACK-01-A', zone: 'Stores Main Bay', shelf: 'S-1', bin: 'B-1', category: 'Pump Casings & Heavy Castings', barcode: 'LOC-RACK-01-A' },
  { id: 'RCK-02-A', code: 'RACK-02-A', zone: 'Stores Precision Bay', shelf: 'S-1', bin: 'B-2', category: 'Impellers & Rotors', barcode: 'LOC-RACK-02-A' },
  { id: 'RCK-03-A', code: 'RACK-03-A', zone: 'Stores Precision Bay', shelf: 'S-2', bin: 'B-1', category: 'Pump Shafts & Ground Rotors', barcode: 'LOC-RACK-03-A' },
  { id: 'RECV-01', code: 'RECV-01', zone: 'Inward Staging Dock 1', shelf: 'D-1', bin: 'IN-1', category: 'Inward Consignment Staging', barcode: 'LOC-RECV-01' },
  { id: 'RECV-02', code: 'RECV-02', zone: 'Inward Staging Dock 2', shelf: 'D-1', bin: 'IN-2', category: 'Inward Consignment Staging', barcode: 'LOC-RECV-02' },
  { id: 'RECV-03', code: 'RECV-03', zone: 'Inward Staging Dock 3', shelf: 'D-1', bin: 'IN-3', category: 'Inward Consignment Staging', barcode: 'LOC-RECV-03' },
  { id: 'Q01-R01-B01', code: 'Q01-R01-B01', zone: 'Quarantine Red Bin Area', shelf: 'QR-1', bin: 'QB-1', category: 'Rejected Inward Material (RJST)', barcode: 'LOC-Q01-R01-B01' },
  { id: 'RCK-01', code: 'RCK-A-01', zone: 'Stores Main Bay', shelf: 'S-1', bin: 'B-1', category: 'Mechanical Castings', barcode: 'LOC-RCK-A01' },
  { id: 'RCK-02', code: 'RCK-A-02', zone: 'Stores Main Bay', shelf: 'S-1', bin: 'B-2', category: 'Impellers & Rotors', barcode: 'LOC-RCK-A02' },
  { id: 'RCK-03', code: 'RCK-B-01', zone: 'Stores Precision Bay', shelf: 'S-2', bin: 'B-1', category: 'Ground Shafts', barcode: 'LOC-RCK-B01' },
  { id: 'RCK-04', code: 'RCK-B-02', zone: 'Stores Precision Bay', shelf: 'S-2', bin: 'B-2', category: 'Gaskets & Seals', barcode: 'LOC-RCK-B02' },
  { id: 'RCK-05', code: 'RCK-C-01', zone: 'Stores Electrical Bay', shelf: 'S-3', bin: 'B-1', category: 'Motor Assemblies', barcode: 'LOC-RCK-C01' },
  { id: 'RCK-RED1', code: 'RED-BIN-01', zone: 'Quarantine Red Bin Area', shelf: 'R-1', bin: 'RB-1', category: 'Rejected Inward Materials', barcode: 'LOC-REDBIN-01' },
  { id: 'RCK-RED2', code: 'RED-BIN-02', zone: 'Quarantine Red Bin Area', shelf: 'R-1', bin: 'RB-2', category: 'MRB Dispositions & Scraps', barcode: 'LOC-REDBIN-02' }
];

const hydratePO = (po) => {
  const lineQty = po.lines?.reduce((s, l) => s + (Number(l.orderedQty || l.quantity) || 0), 0) || 0;
  const totalQty = Number(po.quantity) || Number(po.totalQuantity) || lineQty || 10;
  const lineReceivedQty = po.lines?.reduce((s, l) => s + (Number(l.receivedQty) || 0), 0) || 0;
  const isClosed = po.status === 'CLOSED' || po.status === 'FULLY_RECEIVED';
  const isPartiallyReceived = po.status === 'PARTIALLY_RECEIVED';
  const receivedQty = po.receivedQuantity !== undefined 
    ? Number(po.receivedQuantity) 
    : (lineReceivedQty > 0 ? lineReceivedQty : (isClosed ? totalQty : (isPartiallyReceived ? Math.floor(totalQty * 0.5) : 0)));
  const outstandingQty = po.outstandingQuantity !== undefined 
    ? Number(po.outstandingQuantity) 
    : Math.max(0, totalQty - receivedQty);

  const firstLine = po.lines?.[0];
  const itemCode = po.itemCode || po.primaryCode || firstLine?.itemCode || 'FT-1530-CAS';
  const itemName = po.itemName || po.primaryItem || firstLine?.itemName || 'Pump Component';
  const uom = po.uom || firstLine?.uom || 'NOS';
  
  // Resolve official vendor from partner directory
  const matchedVendor = INITIAL_PARTNERS.find(p => 
    (p.code || p.id)?.toUpperCase() === (po.partnerId || po.vendorCode || po.supplierId)?.toUpperCase()
  );
  const vendorName = matchedVendor?.partner_name || matchedVendor?.name || po.vendorName || po.supplierName || 'Apex Mechanical Works';
  const vendorCode = po.vendorCode || po.supplierId || po.partnerId || matchedVendor?.code || 'VEN002';

  return {
    ...po,
    quantity: totalQty,
    totalQuantity: totalQty,
    receivedQuantity: receivedQty,
    outstandingQuantity: outstandingQty,
    itemCode,
    itemName,
    uom,
    vendorName,
    vendorCode
  };
};

// Load stored state if available, otherwise initialize with realistic enterprise seed data
const hydrateItemStatus = (item) => {
  const code = (item.code || item.item_code || '').toUpperCase();
  if (code === 'FT-CA105-MOT' || code === 'FT-1115T-MOT' || code === 'FT-WRA-MOT' || code === 'FT-FSCMPS-STA') {
    return {
      ...item,
      status: 'PENDING_APPROVAL',
      createdBy: item.createdBy || 'Rajesh Sharma (ENG-STAFF)',
      createdAt: item.createdAt || '2026-03-04T09:30:00.000Z',
      submittedBy: 'Rajesh Sharma (ENG-STAFF)',
      submittedAt: '2026-03-04T09:30:00.000Z'
    };
  }
  if (code === 'FT-CA105-SHA' || code === 'FT-1115T-SHA' || code === 'FT-WRA-SHA') {
    return {
      ...item,
      status: 'REJECTED',
      createdBy: item.createdBy || 'Priya Nair (ENG-STAFF)',
      createdAt: item.createdAt || '2026-03-02T11:00:00.000Z',
      rejectedBy: 'Vikram Patel (ENG-MGR)',
      rejectedAt: '2026-03-03T15:30:00.000Z',
      rejectionReason: 'Runout tolerance exceeds allowable 0.02mm limit on non-drive end per drawing standard.'
    };
  }
  if (code === 'FT-CA105-CAS' || code === 'FT-1143L-MOT') {
    return hydrateItemMrpFields({
      ...item,
      status: 'DRAFT',
      createdBy: 'Rajesh Sharma (ENG-STAFF)',
      createdAt: '2026-03-04T11:00:00.000Z'
    });
  }
  return hydrateItemMrpFields(item);
};

const hydrateBomStatus = (bom) => {
  const num = (bom.bomNumber || bom.bomCode || bom.bom_no || bom.id || '').toUpperCase();
  if (num === 'BOM-1530-D' || num === 'BOM-1575-C' || num === 'BOM-1515-B' || num === 'BOM-1143L-B') {
    return {
      ...bom,
      status: 'PENDING_APPROVAL',
      createdBy: bom.createdBy || 'Rajesh Sharma (ENG-STAFF)',
      createdAt: bom.createdAt || '2026-03-04T10:15:00.000Z',
      submittedBy: 'Rajesh Sharma (ENG-STAFF)',
      submittedAt: '2026-03-04T10:15:00.000Z'
    };
  }
  if (num === 'BOM-1530-E' || num === 'BOM-1575-D' || num === 'BOM-1515-C') {
    return {
      ...bom,
      status: 'REJECTED',
      createdBy: bom.createdBy || 'Priya Nair (ENG-STAFF)',
      createdAt: bom.createdAt || '2026-03-02T14:00:00.000Z',
      rejectedBy: 'Vikram Patel (ENG-MGR)',
      rejectedAt: '2026-03-03T16:45:00.000Z',
      rejectionReason: num === 'BOM-1530-E'
        ? 'Motor assembly sub-line sequence missing dynamic balancing operation step.'
        : 'Component quantity discrepancy in casing assembly vs approved drawing Rev 3.2.'
    };
  }
  if (num === 'BOM-1530-F' || num === 'BOM-1575-E') {
    return {
      ...bom,
      status: 'DRAFT',
      createdBy: 'Rajesh Sharma (ENG-STAFF)',
      createdAt: '2026-03-04T11:30:00.000Z'
    };
  }
  return bom;
};

const seedInitialMrpSnapshotIfEmpty = (baseState) => {
  if (!baseState || (baseState.mrpRuns || []).length > 0) return baseState;
  try {
    const out = runSiemeMrpEngine(baseState, { runMode: 'FULL' });
    return {
      ...baseState,
      mrpRuns: [out.runHeader],
      mrpRunHistory: [out.runHeader],
      mrpRunDetails: out.runDetails,
      mrpDemands: out.demands,
      mrpNetRequirements: out.netRequirements,
      mrpProposals: out.proposals,
      mrpPegging: out.pegging,
      mrpExceptions: out.exceptions,
      mrpActionMessages: out.actionMessages,
      mrpBatchAllocations: out.inventory.batchAllocations,
      mrpJobWorkSupplies: out.inventory.jobWorkSupplies,
      mrpLastFingerprints: out.fingerprints
    };
  } catch {
    return baseState;
  }
};

const loadInitialState = () => {
  if (typeof window === 'undefined') {
    return seedInitialMrpSnapshotIfEmpty({
      ...initialErpState,
      ...INITIAL_ENTERPRISE_SEED,
      items: INITIAL_ENTERPRISE_SEED.items.map(hydrateItemStatus),
      boms: INITIAL_ENTERPRISE_SEED.boms.map(hydrateBomStatus),
      purchaseRequisitions: INITIAL_PURCHASE_REQUISITIONS,
      purchaseOrders: INITIAL_PURCHASE_ORDERS.map(hydratePO),
      racks: DEFAULT_RACKS,
      pumpAssemblies: INITIAL_PUMP_ASSEMBLIES,
      assemblies: INITIAL_PUMP_ASSEMBLIES,
      pumpTests: INITIAL_PUMP_TESTS,
      fastenerCounts: INITIAL_FASTENER_COUNTS,
      deletedPurchaseRequisitions: DEFAULT_DELETED_PRS,
      deletedPurchaseOrders: DEFAULT_DELETED_POS,
      deletedGrns: DEFAULT_DELETED_GRNS,
      deletedItems: DEFAULT_DELETED_ITEMS,
      deletedBoms: DEFAULT_DELETED_BOMS
    });
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      // Seed initial enterprise dataset so the ERP has full connected life immediately
      const seededBase = {
        ...initialErpState,
        ...INITIAL_ENTERPRISE_SEED,
        employees: (INITIAL_ENTERPRISE_SEED.employees || []).filter(
          (e) => e.role !== 'ENGINEERING_MANAGER' && e.role !== 'SALES_MANAGER' && e.role !== 'MANAGEMENT_VIEWER'
        ),
        items: INITIAL_ENTERPRISE_SEED.items.map((it) => hydrateItemMrpFields(hydrateItemStatus(it))),
        boms: INITIAL_ENTERPRISE_SEED.boms.map(hydrateBomStatus),
        vendors: INITIAL_PARTNERS,
        purchaseOrders: INITIAL_PURCHASE_ORDERS.map(hydratePO),
        purchaseRequisitions: INITIAL_PURCHASE_REQUISITIONS,
        racks: DEFAULT_RACKS,
        stockAdjustments: INITIAL_STOCK_ADJUSTMENTS,
        okstReleases: INITIAL_ACCEPTED_MATERIALS,
        rjstRecords: INITIAL_REJECTED_MATERIALS,
        stockLedger: INITIAL_STOCK_LEDGER,
        qcInspections: INITIAL_QC_INSPECTIONS,
        pumpAssemblies: INITIAL_PUMP_ASSEMBLIES,
        assemblies: INITIAL_PUMP_ASSEMBLIES,
        pumpTests: INITIAL_PUMP_TESTS,
        fastenerCounts: INITIAL_FASTENER_COUNTS,
        deletedGrns: DEFAULT_DELETED_GRNS,
        deletedItems: DEFAULT_DELETED_ITEMS,
        deletedBoms: DEFAULT_DELETED_BOMS,
        activeRole: 'ADMIN' // Default to CEO/Admin overview
      };
      const seeded = seedInitialMrpSnapshotIfEmpty(seededBase);
      saveStateToStorage(seeded);
      return seeded;
    }
    const parsed = JSON.parse(raw);
    
    // Track explicitly deleted employees, items & BOMs so deletions survive page reload
    const deletedEmpIds = new Set((parsed.deletedEmployees || []).map(e => String(e.id || e.email || '').toLowerCase()));
    const deletedItemCodes = new Set((parsed.deletedItems || []).map(i => String(i.code || i.item_code || '').toUpperCase()));
    const deletedBomCodes = new Set((parsed.deletedBoms || []).map(b => String(b.bomNumber || b.bomCode || b.bom_no || b.id || '').toUpperCase()));

    // Merge seed employees with any user-added employees (prune obsolete standalone MRP module seed ids & deleted users)
    const parsedEmployees = (parsed.employees || []).filter(
      (e) =>
        e.id !== 'EMP-024' &&
        e.id !== 'EMP-025' &&
        e.id !== 'DEV-SUPER-ADMIN' &&
        e.email?.toLowerCase() !== 'siemeerp@gmail.com' &&
        e.role !== 'MRP_PLANNER' &&
        e.role !== 'MRP_MANAGER'
    );
    const existingEmails = new Set(parsedEmployees.map(e => e.email?.toLowerCase()));
    const missingSeedEmployees = INITIAL_ENTERPRISE_SEED.employees.filter(e =>
      !existingEmails.has(e.email?.toLowerCase()) &&
      !deletedEmpIds.has(String(e.id || '').toLowerCase()) &&
      !deletedEmpIds.has(String(e.email || '').toLowerCase())
    );
    const reconciledEmployees = [...parsedEmployees, ...missingSeedEmployees].map(e => ({
      ...e,
      role: e.role === 'SUPER_ADMIN' ? 'ADMIN' : e.role,
      password: e.password || 'Sieme@123'
    }));

    // Reconcile items: keep all user-added items plus non-deleted seed items
    const parsedItems = parsed.items || [];
    const existingItemCodes = new Set(parsedItems.map(i => (i.code || i.item_code)?.toUpperCase()));
    const missingSeedItems = INITIAL_ENTERPRISE_SEED.items.filter(i => {
      const code = (i.code || i.item_code)?.toUpperCase();
      return !existingItemCodes.has(code) && !deletedItemCodes.has(code);
    });
    let reconciledItems = [...parsedItems, ...missingSeedItems].map(hydrateItemMrpFields);

    // Ensure demonstrative Items have PENDING_APPROVAL, REJECTED, and DRAFT statuses for testing engineering workflows
    const hasPendingItem = reconciledItems.some(i => (i.status || '').toUpperCase() === 'PENDING_APPROVAL');
    const hasRejectedItem = reconciledItems.some(i => (i.status || '').toUpperCase() === 'REJECTED');
    const hasDraftItem = reconciledItems.some(i => (i.status || '').toUpperCase() === 'DRAFT');

    if (!hasPendingItem || !hasRejectedItem || !hasDraftItem) {
      reconciledItems = reconciledItems.map((item) => {
        const code = (item.code || item.item_code || '').toUpperCase();
        // 4 items awaiting Engineering Manager approval
        if (code === 'FT-CA105-MOT' || code === 'FT-1115T-MOT' || code === 'FT-WRA-MOT' || code === 'FT-FSCMPS-STA') {
          return {
            ...item,
            status: 'PENDING_APPROVAL',
            createdBy: item.createdBy || 'Rajesh Sharma (ENG-STAFF)',
            createdAt: item.createdAt || '2026-03-04T09:30:00.000Z',
            submittedBy: 'Rajesh Sharma (ENG-STAFF)',
            submittedAt: '2026-03-04T09:30:00.000Z'
          };
        }
        // 3 rejected items with detailed engineering rejection reasons
        if (code === 'FT-CA105-SHA' || code === 'FT-1115T-SHA' || code === 'FT-WRA-SHA') {
          return {
            ...item,
            status: 'REJECTED',
            createdBy: item.createdBy || 'Priya Nair (ENG-STAFF)',
            createdAt: item.createdAt || '2026-03-02T11:00:00.000Z',
            rejectedBy: 'Vikram Patel (ENG-MGR)',
            rejectedAt: '2026-03-03T15:30:00.000Z',
            rejectionReason: 'Runout tolerance exceeds allowable 0.02mm limit on non-drive end per drawing standard.'
          };
        }
        // 2 draft items
        if (code === 'FT-CA105-CAS' || code === 'FT-1143L-MOT') {
          return {
            ...item,
            status: 'DRAFT',
            createdBy: 'Rajesh Sharma (ENG-STAFF)',
            createdAt: '2026-03-04T11:00:00.000Z'
          };
        }
        return item;
      });
    }

    // Reconcile boms: keep all user-added boms plus non-deleted seed boms
    const parsedBoms = parsed.boms || [];
    const existingBomCodes = new Set(parsedBoms.map(b => (b.bomNumber || b.bomCode || b.bom_no || b.id)?.toUpperCase()));
    const missingSeedBoms = INITIAL_ENTERPRISE_SEED.boms.filter(b => {
      const code = (b.bomNumber || b.bomCode || b.bom_no || b.id)?.toUpperCase();
      return !existingBomCodes.has(code) && !deletedBomCodes.has(code);
    });
    let reconciledBoms = [...parsedBoms, ...missingSeedBoms];

    // Ensure demonstrative BOMs have PENDING_APPROVAL, REJECTED, and DRAFT statuses for testing engineering workflows
    const hasPendingBom = reconciledBoms.some(b => (b.status || '').toUpperCase() === 'PENDING_APPROVAL');
    const hasRejectedBom = reconciledBoms.some(b => (b.status || '').toUpperCase() === 'REJECTED');
    const hasDraftBom = reconciledBoms.some(b => (b.status || '').toUpperCase() === 'DRAFT');

    if (!hasPendingBom || !hasRejectedBom || !hasDraftBom) {
      reconciledBoms = reconciledBoms.map((bom) => {
        const num = (bom.bomNumber || bom.bomCode || bom.bom_no || bom.id || '').toUpperCase();
        // 4 BOMs awaiting Engineering Manager approval
        if (num === 'BOM-1530-D' || num === 'BOM-1575-C' || num === 'BOM-1515-B' || num === 'BOM-1143L-B') {
          return {
            ...bom,
            status: 'PENDING_APPROVAL',
            createdBy: bom.createdBy || 'Rajesh Sharma (ENG-STAFF)',
            createdAt: bom.createdAt || '2026-03-04T10:15:00.000Z',
            submittedBy: 'Rajesh Sharma (ENG-STAFF)',
            submittedAt: '2026-03-04T10:15:00.000Z'
          };
        }
        // 3 rejected BOMs with detailed engineering rejection reasons
        if (num === 'BOM-1530-E' || num === 'BOM-1575-D' || num === 'BOM-1515-C') {
          return {
            ...bom,
            status: 'REJECTED',
            createdBy: bom.createdBy || 'Priya Nair (ENG-STAFF)',
            createdAt: bom.createdAt || '2026-03-02T14:00:00.000Z',
            rejectedBy: 'Vikram Patel (ENG-MGR)',
            rejectedAt: '2026-03-03T16:45:00.000Z',
            rejectionReason: num === 'BOM-1530-E'
              ? 'Motor assembly sub-line sequence missing dynamic balancing operation step.'
              : 'Component quantity discrepancy in casing assembly vs approved drawing Rev 3.2.'
          };
        }
        // 2 draft BOMs
        if (num === 'BOM-1530-F' || num === 'BOM-1575-E') {
          return {
            ...bom,
            status: 'DRAFT',
            createdBy: 'Rajesh Sharma (ENG-STAFF)',
            createdAt: '2026-03-04T11:30:00.000Z'
          };
        }
        return bom;
      });
    }

    // Reconcile purchase orders: keep all user-added POs plus 43 comprehensive enterprise seed POs
    const parsedPOs = parsed.purchaseOrders || [];
    const existingPONumbers = new Set(parsedPOs.map(p => (p.poNumber || p.id)?.toUpperCase()));
    const missingSeedPOs = INITIAL_PURCHASE_ORDERS.filter(p => !existingPONumbers.has((p.poNumber || p.id)?.toUpperCase()));
    let reconciledPOs = [...parsedPOs, ...missingSeedPOs].map(hydratePO);
    // Ensure at least one demonstrative rejected PO is available for Purchase Staff
    if (!reconciledPOs.some(p => (p.status || '').toUpperCase() === 'REJECTED')) {
      reconciledPOs = reconciledPOs.map(p => {
        if (p.id === 'PO0005' || p.poNumber === 'PO-2026-0005') {
          return {
            ...p,
            status: 'REJECTED',
            rejectionReason: 'Vendor payment terms of 100% advance rejected; finance policy mandates 30 days credit.',
            rejectedBy: 'Priya Nair (Manager)'
          };
        }
        return p;
      });
    }

    // Reconcile grns: keep all user-added GRNs plus 37 comprehensive enterprise seed GRNs
    const parsedGRNs = parsed.grns || [];
    const existingGRNNumbers = new Set(parsedGRNs.map(g => (g.grnNumber || g.id || g.grn_number)?.toUpperCase()));
    const missingSeedGRNs = INITIAL_SEEDED_GRNS.filter(g => !existingGRNNumbers.has((g.grnNumber || g.id || g.grn_number)?.toUpperCase()));
    let reconciledGRNs = [...parsedGRNs, ...missingSeedGRNs];
    // Ensure demonstrative GRNs are awaiting Store Manager approval for testing
    if (!reconciledGRNs.some(g => (g.status || '').toUpperCase() === 'PENDING_STORE_APPROVAL')) {
      reconciledGRNs = reconciledGRNs.map((g, idx) => {
        if (idx < 3 || g.id === 'GRN0001' || g.id === 'GRN0002' || g.id === 'GRN0003') {
          return {
            ...g,
            status: 'PENDING_STORE_APPROVAL',
            storeApprovalStatus: 'PENDING',
            qcStatus: 'AWAITING_STORE_APPROVAL'
          };
        }
        return g;
      });
    }

    // Reconcile racks: ensure standard warehouse and red bin racks are populated
    const parsedRacks = parsed.racks || [];
    const reconciledRacks = parsedRacks.length > 0 ? parsedRacks : DEFAULT_RACKS;

    // Reconcile purchase requisitions: keep user PRs plus 39 comprehensive enterprise seed PRs
    const parsedPRs = parsed.purchaseRequisitions || [];
    const existingPRNos = new Set(parsedPRs.map(pr => (pr.requisitionNo || pr.id)?.toUpperCase()));
    const missingSeedPRs = INITIAL_PURCHASE_REQUISITIONS.filter(pr => !existingPRNos.has((pr.requisitionNo || pr.id)?.toUpperCase()));
    let reconciledPRs = [...parsedPRs, ...missingSeedPRs];
    // Ensure at least one demonstrative rejected PR is available for Purchase Staff
    if (!reconciledPRs.some(pr => (pr.status || '').toUpperCase() === 'REJECTED')) {
      reconciledPRs = reconciledPRs.map(pr => {
        if (pr.id === 'PR0005' || pr.requisitionNo === 'PR-2026-0005') {
          return {
            ...pr,
            status: 'REJECTED',
            rejectionReason: 'Unit rate exceeds approved budget cap by 15%; renegotiate quote with Apex Mechanical.',
            rejectedBy: 'Priya Nair (Manager)'
          };
        }
        return pr;
      });
    }

    // Reconcile vendors/partners: Strictly official Korva partners (24 partners: VEN001-VEN005 & SUB001-SUB019)
    const mockVendorCodes = new Set(['V1', 'V2', 'V3', 'V4', 'VND-LAKSHMI-01', 'VND-SHAKTI-02', 'VND-AMBA-03', 'VND-PREC-04']);
    const parsedVendors = (parsed.vendors || []).filter(v => {
      const code = (v.code || v.partner_code || v.partnerId || v.id || '').toUpperCase();
      return !mockVendorCodes.has(code);
    });
    const existingVendorCodes = new Set(parsedVendors.map(v => (v.code || v.partner_code || v.id)?.toUpperCase()));
    const missingSeedVendors = INITIAL_PARTNERS.filter(v => !existingVendorCodes.has((v.code || v.partner_code || v.id)?.toUpperCase()));
    const reconciledVendors = [...parsedVendors, ...missingSeedVendors].map(v => {
      const master = INITIAL_PARTNERS.find(p => (p.code || p.id)?.toUpperCase() === (v.code || v.id)?.toUpperCase());
      return master ? { ...v, ...master, partner_name: master.partner_name, name: master.name } : v;
    });

    // Reconcile Stock Adjustments (SA0001 - SA0009)
    const parsedSAs = parsed.stockAdjustments || [];
    const existingSAIds = new Set(parsedSAs.map(s => (s.adjustment_id || s.adjustmentNo || s.id)?.toUpperCase()));
    const missingSeedSAs = INITIAL_STOCK_ADJUSTMENTS.filter(s => !existingSAIds.has((s.adjustment_id || s.adjustmentNo || s.id)?.toUpperCase()));
    const reconciledSAs = [...parsedSAs, ...missingSeedSAs];

    // Reconcile OKST Accepted Releases (OKST0001 - OKST0006)
    const parsedOkst = parsed.okstReleases || [];
    const existingOkstIds = new Set(parsedOkst.map(o => (o.okst_release_id || o.releaseNo || o.id)?.toUpperCase()));
    const missingSeedOkst = INITIAL_ACCEPTED_MATERIALS.filter(o => !existingOkstIds.has((o.okst_release_id || o.releaseNo || o.id)?.toUpperCase()));
    const reconciledOkst = [...parsedOkst, ...missingSeedOkst];

    // Reconcile RJST Rejected Records (RJST0002, RJST0007, RJST0009)
    const parsedRjst = parsed.rjstRecords || [];
    const existingRjstIds = new Set(parsedRjst.map(r => (r.rjst_id || r.rjst_no || r.id)?.toUpperCase()));
    const missingSeedRjst = INITIAL_REJECTED_MATERIALS.filter(r => !existingRjstIds.has((r.rjst_id || r.rjst_no || r.id)?.toUpperCase()));
    const reconciledRjst = [...parsedRjst, ...missingSeedRjst];

    // Reconcile Stock Ledger (SL0001 - SL0019)
    const parsedLedger = parsed.stockLedger || [];
    const existingLedgerIds = new Set(parsedLedger.map(l => (l.stock_ledger_id || l.ledger_id || l.id)?.toUpperCase()));
    const missingSeedLedger = INITIAL_STOCK_LEDGER.filter(l => !existingLedgerIds.has((l.stock_ledger_id || l.ledger_id || l.id)?.toUpperCase()));
    const reconciledLedger = [...parsedLedger, ...missingSeedLedger];

    // Reconcile QC Inspections (QCI0001 - QCI0010)
    const parsedQC = parsed.qcInspections || [];
    const existingQCIds = new Set(parsedQC.map(q => (q.inspection_id || q.id)?.toUpperCase()));
    const missingSeedQC = INITIAL_QC_INSPECTIONS.filter(q => !existingQCIds.has((q.inspection_id || q.id)?.toUpperCase()));
    const reconciledQC = [...parsedQC, ...missingSeedQC];

    // Reconcile Job Work Returns
    const parsedJwReturns = parsed.jobWorkReturns || [];
    const existingJwReturnIds = new Set(parsedJwReturns.map(r => (r.returnNumber || r.id)?.toUpperCase()));
    const missingSeedJwReturns = (INITIAL_JW_RETURNS || []).filter(r => !existingJwReturnIds.has((r.returnNumber || r.id)?.toUpperCase()));
    let reconciledJwReturns = [...parsedJwReturns, ...missingSeedJwReturns];
    if (!reconciledJwReturns.some(r => (r.status || '').toUpperCase() === 'QC_PENDING' || (r.status || '').toUpperCase() === 'AWAITING_IQC')) {
      reconciledJwReturns = [...DEFAULT_PENDING_JW_RETURNS, ...reconciledJwReturns];
    }

    // Reconcile Component Piece Serial Identities
    const parsedComps = parsed.componentIdentities || [];
    const existingCompIds = new Set(parsedComps.map(c => (c.componentId || c.id)?.toUpperCase()));
    const missingSeedComps = INITIAL_COMPONENT_IDENTITIES.filter(c => !existingCompIds.has((c.componentId || c.id)?.toUpperCase()));
    const reconciledComps = [...parsedComps, ...missingSeedComps];

    // Reconcile Job Work POs, Dispatches, Slips, MOs, and Genealogies
    const parsedJwOrders = (parsed.jwManufacturingOrders && parsed.jwManufacturingOrders.length > 0) ? parsed.jwManufacturingOrders : INITIAL_JOB_WORK_MO;
    const parsedJwSlips = (parsed.jwMaterialSlips && parsed.jwMaterialSlips.length > 0) ? parsed.jwMaterialSlips : INITIAL_JW_MATERIAL_SLIPS;
    const parsedJwPOs = (parsed.jobWorkPOs && parsed.jobWorkPOs.length > 0) ? parsed.jobWorkPOs : INITIAL_JW_POS;
    const parsedJwDispatches = (parsed.jobWorkDispatches && parsed.jobWorkDispatches.length > 0) ? parsed.jobWorkDispatches : INITIAL_JW_DISPATCHES;
    const parsedGenealogies = (parsed.genealogies && parsed.genealogies.length > 0) ? parsed.genealogies : INITIAL_GENEALOGIES;

    // Multi-Input Transformation records (Prompt 15)
    const parsedJwtOrders = (parsed.jwt_orders && parsed.jwt_orders.length > 0) ? parsed.jwt_orders : INITIAL_JWT_ORDERS;
    const parsedJwtInputLines = (parsed.jwt_input_lines && parsed.jwt_input_lines.length > 0) ? parsed.jwt_input_lines : INITIAL_JWT_INPUT_LINES;
    const parsedJwtOutputLines = (parsed.jwt_output_lines && parsed.jwt_output_lines.length > 0) ? parsed.jwt_output_lines : INITIAL_JWT_OUTPUT_LINES;
    const parsedGenealogyLinks = (parsed.genealogy_links && parsed.genealogy_links.length > 0) ? parsed.genealogy_links : INITIAL_GENEALOGY_LINKS;

    // Reconcile Manufacturing Orders & Material Requisition Slips
    const parsedMOs = (parsed.manufacturingOrders && parsed.manufacturingOrders.length > 0) ? parsed.manufacturingOrders : INITIAL_MANUFACTURING_ORDERS;
    const parsedMRs = (parsed.materialRequisitions && parsed.materialRequisitions.length > 0) ? parsed.materialRequisitions : INITIAL_MATERIAL_REQUISITIONS;

    // Reconcile Pump Assemblies (Sheet 1)
    const parsedPumpAssemblies = (parsed.pumpAssemblies && parsed.pumpAssemblies.length > 0)
      ? parsed.pumpAssemblies
      : ((parsed.assemblies && parsed.assemblies.length > 0) ? parsed.assemblies : INITIAL_PUMP_ASSEMBLIES);
    const existingAsmIds = new Set(parsedPumpAssemblies.map(a => (a.pump_assembly_id || a.assembly_order_no || a.id)?.toUpperCase()));
    const missingSeedAssemblies = INITIAL_PUMP_ASSEMBLIES.filter(a => !existingAsmIds.has((a.pump_assembly_id || a.assembly_order_no || a.id)?.toUpperCase()));
    const reconciledPumpAssemblies = [...parsedPumpAssemblies, ...missingSeedAssemblies];

    // Reconcile Pump Tests (Sheet 2)
    const parsedPumpTests = (parsed.pumpTests && parsed.pumpTests.length > 0) ? parsed.pumpTests : INITIAL_PUMP_TESTS;
    const existingTestIds = new Set(parsedPumpTests.map(t => (t.pump_test_id || t.test_no || t.id)?.toUpperCase()));
    const missingSeedTests = INITIAL_PUMP_TESTS.filter(t => !existingTestIds.has((t.pump_test_id || t.test_no || t.id)?.toUpperCase()));
    const reconciledPumpTests = [...parsedPumpTests, ...missingSeedTests];

    // Reconcile Fastener Counts (Sheet 3)
    const parsedFastenerCounts = (parsed.fastenerCounts && parsed.fastenerCounts.length > 0) ? parsed.fastenerCounts : INITIAL_FASTENER_COUNTS;
    const existingFastenerIds = new Set(parsedFastenerCounts.map(f => (f.fastener_count_id || f.id)?.toUpperCase()));
    const missingSeedFasteners = INITIAL_FASTENER_COUNTS.filter(f => !existingFastenerIds.has((f.fastener_count_id || f.id)?.toUpperCase()));
    const reconciledFastenerCounts = [...parsedFastenerCounts, ...missingSeedFasteners];

    // Reconcile Customers (Prompt Sheet: customer)
    const parsedCustomers = (parsed.customers && parsed.customers.length > 0) ? parsed.customers : INITIAL_CUSTOMERS;
    const existingCustCodes = new Set(parsedCustomers.map(c => (c.customer_code || c.id)?.toUpperCase()));
    const missingSeedCustomers = INITIAL_CUSTOMERS.filter(c => !existingCustCodes.has((c.customer_code || c.id)?.toUpperCase()));
    const reconciledCustomers = [...parsedCustomers, ...missingSeedCustomers];

    // Reconcile Sales Orders (Prompt Sheet: sales order)
    const parsedSalesOrders = (parsed.salesOrders && parsed.salesOrders.length > 0) ? parsed.salesOrders : INITIAL_SALES_ORDERS;
    const existingSoNos = new Set(parsedSalesOrders.map(s => (s.so_no || s.soNumber || s.id)?.toUpperCase()));
    const missingSeedSos = INITIAL_SALES_ORDERS.filter(s => !existingSoNos.has((s.so_no || s.soNumber || s.id)?.toUpperCase()));
    const seedSoMetaMap = new Map(INITIAL_SALES_ORDERS.map(s => [(s.so_no || s.soNumber || s.id)?.toUpperCase(), s]));
    const reconciledSalesOrders = [...parsedSalesOrders, ...missingSeedSos].map((so) => {
      const seedMatch = seedSoMetaMap.get((so.so_no || so.soNumber || so.id)?.toUpperCase());
      if (!seedMatch || so.forecastStatus) return so;
      return {
        ...so,
        oa_no: so.oa_no || seedMatch.oa_no,
        oaNumber: so.oaNumber || seedMatch.oaNumber,
        oa_status: so.oa_status || seedMatch.oa_status,
        forecastHorizonMonths: so.forecastHorizonMonths || seedMatch.forecastHorizonMonths,
        forecastStatus: seedMatch.forecastStatus,
        forecastStatusLabel: seedMatch.forecastStatusLabel,
        forecastSubmittedBy: so.forecastSubmittedBy || seedMatch.forecastSubmittedBy,
        forecastSubmittedAt: so.forecastSubmittedAt || seedMatch.forecastSubmittedAt,
        forecastApprovedBy: so.forecastApprovedBy || seedMatch.forecastApprovedBy,
        forecastApprovedAt: so.forecastApprovedAt || seedMatch.forecastApprovedAt
      };
    });

    // Reconcile Customer Dispatches (Prompt Sheet: dispatch)
    const parsedDispatches = (parsed.salesDispatches && parsed.salesDispatches.length > 0) ? parsed.salesDispatches : INITIAL_DISPATCHES;
    const existingDcNos = new Set(parsedDispatches.map(d => (d.dispatch_no || d.dcNumber || d.id)?.toUpperCase()));
    const missingSeedDcs = INITIAL_DISPATCHES.filter(d => !existingDcNos.has((d.dispatch_no || d.dcNumber || d.id)?.toUpperCase()));
    const reconciledDispatches = [...parsedDispatches, ...missingSeedDcs];

    // Reconcile Invoices
    const parsedInvoices = (parsed.salesInvoices && parsed.salesInvoices.length > 0) ? parsed.salesInvoices : INITIAL_INVOICES;
    const existingInvNos = new Set(parsedInvoices.map(i => (i.invoice_no || i.id)?.toUpperCase()));
    const missingSeedInvs = INITIAL_INVOICES.filter(i => !existingInvNos.has((i.invoice_no || i.id)?.toUpperCase()));
    const reconciledInvoices = [...parsedInvoices, ...missingSeedInvs];

    // Reconcile Warranty Claims
    const parsedWarranty = (parsed.warrantyClaims && parsed.warrantyClaims.length > 0) ? parsed.warrantyClaims : INITIAL_WARRANTY_CLAIMS;
    const existingClaimNos = new Set(parsedWarranty.map(w => (w.claim_no || w.id)?.toUpperCase()));
    const missingSeedClaims = INITIAL_WARRANTY_CLAIMS.filter(w => !existingClaimNos.has((w.claim_no || w.id)?.toUpperCase()));
    const reconciledWarranty = [...parsedWarranty, ...missingSeedClaims];

    return seedInitialMrpSnapshotIfEmpty({
      ...initialErpState,
      ...INITIAL_ENTERPRISE_SEED,
      ...parsed,
      employees: reconciledEmployees.filter((e) => e.role !== 'ENGINEERING_MANAGER' && e.role !== 'MANAGEMENT_VIEWER' && e.role !== 'SALES_MANAGER'),
      activeRole: (parsed.activeRole === 'ENGINEERING_MANAGER' || parsed.activeRole === 'MANAGEMENT_VIEWER' || parsed.activeRole === 'SALES_MANAGER') ? 'CEO' : parsed.activeRole,
      currentEmployee: (parsed.currentEmployee?.role === 'ENGINEERING_MANAGER' || parsed.currentEmployee?.role === 'MANAGEMENT_VIEWER' || parsed.currentEmployee?.role === 'SALES_MANAGER')
        ? { ...parsed.currentEmployee, role: 'CEO' }
        : parsed.currentEmployee,
      deletedEmployees: Array.isArray(parsed.deletedEmployees) ? parsed.deletedEmployees : [],
      items: reconciledItems,
      boms: reconciledBoms,
      deletedItems: Array.isArray(parsed.deletedItems) ? parsed.deletedItems : DEFAULT_DELETED_ITEMS,
      deletedBoms: Array.isArray(parsed.deletedBoms) ? parsed.deletedBoms : DEFAULT_DELETED_BOMS,
      deletedManufacturingOrders: Array.isArray(parsed.deletedManufacturingOrders) ? parsed.deletedManufacturingOrders : [],
      wipOperations: Array.isArray(parsed.wipOperations) ? parsed.wipOperations : (initialErpState.wipOperations || []),
      testRecords: Array.isArray(parsed.testRecords) ? parsed.testRecords : (initialErpState.testRecords || []),
      vendors: reconciledVendors,
      purchaseRequisitions: reconciledPRs,
      deletedPurchaseRequisitions: (parsed.deletedPurchaseRequisitions && parsed.deletedPurchaseRequisitions.length > 0) ? parsed.deletedPurchaseRequisitions : DEFAULT_DELETED_PRS,
      purchaseOrders: reconciledPOs,
      deletedPurchaseOrders: (parsed.deletedPurchaseOrders && parsed.deletedPurchaseOrders.length > 0) ? parsed.deletedPurchaseOrders : DEFAULT_DELETED_POS,
      grns: reconciledGRNs,
      deletedGrns: (parsed.deletedGrns && parsed.deletedGrns.length > 0) ? parsed.deletedGrns : DEFAULT_DELETED_GRNS,
      componentIdentities: reconciledComps,
      racks: reconciledRacks,
      stockAdjustments: reconciledSAs,
      okstReleases: reconciledOkst,
      rjstRecords: reconciledRjst,
      stockLedger: reconciledLedger,
      qcInspections: reconciledQC,
      manufacturingOrders: parsedMOs,
      materialRequisitions: parsedMRs,
      jwManufacturingOrders: parsedJwOrders,
      jwMaterialSlips: parsedJwSlips,
      jobWorkPOs: parsedJwPOs,
      jobWorkDispatches: parsedJwDispatches,
      jobWorkReturns: reconciledJwReturns,
      genealogies: parsedGenealogies,
      jwt_orders: parsedJwtOrders,
      jwt_input_lines: parsedJwtInputLines,
      jwt_output_lines: parsedJwtOutputLines,
      genealogy_links: parsedGenealogyLinks,
      pumpAssemblies: reconciledPumpAssemblies,
      assemblies: reconciledPumpAssemblies,
      pumpTests: reconciledPumpTests,
      fastenerCounts: reconciledFastenerCounts,
      customers: reconciledCustomers,
      deletedCustomers: parsed.deletedCustomers || [],
      salesOrders: reconciledSalesOrders,
      deletedSalesOrders: parsed.deletedSalesOrders || [],
      salesDispatches: reconciledDispatches,
      deletedDispatches: parsed.deletedDispatches || [],
      salesInvoices: reconciledInvoices,
      warrantyClaims: reconciledWarranty,
      mrpConfig: {
        ...INITIAL_MRP_CONFIG,
        ...(parsed.mrpConfig || {}),
        rolePermissions: {
          ...INITIAL_MRP_CONFIG.rolePermissions,
          ...(parsed.mrpConfig?.rolePermissions || {})
        }
      },
      salesForecasts: (parsed.salesForecasts && parsed.salesForecasts.length > 0) ? parsed.salesForecasts : INITIAL_SALES_FORECASTS,
      oaForecasts: (() => {
        const existing = parsed.oaForecasts || [];
        if (existing.length === 0) return INITIAL_OA_FORECASTS;
        const hasExpandedSeed = existing.some((x) => x.id === 'OAFC-SEED-011');
        if (hasExpandedSeed) return existing;
        const existingIds = new Set(existing.map((x) => x.id));
        return [...existing, ...INITIAL_OA_FORECASTS.filter((x) => !existingIds.has(x.id))];
      })(),
      mrpDemandOrders: (parsed.mrpDemandOrders && parsed.mrpDemandOrders.length > 0) ? parsed.mrpDemandOrders : INITIAL_MRP_DEMAND_ORDERS,
      mrpManualPlanned: (parsed.mrpManualPlanned && parsed.mrpManualPlanned.length > 0) ? parsed.mrpManualPlanned : INITIAL_MRP_MANUAL_PLANNED,
      mrpRuns: parsed.mrpRuns || [],
      mrpRunDetails: parsed.mrpRunDetails || [],
      mrpDemands: parsed.mrpDemands || [],
      mrpSupplies: parsed.mrpSupplies || [],
      mrpNetRequirements: parsed.mrpNetRequirements || [],
      mrpDateSchedule: parsed.mrpDateSchedule || [],
  mrpItemSummaries: parsed.mrpItemSummaries || [],
      mrpProposals: parsed.mrpProposals || [],
      mrpPegging: parsed.mrpPegging || [],
      mrpExceptions: parsed.mrpExceptions || [],
      mrpActionMessages: parsed.mrpActionMessages || [],
      mrpBatchAllocations: parsed.mrpBatchAllocations || [],
      mrpJobWorkSupplies: parsed.mrpJobWorkSupplies || [],
      mrpApprovals: parsed.mrpApprovals || [],
      mrpRunHistory: parsed.mrpRunHistory || [],
      mrpLastFingerprints: parsed.mrpLastFingerprints || {},
      batchBuckets: parsed.batchBuckets || [],
      bucketLedger: parsed.bucketLedger || [],
      serialGenealogies: parsed.serialGenealogies || [],
      leakTestRecords: parsed.leakTestRecords || [],
      mrpRunLock: false,
      settings: { ...initialErpState.settings, ...(parsed.settings || {}) }
    });
  } catch (err) {
    console.error('Error loading LocalStorage data for Flowtech ERP:', err);
    return { ...initialErpState, ...INITIAL_ENTERPRISE_SEED, racks: DEFAULT_RACKS };
  }
};

const saveStateToStorage = (state) => {
  if (typeof window === 'undefined') return;
  try {
    const dataToSave = {
      employees: state.employees,
      deletedEmployees: state.deletedEmployees || [],
      items: state.items,
      deletedItems: state.deletedItems || [],
      boms: state.boms,
      deletedBoms: state.deletedBoms || [],
      vendors: state.vendors,
      vendorItemMappings: state.vendorItemMappings,
      supplierQuotations: state.supplierQuotations,
      purchaseRequisitions: state.purchaseRequisitions,
      deletedPurchaseRequisitions: state.deletedPurchaseRequisitions || [],
      purchaseOrders: state.purchaseOrders,
      deletedPurchaseOrders: state.deletedPurchaseOrders || [],
      grns: state.grns,
      deletedGrns: state.deletedGrns || [],
      receiptBatches: state.receiptBatches,
      componentIdentities: state.componentIdentities,
      racks: state.racks,
      stockAdjustments: state.stockAdjustments,
      okstReleases: state.okstReleases,
      rjstRecords: state.rjstRecords,
      stockLedger: state.stockLedger,
      qcInspections: state.qcInspections,
      vendorReturns: state.vendorReturns,
      scrapRecords: state.scrapRecords,
      productionPlans: state.productionPlans,
      manufacturingOrders: state.manufacturingOrders,
      deletedManufacturingOrders: state.deletedManufacturingOrders || [],
      wipOperations: state.wipOperations || [],
      testRecords: state.testRecords || [],
      materialIssueOrders: state.materialIssueOrders,
      materialRequisitions: state.materialRequisitions,
      componentLoadings: state.componentLoadings,
      jwManufacturingOrders: state.jwManufacturingOrders,
      jwMaterialSlips: state.jwMaterialSlips,
      jobWorkPOs: state.jobWorkPOs,
      jobWorkDispatches: state.jobWorkDispatches,
      jobWorkReturns: state.jobWorkReturns,
      genealogies: state.genealogies,
      jwt_orders: state.jwt_orders,
      jwt_input_lines: state.jwt_input_lines,
      jwt_output_lines: state.jwt_output_lines,
      genealogy_links: state.genealogy_links,
      assemblies: state.assemblies,
      pumpAssemblies: state.pumpAssemblies || state.assemblies,
      finishedGoods: state.finishedGoods,
      pumpTests: state.pumpTests,
      fastenerCounts: state.fastenerCounts,
      customers: state.customers,
      deletedCustomers: state.deletedCustomers || [],
      salesOrders: state.salesOrders,
      deletedSalesOrders: state.deletedSalesOrders || [],
      salesDispatches: state.salesDispatches,
      deletedDispatches: state.deletedDispatches || [],
      salesInvoices: state.salesInvoices,
      warrantyClaims: state.warrantyClaims,
      transactions: state.transactions,
      notifications: state.notifications,
      auditLogs: state.auditLogs,
      mrpConfig: state.mrpConfig,
      salesForecasts: state.salesForecasts,
      oaForecasts: state.oaForecasts || [],
      mrpDemandOrders: state.mrpDemandOrders,
      mrpRuns: state.mrpRuns,
      mrpRunDetails: state.mrpRunDetails,
      mrpDemands: state.mrpDemands,
      mrpSupplies: state.mrpSupplies,
      mrpNetRequirements: state.mrpNetRequirements,
      mrpDateSchedule: state.mrpDateSchedule || [],
  mrpItemSummaries: state.mrpItemSummaries || [],
      mrpProposals: state.mrpProposals,
      mrpManualPlanned: state.mrpManualPlanned,
      mrpPegging: state.mrpPegging,
      mrpExceptions: state.mrpExceptions,
      mrpActionMessages: state.mrpActionMessages,
      mrpBatchAllocations: state.mrpBatchAllocations,
      mrpJobWorkSupplies: state.mrpJobWorkSupplies,
      mrpApprovals: state.mrpApprovals,
      mrpRunHistory: state.mrpRunHistory,
      mrpLastFingerprints: state.mrpLastFingerprints,
      batchBuckets: state.batchBuckets || [],
      bucketLedger: state.bucketLedger || [],
      serialGenealogies: state.serialGenealogies || [],
      leakTestRecords: state.leakTestRecords || [],
      currentEmployee: state.currentEmployee,
      activeRole: state.activeRole,
      settings: state.settings
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
  } catch (err) {
    console.error('Failed to persist state to LocalStorage:', err);
  }
};

// =========================================================================
// CROSS-MODULE UPDATE PROPAGATION HELPERS (Master -> Operational Slices)
// =========================================================================
const OPEN_DOC_STATUSES = new Set(['DRAFT', 'PENDING', 'PENDING_APPROVAL', 'APPROVED', 'REJECTED', 'OPEN', 'PREPARED', 'CONFIRMED', 'AWAITING_STORE_APPROVAL', 'PENDING_STORE_APPROVAL', 'QC_PENDING', 'SENT_TO_SUPPLIER']);

const propagateItemToDownstream = (state, updatedItem, prevItem = null) => {
  const codeUpper = String(updatedItem?.code || updatedItem?.item_code || '').trim().toUpperCase();
  const idUpper = String(updatedItem?.id || '').trim().toUpperCase();
  const prevCodeUpper = String(prevItem?.code || prevItem?.item_code || '').trim().toUpperCase();
  const matchesItem = (c, i) => {
    const cu = String(c || '').trim().toUpperCase();
    const iu = String(i || '').trim().toUpperCase();
    return (codeUpper && cu === codeUpper) || (prevCodeUpper && cu === prevCodeUpper) || (idUpper && iu === idUpper);
  };
  const nextCode = updatedItem.code || updatedItem.item_code || prevItem?.code;
  const nextName = updatedItem.name || updatedItem.item_name || prevItem?.name;
  const nextUom = updatedItem.uom || updatedItem.stock_uom || prevItem?.uom || 'Nos';
  const nextCost = updatedItem.standardCost !== undefined ? Number(updatedItem.standardCost) : (updatedItem.purchase_price !== undefined ? Number(updatedItem.purchase_price) : null);
  const nextLoc = updatedItem.issueStorageLocation || updatedItem.rackLocation || updatedItem.assignedRack;
  const nextModel = updatedItem.productModel || updatedItem.product_model;

  const boms = (state.boms || []).map((b) => {
    const isParent = matchesItem(b.parentItemCode || b.itemCode, b.itemId);
    let compChanged = false;
    const nextComponents = (b.components || []).map((c) => {
      if (!matchesItem(c.itemCode || c.code || c.component_item_code, c.itemId || c.component_item_id)) return c;
      compChanged = true;
      return {
        ...c,
        itemCode: nextCode || c.itemCode,
        itemName: nextName || c.itemName,
        uom: nextUom || c.uom,
        issueLocation: nextLoc || c.issueLocation
      };
    });
    if (!isParent && !compChanged) return b;
    return {
      ...b,
      ...(isParent ? {
        parentItemCode: nextCode || b.parentItemCode,
        itemCode: nextCode || b.itemCode,
        itemName: nextName || b.itemName,
        uom: nextUom || b.uom,
        ...(nextModel ? { productModel: nextModel } : {})
      } : {}),
      components: nextComponents
    };
  });

  const vendorItemMappings = (state.vendorItemMappings || []).map((m) =>
    matchesItem(m.itemCode, m.itemId) ? { ...m, itemCode: nextCode, itemName: nextName, uom: nextUom } : m
  );

  const purchaseRequisitions = (state.purchaseRequisitions || []).map((pr) => {
    const isHeaderParent = matchesItem(pr.parentItemCode, pr.parentItemId);
    const isEditablePr = OPEN_DOC_STATUSES.has(String(pr.status || '').toUpperCase()) && String(pr.status || '').toUpperCase() !== 'APPROVED';
    let linesTouched = false;
    const nextLines = (pr.lines || []).map((l) => {
      if (!matchesItem(l.itemCode || l.code, l.itemId)) return l;
      linesTouched = true;
      const unitEst = (isEditablePr && nextCost !== null && Number.isFinite(nextCost) && nextCost > 0) ? nextCost : Number(l.unitCostEstimate || 0);
      const qty = Number(l.requestedQty || l.qty || 1);
      return {
        ...l,
        itemCode: nextCode,
        itemName: nextName,
        uom: nextUom,
        unitCostEstimate: unitEst,
        estimatedLineValue: qty * unitEst
      };
    });
    if (!isHeaderParent && !linesTouched) return pr;
    return {
      ...pr,
      ...(isHeaderParent ? { parentItemCode: nextCode, parentItemName: nextName } : {}),
      lines: nextLines,
      ...(linesTouched && isEditablePr ? {
        totalEstimatedValue: nextLines.reduce((sum, l) => sum + Number(l.estimatedLineValue || 0), 0)
      } : {})
    };
  });

  const purchaseOrders = (state.purchaseOrders || []).map((po) => {
    const isHeaderMatch = matchesItem(po.itemCode || po.primaryCode, po.itemId);
    let linesTouched = false;
    const syncLines = (arr) => (arr || []).map((l) => {
      if (!matchesItem(l.itemCode || l.code, l.itemId)) return l;
      linesTouched = true;
      return { ...l, itemCode: nextCode, itemName: nextName, uom: nextUom };
    });
    const nextLines = syncLines(po.lines);
    const nextItems = syncLines(po.items);
    if (!isHeaderMatch && !linesTouched) return po;
    return {
      ...po,
      ...(isHeaderMatch ? { itemCode: nextCode, itemName: nextName, primaryCode: nextCode, primaryItem: nextName, uom: nextUom } : {}),
      ...(po.lines ? { lines: nextLines } : {}),
      ...(po.items ? { items: nextItems } : {})
    };
  });

  const grns = (state.grns || []).map((g) => {
    if (!matchesItem(g.itemCode, g.itemId)) return g;
    return {
      ...g,
      itemCode: nextCode,
      itemName: nextName,
      uom: nextUom,
      ...(updatedItem.qcRequired !== undefined ? { qcRequired: updatedItem.qcRequired } : {}),
      ...(updatedItem.isTraceable !== undefined ? { isTraceable: Boolean(updatedItem.isTraceable) } : {})
    };
  });

  const componentIdentities = (state.componentIdentities || []).map((c) =>
    matchesItem(c.itemCode, c.itemId) ? { ...c, itemCode: nextCode, itemName: nextName, uom: nextUom } : c
  );

  const okstReleases = (state.okstReleases || []).map((o) =>
    matchesItem(o.itemCode || o.item_code, o.itemId || o.item_id)
      ? { ...o, itemCode: nextCode, item_code: nextCode, itemName: nextName, item_name: nextName, uom: nextUom }
      : o
  );

  const rjstRecords = (state.rjstRecords || []).map((r) =>
    matchesItem(r.itemCode || r.item_code, r.itemId || r.item_id)
      ? { ...r, itemCode: nextCode, item_code: nextCode, itemName: nextName, item_name: nextName, uom: nextUom }
      : r
  );

  const stockAdjustments = (state.stockAdjustments || []).map((sa) =>
    matchesItem(sa.itemCode || sa.item_code, sa.itemId)
      ? { ...sa, itemCode: nextCode, item_code: nextCode, itemName: nextName, item_name: nextName }
      : sa
  );

  const batchBuckets = (state.batchBuckets || []).map((bb) =>
    matchesItem(bb.itemCode, bb.itemId) ? { ...bb, itemCode: nextCode, itemName: nextName, uom: nextUom } : bb
  );

  // Respect BR-007: only update descriptive names/drafts; never mutate frozen released MO bomSnapshots
  const manufacturingOrders = (state.manufacturingOrders || []).map((mo) => {
    const isParent = matchesItem(mo.productCode, null);
    const nextMoItems = (mo.items || []).map((it) =>
      matchesItem(it.itemCode, it.itemId) ? { ...it, itemCode: nextCode, itemName: nextName, uom: nextUom } : it
    );
    const itemsChanged = (mo.items || []).some((it) => matchesItem(it.itemCode, it.itemId));
    if (!isParent && !itemsChanged) return mo;
    const isUnreleased = ['DRAFT', 'PENDING_APPROVAL'].includes(String(mo.status || '').toUpperCase());
    return {
      ...mo,
      ...(isParent && isUnreleased && nextName ? { productModel: nextName } : {}),
      ...(mo.items ? { items: nextMoItems } : {})
    };
  });

  const materialRequisitions = (state.materialRequisitions || []).map((s) =>
    matchesItem(s.itemCode, s.itemId)
      ? { ...s, itemCode: nextCode, itemName: nextName, uom: nextUom }
      : (matchesItem(s.productCode, null) ? { ...s, productModel: nextName || s.productModel } : s)
  );

  const jwManufacturingOrders = (state.jwManufacturingOrders || []).map((m) => {
    const isOut = matchesItem(m.outputItemCode, null);
    const nextInputs = (m.inputComponents || []).map((ic) =>
      matchesItem(ic.itemCode, null) ? { ...ic, itemCode: nextCode, itemName: nextName } : ic
    );
    return {
      ...m,
      ...(isOut ? { outputItemCode: nextCode, outputItemName: nextName } : {}),
      ...(m.inputComponents ? { inputComponents: nextInputs } : {})
    };
  });

  const jwMaterialSlips = (state.jwMaterialSlips || []).map((s) => ({
    ...s,
    pickedItems: (s.pickedItems || []).map((p) =>
      matchesItem(p.itemCode, p.itemId) ? { ...p, itemCode: nextCode, itemName: nextName, uom: nextUom } : p
    )
  }));

  const jobWorkPOs = (state.jobWorkPOs || []).map((p) =>
    matchesItem(p.itemCode, p.itemId) ? { ...p, itemCode: nextCode, itemName: nextName, uom: nextUom } : p
  );

  const jobWorkReturns = (state.jobWorkReturns || []).map((r) =>
    matchesItem(r.outputItemCode, null) ? { ...r, outputItemCode: nextCode, outputItemName: nextName, uom: nextUom } : r
  );

  const syncAssemblies = (arr) => (arr || []).map((a) => {
    const isFinished = matchesItem(a.finished_item_code, a.finished_item_id);
    const isComp = matchesItem(a.component_item_code, null);
    if (!isFinished && !isComp) return a;
    return {
      ...a,
      ...(isFinished ? { finished_item_code: nextCode, uom: nextUom } : {}),
      ...(isComp ? { component_item_code: nextCode, component_item_name: nextName } : {})
    };
  });

  const salesOrders = (state.salesOrders || []).map((so) => {
    const isHdr = matchesItem(so.item_code || so.productCode, null);
    const hasLine = (so.items || []).some((it) => matchesItem(it.item_code, it.item_id));
    if ((!isHdr && !hasLine) || ['Completed', 'Cancelled'].includes(so.status)) return so;
    return {
      ...so,
      ...(isHdr ? { item_code: nextCode, productCode: nextCode, productModel: nextName || nextModel || so.productModel } : {}),
      ...(so.items ? {
        items: so.items.map((it) =>
          matchesItem(it.item_code, it.item_id)
            ? { ...it, item_code: nextCode, item_description: nextName || it.item_description }
            : it
        )
      } : {})
    };
  });

  const oaForecasts = (state.oaForecasts || []).map((fc) =>
    matchesItem(fc.itemCode, null)
      ? { ...fc, itemCode: nextCode, itemName: nextName || fc.itemName }
      : fc
  );

  const salesForecasts = (state.salesForecasts || []).map((fc) =>
    matchesItem(fc.itemCode, null)
      ? { ...fc, itemCode: nextCode, itemName: nextName || fc.itemName }
      : fc
  );

  return {
    boms,
    vendorItemMappings,
    purchaseRequisitions,
    purchaseOrders,
    grns,
    componentIdentities,
    okstReleases,
    rjstRecords,
    stockAdjustments,
    batchBuckets,
    manufacturingOrders,
    materialRequisitions,
    jwManufacturingOrders,
    jwMaterialSlips,
    jobWorkPOs,
    jobWorkReturns,
    pumpAssemblies: syncAssemblies(state.pumpAssemblies),
    assemblies: syncAssemblies(state.assemblies),
    salesOrders,
    oaForecasts,
    salesForecasts
  };
};

const propagateBomToDownstream = (state, updatedBom) => {
  const bomNum = String(updatedBom?.bomNumber || '').toUpperCase();
  const bomId = String(updatedBom?.id || '').toUpperCase();
  const matchesBom = (refId, refNo) => {
    const rId = String(refId || '').toUpperCase();
    const rNo = String(refNo || '').toUpperCase();
    return (bomNum && (rId === bomNum || rNo === bomNum)) || (bomId && (rId === bomId || rNo === bomId));
  };

  // Sync draft / pending-approval PRs tied to this BOM
  const purchaseRequisitions = (state.purchaseRequisitions || []).map((pr) => {
    const prStatus = String(pr.status || '').toUpperCase();
    if (!matchesBom(pr.bomId, pr.bomNumber) || !['DRAFT', 'PENDING_APPROVAL'].includes(prStatus)) {
      return pr;
    }
    const batchQty = Number(pr.lines?.[0]?.productionQty || updatedBom.baseQuantity || 1);
    const itemsList = state.items || [];
    const nextLines = (updatedBom.components || []).map((c, idx) => {
      const liveItem = itemsList.find((it) => String(it.code || it.item_code || '').toUpperCase() === String(c.itemCode || '').toUpperCase());
      const unitEst = Number(liveItem?.standardCost || c.unitCost || 500);
      const qtyPer = Number(c.quantity || 1);
      const reqQty = qtyPer * batchQty;
      return {
        lineId: `${pr.id || pr.requisitionNo}-L${String(idx + 1).padStart(2, '0')}`,
        requisitionId: pr.id,
        bomId: updatedBom.bomNumber,
        bomLineId: c.itemId || `BOM-LINE-${idx + 1}`,
        parentItemId: updatedBom.parentItemCode || updatedBom.itemCode || '',
        itemId: liveItem?.id || c.itemId || c.itemCode,
        itemCode: c.itemCode,
        itemName: liveItem?.name || c.itemName || c.itemCode,
        productionQty: batchQty,
        qtyPerBom: qtyPer,
        requestedQty: reqQty,
        uom: c.uom || liveItem?.uom || 'Nos',
        requiredDate: pr.requiredDate,
        unitCostEstimate: unitEst,
        estimatedLineValue: reqQty * unitEst,
        lineStatus: prStatus === 'DRAFT' ? 'DRAFT' : 'PENDING_APPROVAL'
      };
    });
    return {
      ...pr,
      parentItemCode: updatedBom.parentItemCode || pr.parentItemCode,
      bomId: updatedBom.bomNumber,
      lines: nextLines,
      itemCount: nextLines.length,
      totalQuantity: nextLines.reduce((s, l) => s + Number(l.requestedQty || 0), 0),
      totalEstimatedValue: nextLines.reduce((s, l) => s + Number(l.estimatedLineValue || 0), 0)
    };
  });

  // BR-007: Sync only unreleased (DRAFT/PENDING_APPROVAL) MOs; never alter frozen released MO snapshots
  const manufacturingOrders = (state.manufacturingOrders || []).map((mo) => {
    const moStatus = String(mo.status || '').toUpperCase();
    if (!matchesBom(mo.bomId, mo.bomNumber) || !['DRAFT', 'PENDING_APPROVAL'].includes(moStatus)) {
      return mo;
    }
    return {
      ...mo,
      bomNumber: updatedBom.bomNumber,
      bomRevision: updatedBom.revision || mo.bomRevision,
      bomEffectiveFrom: updatedBom.effectiveFrom || mo.bomEffectiveFrom,
      bomEffectiveTo: updatedBom.effectiveTo || mo.bomEffectiveTo,
      bomSnapshot: JSON.parse(JSON.stringify(updatedBom.components || [])),
      items: (updatedBom.components || []).map((c) => {
        const qtyPer = Number(c.qtyPerUnit ?? c.quantity ?? 1);
        return {
          itemCode: c.itemCode,
          itemName: c.itemName || c.itemCode,
          qtyPerBom: qtyPer,
          requestedQty: qtyPer * (Number(mo.targetQuantity) || 1),
          uom: c.uom || 'NOS'
        };
      })
    };
  });

  return { purchaseRequisitions, manufacturingOrders };
};

const propagateVendorToDownstream = (state, updatedVendor, prevVendor = null) => {
  const vIdU = String(updatedVendor?.id || '').toUpperCase();
  const vCodeU = String(updatedVendor?.code || updatedVendor?.partner_code || '').toUpperCase();
  const oldNameU = String(prevVendor?.name || prevVendor?.partner_name || '').toUpperCase();
  const nextName = updatedVendor?.name || updatedVendor?.partner_name || prevVendor?.name || '';
  const nextCode = updatedVendor?.code || updatedVendor?.partner_code || prevVendor?.code || '';
  const matchesVendor = (id, code, name) => {
    const idU = String(id || '').toUpperCase();
    const cU = String(code || '').toUpperCase();
    const nU = String(name || '').toUpperCase();
    return (vIdU && idU === vIdU) || (vCodeU && (cU === vCodeU || idU === vCodeU)) || (oldNameU && nU === oldNameU);
  };

  const items = (state.items || []).map((it) => {
    const prefU = String(it.preferredSupplier || '').toUpperCase();
    if (!prefU || (prefU !== oldNameU && prefU !== vCodeU && prefU !== vIdU)) return it;
    return { ...it, preferredSupplier: nextName || it.preferredSupplier };
  });

  const vendorItemMappings = (state.vendorItemMappings || []).map((m) =>
    matchesVendor(m.vendorId, m.vendorCode, m.vendorName) ? { ...m, vendorCode: nextCode || m.vendorCode, vendorName: nextName } : m
  );

  const purchaseOrders = (state.purchaseOrders || []).map((po) =>
    matchesVendor(po.vendorId, po.vendorCode || po.supplierId, po.vendorName || po.supplierName)
      ? {
          ...po,
          vendorName: nextName,
          supplierName: nextName,
          ...(nextCode ? { vendorCode: nextCode } : {}),
          ...(updatedVendor?.paymentTerms ? { paymentTerms: updatedVendor.paymentTerms } : {})
        }
      : po
  );

  const grns = (state.grns || []).map((g) =>
    ['PENDING_STORE_APPROVAL', 'QC_PENDING'].includes(String(g.status || '').toUpperCase()) &&
    matchesVendor(g.vendorId, g.vendorCode, g.vendorName)
      ? { ...g, vendorName: nextName, ...(nextCode ? { vendorCode: nextCode } : {}) }
      : g
  );

  const jwManufacturingOrders = (state.jwManufacturingOrders || []).map((m) =>
    matchesVendor(m.vendorId, null, m.vendorName) ? { ...m, vendorName: nextName } : m
  );
  const jobWorkPOs = (state.jobWorkPOs || []).map((p) =>
    matchesVendor(p.vendorId, null, p.vendorName) ? { ...p, vendorName: nextName } : p
  );
  const jobWorkDispatches = (state.jobWorkDispatches || []).map((d) =>
    matchesVendor(d.vendorId, null, d.vendorName) ? { ...d, vendorName: nextName } : d
  );
  const jobWorkReturns = (state.jobWorkReturns || []).map((r) =>
    matchesVendor(r.vendorId, null, r.vendorName) ? { ...r, vendorName: nextName } : r
  );

  return { items, vendorItemMappings, purchaseOrders, grns, jwManufacturingOrders, jobWorkPOs, jobWorkDispatches, jobWorkReturns };
};

const propagateCustomerToDownstream = (state, updatedCustomer, prevCustomer = null) => {
  const cCodeU = String(updatedCustomer?.customer_code || prevCustomer?.customer_code || '').toUpperCase();
  const cIdU = String(updatedCustomer?.id || prevCustomer?.id || '').toUpperCase();
  const nextName = updatedCustomer?.customer_name || updatedCustomer?.name || prevCustomer?.customer_name || '';
  const matchesCust = (code, id) => {
    const cu = String(code || '').toUpperCase();
    const iu = String(id || '').toUpperCase();
    return (cCodeU && (cu === cCodeU || iu === cCodeU)) || (cIdU && (iu === cIdU || cu === cIdU));
  };

  const salesOrders = (state.salesOrders || []).map((so) =>
    matchesCust(so.customer_code, so.customer_id) && !['Completed', 'Cancelled'].includes(so.status)
      ? {
          ...so,
          customerName: nextName || so.customerName,
          customer_name: nextName || so.customer_name,
          ...(updatedCustomer?.billing_address ? { billing_address: updatedCustomer.billing_address } : {}),
          ...(updatedCustomer?.shipping_address ? { shipping_address: updatedCustomer.shipping_address } : {}),
          ...(updatedCustomer?.payment_terms ? { payment_terms: updatedCustomer.payment_terms } : {})
        }
      : so
  );

  const salesDispatches = (state.salesDispatches || []).map((dc) =>
    matchesCust(dc.customer_code, dc.customer_id) && dc.status === 'Prepared'
      ? {
          ...dc,
          customerName: nextName || dc.customerName,
          customer_name: nextName || dc.customer_name,
          ...(updatedCustomer?.shipping_address ? { ship_to_address: updatedCustomer.shipping_address } : {})
        }
      : dc
  );

  const salesInvoices = (state.salesInvoices || []).map((inv) =>
    matchesCust(inv.customer_code, inv.customer_id) && inv.payment_status === 'Open'
      ? { ...inv, customer_name: nextName || inv.customer_name }
      : inv
  );

  return { salesOrders, salesDispatches, salesInvoices };
};

export const useErpStore = create((set, get) => ({
  ...loadInitialState(),

  // Helper to persist on state update
  _updateAndSave: (updater) => {
    set((state) => {
      const nextState = typeof updater === 'function' ? updater(state) : { ...state, ...updater };
      saveStateToStorage(nextState);
      return nextState;
    });
  },

  // Reload pristine data from LocalStorage to ensure cross-tab & fresh Maker-Checker sync
  reloadFromStorage: () => {
    const refreshed = loadInitialState();
    set((state) => ({
      employees: refreshed.employees || state.employees,
      deletedEmployees: refreshed.deletedEmployees || state.deletedEmployees || [],
      items: refreshed.items || state.items,
      boms: refreshed.boms || state.boms,
      deletedItems: refreshed.deletedItems || state.deletedItems || [],
      deletedBoms: refreshed.deletedBoms || state.deletedBoms || [],
      vendors: refreshed.vendors || state.vendors || [],
      vendorItemMappings: refreshed.vendorItemMappings || state.vendorItemMappings || [],
      customers: refreshed.customers || state.customers || [],
      deletedCustomers: refreshed.deletedCustomers || state.deletedCustomers || [],
      purchaseRequisitions: refreshed.purchaseRequisitions || state.purchaseRequisitions || [],
      deletedPurchaseRequisitions: refreshed.deletedPurchaseRequisitions || state.deletedPurchaseRequisitions || [],
      purchaseOrders: refreshed.purchaseOrders || state.purchaseOrders,
      deletedPurchaseOrders: refreshed.deletedPurchaseOrders || state.deletedPurchaseOrders || [],
      grns: refreshed.grns || state.grns,
      deletedGrns: refreshed.deletedGrns || state.deletedGrns || [],
      componentIdentities: refreshed.componentIdentities || state.componentIdentities || [],
      racks: refreshed.racks || state.racks || [],
      okstReleases: refreshed.okstReleases || state.okstReleases || [],
      rjstRecords: refreshed.rjstRecords || state.rjstRecords || [],
      qcInspections: refreshed.qcInspections || state.qcInspections || [],
      stockAdjustments: refreshed.stockAdjustments || state.stockAdjustments || [],
      stockLedger: refreshed.stockLedger || state.stockLedger || [],
      jwManufacturingOrders: refreshed.jwManufacturingOrders || state.jwManufacturingOrders,
      jwMaterialSlips: refreshed.jwMaterialSlips || state.jwMaterialSlips,
      jobWorkPOs: refreshed.jobWorkPOs || state.jobWorkPOs,
      jobWorkDispatches: refreshed.jobWorkDispatches || state.jobWorkDispatches,
      jobWorkReturns: refreshed.jobWorkReturns || state.jobWorkReturns,
      genealogies: refreshed.genealogies || state.genealogies,
      jwt_orders: refreshed.jwt_orders || state.jwt_orders,
      jwt_input_lines: refreshed.jwt_input_lines || state.jwt_input_lines,
      jwt_output_lines: refreshed.jwt_output_lines || state.jwt_output_lines,
      genealogy_links: refreshed.genealogy_links || state.genealogy_links,
      manufacturingOrders: refreshed.manufacturingOrders || state.manufacturingOrders,
      deletedManufacturingOrders: refreshed.deletedManufacturingOrders || state.deletedManufacturingOrders || [],
      materialRequisitions: refreshed.materialRequisitions || state.materialRequisitions,
      wipOperations: refreshed.wipOperations || state.wipOperations || [],
      assemblies: refreshed.assemblies || state.assemblies || [],
      pumpAssemblies: refreshed.pumpAssemblies || state.pumpAssemblies || [],
      pumpTests: refreshed.pumpTests || state.pumpTests || [],
      fastenerCounts: refreshed.fastenerCounts || state.fastenerCounts || [],
      salesOrders: refreshed.salesOrders || state.salesOrders || [],
      deletedSalesOrders: refreshed.deletedSalesOrders || state.deletedSalesOrders || [],
      salesDispatches: refreshed.salesDispatches || state.salesDispatches || [],
      deletedDispatches: refreshed.deletedDispatches || state.deletedDispatches || [],
      salesInvoices: refreshed.salesInvoices || state.salesInvoices || [],
      warrantyClaims: refreshed.warrantyClaims || state.warrantyClaims || [],
      batchBuckets: refreshed.batchBuckets || state.batchBuckets || [],
      bucketLedger: refreshed.bucketLedger || state.bucketLedger || [],
      serialGenealogies: refreshed.serialGenealogies || state.serialGenealogies || [],
      mrpConfig: refreshed.mrpConfig || state.mrpConfig,
      salesForecasts: refreshed.salesForecasts || state.salesForecasts,
      oaForecasts: refreshed.oaForecasts || state.oaForecasts || [],
      mrpDemandOrders: refreshed.mrpDemandOrders || state.mrpDemandOrders,
      mrpRuns: refreshed.mrpRuns || state.mrpRuns,
      mrpProposals: refreshed.mrpProposals || state.mrpProposals,
      mrpManualPlanned: refreshed.mrpManualPlanned || state.mrpManualPlanned,
      mrpExceptions: refreshed.mrpExceptions || state.mrpExceptions,
      notifications: refreshed.notifications || state.notifications,
      auditLogs: refreshed.auditLogs || state.auditLogs
    }));
    return true;
  },

  // ---------------------------------------------
  // AUTHENTICATION & EMPLOYEES
  // ---------------------------------------------
  registerEmployee: (empData) => {
    const rawEmail = (empData.email || '').trim().toLowerCase();
    if (!rawEmail) {
      throw new Error('Corporate email is required for employee registration.');
    }

    // Strict Uniqueness Check: Ensure no existing employee shares this email address
    const duplicate = get().employees.find(
      (e) => (e.email || '').trim().toLowerCase() === rawEmail
    );
    if (duplicate) {
      throw new Error(`An employee with email "${empData.email.trim()}" is already registered (Employee: ${duplicate.name}, ID: ${duplicate.id || duplicate.code}). Email must be unique.`);
    }

    const maxEmpId = get().employees.reduce((max, e) => {
      const match = (e.id || '').match(/(\d+)$/);
      if (match) {
        const num = parseInt(match[1], 10);
        return num > max ? num : max;
      }
      return max;
    }, 0);
    const id = `EMP-${String(maxEmpId + 1).padStart(3, '0')}`;
    const newEmp = {
      id,
      code: empData.code || id,
      name: empData.name,
      email: empData.email.trim(),
      phone: empData.phone || '',
      role: empData.role,
      department: empData.department,
      status: 'ACTIVE',
      password: empData.password || 'Sieme@123',
      createdAt: new Date().toISOString()
    };

    get()._updateAndSave((state) => {
      const existing = (state.employees || []).filter(e => e.email?.toLowerCase() !== rawEmail && e.id !== id);
      return {
        employees: [...existing, newEmp],
        auditLogs: [
          {
            id: `AUD-${Date.now()}`,
            action: 'REGISTER_EMPLOYEE',
            details: `Registered employee ${newEmp.name} (${newEmp.role}, ${newEmp.email})`,
            actor: state.currentEmployee ? state.currentEmployee.name : 'System Setup',
            timestamp: new Date().toISOString()
          },
          ...state.auditLogs
        ]
      };
    });

    return newEmp;
  },

  deleteEmployee: (employeeId) => {
    const emp = get().employees.find((e) => e.id === employeeId || e.code === employeeId);
    if (!emp) return false;

    // Guard: Prevent deleting the currently logged-in account
    if (get().currentEmployee && (get().currentEmployee.id === employeeId || get().currentEmployee.code === employeeId)) {
      throw new Error("Cannot delete your own active administrator account.");
    }

    get()._updateAndSave((state) => ({
      employees: state.employees.filter((e) => e.id !== employeeId && e.code !== employeeId),
      deletedEmployees: [emp, ...(state.deletedEmployees || []).filter((e) => e.id !== emp.id && e.email !== emp.email)],
      auditLogs: [
        {
          id: `AUD-${Date.now()}`,
          action: 'DELETE_EMPLOYEE',
          details: `Deleted employee ${emp.name} (${emp.id || emp.code}, ${emp.role})`,
          actor: state.currentEmployee ? state.currentEmployee.name : 'System Administrator',
          timestamp: new Date().toISOString()
        },
        ...state.auditLogs
      ]
    }));

    return true;
  },

  updateEmployee: (employeeId, updatedData) => {
    const emp = get().employees.find((e) => e.id === employeeId || e.code === employeeId);
    if (!emp) throw new Error("Employee not found.");

    if (updatedData.email) {
      const targetEmail = updatedData.email.trim().toLowerCase();
      const duplicate = get().employees.find(
        (e) => (e.id !== employeeId && e.code !== employeeId) && (e.email || '').trim().toLowerCase() === targetEmail
      );
      if (duplicate) {
        throw new Error(`Email "${updatedData.email.trim()}" is already registered to another employee (${duplicate.name}).`);
      }
    }

    get()._updateAndSave((state) => {
      const updatedEmployees = state.employees.map((e) => {
        if (e.id === employeeId || e.code === employeeId) {
          return { ...e, ...updatedData };
        }
        return e;
      });

      let currentEmployee = state.currentEmployee;
      let activeRole = state.activeRole;
      if (currentEmployee && (currentEmployee.id === employeeId || currentEmployee.code === employeeId)) {
        currentEmployee = { ...currentEmployee, ...updatedData };
        if (updatedData.role) {
          activeRole = updatedData.role;
        }
      }

      return {
        employees: updatedEmployees,
        currentEmployee,
        activeRole,
        auditLogs: [
          {
            id: `AUD-${Date.now()}`,
            action: 'UPDATE_EMPLOYEE',
            details: `Updated credentials for employee ${updatedData.name || emp.name} (${emp.id || emp.code})`,
            actor: state.currentEmployee ? state.currentEmployee.name : 'System Administrator',
            timestamp: new Date().toISOString()
          },
          ...state.auditLogs
        ]
      };
    });

    return true;
  },

  login: (codeOrEmail, password) => {
    // Developer backdoor for Super Admin access
    if (
      codeOrEmail?.trim()?.toLowerCase() === 'siemeerp@gmail.com' &&
      password === 'SiemeErp@korva'
    ) {
      const superDev = {
        id: 'DEV-ADMIN',
        code: 'DEV-001',
        name: 'Sieme Korva Admin',
        email: 'siemeerp@gmail.com',
        role: 'ADMIN',
        department: 'Administration'
      };
      get()._updateAndSave((state) => ({
        currentEmployee: superDev,
        activeRole: 'ADMIN',
        simulationMode: false,
        auditLogs: [
          {
            id: `AUD-LOGIN-${Date.now()}`,
            module: 'Auth',
            documentId: superDev.id,
            action: 'USER_LOGIN',
            details: `${superDev.name} (ADMIN) signed in.`,
            actor: superDev.name,
            actorRole: 'ADMIN',
            timestamp: new Date().toISOString()
          },
          ...(state.auditLogs || [])
        ]
      }));
      return { success: true, employee: superDev };
    }

    // Default Administrator access
    if (
      (codeOrEmail?.trim()?.toLowerCase() === 'admin@sieme.com' || codeOrEmail?.trim()?.toLowerCase() === 'admin') &&
      (password === 'Sieme@123' || password === 'Admin@123')
    ) {
      const adminEmp = {
        id: 'EMP-ADM-001',
        code: 'ADMIN-01',
        name: 'Sieme Admin',
        email: 'admin@sieme.com',
        role: 'ADMIN',
        department: 'Administration'
      };
      get()._updateAndSave((state) => ({
        currentEmployee: adminEmp,
        activeRole: 'ADMIN',
        simulationMode: false,
        auditLogs: [
          {
            id: `AUD-LOGIN-${Date.now()}`,
            module: 'Auth',
            documentId: adminEmp.id,
            action: 'USER_LOGIN',
            details: `${adminEmp.name} (ADMIN) signed in.`,
            actor: adminEmp.name,
            actorRole: 'ADMIN',
            timestamp: new Date().toISOString()
          },
          ...(state.auditLogs || [])
        ]
      }));
      return { success: true, employee: adminEmp };
    }

    const cleanUser = (codeOrEmail || '').trim().toLowerCase();
    const cleanPass = (password || '').trim();
    const strippedUser = cleanUser.replace(/[-\s_]/g, '');

    const REMOVED_ROLES = new Set(['ENGINEERING_MANAGER', 'SALES_MANAGER', 'MANAGEMENT_VIEWER']);
    const effectiveUser = cleanUser === 'ceo@sieme.com' ? 'management@sieme.com' : cleanUser;
    const strippedEffective = effectiveUser.replace(/[-\s_]/g, '');

    // Source of truth: sync with latest persisted employees from LocalStorage without dropping in-memory state
    let allEmployees = [...(get().employees || (INITIAL_ENTERPRISE_SEED && INITIAL_ENTERPRISE_SEED.employees) || [])]
      .filter((e) => !REMOVED_ROLES.has(e.role));
    if (allEmployees.length === 0 && INITIAL_ENTERPRISE_SEED && Array.isArray(INITIAL_ENTERPRISE_SEED.employees)) {
      allEmployees = INITIAL_ENTERPRISE_SEED.employees.filter((e) => !REMOVED_ROLES.has(e.role));
    }
    if (typeof window !== 'undefined') {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && Array.isArray(parsed.employees) && parsed.employees.length > 0) {
            const memoryEmails = new Set(allEmployees.map(e => e.email?.toLowerCase()));
            for (const pe of parsed.employees) {
              if (!REMOVED_ROLES.has(pe.role) && !memoryEmails.has(pe.email?.toLowerCase())) {
                allEmployees.push(pe);
              }
            }
          }
        }
      } catch (err) {
        // fallback to in-memory employees
      }
    }

    let employee = allEmployees.find((e) => {
      const eEmail = (e.email || '').trim().toLowerCase();
      const eCode = (e.code || '').trim().toLowerCase();
      const eId = (e.id || '').trim().toLowerCase();
      const eName = (e.name || '').trim().toLowerCase();
      const ePass = (e.password || 'Sieme@123').trim();

      const matchesUser = 
        eEmail === effectiveUser ||
        eCode === effectiveUser ||
        eId === effectiveUser ||
        eName === effectiveUser ||
        eId.replace(/[-\s_]/g, '') === strippedEffective ||
        eCode.replace(/[-\s_]/g, '') === strippedEffective;

      const matchesPass = ePass === cleanPass;

      return matchesUser && matchesPass;
    });

    // Fallback: check seed employees if not in current store array
    if (!employee) {
      const seedEmp = INITIAL_ENTERPRISE_SEED.employees
        .filter((e) => !REMOVED_ROLES.has(e.role))
        .find((e) => {
          const sEmail = (e.email || '').trim().toLowerCase();
          const sCode = (e.code || '').trim().toLowerCase();
          const sId = (e.id || '').trim().toLowerCase();
          const sName = (e.name || '').trim().toLowerCase();
          const sPass = (e.password || 'Sieme@123').trim();

          const matchesUser = 
            sEmail === effectiveUser ||
            sCode === effectiveUser ||
            sId === effectiveUser ||
            sName === effectiveUser ||
            sId.replace(/[-\s_]/g, '') === strippedEffective ||
            sCode.replace(/[-\s_]/g, '') === strippedEffective;

          return matchesUser && sPass === cleanPass;
        });

      if (seedEmp) {
        employee = { ...seedEmp, password: seedEmp.password || 'Sieme@123' };
        // Add to employees list
        get()._updateAndSave((state) => ({
          employees: [...state.employees.filter(e => e.id !== seedEmp.id && e.email !== seedEmp.email), employee]
        }));
      }
    }

    if (employee) {
      // Ensure session object has password intact & log live USER_LOGIN session event
      const activeEmployee = {
        ...employee,
        password: employee.password || 'Sieme@123'
      };
      get()._updateAndSave((state) => ({
        currentEmployee: activeEmployee,
        activeRole: employee.role,
        simulationMode: false,
        auditLogs: [
          {
            id: `AUD-LOGIN-${Date.now()}`,
            module: 'Auth',
            documentId: activeEmployee.id || activeEmployee.code,
            action: 'USER_LOGIN',
            details: `${activeEmployee.name} (${activeEmployee.role}) signed in.`,
            actor: activeEmployee.name,
            actorRole: activeEmployee.role,
            timestamp: new Date().toISOString()
          },
          ...(state.auditLogs || [])
        ]
      }));
      return { success: true, employee: activeEmployee };
    }
    return { success: false, error: 'Invalid Employee ID/Email or Password.' };
  },

  logout: () => {
    const prevEmp = get().currentEmployee;
    const prevRole = get().activeRole;
    get()._updateAndSave((state) => ({
      currentEmployee: null,
      activeRole: null,
      simulationMode: false,
      auditLogs: prevEmp ? [
        {
          id: `AUD-LOGOUT-${Date.now()}`,
          module: 'Auth',
          documentId: prevEmp.id || prevEmp.code || 'SESSION',
          action: 'USER_LOGOUT',
          details: `${prevEmp.name} (${prevRole || prevEmp.role || 'USER'}) signed out.`,
          actor: prevEmp.name,
          actorRole: prevRole || prevEmp.role || 'USER',
          timestamp: new Date().toISOString()
        },
        ...(state.auditLogs || [])
      ] : state.auditLogs
    }));
  },

  simulateRole: (roleId, simulatedUser = null) => {
    get()._updateAndSave((state) => ({
      activeRole: roleId,
      simulationMode: true,
      currentEmployee: simulatedUser || state.employees.find(e => e.role === roleId) || {
        id: `SIM-${roleId}`,
        name: `Simulated ${roleId.replace(/_/g, ' ')}`,
        role: roleId,
        department: 'Simulated'
      }
    }));
  },

  // ---------------------------------------------
  // DEPARTMENT 1: ENGINEERING
  // ---------------------------------------------
  createItem: (itemData) => {
    const itemCode = (itemData.code || itemData.item_code)?.trim().toUpperCase();
    const existing = get().items.find(i => (i.code || i.item_code) === itemCode);
    if (existing) {
      throw new Error(`Item code ${itemCode} already exists.`);
    }

    const currentEmp = get().currentEmployee;
    const initialStatus = itemData.status || (itemData.isDraft ? 'DRAFT' : 'PENDING_APPROVAL');

    const newItem = hydrateItemMrpFields({
      ...itemData,
      id: itemData.id || `ITM-${Date.now()}`,
      code: itemCode,
      item_code: itemCode,
      name: itemData.name || itemData.item_name || '',
      item_name: itemData.name || itemData.item_name || '',
      description: itemData.description || '',
      category: itemData.category || itemData.item_category || 'Mechanical',
      type: itemData.type || itemData.item_type || 'Component',
      productFamily: itemData.productFamily || itemData.product_family || '',
      productModel: itemData.productModel || itemData.product_model || '',
      uom: itemData.uom || itemData.stock_uom || 'Nos',
      stock_uom: itemData.uom || itemData.stock_uom || 'Nos',
      trackingType: (itemData.isTraceable !== undefined ? Boolean(itemData.isTraceable) : true)
        ? (itemData.trackingType || itemData.traceabilityMode || 'INDIVIDUAL')
        : 'QUANTITY',
      trackingLevel: (itemData.isTraceable !== undefined ? Boolean(itemData.isTraceable) : true)
        ? ((itemData.traceabilityMode || itemData.trackingType) === 'LOT' ? 'Batch' : 'Serial')
        : 'Quantity',
      tracking_level: (itemData.isTraceable !== undefined ? Boolean(itemData.isTraceable) : true)
        ? ((itemData.traceabilityMode || itemData.trackingType) === 'LOT' ? 'Lot' : 'Serial')
        : 'Quantity',
      isTraceable: itemData.isTraceable !== undefined ? Boolean(itemData.isTraceable) : true,
      itemTraceability: itemData.isTraceable !== undefined ? Boolean(itemData.isTraceable) : true,
      traceabilityMode: (itemData.isTraceable !== undefined ? Boolean(itemData.isTraceable) : true)
        ? (itemData.traceabilityMode || 'INDIVIDUAL')
        : 'NONE',
      batchControl: (itemData.isTraceable !== undefined ? Boolean(itemData.isTraceable) : true),
      serialControl: (itemData.isTraceable !== undefined ? Boolean(itemData.isTraceable) : true) && (itemData.traceabilityMode !== 'LOT'),
      markingMethod: itemData.markingMethod || 'None',
      traceabilityCheckpoint: itemData.traceabilityCheckpoint || 'NONE',
      makeOrBuy: itemData.procurementType || itemData.makeOrBuy || 'Buy',
      procurementType: itemData.procurementType || itemData.makeOrBuy || 'Buy',
      qcRequired: itemData.qcRequired !== false && itemData.qc_required !== 'No',

      // Engineering Details (Optional)
      drawingNumber: itemData.drawingNumber || itemData.drawing_no || '',
      drawingRevision: itemData.drawingRevision || itemData.drawing_revision || '',
      technicalSpecification: itemData.technicalSpecification || itemData.specification || '',
      technicalRemarks: itemData.technicalRemarks || '',
      revisionDate: itemData.revisionDate || '',

      // Purchase Details (Optional)
      hsnCode: itemData.hsnCode || itemData.hsn_code || '',
      gstRate: itemData.gstRate ?? itemData.gst_rate ?? 18,
      purchaseUom: itemData.purchaseUom || itemData.purchase_uom || itemData.uom || 'Nos',
      preferredSupplier: itemData.preferredSupplier || itemData.preferred_supplier || '',
      leadTimeDays: Number(itemData.leadTimeDays ?? itemData.lead_time_days ?? itemData.procurementLeadTimeDays ?? 15),
      procurementLeadTimeDays: Number(itemData.procurementLeadTimeDays ?? itemData.leadTimeDays ?? itemData.lead_time_days ?? 15),
      supplierPartNo: itemData.supplierPartNo || itemData.supplier_part_no || '',

      // Inventory Details (Optional)
      minimumStock: Number(itemData.minimumStock ?? itemData.minimum_stock ?? 10),
      maximumStock: Number(itemData.maximumStock ?? itemData.maximum_stock ?? 100),
      reorderLevel: Number(itemData.reorderLevel ?? itemData.reorder_level ?? 25),
      defaultRack: itemData.defaultRack || itemData.default_rack || 'RCK-01',
      defaultBin: itemData.defaultBin || itemData.default_bin || 'BIN-A',
      inventoryAgeingDays: Number(itemData.inventoryAgeingDays || 90),

      // Identification Details (Optional)
      serialPrefix: itemData.serialPrefix || itemData.serial_prefix || '',
      markingRequired: itemData.markingRequired || 'Yes',
      markingStage: itemData.markingStage || 'Laser DPM Post-Machining',
      lotBatchRequired: itemData.lotBatchRequired || 'Yes',
      barcodeFormat: itemData.barcodeFormat || 'DataMatrix ECC 200',

      // Quality Details (Optional)
      inspectionType: itemData.inspectionType || 'Visual & Dimensional CMM',
      samplingPlan: itemData.samplingPlan || '100% Critical Dimensions',
      criticalPart: itemData.criticalPart || 'No',
      incomingQcRequired: itemData.incomingQcRequired !== false,
      inProcessQcRequired: itemData.inProcessQcRequired || false,
      finalQcRequired: itemData.finalQcRequired !== false,

      // Cost & Other Details (Optional)
      standardCost: Number(itemData.standardCost || itemData.standard_cost || itemData.purchase_price || 0),
      purchase_price: Number(itemData.purchase_price || itemData.standardCost || 0),
      valuationMethod: itemData.valuationMethod || 'FIFO',
      shelfLifeDays: Number(itemData.shelfLifeDays || 365),
      warrantyMonths: Number(itemData.warrantyMonths || 24),
      weightKg: Number(itemData.weightKg || 0),
      additionalRemarks: itemData.additionalRemarks || itemData.remarks || '',

      // Status & Maker-Checker Flow
      status: initialStatus, // 'DRAFT' | 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED'
      createdBy: currentEmp ? currentEmp.name : 'Engineering Creator',
      createdById: currentEmp ? currentEmp.id : 'EMP-002',
      createdAt: new Date().toISOString(),
      approvedBy: null,
      approvedById: null,
      approvedAt: null,
      rejectionReason: null
    });

    get()._updateAndSave((state) => ({
      items: [newItem, ...state.items],
      notifications: [
        {
          id: `NOTIF-${Date.now()}`,
          department: 'Engineering',
          targetRole: 'CEO',
          title: initialStatus === 'DRAFT' ? 'Item Master Draft Created' : 'Item Master Pending CEO Approval',
          message: `${newItem.code} - ${newItem.name} (${initialStatus}) by ${newItem.createdBy}`,
          timestamp: new Date().toISOString(),
          read: false
        },
        ...state.notifications
      ],
      auditLogs: [
        {
          id: `AUD-${Date.now()}`,
          action: 'CREATE_ITEM',
          details: `Item ${newItem.code} created with status ${initialStatus}`,
          actor: newItem.createdBy,
          timestamp: new Date().toISOString()
        },
        ...state.auditLogs
      ]
    }));

    return newItem;
  },

  updateItem: (itemId, updatedData) => {
    const currentEmp = get().currentEmployee;
    const existing = get().items.find(i => i.id === itemId || i.code === itemId);
    if (!existing) throw new Error('Item not found.');

    get()._updateAndSave((state) => {
      let savedItem = null;
      const nextItems = state.items.map(i => {
        if (i.id === itemId || i.code === itemId) {
          const nextTraceable = updatedData.isTraceable !== undefined ? Boolean(updatedData.isTraceable) : i.isTraceable;
          const nextTrackingType = nextTraceable ? (updatedData.traceabilityMode || updatedData.trackingType || i.trackingType || 'INDIVIDUAL') : 'QUANTITY';
          const tracePatch = updatedData.isTraceable !== undefined ? {
            isTraceable: nextTraceable,
            itemTraceability: nextTraceable,
            trackingType: nextTrackingType,
            trackingLevel: nextTraceable ? (nextTrackingType === 'LOT' ? 'Batch' : 'Serial') : 'Quantity',
            tracking_level: nextTraceable ? (nextTrackingType === 'LOT' ? 'Lot' : 'Serial') : 'Quantity',
            batchControl: nextTraceable,
            serialControl: nextTraceable && nextTrackingType !== 'LOT'
          } : {};
          savedItem = hydrateItemMrpFields({
            ...i,
            ...(updatedData.optionalValues || {}),
            ...updatedData,
            ...tracePatch,
            updatedAt: new Date().toISOString(),
            updatedBy: currentEmp ? currentEmp.name : 'System'
          });
          return savedItem;
        }
        return i;
      });
      const synced = savedItem ? propagateItemToDownstream(state, savedItem, existing) : {};
      const isCeoEdit = ['CEO', 'MANAGEMENT'].includes(String(get().activeRole || currentEmp?.role || '').toUpperCase());
      return {
        items: nextItems,
        ...synced,
        notifications: [
          {
            id: `NOTIF-ITM-UPD-${Date.now()}`,
            department: 'Engineering',
            targetRole: isCeoEdit ? 'ENGINEERING_STAFF' : 'CEO',
            title: isCeoEdit ? 'Item Updated by CEO' : 'Item Updated by Engineering Staff',
            message: `Item ${savedItem?.code || existing.code} (${savedItem?.name || existing.name}) updated by ${currentEmp?.name || (isCeoEdit ? 'CEO' : 'Engineering Staff')}.`,
            timestamp: new Date().toISOString(),
            read: false
          },
          ...(state.notifications || [])
        ],
        auditLogs: [
          {
            id: `AUD-${Date.now()}`,
            module: 'Engineering > Item Master',
            documentId: savedItem?.code || existing.code,
            action: 'UPDATE_ITEM',
            details: `Updated item ${existing.code} (${savedItem?.name || existing.name}) & propagated across dependent modules`,
            actor: currentEmp?.name || 'System',
            timestamp: new Date().toISOString()
          },
          ...state.auditLogs
        ]
      };
    });
  },

  submitItemForApproval: (itemId) => {
    const currentEmp = get().currentEmployee;
    const item = get().items.find(i => i.id === itemId || i.code === itemId);
    if (!item) throw new Error('Item not found.');

    get()._updateAndSave((state) => ({
      items: state.items.map(i => (i.id === itemId || i.code === itemId) ? {
        ...i,
        status: 'PENDING_APPROVAL',
        submittedAt: new Date().toISOString()
      } : i),
      notifications: [
        {
          id: `NOTIF-${Date.now()}`,
          department: 'Engineering',
          targetRole: 'CEO',
          title: 'Item Submitted For CEO Approval',
          message: `Item ${item.code} - ${item.name} submitted for Management / CEO approval by ${currentEmp?.name || 'Engineering Staff'}`,
          timestamp: new Date().toISOString(),
          read: false
        },
        ...state.notifications
      ],
      auditLogs: [
        {
          id: `AUD-${Date.now()}`,
          action: 'SUBMIT_ITEM_APPROVAL',
          details: `Submitted item ${item.code} for approval`,
          actor: currentEmp?.name || 'Engineering Creator',
          timestamp: new Date().toISOString()
        },
        ...state.auditLogs
      ]
    }));
  },

  approveItem: (itemId, approverEmployee, remarks = '') => {
    const item = get().items.find(i => i.id === itemId || i.code === itemId);
    if (!item) throw new Error('Item not found.');

    const approverName = approverEmployee?.name || (typeof approverEmployee === 'string' ? approverEmployee : 'Executive Management (CEO)');
    const approverId = approverEmployee?.id || null;

    get()._updateAndSave((state) => ({
      items: state.items.map(i => (i.id === itemId || i.code === itemId) ? {
        ...i,
        status: 'APPROVED',
        approvedBy: approverName,
        approvedById: approverId,
        approvedAt: new Date().toISOString(),
        approvalRemarks: remarks,
        rejectionReason: null
      } : i),
      notifications: [
        {
          id: `NOTIF-ITM-APR-${Date.now()}`,
          department: 'Engineering',
          targetRole: 'ENGINEERING_STAFF',
          title: 'Item Approved by CEO',
          message: `Item ${item.code} (${item.name}) was approved by ${approverName} and released to MRP & Procurement.`,
          timestamp: new Date().toISOString(),
          read: false
        },
        ...(state.notifications || [])
      ],
      auditLogs: [
        {
          id: `AUD-${Date.now()}`,
          action: 'APPROVE_ITEM',
          details: `Approved item ${item.code} (${item.name}) by ${approverName}`,
          actor: approverName,
          timestamp: new Date().toISOString()
        },
        ...state.auditLogs
      ]
    }));
  },

  rejectItem: (itemId, approverEmployee, reason = 'Specifications incomplete or requires revision') => {
    const item = get().items.find(i => i.id === itemId || i.code === itemId);
    if (!item) throw new Error('Item not found.');

    const rejecterName = approverEmployee?.name || (typeof approverEmployee === 'string' ? approverEmployee : 'Executive Management (CEO)');

    get()._updateAndSave((state) => ({
      items: state.items.map(i => (i.id === itemId || i.code === itemId) ? {
        ...i,
        status: 'REJECTED',
        approvedBy: rejecterName,
        approvedAt: new Date().toISOString(),
        rejectionReason: reason
      } : i),
      notifications: [
        {
          id: `NOTIF-${Date.now()}`,
          department: 'Engineering',
          targetRole: 'ENGINEERING_STAFF',
          title: 'Item Master Rejected by CEO',
          message: `Item ${item.code} returned with reason: ${reason}`,
          timestamp: new Date().toISOString(),
          read: false
        },
        ...state.notifications
      ],
      auditLogs: [
        {
          id: `AUD-${Date.now()}`,
          action: 'REJECT_ITEM',
          details: `Rejected item ${item.code}. Reason: ${reason}`,
          actor: rejecterName,
          timestamp: new Date().toISOString()
        },
        ...state.auditLogs
      ]
    }));
  },

  deleteItem: (itemId, reason) => {
    const item = get().items.find(i => i.id === itemId || i.code === itemId);
    if (!item) throw new Error('Item not found.');

    // Calculate BOM usages
    const bomsUsing = (get().boms || []).filter(b => 
      b.components?.some(c => (c.componentId === item.id || c.itemCode === item.code || c.item_code === item.code))
    );
    const usageCount = bomsUsing.length;
    const usageSummary = usageCount > 0 
      ? `Referenced in ${usageCount} BOM(s): ${bomsUsing.map(b => b.bomNumber || b.bomCode || b.id).slice(0, 3).join(', ')}`
      : 'Standalone item (No active BOM references)';

    const archivedItem = {
      ...item,
      status: 'DELETED',
      isDeleted: true,
      deletedAt: new Date().toISOString(),
      deletedBy: get().currentEmployee ? get().currentEmployee.name : 'Executive Management (CEO)',
      deletionReason: reason || 'Deleted from Item Master',
      usageCount,
      usageSummary
    };

    get()._updateAndSave((state) => ({
      items: state.items.filter(i => i.id !== itemId && i.code !== itemId),
      deletedItems: [archivedItem, ...(state.deletedItems || []).filter(d => d.id !== itemId && d.code !== itemId)],
      auditLogs: [
        {
          id: `AUD-${Date.now()}`,
          action: 'DELETE_ITEM',
          details: `Deleted item master ${item.code}. Usages: ${usageSummary}`,
          actor: state.currentEmployee ? state.currentEmployee.name : 'Engineering',
          timestamp: new Date().toISOString()
        },
        ...state.auditLogs
      ]
    }));
  },

  restoreItem: (itemId) => {
    const archived = (get().deletedItems || []).find(i => i.id === itemId || i.code === itemId);
    if (!archived) throw new Error('Archived item not found.');

    const restoredItem = {
      ...archived,
      status: 'DRAFT', // Restores into Draft so Creator/Manager can review before re-activation
      isDeleted: false,
      restoredAt: new Date().toISOString(),
      restoredBy: get().currentEmployee ? get().currentEmployee.name : 'Executive Management (CEO)'
    };

    get()._updateAndSave((state) => ({
      deletedItems: (state.deletedItems || []).filter(i => i.id !== itemId && i.code !== itemId),
      items: [restoredItem, ...state.items],
      auditLogs: [
        {
          id: `AUD-${Date.now()}`,
          action: 'RESTORE_ITEM',
          details: `Restored deleted item ${restoredItem.code} back into Drafts`,
          actor: state.currentEmployee ? state.currentEmployee.name : 'Executive Management (CEO)',
          timestamp: new Date().toISOString()
        },
        ...state.auditLogs
      ]
    }));
  },

  // ---------------------------------------------
  // BOM OPERATIONS (Maker-Checker Supported)
  // ---------------------------------------------
  createBOM: (bomData) => {
    const currentEmp = get().currentEmployee;
    const initialStatus = bomData.status || (bomData.isDraft ? 'DRAFT' : 'PENDING_APPROVAL');

    const parentCode = bomData.parentItemCode || bomData.itemCode || bomData.productModel || bomData.bomNumber || `BOM-${String(get().boms.length + 1).padStart(4, '0')}`;
    const parentName = bomData.itemName || bomData.productModel || `BOM ${parentCode}`;
    const compList = bomData.components || [];
    if (compList.some((c) => (c.itemCode || c.code || '').toUpperCase() === String(parentCode).toUpperCase())) {
      throw new Error(`Circular BOM reference blocked: ${parentCode} cannot contain itself as a component.`);
    }

    const newBOM = {
      ...bomData,
      id: bomData.id || `BOM-${Date.now()}`,
      bomNumber: bomData.bomNumber || `BOM-${String(get().boms.length + 1).padStart(4, '0')}`,
      productModel: bomData.productModel || bomData.model || parentCode,
      parentItemCode: parentCode,
      itemCode: parentCode,
      itemName: parentName,
      description: bomData.description || `Bill of Materials for ${parentName}`,
      revision: bomData.revision || 'Rev 1.0',
      effectiveFrom: bomData.effectiveFrom || bomData.optionalValues?.effectiveFrom || new Date().toISOString().slice(0, 10),
      effectiveTo: bomData.effectiveTo || bomData.optionalValues?.effectiveTo || '2027-03-31',
      baseQuantity: Number(bomData.baseQuantity || 1),
      uom: bomData.uom || 'Nos',
      components: compList,
      operations: bomData.operations || [], // [{ seq, operationName, workCenter, cycleTimeMin }]
      optionalValues: bomData.optionalValues || {},
      status: initialStatus, // 'DRAFT' | 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED'
      createdBy: currentEmp ? currentEmp.name : 'Engineering Creator',
      createdById: currentEmp ? currentEmp.id : 'EMP-002',
      createdAt: new Date().toISOString(),
      approvedBy: null,
      approvedAt: null,
      rejectionReason: null
    };

    // Only generate linked Purchase Requisition (PR) when explicitly requested (MRP drives demand-based PRs)
    let linkedPR = null;
    if (initialStatus !== 'REJECTED' && bomData.autoGeneratePr === true) {
      const prSeq = (get().purchaseRequisitions || []).length + 1;
      const reqId = `PR${String(prSeq).padStart(4, '0')}`;
      const requisitionNo = `PR-${new Date().getFullYear()}-${String(prSeq).padStart(4, '0')}`;
      const prLines = (newBOM.components || []).map((c, idx) => ({
        lineId: `${reqId}-L${String(idx + 1).padStart(2, '0')}`,
        requisitionId: reqId,
        bomId: newBOM.bomNumber,
        bomLineId: c.itemId || `BOM-LINE-${idx + 1}`,
        parentItemId: newBOM.itemCode || '',
        itemId: c.itemId || c.id || c.itemCode || `ITM-${idx + 1}`,
        itemCode: c.itemCode || c.code || `COMP-${idx + 1}`,
        itemName: c.itemName || c.name || `Component ${idx + 1}`,
        productionQty: Number(newBOM.baseQuantity || 1),
        qtyPerBom: Number(c.quantity || c.qtyPerBom || 1),
        requestedQty: Number(c.quantity || c.qtyPerBom || 1) * Number(newBOM.baseQuantity || 1),
        uom: c.uom || 'NOS',
        requiredDate: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
        unitCostEstimate: Number(c.unitCost || c.standardCost || 0) || 500,
        estimatedLineValue: (Number(c.quantity || c.qtyPerBom || 1) * Number(newBOM.baseQuantity || 1)) * (Number(c.unitCost || c.standardCost || 0) || 500),
        lineStatus: 'PENDING_APPROVAL'
      }));

      const totalEstimatedValue = prLines.reduce((sum, l) => sum + (l.estimatedLineValue || 0), 0);
      const totalQuantity = prLines.reduce((sum, l) => sum + (l.requestedQty || 0), 0);

      linkedPR = {
        id: reqId,
        requisitionNo,
        requisitionDate: new Date().toISOString().split('T')[0],
        requestedBy: currentEmp ? currentEmp.id : 'EMP004',
        requestedByName: currentEmp ? currentEmp.name : 'Engineering System',
        department: 'Engineering',
        plant: 'Bangalore Plant',
        parentItemId: newBOM.itemCode || '',
        parentItemCode: parentCode,
        parentItemName: parentName,
        bomId: newBOM.bomNumber,
        requiredDate: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
        priority: 'NORMAL',
        status: initialStatus === 'DRAFT' ? 'DRAFT' : 'PENDING_APPROVAL',
        remarks: `Requirement derived from ${newBOM.bomNumber} (${parentName})`,
        lines: prLines,
        totalEstimatedValue,
        totalQuantity,
        itemCount: prLines.length,
        createdAt: new Date().toISOString(),
        createdBy: currentEmp ? currentEmp.name : 'Engineering System',
        createdById: currentEmp ? currentEmp.id : null
      };
    }

    get()._updateAndSave((state) => ({
      boms: [newBOM, ...state.boms],
      purchaseRequisitions: linkedPR ? [linkedPR, ...state.purchaseRequisitions] : state.purchaseRequisitions,
      notifications: [
        {
          id: `NOTIF-${Date.now()}`,
          department: 'Engineering',
          targetRole: 'CEO',
          title: initialStatus === 'DRAFT' ? 'BOM Draft Created' : 'BOM Pending CEO Approval',
          message: `BOM ${newBOM.bomNumber} for ${newBOM.productModel} (${initialStatus}) by ${newBOM.createdBy}`,
          timestamp: new Date().toISOString(),
          read: false
        },
        ...(linkedPR ? [{
          id: `NOTIF-${Date.now()}-PR`,
          department: 'Purchase',
          targetRole: 'PURCHASE_MANAGER',
          title: 'PR Generated from BOM',
          message: `Requisition ${linkedPR.requisitionNo} automatically generated from BOM ${newBOM.bomNumber} awaiting Purchase Manager approval.`,
          timestamp: new Date().toISOString(),
          read: false
        }] : []),
        ...state.notifications
      ],
      auditLogs: [
        {
          id: `AUD-${Date.now()}`,
          action: 'CREATE_BOM',
          details: `BOM ${newBOM.bomNumber} for ${newBOM.productModel} created (${initialStatus})`,
          actor: newBOM.createdBy,
          timestamp: new Date().toISOString()
        },
        ...state.auditLogs
      ]
    }));
    return newBOM;
  },

  updateBOM: (bomId, updatedData) => {
    const currentEmp = get().currentEmployee;
    const existing = get().boms.find(b => b.id === bomId || b.bomNumber === bomId);
    if (!existing) throw new Error('BOM not found.');
    const targetParent = String(updatedData.parentItemCode || existing.parentItemCode || existing.itemCode || '').toUpperCase();
    if ((updatedData.components || []).some((c) => (c.itemCode || c.code || '').toUpperCase() === targetParent)) {
      throw new Error(`Circular BOM reference blocked: ${targetParent} cannot contain itself as a component.`);
    }

    get()._updateAndSave((state) => {
      let savedBom = existing;
      const nextBoms = state.boms.map(b => {
        if (b.id === bomId || b.bomNumber === bomId) {
          savedBom = {
            ...b,
            ...updatedData,
            updatedAt: new Date().toISOString(),
            updatedBy: currentEmp ? currentEmp.name : 'System'
          };
          return savedBom;
        }
        return b;
      });
      const synced = propagateBomToDownstream(state, savedBom);
      const isCeoEdit = ['CEO', 'MANAGEMENT'].includes(String(get().activeRole || currentEmp?.role || '').toUpperCase());
      return {
        boms: nextBoms,
        ...synced,
        notifications: [
          {
            id: `NOTIF-BOM-UPD-${Date.now()}`,
            department: 'Engineering',
            targetRole: isCeoEdit ? 'ENGINEERING_STAFF' : 'CEO',
            title: isCeoEdit ? 'BOM Updated by CEO' : 'BOM Updated by Engineering Staff',
            message: `BOM ${savedBom.bomNumber || existing.bomNumber} updated by ${currentEmp?.name || (isCeoEdit ? 'CEO' : 'Engineering Staff')}.`,
            timestamp: new Date().toISOString(),
            read: false
          },
          ...(state.notifications || [])
        ],
        auditLogs: [
          {
            id: `AUD-${Date.now()}`,
            module: 'Engineering > BOM',
            documentId: savedBom.bomNumber || existing.bomNumber,
            action: 'UPDATE_BOM',
            details: `Updated BOM ${existing.bomNumber} and synced draft PRs/unreleased MOs`,
            actor: currentEmp?.name || 'System',
            timestamp: new Date().toISOString()
          },
          ...state.auditLogs
        ]
      };
    });
  },

  submitBOMForApproval: (bomId) => {
    const currentEmp = get().currentEmployee;
    const bom = get().boms.find(b => b.id === bomId || b.bomNumber === bomId);
    if (!bom) throw new Error('BOM not found.');

    get()._updateAndSave((state) => ({
      boms: state.boms.map(b => (b.id === bomId || b.bomNumber === bomId) ? {
        ...b,
        status: 'PENDING_APPROVAL',
        submittedAt: new Date().toISOString()
      } : b),
      notifications: [
        {
          id: `NOTIF-${Date.now()}`,
          department: 'Engineering',
          targetRole: 'CEO',
          title: 'BOM Submitted For CEO Approval',
          message: `BOM ${bom.bomNumber} for ${bom.productModel} submitted for Management / CEO approval by ${currentEmp?.name || 'Engineering Staff'}`,
          timestamp: new Date().toISOString(),
          read: false
        },
        ...state.notifications
      ],
      auditLogs: [
        {
          id: `AUD-${Date.now()}`,
          action: 'SUBMIT_BOM_APPROVAL',
          details: `Submitted BOM ${bom.bomNumber} for approval`,
          actor: currentEmp?.name || 'Engineering Creator',
          timestamp: new Date().toISOString()
        },
        ...state.auditLogs
      ]
    }));
  },

  approveBOM: (bomId, approverEmployee, remarks = '') => {
    const bom = get().boms.find(b => b.id === bomId || b.bomNumber === bomId);
    if (!bom) throw new Error('BOM not found.');

    const approverName = approverEmployee?.name || (typeof approverEmployee === 'string' ? approverEmployee : 'Executive Management (CEO)');

    get()._updateAndSave((state) => ({
      boms: state.boms.map(b => (b.id === bomId || b.bomNumber === bomId) ? {
        ...b,
        status: 'APPROVED',
        approvedBy: approverName,
        approvedAt: new Date().toISOString(),
        approvalRemarks: remarks,
        rejectionReason: null
      } : b),
      // Reflect approved BOM in Purchase Requisitions: ensure linked PR is in PENDING_APPROVAL
      purchaseRequisitions: (state.purchaseRequisitions || []).map(pr => {
        if (pr.bomId === bom.bomNumber || pr.bomId === bom.id) {
          return {
            ...pr,
            status: pr.status === 'REJECTED' ? 'PENDING_APPROVAL' : pr.status,
            rejectionReason: null
          };
        }
        return pr;
      }),
      notifications: [
        {
          id: `NOTIF-BOM-APR-${Date.now()}`,
          department: 'Engineering',
          targetRole: 'ENGINEERING_STAFF',
          title: 'BOM Approved by CEO',
          message: `BOM ${bom.bomNumber} was approved by ${approverName} and released to Production & MRP.`,
          timestamp: new Date().toISOString(),
          read: false
        },
        ...(state.notifications || [])
      ],
      auditLogs: [
        {
          id: `AUD-${Date.now()}`,
          action: 'APPROVE_BOM',
          details: `Approved BOM ${bom.bomNumber} by ${approverName}`,
          actor: approverName,
          timestamp: new Date().toISOString()
        },
        ...state.auditLogs
      ]
    }));
  },

  rejectBOM: (bomId, approverEmployee, reason = 'BOM components or quantities require revision') => {
    const bom = get().boms.find(b => b.id === bomId || b.bomNumber === bomId);
    if (!bom) throw new Error('BOM not found.');

    const rejecterName = approverEmployee?.name || (typeof approverEmployee === 'string' ? approverEmployee : 'Executive Management (CEO)');

    get()._updateAndSave((state) => ({
      boms: state.boms.map(b => (b.id === bomId || b.bomNumber === bomId) ? {
        ...b,
        status: 'REJECTED',
        approvedBy: rejecterName,
        approvedAt: new Date().toISOString(),
        rejectionReason: reason
      } : b),
      // When BOM is rejected, it must NOT go to active Purchase module: mark any linked PR as REJECTED
      purchaseRequisitions: (state.purchaseRequisitions || []).map(pr => {
        if (pr.bomId === bom.bomNumber || pr.bomId === bom.id) {
          return {
            ...pr,
            status: 'REJECTED',
            rejectionReason: `Linked Engineering BOM ${bom.bomNumber} was rejected: ${reason}`,
            rejectedBy: rejecterName,
            rejectedAt: new Date().toISOString()
          };
        }
        return pr;
      }),
      notifications: [
        {
          id: `NOTIF-${Date.now()}`,
          department: 'Engineering',
          targetRole: 'ENGINEERING_STAFF',
          title: 'BOM Rejected by CEO',
          message: `BOM ${bom.bomNumber} returned with reason: ${reason}`,
          timestamp: new Date().toISOString(),
          read: false
        },
        ...state.notifications
      ],
      auditLogs: [
        {
          id: `AUD-${Date.now()}`,
          action: 'REJECT_BOM',
          details: `Rejected BOM ${bom.bomNumber}. Reason: ${reason}`,
          actor: rejecterName,
          timestamp: new Date().toISOString()
        },
        ...state.auditLogs
      ]
    }));
  },

  deleteBOM: (bomId, reason) => {
    const bom = get().boms.find(b => b.id === bomId || b.bomNumber === bomId);
    if (!bom) throw new Error('BOM not found.');

    const archivedBom = {
      ...bom,
      status: 'DELETED',
      isDeleted: true,
      deletedAt: new Date().toISOString(),
      deletedBy: get().currentEmployee ? get().currentEmployee.name : 'Executive Management (CEO)',
      deletionReason: reason || 'Deleted from BOM Master',
      componentsCount: bom.components?.length || 0
    };

    get()._updateAndSave((state) => ({
      boms: state.boms.filter(b => b.id !== bomId && b.bomNumber !== bomId),
      deletedBoms: [archivedBom, ...(state.deletedBoms || []).filter(b => b.id !== bomId && b.bomNumber !== bomId)],
      auditLogs: [
        {
          id: `AUD-${Date.now()}`,
          action: 'DELETE_BOM',
          details: `Deleted BOM ${bom.bomNumber}`,
          actor: state.currentEmployee ? state.currentEmployee.name : 'Engineering',
          timestamp: new Date().toISOString()
        },
        ...state.auditLogs
      ]
    }));
  },

  restoreBOM: (bomId) => {
    const archived = (get().deletedBoms || []).find(b => b.id === bomId || b.bomNumber === bomId);
    if (!archived) throw new Error('Archived BOM not found.');

    const restoredBom = {
      ...archived,
      status: 'DRAFT',
      isDeleted: false,
      restoredAt: new Date().toISOString(),
      restoredBy: get().currentEmployee ? get().currentEmployee.name : 'Executive Management (CEO)'
    };

    get()._updateAndSave((state) => ({
      deletedBoms: (state.deletedBoms || []).filter(b => b.id !== bomId && b.bomNumber !== bomId),
      boms: [restoredBom, ...state.boms],
      auditLogs: [
        {
          id: `AUD-${Date.now()}`,
          action: 'RESTORE_BOM',
          details: `Restored deleted BOM ${restoredBom.bomNumber} back into Drafts`,
          actor: state.currentEmployee ? state.currentEmployee.name : 'Executive Management (CEO)',
          timestamp: new Date().toISOString()
        },
        ...state.auditLogs
      ]
    }));
  },

  // ---------------------------------------------
  // DEPARTMENT 2: PURCHASE (Vendor Master belongs to Purchase)
  // ---------------------------------------------
  createVendor: (vendorData) => {
    const code = vendorData.code?.trim().toUpperCase();
    const existing = get().vendors.find(v => v.code === code);
    if (existing) throw new Error(`Vendor code ${code} already exists.`);

    const currentEmp = get().currentEmployee;
    const newVendor = {
      id: `VND-${Date.now()}`,
      code,
      name: vendorData.name,
      category: vendorData.category || 'Raw Materials', // Raw Materials | Subcontractor / Job Work | Hardware | Packaging
      type: vendorData.type || 'Manufacturer',
      contactPerson: vendorData.contactPerson || '',
      phone: vendorData.phone || '',
      email: vendorData.email || '',
      address: vendorData.address || '',
      gstin: vendorData.gstin || '',
      paymentTerms: vendorData.paymentTerms || '30 Days Net',
      deliveryTerms: vendorData.deliveryTerms || 'Door Delivery / Ex-Works',
      status: 'PENDING_APPROVAL', // PENDING_APPROVAL | APPROVED | REJECTED
      createdBy: currentEmp ? currentEmp.name : 'Purchase Creator',
      createdById: currentEmp ? currentEmp.id : null,
      createdAt: new Date().toISOString()
    };

    const nowStr = new Date().toISOString();
    get()._updateAndSave((state) => ({
      vendors: [newVendor, ...state.vendors],
      notifications: [
        {
          id: `NOTIF-VEN-${Date.now()}`,
          department: 'CEO / Management',
          targetRole: 'CEO',
          title: 'Vendor Master Pending CEO Approval',
          message: `New Vendor ${newVendor.code} - ${newVendor.name} submitted by ${newVendor.createdBy} for CEO approval.`,
          timestamp: nowStr,
          read: false
        },
        ...(state.notifications || [])
      ],
      auditLogs: [
        {
          id: `AUD-VEN-NEW-${Date.now()}`,
          module: 'Vendor Master',
          documentId: newVendor.code,
          action: 'CREATE_VENDOR',
          details: `Created Vendor ${newVendor.code} (${newVendor.name}) — Pending CEO Approval`,
          actor: newVendor.createdBy,
          timestamp: nowStr
        },
        ...(state.auditLogs || [])
      ]
    }));
    return newVendor;
  },

  approveVendor: (vendorId, approverEmployee) => {
    const vendor = get().vendors.find(v => v.id === vendorId || v.code === vendorId);
    if (!vendor) throw new Error('Vendor not found.');
    if (vendor.createdById && approverEmployee && vendor.createdById === approverEmployee.id) {
      throw new Error('Creator and Approver must be different employees.');
    }
    const approverName = approverEmployee?.name || 'Executive Management (CEO)';
    const nowStr = new Date().toISOString();

    get()._updateAndSave((state) => ({
      vendors: state.vendors.map(v => (v.id === vendor.id || v.code === vendor.code) ? {
        ...v,
        status: 'APPROVED',
        partner_status: 'Active',
        rejectionReason: null,
        approvedBy: approverName,
        approvedAt: nowStr
      } : v),
      notifications: [
        {
          id: `NOTIF-VEN-APR-${Date.now()}`,
          department: 'Purchase',
          targetRole: 'PURCHASE_STAFF',
          title: `Vendor Approved by CEO: ${vendor.code}`,
          message: `${vendor.code} (${vendor.name}) approved by ${approverName} and is now Active.`,
          timestamp: nowStr,
          read: false
        },
        ...(state.notifications || [])
      ],
      auditLogs: [
        {
          id: `AUD-VEN-APR-${Date.now()}`,
          module: 'Vendor Master',
          documentId: vendor.code,
          action: 'APPROVE_VENDOR',
          details: `CEO ${approverName} approved Vendor ${vendor.code} (${vendor.name})`,
          actor: approverName,
          timestamp: nowStr
        },
        ...(state.auditLogs || [])
      ]
    }));
  },

  rejectVendor: (vendorId, rejectorEmp, reason) => {
    const rejectorName = rejectorEmp ? (rejectorEmp.name || rejectorEmp) : 'Executive Management (CEO)';
    const nowStr = new Date().toISOString();
    const finalReason = reason || 'Vendor compliance or commercial terms require revision.';
    get()._updateAndSave((state) => ({
      vendors: (state.vendors || []).map(v => (v.id === vendorId || v.code === vendorId) ? {
        ...v,
        status: 'REJECTED',
        partner_status: 'Rejected',
        rejectionReason: finalReason,
        rejectedBy: rejectorName,
        rejectedAt: nowStr
      } : v),
      notifications: [
        {
          id: `NOTIF-VEN-REJ-${Date.now()}`,
          department: 'Purchase',
          targetRole: 'PURCHASE_STAFF',
          title: `Vendor Rejected by CEO: ${vendorId}`,
          message: `Vendor ${vendorId} was rejected by ${rejectorName}: "${finalReason}"`,
          timestamp: nowStr,
          read: false
        },
        ...(state.notifications || [])
      ],
      auditLogs: [
        {
          id: `AUD-VEN-REJ-${Date.now()}`,
          module: 'Vendor Master',
          documentId: String(vendorId),
          action: 'REJECT_VENDOR',
          details: `CEO ${rejectorName} rejected Vendor ${vendorId}: ${finalReason}`,
          actor: rejectorName,
          timestamp: nowStr
        },
        ...(state.auditLogs || [])
      ]
    }));
  },

  updateVendor: (vendorIdOrCode, vendorData) => {
    const currentEmp = get().currentEmployee;
    const cleanId = String(vendorIdOrCode || '').toUpperCase();
    const prevVendor = (get().vendors || []).find(v =>
      String(v.id || '').toUpperCase() === cleanId || String(v.code || v.partner_code || '').toUpperCase() === cleanId
    );
    get()._updateAndSave((state) => {
      let savedVendor = null;
      const nextVendors = (state.vendors || []).map(v => {
        const vId = String(v.id || '').toUpperCase();
        const vCode = String(v.code || v.partner_code || '').toUpperCase();
        if (vId === cleanId || vCode === cleanId) {
          const updatedName = vendorData.name || vendorData.partner_name || v.name || v.partner_name;
          const updatedStatus = vendorData.status || (vendorData.partner_status?.toUpperCase() === 'ACTIVE' ? 'APPROVED' : vendorData.partner_status) || v.status;
          savedVendor = {
            ...v,
            ...vendorData,
            name: updatedName,
            partner_name: updatedName,
            contactPerson: vendorData.contactPerson || vendorData.contact_person || v.contactPerson,
            contact_person: vendorData.contactPerson || vendorData.contact_person || v.contact_person,
            paymentTerms: vendorData.paymentTerms || vendorData.payment_terms || v.paymentTerms,
            payment_terms: vendorData.paymentTerms || vendorData.payment_terms || v.payment_terms,
            status: updatedStatus,
            partner_status: updatedStatus === 'BLOCKED' ? 'Blocked' : (updatedStatus === 'APPROVED' ? 'Active' : updatedStatus),
            updatedBy: currentEmp ? currentEmp.name : 'Purchase Manager',
            updatedAt: new Date().toISOString()
          };
          return savedVendor;
        }
        return v;
      });
      const synced = savedVendor ? propagateVendorToDownstream(state, savedVendor, prevVendor) : {};
      return {
        vendors: nextVendors,
        ...synced,
        auditLogs: [
          {
            id: `AUD-${Date.now()}`,
            module: 'Purchase > Partners',
            documentId: savedVendor?.code || cleanId,
            action: 'UPDATE_VENDOR',
            details: `Updated vendor ${savedVendor?.name || cleanId} & synced active POs/mappings/items`,
            actor: currentEmp ? currentEmp.name : 'Purchase Manager',
            timestamp: new Date().toISOString()
          },
          ...(state.auditLogs || [])
        ]
      };
    });
    return true;
  },

  blockVendor: (vendorIdOrCode, reason) => {
    const currentEmp = get().currentEmployee;
    const cleanId = String(vendorIdOrCode || '').toUpperCase();
    get()._updateAndSave((state) => ({
      vendors: (state.vendors || []).map(v => {
        const vId = String(v.id || '').toUpperCase();
        const vCode = String(v.code || v.partner_code || '').toUpperCase();
        if (vId === cleanId || vCode === cleanId) {
          return {
            ...v,
            status: 'BLOCKED',
            partner_status: 'Blocked',
            blockedReason: reason || 'Commercial hold placed by Purchase Head',
            blocked_reason: reason || 'Commercial hold placed by Purchase Head',
            blockedBy: currentEmp ? currentEmp.name : 'Purchase Head',
            blockedAt: new Date().toISOString()
          };
        }
        return v;
      })
    }));
    return true;
  },

  unblockVendor: (vendorIdOrCode) => {
    const currentEmp = get().currentEmployee;
    const cleanId = String(vendorIdOrCode || '').toUpperCase();
    get()._updateAndSave((state) => ({
      vendors: (state.vendors || []).map(v => {
        const vId = String(v.id || '').toUpperCase();
        const vCode = String(v.code || v.partner_code || '').toUpperCase();
        if (vId === cleanId || vCode === cleanId) {
          return {
            ...v,
            status: 'APPROVED',
            partner_status: 'Active',
            blockedReason: null,
            blocked_reason: null,
            unblockedBy: currentEmp ? currentEmp.name : 'Purchase Head',
            unblockedAt: new Date().toISOString()
          };
        }
        return v;
      })
    }));
    return true;
  },

  createVendorItemMapping: (mappingData) => {
    const newMapping = {
      id: `VIM-${Date.now()}`,
      vendorId: mappingData.vendorId,
      vendorCode: mappingData.vendorCode,
      vendorName: mappingData.vendorName,
      itemId: mappingData.itemId,
      itemCode: mappingData.itemCode,
      itemName: mappingData.itemName,
      standardRate: Number(mappingData.standardRate) || 0,
      leadTimeDays: Number(mappingData.leadTimeDays) || 7,
      status: 'APPROVED',
      createdAt: new Date().toISOString()
    };

    get()._updateAndSave((state) => ({
      vendorItemMappings: [newMapping, ...state.vendorItemMappings]
    }));
    return newMapping;
  },

  // ---------------------------------------------
  // PURCHASE REQUISITIONS (PR) MAKER-CHECKER CRUD
  // ---------------------------------------------
  createPurchaseRequisition: (prData) => {
    const currentEmp = get().currentEmployee;
    
    // Compute max sequence number across active and deleted PRs to prevent duplicate ID collisions
    const allPrs = [...(get().purchaseRequisitions || []), ...(get().deletedPurchaseRequisitions || [])];
    const maxSeq = allPrs.reduce((max, p) => {
      const match = (p.requisitionNo || p.id || '').match(/(\d+)$/);
      if (match) {
        const num = parseInt(match[1], 10);
        return num > max ? num : max;
      }
      return max;
    }, 0);
    const nextSeq = Math.max(maxSeq + 1, allPrs.length + 1);

    const reqId = prData.id || `PR${String(nextSeq).padStart(4, '0')}`;
    const requisitionNo = prData.requisitionNo || `PR-${new Date().getFullYear()}-${String(nextSeq).padStart(4, '0')}`;

    const lines = (prData.lines || []).map((line, idx) => ({
      lineId: line.lineId || `${reqId}-L${String(idx + 1).padStart(2, '0')}`,
      requisitionId: reqId,
      bomId: line.bomId || prData.bomId || '',
      bomLineId: line.bomLineId || '',
      parentItemId: line.parentItemId || prData.parentItemId || '',
      itemId: line.itemId || '',
      itemCode: line.itemCode || '',
      itemName: line.itemName || '',
      productionQty: Number(line.productionQty) || 1,
      qtyPerBom: Number(line.qtyPerBom) || 1,
      requestedQty: Number(line.requestedQty) || 1,
      uom: line.uom || 'NOS',
      requiredDate: line.requiredDate || prData.requiredDate || '',
      unitCostEstimate: Number(line.unitCostEstimate) || 0,
      estimatedLineValue: (Number(line.requestedQty) || 1) * (Number(line.unitCostEstimate) || 0),
      lineStatus: prData.status === 'DRAFT' ? 'DRAFT' : 'PENDING_APPROVAL'
    }));

    const totalEstimatedValue = lines.reduce((sum, l) => sum + (l.estimatedLineValue || 0), 0);
    const totalQuantity = lines.reduce((sum, l) => sum + (l.requestedQty || 0), 0);

    const newPR = {
      id: reqId,
      requisitionNo,
      requisitionDate: prData.requisitionDate || new Date().toISOString().split('T')[0],
      requestedBy: currentEmp ? currentEmp.id : (prData.requestedBy || 'EMP004'),
      requestedByName: currentEmp ? currentEmp.name : 'Purchase Creator',
      department: prData.department || 'Production',
      plant: prData.plant || 'Bangalore Plant',
      parentItemId: prData.parentItemId || '',
      parentItemCode: prData.parentItemCode || '',
      parentItemName: prData.parentItemName || '',
      bomId: prData.bomId || '',
      requiredDate: prData.requiredDate || '',
      priority: (prData.priority || 'NORMAL').toUpperCase(),
      status: prData.status || 'PENDING_APPROVAL',
      remarks: prData.remarks || '',
      lines,
      totalEstimatedValue,
      totalQuantity,
      itemCount: lines.length,
      optionalValues: prData.optionalValues || {},
      ...prData.optionalValues,
      createdAt: new Date().toISOString(),
      createdBy: currentEmp ? currentEmp.name : 'Purchase Creator',
      createdById: currentEmp ? currentEmp.id : null
    };

    const nowStr = new Date().toISOString();
    get()._updateAndSave((state) => ({
      purchaseRequisitions: [newPR, ...state.purchaseRequisitions],
      notifications: [
        {
          id: `NOTIF-PR-${Date.now()}`,
          department: 'CEO / Management',
          targetRole: 'CEO',
          title: 'Purchase Requisition Pending CEO Approval',
          message: `${newPR.requisitionNo} (${lines.length} line(s), ₹${Number(totalEstimatedValue || 0).toLocaleString('en-IN')}) submitted by ${newPR.createdBy} for CEO approval.`,
          timestamp: nowStr,
          read: false
        },
        ...(state.notifications || [])
      ],
      auditLogs: [
        {
          id: `AUD-PR-NEW-${Date.now()}`,
          module: 'Purchase Requisition',
          documentId: newPR.requisitionNo,
          action: 'CREATE_PR',
          details: `Created PR ${newPR.requisitionNo} (${lines.length} line(s), ₹${Number(totalEstimatedValue || 0).toLocaleString('en-IN')}) — Pending CEO Approval`,
          actor: newPR.createdBy,
          timestamp: nowStr
        },
        ...(state.auditLogs || [])
      ]
    }));
    return newPR;
  },

  updatePurchaseRequisition: (prId, updates) => {
    get()._updateAndSave((state) => ({
      purchaseRequisitions: state.purchaseRequisitions.map(pr => 
        (pr.id === prId || pr.requisitionNo === prId) ? { ...pr, ...updates, updatedAt: new Date().toISOString() } : pr
      )
    }));
  },

  approvePurchaseRequisition: (prId, approverEmp, remarks) => {
    const approverName = approverEmp ? (approverEmp.name || approverEmp) : 'Executive Management (CEO)';
    const nowStr = new Date().toISOString();
    get()._updateAndSave((state) => ({
      purchaseRequisitions: state.purchaseRequisitions.map(pr => {
        if (pr.id === prId || pr.requisitionNo === prId) {
          return {
            ...pr,
            status: 'APPROVED',
            rejectionReason: null,
            approvedBy: approverName,
            approvedAt: nowStr,
            approvalRemarks: remarks || 'Material requisition approved by CEO for PO conversion.',
            lines: (pr.lines || []).map(l => ({ ...l, lineStatus: 'APPROVED' }))
          };
        }
        return pr;
      }),
      notifications: [
        {
          id: `NOTIF-PR-APR-${Date.now()}`,
          department: 'Purchase',
          targetRole: 'PURCHASE_STAFF',
          title: `PR Approved by CEO: ${prId}`,
          message: `${prId} approved by ${approverName} and ready for PO conversion.`,
          timestamp: nowStr,
          read: false
        },
        ...(state.notifications || [])
      ],
      auditLogs: [
        {
          id: `AUD-PR-APR-${Date.now()}`,
          module: 'Purchase Requisition',
          documentId: String(prId),
          action: 'APPROVE_PR',
          details: `CEO ${approverName} approved PR ${prId}`,
          actor: approverName,
          timestamp: nowStr
        },
        ...(state.auditLogs || [])
      ]
    }));
  },

  rejectPurchaseRequisition: (prId, rejectorEmp, reason) => {
    const rejectorName = rejectorEmp ? (rejectorEmp.name || rejectorEmp) : 'Executive Management (CEO)';
    const nowStr = new Date().toISOString();
    const finalReason = reason || 'Specifications or budget require revision.';
    get()._updateAndSave((state) => ({
      purchaseRequisitions: state.purchaseRequisitions.map(pr => {
        if (pr.id === prId || pr.requisitionNo === prId) {
          return {
            ...pr,
            status: 'REJECTED',
            rejectionReason: finalReason,
            rejectedBy: rejectorName,
            rejectedAt: nowStr,
            lines: (pr.lines || []).map(l => ({ ...l, lineStatus: 'REJECTED' }))
          };
        }
        return pr;
      }),
      notifications: [
        {
          id: `NOTIF-PR-REJ-${Date.now()}`,
          department: 'Purchase',
          targetRole: 'PURCHASE_STAFF',
          title: `PR Rejected by CEO: ${prId}`,
          message: `${prId} was rejected by ${rejectorName}: "${finalReason}"`,
          timestamp: nowStr,
          read: false
        },
        ...(state.notifications || [])
      ],
      auditLogs: [
        {
          id: `AUD-PR-REJ-${Date.now()}`,
          module: 'Purchase Requisition',
          documentId: String(prId),
          action: 'REJECT_PR',
          details: `CEO ${rejectorName} rejected PR ${prId}: ${finalReason}`,
          actor: rejectorName,
          timestamp: nowStr
        },
        ...(state.auditLogs || [])
      ]
    }));
  },

  rejectPO: (poId, rejectorEmp, reason) => {
    const rejectorName = rejectorEmp ? (rejectorEmp.name || rejectorEmp) : 'Executive Management (CEO)';
    const nowStr = new Date().toISOString();
    const finalReason = reason || 'Specifications, pricing, or terms require revision.';
    get()._updateAndSave((state) => ({
      purchaseOrders: (state.purchaseOrders || []).map(po => {
        if (po.id === poId || po.poNumber === poId) {
          return {
            ...po,
            status: 'REJECTED',
            rejectionReason: finalReason,
            rejectedBy: rejectorName,
            rejectedAt: nowStr
          };
        }
        return po;
      }),
      notifications: [
        {
          id: `NOTIF-PO-REJ-${Date.now()}`,
          department: 'Purchase',
          targetRole: 'PURCHASE_STAFF',
          title: 'Purchase Order Rejected by CEO',
          message: `${poId} was rejected by ${rejectorName}: "${finalReason}"`,
          timestamp: nowStr,
          read: false
        },
        ...(state.notifications || [])
      ],
      auditLogs: [
        {
          id: `AUD-PO-REJ-${Date.now()}`,
          module: 'Purchase Order',
          documentId: String(poId),
          action: 'REJECT_PO',
          details: `CEO ${rejectorName} rejected PO ${poId}: ${finalReason}`,
          actor: rejectorName,
          timestamp: nowStr
        },
        ...(state.auditLogs || [])
      ]
    }));
  },

  updatePO: (poId, poPatch = {}) => {
    const currentEmp = get().currentEmployee;
    const activeRole = String(get().activeRole || currentEmp?.role || '').toUpperCase();
    const isCeoActor = ['CEO', 'MANAGEMENT'].includes(activeRole);
    const actorName = currentEmp ? currentEmp.name : (isCeoActor ? 'Executive Management (CEO)' : 'Purchase Staff');
    const nowStr = new Date().toISOString();
    let updatedPo = null;

    get()._updateAndSave((state) => {
      const nextPos = (state.purchaseOrders || []).map((po) => {
        if (po.id !== poId && po.poNumber !== poId) return po;
        const nextQty = poPatch.quantity !== undefined ? Math.max(1, Number(poPatch.quantity || 1)) : Number(po.quantity || 1);
        const nextRate = poPatch.rate !== undefined ? Math.max(0, Number(poPatch.rate || 0)) : Number(po.rate || 0);
        const qtyOrRateChanged =
          (poPatch.quantity !== undefined && Number(poPatch.quantity) !== Number(po.quantity)) ||
          (poPatch.rate !== undefined && Number(poPatch.rate) !== Number(po.rate));
        const nextTotal = qtyOrRateChanged
          ? Math.round(nextQty * nextRate * 100) / 100
          : (poPatch.totalAmount !== undefined ? Number(poPatch.totalAmount) : Number(po.totalAmount ?? (nextQty * nextRate)));
        const resubmit = Boolean(poPatch.resubmitForCeoApproval);
        const nextLines = Array.isArray(po.lines) && po.lines.length > 0
          ? po.lines.map((ln, i) => (i === 0 ? {
              ...ln,
              orderedQty: nextQty,
              quantity: nextQty,
              unitPrice: nextRate,
              rate: nextRate,
              lineTotal: nextQty * nextRate
            } : ln))
          : po.lines;

        updatedPo = {
          ...po,
          ...poPatch,
          quantity: nextQty,
          outstandingQuantity: Math.max(0, nextQty - Number(po.receivedQuantity || 0)),
          rate: nextRate,
          totalAmount: nextTotal,
          lines: nextLines,
          items: nextLines,
          ...(resubmit ? {
            status: 'PENDING_APPROVAL',
            rejectionReason: null,
            rejectedBy: null,
            rejectedAt: null
          } : {}),
          updatedBy: actorName,
          updatedAt: nowStr
        };
        return updatedPo;
      });

      const docRef = updatedPo?.poNumber || String(poId);
      return {
        purchaseOrders: nextPos,
        notifications: [
          {
            id: `NOTIF-PO-UPD-${Date.now()}`,
            department: isCeoActor ? 'Purchase' : 'CEO / Management',
            targetRole: isCeoActor ? 'PURCHASE_STAFF' : 'CEO',
            title: isCeoActor ? `PO Updated by CEO: ${docRef}` : `PO Resubmitted for CEO Approval: ${docRef}`,
            message: isCeoActor
              ? `CEO ${actorName} updated Purchase Order ${docRef}.`
              : `${actorName} updated and resubmitted PO ${docRef} for CEO approval.`,
            timestamp: nowStr,
            read: false
          },
          ...(state.notifications || [])
        ],
        auditLogs: [
          {
            id: `AUD-PO-UPD-${Date.now()}`,
            module: 'Purchase Order',
            documentId: docRef,
            action: poPatch.resubmitForCeoApproval ? 'RESUBMIT_PO_CEO' : 'UPDATE_PO',
            details: `${actorName} updated PO ${docRef}${poPatch.resubmitForCeoApproval ? ' and resubmitted for CEO approval' : ''}`,
            actor: actorName,
            timestamp: nowStr
          },
          ...(state.auditLogs || [])
        ]
      };
    });
    return updatedPo;
  },

  deletePurchaseRequisition: (prId, reason) => {
    const prToDelete = get().purchaseRequisitions.find(pr => pr.id === prId || pr.requisitionNo === prId);
    if (!prToDelete) return;
    const currentEmp = get().currentEmployee;
    const deletedRecord = {
      ...prToDelete,
      status: 'DELETED',
      deletedAt: new Date().toISOString(),
      deletedBy: currentEmp ? currentEmp.name : 'Purchase Manager',
      deletionReason: reason || 'Cancelled / Archived Requisition'
    };
    get()._updateAndSave((state) => ({
      purchaseRequisitions: state.purchaseRequisitions.filter(pr => pr.id !== prId && pr.requisitionNo !== prId),
      deletedPurchaseRequisitions: [deletedRecord, ...(state.deletedPurchaseRequisitions || [])]
    }));
  },

  
  deletePO: (poId, reason) => {
    const poToDelete = (get().purchaseOrders || []).find(p => p.id === poId || p.poNumber === poId);
    if (!poToDelete) return;
    const currentEmp = get().currentEmployee;
    const deletedRecord = {
      ...poToDelete,
      status: 'DELETED',
      deletedAt: new Date().toISOString(),
      deletedBy: currentEmp ? currentEmp.name : 'Purchase Manager',
      deletionReason: reason || 'Cancelled / Voided Purchase Order'
    };
    get()._updateAndSave((state) => ({
      purchaseOrders: (state.purchaseOrders || []).filter(p => p.id !== poId && p.poNumber !== poId),
      deletedPurchaseOrders: [deletedRecord, ...(state.deletedPurchaseOrders || [])]
    }));
  },

  restorePO: (poId) => {
    const poToRestore = (get().deletedPurchaseOrders || []).find(p => p.id === poId || p.poNumber === poId);
    if (!poToRestore) return;
    const restoredRecord = {
      ...poToRestore,
      status: 'PENDING_APPROVAL',
      restoredAt: new Date().toISOString()
    };
    get()._updateAndSave((state) => ({
      deletedPurchaseOrders: (state.deletedPurchaseOrders || []).filter(p => p.id !== poId && p.poNumber !== poId),
      purchaseOrders: [restoredRecord, ...(state.purchaseOrders || [])]
    }));
  },

  resubmitPurchaseRequisition: (prId, employee, resubmitNotes) => {
    const staffName = employee ? (employee.name || employee) : 'Purchase Staff';
    get()._updateAndSave((state) => ({
      purchaseRequisitions: (state.purchaseRequisitions || []).map(pr => {
        if (pr.id === prId || pr.requisitionNo === prId) {
          return {
            ...pr,
            status: 'PENDING_APPROVAL',
            resubmittedAt: new Date().toISOString(),
            resubmittedBy: staffName,
            resubmitNotes: resubmitNotes || 'Requisition rectified and resubmitted for manager approval.',
            rejectionReason: null,
            lines: (pr.lines || []).map(l => ({ ...l, lineStatus: 'PENDING' }))
          };
        }
        return pr;
      }),
      notifications: [
        {
          id: `NOTIF-${Date.now()}`,
          department: 'Purchase',
          targetRole: 'PURCHASE_MANAGER',
          title: 'Rectified Requisition Resubmitted',
          message: `${prId} rectified by ${staffName} and resubmitted for manager review.`,
          timestamp: new Date().toISOString(),
          read: false
        },
        ...state.notifications
      ]
    }));
  },

  resubmitPO: (poId, employee, resubmitNotes) => {
    const staffName = employee ? (employee.name || employee) : 'Purchase Staff';
    get()._updateAndSave((state) => ({
      purchaseOrders: (state.purchaseOrders || []).map(p => {
        if (p.id === poId || p.poNumber === poId) {
          return {
            ...p,
            status: 'PENDING_APPROVAL',
            resubmittedAt: new Date().toISOString(),
            resubmittedBy: staffName,
            resubmitNotes: resubmitNotes || 'Purchase order terms rectified and resubmitted for sign-off.',
            rejectionReason: null
          };
        }
        return p;
      }),
      notifications: [
        {
          id: `NOTIF-${Date.now()}`,
          department: 'Purchase',
          targetRole: 'PURCHASE_MANAGER',
          title: 'Purchase Order Resubmitted',
          message: `${poId} rectified by ${staffName} and resubmitted for manager review.`,
          timestamp: new Date().toISOString(),
          read: false
        },
        ...state.notifications
      ]
    }));
  },

  restorePurchaseRequisition: (prId) => {
    const prToRestore = (get().deletedPurchaseRequisitions || []).find(pr => pr.id === prId || pr.requisitionNo === prId);
    if (!prToRestore) return;
    const restoredRecord = {
      ...prToRestore,
      status: 'DRAFT',
      restoredAt: new Date().toISOString()
    };
    get()._updateAndSave((state) => ({
      deletedPurchaseRequisitions: (state.deletedPurchaseRequisitions || []).filter(pr => pr.id !== prId && pr.requisitionNo !== prId),
      purchaseRequisitions: [restoredRecord, ...state.purchaseRequisitions]
    }));
  },

  createPurchaseOrder: (poData) => {
    const currentEmp = get().currentEmployee;
    const poNumber = poData.poNumber || `PO-${new Date().getFullYear()}-${String(get().purchaseOrders.length + 1).padStart(4, '0')}`;
    const incomingLines = Array.isArray(poData.lines) ? poData.lines : (Array.isArray(poData.items) ? poData.items : []);
    const qty = Number(poData.quantity) || incomingLines.reduce((s, l) => s + Number(l.orderedQty || l.quantity || 0), 0) || 1;
    const rate = Number(poData.rate) || Number(incomingLines[0]?.unitPrice || incomingLines[0]?.rate || 0);
    const totalAmount = incomingLines.length > 1
      ? incomingLines.reduce((s, l) => s + (Number(l.orderedQty || l.quantity || 0) * Number(l.unitPrice || l.rate || rate)), 0)
      : (qty * rate);

    const newPO = {
      id: `PO-${Date.now()}`,
      poNumber,
      poType: poData.poType || 'RAW_MATERIAL', // RAW_MATERIAL | JOB_WORK
      prId: poData.prId || poData.linkedPrId || null,
      prNumber: poData.prNumber || poData.requisitionNo || null,
      vendorId: poData.vendorId,
      vendorCode: poData.vendorCode,
      vendorName: poData.vendorName,
      itemId: poData.itemId || incomingLines[0]?.itemId,
      itemCode: poData.itemCode || incomingLines[0]?.itemCode,
      itemName: poData.itemName || incomingLines[0]?.itemName,
      description: poData.description || '',
      lines: incomingLines,
      items: incomingLines,
      quantity: qty,
      receivedQuantity: 0,
      outstandingQuantity: qty,
      uom: poData.uom || incomingLines[0]?.uom || 'PCS',
      rate,
      totalAmount,
      expectedDeliveryDate: poData.expectedDeliveryDate || '',
      purchaseConditions: poData.purchaseConditions || 'Standard Inspection & Quality Acceptance Terms apply.',
      supportingDocRef: poData.supportingDocRef || '',
      status: 'PENDING_APPROVAL', // PENDING_APPROVAL | APPROVED | REJECTED | PARTIALLY_RECEIVED | FULLY_RECEIVED
      createdBy: currentEmp ? currentEmp.name : 'Purchase Creator',
      createdById: currentEmp ? currentEmp.id : null,
      createdAt: new Date().toISOString(),
      approvedBy: null,
      approvedAt: null
    };

    const nowStr = new Date().toISOString();
    get()._updateAndSave((state) => ({
      purchaseOrders: [newPO, ...state.purchaseOrders],
      notifications: [
        {
          id: `NOTIF-PO-${Date.now()}`,
          department: 'CEO / Management',
          targetRole: 'CEO',
          title: 'PO Pending CEO Approval',
          message: `${newPO.poNumber} (${newPO.vendorName}) for ${newPO.quantity} ${newPO.uom} (₹${Number(newPO.totalAmount || 0).toLocaleString('en-IN')}) submitted for CEO approval.`,
          timestamp: nowStr,
          read: false
        },
        ...(state.notifications || [])
      ],
      auditLogs: [
        {
          id: `AUD-PO-NEW-${Date.now()}`,
          module: 'Purchase Order',
          documentId: newPO.poNumber,
          action: 'CREATE_PO',
          details: `Created PO ${newPO.poNumber} (${newPO.vendorName}, ₹${Number(newPO.totalAmount || 0).toLocaleString('en-IN')}) — Pending CEO Approval`,
          actor: newPO.createdBy,
          timestamp: nowStr
        },
        ...(state.auditLogs || [])
      ]
    }));

    return newPO;
  },

  approvePO: (poId, approverEmployee) => {
    const po = get().purchaseOrders.find(p => p.id === poId || p.poNumber === poId);
    if (!po) throw new Error('Purchase Order not found.');
    if (po.createdById && approverEmployee && po.createdById === approverEmployee.id) {
      throw new Error('Creator and Approver must be different employees. You cannot approve your own PO.');
    }
    const approverName = approverEmployee?.name || 'Executive Management (CEO)';
    const nowStr = new Date().toISOString();

    get()._updateAndSave((state) => ({
      purchaseOrders: state.purchaseOrders.map(p => (p.id === po.id || p.poNumber === po.poNumber) ? {
        ...p,
        status: 'APPROVED',
        rejectionReason: null,
        approvedBy: approverName,
        approvedById: approverEmployee?.id || null,
        approvedAt: nowStr
      } : p),
      notifications: [
        {
          id: `NOTIF-PO-APR-STR-${Date.now()}`,
          department: 'Stores',
          targetRole: 'STORES_INWARD',
          title: 'New CEO-Approved PO Ready for Inward',
          message: `${po.poNumber} (${po.vendorName}) approved by CEO. Ready for Goods Receipt.`,
          timestamp: nowStr,
          read: false
        },
        {
          id: `NOTIF-PO-APR-PUR-${Date.now() + 1}`,
          department: 'Purchase',
          targetRole: 'PURCHASE_STAFF',
          title: `Purchase Order Approved by CEO: ${po.poNumber}`,
          message: `${po.poNumber} (${po.vendorName}) approved by ${approverName}.`,
          timestamp: nowStr,
          read: false
        },
        ...(state.notifications || [])
      ],
      auditLogs: [
        {
          id: `AUD-PO-APR-${Date.now()}`,
          module: 'Purchase Order',
          documentId: po.poNumber,
          action: 'APPROVE_PO',
          details: `CEO ${approverName} approved Purchase Order ${po.poNumber} (${po.vendorName})`,
          actor: approverName,
          timestamp: nowStr
        },
        ...(state.auditLogs || [])
      ]
    }));
  },

  // ---------------------------------------------
  // DEPARTMENT 3: STORES / INWARD & RACKS
  // ---------------------------------------------
  createRack: (rackData) => {
    const rackCode = rackData.code?.trim().toUpperCase();
    const existing = get().racks.find(r => r.code === rackCode);
    if (existing) throw new Error(`Rack ${rackCode} already exists.`);

    const newRack = {
      id: `RCK-${Date.now()}`,
      code: rackCode,
      zone: rackData.zone || 'Stores Main Zone',
      shelf: rackData.shelf || 'S-1',
      bin: rackData.bin || 'B-1',
      category: rackData.category || 'General',
      barcode: rackCode,
      createdAt: new Date().toISOString()
    };

    get()._updateAndSave((state) => ({
      racks: [newRack, ...state.racks]
    }));
    return newRack;
  },

  receiveGoods: (receiptData) => {
    const isJobWork = receiptData.inwardType === 'JOB_WORK' || !!receiptData.jobWorkDcId;

    if (isJobWork) {
      const dc = (get().jobWorkDispatches || []).find(d => 
        d.id === receiptData.jobWorkDcId || 
        d.dcNumber === receiptData.jobWorkDcId ||
        d.id === receiptData.poId ||
        d.dcNumber === receiptData.poId
      );
      if (!dc) throw new Error('Job Work Delivery Challan (DC) not found.');

      const receivedQty = Number(receiptData.quantity || receiptData.returnedQty);
      if (!receivedQty || receivedQty <= 0) {
        throw new Error('Received quantity must be greater than zero.');
      }

      // Dispatched items from DC (outside went 3 items)
      const inputItems = (dc.lines && dc.lines.length > 0) ? dc.lines : (dc.items && dc.items.length > 0 ? dc.items : [
        { itemCode: 'SH-100', itemName: 'EN-8 Hardened Drive Shaft Blank', quantity: receivedQty },
        { itemCode: 'RT-100', itemName: 'Induction Rotor Core 100mm', quantity: receivedQty },
        { itemCode: 'CS-100', itemName: 'CI Impeller & Casing Raw Body', quantity: receivedQty }
      ]);

      // Returning assembled item (comes in 1 item)
      const itemCode = receiptData.outputItemCode || receiptData.itemCode || dc.targetOutputItemCode || 'SA-100';
      const itemName = receiptData.outputItemName || receiptData.itemName || dc.targetOutputItemName || 'Shaft with Rotor Sub-Assembly';
      const uom = receiptData.uom || dc.uom || 'NOS';
      const vendorName = dc.vendorName || dc.subcontractor || 'Apex Mechanical Works';
      const vendorCode = dc.vendorCode || dc.vendorId || 'VEN002';

      const currentEmp = get().currentEmployee;
      const grnIndex = get().grns.length + 1;
      const grnNumber = `GRN-${new Date().getFullYear()}-${String(grnIndex).padStart(4, '0')}`;
      const batchIndex = get().receiptBatches.length + 1;
      const batchNumber = `BATCH-JW-${String(batchIndex).padStart(3, '0')}`;
      const timestamp = new Date().toISOString();

      const newGRN = {
        id: `GRN-${Date.now()}`,
        grnNumber,
        source: 'JOB_WORK',
        grnType: 'JOB_WORK',
        linkedDcNo: dc.dcNumber,
        jwMoNumber: dc.jwMoNumber || receiptData.jobWorkMoNo || 'JW-MO-2026-0001',
        poNumber: dc.jwPoNumber || dc.jwMoNumber || dc.dcNumber,
        poId: dc.id,
        vendorId: dc.vendorId || vendorCode,
        vendorName,
        vendorCode,
        supplierInvoiceNo: receiptData.supplierInvoiceNo || `INV-JW-${Date.now().toString().slice(-4)}`,
        supplierDcNo: receiptData.supplierDcNo || `DC-IN-${Date.now().toString().slice(-4)}`,
        invoiceDate: receiptData.invoiceDate || timestamp.slice(0, 10),
        itemId: itemCode,
        itemCode,
        itemName,
        receivedQuantity: receivedQty,
        uom,
        batchNumber,
        status: 'PENDING_STORE_APPROVAL',
        qcStatus: 'AWAITING_STORE_APPROVAL',
        storeApprovalStatus: 'PENDING',
        approvalQueue: 'STORE_MANAGER',
        zone: 'QUARANTINE',
        rackLocation: receiptData.rackLocation || 'QUARANTINE-01',
        receivedBy: currentEmp ? currentEmp.name : 'Stores Inward Staff',
        receivedAt: timestamp,
        inputItems,
        remarks: receiptData.remarks || `Job Work consignment inward receipt against DC ${dc.dcNumber}`
      };

      const newBatch = {
        id: `BAT-${Date.now()}`,
        batchNumber,
        grnNumber,
        itemId: itemCode,
        itemCode,
        quantity: receivedQty,
        availableQuantity: receivedQty,
        uom,
        vendorName,
        receivedAt: timestamp
      };

      const newComponents = [];
      const newTransactions = [];
      const currentCompCount = get().componentIdentities.length;
      for (let i = 1; i <= receivedQty; i++) {
        const seqNumber = String(currentCompCount + i).padStart(6, '0');
        const serialId = `FT26-${itemCode}-${seqNumber}`;
        const comp = {
          id: `CMP-${Date.now()}-${i}`,
          componentId: serialId,
          itemId: itemCode,
          itemCode,
          itemName,
          batchNumber,
          grnNumber,
          grnId: newGRN.id,
          poNumber: dc.dcNumber,
          vendorName,
          receivedDate: timestamp.split('T')[0],
          qualityStatus: 'PENDING_STORE_APPROVAL',
          custodyLocation: newGRN.rackLocation,
          lifecycleStatus: 'RECEIVED',
          currentRack: newGRN.rackLocation,
          genealogy: {
            parents: inputItems.map(it => `${it.itemCode} (${it.quantity || 1} NOS)`),
            children: [],
            moReference: dc.jwMoNumber,
            jobWorkReference: dc.dcNumber
          }
        };
        newComponents.push(comp);

        newTransactions.push({
          id: `TX-${Date.now()}-${i}`,
          transactionId: `TX-INW-${Date.now()}-${i}`,
          materialId: serialId,
          batchId: batchNumber,
          quantity: 1,
          uom,
          sourceLocation: `Subcontractor: ${vendorName}`,
          destinationLocation: comp.currentRack,
          type: 'JOB_WORK_GOODS_RECEIPT',
          qualityState: 'PENDING_STORE_APPROVAL',
          lifecycleState: 'RECEIVED',
          employee: currentEmp ? currentEmp.name : 'Stores Inward Staff',
          timestamp,
          linkedDocument: `${grnNumber} (DC: ${dc.dcNumber}, MO: ${dc.jwMoNumber || '—'})`,
          remarks: `Inward receipt of assembled item against DC ${dc.dcNumber}. Input components: ${inputItems.map(l => l.itemCode).join(', ')}`
        });
      }

      // Create Job Work Return record
      const returnIndex = (get().jobWorkReturns || []).length + 1;
      const newJwReturn = {
        id: `JWR-${Date.now()}`,
        returnNumber: `JW-RET-2026-${String(returnIndex).padStart(4, '0')}`,
        dcNumber: dc.dcNumber,
        jwMoNumber: dc.jwMoNumber || receiptData.jobWorkMoNo || 'JW-MO-2026-0001',
        vendorName,
        outputItemCode: itemCode,
        outputItemName: itemName,
        returnedQuantity: receivedQty,
        acceptedCount: 0,
        rejectedCount: 0,
        uom,
        returnDate: timestamp.slice(0, 10),
        grnNumber,
        status: 'STORE_INWARD_PENDING_QC',
        reconciliationStatus: 'Awaiting Store & QC Inspection',
        rackLocation: receiptData.rackLocation || 'QUARANTINE-01'
      };

      get()._updateAndSave((state) => ({
        grns: [newGRN, ...state.grns],
        receiptBatches: [newBatch, ...state.receiptBatches],
        componentIdentities: [...newComponents, ...state.componentIdentities],
        jobWorkDispatches: (state.jobWorkDispatches || []).map(d => {
          if (d.id === dc.id || d.dcNumber === dc.dcNumber) {
            return {
              ...d,
              status: 'INWARDED_AT_STORES',
              returnedQuantity: (Number(d.returnedQuantity) || 0) + receivedQty,
              grnNumber,
              lastInwardAt: timestamp
            };
          }
          return d;
        }),
        jobWorkReturns: [newJwReturn, ...(state.jobWorkReturns || [])],
        jwManufacturingOrders: (state.jwManufacturingOrders || []).map(mo => {
          if (mo.id === dc.jwMoNumber || mo.moNumber === dc.jwMoNumber) {
            return {
              ...mo,
              status: 'INWARDED_AT_STORES',
              grnNumber
            };
          }
          return mo;
        }),
        transactions: [...newTransactions, ...state.transactions],
        notifications: [
          {
            id: `NOTIF-${Date.now()}`,
            department: 'Stores',
            targetRole: 'STORES_LEAD',
            title: 'Job Work Return GRN Awaiting Approval',
            message: `${newGRN.grnNumber} (DC ${dc.dcNumber}, ${itemCode} x ${receivedQty}) received. Requires Store Manager approval before IQC routing.`,
            timestamp,
            read: false
          },
          ...state.notifications
        ]
      }));

      return { grn: newGRN, batch: newBatch, components: newComponents };
    }

    const po = get().purchaseOrders.find(p => p.id === receiptData.poId || p.poNumber === receiptData.poId);
    if (!po) throw new Error('Purchase Order not found.');
    if (po.status !== 'APPROVED' && po.status !== 'SENT_TO_SUPPLIER' && po.status !== 'PARTIALLY_RECEIVED') {
      throw new Error(`PO cannot be received in status: ${po.status}`);
    }

    const firstLine = po.lines?.[0];
    const poTotalQty = Number(po.quantity) || Number(po.totalQuantity) || po.lines?.reduce((s, l) => s + (Number(l.orderedQty || l.quantity) || 0), 0) || 10;
    const poReceivedQty = Number(po.receivedQuantity) || 0;
    const poOutstandingQty = po.outstandingQuantity !== undefined ? Number(po.outstandingQuantity) : Math.max(0, poTotalQty - poReceivedQty);

    const receivedQty = Number(receiptData.quantity);
    if (!receivedQty || receivedQty <= 0) {
      throw new Error('Received quantity must be greater than zero.');
    }

    if (receivedQty > poOutstandingQty) {
      throw new Error(`Received quantity (${receivedQty}) exceeds outstanding contract balance (${poOutstandingQty}).`);
    }

    const itemCode = po.itemCode || po.primaryCode || firstLine?.itemCode || 'FT-1530-CAS';
    const itemName = po.itemName || po.primaryItem || firstLine?.itemName || 'Industrial Pump Component';
    const uom = po.uom || firstLine?.uom || 'NOS';
    const vendorName = po.vendorName || po.supplierName || 'Apex Mechanical Works';
    const vendorCode = po.vendorCode || po.supplierId || po.partnerId || 'VEN002';

    const currentEmp = get().currentEmployee;
    const item = get().items.find(i => i.id === po.itemId || (itemCode && ((i.code || i.item_code)?.toUpperCase() === itemCode.toUpperCase()))) || {
      id: po.itemId || firstLine?.itemId || 'ITM-GEN',
      code: itemCode,
      name: itemName,
      uom: uom,
      trackingType: 'INDIVIDUAL'
    };
    const isItemTraceable = item?.isTraceable !== undefined
      ? Boolean(item.isTraceable)
      : (item?.trackingType !== 'QUANTITY' && item?.trackingLevel !== 'Quantity');
    const trackingType = isItemTraceable ? (item?.trackingType || item?.traceabilityMode || 'INDIVIDUAL') : 'QUANTITY';

    const grnIndex = get().grns.length + 1;
    const grnNumber = `GRN-${new Date().getFullYear()}-${String(grnIndex).padStart(4, '0')}`;
    const batchIndex = get().receiptBatches.length + 1;
    const batchNumber = `BATCH-${String(batchIndex).padStart(3, '0')}`;
    const timestamp = new Date().toISOString();

    const newGRN = {
      id: `GRN-${Date.now()}`,
      grnNumber,
      poId: po.id,
      poNumber: po.poNumber,
      vendorId: po.vendorId || vendorCode,
      vendorName,
      vendorCode,
      supplierInvoiceNo: receiptData.supplierInvoiceNo || 'INV-TEMP',
      supplierDcNo: receiptData.supplierDcNo || 'DC-TEMP',
      invoiceDate: receiptData.invoiceDate || timestamp.slice(0, 10),
      itemId: po.itemId || firstLine?.itemId || 'ITM002',
      itemCode,
      itemName,
      receivedQuantity: receivedQty,
      uom,
      batchNumber,
      status: 'PENDING_STORE_APPROVAL',
      qcStatus: 'AWAITING_STORE_APPROVAL',
      storeApprovalStatus: 'PENDING',
      approvalQueue: 'STORE_MANAGER',
      zone: 'QUARANTINE',
      rackLocation: receiptData.rackLocation || 'QUARANTINE-01',
      receivedBy: currentEmp ? currentEmp.name : 'Stores Inward Staff',
      receivedAt: timestamp,
      remarks: receiptData.remarks || ''
    };

    const newBatch = {
      id: `BAT-${Date.now()}`,
      batchNumber,
      grnNumber,
      itemId: newGRN.itemId,
      itemCode,
      quantity: receivedQty,
      availableQuantity: receivedQty,
      uom,
      vendorName,
      receivedAt: timestamp
    };

    // Generate individual piece identities if INDIVIDUAL tracking
    const newComponents = [];
    const newTransactions = [];

    if (trackingType === 'INDIVIDUAL') {
      const currentCompCount = get().componentIdentities.length;
      for (let i = 1; i <= receivedQty; i++) {
        const seqNumber = String(currentCompCount + i).padStart(6, '0');
        const prefix = item?.serialPrefix ? item.serialPrefix.trim() : `FT-${itemCode.slice(-3)}`;
        const compId = `${prefix}-${seqNumber}`;

        const comp = {
          id: `CMP-${Date.now()}-${i}`,
          componentId: compId,
          itemId: newGRN.itemId,
          itemCode,
          itemName,
          vendorId: newGRN.vendorId,
          vendorName,
          poId: po.id,
          poNumber: po.poNumber,
          grnId: newGRN.id,
          grnNumber,
          batchNumber,
          supplierInvoice: newGRN.supplierInvoiceNo,
          supplierDc: newGRN.supplierDcNo,
          receivedDate: timestamp,
          // Three Independent Status Dimensions:
          qualityStatus: 'PENDING_STORE_APPROVAL',
          custodyLocation: newGRN.rackLocation,
          lifecycleStatus: 'RECEIVED',
          currentRack: newGRN.rackLocation,
          genealogy: {
            parents: [],
            children: [],
            moReference: null,
            jobWorkReference: null
          }
        };
        newComponents.push(comp);

        newTransactions.push({
          id: `TX-${Date.now()}-${i}`,
          transactionId: `TX-INW-${Date.now()}-${i}`,
          materialId: compId,
          batchId: batchNumber,
          quantity: 1,
          uom,
          sourceLocation: `Vendor: ${vendorName}`,
          destinationLocation: comp.currentRack,
          type: 'GOODS_RECEIPT',
          qualityState: 'PENDING_STORE_APPROVAL',
          lifecycleState: 'RECEIVED',
          employee: currentEmp ? currentEmp.name : 'Stores Inward Staff',
          timestamp,
          linkedDocument: `${grnNumber} (PO: ${po.poNumber})`,
          remarks: `Inward receipt of piece ${i}/${receivedQty} staged in Quarantine awaiting Store Manager approval`
        });
      }
    } else {
      // Non-individual batch tracking
      newTransactions.push({
        id: `TX-${Date.now()}`,
        transactionId: `TX-INW-${Date.now()}`,
        materialId: batchNumber,
        batchId: batchNumber,
        quantity: receivedQty,
        uom,
        sourceLocation: `Vendor: ${vendorName}`,
        destinationLocation: newGRN.rackLocation,
        type: 'GOODS_RECEIPT',
        qualityState: 'PENDING_STORE_APPROVAL',
        lifecycleState: 'RECEIVED',
        employee: currentEmp ? currentEmp.name : 'Stores Inward Staff',
        timestamp,
        linkedDocument: `${grnNumber} (PO: ${po.poNumber})`,
        remarks: `Inward batch receipt of ${receivedQty} ${uom} staged in Quarantine awaiting Store Manager approval`
      });
    }

    // Calculate new PO quantities
    const newReceivedTotal = poReceivedQty + receivedQty;
    const newOutstanding = Math.max(0, poTotalQty - newReceivedTotal);
    const updatedPoStatus = newOutstanding === 0 ? 'FULLY_RECEIVED' : 'PARTIALLY_RECEIVED';

    get()._updateAndSave((state) => ({
      grns: [newGRN, ...state.grns],
      receiptBatches: [newBatch, ...state.receiptBatches],
      componentIdentities: [...newComponents, ...state.componentIdentities],
      purchaseOrders: state.purchaseOrders.map(p => p.id === po.id ? {
        ...p,
        receivedQuantity: newReceivedTotal,
        outstandingQuantity: newOutstanding,
        status: updatedPoStatus
      } : p),
      transactions: [...newTransactions, ...state.transactions],
      notifications: [
        {
          id: `NOTIF-${Date.now()}`,
          department: 'Stores',
          targetRole: 'STORES_LEAD',
          title: 'GRN Awaiting Store Manager Approval',
          message: `${newGRN.grnNumber} (${newGRN.itemCode}, ${newGRN.receivedQuantity} ${newGRN.uom}) inwarded. Requires Store Manager sign-off before routing to IQC.`,
          timestamp,
          read: false
        },
        ...state.notifications
      ]
    }));

    return { grn: newGRN, batch: newBatch, components: newComponents };
  },

  approveGrnByStoreManager: (grnId, notes = '') => {
    const currentEmp = get().currentEmployee;
    const activeRole = get().activeRole;
    const timestamp = new Date().toISOString();
    let grn = get().grns.find(g => g.id === grnId || g.grnNumber === grnId);
    let jwReturn = (get().jobWorkReturns || []).find(r => r.id === grnId || r.returnNumber === grnId || r.grnNumber === grnId);

    if (!grn && !jwReturn) {
      throw new Error('GRN or Job Work Return record not found.');
    }

    const grnNumber = grn ? grn.grnNumber : (jwReturn.returnNumber || jwReturn.id);
    const isJobWork = !!jwReturn || (grn && (grn.source === 'JOB_WORK' || grn.inwardType === 'JOB_WORK' || !!grn.linkedDcNo));

    get()._updateAndSave((state) => {
      let updatedGrns = state.grns;
      if (grn) {
        updatedGrns = state.grns.map(g => {
          if (g.id === grn.id || g.grnNumber === grn.grnNumber) {
            return {
              ...g,
              status: 'QC_PENDING',
              qcStatus: 'QC_PENDING',
              storeApprovalStatus: 'APPROVED',
              approvedByStoreManager: currentEmp?.name || activeRole || 'Stores Manager',
              storeApprovedAt: timestamp,
              approvalNotes: notes
            };
          }
          return g;
        });
      } else if (jwReturn) {
        // If it was only in jobWorkReturns, register it into grns as a QC_PENDING Job Work GRN
        const newJwGrn = {
          id: jwReturn.id,
          grnNumber: jwReturn.returnNumber || jwReturn.id,
          poNumber: jwReturn.dcNumber || jwReturn.jwMoNumber || 'DC-OUT',
          linkedDcNo: jwReturn.dcNumber,
          jwMoNumber: jwReturn.jwMoNumber,
          inwardType: 'JOB_WORK',
          isJobWork: true,
          source: 'JOB_WORK',
          vendorName: jwReturn.vendorName || 'Apex Mechanical Works',
          vendorCode: jwReturn.vendorId || 'VEN002',
          itemCode: jwReturn.outputItemCode || 'SA-100',
          itemName: jwReturn.outputItemName || 'Shaft with Rotor Sub-Assembly',
          receivedQuantity: Number(jwReturn.returnedQuantity || jwReturn.sentQuantity || 10),
          uom: jwReturn.uom || 'NOS',
          batchNumber: `BATCH-JW-${(jwReturn.returnNumber || '').slice(-4)}`,
          supplierDcNo: jwReturn.supplierDcIn || jwReturn.dcNumber || 'DC-RET-01',
          supplierInvoiceNo: jwReturn.supplierInvoiceNo || 'INV-01',
          rackLocation: jwReturn.rackLocation || 'QUARANTINE-01',
          status: 'QC_PENDING',
          qcStatus: 'QC_PENDING',
          storeApprovalStatus: 'APPROVED',
          approvedByStoreManager: currentEmp?.name || activeRole || 'Stores Manager',
          storeApprovedAt: timestamp,
          approvalNotes: notes,
          receivedAt: timestamp,
          inwardDate: jwReturn.returnDate || timestamp.slice(0, 10),
          inputItems: [
            { itemCode: 'SH-100', itemName: 'EN-8 Hardened Drive Shaft Blank', quantity: jwReturn.returnedQuantity || 10 },
            { itemCode: 'RT-100', itemName: 'Induction Rotor Core 100mm', quantity: jwReturn.returnedQuantity || 10 },
            { itemCode: 'CS-100', itemName: 'CI Impeller & Casing Raw Body', quantity: jwReturn.returnedQuantity || 10 }
          ]
        };
        updatedGrns = [newJwGrn, ...state.grns];
      }

      const updatedJwReturns = (state.jobWorkReturns || []).map(r => {
        if (r.id === grnId || r.returnNumber === grnNumber || r.grnNumber === grnNumber || (grn && grn.linkedDcNo && r.dcNumber === grn.linkedDcNo)) {
          return {
            ...r,
            status: 'QC_PENDING',
            reconciliationStatus: 'QC_PENDING',
            storeApprovedAt: timestamp,
            storeApprovedBy: currentEmp?.name || activeRole || 'Stores Manager'
          };
        }
        return r;
      });

      return {
        grns: updatedGrns,
        jobWorkReturns: updatedJwReturns,
        componentIdentities: (state.componentIdentities || []).map(c => {
          if (c.grnId === grnId || c.grnNumber === grnNumber || (grn && (c.grnId === grn.id || c.grnNumber === grn.grnNumber))) {
            return {
              ...c,
              qualityStatus: 'QC_PENDING',
              isJobWork: isJobWork || c.isJobWork,
              origin: isJobWork ? 'JOB_WORK' : (c.origin || 'PURCHASE_ORDER')
            };
          }
          return c;
        }),
        notifications: [
          {
            id: `NOTIF-${Date.now()}`,
            department: 'Quality',
            targetRole: 'QC_INSPECTOR',
            title: `${isJobWork ? 'Job Work Return' : 'Supplier'} GRN Approved: Staged for IQC`,
            message: `${grnNumber} approved by Store Manager. Routed to Quality IQC inspection queue.`,
            timestamp,
            read: false,
            type: 'SUCCESS'
          },
          ...(state.notifications || [])
        ]
      };
    });

    return { grnNumber, status: 'QC_PENDING' };
  },

  rejectGrnByStoreManager: (grnId, rejectionReason = 'Consignment rejected during Store Manager verification') => {
    const currentEmp = get().currentEmployee;
    const activeRole = get().activeRole;
    const timestamp = new Date().toISOString();
    let grn = get().grns.find(g => g.id === grnId || g.grnNumber === grnId);
    let jwReturn = (get().jobWorkReturns || []).find(r => r.id === grnId || r.returnNumber === grnId || r.grnNumber === grnId);

    if (!grn && !jwReturn) throw new Error('GRN or Job Work Return not found.');
    const grnNumber = grn ? grn.grnNumber : (jwReturn.returnNumber || jwReturn.id);

    get()._updateAndSave((state) => ({
      grns: state.grns.map(g => {
        if (g.id === grnId || g.grnNumber === grnNumber) {
          return {
            ...g,
            status: 'REJECTED',
            qcStatus: 'STORE_REJECTED',
            storeApprovalStatus: 'REJECTED',
            rejectionReason,
            rejectedBy: currentEmp?.name || activeRole || 'Stores Manager',
            rejectedAt: timestamp
          };
        }
        return g;
      }),
      jobWorkReturns: (state.jobWorkReturns || []).map(r => {
        if (r.id === grnId || r.returnNumber === grnNumber || r.grnNumber === grnNumber) {
          return {
            ...r,
            status: 'REJECTED',
            reconciliationStatus: 'STORE_REJECTED',
            rejectionReason
          };
        }
        return r;
      }),
      componentIdentities: (state.componentIdentities || []).map(c => {
        if (c.grnId === grnId || c.grnNumber === grnNumber) {
          return {
            ...c,
            qualityStatus: 'REJECTED'
          };
        }
        return c;
      }),
      notifications: [
        {
          id: `NOTIF-${Date.now()}`,
          department: 'Stores',
          targetRole: 'STORES_LEAD',
          title: `GRN Rejected by Store Manager`,
          message: `${grnNumber} rejected: ${rejectionReason}`,
          timestamp,
          read: false,
          type: 'WARNING'
        },
        ...(state.notifications || [])
      ]
    }));

    return { grnNumber, status: 'REJECTED' };
  },

  deleteGrn: (grnId, reason = 'Archived by Stores/Engineering Manager') => {
    const currentEmp = get().currentEmployee;
    const timestamp = new Date().toISOString();
    const grn = get().grns.find(g => g.id === grnId || g.grnNumber === grnId);
    if (!grn) throw new Error('GRN not found.');

    const deletedRecord = {
      ...grn,
      status: 'DELETED',
      deletedAt: timestamp,
      deletedBy: currentEmp?.name || 'Authorized Manager',
      deletionReason: reason,
      previousStatus: grn.status
    };

    get()._updateAndSave((state) => ({
      grns: (state.grns || []).filter(g => g.id !== grn.id && g.grnNumber !== grn.grnNumber),
      deletedGrns: [deletedRecord, ...(state.deletedGrns || [])]
    }));

    return { grnNumber: grn.grnNumber };
  },

  restoreGrn: (grnId) => {
    const deletedGrn = (get().deletedGrns || []).find(g => g.id === grnId || g.grnNumber === grnId);
    if (!deletedGrn) throw new Error('Deleted GRN not found.');

    const restoredGrn = {
      ...deletedGrn,
      status: deletedGrn.previousStatus || 'PENDING_STORE_APPROVAL',
      deletedAt: null,
      deletedBy: null,
      deletionReason: null
    };

    get()._updateAndSave((state) => ({
      deletedGrns: (state.deletedGrns || []).filter(g => g.id !== deletedGrn.id && g.grnNumber !== deletedGrn.grnNumber),
      grns: [restoredGrn, ...(state.grns || [])]
    }));

    return { grnNumber: restoredGrn.grnNumber };
  },

  qcInspectGRN: ({ grnId, result, rackLocation, shelf, bin, defectReason, remarks, inspectorName }) => {
    let grn = get().grns.find(g => g.id === grnId || g.grnNumber === grnId);
    let jwReturn = null;
    let isJobWork = false;

    if (!grn) {
      jwReturn = (get().jobWorkReturns || []).find(r => r.id === grnId || r.returnNumber === grnId);
      if (jwReturn) {
        isJobWork = true;
        grn = {
          id: jwReturn.id,
          grnNumber: jwReturn.returnNumber,
          poNumber: jwReturn.dcNumber || jwReturn.jwMoNumber || 'JW-DC-2026-0003',
          itemCode: jwReturn.outputItemCode || 'FT-IMP-01',
          itemName: jwReturn.outputItemName || 'Precision CNC Milled Impeller',
          batchNumber: `BATCH-JW-${(jwReturn.returnNumber || '').slice(-4)}`,
          vendorName: jwReturn.vendorName || 'Apex Mechanical Works',
          receivedQuantity: Number(jwReturn.returnedQuantity || 8),
          uom: jwReturn.uom || 'NOS',
          status: 'QC_PENDING',
          source: 'JOB_WORK',
          rackLocation: jwReturn.rackLocation || 'STAGING-INWARD'
        };
      }
    }

    if (!grn) throw new Error('Consignment record (GRN / Job Work Return) not found.');

    const timestamp = new Date().toISOString();
    const currentEmp = get().currentEmployee;
    const inspector = inspectorName || (currentEmp ? currentEmp.name : 'Suresh Kumar (QC Inspector)');
    const isOkst = result === 'OKST' || result === 'APPROVED';
    const newStatus = isOkst ? 'APPROVED' : 'REJECTED';
    const assignedRack = rackLocation || (isOkst ? 'STAGING-IQC-CLEARED' : 'RED-BIN-01');
    const assignedShelf = shelf || (isOkst ? 'STAGING' : 'R-1');
    const assignedBin = bin || (isOkst ? 'INWARD-BAY' : 'RB-1');
    const targetZone = isOkst ? 'STORES' : 'REDBIN';

    // 1. Create QC Inspection Record
    const newQcRecord = {
      id: `QC-${Date.now()}`,
      inspectionNumber: `QC-INS-${String(get().qcInspections.length + 1).padStart(4, '0')}`,
      grnId: grn.id,
      grnNumber: grn.grnNumber,
      poNumber: grn.poNumber,
      itemCode: grn.itemCode,
      itemName: grn.itemName,
      batchNumber: grn.batchNumber,
      vendorName: grn.vendorName,
      result: isOkst ? 'OKST' : 'RJST',
      inspectedQuantity: grn.receivedQuantity,
      acceptedQuantity: isOkst ? grn.receivedQuantity : 0,
      rejectedQuantity: isOkst ? 0 : grn.receivedQuantity,
      assignedRack,
      assignedShelf,
      assignedBin,
      targetZone,
      defectReason: isOkst ? '' : (defectReason || 'Dimensional out of tolerance / visual flaw'),
      inspector,
      inspectedAt: timestamp,
      remarks: remarks || (isOkst ? '100% dimensions conforming. Cleared for putaway in Stores.' : 'Dimensional or surface defect. Segregated in Red Bin.')
    };

    // 2. Double-entry transaction: QUARANTINE -> STORES or QUARANTINE -> REDBIN
    const newTx = {
      id: `TX-${Date.now()}`,
      transactionId: `TX-QC-${Date.now()}`,
      materialId: grn.batchNumber || grn.grnNumber,
      batchId: grn.batchNumber,
      quantity: grn.receivedQuantity,
      uom: grn.uom || 'NOS',
      sourceLocation: 'QUARANTINE',
      destinationLocation: assignedRack,
      type: isOkst ? 'QC_RELEASE_OKST' : 'QC_REJECT_RJST',
      qualityState: isOkst ? 'OKST' : 'RJST',
      lifecycleState: isOkst ? 'STORED' : 'QUARANTINE_REDBIN',
      employee: inspector,
      timestamp,
      linkedDocument: `${grn.grnNumber} (PO: ${grn.poNumber})`,
      remarks: isOkst ? `Putaway to rack ${assignedRack}` : `Moved to Red Bin ${assignedRack}: ${defectReason || 'Defective'}`
    };

    const isJobWorkRecord = isJobWork || grn.source === 'JOB_WORK' || grn.inwardType === 'JOB_WORK' || !!grn.linkedDcNo;

    // 3. Update related componentIdentities
    let updatedComponents = get().componentIdentities.map(c => {
      if (c.grnNumber === grn.grnNumber || c.grnId === grn.id || c.batchNumber === grn.batchNumber) {
        return {
          ...c,
          qualityStatus: isOkst ? 'OKST' : 'RJST',
          custodyLocation: assignedRack,
          shelf: assignedShelf,
          bin: assignedBin,
          binLocation: `${assignedRack} / ${assignedShelf} / ${assignedBin}`,
          lifecycleStatus: isOkst ? 'STORED' : 'BLOCKED',
          currentRack: assignedRack,
          qcRecordId: newQcRecord.id,
          origin: isJobWorkRecord ? 'JOB_WORK' : (c.origin || 'PURCHASE_ORDER'),
          isJobWork: isJobWorkRecord || c.isJobWork,
          linkedDcNo: isJobWorkRecord ? (grn.linkedDcNo || grn.poNumber) : c.linkedDcNo
        };
      }
      return c;
    });

    if (isOkst) {
      const hasMatchingPieces = updatedComponents.some(c => c.grnNumber === grn.grnNumber || c.grnId === grn.id);
      if (!hasMatchingPieces) {
        const pieceCount = Math.min(Number(grn.receivedQuantity) || 1, 10);
        const newPieces = Array.from({ length: pieceCount }, (_, idx) => {
          const serialId = `PIECE-${grn.itemCode}-${(grn.batchNumber || 'B01')}-${String(idx + 1).padStart(3, '0')}`;
          return {
            id: `CMP-${Date.now()}-${idx}`,
            componentId: serialId,
            itemId: grn.itemId || grn.itemCode,
            itemCode: grn.itemCode,
            itemName: grn.itemName,
            batchNumber: grn.batchNumber || 'BATCH-001',
            grnNumber: grn.grnNumber,
            grnId: grn.id,
            poNumber: grn.poNumber,
            vendorName: grn.vendorName,
            receivedDate: timestamp.split('T')[0],
            qualityStatus: 'OKST',
            custodyLocation: assignedRack,
            shelf: assignedShelf,
            bin: assignedBin,
            binLocation: `${assignedRack} / ${assignedShelf} / ${assignedBin}`,
            lifecycleStatus: 'STORED',
            currentRack: assignedRack,
            qrBarcode: `2D-DM-${serialId}`,
            qcRecordId: newQcRecord.id,
            origin: isJobWorkRecord ? 'JOB_WORK' : 'PURCHASE_ORDER',
            isJobWork: isJobWorkRecord,
            linkedDcNo: isJobWorkRecord ? (grn.linkedDcNo || grn.poNumber) : undefined
          };
        });
        updatedComponents = [...newPieces, ...updatedComponents];
      }
    }

    // 4. Update GRN
    const updatedGrns = get().grns.map(g => {
      if (g.id === grn.id || g.grnNumber === grn.grnNumber) {
        return {
          ...g,
          status: newStatus,
          qcStatus: isOkst ? 'OKST' : 'RJST',
          rackLocation: assignedRack,
          assignedRack: assignedRack,
          targetRack: assignedRack,
          shelf: assignedShelf,
          bin: assignedBin,
          binLocation: `${assignedRack} / ${assignedShelf} / ${assignedBin}`,
          zone: targetZone,
          inspectedAt: timestamp,
          inspectedBy: inspector,
          defectReason: isOkst ? '' : defectReason,
          qcRecordId: newQcRecord.id
        };
      }
      return g;
    });

    // 5. Create OKST Release or RJST Record
    let newOkstRelease = null;
    let newRjstRecord = null;
    if (isOkst) {
      newOkstRelease = {
        id: `OKST-${Date.now()}`,
        okst_release_id: `OKST-${Date.now()}`,
        release_no: `OKST-2026-${String((get().okstReleases || []).length + 1).padStart(4, '0')}`,
        releaseNo: `OKST-2026-${String((get().okstReleases || []).length + 1).padStart(4, '0')}`,
        qc_inspection_id: newQcRecord.id,
        grn_id: grn.id,
        grn_no: grn.grnNumber,
        item_id: grn.itemId || grn.itemCode,
        item_code: grn.itemCode,
        itemCode: grn.itemCode,
        item_name: grn.itemName,
        itemName: grn.itemName,
        released_qty: grn.receivedQuantity,
        releasedQuantity: grn.receivedQuantity,
        uom: grn.uom || 'NOS',
        release_location: assignedRack,
        releaseLocation: assignedRack,
        release_date: timestamp.split('T')[0],
        released_by: inspector,
        status: 'APPROVED',
        release_status: 'Released',
        origin: isJobWorkRecord ? 'JOB_WORK' : 'PURCHASE_ORDER',
        isJobWork: isJobWorkRecord,
        linkedDcNo: isJobWorkRecord ? (grn.linkedDcNo || grn.poNumber) : undefined
      };
    } else {
      newRjstRecord = {
        id: `RJST-${Date.now()}`,
        rjst_id: `RJST-${Date.now()}`,
        rjst_no: `RJST-2026-${String((get().rjstRecords || []).length + 1).padStart(4, '0')}`,
        qc_inspection_id: newQcRecord.id,
        grn_id: grn.id,
        grn_no: grn.grnNumber,
        item_id: grn.itemId || grn.itemCode,
        item_code: grn.itemCode,
        item_name: grn.itemName,
        rejected_qty: grn.receivedQuantity,
        uom: grn.uom || 'NOS',
        quarantine_rack: assignedRack,
        defect_reason: defectReason || 'Dimensional out of tolerance',
        status: 'QUARANTINE_REDBIN',
        disposition: 'PENDING_VENDOR_RETURN',
        origin: isJobWorkRecord ? 'JOB_WORK' : 'PURCHASE_ORDER',
        isJobWork: isJobWorkRecord
      };
    }

    // 6. Post Immutable Stock Ledger Entry
    const currentBalance = (get().stockLedger?.length > 0 ? (get().stockLedger[0].balance_qty || 100) : 100);
    const newStockLedgerEntry = {
      ledger_id: `SL-${Date.now()}`,
      id: `SL-${Date.now()}`,
      date: timestamp,
      item_code: grn.itemCode,
      item_name: grn.itemName,
      transaction_type: isOkst ? 'QC_RELEASE_OKST' : 'DEFECT_QUARANTINE_RJST',
      reference_doc: `${grn.grnNumber} (PO: ${grn.poNumber})`,
      from_location: 'QUARANTINE',
      to_location: assignedRack,
      qty_in: isOkst ? grn.receivedQuantity : 0,
      qty_out: isOkst ? 0 : grn.receivedQuantity,
      balance_qty: isOkst ? currentBalance + grn.receivedQuantity : currentBalance,
      recorded_by: inspector,
      origin: isJobWorkRecord ? 'JOB_WORK' : 'PURCHASE_ORDER',
      is_job_work: isJobWorkRecord
    };

    get()._updateAndSave((state) => {
      // Ensure assigned rack exists in state.racks
      const rackExists = (state.racks || []).some(r => r.code === assignedRack || r.id === assignedRack);
      const isRedRack = (assignedRack || '').toUpperCase().includes('RED') || (assignedRack || '').toUpperCase().includes('Q01');
      const updatedRacks = rackExists ? (state.racks || []) : [
        {
          id: `RCK-${Date.now()}`,
          code: assignedRack,
          zone: isRedRack ? 'Quarantine Red Bin Area' : (isJobWorkRecord ? 'Job Work Finished Bay' : 'Stores Main Bay'),
          shelf: 'S-1',
          bin: 'B-1',
          category: isRedRack ? 'Rejected Inward Material (RJST)' : `${grn.itemName || 'Mechanical Parts'}`,
          barcode: `LOC-${assignedRack}`
        },
        ...(state.racks || [])
      ];

      // Update items master stock and primary rack
      const updatedItems = (state.items || []).map(it => {
        if (it.code === grn.itemCode || it.item_code === grn.itemCode || it.id === grn.itemId) {
          const qty = Number(grn.receivedQuantity) || 1;
          return {
            ...it,
            currentStock: isOkst ? (Number(it.currentStock || 0) + qty) : Number(it.currentStock || 0),
            okstQty: isOkst ? (Number(it.okstQty || 0) + qty) : Number(it.okstQty || 0),
            rjstQty: !isOkst ? (Number(it.rjstQty || 0) + qty) : Number(it.rjstQty || 0),
            assignedRack: isOkst ? assignedRack : (it.assignedRack || assignedRack),
            redBinRack: !isOkst ? assignedRack : (it.redBinRack || assignedRack)
          };
        }
        return it;
      });

      return {
      racks: updatedRacks,
      items: updatedItems,
      qcInspections: [newQcRecord, ...state.qcInspections],
      grns: updatedGrns,
      jobWorkReturns: isJobWorkRecord
        ? (state.jobWorkReturns || []).map(r => (r.id === grn.id || r.returnNumber === grn.grnNumber || r.grnNumber === grn.grnNumber || (grn.linkedDcNo && r.dcNumber === grn.linkedDcNo)) ? {
            ...r,
            status: isOkst ? 'OKST' : 'RJST',
            acceptedCount: isOkst ? grn.receivedQuantity : 0,
            acceptedQuantity: isOkst ? grn.receivedQuantity : 0,
            rejectedCount: isOkst ? 0 : grn.receivedQuantity,
            rejectedQuantity: isOkst ? 0 : grn.receivedQuantity,
            reconciliationStatus: isOkst ? 'Reconciled OKST' : 'Rejected / Red Bin',
            inspectedBy: inspector,
            inspectionDate: timestamp,
            defectReason: isOkst ? '' : defectReason,
            assignedRack: assignedRack,
            rackLocation: assignedRack,
            targetRack: assignedRack,
            rackAssigned: assignedRack,
            returnedPieces: (r.returnedPieces && r.returnedPieces.length > 0)
              ? r.returnedPieces.map(p => ({
                  ...p,
                  result: isOkst ? 'OKST' : 'RJST',
                  rackAssigned: assignedRack,
                  assignedRack: assignedRack,
                  putawayDone: true
                }))
              : Array.from({ length: Math.min(Number(grn.receivedQuantity) || 1, 10) }, (_, pIdx) => ({
                  serial: `FT26-${grn.itemCode}-${(grn.batchNumber || 'B01')}-${String(pIdx + 1).padStart(3, '0')}`,
                  result: isOkst ? 'OKST' : 'RJST',
                  rackAssigned: assignedRack,
                  assignedRack: assignedRack,
                  putawayDone: true
                }))
          } : r)
        : (state.jobWorkReturns || []),
      jobWorkDispatches: isJobWorkRecord
        ? (state.jobWorkDispatches || []).map(d => {
            if (d.dcNumber === grn.linkedDcNo || d.id === grn.poId || d.grnNumber === grn.grnNumber) {
              return {
                ...d,
                status: isOkst ? 'CLOSED' : 'QC_REJECTED',
                acceptedQuantity: isOkst ? grn.receivedQuantity : 0,
                qcStatus: isOkst ? 'OKST' : 'RJST',
                qcApprovedAt: timestamp
              };
            }
            return d;
          })
        : (state.jobWorkDispatches || []),
      jwManufacturingOrders: isJobWorkRecord
        ? (state.jwManufacturingOrders || []).map(mo => {
            if (mo.moNumber === grn.jwMoNumber || mo.id === grn.jwMoNumber || mo.grnNumber === grn.grnNumber) {
              return {
                ...mo,
                status: isOkst ? 'COMPLETED' : 'QC_REJECTED',
                completedQuantity: isOkst ? grn.receivedQuantity : 0,
                qcStatus: isOkst ? 'OKST' : 'RJST'
              };
            }
            return mo;
          })
        : (state.jwManufacturingOrders || []),
      genealogies: (isOkst && isJobWorkRecord) ? [
        {
          id: `GEN-${Date.now()}`,
          outputSerial: `SA-${(grn.grnNumber || '').slice(-4)}-01`,
          itemCode: grn.itemCode || 'SA-100',
          mo: grn.jwMoNumber || grn.linkedDcNo || 'JW-MO-2026-0001',
          assembledAt: timestamp.slice(0, 10),
          status: 'OKST',
          targetRack: assignedRack,
          parents: (grn.inputItems || []).map(l => `${l.itemCode} (${l.quantity || 1} NOS)`)
        },
        ...(state.genealogies || [])
      ] : (state.genealogies || []),
      componentIdentities: updatedComponents,
      transactions: [newTx, ...state.transactions],
      okstReleases: isOkst ? [newOkstRelease, ...(state.okstReleases || [])] : (state.okstReleases || []),
      rjstRecords: !isOkst ? [newRjstRecord, ...(state.rjstRecords || [])] : (state.rjstRecords || []),
      stockLedger: [newStockLedgerEntry, ...(state.stockLedger || [])],
      notifications: [
        {
          id: `NOTIF-${Date.now()}`,
          department: isOkst ? 'Stores' : 'Stores',
          targetRole: isOkst ? 'STORES_INWARD' : 'STORES_HEAD',
          title: isOkst ? `GRN ${grn.grnNumber} Approved (OKST)` : `GRN ${grn.grnNumber} Rejected (RJST)`,
          message: isOkst 
            ? `${grn.receivedQuantity} ${grn.uom} of ${grn.itemCode} released to ${assignedRack}` 
            : `${grn.receivedQuantity} ${grn.uom} of ${grn.itemCode} quarantined at ${assignedRack}: ${defectReason}`,
          timestamp,
          read: false
        },
        ...state.notifications
      ]
    };
  });

    return { qcRecord: newQcRecord, grn: updatedGrns.find(g => g.id === grn.id), okstRelease: newOkstRelease, rjstRecord: newRjstRecord };
  },

  createStockAdjustment: ({ itemCode, itemName, rackLocation, systemQuantity, physicalQuantity, reason, remarks }) => {
    const timestamp = new Date().toISOString();
    const currentEmp = get().currentEmployee;
    const author = currentEmp ? currentEmp.name : 'Raghavan Pillai (Stores Manager)';
    const sysQty = Number(systemQuantity) || 0;
    const physQty = Number(physicalQuantity) || 0;
    const variance = physQty - sysQty;

    const newSA = {
      id: `SA-${Date.now()}`,
      adjustment_id: `SA${String((get().stockAdjustments || []).length + 1).padStart(4, '0')}`,
      adjustment_no: `SA-2026-${String((get().stockAdjustments || []).length + 1).padStart(4, '0')}`,
      adjustmentNo: `SA-2026-${String((get().stockAdjustments || []).length + 1).padStart(4, '0')}`,
      date: timestamp.split('T')[0],
      item_code: itemCode,
      itemCode,
      item_name: itemName,
      itemName,
      rack_location: rackLocation || 'RACK-01-A',
      rackLocation: rackLocation || 'RACK-01-A',
      system_qty: sysQty,
      systemQuantity: sysQty,
      physical_qty: physQty,
      physicalQuantity: physQty,
      variance_qty: variance,
      varianceQuantity: variance,
      reason: reason || 'Physical cycle count variance',
      remarks: remarks || '',
      status: 'APPROVED',
      approved_by: author,
      approvedAt: timestamp
    };

    const newTx = {
      id: `TX-${Date.now()}`,
      transactionId: `TX-SA-${Date.now()}`,
      materialId: itemCode,
      quantity: Math.abs(variance),
      uom: 'NOS',
      sourceLocation: variance < 0 ? (rackLocation || 'RACK-01-A') : 'ADJUSTMENT_ACCOUNT',
      destinationLocation: variance > 0 ? (rackLocation || 'RACK-01-A') : 'ADJUSTMENT_ACCOUNT',
      type: variance >= 0 ? 'STOCK_ADJUSTMENT_SURPLUS' : 'STOCK_ADJUSTMENT_SHORTAGE',
      qualityState: 'OKST',
      lifecycleState: 'STORED',
      employee: author,
      timestamp,
      linkedDocument: newSA.adjustment_no,
      remarks: `Cycle count adjustment: ${variance >= 0 ? '+' : ''}${variance} ${itemCode}`
    };

    const newLedgerEntry = {
      ledger_id: `SL-${Date.now()}`,
      id: `SL-${Date.now()}`,
      date: timestamp,
      item_code: itemCode,
      item_name: itemName,
      transaction_type: 'STOCK_ADJUSTMENT',
      reference_doc: newSA.adjustment_no,
      from_location: variance < 0 ? (rackLocation || 'RACK-01-A') : 'SYSTEM_RECONCILIATION',
      to_location: variance > 0 ? (rackLocation || 'RACK-01-A') : 'SYSTEM_RECONCILIATION',
      qty_in: variance > 0 ? variance : 0,
      qty_out: variance < 0 ? Math.abs(variance) : 0,
      balance_qty: physQty,
      recorded_by: author
    };

    get()._updateAndSave((state) => ({
      stockAdjustments: [newSA, ...(state.stockAdjustments || [])],
      items: (state.items || []).map((it) => {
        const itCode = String(it.code || it.item_code || '').toUpperCase();
        if (itCode !== String(itemCode || '').toUpperCase()) return it;
        return hydrateItemMrpFields({
          ...it,
          currentStock: Math.max(0, physQty),
          okstQty: Math.max(0, physQty),
          ...(rackLocation ? { rackLocation, assignedRack: rackLocation } : {})
        });
      }),
      transactions: [newTx, ...state.transactions],
      stockLedger: [newLedgerEntry, ...(state.stockLedger || [])]
    }));

    return newSA;
  },

  // ---------------------------------------------
  // DEPARTMENT 4: QUALITY CONTROL
  // ---------------------------------------------
  inspectComponent: (inspectionData) => {
    const { componentId, result, measuredValues, defectReason, sampleQuantity, targetLocation, remarks } = inspectionData;
    const currentEmp = get().currentEmployee;
    const timestamp = new Date().toISOString();

    const comp = get().componentIdentities.find(c => c.componentId === componentId);
    if (!comp) throw new Error(`Component ${componentId} not found.`);

    const isOkst = result === 'OKST' || result === 'APPROVED';
    const newQualityStatus = isOkst ? 'OKST' : 'RJST';
    const assignedRack = targetLocation || (isOkst ? (comp.currentRack || 'RCK-A-01') : 'RED-BIN-01');
    const assignedShelf = inspectionData.shelf || comp.shelf || (isOkst ? 'S-1' : 'R-1');
    const assignedBin = inspectionData.bin || comp.bin || (isOkst ? 'B-1' : 'RB-1');
    const targetZone = isOkst ? 'STORES' : 'REDBIN';
    const newLifecycle = isOkst ? 'STORED' : 'BLOCKED';

    const inspector = currentEmp ? currentEmp.name : 'Suresh Kumar (QC Inspector)';

    const newInspection = {
      id: `QC-${Date.now()}`,
      inspectionNumber: `QC-INS-${String(get().qcInspections.length + 1).padStart(4, '0')}`,
      componentId,
      itemCode: comp.itemCode,
      itemName: comp.itemName,
      batchNumber: comp.batchNumber,
      vendorName: comp.vendorName,
      result: newQualityStatus,
      measuredValues: measuredValues || {},
      defectReason: !isOkst ? (defectReason || 'Dimensional out of tolerance / visual flaw') : '',
      sampleQuantity: sampleQuantity || 1,
      assignedRack,
      assignedShelf,
      assignedBin,
      targetZone,
      inspector,
      inspectorId: currentEmp ? currentEmp.id : null,
      inspectedAt: timestamp,
      remarks: remarks || (isOkst ? '100% dimensions and physical tolerances conforming.' : 'Defective lot. Segregated into Red Bin quarantine.')
    };

    const newTx = {
      id: `TX-${Date.now()}`,
      transactionId: `TX-QC-${Date.now()}`,
      materialId: componentId,
      batchId: comp.batchNumber,
      quantity: sampleQuantity || 1,
      uom: comp.uom || 'NOS',
      sourceLocation: comp.custodyLocation || 'QUARANTINE',
      destinationLocation: assignedRack,
      type: isOkst ? 'QC_RELEASE_OKST' : 'QC_REJECT_RJST',
      qualityState: newQualityStatus,
      lifecycleState: newLifecycle,
      employee: inspector,
      timestamp,
      linkedDocument: newInspection.inspectionNumber,
      remarks: isOkst ? `Putaway to rack ${assignedRack}` : `Moved to Red Bin ${assignedRack}: ${defectReason || 'Defective'}`
    };

    // Find parent GRN to synchronize inward status & putaway location with Inventory
    const matchingGrn = get().grns.find(g => 
      (g.grnNumber && g.grnNumber === comp.grnNumber) || 
      (g.batchNumber && g.batchNumber === comp.batchNumber) ||
      (g.id && g.id === comp.grnId)
    );

    // Build OKST Release or RJST Record for live ledger reconciliation
    let newOkstRelease = null;
    let newRjstRecord = null;
    if (isOkst) {
      newOkstRelease = {
        id: `OKST-${Date.now()}`,
        okst_release_id: `OKST-${Date.now()}`,
        release_no: `OKST-2026-${String((get().okstReleases || []).length + 1).padStart(4, '0')}`,
        releaseNo: `OKST-2026-${String((get().okstReleases || []).length + 1).padStart(4, '0')}`,
        qc_inspection_id: newInspection.id,
        grn_id: matchingGrn?.id || comp.grnId || 'GRN-MANUAL',
        grn_no: matchingGrn?.grnNumber || comp.grnNumber || 'GRN-MANUAL',
        item_id: comp.itemId || comp.itemCode,
        item_code: comp.itemCode,
        itemCode: comp.itemCode,
        item_name: comp.itemName,
        itemName: comp.itemName,
        released_qty: sampleQuantity || 1,
        releasedQuantity: sampleQuantity || 1,
        uom: comp.uom || 'NOS',
        release_location: assignedRack,
        releaseLocation: assignedRack,
        release_date: timestamp.split('T')[0],
        released_by: inspector,
        status: 'APPROVED',
        release_status: 'Released'
      };
    } else {
      newRjstRecord = {
        id: `RJST-${Date.now()}`,
        rjst_id: `RJST-${Date.now()}`,
        rjst_no: `RJST-2026-${String((get().rjstRecords || []).length + 1).padStart(4, '0')}`,
        qc_inspection_id: newInspection.id,
        grn_id: matchingGrn?.id || comp.grnId || 'GRN-MANUAL',
        grn_no: matchingGrn?.grnNumber || comp.grnNumber || 'GRN-MANUAL',
        item_id: comp.itemId || comp.itemCode,
        item_code: comp.itemCode,
        item_name: comp.itemName,
        rejected_qty: sampleQuantity || 1,
        uom: comp.uom || 'NOS',
        quarantine_rack: assignedRack,
        defect_reason: defectReason || 'Dimensional out of tolerance',
        status: 'QUARANTINE_REDBIN',
        disposition: 'PENDING_VENDOR_RETURN'
      };
    }

    // Post to Immutable Stock Ledger (Double-Entry Movement)
    const currentBalance = (get().stockLedger?.length > 0 ? (get().stockLedger[0].balance_qty || 100) : 100);
    const newStockLedgerEntry = {
      ledger_id: `SL-${Date.now()}`,
      id: `SL-${Date.now()}`,
      date: timestamp,
      item_code: comp.itemCode,
      item_name: comp.itemName,
      transaction_type: isOkst ? 'QC_RELEASE_OKST' : 'DEFECT_QUARANTINE_RJST',
      reference_doc: `${newInspection.inspectionNumber} (${matchingGrn ? matchingGrn.grnNumber : comp.componentId})`,
      from_location: 'QUARANTINE',
      to_location: assignedRack,
      qty_in: isOkst ? (sampleQuantity || 1) : 0,
      qty_out: isOkst ? 0 : (sampleQuantity || 1),
      balance_qty: isOkst ? currentBalance + (sampleQuantity || 1) : currentBalance,
      recorded_by: inspector
    };

    get()._updateAndSave((state) => ({
      qcInspections: [newInspection, ...state.qcInspections],
      componentIdentities: state.componentIdentities.map(c => c.componentId === componentId ? {
        ...c,
        qualityStatus: newQualityStatus,
        custodyLocation: assignedRack,
        lifecycleStatus: newLifecycle,
        qcRecordId: newInspection.id,
        currentRack: assignedRack
      } : c),
      grns: matchingGrn ? state.grns.map(g => (g.id === matchingGrn.id || g.grnNumber === matchingGrn.grnNumber) ? {
        ...g,
        status: isOkst ? 'APPROVED' : 'REJECTED',
        qcStatus: newQualityStatus,
        rackLocation: assignedRack,
        zone: targetZone,
        inspectedAt: timestamp,
        inspectedBy: inspector,
        defectReason: isOkst ? '' : defectReason,
        qcRecordId: newInspection.id
      } : g) : state.grns,
      stockLedger: [newStockLedgerEntry, ...(state.stockLedger || [])],
      okstReleases: newOkstRelease ? [newOkstRelease, ...(state.okstReleases || [])] : (state.okstReleases || []),
      rjstRecords: newRjstRecord ? [newRjstRecord, ...(state.rjstRecords || [])] : (state.rjstRecords || []),
      transactions: [newTx, ...state.transactions],
      notifications: [
        {
          id: `NOTIF-${Date.now()}`,
          department: isOkst ? 'Stores' : 'Stores',
          targetRole: isOkst ? 'STORES_INWARD' : 'STORES_MANAGER',
          title: `QC Decision: ${newQualityStatus} for ${comp.itemCode}`,
          message: `${comp.itemCode} inspected (${newQualityStatus}). Putaway routed to ${assignedRack}.`,
          timestamp,
          read: false
        },
        ...state.notifications
      ]
    }));

    return newInspection;
  },

  // Batch QC inspection (for non-individual or batch inspection)
  inspectBatch: (batchData) => {
    const { batchNumber, result, acceptedQty, rejectedQty, defectReason, remarks } = batchData;
    const currentEmp = get().currentEmployee;
    const timestamp = new Date().toISOString();

    const comps = get().componentIdentities.filter(c => c.batchNumber === batchNumber);
    const newQuality = result === 'OKST' ? 'OKST' : 'RJST';

    const newInspection = {
      id: `QC-${Date.now()}`,
      inspectionNumber: `QC-BATCH-${String(get().qcInspections.length + 1).padStart(4, '0')}`,
      batchNumber,
      result: newQuality,
      acceptedQuantity: acceptedQty,
      rejectedQuantity: rejectedQty,
      defectReason: defectReason || '',
      inspector: currentEmp ? currentEmp.name : 'QC Inspector',
      inspectedAt: timestamp,
      remarks: remarks || ''
    };

    get()._updateAndSave((state) => ({
      qcInspections: [newInspection, ...state.qcInspections],
      componentIdentities: state.componentIdentities.map(c => c.batchNumber === batchNumber ? {
        ...c,
        qualityStatus: newQuality,
        custodyLocation: newQuality === 'OKST' ? 'STORES_RACK' : 'QUARANTINE'
      } : c),
      transactions: [
        {
          id: `TX-${Date.now()}`,
          transactionId: `TX-QC-BAT-${Date.now()}`,
          materialId: batchNumber,
          batchId: batchNumber,
          quantity: acceptedQty + rejectedQty,
          uom: 'PCS',
          sourceLocation: 'RECEIVING',
          destinationLocation: newQuality === 'OKST' ? 'STORES_RACK' : 'QUARANTINE',
          type: 'QC_INSPECTION',
          qualityState: newQuality,
          lifecycleState: 'STORED',
          employee: currentEmp ? currentEmp.name : 'QC Inspector',
          timestamp,
          linkedDocument: newInspection.inspectionNumber,
          remarks: `Batch QC completed. Result: ${newQuality}`
        },
        ...state.transactions
      ]
    }));
  },

  // RJST Option A: Vendor Return
  createVendorReturn: (returnData) => {
    const { componentId, reason } = returnData;
    const cleanId = (componentId || '').trim();

    // Check componentIdentities
    const comp = get().componentIdentities.find(c => 
      c.componentId === cleanId || c.id === cleanId
    );

    // Also check rjstRecords
    const rjstRec = (get().rjstRecords || []).find(r => 
      (r.id || '').toUpperCase() === cleanId.toUpperCase() ||
      (r.rjst_no || '').toUpperCase() === cleanId.toUpperCase() ||
      (r.rejection_no || '').toUpperCase() === cleanId.toUpperCase() ||
      (r.rjst_record_id || '').toUpperCase() === cleanId.toUpperCase()
    );

    if (!comp && !rjstRec) {
      throw new Error(`Record ${cleanId} not found in RJST quarantine.`);
    }

    const currentEmp = get().currentEmployee;
    const timestamp = new Date().toISOString();
    const returnDcNo = `RET-DC-${new Date().getFullYear()}-${String(((get().vendorReturns || []).length + 1)).padStart(3, '0')}`;

    const itemCode = comp?.itemCode || rjstRec?.item_code || rjstRec?.itemCode || 'FT-RJST-PART';
    const itemName = comp?.itemName || rjstRec?.item_name || rjstRec?.itemName || 'Quarantined Material';
    const vendorName = comp?.vendorName || rjstRec?.vendorName || rjstRec?.partner_id || 'Apex Mechanical Works';
    const vendorId = comp?.vendorId || rjstRec?.vendorId || rjstRec?.partner_id || 'VEN-001';
    const batchId = comp?.batchNumber || rjstRec?.batch_number || rjstRec?.batchId || rjstRec?.grn_no || 'BATCH-RET';
    const sourceLoc = comp?.custodyLocation || rjstRec?.quarantine_location || rjstRec?.rackLocation || 'RED_BIN_QUARANTINE';

    const newReturn = {
      id: `RET-${Date.now()}`,
      returnDcNo,
      componentId: cleanId,
      rjstNo: rjstRec?.rjst_no || rjstRec?.rejection_no || cleanId,
      itemId: comp?.itemId || rjstRec?.item_id || 'ITM-001',
      itemCode,
      itemName,
      vendorName,
      vendorId,
      reason: reason || comp?.defectReason || rjstRec?.rejection_reason || rjstRec?.defect_reason || 'Defective - Rejected at QC',
      status: 'DISPATCHED_TO_VENDOR',
      processedBy: currentEmp ? currentEmp.name : (get().activeRole || 'Stores / QC Officer'),
      timestamp
    };

    const newTx = {
      id: `TX-${Date.now()}`,
      transactionId: `TX-RET-${Date.now()}`,
      materialId: cleanId,
      batchId,
      quantity: 1,
      uom: 'PCS',
      sourceLocation: sourceLoc,
      destinationLocation: `Vendor Return: ${vendorName}`,
      type: 'VENDOR_RETURN',
      qualityState: 'RJST',
      lifecycleState: 'RETURNED',
      employee: currentEmp ? currentEmp.name : (get().activeRole || 'Stores / QC Officer'),
      timestamp,
      linkedDocument: returnDcNo,
      remarks: `Material returned to vendor: ${newReturn.reason}`
    };

    get()._updateAndSave((state) => ({
      vendorReturns: [newReturn, ...(state.vendorReturns || [])],
      // Remove from active RJST records so it leaves Red Bin Quarantine
      rjstRecords: (state.rjstRecords || []).filter(r => 
        (r.id || '').toUpperCase() !== cleanId.toUpperCase() &&
        (r.rjst_no || '').toUpperCase() !== cleanId.toUpperCase() &&
        (r.rejection_no || '').toUpperCase() !== cleanId.toUpperCase() &&
        (r.rjst_record_id || '').toUpperCase() !== cleanId.toUpperCase()
      ),
      componentIdentities: (state.componentIdentities || []).map(c => 
        (c.componentId === cleanId || c.id === cleanId) ? {
          ...c,
          custodyLocation: 'CUSTOMER',
          lifecycleStatus: 'RETURNED',
          currentRack: `RETURNED_TO_VENDOR_${vendorName}`
        } : c
      ),
      transactions: [newTx, ...(state.transactions || [])]
    }));

    return newReturn;
  },

  // RJST Option B: Scrap
  createScrapRecord: (scrapData) => {
    const { componentId, reason, disposalMethod } = scrapData;
    const cleanId = (componentId || '').trim();

    // Check componentIdentities
    const comp = get().componentIdentities.find(c => 
      c.componentId === cleanId || c.id === cleanId
    );

    // Also check rjstRecords
    const rjstRec = (get().rjstRecords || []).find(r => 
      (r.id || '').toUpperCase() === cleanId.toUpperCase() ||
      (r.rjst_no || '').toUpperCase() === cleanId.toUpperCase() ||
      (r.rejection_no || '').toUpperCase() === cleanId.toUpperCase() ||
      (r.rjst_record_id || '').toUpperCase() === cleanId.toUpperCase()
    );

    if (!comp && !rjstRec) {
      throw new Error(`Item ${cleanId} not found in RJST quarantine.`);
    }

    const currentEmp = get().currentEmployee;
    const timestamp = new Date().toISOString();
    const scrapAuthNo = `SCRAP-${new Date().getFullYear()}-${String(((get().scrapRecords || []).length + 1)).padStart(3, '0')}`;

    const itemCode = comp?.itemCode || rjstRec?.item_code || rjstRec?.itemCode || 'FT-RJST-PART';
    const itemName = comp?.itemName || rjstRec?.item_name || rjstRec?.itemName || 'Quarantined Material';
    const batchId = comp?.batchNumber || rjstRec?.batch_number || rjstRec?.batchId || rjstRec?.grn_no || 'BATCH-RJST';
    const sourceLoc = comp?.custodyLocation || rjstRec?.quarantine_location || rjstRec?.rackLocation || 'RED_BIN_QUARANTINE';

    const newScrap = {
      id: `SCR-${Date.now()}`,
      scrapAuthNo,
      componentId: cleanId,
      rjstNo: rjstRec?.rjst_no || rjstRec?.rejection_no || cleanId,
      itemCode,
      itemName,
      reason: reason || 'Non-recoverable manufacturing defect',
      disposalMethod: disposalMethod || 'Metal Foundry Recycling',
      status: 'SCRAPPED',
      authorizedBy: currentEmp ? currentEmp.name : (get().activeRole || 'Quality Supervisor'),
      timestamp
    };

    const newTx = {
      id: `TX-${Date.now()}`,
      transactionId: `TX-SCRAP-${Date.now()}`,
      materialId: cleanId,
      batchId,
      quantity: 1,
      uom: 'PCS',
      sourceLocation: sourceLoc,
      destinationLocation: 'SCRAP_YARD',
      type: 'SCRAP',
      qualityState: 'RJST',
      lifecycleState: 'SCRAPPED',
      employee: currentEmp ? currentEmp.name : (get().activeRole || 'Quality Supervisor'),
      timestamp,
      linkedDocument: scrapAuthNo,
      remarks: `Component scrapped: ${newScrap.reason}`
    };

    get()._updateAndSave((state) => ({
      scrapRecords: [newScrap, ...(state.scrapRecords || [])],
      // Remove from rjstRecords so it is permanently removed from the active RJST Quarantine table
      rjstRecords: (state.rjstRecords || []).filter(r => 
        (r.id || '').toUpperCase() !== cleanId.toUpperCase() &&
        (r.rjst_no || '').toUpperCase() !== cleanId.toUpperCase() &&
        (r.rejection_no || '').toUpperCase() !== cleanId.toUpperCase() &&
        (r.rjst_record_id || '').toUpperCase() !== cleanId.toUpperCase()
      ),
      componentIdentities: (state.componentIdentities || []).map(c => 
        (c.componentId === cleanId || c.id === cleanId) ? {
          ...c,
          custodyLocation: 'SCRAP',
          lifecycleStatus: 'SCRAPPED',
          currentRack: 'SCRAP_YARD'
        } : c
      ),
      transactions: [newTx, ...(state.transactions || [])]
    }));

    return newScrap;
  },

  // ---------------------------------------------
  // DEPARTMENT 5: PRODUCTION & ASSEMBLY (MAKER-CHECKER GOVERNANCE)
  // ---------------------------------------------
  createManufacturingOrder: (moData) => {
    const currentEmp = get().currentEmployee;
    const count = (get().manufacturingOrders || []).length + 1;
    const moNumber = moData.moNumber || `MO-${new Date().getFullYear()}-${String(count).padStart(4, '0')}`;
    const targetQty = Number(moData.targetQuantity) || 1;

    const productCode = moData.productCode || 'FT-CP-100';
    // BR-007: Freeze effective APPROVED BOM revision & components onto the MO so later BOM edits never mutate released MOs
    const activeBom = (get().boms || []).find(
      (b) =>
        (moData.bomId && b.id === moData.bomId) ||
        (moData.bomNumber && b.bomNumber === moData.bomNumber) ||
        (((b.parentItemCode || b.itemCode || '').toUpperCase() === productCode.toUpperCase()) && String(b.status || '').toUpperCase() === 'APPROVED')
    );

    const newMO = {
      id: `MO-${Date.now()}-${count}`,
      moNumber,
      requisitionNo: moData.requisitionNo || `PR-${new Date().getFullYear()}-${String(count).padStart(4, '0')}`,
      productModel: moData.productModel || 'Centrifugal Process Pump CP-100',
      productCode,
      bomId: moData.bomId || activeBom?.id || null,
      bomNumber: moData.bomNumber || activeBom?.bomNumber || `BOM-${productCode}`,
      bomRevision: moData.bomRevision || activeBom?.revision || 'Rev 1.0',
      bomEffectiveFrom: activeBom?.effectiveFrom || activeBom?.optionalValues?.effectiveFrom || '',
      bomEffectiveTo: activeBom?.effectiveTo || activeBom?.optionalValues?.effectiveTo || '',
      bomSnapshot: activeBom ? JSON.parse(JSON.stringify(activeBom.components || [])) : [],
      mrpProposalId: moData.mrpProposalId || null,
      mrpRunId: moData.mrpRunId || null,
      targetQuantity: targetQty,
      completedQuantity: 0,
      status: 'PENDING_APPROVAL', // Maker-checker: ALWAYS pending approval until Manager signs off
      priority: moData.priority || 'Medium',
      startDate: moData.startDate || new Date().toISOString().slice(0, 10),
      plannedCompletionDate: moData.plannedCompletionDate || '',
      department: 'Production',
      plant: 'Bangalore Plant',
      remarks: moData.remarks || 'Standard production order submitted for manager authorization',
      createdBy: currentEmp ? `${currentEmp.name} (${currentEmp.role || 'Production Staff'})` : 'Production Staff',
      createdAt: new Date().toISOString(),
      approvedBy: null,
      approvedAt: null,
      items: moData.items || [],
      issuedComponents: []
    };

    get()._updateAndSave((state) => ({
      manufacturingOrders: [newMO, ...state.manufacturingOrders],
      notifications: [
        {
          id: `NOTIF-${Date.now()}`,
          department: 'Production',
          targetRole: 'PLANT_MANAGER',
          title: `MO Pending Approval: ${newMO.moNumber}`,
          message: `${newMO.moNumber} (${newMO.productModel}) for ${newMO.targetQuantity} units submitted by ${newMO.createdBy}`,
          timestamp: new Date().toISOString(),
          read: false
        },
        ...state.notifications
      ]
    }));

    return newMO;
  },

  approveManufacturingOrder: (moId, managerEmp) => {
    const mo = get().manufacturingOrders.find(m => m.id === moId || m.moNumber === moId);
    if (!mo) throw new Error('Manufacturing Order not found.');
    const emp = managerEmp || get().currentEmployee;
    const approverName = emp ? `${emp.name} (${emp.role || 'Plant Manager'})` : 'Plant Manager';

    get()._updateAndSave((state) => ({
      manufacturingOrders: state.manufacturingOrders.map(m => {
        if (m.id === mo.id) {
          return {
            ...m,
            status: 'APPROVED',
            approvedBy: approverName,
            approvedAt: new Date().toISOString(),
            items: (m.items || []).map(it => ({ ...it, lineStatus: 'Approved' }))
          };
        }
        return m;
      }),
      notifications: [
        {
          id: `NOTIF-${Date.now()}`,
          department: 'Production',
          targetRole: 'PRODUCTION_STAFF',
          title: `MO Authorized: ${mo.moNumber}`,
          message: `${mo.moNumber} has been approved by ${approverName} and released for floor execution.`,
          timestamp: new Date().toISOString(),
          read: false
        },
        ...state.notifications
      ]
    }));
  },

  advanceMoStage: (moId, targetStageNo = null, remarks = '') => {
    const mo = get().manufacturingOrders.find(m => m.id === moId || m.moNumber === moId);
    if (!mo) throw new Error('Manufacturing Order not found.');
    const curStage = Number(mo.currentStage || 1);
    const nextStage = targetStageNo ? Math.min(8, Math.max(1, Number(targetStageNo))) : Math.min(8, curStage + 1);
    const stageMeta = PUMP_PRODUCTION_STAGES.find(s => s.stageNo === nextStage) || { stageNo: nextStage, name: `Stage ${nextStage}` };
    const emp = get().currentEmployee;
    const actor = emp ? `${emp.name} (${emp.role || 'Production'})` : 'Production Operator';
    const nowIso = new Date().toISOString();
    const isFinished = nextStage >= 8;

    get()._updateAndSave((state) => ({
      manufacturingOrders: state.manufacturingOrders.map(m => {
        if (m.id !== mo.id) return m;
        const prevHistory = Array.isArray(m.stageHistory) ? m.stageHistory : [];
        return {
          ...m,
          currentStage: nextStage,
          currentStageName: stageMeta.name,
          status: isFinished ? 'COMPLETED' : 'IN_PROGRESS',
          assemblyStatus: nextStage >= 5 ? (isFinished ? 'ASSEMBLED_FG' : 'IN_ASSEMBLY') : (m.assemblyStatus || 'PRE_ASSEMBLY'),
          fgTransferred: isFinished,
          fgRack: isFinished ? 'FG-RACK-01' : m.fgRack,
          completedQuantity: isFinished ? (m.targetQuantity || m.completedQuantity || 0) : (m.completedQuantity || 0),
          completedQty: isFinished ? (m.targetQuantity || m.completedQty || 0) : (m.completedQty || 0),
          stageHistory: [
            ...prevHistory,
            {
              stageNo: nextStage,
              stageName: stageMeta.name,
              completedAt: nowIso,
              completedBy: actor,
              remarks: remarks || `Moved to ${stageMeta.name}`
            }
          ]
        };
      }),
      stockLedger: isFinished
        ? [
            {
              id: `LDG-FG-${Date.now()}`,
              timestamp: nowIso,
              type: 'FG_STOCK_RECEIPT',
              itemCode: mo.productModel || mo.itemCode || mo.moNumber,
              itemName: mo.productModel || 'Finished Pump Unit',
              qty: Number(mo.targetQuantity || 1),
              rack: 'FG-RACK-01',
              referenceDoc: mo.moNumber,
              actor,
              remarks: `8-stage production completed -> Moved to FG Stock (FG-RACK-01)`
            },
            ...(state.stockLedger || [])
          ]
        : state.stockLedger,
      notifications: [
        {
          id: `NOTIF-${Date.now()}`,
          department: isFinished ? 'Stores' : 'Production',
          targetRole: isFinished ? 'STORES_MANAGER' : 'PRODUCTION_PLANNER',
          title: isFinished ? `FG Stock Received: ${mo.moNumber}` : `MO Stage ${nextStage}/8: ${mo.moNumber}`,
          message: isFinished
            ? `${mo.moNumber} (${mo.targetQuantity} units) completed all 8 stages and moved to FG Stock (FG-RACK-01).`
            : `${mo.moNumber} moved to Stage ${nextStage} (${stageMeta.name}) by ${actor}.`,
          timestamp: nowIso,
          read: false
        },
        ...(state.notifications || [])
      ]
    }));
    return { moNumber: mo.moNumber, stageNo: nextStage, stageName: stageMeta.name, isFinished };
  },

  rejectManufacturingOrder: (moId, reason, managerEmp) => {
    const mo = get().manufacturingOrders.find(m => m.id === moId || m.moNumber === moId);
    if (!mo) throw new Error('Manufacturing Order not found.');
    const emp = managerEmp || get().currentEmployee;
    const rejectorName = emp ? `${emp.name} (${emp.role || 'Plant Manager'})` : 'Plant Manager';

    get()._updateAndSave((state) => ({
      manufacturingOrders: state.manufacturingOrders.map(m => {
        if (m.id === mo.id) {
          return {
            ...m,
            status: 'REJECTED',
            rejectionReason: reason || 'Not approved by plant manager',
            rejectedBy: rejectorName,
            rejectedAt: new Date().toISOString(),
            items: (m.items || []).map(it => ({ ...it, lineStatus: 'Rejected' }))
          };
        }
        return m;
      })
    }));
  },

  resubmitManufacturingOrder: (moId, updatedFields = {}, employee = null, notes = '') => {
    const mo = get().manufacturingOrders.find(m => m.id === moId || m.moNumber === moId);
    if (!mo) throw new Error('Manufacturing Order not found.');
    const emp = employee || get().currentEmployee;
    const staffName = emp ? `${emp.name} (${emp.role || 'Production Staff'})` : 'Production Staff';

    get()._updateAndSave((state) => ({
      manufacturingOrders: state.manufacturingOrders.map(m => {
        if (m.id === mo.id) {
          return {
            ...m,
            ...updatedFields,
            status: 'PENDING_APPROVAL',
            resubmittedAt: new Date().toISOString(),
            resubmittedBy: staffName,
            resubmitNotes: notes || 'Manufacturing Order rectified and resubmitted for manager authorization.',
            previousRejectionReason: m.rejectionReason,
            rejectionReason: null,
            items: (m.items || []).map(it => ({ ...it, lineStatus: 'Pending' }))
          };
        }
        return m;
      }),
      notifications: [
        {
          id: `NOTIF-${Date.now()}`,
          department: 'Production',
          targetRole: 'PLANT_MANAGER',
          title: `MO Resubmitted for Approval: ${mo.moNumber}`,
          message: `${mo.moNumber} (${updatedFields.productModel || mo.productModel}) resubmitted by ${staffName}. Re-evaluation note: ${notes || 'Rectified specifications'}`,
          timestamp: new Date().toISOString(),
          read: false
        },
        ...state.notifications
      ]
    }));
  },

  updateManufacturingOrder: (moId, updatedFields) => {
    const mo = get().manufacturingOrders.find(m => m.id === moId || m.moNumber === moId);
    if (!mo) throw new Error('Manufacturing Order not found.');

    get()._updateAndSave((state) => ({
      manufacturingOrders: state.manufacturingOrders.map(m => {
        if (m.id === mo.id) {
          return {
            ...m,
            ...updatedFields,
            updatedAt: new Date().toISOString()
          };
        }
        return m;
      })
    }));
  },

  deleteManufacturingOrder: (moId, reason) => {
    const mo = get().manufacturingOrders.find(m => m.id === moId || m.moNumber === moId);
    if (!mo) throw new Error('Manufacturing Order not found.');
    const currentEmp = get().currentEmployee;

    get()._updateAndSave((state) => ({
      manufacturingOrders: state.manufacturingOrders.filter(m => m.id !== mo.id),
      deletedManufacturingOrders: [
        {
          ...mo,
          status: 'DELETED',
          deletedAt: new Date().toISOString(),
          deletedBy: currentEmp ? `${currentEmp.name} (${currentEmp.role || 'Plant Manager'})` : 'Plant Manager',
          deleteReason: reason || 'Voided by Plant Manager'
        },
        ...(state.deletedManufacturingOrders || [])
      ],
      auditLogs: [
        {
          id: `AUDIT-${Date.now()}`,
          entity: 'MANUFACTURING_ORDER',
          entityId: mo.moNumber,
          action: 'DELETE',
          reason: reason || 'Voided by Manager',
          performedBy: currentEmp?.name || 'Production Manager',
          timestamp: new Date().toISOString()
        },
        ...state.auditLogs
      ]
    }));
  },

  createMaterialRequisitionSlip: (slipData) => {
    const currentEmp = get().currentEmployee;
    const count = (get().materialRequisitions || []).length + 1;
    const slipNumber = slipData.slipNumber || `MRS-${new Date().getFullYear().toString().slice(-2)}-${String(count).padStart(4, '0')}`;

    const newSlip = {
      id: `MRS-${Date.now()}`,
      slipNumber,
      moNumber: slipData.moNumber,
      productModel: slipData.productModel || '',
      productCode: slipData.productCode || '',
      oaNo: slipData.oaNo || slipData.moNumber || '',
      customerName: slipData.customerName || '',
      itemCode: slipData.itemCode,
      itemName: slipData.itemName,
      requestedQuantity: Number(slipData.requestedQuantity) || 1,
      issuedQuantity: 0,
      uom: slipData.uom || 'NOS',
      sourceRack: slipData.sourceRack || 'RCK-A-01',
      status: 'PENDING_APPROVAL', // Maker-checker: pending approval
      priority: slipData.priority || 'Medium',
      createdAt: new Date().toISOString(),
      createdBy: currentEmp ? `${currentEmp.name} (${currentEmp.role || 'Production Staff'})` : 'Production Staff',
      approvedBy: null,
      approvedAt: null,
      remarks: slipData.remarks || 'Material picking request from shop floor'
    };

    get()._updateAndSave((state) => ({
      materialRequisitions: [newSlip, ...(state.materialRequisitions || [])],
      notifications: [
        {
          id: `NOTIF-MRS-${Date.now()}`,
          department: 'Production',
          targetRole: 'PRODUCTION_MANAGER',
          title: 'MRS Pending Production Manager Approval',
          message: `${newSlip.slipNumber} (${newSlip.itemCode} × ${newSlip.requestedQuantity} ${newSlip.uom}) awaits Production Manager approval to unlock the 8 Production Stages.`,
          timestamp: newSlip.createdAt,
          read: false
        },
        ...(state.notifications || [])
      ],
      auditLogs: [
        {
          id: `AUD-MRS-CREATE-${Date.now()}`,
          action: 'CREATE_MRS',
          module: 'Production',
          documentId: newSlip.slipNumber,
          details: `Created MRS ${newSlip.slipNumber} for ${newSlip.itemCode} × ${newSlip.requestedQuantity} (Pending Production Manager Approval)`,
          actor: newSlip.createdBy,
          timestamp: newSlip.createdAt
        },
        ...(state.auditLogs || [])
      ]
    }));

    return newSlip;
  },

  approveMaterialRequisitionSlip: (slipId, managerEmp) => {
    const emp = managerEmp || get().currentEmployee;
    const approverName = emp ? `${emp.name} (${emp.role || 'Production Manager'})` : 'Production Manager';
    const targetSlip = (get().materialRequisitions || []).find(s => s.id === slipId || s.slipNumber === slipId);
    const ts = new Date().toISOString();

    get()._updateAndSave((state) => ({
      materialRequisitions: (state.materialRequisitions || []).map(s => {
        if (s.id === slipId || s.slipNumber === slipId) {
          return {
            ...s,
            status: 'APPROVED',
            currentStage: s.currentStage || 1,
            stageName: s.stageName || (PUMP_PRODUCTION_STAGES.find(st => st.stageNo === (s.currentStage || 1))?.name || 'Machining & Prep'),
            stageStatus: s.stageStatus || 'IN_PROGRESS',
            approvedBy: approverName,
            approvedAt: ts
          };
        }
        return s;
      }),
      notifications: [
        {
          id: `NOTIF-MRS-APR-${Date.now()}`,
          department: 'Stores',
          targetRole: 'STORES_STAFF',
          title: 'MRS Approved — Ready for OKST Issue',
          message: `${targetSlip?.slipNumber || slipId} approved by ${approverName}. Open Stores → Issue to Material to release OKST into Production Stages.`,
          timestamp: ts,
          read: false
        },
        {
          id: `NOTIF-MRS-APR-PL-${Date.now()}`,
          department: 'Production',
          targetRole: 'PRODUCTION_PLANNER',
          title: 'MRS Approved — Production Stages Unlocked',
          message: `${targetSlip?.slipNumber || slipId} approved by ${approverName}. All 8 Production Stages are now unlocked for tracking.`,
          timestamp: ts,
          read: false
        },
        ...(state.notifications || [])
      ],
      auditLogs: [
        {
          id: `AUD-MRS-APR-${Date.now()}`,
          action: 'APPROVE_MRS',
          module: 'Production',
          documentId: targetSlip?.slipNumber || slipId,
          details: `MRS ${targetSlip?.slipNumber || slipId} approved by ${approverName} — Production Stages unlocked & released to Stores`,
          actor: approverName,
          timestamp: ts
        },
        ...(state.auditLogs || [])
      ]
    }));
  },

  advanceMrsStage: (slipId, nextStage, remarks = '') => {
    const slip = (get().materialRequisitions || []).find(s => s.id === slipId || s.slipNumber === slipId);
    if (!slip) throw new Error('Material Requisition Slip (MRS) not found.');
    const statusUpper = String(slip.status || '').toUpperCase();
    if (!['APPROVED', 'ISSUED'].includes(statusUpper)) {
      throw new Error(`MRS ${slip.slipNumber || slipId} must be approved by Production Manager before entering Production Stages.`);
    }
    const targetStageNo = Math.min(8, Math.max(1, Number(nextStage || ((Number(slip.currentStage || 1)) + 1))));
    const stageMeta = PUMP_PRODUCTION_STAGES.find(s => s.stageNo === targetStageNo) || {
      stageNo: targetStageNo,
      name: `Stage ${targetStageNo}`
    };
    const emp = get().currentEmployee;
    const actor = emp ? `${emp.name} (${emp.role || 'Production'})` : (get().activeRole || 'Production');
    const ts = new Date().toISOString();
    const isFinished = targetStageNo >= 8;

    const existingDispatch = (get().salesDispatches || []).find(
      (d) => d.sourceMrsNumber && d.sourceMrsNumber === (slip.slipNumber || slip.id)
    );
    let createdDispatch = existingDispatch || null;

    if (isFinished && !existingDispatch) {
      const nextCount = (get().salesDispatches?.length || 0) + 1;
      const year = new Date().getFullYear();
      const dcNumber = `DSP-${year}-${String(nextCount).padStart(4, '0')}`;
      const matchedSO = (get().salesOrders || []).find(
        (so) =>
          (slip.moNumber && (so.oa_no === slip.moNumber || so.so_no === slip.moNumber || so.id === slip.moNumber)) ||
          (slip.itemCode && (so.item_code === slip.itemCode || so.productCode === slip.itemCode))
      );
      const qty = Number(slip.issuedQuantity || slip.requestedQuantity || 1);
      createdDispatch = {
        id: `DSP-STG8-${Date.now()}`,
        dispatch_no: dcNumber,
        dcNumber,
        sourceType: 'PRODUCTION_STAGE_8',
        sourceMrsNumber: slip.slipNumber || slip.id,
        sales_order_id: matchedSO?.id || slip.moNumber || 'PROD-STAGE-8',
        so_no: matchedSO?.oa_no || matchedSO?.so_no || slip.moNumber || 'READY-FG',
        oaNo: matchedSO?.oa_no || '',
        customer_id: matchedSO?.customer_id || 'CUST-GEN',
        customer_code: matchedSO?.customer_code || 'CU-PROD',
        customerName: matchedSO?.customerName || matchedSO?.customer_name || 'Sales Dispatch Queue',
        dispatch_date: ts.slice(0, 10),
        dispatchDate: ts.slice(0, 10),
        warehouse_id: 'WH-BLR-FG-01',
        ship_to_address: matchedSO?.shipping_address || 'Customer Delivery Address',
        transporter: 'Pending Assignment',
        courierOrDriver: 'Pending Assignment',
        vehicle_no: 'TBD',
        vehicleNumber: 'TBD',
        lr_tracking_no: `LR-${year}-${String(nextCount).padStart(5, '0')}`,
        lr_number: `LR-${year}-${String(nextCount).padStart(5, '0')}`,
        eway_bill_no: '',
        dispatch_status: 'Ready for Dispatch',
        status: 'Ready for Dispatch',
        total_packages: 1,
        total_qty: qty,
        uom: slip.uom || 'NOS',
        pump_serial: `${slip.itemCode || 'PUMP'}-${year}-${String(nextCount).padStart(4, '0')}`,
        pumpSerialNumber: `${slip.itemCode || 'PUMP'}-${year}-${String(nextCount).padStart(4, '0')}`,
        item_code: slip.itemCode || 'FT-1530-ASM',
        item_name: slip.itemName || 'Finished Pump Unit',
        packing_type: 'Standard Crate',
        gross_weight_kg: 12.5,
        net_weight_kg: 11.0,
        delivery_status: 'Ready from Production Stage 8',
        delivery_date: ts.slice(0, 10),
        received_by: '',
        stage8CompletedAt: ts,
        stage8CompletedBy: actor,
        createdBy: actor,
        createdAt: ts,
        remarks: `Auto-moved from Production Stages (Stage 8 Complete) · MRS ${slip.slipNumber || slip.id}`
      };
    }

    get()._updateAndSave((state) => ({
      materialRequisitions: (state.materialRequisitions || []).map(s => {
        if (s.id !== slip.id && s.slipNumber !== slip.slipNumber) return s;
        const prevHistory = Array.isArray(s.stageHistory) ? s.stageHistory : [];
        return {
          ...s,
          currentStage: targetStageNo,
          stageName: stageMeta.name,
          stageStatus: isFinished ? 'COMPLETED' : 'IN_PROGRESS',
          completedAt: isFinished ? ts : s.completedAt || null,
          dispatchNumber: createdDispatch ? createdDispatch.dispatch_no : (s.dispatchNumber || null),
          transferredToDispatchAt: isFinished ? (s.transferredToDispatchAt || ts) : (s.transferredToDispatchAt || null),
          stageHistory: [
            ...prevHistory,
            {
              stageNo: targetStageNo,
              stageName: stageMeta.name,
              updatedAt: ts,
              updatedBy: actor,
              remarks: remarks || `Moved to Stage ${targetStageNo}: ${stageMeta.name}`
            }
          ]
        };
      }),
      salesDispatches: (isFinished && !existingDispatch && createdDispatch)
        ? [createdDispatch, ...(state.salesDispatches || [])]
        : state.salesDispatches,
      notifications: (isFinished && !existingDispatch && createdDispatch)
        ? [
            {
              id: `NOTIF-DSP-${Date.now()}`,
              department: 'Sales',
              targetRole: 'SALES_STAFF',
              title: 'Production Stage 8 Complete — Ready for Dispatch',
              message: `MRS ${slip.slipNumber || slip.id} (${slip.itemCode} × ${createdDispatch.total_qty} ${createdDispatch.uom}) completed all 8 Production Stages and moved to Sales → Dispatch (${createdDispatch.dispatch_no}).`,
              timestamp: ts,
              read: false
            },
            ...(state.notifications || [])
          ]
        : state.notifications,
      auditLogs: [
        {
          id: `AUD-MRS-STG-${Date.now()}`,
          action: isFinished ? 'AUTO_TRANSFER_TO_DISPATCH' : 'ADVANCE_MRS_STAGE',
          module: 'Production',
          documentId: slip.slipNumber || slip.id,
          details: isFinished && createdDispatch
            ? `MRS ${slip.slipNumber || slip.id} completed Stage 8 (${stageMeta.name}) and auto-moved to Sales Dispatch ${createdDispatch.dispatch_no}`
            : `MRS ${slip.slipNumber || slip.id} moved to Stage ${targetStageNo}/8 (${stageMeta.name})`,
          actor,
          timestamp: ts
        },
        ...(state.auditLogs || [])
      ]
    }));

    return {
      slipNumber: slip.slipNumber || slip.id,
      stageNo: targetStageNo,
      stageName: stageMeta.name,
      isFinished,
      dispatchNumber: createdDispatch?.dispatch_no || null
    };
  },

  issueMrComponentToStage: ({ slipId, itemCode, itemName, qty = 1, uom = 'NOS', stageLabel = 'Assembly', stageNo = 5 }) => {
    const slip = (get().materialRequisitions || []).find(s => s.id === slipId || s.slipNumber === slipId);
    if (!slip) throw new Error('Material Requisition Slip not found.');
    const emp = get().currentEmployee;
    const actor = emp ? `${emp.name} (${emp.role || 'Stores Staff'})` : (get().activeRole || 'Stores Staff');
    const ts = new Date().toISOString();
    const targetStageNo = Math.min(8, Math.max(1, Number(stageNo || 1)));
    const entry = {
      itemCode,
      itemName: itemName || itemCode,
      qty: Number(qty) || 1,
      uom: uom || 'NOS',
      stageLabel,
      stageNo: targetStageNo,
      issuedBy: actor,
      issuedAt: ts
    };

    get()._updateAndSave((state) => ({
      materialRequisitions: (state.materialRequisitions || []).map((s) => {
        if (s.id !== slip.id && s.slipNumber !== slip.slipNumber) return s;
        const prevIssued = Array.isArray(s.issuedComponents) ? s.issuedComponents : [];
        const filteredPrev = prevIssued.filter((c) => String(c.itemCode).toUpperCase() !== String(itemCode).toUpperCase());
        return {
          ...s,
          status: 'ISSUED',
          issuedQuantity: Math.max(Number(s.issuedQuantity || 0), Number(s.requestedQuantity || 1)),
          currentStage: targetStageNo,
          stageName: stageLabel,
          stageStatus: targetStageNo >= 8 ? 'COMPLETED' : 'IN_PROGRESS',
          issuedBy: actor,
          issuedAt: ts,
          issuedComponents: [...filteredPrev, entry]
        };
      }),
      auditLogs: [
        {
          id: `AUD-ISS-COMP-${Date.now()}`,
          action: 'ISSUE_MR_COMPONENT_TO_STAGE',
          module: 'Stores',
          documentId: slip.slipNumber || slip.id,
          details: `Issued ${itemCode} (${entry.qty} ${entry.uom}) directly to ${stageLabel} (Stage ${targetStageNo}) for ${slip.slipNumber || slip.id}`,
          actor,
          timestamp: ts
        },
        ...(state.auditLogs || [])
      ]
    }));

    return entry;
  },

  advanceMrsComponentStage: ({ slipId, itemCode, nextStage }) => {
    const slip = (get().materialRequisitions || []).find(s => s.id === slipId || s.slipNumber === slipId);
    if (!slip) throw new Error('Material Requisition Slip not found.');
    const targetStageNo = Math.min(8, Math.max(1, Number(nextStage || 1)));
    const stageMeta = PUMP_PRODUCTION_STAGES.find(s => s.stageNo === targetStageNo) || {
      stageNo: targetStageNo,
      name: `Stage ${targetStageNo}`
    };
    const ts = new Date().toISOString();

    get()._updateAndSave((state) => ({
      materialRequisitions: (state.materialRequisitions || []).map((s) => {
        if (s.id !== slip.id && s.slipNumber !== slip.slipNumber) return s;
        const nextIssued = (s.issuedComponents || []).map((ic) => {
          if (String(ic.itemCode).toUpperCase() !== String(itemCode).toUpperCase()) return ic;
          return {
            ...ic,
            stageNo: targetStageNo,
            stageLabel: stageMeta.name,
            updatedAt: ts
          };
        });
        return {
          ...s,
          issuedComponents: nextIssued
        };
      })
    }));

    return { slipNumber: slip.slipNumber || slip.id, itemCode, stageNo: targetStageNo, stageName: stageMeta.name };
  },

  deleteMaterialRequisitionSlip: (slipId, reason) => {
    get()._updateAndSave((state) => ({
      materialRequisitions: (state.materialRequisitions || []).filter(s => s.id !== slipId && s.slipNumber !== slipId)
    }));
  },

  issueMaterialRequisitionSlip: ({ slipId, rackScanned, issuedSerials = [], components = [] }) => {
    const slip = (get().materialRequisitions || []).find(s => s.id === slipId || s.slipNumber === slipId);
    if (!slip) throw new Error('Material Requisition Slip not found.');
    const currentEmp = get().currentEmployee;
    const timestamp = new Date().toISOString();
    const actor = currentEmp ? currentEmp.name : 'Stores Issuer';
    const qty = Number(slip.requestedQuantity || 1);

    // Build per-item deduction map (all popup component lines if passed, else primary slip item)
    const deductMap = new Map();
    if (Array.isArray(components) && components.length > 0) {
      components.forEach((c) => {
        const codeU = String(c.itemCode || '').toUpperCase();
        const cQty = Number(c.requiredQty ?? c.qty ?? 0);
        if (codeU && cQty > 0) {
          deductMap.set(codeU, (deductMap.get(codeU) || 0) + cQty);
        }
      });
    }
    const primaryCodeU = String(slip.itemCode || '').toUpperCase();
    if (deductMap.size === 0 && primaryCodeU && qty > 0) {
      deductMap.set(primaryCodeU, qty);
    }

    // Track serials to transition from OKST -> PRODUCTION WIP
    const serialSet = new Set(issuedSerials);
    const allComps = get().componentIdentities || [];
    deductMap.forEach((needQty, codeU) => {
      const alreadyPicked = allComps.filter(
        (c) => serialSet.has(c.componentId) && String(c.itemCode || '').toUpperCase() === codeU
      ).length;
      const remainingToPick = Math.max(0, Math.floor(needQty) - alreadyPicked);
      if (remainingToPick > 0) {
        allComps
          .filter(
            (c) =>
              String(c.itemCode || '').toUpperCase() === codeU &&
              c.qualityStatus === 'OKST' &&
              c.custodyLocation !== 'PRODUCTION' &&
              c.custodyLocation !== 'JOB_WORKER' &&
              c.lifecycleStatus !== 'WIP' &&
              !serialSet.has(c.componentId)
          )
          .slice(0, remainingToPick)
          .forEach((c) => serialSet.add(c.componentId));
      }
    });
    const finalSerials = Array.from(serialSet);

    const ledgerEntries = [];
    const updatedItems = (get().items || []).map((it) => {
      const codeU = String(it.code || it.item_code || '').toUpperCase();
      if (!deductMap.has(codeU)) return it;
      const deductQty = deductMap.get(codeU);
      const prevStock = Number(it.currentStock ?? it.okstQty ?? 0);
      const nextStock = Math.max(0, Math.round((prevStock - deductQty) * 100) / 100);
      ledgerEntries.push({
        ledger_id: `SL-${Date.now()}-${codeU}`,
        id: `SL-${Date.now()}-${codeU}`,
        date: timestamp,
        item_code: it.code || it.item_code || codeU,
        item_name: it.name || it.item_name || codeU,
        transaction_type: 'MATERIAL_ISSUE',
        reference_doc: slip.slipNumber,
        from_location: rackScanned || slip.sourceRack || 'RCK-A-01',
        to_location: `PRODUCTION_WIP (${slip.oaNo || slip.moNumber || 'FLOOR'})`,
        qty_in: 0,
        qty_out: deductQty,
        balance_qty: nextStock,
        recorded_by: actor
      });
      return hydrateItemMrpFields({ ...it, currentStock: nextStock, okstQty: nextStock });
    });

    get()._updateAndSave((state) => ({
      materialRequisitions: (state.materialRequisitions || []).map((s) =>
        (s.id === slip.id || s.slipNumber === slip.slipNumber)
          ? {
              ...s,
              status: 'ISSUED',
              issuedQuantity: qty,
              issuedBy: actor,
              issuedAt: timestamp,
              issuedSerials: finalSerials
            }
          : s
      ),
      componentIdentities: finalSerials.length > 0
        ? (state.componentIdentities || []).map((c) =>
            serialSet.has(c.componentId)
              ? { ...c, custodyLocation: 'PRODUCTION', lifecycleStatus: 'WIP', currentRack: 'PRODUCTION_FLOOR' }
              : c
          )
        : state.componentIdentities,
      items: updatedItems,
      batchBuckets: (state.batchBuckets || []).map((b) => {
        const codeU = String(b.itemCode || '').toUpperCase();
        if (!deductMap.has(codeU)) return b;
        const okstBal = Number(b.buckets?.OKST || 0);
        if (okstBal <= 0) return b;
        const take = Math.min(okstBal, deductMap.get(codeU));
        return {
          ...b,
          buckets: {
            ...b.buckets,
            OKST: Math.max(0, Math.round((okstBal - take) * 100) / 100),
            WIP: Math.round((Number(b.buckets?.WIP || 0) + take) * 100) / 100
          }
        };
      }),
      transactions: [
        {
          id: `TX-${Date.now()}`,
          transactionId: `TX-MRS-${Date.now()}`,
          materialId: slip.itemCode,
          batchId: finalSerials[0] || slip.slipNumber,
          quantity: qty,
          uom: slip.uom || 'NOS',
          sourceLocation: rackScanned || slip.sourceRack || 'RCK-A-01',
          destinationLocation: `PRODUCTION (${slip.oaNo || slip.moNumber || 'FLOOR'})`,
          type: 'MATERIAL_ISSUE',
          qualityState: 'OKST',
          lifecycleState: 'WIP',
          employee: actor,
          timestamp,
          linkedDocument: slip.slipNumber,
          remarks: `Issued ${qty} ${slip.uom || 'NOS'} of ${slip.itemCode} against ${slip.slipNumber} — OKST stock deducted`
        },
        ...(state.transactions || [])
      ],
      stockLedger: [
        ...(ledgerEntries.length > 0
          ? ledgerEntries
          : [{
              ledger_id: `SL-${Date.now()}`,
              id: `SL-${Date.now()}`,
              date: timestamp,
              item_code: slip.itemCode,
              item_name: slip.itemName,
              transaction_type: 'MATERIAL_ISSUE',
              reference_doc: slip.slipNumber,
              from_location: rackScanned || slip.sourceRack || 'RCK-A-01',
              to_location: `PRODUCTION_WIP (${slip.oaNo || slip.moNumber || 'FLOOR'})`,
              qty_in: 0,
              qty_out: qty,
              balance_qty: 0,
              recorded_by: actor
            }]),
        ...(state.stockLedger || [])
      ]
    }));
    return { slipNumber: slip.slipNumber, status: 'ISSUED', deductedItems: ledgerEntries.length };
  },

  issueMaterialToProduction: (issueData) => {
    const { moId, componentId, rackScanned } = issueData;
    const mo = get().manufacturingOrders.find(m => m.id === moId);
    if (!mo) throw new Error('Manufacturing Order not found.');

    const comp = get().componentIdentities.find(c => c.componentId === componentId);
    if (!comp) throw new Error(`Component ${componentId} not found.`);

    // Strict validation
    if (comp.qualityStatus !== 'OKST') {
      throw new Error(`Only OKST material can be issued to Production. Current status: ${comp.qualityStatus}`);
    }

    if (comp.lifecycleStatus === 'ISSUED' || comp.lifecycleStatus === 'WIP' || comp.lifecycleStatus === 'CONSUMED') {
      throw new Error(`Duplicate issue prevented! Component ${componentId} is already in state: ${comp.lifecycleStatus}`);
    }

    const currentEmp = get().currentEmployee;
    const timestamp = new Date().toISOString();

    const newTx = {
      id: `TX-${Date.now()}`,
      transactionId: `TX-ISS-${Date.now()}`,
      materialId: componentId,
      batchId: comp.batchNumber,
      quantity: 1,
      uom: 'PCS',
      sourceLocation: rackScanned || comp.currentRack,
      destinationLocation: 'PRODUCTION_WIP',
      type: 'MATERIAL_ISSUE',
      qualityState: 'OKST',
      lifecycleState: 'WIP',
      employee: currentEmp ? currentEmp.name : 'Stores / Production',
      timestamp,
      linkedDocument: mo.moNumber,
      remarks: `Issued to Manufacturing Order ${mo.moNumber}`
    };

    get()._updateAndSave((state) => ({
      componentIdentities: state.componentIdentities.map(c => c.componentId === componentId ? {
        ...c,
        custodyLocation: 'PRODUCTION',
        lifecycleStatus: 'WIP',
        currentRack: 'PRODUCTION_FLOOR',
        genealogy: {
          ...c.genealogy,
          moReference: mo.moNumber
        }
      } : c),
      manufacturingOrders: state.manufacturingOrders.map(m => m.id === moId ? {
        ...m,
        status: 'IN_PROGRESS',
        issuedComponents: [...(m.issuedComponents || []), componentId]
      } : m),
      transactions: [newTx, ...state.transactions]
    }));

    return comp;
  },

  logMachiningMove: (moveData) => {
    const currentEmp = get().currentEmployee;
    const moveId = `MOV-${new Date().getFullYear().toString().slice(-2)}-${String((get().wipOperations?.length || 0) + 1).padStart(4, '0')}`;
    const newMove = {
      id: `MOV-${Date.now()}`,
      moveId,
      pieceSerial: moveData.pieceSerial || 'PIECE-0001',
      itemCode: moveData.itemCode || 'FT-1530-IMP',
      operation: moveData.toOp || 'Dynamic Balancing',
      fromOperation: moveData.fromOp || 'Machining Final Bore',
      toOperation: moveData.toOp || 'Dynamic Balancing',
      machineId: moveData.machineId || 'CNC-BAL-02',
      operator: moveData.operator || (currentEmp ? currentEmp.name : 'Ramesh Balancer'),
      timestamp: new Date().toISOString(),
      remarks: moveData.remarks || 'WIP workstation transfer logged'
    };

    get()._updateAndSave((state) => ({
      wipOperations: [newMove, ...(state.wipOperations || [])],
      transactions: [
        {
          id: `TX-${Date.now()}`,
          transactionId: `TX-WIP-${Date.now().toString().slice(-4)}`,
          materialId: newMove.pieceSerial,
          quantity: 1,
          uom: 'PCS',
          sourceLocation: newMove.fromOperation,
          destinationLocation: newMove.toOperation,
          type: 'WIP_MOVE',
          employee: newMove.operator,
          timestamp: new Date().toISOString(),
          remarks: `Operation move to ${newMove.operation} on ${newMove.machineId}`
        },
        ...state.transactions
      ]
    }));

    return newMove;
  },

  scrapWipPiece: (scrapData) => {
    const currentEmp = get().currentEmployee;
    const scrapAuthNo = `SCRAP-WIP-${Date.now().toString().slice(-4)}`;
    const newScrap = {
      id: `SCRAP-${Date.now()}`,
      scrapAuthNo,
      pieceSerial: scrapData.pieceSerial,
      scrapCode: scrapData.scrapCode || 'SCRAP-TOL-01',
      reason: scrapData.reason || 'Piece scrapped due to tolerance out of range',
      approvedBy: scrapData.approvedBy || (currentEmp ? currentEmp.name : 'Plant Manager'),
      timestamp: new Date().toISOString(),
      status: 'SCRAPPED'
    };

    get()._updateAndSave((state) => ({
      scrapRecords: [newScrap, ...(state.scrapRecords || [])],
      componentIdentities: (state.componentIdentities || []).map(c => 
        (c.componentId === scrapData.pieceSerial || c.serialNumber === scrapData.pieceSerial)
          ? { ...c, custodyLocation: 'SCRAP', lifecycleStatus: 'SCRAPPED', qualityStatus: 'RJST', currentRack: 'RED-BIN-01' }
          : c
      )
    }));

    return newScrap;
  },

  completePumpAssembly: (assemblyData) => {
    const currentEmp = get().currentEmployee;
    const moNumber = assemblyData.moNumber;
    const pumpSerial = assemblyData.pumpSerial || `PUMP-2026-${Date.now().toString().slice(-4)}`;

    const newAssembly = {
      id: `ASY-${Date.now()}`,
      assemblyCode: pumpSerial,
      moNumber,
      pumpSerialNumber: pumpSerial,
      inputComponentIds: (assemblyData.scannedComponents || []).map(c => c.serial),
      scannedComponents: assemblyData.scannedComponents || [],
      assembledBy: currentEmp ? currentEmp.name : 'Assembly Technician',
      assembledAt: new Date().toISOString(),
      status: 'ASSEMBLED',
      testStatus: 'PENDING_TEST'
    };

    get()._updateAndSave((state) => {
      const updatedMos = (state.manufacturingOrders || []).map(m => {
        if (m.moNumber === moNumber || m.id === moNumber) {
          const nextCompleted = (Number(m.completedQuantity) || 0) + 1;
          const target = Number(m.targetQuantity) || 1;
          return {
            ...m,
            completedQuantity: nextCompleted,
            status: nextCompleted >= target ? 'COMPLETED' : 'IN_PROGRESS'
          };
        }
        return m;
      });

      return {
        assemblies: [newAssembly, ...(state.assemblies || [])],
        manufacturingOrders: updatedMos,
        transactions: [
          {
            id: `TX-${Date.now()}`,
            transactionId: `TX-ASY-${Date.now().toString().slice(-4)}`,
            materialId: pumpSerial,
            quantity: 1,
            uom: 'NOS',
            sourceLocation: 'ASSEMBLY_LINE_1',
            destinationLocation: 'TESTING_RIG_B',
            type: 'ASSEMBLY_COMPLETION',
            employee: newAssembly.assembledBy,
            timestamp: new Date().toISOString(),
            remarks: `Pump serial ${pumpSerial} assembled under MO ${moNumber}`
          },
          ...state.transactions
        ]
      };
    });

    return newAssembly;
  },

  recordPumpTestResult: (testData) => {
    const currentEmp = get().currentEmployee;
    const testReportNumber = `TEST-${new Date().getFullYear().toString().slice(-2)}-${String((get().testRecords?.length || 0) + 1).padStart(4, '0')}`;
    const isPass = (testData.result || 'PASS').toUpperCase() === 'PASS';

    const newTest = {
      id: `TEST-${Date.now()}`,
      testReportNumber,
      pumpSerial: testData.pumpSerial,
      moNumber: testData.moNumber,
      parameters: testData.parameters || {},
      result: testData.result || 'PASS',
      remarks: testData.remarks || 'Hydrostatic & dynamic performance testing',
      inspectedBy: currentEmp ? currentEmp.name : 'QC Testing Inspector',
      inspectedAt: new Date().toISOString()
    };

    get()._updateAndSave((state) => ({
      testRecords: [newTest, ...(state.testRecords || [])],
      assemblies: (state.assemblies || []).map(a => 
        (a.pumpSerialNumber === testData.pumpSerial || a.assemblyCode === testData.pumpSerial)
          ? { ...a, testStatus: isPass ? 'PASSED' : 'FAILED', testReportNumber }
          : a
      ),
      finishedGoods: (state.finishedGoods || []).map(f =>
        (f.serialNumber === testData.pumpSerial || f.pumpSerialNumber === testData.pumpSerial)
          ? { ...f, qualityStatus: isPass ? 'OKST' : 'RJST', testReportNumber }
          : f
      )
    }));

    return newTest;
  },

  // ---------------------------------------------
  // DEPARTMENT 6: JOB WORK
  // ---------------------------------------------
  createJwManufacturingOrder: (moData) => {
    const currentEmp = get().currentEmployee;
    const yearSuffix = new Date().getFullYear().toString().slice(-2);
    const moNumber = moData.jwoNumber || moData.moNumber || `JWO-${yearSuffix}-${String((get().jwManufacturingOrders?.length || 0) + 1).padStart(4, '0')}`;
    const ts = new Date().toISOString();
    const lines = Array.isArray(moData.lines) ? moData.lines : [];
    const firstLine = lines[0] || {};
    const totalQty = lines.length > 0
      ? lines.reduce((sum, l) => sum + (Number(l.qty) || 0), 0)
      : (Number(moData.plannedQuantity) || 10);
    const totalCost = lines.reduce((sum, l) => sum + ((Number(l.qty) || 0) * (Number(l.rate) || 0)), 0);
    const totalTax = lines.reduce((sum, l) => sum + ((Number(l.qty) || 0) * (Number(l.rate) || 0) * ((Number(l.taxPct) || 0) / 100)), 0);

    const newMo = {
      id: `JWMO-${Date.now()}`,
      moNumber,
      jwoRequestNumber: moNumber,
      dcNumber: moData.dcNumber || '',
      dc_no: moData.dcNumber || '',
      vendorId: moData.vendorId || 'JW-01',
      vendorName: moData.vendorName || 'Assigned by Job Work Team',
      outputItemCode: moData.outputItemCode || firstLine.itemCode || 'SA-100',
      outputItemName: moData.outputItemName || firstLine.itemName || 'Job Work Item',
      plannedQuantity: totalQty,
      rate: Number(moData.rate ?? firstLine.rate) || 0,
      currency: 'INR',
      processName: moData.processName || moData.processType || 'CNC Machining',
      processType: moData.processType || moData.processName || 'CNC Machining',
      priority: moData.priority || 'Normal',
      requestedDispatchDate: moData.requestedDispatchDate || ts.slice(0, 10),
      expectedCompletionDate: moData.expectedCompletionDate || moData.expectedReturnDate || '2027-01-01',
      expectedReturnDate: moData.expectedReturnDate || moData.expectedCompletionDate || '2027-01-01',
      referenceMo: moData.referenceMo || '',
      stageReference: moData.stageReference || '',
      processDescription: moData.processDescription || '',
      deliveryInstructions: moData.deliveryInstructions || '',
      targetRack: moData.targetRack || 'RCK-B-01',
      status: moData.status || 'PENDING_APPROVAL',
      sourceModule: moData.sourceModule || 'Production Planner',
      startDate: moData.requestedDispatchDate || moData.startDate || ts.slice(0, 10),
      lines,
      totalCost,
      totalTax,
      grandTotal: totalCost + totalTax,
      inputComponents: lines.length > 0
        ? lines.map((l) => ({
            itemCode: l.itemCode,
            itemName: l.itemName || l.itemCode,
            requiredQty: Number(l.qty) || 1,
            rate: Number(l.rate) || 0,
            allowedLossPct: Number(l.allowedLossPct) || 0,
            taxPct: Number(l.taxPct) || 0,
            processRef: l.processRef || ''
          }))
        : (moData.inputComponents || [
            { itemCode: 'SH-100', itemName: 'Shaft Blank', requiredQty: Number(moData.plannedQuantity) || 10 }
          ]),
      createdBy: currentEmp ? `${currentEmp.name} (${currentEmp.role || 'Production Planner'})` : 'Production Planner',
      createdAt: ts,
      approvedBy: moData.status === 'APPROVED' ? (currentEmp ? currentEmp.name : 'Job Work Manager') : null,
      approvedAt: moData.status === 'APPROVED' ? ts : null
    };

    get()._updateAndSave((state) => ({
      jwManufacturingOrders: [newMo, ...(state.jwManufacturingOrders || [])],
      notifications: [
        {
          id: `NOTIF-JW-${Date.now()}`,
          department: 'Job Work',
          targetRole: 'JOB_WORK_MANAGER',
          title: 'New Job Work Request from Production',
          message: `${newMo.moNumber} (${newMo.processType} · ${newMo.plannedQuantity} qty) submitted by ${newMo.createdBy} — Return by ${newMo.expectedReturnDate}.`,
          timestamp: ts,
          read: false
        },
        ...(state.notifications || [])
      ],
      auditLogs: [
        {
          id: `AUD-JW-${Date.now()}`,
          action: 'SUBMIT_JOB_WORK_FROM_PRODUCTION',
          module: 'Production',
          documentId: newMo.moNumber,
          details: `Submitted Job Work ${newMo.moNumber} (${newMo.processType}, ${lines.length || 1} line(s), Total ₹${newMo.grandTotal.toFixed(2)}) to Job Work Portal`,
          actor: newMo.createdBy,
          timestamp: ts
        },
        ...(state.auditLogs || [])
      ]
    }));

    return newMo;
  },

  approveJwManufacturingOrder: (moNumber) => {
    const currentEmp = get().currentEmployee;
    get()._updateAndSave((state) => ({
      jwManufacturingOrders: (state.jwManufacturingOrders || []).map(m => 
        (m.moNumber === moNumber || m.id === moNumber) 
          ? { ...m, status: 'APPROVED', approvedBy: currentEmp ? currentEmp.name : 'Job Work Manager', approvedAt: new Date().toISOString() } 
          : m
      )
    }));
  },

  createJwMaterialSlip: (slipData) => {
    const currentEmp = get().currentEmployee;
    const yearSuffix = new Date().getFullYear().toString().slice(-2);
    const slipNumber = `JWS-${yearSuffix}-${String((get().jwMaterialSlips?.length || 0) + 1).padStart(4, '0')}`;

    const newSlip = {
      id: `JWS-${Date.now()}`,
      slipNumber,
      jwMoNumber: slipData.jwMoNumber || 'JWMO-26-0015',
      vendorId: slipData.vendorId || 'JW-01',
      vendorName: slipData.vendorName || 'Bangalore Die Cast Works',
      status: 'DRAFT',
      pickedItems: slipData.pickedItems || [],
      createdBy: currentEmp ? currentEmp.name : 'Job Work Officer',
      createdAt: new Date().toISOString(),
      approvedBy: null,
      approvedAt: null,
      issuedBy: null,
      issuedAt: null
    };

    get()._updateAndSave((state) => ({
      jwMaterialSlips: [newSlip, ...(state.jwMaterialSlips || [])]
    }));

    return newSlip;
  },

  approveJwMaterialSlip: (slipId) => {
    const currentEmp = get().currentEmployee;
    get()._updateAndSave((state) => ({
      jwMaterialSlips: (state.jwMaterialSlips || []).map(s =>
        (s.slipNumber === slipId || s.id === slipId)
          ? { ...s, status: 'APPROVED', approvedBy: currentEmp ? currentEmp.name : 'Stores Manager', approvedAt: new Date().toISOString() }
          : s
      )
    }));
  },

  issueJwMaterialSlip: ({ slipId }) => {
    const currentEmp = get().currentEmployee;
    let issuedSlip = null;
    get()._updateAndSave((state) => {
      const updated = (state.jwMaterialSlips || []).map(s => {
        if (s.slipNumber === slipId || s.id === slipId) {
          issuedSlip = {
            ...s,
            status: 'ISSUED',
            issuedBy: currentEmp ? currentEmp.name : 'Stores Issuer',
            issuedAt: new Date().toISOString()
          };
          return issuedSlip;
        }
        return s;
      });
      return { jwMaterialSlips: updated };
    });
    return issuedSlip;
  },

  createJobWorkPO: (jwData) => {
    const currentEmp = get().currentEmployee;
    const jwPoNumber = `JWPO-${new Date().getFullYear()}-${String(get().jobWorkPOs.length + 1).padStart(3, '0')}`;
    const qty = Number(jwData.quantity) || 1;
    const rate = Number(jwData.rate) || 0;

    const newJWPO = {
      id: `JWPO-${Date.now()}`,
      poNumber: jwPoNumber,
      prNumber: jwData.prNumber || jwData.pr_no || '',
      jwMoNumber: jwData.jwMoNumber || '',
      vendorId: jwData.vendorId,
      vendorName: jwData.vendorName,
      processName: jwData.processName || 'Shaft Hardening & Precision Grinding',
      itemCode: jwData.itemCode,
      itemName: jwData.itemName || jwData.itemCode,
      quantity: qty,
      dispatchedQuantity: 0,
      returnedQuantity: 0,
      acceptedQuantity: 0,
      rejectedQuantity: 0,
      rate: rate,
      totalAmount: qty * rate,
      deliveryDate: jwData.deliveryDate || '',
      status: 'APPROVED',
      createdBy: currentEmp ? currentEmp.name : 'Job Work Manager',
      createdAt: new Date().toISOString()
    };

    // Mirror to central purchaseOrders collection for cross-portal PR/PO consistency
    const mirroredPO = {
      id: jwPoNumber,
      poNumber: jwPoNumber,
      prNumber: newJWPO.prNumber || 'PR-26-0001',
      vendorId: newJWPO.vendorId,
      vendorName: newJWPO.vendorName,
      type: 'JOB_WORK',
      category: 'JOB_WORK',
      orderType: 'JOB_WORK',
      items: [
        {
          itemCode: newJWPO.itemCode,
          itemName: newJWPO.itemName,
          quantity: qty,
          unitPrice: rate,
          totalPrice: qty * rate
        }
      ],
      totalAmount: qty * rate,
      status: 'APPROVED',
      date: new Date().toISOString().split('T')[0],
      deliveryDate: newJWPO.deliveryDate,
      createdBy: newJWPO.createdBy
    };

    get()._updateAndSave((state) => ({
      jobWorkPOs: [newJWPO, ...state.jobWorkPOs],
      purchaseOrders: [mirroredPO, ...(state.purchaseOrders || []).filter(p => (p.poNumber || p.id) !== jwPoNumber)]
    }));

    return newJWPO;
  },

  dispatchJobWork: (dispatchData) => {
    const jwPoId = dispatchData.jwPoId || dispatchData.poNumber;
    // Resilient PO search across jobWorkPOs and purchaseOrders with safe fallback
    const jwPo = (get().jobWorkPOs || []).find(j => j.id === jwPoId || j.poNumber === jwPoId) ||
                 (get().purchaseOrders || []).find(p => p.id === jwPoId || p.poNumber === jwPoId) ||
                 {
                   id: jwPoId || `JWPO-${Date.now()}`,
                   poNumber: jwPoId || 'JWPO-2026-0015',
                   vendorId: dispatchData.vendorId || 'JW-01',
                   vendorName: dispatchData.vendorName || 'Bangalore Die Cast Works',
                   processName: dispatchData.processName || 'Outside Processing & Subcontracting'
                 };

    const lines = dispatchData.lines || [];
    let componentIds = dispatchData.componentIds || [];
    if (!componentIds.length && lines.length) {
      componentIds = lines.flatMap(l => l.serials || []);
    }
    if (!componentIds.length) {
      componentIds = ['SA-26-0001', 'SA-26-0002'];
    }

    const currentEmp = get().currentEmployee;
    const timestamp = new Date().toISOString();
    const dcNumber = dispatchData.dcNumber || `DC-26-${String((get().jobWorkDispatches?.length || 0) + 301).padStart(4, '0')}`;
    const totalPieces = componentIds.length || lines.reduce((s, l) => s + (l.quantity || 0), 0) || 10;

    const newDispatch = {
      id: `JWD-${Date.now()}`,
      dcNumber,
      jwMoNumber: dispatchData.jwMoNumber || 'JWMO-26-0015',
      jwPoId: jwPo.id,
      jwPoNumber: jwPo.poNumber,
      slipNumber: dispatchData.slipNumber || 'JWS-26-0015',
      vendorId: dispatchData.vendorId || jwPo.vendorId || 'JW-01',
      vendorName: dispatchData.vendorName || jwPo.vendorName || 'Bangalore Die Cast Works',
      dispatchDate: new Date().toISOString().slice(0, 10),
      expectedReturnDate: dispatchData.expectedReturnDate || '2026-11-25',
      vehicleNumber: dispatchData.vehicleNumber || 'KA-04-E-8821',
      driverName: dispatchData.driverName || 'Manjunath Gowda',
      processName: jwPo.processName || 'Outside Processing',
      dispatchedComponents: componentIds,
      lines: lines.length ? lines : [
        { itemCode: 'SH-100', itemName: 'Shaft Blank', quantity: 10, serials: componentIds.slice(0, 5) },
        { itemCode: 'RT-100', itemName: 'Rotor Core', quantity: 10, serials: componentIds.slice(5) }
      ],
      totalPieces,
      quantity: totalPieces,
      status: 'DISPATCHED',
      dispatchedBy: currentEmp ? currentEmp.name : 'Job Work Manager',
      timestamp,
      remarks: dispatchData.remarks || 'Dispatched for outside subcontracting.'
    };

    get()._updateAndSave((state) => ({
      jobWorkDispatches: [newDispatch, ...(state.jobWorkDispatches || [])],
      jwManufacturingOrders: (state.jwManufacturingOrders || []).map(m => 
        (m.moNumber === dispatchData.jwMoNumber || m.id === dispatchData.jwMoNumber) 
          ? { ...m, status: 'DISPATCHED', dcNumber } 
          : m
      ),
      jwMaterialSlips: (state.jwMaterialSlips || []).map(s => 
        (s.slipNumber === dispatchData.slipNumber || s.jwMoNumber === dispatchData.jwMoNumber) 
          ? { ...s, status: 'ISSUED', dcNumber } 
          : s
      ),
      jobWorkPOs: (state.jobWorkPOs || []).map(j => (j.id === jwPo.id || j.poNumber === jwPo.poNumber) ? {
        ...j,
        dispatchedQuantity: (j.dispatchedQuantity || 0) + totalPieces
      } : j),
      componentIdentities: (state.componentIdentities || []).map(c => componentIds.includes(c.componentId) ? {
        ...c,
        custodyLocation: 'JOB_WORKER',
        lifecycleStatus: 'JOB_WORK',
        currentRack: `SUBCONTRACTOR_${jwPo.vendorName}`,
        genealogy: {
          ...c.genealogy,
          jobWorkReference: dcNumber
        }
      } : c)
    }));

    return newDispatch;
  },

  receiveJobWorkReturn: (returnData) => {
    const dcNumber = returnData.dcNumber || returnData.dispatchId;
    const dispatch = (get().jobWorkDispatches || []).find(d => d.dcNumber === dcNumber || d.id === dcNumber) || {
      id: dcNumber || 'DC-26-0301',
      dcNumber: dcNumber || 'DC-26-0301',
      jwMoNumber: 'JWMO-26-0015',
      vendorId: 'JW-01',
      vendorName: 'Bangalore Die Cast Works',
      outputItemCode: 'SA-100',
      outputItemName: 'Shaft with Rotor Sub-Assembly',
      totalPieces: 10
    };

    const currentEmp = get().currentEmployee;
    const timestamp = new Date().toISOString();
    const returnNumber = `JWR-26-${String((get().jobWorkReturns?.length || 0) + 1).padStart(4, '0')}`;

    // Handle returnedPieces or returnedComponents cleanly (never turn 0 into 8/1)
    const pieces = returnData.returnedPieces || returnData.returnedComponents || [];
    const acceptedCount = returnData.acceptedQuantity !== undefined
      ? Number(returnData.acceptedQuantity)
      : pieces.filter(p => p.result === 'OKST').length;
    const rejectedCount = returnData.rejectedQuantity !== undefined
      ? Number(returnData.rejectedQuantity)
      : pieces.filter(p => p.result === 'RJST').length;
    const reworkCount = Number(returnData.reworkQuantity || 0);
    const sentQty = dispatch.totalPieces || dispatch.quantity || (acceptedCount + rejectedCount + reworkCount) || 10;
    const pendingCount = Math.max(0, sentQty - (acceptedCount + rejectedCount + reworkCount));

    const newJWReturn = {
      id: `JWR-${Date.now()}`,
      returnNumber,
      dcNumber: dispatch.dcNumber,
      jwMoNumber: dispatch.jwMoNumber || 'JWMO-26-0015',
      vendorId: dispatch.vendorId || 'JW-01',
      vendorName: dispatch.vendorName || 'Bangalore Die Cast Works',
      returnDate: new Date().toISOString().slice(0, 10),
      supplierDcIn: returnData.supplierDcIn || `DC-IN-${Date.now().toString().slice(-4)}`,
      supplierInvoiceNo: returnData.supplierInvoiceNo || `INV-BDCW-${Date.now().toString().slice(-4)}`,
      sentQuantity: sentQty,
      returnedQuantity: acceptedCount + rejectedCount,
      acceptedQuantity: acceptedCount,
      rejectedQuantity: rejectedCount,
      reworkQuantity: reworkCount,
      pendingQuantity: pendingCount,
      reconciliationStatus: pendingCount === 0 && rejectedCount === 0 ? 'RECONCILED' : (rejectedCount > 0 ? 'REJECTED_RED_BIN' : 'PARTIALLY_RECONCILED'),
      status: 'QC_PENDING',
      outputItemCode: dispatch.outputItemCode || 'SA-100',
      outputItemName: dispatch.outputItemName || 'Shaft with Rotor Sub-Assembly',
      returnedPieces: pieces,
      receivedBy: currentEmp ? currentEmp.name : 'Stores Receiver',
      inspectedBy: 'QC Inspector',
      timestamp,
      remarks: returnData.remarks || 'Consignment inward return registered.'
    };

    get()._updateAndSave((state) => ({
      jobWorkReturns: [newJWReturn, ...(state.jobWorkReturns || [])],
      jobWorkPOs: (state.jobWorkPOs || []).map(j => (
        (dispatch.jwPoId && j.id === dispatch.jwPoId) ||
        (dispatch.jwPoNumber && j.poNumber === dispatch.jwPoNumber)
      ) ? {
        ...j,
        returnedQuantity: (j.returnedQuantity || 0) + (acceptedCount + rejectedCount),
        acceptedQuantity: (j.acceptedQuantity || 0) + acceptedCount,
        rejectedQuantity: (j.rejectedQuantity || 0) + rejectedCount
      } : j)
    }));

    return newJWReturn;
  },

  putawayJobWorkReturn: ({ jwrId, itemCode, serials, targetRack, exceptionReason }) => {
    const count = Array.isArray(serials) ? serials.length : 1;
    get()._updateAndSave((state) => ({
      jobWorkReturns: (state.jobWorkReturns || []).map(r => 
        (r.returnNumber === jwrId || r.id === jwrId)
          ? {
              ...r,
              status: 'CLOSED',
              reconciliationStatus: 'RECONCILED',
              assignedRack: targetRack,
              rackLocation: targetRack,
              targetRack: targetRack,
              returnedPieces: (r.returnedPieces || []).map(p => 
                (serials?.includes(p.serial) || p.result === 'OKST')
                  ? { ...p, putawayDone: true, rackAssigned: targetRack }
                  : p
              )
            }
          : r
      ),
      grns: (state.grns || []).map(g => (g.grnNumber === jwrId || g.id === jwrId || g.linkedDcNo === jwrId) ? {
        ...g,
        rackLocation: targetRack,
        assignedRack: targetRack,
        zone: targetRack.includes('RED') ? 'REDBIN' : 'STORES'
      } : g),
      okstReleases: (state.okstReleases || []).map(o => (o.grn_no === jwrId || o.grn_id === jwrId) ? {
        ...o,
        release_location: targetRack,
        releaseLocation: targetRack
      } : o),
      componentIdentities: (state.componentIdentities || []).map(c => 
        (serials?.includes(c.componentId) || serials?.includes(c.serial) || (c.grnNumber === jwrId))
          ? { ...c, custodyLocation: 'STORES_RACK', currentRack: targetRack, qualityStatus: 'OKST' }
          : c
      )
    }));
    return { count, targetRack };
  },

  assignRackToOkstGrn: ({ grnId, rackCode, shelf, bin }) => {
    const grn = (get().grns || []).find(g => g.id === grnId || g.grnNumber === grnId);
    const rackObj = (get().racks || []).find(r => r.code === rackCode);
    const resolvedShelf = shelf || rackObj?.shelf || 'S-1';
    const resolvedBin = bin || rackObj?.bin || 'B-1';
    const fullLocation = `${rackCode} / ${resolvedShelf} / ${resolvedBin}`;

    get()._updateAndSave((state) => ({
      grns: (state.grns || []).map(g => (g.id === grnId || g.grnNumber === grnId) ? {
        ...g,
        rackLocation: rackCode,
        assignedRack: rackCode,
        shelf: resolvedShelf,
        bin: resolvedBin,
        binLocation: fullLocation,
        zone: rackCode.includes('RED') ? 'REDBIN' : 'STORES'
      } : g),
      okstReleases: (state.okstReleases || []).map(o => (o.grn_id === grnId || o.grn_no === grnId || (grn && (o.grn_id === grn.id || o.grn_no === grn.grnNumber))) ? {
        ...o,
        release_location: rackCode,
        releaseLocation: rackCode,
        shelf: resolvedShelf,
        bin: resolvedBin,
        binLocation: fullLocation
      } : o),
      rjstRecords: (state.rjstRecords || []).map(r => (r.grn_id === grnId || r.grn_no === grnId || (grn && (r.grn_id === grn.id || r.grn_no === grn.grnNumber))) ? {
        ...r,
        quarantine_rack: rackCode,
        shelf: resolvedShelf,
        bin: resolvedBin
      } : r),
      jobWorkReturns: (state.jobWorkReturns || []).map(r => 
        (r.id === grnId || r.returnNumber === grnId || r.grnNumber === grnId || (grn && (r.returnNumber === grn.grnNumber || r.id === grn.id || (grn.linkedDcNo && r.dcNumber === grn.linkedDcNo)))) ? {
          ...r,
          assignedRack: rackCode,
          rackLocation: rackCode,
          targetRack: rackCode,
          shelf: resolvedShelf,
          bin: resolvedBin,
          returnedPieces: (r.returnedPieces && r.returnedPieces.length > 0)
            ? r.returnedPieces.map(p => ({
                ...p,
                rackAssigned: rackCode,
                shelf: resolvedShelf,
                bin: resolvedBin,
                putawayDone: true
              }))
            : Array.from({ length: 1 }, () => ({
                serial: `FT26-${r.outputItemCode || 'CMP'}-001`,
                result: 'OKST',
                rackAssigned: rackCode,
                shelf: resolvedShelf,
                bin: resolvedBin,
                putawayDone: true
              }))
        } : r
      ),
      componentIdentities: (state.componentIdentities || []).map(c => 
        (c.grnNumber === grnId || (grn && (c.grnNumber === grn.grnNumber || c.grnId === grn.id))) ? {
          ...c,
          custodyLocation: rackCode,
          currentRack: rackCode,
          shelf: resolvedShelf,
          bin: resolvedBin,
          binLocation: fullLocation
        } : c
      ),
      items: grn ? (state.items || []).map(i => (i.code === grn.itemCode || i.item_code === grn.itemCode) ? {
        ...i,
        assignedRack: rackCode,
        rackLocation: rackCode,
        shelf: resolvedShelf,
        bin: resolvedBin
      } : i) : state.items
    }));
  },

  assignRackToItem: ({ itemCode, rackCode, moveQuantity, isRjst }) => {
    get()._updateAndSave((state) => ({
      items: (state.items || []).map(i => (i.code === itemCode || i.item_code === itemCode) ? {
        ...i,
        rackLocation: rackCode,
        standardRack: rackCode
      } : i),
      okstReleases: !isRjst ? (state.okstReleases || []).map(o => (o.item_code === itemCode || o.itemCode === itemCode) ? {
        ...o,
        release_location: rackCode,
        releaseLocation: rackCode
      } : o) : state.okstReleases,
      rjstRecords: isRjst ? (state.rjstRecords || []).map(r => (r.item_code === itemCode || r.itemCode === itemCode) ? {
        ...r,
        quarantine_rack: rackCode
      } : r) : state.rjstRecords,
      jobWorkReturns: (state.jobWorkReturns || []).map(r => (r.outputItemCode === itemCode) ? {
        ...r,
        assignedRack: rackCode,
        rackLocation: rackCode,
        targetRack: rackCode,
        returnedPieces: (r.returnedPieces || []).map(p => ({
          ...p,
          rackAssigned: rackCode,
          putawayDone: true
        }))
      } : r),
      componentIdentities: (state.componentIdentities || []).map(c => (c.itemCode === itemCode) ? {
        ...c,
        custodyLocation: rackCode,
        currentRack: rackCode
      } : c)
    }));
  },

  matchJwInvoice: ({ jwPoNumber, invoiceNumber, invoiceAmount, invoiceDate }) => {
    let matchedPo = null;
    get()._updateAndSave((state) => ({
      jobWorkPOs: (state.jobWorkPOs || []).map(p => {
        if (p.poNumber === jwPoNumber || p.id === jwPoNumber) {
          matchedPo = {
            ...p,
            matchedInvoiceNo: invoiceNumber,
            matchedInvoiceAmount: Number(invoiceAmount),
            invoiceMatchStatus: 'MATCHED'
          };
          return matchedPo;
        }
        return p;
      }),
      purchaseOrders: (state.purchaseOrders || []).map(p => {
        if (p.poNumber === jwPoNumber || p.id === jwPoNumber) {
          return {
            ...p,
            matchedInvoiceNo: invoiceNumber,
            matchedInvoiceAmount: Number(invoiceAmount),
            invoiceMatchStatus: 'MATCHED'
          };
        }
        return p;
      })
    }));
    return matchedPo || { poNumber: jwPoNumber, matchedInvoiceNo: invoiceNumber, matchedInvoiceAmount: invoiceAmount };
  },

  approveJobWorkQcDisposition: ({ returnNumber, disposition, remarks }) => {
    const currentEmp = get().currentEmployee;
    get()._updateAndSave((state) => ({
      jobWorkReturns: (state.jobWorkReturns || []).map(r => 
        (r.returnNumber === returnNumber || r.id === returnNumber)
          ? {
              ...r,
              qcDisposition: disposition,
              dispositionApprovedBy: currentEmp ? currentEmp.name : 'QC Manager',
              dispositionApprovedAt: new Date().toISOString()
            }
          : r
      )
    }));
  },

  // ---------------------------------------------
  // MULTI-INPUT JOB WORK TRANSFORMATIONS (Prompt 15: 3 items become 1)
  // ---------------------------------------------
  calculateOutputsPossible: (jwtNo) => {
    const inputLines = get().jwt_input_lines.filter(l => l.jwt_no === jwtNo);
    if (!inputLines.length) return { outputsPossible: 0, breakdowns: [] };

    const breakdowns = inputLines.map(line => {
      const sent = Number(line.qty_sent || 0);
      const scrapped = Number(line.qty_scrapped || 0);
      const returnedUnused = Number(line.qty_returned_unused || 0);
      const consumed = Number(line.qty_consumed || 0);
      const held = Number(line.qty_held || 0);
      const ratio = Number(line.ratio_per_output || 1);

      // Available for consumption is sent minus scrapped, returned unused, and already consumed
      const available = Math.max(0, sent - scrapped - returnedUnused - consumed);
      const maxOutputs = Math.floor(available / (ratio > 0 ? ratio : 1));
      const pendingBalance = Math.max(0, sent - consumed - scrapped - returnedUnused - held);

      return {
        lineId: line.id,
        itemCode: line.item_code,
        itemName: line.item_name,
        ratio,
        sent,
        consumed,
        scrapped,
        returnedUnused,
        held,
        heldReason: line.held_reason || '',
        available,
        maxOutputs,
        pendingBalance
      };
    });

    const outputsPossible = breakdowns.length > 0
      ? Math.max(0, Math.min(...breakdowns.map(b => b.maxOutputs)))
      : 0;

    return { outputsPossible, breakdowns };
  },

  createTransformationBatch: (data) => {
    const {
      jw_po_no = '',
      jwmo_no = '',
      bom_code = 'BOM-SA-100',
      subcontractor_id = 'JW-01',
      subcontractor = 'Bangalore Die Cast Works',
      output_item_code = 'SA-100',
      output_item_name = 'Shaft with Rotor Sub-Assembly',
      planned_qty = 50,
      expected_return_date = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
      inputLines = [],
      remarks = ''
    } = data;

    const currentEmp = get().currentEmployee;
    const timestamp = new Date().toISOString();
    const count = (get().jwt_orders || []).length + 1;
    const jwt_no = `JWT-26-${String(count).padStart(4, '0')}`;

    const newOrder = {
      jwt_no,
      jw_po_no,
      jwmo_no,
      bom_code,
      subcontractor_id,
      subcontractor,
      output_item_code,
      output_item_name,
      planned_qty: Number(planned_qty) || 50,
      status: 'Open',
      expected_return_date,
      created_by: currentEmp ? currentEmp.name : 'Job Work Manager',
      created_at: timestamp,
      remarks: remarks || `Dispatched multi-input transformation batch (${output_item_code})`
    };

    const dcOutNo = `DC-26-${String(count + 300).padStart(4, '0')}`;
    const generatedInputLines = (inputLines.length > 0 ? inputLines : [
      { item_code: 'SH-100', item_name: 'EN-8 Hardened Drive Shaft Blank', ratio_per_output: 1, qty_sent: planned_qty, serial_or_lot: `LOT-SH-${count}` },
      { item_code: 'RT-100', item_name: 'Induction Rotor Core 100mm', ratio_per_output: 1, qty_sent: planned_qty, serial_or_lot: `LOT-RT-${count}` },
      { item_code: 'CS-100', item_name: 'CI Impeller & Casing Raw Body', ratio_per_output: 1, qty_sent: planned_qty, serial_or_lot: `LOT-CS-${count}` }
    ]).map((inp, idx) => ({
      id: `JWT-IN-${Date.now()}-${idx + 1}`,
      jwt_no,
      item_code: inp.item_code,
      item_name: inp.item_name || inp.item_code,
      ratio_per_output: Number(inp.ratio_per_output || 1),
      serial_or_lot: inp.serial_or_lot || `LOT-${inp.item_code}-${count}`,
      qty_sent: Number(inp.qty_sent || planned_qty),
      qty_consumed: 0,
      qty_scrapped: Number(inp.qty_scrapped || 0),
      qty_returned_unused: 0,
      qty_held: 0,
      held_reason: '',
      dc_out_no: inp.dc_out_no || dcOutNo
    }));

    get()._updateAndSave((state) => ({
      jwt_orders: [newOrder, ...(state.jwt_orders || [])],
      jwt_input_lines: [...generatedInputLines, ...(state.jwt_input_lines || [])],
      auditLogs: [
        {
          id: `LOG-${Date.now()}`,
          timestamp,
          action: 'CREATE_TRANSFORMATION_BATCH',
          entityType: 'JOB_WORK_TRANSFORMATION',
          entityId: jwt_no,
          user: currentEmp ? currentEmp.name : 'Job Work Manager',
          details: `Created transformation batch ${jwt_no} for ${newOrder.output_item_name} with ${generatedInputLines.length} input items.`
        },
        ...(state.auditLogs || [])
      ]
    }));

    return newOrder;
  },

  recordTransformationReturn: (returnData) => {
    const {
      jwt_no,
      qty_received,
      qty_okst,
      qty_rjst = 0,
      dc_in_no,
      qc_no,
      leftovers = [], // Array of { item_code, action: 'RETURNED_UNUSED' | 'HELD_AT_VENDOR', qty, reason }
      scrappedInputs = [], // Array of { item_code, qty, reason }
      remarks = ''
    } = returnData;

    const order = (get().jwt_orders || []).find(o => o.jwt_no === jwt_no);
    if (!order) throw new Error(`Transformation batch ${jwt_no} not found.`);

    const { outputsPossible, breakdowns } = get().calculateOutputsPossible(jwt_no);
    const returningQty = Number(qty_received || 0);

    // Rule 3: Strict over-return refusal gate with reason
    if (returningQty > outputsPossible) {
      const bottleNeck = breakdowns.find(b => b.maxOutputs < returningQty) || breakdowns[0];
      const shortfallMsg = `${bottleNeck.itemName} (${bottleNeck.itemCode}) short: ${bottleNeck.available} available, ${returningQty * bottleNeck.ratio} required for ${returningQty} outputs.`;
      throw new Error(`Over-return refused: ${shortfallMsg}`);
    }

    const currentEmp = get().currentEmployee;
    const timestamp = new Date().toISOString();
    const effectiveDcIn = dc_in_no || `DC-IN-${Date.now().toString().slice(-4)}`;
    const effectiveQcNo = qc_no || `QC-CERT-${Date.now().toString().slice(-4)}`;
    const okstCount = Number(qty_okst !== undefined ? qty_okst : returningQty);
    const rjstCount = Number(qty_rjst || 0);

    // Create Output Line
    const outputLine = {
      id: `JWT-OUT-${Date.now()}`,
      jwt_no,
      output_id: `SA-26-${Date.now().toString().slice(-4)}`,
      item_code: order.output_item_code,
      item_name: order.output_item_name,
      qty_received: returningQty,
      qty_okst: okstCount,
      qty_rjst: rjstCount,
      qty_rework: 0,
      qty_scrap: 0,
      dc_in_no: effectiveDcIn,
      qc_no: effectiveQcNo,
      received_at: timestamp
    };

    // Update Input Lines: consume ratios and apply leftovers / vendor scrap
    const currentLines = [...(get().jwt_input_lines || [])];
    const newGenealogyLinks = [];

    const updatedLines = currentLines.map(line => {
      if (line.jwt_no !== jwt_no) return line;

      const consumedNow = returningQty * Number(line.ratio_per_output || 1);
      const leftover = (leftovers || []).find(l => l.item_code === line.item_code);
      const scrap = (scrappedInputs || []).find(s => s.item_code === line.item_code);

      let addReturnedUnused = 0;
      let addHeld = 0;
      let heldReason = line.held_reason || '';

      if (leftover) {
        if (leftover.action === 'RETURNED_UNUSED') {
          addReturnedUnused = Number(leftover.qty || 0);
        } else if (leftover.action === 'HELD_AT_VENDOR') {
          addHeld = Number(leftover.qty || 0);
          heldReason = leftover.reason || 'Held at vendor for next order';
        }
      }

      let addScrapped = scrap ? Number(scrap.qty || 0) : 0;

      // Generate genealogy links for the 3 constituent items
      for (let i = 1; i <= returningQty; i++) {
        const serialSuffix = String(i).padStart(4, '0');
        const outputSerial = `SA-26-${serialSuffix}`;
        const inputSerial = `${line.item_code.split('-')[0]}-26-${serialSuffix}`;

        newGenealogyLinks.push({
          id: `GL-${Date.now()}-${line.item_code}-${i}`,
          output_id: outputSerial,
          input_item_code: line.item_code,
          input_item_name: line.item_name,
          input_id_or_lot: line.serial_or_lot || inputSerial,
          qty_per_output: line.ratio_per_output,
          pairing_basis: 'Scanned pair',
          jwt_no,
          quality_status: i <= okstCount ? 'OKST' : 'RJST',
          created_at: timestamp
        });
      }

      return {
        ...line,
        qty_consumed: Number(line.qty_consumed || 0) + consumedNow,
        qty_scrapped: Number(line.qty_scrapped || 0) + addScrapped,
        qty_returned_unused: Number(line.qty_returned_unused || 0) + addReturnedUnused,
        qty_held: Number(line.qty_held || 0) + addHeld,
        held_reason: heldReason
      };
    });

    // Check if Transformation Batch is fully closed
    const batchLines = updatedLines.filter(l => l.jwt_no === jwt_no);
    const isFullyReconciled = batchLines.every(l => {
      const balance = Number(l.qty_sent) - (Number(l.qty_consumed) + Number(l.qty_scrapped) + Number(l.qty_returned_unused) + Number(l.qty_held));
      return balance === 0 && Number(l.qty_held) === 0;
    });

    const isClosed = isFullyReconciled && (batchLines.reduce((acc, l) => acc + (l.qty_sent - l.qty_consumed - l.qty_scrapped - l.qty_returned_unused), 0) === 0);
    const newStatus = isClosed ? 'Closed' : 'Partly returned';

    get()._updateAndSave((state) => ({
      jwt_output_lines: [outputLine, ...(state.jwt_output_lines || [])],
      jwt_input_lines: updatedLines,
      genealogy_links: [...newGenealogyLinks, ...(state.genealogy_links || [])],
      jwt_orders: (state.jwt_orders || []).map(o => o.jwt_no === jwt_no ? {
        ...o,
        status: newStatus,
        closed_at: isClosed ? timestamp : o.closed_at,
        remarks: remarks || o.remarks
      } : o),
      auditLogs: [
        {
          id: `LOG-${Date.now()}`,
          timestamp,
          action: 'RECORD_TRANSFORMATION_RETURN',
          entityType: 'JOB_WORK_TRANSFORMATION',
          entityId: jwt_no,
          user: currentEmp ? currentEmp.name : 'Job Work Manager',
          details: `Received ${returningQty} units (${okstCount} OKST, ${rjstCount} RJST) for transformation ${jwt_no}. Status: ${newStatus}.`
        },
        ...(state.auditLogs || [])
      ]
    }));

    return { jwt_no, outputLine, newStatus };
  },

  // ---------------------------------------------
  // DEPARTMENT 7: ASSEMBLY & FINISHED GOODS WAREHOUSE
  // ---------------------------------------------
  createAssembly: (assemblyData) => {
    const { moId, productModel, inputComponentIds, pumpSerialNumber, rackLocation } = assemblyData;
    const currentEmp = get().currentEmployee;
    const timestamp = new Date().toISOString();

    const serialNumber = pumpSerialNumber || `FT-PUMP-${new Date().getFullYear()}-${String(get().finishedGoods.length + 1).padStart(3, '0')}`;
    const assemblyId = `ASY-${Date.now()}`;

    // Mark all input components as CONSUMED, retain parent-child link
    const updatedComponents = get().componentIdentities.map(c => {
      if (inputComponentIds.includes(c.componentId)) {
        return {
          ...c,
          lifecycleStatus: 'CONSUMED',
          custodyLocation: 'PRODUCTION',
          genealogy: {
            ...c.genealogy,
            children: [...(c.genealogy.children || []), serialNumber]
          }
        };
      }
      return c;
    });

    const newAssembly = {
      id: assemblyId,
      assemblyCode: `ASM-${String(get().assemblies.length + 1).padStart(4, '0')}`,
      moId: moId || null,
      productModel,
      serialNumber,
      inputComponents: inputComponentIds,
      assembledBy: currentEmp ? currentEmp.name : 'Assembly Operator',
      timestamp
    };

    const newFG = {
      id: `FG-${Date.now()}`,
      serialNumber,
      productModel,
      moId: moId || null,
      assemblyId,
      inputComponents: inputComponentIds,
      warehouseRack: rackLocation || 'FG-RACK-A1',
      qualityStatus: 'QC_PENDING', // Awaits pump testing
      custodyLocation: 'FINISHED_GOODS',
      lifecycleStatus: 'FINISHED',
      assembledAt: timestamp,
      dispatchedAt: null,
      customerName: null
    };

    const newTx = {
      id: `TX-${Date.now()}`,
      transactionId: `TX-ASM-${Date.now()}`,
      materialId: serialNumber,
      batchId: 'FG-ASSEMBLY',
      quantity: 1,
      uom: 'UNIT',
      sourceLocation: 'PRODUCTION_WIP',
      destinationLocation: newFG.warehouseRack,
      type: 'ASSEMBLY_COMPLETION',
      qualityState: 'QC_PENDING',
      lifecycleState: 'FINISHED',
      employee: currentEmp ? currentEmp.name : 'Assembly Operator',
      timestamp,
      linkedDocument: serialNumber,
      remarks: `Assembled finished pump with ${inputComponentIds.length} input components`
    };

    get()._updateAndSave((state) => ({
      assemblies: [newAssembly, ...state.assemblies],
      finishedGoods: [newFG, ...state.finishedGoods],
      componentIdentities: updatedComponents,
      transactions: [newTx, ...state.transactions],
      manufacturingOrders: moId ? state.manufacturingOrders.map(m => m.id === moId ? {
        ...m,
        completedQuantity: (m.completedQuantity || 0) + 1,
        status: (m.completedQuantity || 0) + 1 >= m.targetQuantity ? 'COMPLETED' : 'IN_PROGRESS'
      } : m) : state.manufacturingOrders
    }));

    return newFG;
  },

  recordPumpTest: (testData) => {
    const { pumpSerialNumber, parameters, result, measuredValues, acceptanceLimits, remarks } = testData;
    const currentEmp = get().currentEmployee;
    const timestamp = new Date().toISOString();

    const pump = get().finishedGoods.find(f => f.serialNumber === pumpSerialNumber);
    if (!pump) throw new Error('Finished pump not found.');

    const newTest = {
      id: `TST-${Date.now()}`,
      testReportNumber: `TEST-${String(get().pumpTests.length + 1).padStart(4, '0')}`,
      pumpSerialNumber,
      productModel: pump.productModel,
      parameters: parameters || 'Flow Rate (Q), Total Head (H), Input Power (P), Vibration',
      measuredValues: measuredValues || {},
      acceptanceLimits: acceptanceLimits || {},
      result: result || 'PASS', // PASS | FAIL
      inspector: currentEmp ? currentEmp.name : 'Quality Inspector',
      timestamp,
      remarks: remarks || ''
    };

    const newQuality = result === 'PASS' ? 'OKST' : 'RJST';

    get()._updateAndSave((state) => ({
      pumpTests: [newTest, ...state.pumpTests],
      finishedGoods: state.finishedGoods.map(f => f.serialNumber === pumpSerialNumber ? {
        ...f,
        qualityStatus: newQuality
      } : f)
    }));

    return newTest;
  },

  recordFastenerCount: (countData) => {
    const currentEmp = get().currentEmployee;
    const countNo = `FC-${new Date().getFullYear()}-${String((get().fastenerCounts?.length || 0) + 1).padStart(4, '0')}`;
    const sampleQty = Number(countData.sample_qty || countData.sampleQty) || 1;
    const sampleWt = Number(countData.sample_weight_g || countData.sampleWeightG) || 0;
    const unitWt = Number(countData.unit_weight_g || countData.unitWeightG) || (sampleQty > 0 ? Number((sampleWt / sampleQty).toFixed(3)) : 1);
    const tare = Number(countData.tare_g || countData.tare) || 0;
    const gross = Number(countData.gross_weight_g || countData.grossWeight) || 0;
    const net = Math.max(0, gross - tare);
    const countedQty = Math.round(net / (unitWt || 1));
    const sysBal = Number(countData.system_balance || countData.systemBalance) || 0;
    const varPcs = countedQty - sysBal;
    const varPct = sysBal ? Number(((varPcs / sysBal) * 100).toFixed(2)) : 0;
    const tolPct = Number(countData.tolerance_pct || 2);
    const isOk = Math.abs(varPct) <= tolPct;
    const action = isOk ? 'OK' : 'Recount';
    const adjNo = isOk ? '-' : `ADJ-${new Date().getFullYear()}-${String((get().stockAdjustments?.length || 0) + 1).padStart(4, '0')}`;

    const newCount = {
      id: `FC-REC-${Date.now()}`,
      fastener_count_id: countNo,
      count_no: countNo,
      pump_assembly_id: countData.pump_assembly_id || 'ASM-SMP-0001',
      pump_assembly_component_id: countData.pump_assembly_component_id || 'ASM-SMP-0001-C01',
      fastener_item_id: countData.item_id || 'ITM002',
      fastener_item_code: countData.item_code || 'FT-1530-CAS',
      item_code: countData.item_code || 'FT-1530-CAS',
      fastener_description: countData.item_name || 'Pump Casing Fastener Set',
      count_method: 'Weight Based',
      sample_weight_g: sampleWt,
      unit_weight_g: unitWt,
      calculated_count: countedQty,
      verified_count: countedQty,
      variance_count: varPcs,
      sample_qty: sampleQty,
      tare_g: tare,
      gross_weight_g: gross,
      net_weight_g: net,
      counted_qty: countedQty,
      system_balance: sysBal,
      variance_pcs: varPcs,
      variance_pct: varPct,
      tolerance_pct: tolPct,
      action,
      adj_no: adjNo,
      uom: countData.uom || 'PCS',
      counted_by: currentEmp ? currentEmp.name : 'STORE-01',
      counted_at: new Date().toISOString(),
      count_date: new Date().toISOString().split('T')[0],
      count_status: isOk ? 'Verified' : 'Recount Flagged',
      verification_status: isOk ? 'Verified' : 'Pending Verification',
      remarks: countData.remarks || 'Weight-based fastener scale count'
    };

    get()._updateAndSave((state) => ({
      fastenerCounts: [newCount, ...(state.fastenerCounts || [])]
    }));

    return newCount;
  },

  createAssemblyOrder: (asmData) => {
    const currentEmp = get().currentEmployee;
    const count = (get().pumpAssemblies?.length || get().assemblies?.length || 0) + 1;
    const asmId = `ASM-SMP-${String(count).padStart(4, '0')}`;
    const orderNo = `ASM-${new Date().getFullYear()}-SMP-${String(count).padStart(4, '0')}`;

    const newAsm = {
      id: `ASM-${Date.now()}`,
      pump_assembly_id: asmId,
      assembly_order_no: orderNo,
      production_requisition_id: asmData.prId || `PR-SMP-${String(count).padStart(4, '0')}`,
      bom_id: asmData.bomId || 'BOM0001',
      finished_item_id: asmData.itemId || 'ITM001',
      finished_item_code: asmData.itemCode || 'FT-1530-ASM',
      plant: asmData.plant || 'Bangalore Plant',
      planned_qty: Number(asmData.plannedQty) || 4,
      uom: asmData.uom || 'NOS',
      planned_start_date: asmData.startDate || new Date().toISOString(),
      planned_end_date: asmData.endDate || new Date(Date.now() + 86400000 * 3).toISOString(),
      actual_start_date: new Date().toISOString(),
      actual_end_date: null,
      assembly_status: 'In Progress',
      pump_assembly_component_id: `${asmId}-C01`,
      component_item_code: asmData.componentCode || 'FT-1530-CAS',
      component_item_name: asmData.componentName || 'Pump Casing',
      qty_per_assembly: 1,
      required_qty: Number(asmData.plannedQty) || 4,
      issued_qty: Number(asmData.plannedQty) || 4,
      returned_qty: 0,
      uom_2: 'NOS',
      issue_method: 'Scan Issue',
      createdAt: new Date().toISOString(),
      createdBy: currentEmp ? currentEmp.name : 'Assembly Staff'
    };

    get()._updateAndSave((state) => ({
      pumpAssemblies: [newAsm, ...(state.pumpAssemblies || [])],
      assemblies: [newAsm, ...(state.assemblies || [])]
    }));

    return newAsm;
  },

  completeAssemblyOrder: (asmId, verificationData = {}) => {
    const currentEmp = get().currentEmployee;
    const nowStr = new Date().toISOString();
    const updater = (list) => (list || []).map(a => {
      if ((a.pump_assembly_id && a.pump_assembly_id.toUpperCase() === String(asmId).toUpperCase()) ||
          (a.assembly_order_no && a.assembly_order_no.toUpperCase() === String(asmId).toUpperCase()) ||
          (a.id && a.id.toUpperCase() === String(asmId).toUpperCase())) {
        return {
          ...a,
          assembly_status: 'Completed',
          actual_end_date: nowStr,
          verified_by: verificationData.verifiedBy || (currentEmp ? currentEmp.name : 'Assembly Staff'),
          verified_at: nowStr,
          verification_notes: verificationData.remarks || 'Production-ready assembly, fastener counts, and hydro test verified.',
          qc_signoff: true
        };
      }
      return a;
    });

    get()._updateAndSave((state) => ({
      pumpAssemblies: updater(state.pumpAssemblies),
      assemblies: updater(state.assemblies)
    }));

    return true;
  },

  updateAssemblyStatus: (asmId, newStatus, remarks) => {
    const currentEmp = get().currentEmployee;
    const nowStr = new Date().toISOString();
    const updater = (list) => (list || []).map(a => {
      if ((a.pump_assembly_id && a.pump_assembly_id.toUpperCase() === String(asmId).toUpperCase()) ||
          (a.assembly_order_no && a.assembly_order_no.toUpperCase() === String(asmId).toUpperCase()) ||
          (a.id && a.id.toUpperCase() === String(asmId).toUpperCase())) {
        const isCompleted = String(newStatus).toUpperCase() === 'COMPLETED';
        return {
          ...a,
          assembly_status: newStatus,
          actual_end_date: isCompleted ? (a.actual_end_date || nowStr) : null,
          updatedBy: currentEmp ? currentEmp.name : 'Assembly Staff',
          updatedAt: nowStr,
          statusRemarks: remarks || a.statusRemarks
        };
      }
      return a;
    });

    get()._updateAndSave((state) => ({
      pumpAssemblies: updater(state.pumpAssemblies),
      assemblies: updater(state.assemblies)
    }));

    return true;
  },

  recordAssemblyTest: (testData) => {
    const currentEmp = get().currentEmployee;
    const count = (get().pumpTests?.length || 0) + 1;
    const testId = `PT-SMP-${String(count).padStart(4, '0')}`;
    const testNo = `PT-${new Date().getFullYear()}-SMP-${String(count).padStart(4, '0')}`;

    const newTest = {
      id: `PT-${Date.now()}`,
      pump_test_id: testId,
      pump_assembly_id: testData.assemblyId || 'ASM-SMP-0001',
      test_no: testNo,
      test_date: new Date().toISOString(),
      test_type: testData.testType || 'Hydrostatic',
      test_pressure_bar: Number(testData.pressure) || 5,
      flow_rate_lpm: Number(testData.flowRate) || 48,
      head_m: Number(testData.head) || 20,
      motor_current_amp: Number(testData.current) || 2.2,
      vibration_mm_s: Number(testData.vibration) || 1.3,
      temperature_c: Number(testData.temperature) || 35,
      test_result: testData.result || 'Pass',
      tested_by: currentEmp ? currentEmp.name : 'TEST-ENG-01',
      remarks: testData.remarks || 'Hydrostatic & dynamic performance testing certified',
      created_at: new Date().toISOString()
    };

    get()._updateAndSave((state) => ({
      pumpTests: [newTest, ...(state.pumpTests || [])]
    }));

    return newTest;
  },

  // ---------------------------------------------
  // DEPARTMENT 8: SALES & CUSTOMER DISPATCH (MAKER-CHECKER GOVERNANCE)
  // ---------------------------------------------
  createCustomer: (custData) => {
    const currentEmp = get().currentEmployee;
    const count = (get().customers?.length || 0) + 1;
    const customer_code = custData.customer_code || `CU-SMP-${String(count).padStart(4, '0')}`;
    const newCust = {
      id: `CUST-SMP-${String(count).padStart(3, '0')}`,
      customer_code,
      name: custData.name || custData.customer_name || 'New Enterprise Client',
      customer_name: custData.name || custData.customer_name || 'New Enterprise Client',
      customer_type: custData.customer_type || 'Business',
      contact_person: custData.contact_person || '',
      email: custData.email || '',
      phone: custData.phone || '',
      gstin: custData.gstin || '',
      pan: custData.pan || '',
      billing_address: custData.billing_address || '',
      shipping_address: custData.shipping_address || custData.billing_address || '',
      city: custData.city || '',
      state: custData.state || 'Karnataka',
      postal_code: custData.postal_code || '',
      country: custData.country || 'India',
      currency: custData.currency || 'INR',
      payment_terms: custData.payment_terms || 'Net 30',
      credit_limit: Number(custData.credit_limit || custData.credit_limit_inr) || 500000,
      credit_limit_inr: Number(custData.credit_limit || custData.credit_limit_inr) || 500000,
      credit_days: Number(custData.credit_days) || 30,
      status: custData.status || 'Pending Approval', // Staff creates as Pending Approval for Manager
      created_date: new Date().toISOString(),
      createdBy: currentEmp ? currentEmp.name : 'Sales Staff',
      remarks: custData.remarks || 'Registered via Customer Accounts Master'
    };

    get()._updateAndSave((state) => ({
      customers: [newCust, ...(state.customers || [])]
    }));
    return newCust;
  },

  updateCustomer: (customerCode, custData) => {
    const currentEmp = get().currentEmployee;
    const prevCustomer = (get().customers || []).find(c =>
      (c.customer_code && c.customer_code.toUpperCase() === String(customerCode).toUpperCase()) ||
      (c.id && c.id.toUpperCase() === String(customerCode).toUpperCase())
    );

    get()._updateAndSave((state) => {
      let savedCustomer = null;
      const nextCustomers = (state.customers || []).map(c => {
        if ((c.customer_code && c.customer_code.toUpperCase() === String(customerCode).toUpperCase()) ||
            (c.id && c.id.toUpperCase() === String(customerCode).toUpperCase())) {
          const resolvedName = custData.name || custData.customer_name || c.name || c.customer_name;
          savedCustomer = {
            ...c,
            ...custData,
            name: resolvedName,
            customer_name: resolvedName,
            modified_by: currentEmp ? currentEmp.name : 'Executive Management (CEO)',
            modified_at: new Date().toISOString()
          };
          return savedCustomer;
        }
        return c;
      });
      const synced = savedCustomer ? propagateCustomerToDownstream(state, savedCustomer, prevCustomer) : {};
      return {
        customers: nextCustomers,
        ...synced
      };
    });
    return true;
  },

  approveCustomer: (customerCode, isApproved = true) => {
    const currentEmp = get().currentEmployee;
    const nowStr = new Date().toISOString();
    const updater = (list) => (list || []).map(c => {
      if ((c.customer_code && c.customer_code.toUpperCase() === String(customerCode).toUpperCase()) ||
          (c.id && c.id.toUpperCase() === String(customerCode).toUpperCase())) {
        return {
          ...c,
          status: isApproved ? 'Active' : 'Draft',
          approved_by: currentEmp ? currentEmp.name : 'Executive Management (CEO)',
          approved_at: nowStr
        };
      }
      return c;
    });

    get()._updateAndSave((state) => ({
      customers: updater(state.customers)
    }));
    return true;
  },

  blockCustomer: (customerCode, reason) => {
    const currentEmp = get().currentEmployee;
    const updater = (list) => (list || []).map(c => {
      if ((c.customer_code && c.customer_code.toUpperCase() === String(customerCode).toUpperCase()) ||
          (c.id && c.id.toUpperCase() === String(customerCode).toUpperCase())) {
        return {
          ...c,
          status: 'Blocked',
          blocked_reason: reason || 'Commercial hold placed by CEO',
          blocked_by: currentEmp ? currentEmp.name : 'Executive Management (CEO)',
          blocked_at: new Date().toISOString()
        };
      }
      return c;
    });

    get()._updateAndSave((state) => ({
      customers: updater(state.customers)
    }));
    return true;
  },

  unblockCustomer: (customerCode) => {
    const currentEmp = get().currentEmployee;
    const updater = (list) => (list || []).map(c => {
      if ((c.customer_code && c.customer_code.toUpperCase() === String(customerCode).toUpperCase()) ||
          (c.id && c.id.toUpperCase() === String(customerCode).toUpperCase())) {
        return {
          ...c,
          status: 'Active',
          blocked_reason: null,
          unblocked_by: currentEmp ? currentEmp.name : 'Executive Management (CEO)',
          unblocked_at: new Date().toISOString()
        };
      }
      return c;
    });

    get()._updateAndSave((state) => ({
      customers: updater(state.customers)
    }));
    return true;
  },

  rejectCustomer: (customerCode, reason) => {
    const currentEmp = get().currentEmployee;
    const nowStr = new Date().toISOString();
    const updater = (list) => (list || []).map(c => {
      if ((c.customer_code && c.customer_code.toUpperCase() === String(customerCode).toUpperCase()) ||
          (c.id && c.id.toUpperCase() === String(customerCode).toUpperCase())) {
        return {
          ...c,
          status: 'Rejected',
          rejection_reason: reason || 'Account KYC / commercial registration rejected by CEO',
          rejected_by: currentEmp ? currentEmp.name : 'Executive Management (CEO)',
          rejected_at: nowStr
        };
      }
      return c;
    });

    get()._updateAndSave((state) => ({
      customers: updater(state.customers)
    }));
    return true;
  },

  deleteCustomer: (customerCode, reason) => {
    const currentEmp = get().currentEmployee;
    const cust = (get().customers || []).find(c =>
      (c.customer_code && c.customer_code.toUpperCase() === String(customerCode).toUpperCase()) ||
      (c.id && c.id.toUpperCase() === String(customerCode).toUpperCase())
    );
    if (!cust) return false;

    const deletedRecord = {
      ...cust,
      deletedAt: new Date().toISOString(),
      deletedBy: currentEmp ? currentEmp.name : 'Executive Management (CEO)',
      deleteReason: reason || 'Archived by manager'
    };

    get()._updateAndSave((state) => ({
      customers: (state.customers || []).filter(c =>
        c.customer_code?.toUpperCase() !== String(customerCode).toUpperCase() &&
        c.id?.toUpperCase() !== String(customerCode).toUpperCase()
      ),
      deletedCustomers: [deletedRecord, ...(state.deletedCustomers || [])]
    }));
    return true;
  },

  createSalesOrder: (soData) => {
    const currentEmp = get().currentEmployee;
    const count = (get().salesOrders?.length || 0) + 1;
    const year = new Date().getFullYear();
    const soNumber = soData.so_no || soData.soNumber || `SO-${year}-SMP-${String(count).padStart(4, '0')}`;
    const oaNumber = soData.oa_no || soData.oaNumber || `OA-${year}-${String(count).padStart(4, '0')}`;
    const qty = Number(soData.orderedQuantity || soData.qty) || 1;
    const rate = Number(soData.pricePerUnit || soData.rate) || 18000;
    const subtotal = Number(soData.subtotal || (qty * rate));
    const tax = Number(soData.tax_amount || (subtotal * 0.18));
    const grand_total = Number(soData.grand_total || (subtotal + tax));
    const initialStatus = soData.status || 'Pending Approval';

    const newSO = {
      id: `SO-SMP-${Date.now()}-${String(count).padStart(4, '0')}`,
      so_no: soNumber,
      soNumber,
      oa_no: oaNumber,
      oaNumber,
      oa_date: new Date().toISOString().slice(0, 10),
      oa_status: String(initialStatus).toUpperCase() === 'DRAFT' ? 'Draft OA' : 'Pending CEO Approval',
      thirdPartyInspection: Boolean(soData.thirdPartyInspection ?? soData.third_party_inspection),
      third_party_inspection: Boolean(soData.thirdPartyInspection ?? soData.third_party_inspection),
      thirdPartyInspectionAgency: soData.thirdPartyInspectionAgency || '',
      acknowledgement_terms: soData.acknowledgement_terms || soData.delivery_terms || 'Order accepted subject to CEO confirmation & standard pump warranty terms.',
      customer_id: soData.customer_id || soData.customer_code || 'CUST-SMP-001',
      customer_code: soData.customer_code || 'CU-SMP-0001',
      customerName: soData.customerName || 'Customer Client',
      customer_po_no: soData.customer_po_no || `PO/${year}/${count}`,
      customer_po_date: soData.customer_po_date || new Date().toISOString().slice(0, 10),
      order_date: soData.order_date || new Date().toISOString().slice(0, 10),
      delivery_date: soData.delivery_date || new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
      currency: 'INR',
      payment_terms: soData.payment_terms || 'Net 30',
      billing_address: soData.billing_address || '',
      shipping_address: soData.shipping_address || '',
      productModel: soData.productModel || 'Transformer Oil Pump Assembly',
      item_code: soData.item_code || soData.productCode || 'FT-1530-ASM',
      qty,
      orderedQuantity: qty,
      dispatchedQuantity: 0,
      rate,
      pricePerUnit: rate,
      subtotal,
      tax_amount: tax,
      grand_total,
      total_amount: grand_total,
      credit_check: 'Pending',
      allocation_status: 'Unallocated',
      status: initialStatus,
      createdBy: currentEmp ? currentEmp.name : 'Sales Staff',
      createdAt: new Date().toISOString(),
      remarks: soData.remarks || 'Standard customer sales order with Order Acknowledgement (OA)'
    };

    get()._updateAndSave((state) => ({
      salesOrders: [newSO, ...(state.salesOrders || [])],
      notifications: [
        {
          id: `NOTIF-SO-${Date.now()}`,
          department: 'Sales',
          targetRole: 'CEO',
          title: 'Sales Order & OA Pending CEO Approval',
          message: `${newSO.so_no} / ${newSO.oa_no} for ${newSO.customerName} (₹${grand_total.toLocaleString('en-IN')}) submitted for CEO approval.`,
          timestamp: new Date().toISOString(),
          read: false
        },
        {
          id: `NOTIF-SO-PLN-${Date.now() + 1}`,
          department: 'Production',
          targetRole: 'PRODUCTION_PLANNER',
          title: `New Sales OA Logged: ${newSO.oa_no}`,
          message: `Sales created ${newSO.oa_no} (${newSO.item_code} · ${qty} Nos, due ${newSO.delivery_date}) — awaiting CEO approval for MRP run.`,
          timestamp: new Date().toISOString(),
          read: false
        },
        ...(state.notifications || [])
      ],
      auditLogs: [
        {
          id: `AUD-SO-${Date.now()}`,
          module: 'Sales & OA',
          documentId: newSO.so_no,
          action: 'CREATE_SALES_ORDER_OA',
          details: `Created SO ${newSO.so_no} & Order Acknowledgement ${newSO.oa_no} (${initialStatus})`,
          actor: newSO.createdBy,
          timestamp: new Date().toISOString()
        },
        ...(state.auditLogs || [])
      ]
    }));
    return newSO;
  },

  updateSalesOrder: (soNo, soData) => {
    const currentEmp = get().currentEmployee;
    const isCeoActor = ['CEO', 'MANAGEMENT'].includes(String(get().activeRole || currentEmp?.role || '').toUpperCase());
    const nowStr = new Date().toISOString();
    const targetUpper = String(soNo).toUpperCase();
    let prevRecord = null;
    let updatedRecord = null;

    get()._updateAndSave((state) => {
      const nextSalesOrders = (state.salesOrders || []).map((s) => {
        const matches =
          (s.so_no && s.so_no.toUpperCase() === targetUpper) ||
          (s.soNumber && s.soNumber.toUpperCase() === targetUpper) ||
          (s.oa_no && s.oa_no.toUpperCase() === targetUpper) ||
          (s.id && s.id.toUpperCase() === targetUpper);
        if (!matches) return s;

        prevRecord = s;
        const nextQty = Number(soData.orderedQuantity ?? soData.qty ?? s.orderedQuantity ?? s.qty ?? 1);
        const nextRate = Number(soData.pricePerUnit ?? soData.rate ?? s.pricePerUnit ?? s.rate ?? 18000);
        const qtyOrRateChanged =
          (soData.orderedQuantity !== undefined && Number(soData.orderedQuantity) !== Number(s.orderedQuantity ?? s.qty)) ||
          (soData.pricePerUnit !== undefined && Number(soData.pricePerUnit) !== Number(s.pricePerUnit ?? s.rate));
        const recalcSub = qtyOrRateChanged
          ? nextQty * nextRate
          : Number(soData.subtotal ?? s.subtotal ?? nextQty * nextRate);
        const recalcTax = qtyOrRateChanged
          ? Math.round(recalcSub * 0.18 * 100) / 100
          : Number(soData.tax_amount ?? Math.round(recalcSub * 0.18 * 100) / 100);
        const recalcGrand = soData.grand_total !== undefined && !qtyOrRateChanged
          ? Number(soData.grand_total)
          : Math.round((recalcSub + recalcTax) * 100) / 100;

        const nextOaNo = soData.oa_no || soData.oaNumber || s.oa_no || s.oaNumber;
        const nextItemCode = (soData.item_code || soData.productCode || s.item_code || s.productCode || 'FT-1530-ASM').toUpperCase();
        const nextModel = soData.productModel || s.productModel || 'Transformer Oil Pump Assembly';
        const nextCustName = soData.customerName || soData.customer_name || s.customerName || s.customer_name;
        const resubmit = Boolean(soData.resubmitForCeoApproval);

        const nextItems = (s.items && s.items.length > 0)
          ? s.items.map((it, idx) =>
              idx === 0
                ? {
                    ...it,
                    item_code: nextItemCode,
                    item_description: nextModel,
                    ordered_quantity: nextQty,
                    unit_price: nextRate,
                    line_total: recalcSub
                  }
                : it
            )
          : [{ item_code: nextItemCode, item_description: nextModel, ordered_quantity: nextQty, unit_price: nextRate, line_total: recalcSub }];

        updatedRecord = {
          ...s,
          ...soData,
          oa_no: nextOaNo,
          oaNumber: nextOaNo,
          oa_date: s.oa_date || s.order_date || nowStr.slice(0, 10), // Fixed OA Date — never modifiable after creation
          thirdPartyInspection: soData.thirdPartyInspection !== undefined
            ? Boolean(soData.thirdPartyInspection)
            : (soData.third_party_inspection !== undefined ? Boolean(soData.third_party_inspection) : Boolean(s.thirdPartyInspection ?? s.third_party_inspection)),
          third_party_inspection: soData.thirdPartyInspection !== undefined
            ? Boolean(soData.thirdPartyInspection)
            : (soData.third_party_inspection !== undefined ? Boolean(soData.third_party_inspection) : Boolean(s.thirdPartyInspection ?? s.third_party_inspection)),
          thirdPartyInspectionAgency: soData.thirdPartyInspectionAgency !== undefined
            ? soData.thirdPartyInspectionAgency
            : (s.thirdPartyInspectionAgency || ''),
          customerName: nextCustName,
          customer_name: nextCustName,
          item_code: nextItemCode,
          productCode: nextItemCode,
          productModel: nextModel,
          qty: nextQty,
          orderedQuantity: nextQty,
          rate: nextRate,
          pricePerUnit: nextRate,
          subtotal: recalcSub,
          tax_amount: recalcTax,
          grand_total: recalcGrand,
          total_amount: recalcGrand,
          items: nextItems,
          ...(resubmit
            ? {
                status: 'Pending Approval',
                oa_status: 'Pending CEO Approval',
                rejection_reason: null
              }
            : {}),
          modified_by: currentEmp ? currentEmp.name : (isCeoActor ? 'Executive Management (CEO)' : 'Sales Staff'),
          modified_at: nowStr
        };
        return updatedRecord;
      });

      // Propagate any OA / Item / Customer edits into OA Phased Calendar Forecasts
      const oldOaUpper = String(prevRecord?.oa_no || prevRecord?.oaNumber || '').toUpperCase();
      const oldSoUpper = String(prevRecord?.so_no || prevRecord?.soNumber || '').toUpperCase();
      const nextOaForecasts = updatedRecord
        ? (state.oaForecasts || []).map((fc) => {
            const fcOaUpper = String(fc.oaNo || '').toUpperCase();
            const fcSoUpper = String(fc.soNo || '').toUpperCase();
            if ((oldOaUpper && fcOaUpper === oldOaUpper) || (oldSoUpper && fcSoUpper === oldSoUpper)) {
              return {
                ...fc,
                oaNo: updatedRecord.oa_no || fc.oaNo,
                customerName: updatedRecord.customerName || fc.customerName,
                itemCode: updatedRecord.item_code || fc.itemCode,
                itemName: updatedRecord.productModel || fc.itemName
              };
            }
            return fc;
          })
        : state.oaForecasts;

      return {
        salesOrders: nextSalesOrders,
        oaForecasts: nextOaForecasts,
        notifications: updatedRecord
          ? [
              {
                id: `NOTIF-SO-UPD-${Date.now()}`,
                department: 'Sales',
                targetRole: isCeoActor ? 'SALES_STAFF' : 'CEO',
                title: updatedRecord.resubmitForCeoApproval
                  ? 'Order Acknowledgement Resubmitted for CEO Approval'
                  : isCeoActor
                  ? 'Order Acknowledgement Updated by CEO'
                  : 'Order Acknowledgement Updated',
                message: `${updatedRecord.oa_no || soNo} (${updatedRecord.customerName}) updated by ${currentEmp?.name || (isCeoActor ? 'CEO' : 'Sales Staff')}.`,
                timestamp: nowStr,
                read: false
              },
              ...(state.notifications || [])
            ]
          : state.notifications,
        auditLogs: updatedRecord
          ? [
              {
                id: `AUD-SO-UPD-${Date.now()}`,
                module: 'Sales & OA',
                documentId: updatedRecord.so_no || String(soNo),
                action: 'UPDATE_SALES_ORDER_OA',
                details: `Updated OA ${updatedRecord.oa_no} (${updatedRecord.orderedQuantity} Nos, ₹${Number(updatedRecord.grand_total || 0).toLocaleString('en-IN')})`,
                actor: currentEmp?.name || (isCeoActor ? 'Executive Management (CEO)' : 'Sales Staff'),
                timestamp: nowStr
              },
              ...(state.auditLogs || [])
            ]
          : state.auditLogs
      };
    });
    return true;
  },

  approveSalesOrder: (soNo, isApproved = true) => {
    const currentEmp = get().currentEmployee;
    const nowStr = new Date().toISOString();
    const approverName = currentEmp ? currentEmp.name : 'Executive Management (CEO)';
    const updater = (list) => (list || []).map(s => {
      if ((s.so_no && s.so_no.toUpperCase() === String(soNo).toUpperCase()) ||
          (s.soNumber && s.soNumber.toUpperCase() === String(soNo).toUpperCase()) ||
          (s.id && s.id.toUpperCase() === String(soNo).toUpperCase())) {
        const oaNo = s.oa_no || s.oaNumber || `OA-${s.so_no || s.soNumber}`;
        return {
          ...s,
          oa_no: oaNo,
          oaNumber: oaNo,
          oa_date: s.oa_date || nowStr.slice(0, 10),
          oa_status: isApproved ? 'Acknowledged (CEO Approved)' : 'Draft OA',
          status: isApproved ? 'Confirmed' : 'Draft',
          credit_check: isApproved ? 'OK' : 'Pending',
          allocation_status: isApproved ? 'Allocated' : 'Unallocated',
          approved_by: approverName,
          approvedBy: approverName,
          approved_at: nowStr,
          rejection_reason: null
        };
      }
      return s;
    });

    get()._updateAndSave((state) => ({
      salesOrders: updater(state.salesOrders),
      notifications: [
        {
          id: `NOTIF-SO-APR-${Date.now()}`,
          department: 'Sales',
          targetRole: 'SALES_STAFF',
          title: 'Order Acknowledgement Approved by CEO',
          message: `OA for ${soNo} has been ${isApproved ? 'Acknowledged & Approved by CEO' : 'returned to Draft'}.`,
          timestamp: nowStr,
          read: false
        },
        ...(isApproved
          ? [
              {
                id: `NOTIF-SO-PLN-APR-${Date.now() + 1}`,
                department: 'Production',
                targetRole: 'PRODUCTION_PLANNER',
                title: `Sales OA Approved for MRP: ${soNo}`,
                message: `CEO approved ${soNo}. Select this OA in MRP Run & Config to compute FG stock & 3-month material shortages.`,
                timestamp: nowStr,
                read: false
              }
            ]
          : []),
        ...(state.notifications || [])
      ],
      auditLogs: [
        {
          id: `AUD-SO-APR-${Date.now()}`,
          module: 'Sales & OA',
          documentId: String(soNo),
          action: 'APPROVE_SALES_ORDER_OA',
          details: `CEO ${approverName} approved Sales Order ${soNo} & issued Order Acknowledgement (OA)`,
          actor: approverName,
          timestamp: nowStr
        },
        ...(state.auditLogs || [])
      ]
    }));
    return true;
  },

  rejectSalesOrder: (soNo, reason) => {
    const currentEmp = get().currentEmployee;
    const nowStr = new Date().toISOString();
    const rejecterName = currentEmp ? currentEmp.name : 'Executive Management (CEO)';
    const finalReason = reason || 'Sales Order & OA returned by CEO for commercial/delivery revision';
    const updater = (list) => (list || []).map(s => {
      if ((s.so_no && s.so_no.toUpperCase() === String(soNo).toUpperCase()) ||
          (s.soNumber && s.soNumber.toUpperCase() === String(soNo).toUpperCase()) ||
          (s.id && s.id.toUpperCase() === String(soNo).toUpperCase())) {
        return {
          ...s,
          status: 'Rejected',
          oa_status: 'Rejected by CEO',
          rejection_reason: finalReason,
          rejected_by: rejecterName,
          rejected_at: nowStr
        };
      }
      return s;
    });

    get()._updateAndSave((state) => ({
      salesOrders: updater(state.salesOrders),
      notifications: [
        {
          id: `NOTIF-SO-REJ-${Date.now()}`,
          department: 'Sales',
          targetRole: 'SALES_STAFF',
          title: 'Sales Order & OA Rejected by CEO',
          message: `Sales Order ${soNo} returned by CEO: ${finalReason}`,
          timestamp: nowStr,
          read: false
        },
        ...(state.notifications || [])
      ],
      auditLogs: [
        {
          id: `AUD-SO-REJ-${Date.now()}`,
          module: 'Sales & OA',
          documentId: String(soNo),
          action: 'REJECT_SALES_ORDER_OA',
          details: `CEO rejected Sales Order ${soNo}: ${finalReason}`,
          actor: rejecterName,
          timestamp: nowStr
        },
        ...(state.auditLogs || [])
      ]
    }));
    return true;
  },

  restoreSalesOrder: (soNo) => {
    const currentEmp = get().currentEmployee;
    const target = (get().deletedSalesOrders || []).find(s =>
      (s.so_no && s.so_no.toUpperCase() === String(soNo).toUpperCase()) ||
      (s.soNumber && s.soNumber.toUpperCase() === String(soNo).toUpperCase()) ||
      (s.id && s.id.toUpperCase() === String(soNo).toUpperCase())
    );
    if (!target) return false;
    const restored = {
      ...target,
      status: 'Draft',
      oa_status: 'Draft OA',
      restoredAt: new Date().toISOString(),
      restoredBy: currentEmp ? currentEmp.name : 'Executive Management (CEO)'
    };
    delete restored.deletedAt;
    delete restored.deletedBy;
    delete restored.deleteReason;

    get()._updateAndSave((state) => ({
      salesOrders: [restored, ...(state.salesOrders || [])],
      deletedSalesOrders: (state.deletedSalesOrders || []).filter(s =>
        s.so_no?.toUpperCase() !== String(soNo).toUpperCase() &&
        s.soNumber?.toUpperCase() !== String(soNo).toUpperCase() &&
        s.id?.toUpperCase() !== String(soNo).toUpperCase()
      )
    }));
    return true;
  },

  deleteSalesOrder: (soNo, reason) => {
    const currentEmp = get().currentEmployee;
    const so = (get().salesOrders || []).find(s =>
      (s.so_no && s.so_no.toUpperCase() === String(soNo).toUpperCase()) ||
      (s.soNumber && s.soNumber.toUpperCase() === String(soNo).toUpperCase()) ||
      (s.id && s.id.toUpperCase() === String(soNo).toUpperCase())
    );
    if (!so) return false;

    const deletedRecord = {
      ...so,
      deletedAt: new Date().toISOString(),
      deletedBy: currentEmp ? currentEmp.name : 'Executive Management (CEO)',
      deleteReason: reason || 'Deleted by manager'
    };

    get()._updateAndSave((state) => ({
      salesOrders: (state.salesOrders || []).filter(s =>
        s.so_no?.toUpperCase() !== String(soNo).toUpperCase() &&
        s.soNumber?.toUpperCase() !== String(soNo).toUpperCase() &&
        s.id?.toUpperCase() !== String(soNo).toUpperCase()
      ),
      deletedSalesOrders: [deletedRecord, ...(state.deletedSalesOrders || [])]
    }));
    return true;
  },

  createDispatch: (dispatchData) => {
    const currentEmp = get().currentEmployee;
    const count = (get().salesDispatches?.length || 0) + 1;
    const dcNumber = dispatchData.dispatch_no || dispatchData.dcNumber || `DC-${new Date().getFullYear()}-SMP-${String(count).padStart(4, '0')}`;
    const targetSoNo = String(dispatchData.so_no || dispatchData.sales_order_id || '').toUpperCase();
    const matchedSO = (get().salesOrders || []).find(
      (s) =>
        (s.so_no && s.so_no.toUpperCase() === targetSoNo) ||
        (s.soNumber && s.soNumber.toUpperCase() === targetSoNo) ||
        (s.id && s.id.toUpperCase() === targetSoNo)
    );
    const matchedCustomer = (get().customers || []).find(
      (c) =>
        (matchedSO?.customer_code && String(c.customer_code || '').toUpperCase() === String(matchedSO.customer_code).toUpperCase()) ||
        (dispatchData.customer_code && String(c.customer_code || '').toUpperCase() === String(dispatchData.customer_code).toUpperCase())
    );
    const resolvedSerial = dispatchData.pump_serial || dispatchData.pumpSerialNumber || `PUMP-${new Date().getFullYear()}-SMP-${String(count).padStart(4, '0')}`;
    const newDispatch = {
      id: `DSP-SMP-${String(count).padStart(4, '0')}`,
      dispatch_no: dcNumber,
      dcNumber,
      sales_order_id: matchedSO?.id || dispatchData.sales_order_id || dispatchData.so_no || 'SO-SMP-0001',
      so_no: matchedSO?.so_no || dispatchData.so_no || dispatchData.sales_order_id || 'SO-2026-SMP-0001',
      customer_id: dispatchData.customer_id || matchedSO?.customer_id || matchedCustomer?.id || 'CUST-SMP-001',
      customer_code: dispatchData.customer_code || matchedSO?.customer_code || matchedCustomer?.customer_code || 'CU-SMP-0001',
      customerName: dispatchData.customerName || matchedSO?.customerName || matchedCustomer?.customer_name || 'Customer Client',
      dispatch_date: dispatchData.dispatch_date || new Date().toISOString().slice(0, 10),
      dispatchDate: dispatchData.dispatch_date || new Date().toISOString().slice(0, 10),
      warehouse_id: dispatchData.warehouse_id || 'WH-BLR-01',
      ship_to_address: dispatchData.ship_to_address || matchedSO?.shipping_address || matchedCustomer?.shipping_address || 'Customer Site Address',
      transporter: dispatchData.transporter || 'Sample Logistics',
      courierOrDriver: dispatchData.transporter || 'Sample Logistics',
      vehicle_no: dispatchData.vehicle_no || 'TN-SMP-1000',
      vehicleNumber: dispatchData.vehicle_no || 'TN-SMP-1000',
      lr_tracking_no: dispatchData.lr_tracking_no || `LR-SMP-${String(count).padStart(5, '0')}`,
      lr_number: dispatchData.lr_tracking_no || `LR-SMP-${String(count).padStart(5, '0')}`,
      eway_bill_no: dispatchData.eway_bill_no || dispatchData.ewayBillNo || '',
      dispatch_status: dispatchData.status || 'Prepared',
      status: dispatchData.status || 'Prepared',
      total_packages: Number(dispatchData.total_packages) || 1,
      total_qty: Number(dispatchData.total_qty || dispatchData.dispatch_qty) || 1,
      pump_serial: resolvedSerial,
      pumpSerialNumber: resolvedSerial,
      item_code: dispatchData.item_code || matchedSO?.item_code || 'FT-1530-ASM',
      packing_type: dispatchData.packing_type || 'Wooden Crate',
      gross_weight_kg: Number(dispatchData.gross_weight_kg) || 12.5,
      net_weight_kg: Number(dispatchData.net_weight_kg) || 11.0,
      delivery_status: 'Prepared',
      delivery_date: dispatchData.delivery_date || new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10),
      received_by: dispatchData.received_by || '',
      createdBy: currentEmp ? currentEmp.name : 'Dispatch Staff',
      createdAt: new Date().toISOString(),
      remarks: dispatchData.remarks || 'Customer delivery challan'
    };

    get()._updateAndSave((state) => ({
      salesDispatches: [newDispatch, ...(state.salesDispatches || [])]
    }));
    return newDispatch;
  },

  updateDispatch: (dcNo, dispatchData) => {
    const currentEmp = get().currentEmployee;
    const updater = (list) => (list || []).map(d => {
      if ((d.dispatch_no && d.dispatch_no.toUpperCase() === String(dcNo).toUpperCase()) ||
          (d.dcNumber && d.dcNumber.toUpperCase() === String(dcNo).toUpperCase()) ||
          (d.id && d.id.toUpperCase() === String(dcNo).toUpperCase())) {
        return {
          ...d,
          ...dispatchData,
          modified_by: currentEmp ? currentEmp.name : 'Dispatch Manager',
          modified_at: new Date().toISOString()
        };
      }
      return d;
    });

    get()._updateAndSave((state) => ({
      salesDispatches: updater(state.salesDispatches)
    }));
    return true;
  },

  approveDispatch: (dcNo) => {
    const currentEmp = get().currentEmployee;
    const nowStr = new Date().toISOString();
    let affectedSoNo = null;
    let dispatchQty = 1;
    let shippedSerial = null;
    let shippedCustomer = null;

    const updater = (list) => (list || []).map(d => {
      if ((d.dispatch_no && d.dispatch_no.toUpperCase() === String(dcNo).toUpperCase()) ||
          (d.dcNumber && d.dcNumber.toUpperCase() === String(dcNo).toUpperCase()) ||
          (d.id && d.id.toUpperCase() === String(dcNo).toUpperCase())) {
        affectedSoNo = d.so_no || d.sales_order_id;
        dispatchQty = Number(d.total_qty || d.dispatch_qty || 1);
        shippedSerial = d.pump_serial || d.pumpSerialNumber;
        shippedCustomer = d.customerName || d.customer_name;
        return {
          ...d,
          status: 'Dispatched',
          dispatch_status: 'Dispatched',
          delivery_status: 'Shipped',
          approved_by: currentEmp ? currentEmp.name : 'Dispatch Manager',
          approved_at: nowStr
        };
      }
      return d;
    });

    get()._updateAndSave((state) => ({
      salesDispatches: updater(state.salesDispatches),
      finishedGoods: shippedSerial ? (state.finishedGoods || []).map((fg) =>
        (fg.serialNumber === shippedSerial || fg.pumpSerialNumber === shippedSerial)
          ? { ...fg, lifecycleStatus: 'DISPATCHED', custodyLocation: 'CUSTOMER', dispatchedAt: nowStr, customerName: shippedCustomer || fg.customerName }
          : fg
      ) : state.finishedGoods,
      salesOrders: affectedSoNo ? (state.salesOrders || []).map(s => {
        if (s.so_no === affectedSoNo || s.soNumber === affectedSoNo || s.id === affectedSoNo) {
          const nextDispQty = (Number(s.dispatchedQuantity) || 0) + dispatchQty;
          const orderedQty = Number(s.orderedQuantity || s.qty || 1);
          return {
            ...s,
            dispatchedQuantity: nextDispQty,
            status: nextDispQty >= orderedQty ? 'Completed' : 'Partially Dispatched'
          };
        }
        return s;
      }) : state.salesOrders
    }));
    return true;
  },

  deleteDispatch: (dcNo, reason) => {
    const currentEmp = get().currentEmployee;
    const disp = (get().salesDispatches || []).find(d =>
      (d.dispatch_no && d.dispatch_no.toUpperCase() === String(dcNo).toUpperCase()) ||
      (d.dcNumber && d.dcNumber.toUpperCase() === String(dcNo).toUpperCase()) ||
      (d.id && d.id.toUpperCase() === String(dcNo).toUpperCase())
    );
    if (!disp) return false;

    const deletedRecord = {
      ...disp,
      deletedAt: new Date().toISOString(),
      deletedBy: currentEmp ? currentEmp.name : 'Dispatch Manager',
      deleteReason: reason || 'Deleted by manager'
    };

    get()._updateAndSave((state) => ({
      salesDispatches: (state.salesDispatches || []).filter(d =>
        d.dispatch_no?.toUpperCase() !== String(dcNo).toUpperCase() &&
        d.dcNumber?.toUpperCase() !== String(dcNo).toUpperCase() &&
        d.id?.toUpperCase() !== String(dcNo).toUpperCase()
      ),
      deletedDispatches: [deletedRecord, ...(state.deletedDispatches || [])]
    }));
    return true;
  },

  dispatchSales: (dispatchData) => {
    return get().createDispatch(dispatchData);
  },

  createSalesInvoice: (invData) => {
    const count = (get().salesInvoices?.length || 0) + 1;
    const invNo = invData.invoice_no || `INV-${new Date().getFullYear()}-SMP-${String(count).padStart(4, '0')}`;
    const dcKey = String(invData.dispatch_no || '').toUpperCase();
    const matchedDc = (get().salesDispatches || []).find(
      (d) =>
        (d.dispatch_no && d.dispatch_no.toUpperCase() === dcKey) ||
        (d.dcNumber && d.dcNumber.toUpperCase() === dcKey) ||
        (d.id && d.id.toUpperCase() === dcKey)
    );
    const soKey = String(invData.so_no || matchedDc?.so_no || matchedDc?.sales_order_id || '').toUpperCase();
    const matchedSo = (get().salesOrders || []).find(
      (s) =>
        (s.so_no && s.so_no.toUpperCase() === soKey) ||
        (s.soNumber && s.soNumber.toUpperCase() === soKey) ||
        (s.id && s.id.toUpperCase() === soKey)
    );
    const resolvedTaxable = invData.taxable_value !== undefined && invData.taxable_value !== ''
      ? Number(invData.taxable_value)
      : Number(matchedSo?.subtotal || matchedSo?.grand_total || 300000);
    const resolvedTax = invData.tax !== undefined && invData.tax !== ''
      ? Number(invData.tax)
      : Math.round(resolvedTaxable * 0.18 * 100) / 100;
    const resolvedTotal = invData.total_amount !== undefined && invData.total_amount !== ''
      ? Number(invData.total_amount)
      : (resolvedTaxable + resolvedTax);

    const newInv = {
      id: `INV-${Date.now()}`,
      invoice_no: invNo,
      invoice_date: invData.invoice_date || new Date().toISOString().slice(0, 10),
      dispatch_no: invData.dispatch_no || matchedDc?.dispatch_no || 'DC-2026-SMP-0001',
      so_no: invData.so_no || matchedDc?.so_no || matchedSo?.so_no || 'SO-2026-SMP-0001',
      customer_name: invData.customer_name || matchedDc?.customerName || matchedSo?.customerName || 'Customer Client',
      customer_code: invData.customer_code || matchedDc?.customer_code || matchedSo?.customer_code || 'CU-SMP-0001',
      taxable_value: resolvedTaxable,
      tax: resolvedTax,
      total_amount: resolvedTotal,
      due_date: invData.due_date || new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
      payment_status: invData.payment_status || 'Open'
    };
    get()._updateAndSave((state) => ({
      salesInvoices: [newInv, ...(state.salesInvoices || [])],
      salesDispatches: matchedDc ? (state.salesDispatches || []).map((d) =>
        (d.id === matchedDc.id || d.dispatch_no === matchedDc.dispatch_no)
          ? { ...d, invoice_no: invNo, invoiced_at: new Date().toISOString() }
          : d
      ) : state.salesDispatches
    }));
    return newInv;
  },

  approveSalesInvoice: (invNo) => {
    const updater = (list) => (list || []).map(i => {
      if ((i.invoice_no && i.invoice_no.toUpperCase() === String(invNo).toUpperCase()) ||
          (i.id && i.id.toUpperCase() === String(invNo).toUpperCase())) {
        return { ...i, payment_status: 'Paid', paid_at: new Date().toISOString() };
      }
      return i;
    });
    get()._updateAndSave((state) => ({
      salesInvoices: updater(state.salesInvoices)
    }));
    return true;
  },

  deleteSalesInvoice: (invNo) => {
    get()._updateAndSave((state) => ({
      salesInvoices: (state.salesInvoices || []).filter(i =>
        i.invoice_no?.toUpperCase() !== String(invNo).toUpperCase() &&
        i.id?.toUpperCase() !== String(invNo).toUpperCase()
      )
    }));
    return true;
  },

  createWarrantyClaim: (claimData) => {
    const count = (get().warrantyClaims?.length || 0) + 1;
    const newClaim = {
      id: `CLM-${Date.now()}`,
      claim_no: claimData.claim_no || `CLM-2026-${String(count).padStart(4, '0')}`,
      pump_serial: claimData.pump_serial || 'PUMP-2026-SMP-0001',
      customer_name: claimData.customer_name || 'Customer Client',
      warranty_start: claimData.warranty_start || new Date().toISOString().slice(0, 10),
      warranty_end: claimData.warranty_end || new Date(Date.now() + 730 * 86400000).toISOString().slice(0, 10),
      issue: claimData.issue || 'Vibration / pressure check',
      status: 'Open',
      created_date: new Date().toISOString().slice(0, 10)
    };
    get()._updateAndSave((state) => ({
      warrantyClaims: [newClaim, ...(state.warrantyClaims || [])]
    }));
    return newClaim;
  },

  resolveWarrantyClaim: (claimNo, resolution) => {
    const updater = (list) => (list || []).map(w => {
      if ((w.claim_no && w.claim_no.toUpperCase() === String(claimNo).toUpperCase()) ||
          (w.id && w.id.toUpperCase() === String(claimNo).toUpperCase())) {
        return { ...w, status: 'Closed', resolution: resolution || 'Service completed', resolved_at: new Date().toISOString() };
      }
      return w;
    });
    get()._updateAndSave((state) => ({
      warrantyClaims: updater(state.warrantyClaims)
    }));
    return true;
  },

  // ---------------------------------------------
  // NOTIFICATIONS & AUDIT
  // ---------------------------------------------
  markNotificationRead: (id) => {
    get()._updateAndSave((state) => ({
      notifications: state.notifications.map(n => n.id === id ? { ...n, read: true } : n)
    }));
  },

  clearAllNotifications: () => {
    get()._updateAndSave((state) => ({
      notifications: state.notifications.map(n => ({ ...n, read: true }))
    }));
  },

  // ---------------------------------------------
  // PRODUCTION SECTION: SIEME BEE MRP & PLANNING ENGINE
  // ---------------------------------------------
  updateMrpConfig: (updates) => {
    assertMrpPermission(get(), 'CHANGE_PARAMS', { scope: 'GLOBAL_CONFIG' });
    const prevCfg = get().mrpConfig || INITIAL_MRP_CONFIG;
    const actor = get().currentEmployee?.name || 'Production Planner';
    const actorRole = get().activeRole || 'SYSTEM';
    const changedKeys = Object.keys(updates || {});
    get()._updateAndSave((state) => ({
      mrpConfig: { ...(state.mrpConfig || INITIAL_MRP_CONFIG), ...updates },
      auditLogs: [
        {
          id: `AUD-${Date.now()}`,
          module: 'Production > MRP',
          documentId: 'MRP_CONFIG',
          fieldChanged: changedKeys.join(', '),
          oldValue: changedKeys.map((k) => `${k}:${JSON.stringify(prevCfg[k])}`).join('; '),
          newValue: changedKeys.map((k) => `${k}:${JSON.stringify(updates[k])}`).join('; '),
          action: 'UPDATE_MRP_CONFIG',
          details: `Updated SIEME BEE MRP configuration (${changedKeys.join(', ')})`,
          actor,
          actorRole,
          timestamp: new Date().toISOString()
        },
        ...(state.auditLogs || [])
      ]
    }));
  },

  updateItemMrpParams: (itemCode, mrpUpdates) => {
    assertMrpPermission(get(), 'CHANGE_PARAMS', { scope: 'ITEM' });
    const codeUpper = String(itemCode || '').toUpperCase();
    const prevItem = (get().items || []).find((i) => (i.code || i.item_code || '').toUpperCase() === codeUpper) || {};
    const actor = get().currentEmployee?.name || 'Production Planner';
    const actorRole = get().activeRole || 'SYSTEM';
    const reasonTxt = mrpUpdates.changeReason ? ` · Reason: ${mrpUpdates.changeReason}` : '';
    get()._updateAndSave((state) => {
      let savedItem = null;
      const nextItems = (state.items || []).map((it) => {
        if ((it.code || it.item_code || '').toUpperCase() !== codeUpper) return it;
        savedItem = hydrateItemMrpFields({
          ...it,
          ...mrpUpdates,
          mrpConfigured: true,
          makeOrBuy: mrpUpdates.procurementType || it.makeOrBuy,
          changedBy: actor,
          updatedAt: new Date().toISOString()
        });
        return savedItem;
      });
      const synced = savedItem ? propagateItemToDownstream(state, savedItem, prevItem) : {};
      const isCeoEdit = ['CEO', 'MANAGEMENT'].includes(String(get().activeRole || currentEmp?.role || '').toUpperCase());
      return {
        items: nextItems,
        ...synced,
        notifications: [
          {
            id: `NOTIF-ITM-UPD-${Date.now()}`,
            department: 'Engineering',
            targetRole: isCeoEdit ? 'ENGINEERING_STAFF' : 'CEO',
            title: isCeoEdit ? 'Item Updated by CEO' : 'Item Updated by Engineering Staff',
            message: `Item ${savedItem?.code || existing.code} (${savedItem?.name || existing.name}) updated by ${currentEmp?.name || (isCeoEdit ? 'CEO' : 'Engineering Staff')}.`,
            timestamp: new Date().toISOString(),
            read: false
          },
          ...(state.notifications || [])
        ],
        auditLogs: [
          {
            id: `AUD-${Date.now()}`,
            module: 'Production > MRP',
            documentId: codeUpper,
            fieldChanged: 'MRP 1-4 Parameters',
            oldValue: `Method:${prevItem.planningMethod || '-'}, Safety:${prevItem.safetyStock ?? '-'}, MOQ:${prevItem.moq ?? '-'}`,
            newValue: `Method:${mrpUpdates.planningMethod || prevItem.planningMethod || '-'}, Safety:${mrpUpdates.safetyStock ?? '-'}, MOQ:${mrpUpdates.moq ?? '-'}${reasonTxt}`,
            action: 'UPDATE_ITEM_MRP',
            details: `Updated MRP parameters for ${codeUpper}${reasonTxt}`,
            actor,
            actorRole,
            timestamp: new Date().toISOString()
          },
          ...(state.auditLogs || [])
        ]
      };
    });
  },

  saveSalesForecast: (fcData) => {
    const actor = get().currentEmployee?.name || 'Production Planner';
    const itemCode = String(fcData.itemCode || '').toUpperCase();
    const period = String(fcData.period || '').slice(0, 7);
    const qty = Math.max(0, Number(fcData.qty || 0));
    const itemObj = (get().items || []).find((i) => (i.code || i.item_code || '').toUpperCase() === itemCode);

    get()._updateAndSave((state) => {
      const existingIdx = (state.salesForecasts || []).findIndex(
        (f) => f.id === fcData.id || (f.itemCode === itemCode && f.period === period)
      );
      let nextForecasts = [...(state.salesForecasts || [])];
      if (existingIdx >= 0) {
        nextForecasts[existingIdx] = {
          ...nextForecasts[existingIdx],
          ...fcData,
          itemCode,
          itemName: itemObj?.name || fcData.itemName || itemCode,
          period,
          qty,
          updatedAt: new Date().toISOString()
        };
      } else {
        nextForecasts.unshift({
          id: `FC-${Date.now()}`,
          itemCode,
          itemName: itemObj?.name || fcData.itemName || itemCode,
          period,
          qty,
          plant: state.mrpConfig?.plant || 'Bangalore Plant',
          strategyGroup: fcData.strategyGroup || itemObj?.strategyGroup || 'MTS_CONSUMPTION',
          status: 'ACTIVE',
          createdBy: actor,
          createdAt: new Date().toISOString()
        });
      }
      return {
        salesForecasts: nextForecasts,
        auditLogs: [
          {
            id: `AUD-${Date.now()}`,
            action: 'UPSERT_SALES_FORECAST',
            details: `Forecast ${itemCode} (${period}) = ${qty}`,
            actor,
            timestamp: new Date().toISOString()
          },
          ...(state.auditLogs || [])
        ]
      };
    });
  },

  deleteSalesForecast: (fcId) => {
    get()._updateAndSave((state) => ({
      salesForecasts: (state.salesForecasts || []).filter((f) => f.id !== fcId)
    }));
  },

  // OA-Linked Calendar Forecast Schedules (Exact Date Phasing synced to MRP Monthly Forecasts)
  saveOaForecastEntry: (entryData) => {
    const actor = get().currentEmployee?.name || 'Sales Staff';
    const oaNo = String(entryData.oaNo || '').trim().toUpperCase();
    const soNo = String(entryData.soNo || oaNo || '').trim().toUpperCase();
    const date = String(entryData.date || '').slice(0, 10);
    const period = date.slice(0, 7);
    const qty = Math.max(0, Number(entryData.qty || 0));
    const itemCode = String(entryData.itemCode || 'FT-1530-ASM').trim().toUpperCase();
    const itemObj = (get().items || []).find((i) => (i.code || i.item_code || '').toUpperCase() === itemCode);
    const itemName = itemObj?.name || entryData.itemName || itemCode;
    if (!oaNo || !date || period.length !== 7) {
      throw new Error('OA Reference and valid Calendar Date (YYYY-MM-DD) are required.');
    }
    const nowStr = new Date().toISOString();

    let savedEntry = null;
    get()._updateAndSave((state) => {
      const currentList = [...(state.oaForecasts || [])];
      const matchIdx = currentList.findIndex(
        (x) => (entryData.id && x.id === entryData.id) || (x.oaNo === oaNo && x.date === date)
      );

      if (qty === 0) {
        if (matchIdx >= 0) currentList.splice(matchIdx, 1);
      } else if (matchIdx >= 0) {
        savedEntry = {
          ...currentList[matchIdx],
          ...entryData,
          oaNo,
          soNo,
          itemCode,
          itemName,
          date,
          period,
          qty,
          entryType: entryData.entryType || currentList[matchIdx].entryType || (oaNo.startsWith('FC-') ? 'FORECAST' : 'OA'),
          horizonMonths: entryData.horizonMonths || currentList[matchIdx].horizonMonths || 3,
          approvalStatus: 'DRAFT',
          status: 'DRAFT',
          remarks: entryData.remarks || currentList[matchIdx].remarks || '',
          updatedAt: nowStr
        };
        currentList[matchIdx] = savedEntry;
      } else {
        savedEntry = {
          id: `OAFC-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          oaNo,
          soNo,
          customerName: entryData.customerName || 'Customer Client',
          itemCode,
          itemName,
          date,
          period,
          qty,
          entryType: entryData.entryType || (oaNo.startsWith('FC-') ? 'FORECAST' : 'OA'),
          horizonMonths: entryData.horizonMonths || 3,
          approvalStatus: 'DRAFT',
          status: 'DRAFT',
          remarks: entryData.remarks || '',
          createdBy: actor,
          createdAt: nowStr
        };
        currentList.unshift(savedEntry);
      }

      // Mark parent OA's forecastStatus as DRAFT so edits require fresh CEO approval before Production/MRP
      const nextSalesOrders = (state.salesOrders || []).map((so) => {
        const sOa = String(so.oa_no || so.oaNumber || '').toUpperCase();
        const sSo = String(so.so_no || so.soNumber || '').toUpperCase();
        if (sOa === oaNo || sSo === soNo || sOa === soNo) {
          return {
            ...so,
            forecastStatus: 'DRAFT',
            forecastStatusLabel: 'Draft (Submit to CEO)',
            forecastRejectionReason: null,
            forecastUpdatedAt: nowStr
          };
        }
        return so;
      });

      // Only sync APPROVED oaForecasts monthly totals into salesForecasts for MRP
      const approvedMonthTotal = currentList
        .filter((x) => x.itemCode === itemCode && x.period === period && String(x.approvalStatus || x.status || '').toUpperCase() === 'APPROVED')
        .reduce((sum, x) => sum + Number(x.qty || 0), 0);

      let nextForecasts = [...(state.salesForecasts || [])];
      const fcIdx = nextForecasts.findIndex((f) => f.itemCode === itemCode && f.period === period);
      if (approvedMonthTotal > 0) {
        if (fcIdx >= 0) {
          nextForecasts[fcIdx] = {
            ...nextForecasts[fcIdx],
            qty: approvedMonthTotal,
            sourceOaPhased: true,
            sourceCeoApproved: true,
            updatedAt: nowStr
          };
        }
      } else if (fcIdx >= 0 && nextForecasts[fcIdx].sourceOaPhased) {
        nextForecasts.splice(fcIdx, 1);
      }

      return {
        salesOrders: nextSalesOrders,
        oaForecasts: currentList,
        salesForecasts: nextForecasts,
        auditLogs: [
          {
            id: `AUD-OAFC-${Date.now()}`,
            module: 'Sale Order Forecast Projection',
            documentId: oaNo,
            action: qty === 0 ? 'REMOVE_OA_FORECAST' : 'SAVE_OA_FORECAST',
            details: `${oaNo} (${itemCode}) projection date ${date} set to ${qty} Nos (Draft — pending CEO submission)`,
            actor,
            timestamp: nowStr
          },
          ...(state.auditLogs || [])
        ]
      };
    });
    return savedEntry;
  },

  deleteOaForecastEntry: (entryId) => {
    const actor = get().currentEmployee?.name || 'Sales Staff';
    const nowStr = new Date().toISOString();
    get()._updateAndSave((state) => {
      const target = (state.oaForecasts || []).find((x) => x.id === entryId);
      const nextList = (state.oaForecasts || []).filter((x) => x.id !== entryId);
      let nextForecasts = [...(state.salesForecasts || [])];
      if (target) {
        const approvedMonthTotal = nextList
          .filter((x) => x.itemCode === target.itemCode && x.period === target.period && String(x.approvalStatus || x.status || '').toUpperCase() === 'APPROVED')
          .reduce((sum, x) => sum + Number(x.qty || 0), 0);
        const fcIdx = nextForecasts.findIndex((f) => f.itemCode === target.itemCode && f.period === target.period);
        if (fcIdx >= 0) {
          if (approvedMonthTotal > 0) {
            nextForecasts[fcIdx] = { ...nextForecasts[fcIdx], qty: approvedMonthTotal, updatedAt: nowStr };
          } else if (nextForecasts[fcIdx].sourceOaPhased) {
            nextForecasts.splice(fcIdx, 1);
          }
        }
      }
      return {
        oaForecasts: nextList,
        salesForecasts: nextForecasts,
        auditLogs: target ? [
          {
            id: `AUD-OAFC-DEL-${Date.now()}`,
            module: 'Sale Order Forecast Projection',
            documentId: target.oaNo,
            action: 'DELETE_OA_FORECAST',
            details: `Removed ${target.oaNo} projection on ${target.date} (${target.qty} Nos)`,
            actor,
            timestamp: nowStr
          },
          ...(state.auditLogs || [])
        ] : state.auditLogs
      };
    });
  },

  setOaForecastHorizon: (oaNo, months) => {
    const targetUpper = String(oaNo || '').trim().toUpperCase();
    const cleanMonths = Math.min(12, Math.max(1, Math.round(Number(months || 3))));
    const nowStr = new Date().toISOString();
    get()._updateAndSave((state) => ({
      salesOrders: (state.salesOrders || []).map((so) => {
        const sOa = String(so.oa_no || so.oaNumber || '').toUpperCase();
        const sSo = String(so.so_no || so.soNumber || so.id || '').toUpperCase();
        if (sOa === targetUpper || sSo === targetUpper) {
          return {
            ...so,
            forecastHorizonMonths: cleanMonths,
            forecastUpdatedAt: nowStr
          };
        }
        return so;
      }),
      oaForecasts: (state.oaForecasts || []).map((fc) => {
        const fOa = String(fc.oaNo || '').toUpperCase();
        const fSo = String(fc.soNo || '').toUpperCase();
        if (fOa === targetUpper || fSo === targetUpper) {
          return { ...fc, horizonMonths: cleanMonths, updatedAt: nowStr };
        }
        return fc;
      })
    }));
    return cleanMonths;
  },

  submitOaForecastForCeo: (oaNo) => {
    const actor = get().currentEmployee?.name || 'Sales Staff';
    const targetUpper = String(oaNo || '').trim().toUpperCase();
    const nowStr = new Date().toISOString();
    let totalEntries = 0;
    let totalQty = 0;
    let matchedOa = targetUpper;

    get()._updateAndSave((state) => {
      const nextSalesOrders = (state.salesOrders || []).map((so) => {
        const sOa = String(so.oa_no || so.oaNumber || '').toUpperCase();
        const sSo = String(so.so_no || so.soNumber || so.id || '').toUpperCase();
        if (sOa === targetUpper || sSo === targetUpper) {
          matchedOa = so.oa_no || so.oaNumber || so.so_no || targetUpper;
          return {
            ...so,
            forecastStatus: 'PENDING_CEO_APPROVAL',
            forecastStatusLabel: 'Pending CEO Approval',
            forecastSubmittedAt: nowStr,
            forecastSubmittedBy: actor,
            forecastRejectionReason: null
          };
        }
        return so;
      });

      const nextOaForecasts = (state.oaForecasts || []).map((fc) => {
        const fOa = String(fc.oaNo || '').toUpperCase();
        const fSo = String(fc.soNo || '').toUpperCase();
        if (fOa === targetUpper || fSo === targetUpper || fOa === String(matchedOa).toUpperCase()) {
          totalEntries += 1;
          totalQty += Number(fc.qty || 0);
          return {
            ...fc,
            approvalStatus: 'PENDING_CEO_APPROVAL',
            status: 'PENDING_CEO_APPROVAL',
            submittedAt: nowStr,
            submittedBy: actor,
            rejectionReason: null
          };
        }
        return fc;
      });

      return {
        salesOrders: nextSalesOrders,
        oaForecasts: nextOaForecasts,
        notifications: [
          {
            id: `NOTIF-FC-SUB-${Date.now()}`,
            department: 'CEO / Management',
            targetRole: 'CEO',
            title: `Forecast Projection Pending CEO Approval: ${matchedOa}`,
            message: `${actor} submitted ${totalEntries} date entry(ies) (${totalQty} Nos) for ${matchedOa}. Approve to release to Production Planner & MRP.`,
            timestamp: nowStr,
            read: false
          },
          ...(state.notifications || [])
        ],
        auditLogs: [
          {
            id: `AUD-FC-SUB-${Date.now()}`,
            module: 'Sale Order Forecast Projection',
            documentId: matchedOa,
            action: 'SUBMIT_OA_FORECAST_CEO',
            details: `Submitted forecast projection for ${matchedOa} (${totalEntries} dates, ${totalQty} Nos) to CEO for approval`,
            actor,
            timestamp: nowStr
          },
          ...(state.auditLogs || [])
        ]
      };
    });
    return { oaNo: matchedOa, totalEntries, totalQty };
  },

  approveOaForecast: (oaNo) => {
    const actor = get().currentEmployee?.name || 'Executive Management (CEO)';
    const targetUpper = String(oaNo || '').trim().toUpperCase();
    const nowStr = new Date().toISOString();
    let matchedOa = targetUpper;
    let totalQty = 0;

    get()._updateAndSave((state) => {
      const nextSalesOrders = (state.salesOrders || []).map((so) => {
        const sOa = String(so.oa_no || so.oaNumber || '').toUpperCase();
        const sSo = String(so.so_no || so.soNumber || so.id || '').toUpperCase();
        if (sOa === targetUpper || sSo === targetUpper) {
          matchedOa = so.oa_no || so.oaNumber || so.so_no || targetUpper;
          return {
            ...so,
            forecastStatus: 'APPROVED',
            forecastStatusLabel: 'Approved by CEO',
            forecastApprovedAt: nowStr,
            forecastApprovedBy: actor,
            forecastRejectionReason: null
          };
        }
        return so;
      });

      const affectedPairs = new Set();
      const nextOaForecasts = (state.oaForecasts || []).map((fc) => {
        const fOa = String(fc.oaNo || '').toUpperCase();
        const fSo = String(fc.soNo || '').toUpperCase();
        if (fOa === targetUpper || fSo === targetUpper || fOa === String(matchedOa).toUpperCase()) {
          totalQty += Number(fc.qty || 0);
          affectedPairs.add(`${fc.itemCode}|${fc.period}`);
          return {
            ...fc,
            approvalStatus: 'APPROVED',
            status: 'APPROVED',
            approvedBy: actor,
            approvedAt: nowStr,
            rejectionReason: null
          };
        }
        return fc;
      });

      // Sync ONLY CEO-approved forecast monthly totals into salesForecasts for MRP
      let nextForecasts = [...(state.salesForecasts || [])];
      affectedPairs.forEach((pairKey) => {
        const [itemCode, period] = pairKey.split('|');
        const approvedEntries = nextOaForecasts.filter(
          (x) => x.itemCode === itemCode && x.period === period && String(x.approvalStatus || x.status || '').toUpperCase() === 'APPROVED'
        );
        const monthTotal = approvedEntries.reduce((sum, x) => sum + Number(x.qty || 0), 0);
        const itemObj = (state.items || []).find((i) => (i.code || i.item_code || '').toUpperCase() === itemCode);
        const itemName = itemObj?.name || approvedEntries[0]?.itemName || itemCode;
        const fcIdx = nextForecasts.findIndex((f) => f.itemCode === itemCode && f.period === period);
        if (monthTotal > 0) {
          if (fcIdx >= 0) {
            nextForecasts[fcIdx] = {
              ...nextForecasts[fcIdx],
              qty: monthTotal,
              sourceOaPhased: true,
              sourceCeoApproved: true,
              updatedAt: nowStr
            };
          } else {
            nextForecasts.unshift({
              id: `FC-OA-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
              itemCode,
              itemName,
              period,
              qty: monthTotal,
              plant: state.mrpConfig?.plant || 'Bangalore Plant',
              strategyGroup: itemObj?.strategyGroup || 'MTS_CONSUMPTION',
              sourceOaPhased: true,
              sourceCeoApproved: true,
              status: 'ACTIVE',
              createdBy: actor,
              createdAt: nowStr
            });
          }
        }
      });

      return {
        salesOrders: nextSalesOrders,
        oaForecasts: nextOaForecasts,
        salesForecasts: nextForecasts,
        notifications: [
          {
            id: `NOTIF-FC-APR-SLS-${Date.now()}`,
            department: 'Sales',
            targetRole: 'SALES_STAFF',
            title: `Forecast Projection Approved by CEO: ${matchedOa}`,
            message: `CEO ${actor} approved your Sale Order Forecast Projection (${totalQty} Nos) for ${matchedOa}.`,
            timestamp: nowStr,
            read: false
          },
          {
            id: `NOTIF-FC-APR-PLN-${Date.now() + 1}`,
            department: 'Production',
            targetRole: 'PRODUCTION_PLANNER',
            title: `CEO-Approved Forecast Ready for MRP: ${matchedOa}`,
            message: `CEO approved forecast projection (${totalQty} Nos) for ${matchedOa}. Now available in Production Planner & MRP Run.`,
            timestamp: nowStr,
            read: false
          },
          ...(state.notifications || [])
        ],
        auditLogs: [
          {
            id: `AUD-FC-APR-${Date.now()}`,
            module: 'Sale Order Forecast Projection',
            documentId: matchedOa,
            action: 'APPROVE_OA_FORECAST',
            details: `CEO ${actor} approved forecast projection for ${matchedOa} (${totalQty} Nos) and released to Production Planner & MRP`,
            actor,
            timestamp: nowStr
          },
          ...(state.auditLogs || [])
        ]
      };
    });
    return true;
  },

  rejectOaForecast: (oaNo, reason) => {
    const actor = get().currentEmployee?.name || 'Executive Management (CEO)';
    const targetUpper = String(oaNo || '').trim().toUpperCase();
    const nowStr = new Date().toISOString();
    const finalReason = reason || 'Forecast projection returned by CEO for date/quantity revision.';
    let matchedOa = targetUpper;

    get()._updateAndSave((state) => {
      const nextSalesOrders = (state.salesOrders || []).map((so) => {
        const sOa = String(so.oa_no || so.oaNumber || '').toUpperCase();
        const sSo = String(so.so_no || so.soNumber || so.id || '').toUpperCase();
        if (sOa === targetUpper || sSo === targetUpper) {
          matchedOa = so.oa_no || so.oaNumber || so.so_no || targetUpper;
          return {
            ...so,
            forecastStatus: 'REJECTED',
            forecastStatusLabel: 'Rejected by CEO',
            forecastRejectionReason: finalReason,
            forecastRejectedAt: nowStr,
            forecastRejectedBy: actor
          };
        }
        return so;
      });

      const affectedPairs = new Set();
      const nextOaForecasts = (state.oaForecasts || []).map((fc) => {
        const fOa = String(fc.oaNo || '').toUpperCase();
        const fSo = String(fc.soNo || '').toUpperCase();
        if (fOa === targetUpper || fSo === targetUpper || fOa === String(matchedOa).toUpperCase()) {
          affectedPairs.add(`${fc.itemCode}|${fc.period}`);
          return {
            ...fc,
            approvalStatus: 'REJECTED',
            status: 'REJECTED',
            rejectionReason: finalReason,
            rejectedBy: actor,
            rejectedAt: nowStr
          };
        }
        return fc;
      });

      // Remove unapproved monthly totals from salesForecasts so rejected forecasts never reach MRP
      let nextForecasts = [...(state.salesForecasts || [])];
      affectedPairs.forEach((pairKey) => {
        const [itemCode, period] = pairKey.split('|');
        const approvedTotal = nextOaForecasts
          .filter((x) => x.itemCode === itemCode && x.period === period && String(x.approvalStatus || x.status || '').toUpperCase() === 'APPROVED')
          .reduce((sum, x) => sum + Number(x.qty || 0), 0);
        const fcIdx = nextForecasts.findIndex((f) => f.itemCode === itemCode && f.period === period);
        if (fcIdx >= 0) {
          if (approvedTotal > 0) {
            nextForecasts[fcIdx] = { ...nextForecasts[fcIdx], qty: approvedTotal, updatedAt: nowStr };
          } else if (nextForecasts[fcIdx].sourceOaPhased) {
            nextForecasts.splice(fcIdx, 1);
          }
        }
      });

      return {
        salesOrders: nextSalesOrders,
        oaForecasts: nextOaForecasts,
        salesForecasts: nextForecasts,
        notifications: [
          {
            id: `NOTIF-FC-REJ-${Date.now()}`,
            department: 'Sales',
            targetRole: 'SALES_STAFF',
            title: `Forecast Projection Rejected by CEO: ${matchedOa}`,
            message: `Reason: ${finalReason}`,
            timestamp: nowStr,
            read: false
          },
          ...(state.notifications || [])
        ],
        auditLogs: [
          {
            id: `AUD-FC-REJ-${Date.now()}`,
            module: 'Sale Order Forecast Projection',
            documentId: matchedOa,
            action: 'REJECT_OA_FORECAST',
            details: `CEO ${actor} rejected forecast projection for ${matchedOa}: ${finalReason}`,
            actor,
            timestamp: nowStr
          },
          ...(state.auditLogs || [])
        ]
      };
    });
    return true;
  },

  ceoSaveOaForecastDate: (payload) => {
    const actor = get().currentEmployee?.name || 'Executive Management (CEO)';
    const nowStr = new Date().toISOString();
    const oaNo = String(payload.oaNo || '').trim().toUpperCase();
    const date = String(payload.date || '').slice(0, 10);
    const period = date.slice(0, 7);
    const qty = Math.max(0, Number(payload.qty || 0));
    const entryId = payload.id || null;
    if (!oaNo || !date || period.length !== 7) {
      throw new Error('Valid OA/Forecast reference and date (YYYY-MM-DD) are required.');
    }

    let updated = null;
    get()._updateAndSave((state) => {
      const list = [...(state.oaForecasts || [])];
      const matchIdx = entryId
        ? list.findIndex((x) => x.id === entryId)
        : list.findIndex((x) => x.oaNo === oaNo && x.date === date);
      const affectedPairs = new Set();

      if (matchIdx >= 0) {
        const prev = list[matchIdx];
        affectedPairs.add(`${prev.itemCode}|${prev.period}`);
        if (qty === 0) {
          list.splice(matchIdx, 1);
        } else {
          updated = {
            ...prev,
            date,
            period,
            qty,
            remarks: payload.remarks !== undefined ? payload.remarks : (prev.remarks || ''),
            updatedBy: actor,
            updatedAt: nowStr
          };
          affectedPairs.add(`${updated.itemCode}|${period}`);
          list[matchIdx] = updated;
        }
      } else if (qty > 0) {
        const isStandalone = Boolean(payload.isStandaloneForecast) || oaNo.startsWith('FC-');
        const itemCode = String(payload.itemCode || 'FT-1530-ASM').trim().toUpperCase();
        const itemObj = (state.items || []).find((i) => (i.code || i.item_code || '').toUpperCase() === itemCode);
        updated = {
          id: `OAFC-CEO-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          entryType: isStandalone ? 'FORECAST' : 'OA',
          oaNo,
          soNo: payload.soNo || oaNo,
          customerName: payload.customerName || (isStandalone ? 'Forecast (3 Months) — No OA' : 'Corporate Customer'),
          itemCode,
          itemName: payload.itemName || itemObj?.name || itemCode,
          date,
          period,
          qty,
          horizonMonths: Number(payload.horizonMonths || 3),
          approvalStatus: payload.approvalStatus || 'PENDING_CEO_APPROVAL',
          status: payload.approvalStatus || 'PENDING_CEO_APPROVAL',
          remarks: payload.remarks || 'Added by CEO',
          createdBy: actor,
          createdAt: nowStr
        };
        affectedPairs.add(`${itemCode}|${period}`);
        list.push(updated);
      }

      // Keep salesForecasts synced for any APPROVED entries impacted
      let nextForecasts = [...(state.salesForecasts || [])];
      affectedPairs.forEach((pairKey) => {
        const [itemCode, per] = pairKey.split('|');
        const approvedSum = list
          .filter((x) => x.itemCode === itemCode && x.period === per && String(x.approvalStatus || x.status || '').toUpperCase() === 'APPROVED')
          .reduce((s, x) => s + Number(x.qty || 0), 0);
        const fcIdx = nextForecasts.findIndex((f) => f.itemCode === itemCode && f.period === per);
        if (approvedSum > 0) {
          if (fcIdx >= 0) {
            nextForecasts[fcIdx] = { ...nextForecasts[fcIdx], qty: approvedSum, sourceOaPhased: true, sourceCeoApproved: true, updatedAt: nowStr };
          } else {
            const itemObj = (state.items || []).find((i) => (i.code || i.item_code || '').toUpperCase() === itemCode);
            nextForecasts.unshift({
              id: `FC-OA-${Date.now()}`,
              itemCode,
              itemName: itemObj?.name || itemCode,
              period: per,
              qty: approvedSum,
              plant: state.mrpConfig?.plant || 'Bangalore Plant',
              strategyGroup: itemObj?.strategyGroup || 'MTS_CONSUMPTION',
              sourceOaPhased: true,
              sourceCeoApproved: true,
              status: 'ACTIVE',
              createdBy: actor,
              createdAt: nowStr
            });
          }
        } else if (fcIdx >= 0 && nextForecasts[fcIdx].sourceOaPhased) {
          nextForecasts.splice(fcIdx, 1);
        }
      });

      return {
        oaForecasts: list,
        salesForecasts: nextForecasts,
        notifications: [
          {
            id: `NOTIF-FC-CEO-EDIT-${Date.now()}`,
            department: 'Sales',
            targetRole: 'SALES_STAFF',
            title: `Forecast Updated by CEO: ${oaNo}`,
            message: qty === 0
              ? `CEO removed projection date ${date} on ${oaNo}.`
              : `CEO updated ${oaNo} date ${date} to ${qty} Nos.`,
            timestamp: nowStr,
            read: false
          },
          ...(state.notifications || [])
        ],
        auditLogs: [
          {
            id: `AUD-FC-CEO-EDIT-${Date.now()}`,
            module: 'Sale Order Forecast Projection',
            documentId: oaNo,
            action: qty === 0 ? 'CEO_DELETE_FORECAST_DATE' : 'CEO_EDIT_FORECAST_DATE',
            details: `CEO ${actor} set ${oaNo} date ${date} qty to ${qty} Nos`,
            actor,
            timestamp: nowStr
          },
          ...(state.auditLogs || [])
        ]
      };
    });
    return updated;
  },

  createMrpDemandOrder: (dmdData) => {
    const actor = get().currentEmployee?.name || 'Production Planner';
    const code = String(dmdData.itemCode || '').toUpperCase();
    const itemObj = (get().items || []).find((i) => (i.code || i.item_code || '').toUpperCase() === code);
    const count = (get().mrpDemandOrders || []).length + 1;
    const newDmd = {
      id: `DMD-${Date.now()}`,
      demandNo: dmdData.demandNo || `${(dmdData.sourceType || 'SPR').slice(0, 3)}-${new Date().getFullYear()}-${String(count).padStart(3, '0')}`,
      sourceType: dmdData.sourceType || 'SPARES',
      itemCode: code,
      itemName: itemObj?.name || dmdData.itemName || code,
      qty: Math.max(1, Number(dmdData.qty || 1)),
      uom: itemObj?.uom || dmdData.uom || 'NOS',
      requiredDate: dmdData.requiredDate || new Date().toISOString().slice(0, 10),
      plant: get().mrpConfig?.plant || 'Bangalore Plant',
      warehouse: get().mrpConfig?.warehouse || 'WH-BLR-01',
      priority: dmdData.sourceType === 'INTERNAL' ? 4 : 5,
      status: 'CONFIRMED',
      remarks: dmdData.remarks || '',
      createdBy: actor,
      createdAt: new Date().toISOString()
    };
    get()._updateAndSave((state) => ({
      mrpDemandOrders: [newDmd, ...(state.mrpDemandOrders || [])],
      auditLogs: [
        {
          id: `AUD-${Date.now()}`,
          action: 'CREATE_MRP_DEMAND',
          details: `Added ${newDmd.sourceType} demand ${newDmd.demandNo} (${code} x ${newDmd.qty})`,
          actor,
          timestamp: new Date().toISOString()
        },
        ...(state.auditLogs || [])
      ]
    }));
    return newDmd;
  },

  cancelMrpDemandOrder: (dmdId) => {
    get()._updateAndSave((state) => ({
      mrpDemandOrders: (state.mrpDemandOrders || []).map((d) =>
        d.id === dmdId ? { ...d, status: 'CANCELLED' } : d
      )
    }));
  },

  executeMrpRun: (overrides = {}) => {
    assertMrpPermission(get(), 'EXECUTE_MRP');
    if (get().mrpRunLock) {
      throw new Error('Concurrent MRP execution blocked: another planning run is currently in progress (TC-025).');
    }
    const actor = get().currentEmployee?.name || 'Production Planner';
    set({ mrpRunLock: true });
    try {
      const currentState = get();
      const result = runSiemeMrpEngine(currentState, overrides);
      const isSim = result.runHeader.isSimulation;

      if (isSim) {
        get()._updateAndSave((state) => ({
          mrpRunLock: false,
          mrpRunHistory: [result.runHeader, ...(state.mrpRunHistory || [])].slice(0, 50),
          auditLogs: [
            {
              id: `AUD-${Date.now()}`,
              action: 'MRP_SIMULATION_RUN',
              details: `Simulation ${result.runHeader.runId}: ${result.runHeader.summaryMetrics.totalProposals} proposals (no transactional writes)`,
              actor,
              timestamp: new Date().toISOString()
            },
            ...(state.auditLogs || [])
          ]
        }));
      } else {
        get()._updateAndSave((state) => ({
          mrpRunLock: false,
          mrpConfig: { ...(state.mrpConfig || INITIAL_MRP_CONFIG), ...overrides },
          mrpRuns: [result.runHeader, ...(state.mrpRuns || [])].slice(0, 50),
          mrpRunHistory: [result.runHeader, ...(state.mrpRunHistory || [])].slice(0, 50),
          mrpRunDetails: result.runDetails,
          mrpDemands: result.demands,
          mrpNetRequirements: result.netRequirements,
          mrpDateSchedule: result.mrpDateSchedule || [],
          mrpItemSummaries: result.mrpItemSummaries || [],
          mrpProposals: result.proposals,
          mrpPegging: result.pegging,
          mrpExceptions: result.exceptions,
          mrpActionMessages: result.actionMessages,
          mrpBatchAllocations: result.inventory.batchAllocations,
          mrpJobWorkSupplies: result.inventory.jobWorkSupplies,
          mrpLastFingerprints: result.fingerprints,
          notifications: [
            {
              id: `NOTIF-${Date.now()}`,
              department: 'Production',
              targetRole: 'PRODUCTION_MANAGER',
              title: `SIEME BEE MRP Run Complete: ${result.runHeader.runId}`,
              message: `${result.runHeader.summaryMetrics.totalProposals} proposals (${result.runHeader.summaryMetrics.itemsWithShortage} items short, ${result.runHeader.summaryMetrics.totalExceptions} exceptions).`,
              timestamp: new Date().toISOString(),
              read: false
            },
            ...(state.notifications || [])
          ],
          auditLogs: [
            {
              id: `AUD-${Date.now()}`,
              action: 'MRP_EXECUTE_RUN',
              details: `${result.runHeader.runMode} run ${result.runHeader.runId} generated ${result.runHeader.summaryMetrics.totalProposals} proposals and ${result.runHeader.summaryMetrics.totalExceptions} exceptions.`,
              actor,
              timestamp: new Date().toISOString()
            },
            ...(state.auditLogs || [])
          ]
        }));
      }
      return result;
    } catch (err) {
      set({ mrpRunLock: false });
      throw err;
    }
  },

  createManualPlannedOrder: (data) => {
    const actor = get().currentEmployee?.name || 'Production Planner';
    const code = String(data.itemCode || '').toUpperCase();
    const itemObj = (get().items || []).find((i) => (i.code || i.item_code || '').toUpperCase() === code);
    const seq = (get().mrpManualPlanned || []).length + 301;
    const newPl = {
      id: `PL-${new Date().getFullYear()}-${String(seq).padStart(4, '0')}`,
      itemCode: code,
      itemName: itemObj?.name || code,
      period: data.period || (data.requiredDate ? data.requiredDate.slice(0, 7) : '2026-11'),
      requiredDate: data.requiredDate || `${data.period || '2026-11'}-01`,
      qty: Math.max(1, Number(data.qty || 1)),
      uom: itemObj?.uom || 'NOS',
      firmed: Boolean(data.firmed),
      status: data.firmed ? 'FIRMED' : 'PLANNED',
      createdBy: actor,
      createdAt: new Date().toISOString()
    };
    get()._updateAndSave((state) => ({
      mrpManualPlanned: [newPl, ...(state.mrpManualPlanned || [])],
      auditLogs: [
        {
          id: `AUD-${Date.now()}`,
          action: 'CREATE_MANUAL_PLANNED_ORDER',
          details: `Created ${newPl.id} for ${code} (${newPl.qty} ${newPl.uom})`,
          actor,
          timestamp: new Date().toISOString()
        },
        ...(state.auditLogs || [])
      ]
    }));
    return newPl;
  },

  firmManualPlannedOrder: (plId) => {
    assertMrpPermission(get(), 'FIRM_PROPOSAL');
    const actor = get().currentEmployee?.name || 'Production Planner';
    get()._updateAndSave((state) => ({
      mrpManualPlanned: (state.mrpManualPlanned || []).map((p) =>
        p.id === plId ? { ...p, firmed: true, status: 'FIRMED', firmedBy: actor, firmedAt: new Date().toISOString() } : p
      ),
      auditLogs: [
        {
          id: `AUD-${Date.now()}`,
          action: 'FIRM_MANUAL_PLANNED_ORDER',
          details: `Firmed manual planned order ${plId}`,
          actor,
          timestamp: new Date().toISOString()
        },
        ...(state.auditLogs || [])
      ]
    }));
  },

  deleteManualPlannedOrder: (plId) => {
    const existing = (get().mrpManualPlanned || []).find((p) => p.id === plId);
    if (existing?.firmed) {
      throw new Error('Firmed orders are protected and cannot be deleted directly.');
    }
    get()._updateAndSave((state) => ({
      mrpManualPlanned: (state.mrpManualPlanned || []).filter((p) => p.id !== plId)
    }));
  },

  firmMrpProposal: (proposalId) => {
    const prop = (get().mrpProposals || []).find((p) => p.id === proposalId || p.key === proposalId);
    assertMrpPermission(get(), 'FIRM_PROPOSAL', { proposalType: prop?.proposalType || null });
    const actor = get().currentEmployee?.name || 'Production Planner';
    get()._updateAndSave((state) => ({
      mrpProposals: (state.mrpProposals || []).map((p) =>
        p.id === proposalId || p.key === proposalId
          ? { ...p, firmed: true, status: p.approved ? p.status : 'FIRMED', firmedBy: actor, firmedAt: new Date().toISOString() }
          : p
      ),
      auditLogs: [
        {
          id: `AUD-${Date.now()}`,
          action: 'FIRM_MRP_PROPOSAL',
          details: `Firmed MRP proposal ${proposalId}`,
          actor,
          timestamp: new Date().toISOString()
        },
        ...(state.auditLogs || [])
      ]
    }));
  },

  approveMrpProposal: (proposalId) => {
    const emp = get().currentEmployee;
    const actor = emp?.name || 'Department Manager';
    const prop = (get().mrpProposals || []).find((p) => p.id === proposalId || p.key === proposalId);
    if (!prop) throw new Error('MRP proposal not found.');
    const approveActionKey =
      prop.proposalType === 'PURCHASE'
        ? 'APPROVE_PURCHASE'
        : prop.proposalType === 'PRODUCTION'
        ? 'APPROVE_PRODUCTION'
        : 'APPROVE_JOB_WORK';
    assertMrpPermission(get(), approveActionKey, { proposalType: prop.proposalType });
    if (prop.blockedByQcHold) throw new Error('Blocked: Quality-hold stock must be inspected/released first.');

    const approvalRecord = {
      id: `MRA-${Date.now()}`,
      proposalId: prop.id,
      itemCode: prop.itemCode,
      proposalType: prop.proposalType,
      qty: prop.qty,
      approvedBy: actor,
      approvedAt: new Date().toISOString(),
      status: 'APPROVED'
    };

    get()._updateAndSave((state) => ({
      mrpProposals: (state.mrpProposals || []).map((p) =>
        p.id === proposalId || p.key === proposalId
          ? { ...p, approved: true, firmed: true, status: 'APPROVED', approvedBy: actor, approvedAt: new Date().toISOString() }
          : p
      ),
      mrpApprovals: [approvalRecord, ...(state.mrpApprovals || [])],
      auditLogs: [
        {
          id: `AUD-${Date.now()}`,
          module: 'Production > MRP',
          documentId: prop.id,
          fieldChanged: 'status',
          oldValue: prop.status || 'PROPOSED',
          newValue: 'APPROVED',
          action: 'APPROVE_MRP_PROPOSAL',
          details: `Approved ${prop.proposalType} proposal ${prop.id} (${prop.itemCode} x ${prop.qty})`,
          actor,
          actorRole: get().activeRole || 'SYSTEM',
          timestamp: new Date().toISOString()
        },
        ...(state.auditLogs || [])
      ]
    }));
  },

  rejectMrpProposal: (proposalId, reason = 'Rejected during MRP review') => {
    const actor = get().currentEmployee?.name || 'Department Manager';
    get()._updateAndSave((state) => ({
      mrpProposals: (state.mrpProposals || []).map((p) =>
        p.id === proposalId || p.key === proposalId
          ? { ...p, approved: false, status: 'REJECTED', rejectionReason: reason, rejectedBy: actor, rejectedAt: new Date().toISOString() }
          : p
      ),
      auditLogs: [
        {
          id: `AUD-${Date.now()}`,
          action: 'REJECT_MRP_PROPOSAL',
          details: `Rejected MRP proposal ${proposalId}: ${reason}`,
          actor,
          timestamp: new Date().toISOString()
        },
        ...(state.auditLogs || [])
      ]
    }));
  },

  convertMrpProposal: (proposalId) => {
    const prop = (get().mrpProposals || []).find((p) => p.id === proposalId || p.key === proposalId);
    if (!prop) throw new Error('MRP proposal not found.');
    if (!prop.approved) throw new Error('Proposal must be approved by the authorized department manager before conversion (BR-017).');
    if (prop.converted) return prop.convertedDocNo;

    const itemObj = (get().items || []).find((i) => (i.code || i.item_code || '').toUpperCase() === prop.itemCode);
    const actor = get().currentEmployee?.name || 'Department Manager';
    let createdDocNo = '';

    if (prop.proposalType === 'PURCHASE') {
      const matchedVendor = (get().vendors || []).find(
        (v) =>
          (prop.vendorCode && (String(v.code || v.partner_code || '').toUpperCase() === String(prop.vendorCode).toUpperCase() || String(v.id || '').toUpperCase() === String(prop.vendorCode).toUpperCase())) ||
          (prop.vendorName && String(v.name || v.partner_name || '').toUpperCase() === String(prop.vendorName).toUpperCase())
      );
      const unitRate = Number(itemObj?.purchase_price || itemObj?.standardCost || 500);
      const po = get().createPurchaseOrder({
        poType: 'RAW_MATERIAL',
        vendorId: matchedVendor?.id || prop.vendorCode || 'VEN-TBD',
        vendorCode: matchedVendor?.code || matchedVendor?.partner_code || prop.vendorCode || 'VEN-TBD',
        vendorName: matchedVendor?.name || matchedVendor?.partner_name || prop.vendorName || 'Approved Vendor',
        itemId: itemObj?.id || prop.itemCode,
        itemCode: prop.itemCode,
        itemName: prop.itemName,
        quantity: prop.qty,
        uom: prop.uom || 'NOS',
        rate: unitRate,
        expectedDeliveryDate: prop.requiredDate,
        supportingDocRef: `MRP-${prop.runId || 'RUN'} / ${prop.id}`,
        purchaseConditions: `Direct PO converted from SIEME BEE MRP Proposal ${prop.id} (Run ${prop.runId}). Pending CEO Approval.`,
        lines: [
          {
            itemId: itemObj?.id || prop.itemCode,
            itemCode: prop.itemCode,
            itemName: prop.itemName,
            orderedQty: prop.qty,
            quantity: prop.qty,
            uom: prop.uom || 'NOS',
            unitPrice: unitRate,
            rate: unitRate,
            expectedDeliveryDate: prop.requiredDate,
            lineTotal: prop.qty * unitRate
          }
        ]
      });
      createdDocNo = po.poNumber;
    } else if (prop.proposalType === 'PRODUCTION') {
      const mo = get().createManufacturingOrder({
        productCode: prop.itemCode,
        productModel: prop.itemName,
        bomNumber: prop.bomRevisions?.[0] || `BOM-${prop.itemCode}`,
        mrpProposalId: prop.id,
        mrpRunId: prop.runId,
        targetQuantity: prop.qty,
        priority: prop.isPastDue ? 'High' : 'Medium',
        startDate: prop.plannedReleaseDate,
        plannedCompletionDate: prop.requiredDate,
        remarks: `Converted from SIEME BEE MRP Proposal ${prop.id} (Run ${prop.runId})`
      });
      createdDocNo = mo.moNumber;
    } else {
      const count = (get().jwManufacturingOrders || []).length + 1;
      const jwNo = `JW-MRP-${new Date().getFullYear()}-${String(count).padStart(4, '0')}`;
      const matchedVendor = (get().vendors || []).find(
        (v) =>
          (prop.vendorCode && (String(v.code || v.partner_code || '').toUpperCase() === String(prop.vendorCode).toUpperCase() || String(v.id || '').toUpperCase() === String(prop.vendorCode).toUpperCase())) ||
          (prop.vendorName && String(v.name || v.partner_name || '').toUpperCase() === String(prop.vendorName).toUpperCase())
      );
      const newJw = {
        id: jwNo,
        moNumber: jwNo,
        vendorId: matchedVendor?.id || prop.vendorCode || 'SUB001',
        vendorName: matchedVendor?.name || matchedVendor?.partner_name || prop.vendorName || prop.vendorCode || 'Subcontractor',
        outputItemCode: prop.itemCode,
        outputItemName: prop.itemName,
        plannedQuantity: prop.qty,
        rate: Number(itemObj?.standardCost || 500),
        currency: 'INR',
        processName: prop.subcontractProcess || 'Subcontracting & Job Work',
        status: 'APPROVED',
        startDate: prop.plannedReleaseDate,
        expectedCompletionDate: prop.requiredDate,
        createdBy: actor,
        createdAt: new Date().toISOString(),
        approvedBy: actor,
        approvedAt: new Date().toISOString(),
        mrpProposalId: prop.id
      };
      get()._updateAndSave((state) => ({
        jwManufacturingOrders: [newJw, ...(state.jwManufacturingOrders || [])]
      }));
      createdDocNo = jwNo;
    }

    get()._updateAndSave((state) => ({
      mrpProposals: (state.mrpProposals || []).map((p) =>
        p.id === prop.id
          ? { ...p, converted: true, convertedDocNo: createdDocNo, status: 'CONVERTED', convertedBy: actor, convertedAt: new Date().toISOString() }
          : p
      ),
      auditLogs: [
        {
          id: `AUD-${Date.now()}`,
          action: 'CONVERT_MRP_PROPOSAL',
          details: `Converted ${prop.id} (${prop.proposalType}) into ${createdDocNo}`,
          actor,
          timestamp: new Date().toISOString()
        },
        ...(state.auditLogs || [])
      ]
    }));
    return createdDocNo;
  },

  resolveMrpException: (exceptionId, remarks = 'Resolved by planner') => {
    const actor = get().currentEmployee?.name || 'Production Planner';
    get()._updateAndSave((state) => ({
      mrpExceptions: (state.mrpExceptions || []).map((ex) =>
        ex.id === exceptionId
          ? { ...ex, status: 'Resolved', resolutionRemarks: remarks, closureDate: new Date().toISOString().slice(0, 10), resolvedBy: actor }
          : ex
      ),
      auditLogs: [
        {
          id: `AUD-${Date.now()}`,
          module: 'Production > MRP',
          documentId: exceptionId,
          fieldChanged: 'status',
          oldValue: 'Open',
          newValue: `Resolved (${remarks})`,
          action: 'RESOLVE_MRP_EXCEPTION',
          details: `Resolved ${exceptionId}: ${remarks}`,
          actor,
          actorRole: get().activeRole || 'SYSTEM',
          timestamp: new Date().toISOString()
        },
        ...(state.auditLogs || [])
      ]
    }));
  },

  // ---------------------------------------------
  // PROMPT 25: ITEM FLOW 9-BUCKET LEDGER & RECONCILIATION ACTIONS
  // ---------------------------------------------
  receiveBatchIntoItemFlow: (grnInput) => {
    const actor = get().currentEmployee?.name || 'Stores Staff';
    const actorRole = get().activeRole || 'STORES_STAFF';
    const res = receiveGrnIntoFlow(get(), { ...grnInput, actor, actorRole });
    get()._updateAndSave({ batchBuckets: res.batchBuckets, bucketLedger: res.bucketLedger });
    return res.batchRecord;
  },

  transferItemBucket: (params) => {
    const actor = get().currentEmployee?.name || 'System';
    const actorRole = get().activeRole || 'SYSTEM';
    const res = transferBatchBucket(get(), { ...params, actor, actorRole });
    get()._updateAndSave((state) => ({
      batchBuckets: res.batchBuckets,
      bucketLedger: res.bucketLedger,
      auditLogs: [
        {
          id: `AUD-${Date.now()}`,
          module: 'Item Flow Ledger',
          documentId: params.batchNumber,
          fieldChanged: `${params.fromBucket || 'INWARD'} -> ${params.toBucket}`,
          oldValue: String(params.fromBucket || 'SUPPLIER'),
          newValue: `${params.qty} to ${params.toBucket}${params.isConcession ? ` (Concession by ${params.approvedBy})` : ''}`,
          action: params.isConcession ? 'CONCESSION_BUCKET_TRANSFER' : 'BUCKET_TRANSFER',
          details: `${params.itemCode} / ${params.batchNumber}: ${params.qty} (${params.fromBucket || 'INWARD'} -> ${params.toBucket})`,
          actor,
          actorRole,
          timestamp: new Date().toISOString()
        },
        ...(state.auditLogs || [])
      ]
    }));
    return res.batchRecord;
  },

  inspectBatchInFlow: (params) => {
    const actor = get().currentEmployee?.name || 'QC Inspector';
    const actorRole = get().activeRole || 'QC_STAFF';
    const res = inspectIqcBatch(get(), { ...params, actor, actorRole });
    get()._updateAndSave({ batchBuckets: res.batchBuckets, bucketLedger: res.bucketLedger });
    return res;
  },

  receiveJobWorkReturnFlow: (params) => {
    const actor = get().currentEmployee?.name || 'Job Work Staff';
    const actorRole = get().activeRole || 'JOB_WORK_STAFF';
    const res = receiveJobWorkReturnInFlow(get(), { ...params, actor, actorRole });
    get()._updateAndSave({ batchBuckets: res.batchBuckets, bucketLedger: res.bucketLedger });
    return res;
  },

  assembleSerialisedPumpInFlow: (data) => {
    const serialNo = data.serialNo || `FT-1530-${String((get().serialGenealogies || []).length + 1).padStart(4, '0')}`;
    const entry = {
      id: `SG-${Date.now()}`,
      serialNo,
      fgItemCode: data.fgItemCode || 'FG-PUMP-1530',
      moNumber: data.moNumber || '',
      casingBatch: data.casingBatch || '',
      casingGrn: data.casingGrn || '',
      statorBatch: data.statorBatch || '',
      shaftBatch: data.shaftBatch || '',
      sealBatch: data.sealBatch || '',
      jwDcNo: data.jwDcNo || '',
      iqcRef: data.iqcRef || '',
      testStatus: 'PENDING',
      packed: false,
      assembledAt: new Date().toISOString()
    };
    get()._updateAndSave((state) => ({
      serialGenealogies: [entry, ...(state.serialGenealogies || [])]
    }));
    return entry;
  },

  closeManufacturingOrderChecked: (moId, summary) => {
    const check = validateMoClosure(summary);
    if (!check.canClose) {
      throw new Error(check.reason);
    }
    get()._updateAndSave((state) => ({
      manufacturingOrders: (state.manufacturingOrders || []).map((m) =>
        (m.id === moId || m.moNumber === moId) ? { ...m, status: 'CLOSED', closedAt: new Date().toISOString() } : m
      )
    }));
    return check;
  },

  // ---------------------------------------------
  // BACKUP, RESTORE & DATA RESET
  // ---------------------------------------------
  restoreBackup: (backupState) => {
    get()._updateAndSave({
      ...initialErpState,
      ...backupState
    });
  },

  resetAllData: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(STORAGE_KEY);
    }
    set(initialErpState);
  }
}));

