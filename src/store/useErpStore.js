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
import { INITIAL_JW_RETURNS } from './jobWorkProductionSeed.js';
import { INITIAL_SEEDED_GRNS } from './initialGrns.js';
import { INITIAL_COMPONENT_IDENTITIES } from './initialComponentIdentities.js';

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
    return {
      ...item,
      status: 'DRAFT',
      createdBy: 'Rajesh Sharma (ENG-STAFF)',
      createdAt: '2026-03-04T11:00:00.000Z'
    };
  }
  return item;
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

const loadInitialState = () => {
  if (typeof window === 'undefined') {
    return {
      ...initialErpState,
      ...INITIAL_ENTERPRISE_SEED,
      items: INITIAL_ENTERPRISE_SEED.items.map(hydrateItemStatus),
      boms: INITIAL_ENTERPRISE_SEED.boms.map(hydrateBomStatus),
      purchaseRequisitions: INITIAL_PURCHASE_REQUISITIONS,
      purchaseOrders: INITIAL_PURCHASE_ORDERS.map(hydratePO),
      racks: DEFAULT_RACKS,
      deletedPurchaseRequisitions: DEFAULT_DELETED_PRS,
      deletedPurchaseOrders: DEFAULT_DELETED_POS,
      deletedGrns: DEFAULT_DELETED_GRNS,
      deletedItems: DEFAULT_DELETED_ITEMS,
      deletedBoms: DEFAULT_DELETED_BOMS
    };
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      // Seed initial enterprise dataset so the ERP has full connected life immediately
      const seeded = {
        ...initialErpState,
        ...INITIAL_ENTERPRISE_SEED,
        items: INITIAL_ENTERPRISE_SEED.items.map(hydrateItemStatus),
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
        deletedGrns: DEFAULT_DELETED_GRNS,
        deletedItems: DEFAULT_DELETED_ITEMS,
        deletedBoms: DEFAULT_DELETED_BOMS,
        activeRole: 'ADMIN' // Default to CEO/Admin overview
      };
      saveStateToStorage(seeded);
      return seeded;
    }
    const parsed = JSON.parse(raw);
    
    // Merge seed employees with any user-added employees
    const parsedEmployees = parsed.employees || [];
    const existingEmails = new Set(parsedEmployees.map(e => e.email?.toLowerCase()));
    const missingSeedEmployees = INITIAL_ENTERPRISE_SEED.employees.filter(e => !existingEmails.has(e.email?.toLowerCase()));
    const reconciledEmployees = [...parsedEmployees, ...missingSeedEmployees].map(e => ({
      ...e,
      password: e.password || 'Sieme@123'
    }));

    // Reconcile items: keep all user-added items plus all seed items
    const parsedItems = parsed.items || [];
    const existingItemCodes = new Set(parsedItems.map(i => (i.code || i.item_code)?.toUpperCase()));
    const missingSeedItems = INITIAL_ENTERPRISE_SEED.items.filter(i => !existingItemCodes.has((i.code || i.item_code)?.toUpperCase()));
    let reconciledItems = [...parsedItems, ...missingSeedItems];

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

    // Reconcile boms: keep all user-added boms plus all 70 seed boms
    const parsedBoms = parsed.boms || [];
    const existingBomCodes = new Set(parsedBoms.map(b => (b.bomNumber || b.bomCode || b.bom_no || b.id)?.toUpperCase()));
    const missingSeedBoms = INITIAL_ENTERPRISE_SEED.boms.filter(b => !existingBomCodes.has((b.bomNumber || b.bomCode || b.bom_no || b.id)?.toUpperCase()));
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

    return {
      ...initialErpState,
      ...INITIAL_ENTERPRISE_SEED,
      ...parsed,
      employees: reconciledEmployees,
      items: reconciledItems,
      boms: reconciledBoms,
      deletedItems: (parsed.deletedItems && parsed.deletedItems.length > 0) ? parsed.deletedItems : DEFAULT_DELETED_ITEMS,
      deletedBoms: (parsed.deletedBoms && parsed.deletedBoms.length > 0) ? parsed.deletedBoms : DEFAULT_DELETED_BOMS,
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
      jobWorkReturns: reconciledJwReturns,
      settings: { ...initialErpState.settings, ...(parsed.settings || {}) }
    };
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
      items: state.items,
      boms: state.boms,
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
      materialIssueOrders: state.materialIssueOrders,
      materialRequisitions: state.materialRequisitions,
      componentLoadings: state.componentLoadings,
      jobWorkPOs: state.jobWorkPOs,
      jobWorkDispatches: state.jobWorkDispatches,
      jobWorkReturns: state.jobWorkReturns,
      assemblies: state.assemblies,
      finishedGoods: state.finishedGoods,
      pumpTests: state.pumpTests,
      salesOrders: state.salesOrders,
      salesDispatches: state.salesDispatches,
      transactions: state.transactions,
      notifications: state.notifications,
      auditLogs: state.auditLogs,
      currentEmployee: state.currentEmployee,
      activeRole: state.activeRole,
      settings: state.settings
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
  } catch (err) {
    console.error('Failed to persist state to LocalStorage:', err);
  }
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
      items: refreshed.items || state.items,
      boms: refreshed.boms || state.boms,
      deletedItems: refreshed.deletedItems || state.deletedItems || [],
      deletedBoms: refreshed.deletedBoms || state.deletedBoms || [],
      purchaseRequisitions: refreshed.purchaseRequisitions || state.purchaseRequisitions || [],
      deletedPurchaseRequisitions: refreshed.deletedPurchaseRequisitions || state.deletedPurchaseRequisitions || [],
      purchaseOrders: refreshed.purchaseOrders || state.purchaseOrders,
      deletedPurchaseOrders: refreshed.deletedPurchaseOrders || state.deletedPurchaseOrders || [],
      grns: refreshed.grns || state.grns,
      deletedGrns: refreshed.deletedGrns || state.deletedGrns || [],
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
        id: 'DEV-SUPER-ADMIN',
        code: 'DEV-001',
        name: 'Sieme Korva Master Admin',
        email: 'siemeerp@gmail.com',
        role: 'SUPER_ADMIN',
        department: 'Administration'
      };
      get()._updateAndSave({
        currentEmployee: superDev,
        activeRole: 'SUPER_ADMIN',
        simulationMode: false
      });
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
      get()._updateAndSave({
        currentEmployee: adminEmp,
        activeRole: 'ADMIN',
        simulationMode: false
      });
      return { success: true, employee: adminEmp };
    }

    const cleanUser = (codeOrEmail || '').trim().toLowerCase();
    const cleanPass = (password || '').trim();
    const strippedUser = cleanUser.replace(/[-\s_]/g, '');

    // Source of truth: sync with latest persisted employees from LocalStorage without dropping in-memory state
    let allEmployees = [...(get().employees || (INITIAL_ENTERPRISE_SEED && INITIAL_ENTERPRISE_SEED.employees) || [])];
    if (allEmployees.length === 0 && INITIAL_ENTERPRISE_SEED && Array.isArray(INITIAL_ENTERPRISE_SEED.employees)) {
      allEmployees = [...INITIAL_ENTERPRISE_SEED.employees];
    }
    if (typeof window !== 'undefined') {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && Array.isArray(parsed.employees) && parsed.employees.length > 0) {
            const memoryEmails = new Set(allEmployees.map(e => e.email?.toLowerCase()));
            for (const pe of parsed.employees) {
              if (!memoryEmails.has(pe.email?.toLowerCase())) {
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
        eEmail === cleanUser ||
        eCode === cleanUser ||
        eId === cleanUser ||
        eName === cleanUser ||
        eId.replace(/[-\s_]/g, '') === strippedUser ||
        eCode.replace(/[-\s_]/g, '') === strippedUser;

      const matchesPass = ePass === cleanPass;

      return matchesUser && matchesPass;
    });

    // Fallback: check seed employees if not in current store array
    if (!employee) {
      const seedEmp = INITIAL_ENTERPRISE_SEED.employees.find((e) => {
        const sEmail = (e.email || '').trim().toLowerCase();
        const sCode = (e.code || '').trim().toLowerCase();
        const sId = (e.id || '').trim().toLowerCase();
        const sName = (e.name || '').trim().toLowerCase();
        const sPass = (e.password || 'Sieme@123').trim();

        const matchesUser = 
          sEmail === cleanUser ||
          sCode === cleanUser ||
          sId === cleanUser ||
          sName === cleanUser ||
          sId.replace(/[-\s_]/g, '') === strippedUser ||
          sCode.replace(/[-\s_]/g, '') === strippedUser;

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
      // Ensure session object has password intact
      const activeEmployee = {
        ...employee,
        password: employee.password || 'Sieme@123'
      };
      get()._updateAndSave({
        currentEmployee: activeEmployee,
        activeRole: employee.role,
        simulationMode: false
      });
      return { success: true, employee: activeEmployee };
    }
    return { success: false, error: 'Invalid Employee ID/Email or Password.' };
  },

  logout: () => {
    get()._updateAndSave({
      currentEmployee: null,
      activeRole: null,
      simulationMode: false
    });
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

    const newItem = {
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
      trackingType: itemData.trackingType || itemData.tracking_level || 'INDIVIDUAL',
      tracking_level: itemData.trackingType || itemData.tracking_level || 'INDIVIDUAL',
      makeOrBuy: itemData.makeOrBuy || 'Buy',
      qcRequired: itemData.qcRequired !== false && itemData.qc_required !== 'No',

      // Engineering Details (Optional)
      drawingNumber: itemData.drawingNumber || itemData.drawing_no || '',
      drawingRevision: itemData.drawingRevision || itemData.drawing_revision || '',
      technicalSpecification: itemData.technicalSpecification || itemData.specification || '',
      technicalRemarks: itemData.technicalRemarks || '',
      revisionDate: itemData.revisionDate || '',

      // Purchase Details (Optional)
      hsnCode: itemData.hsnCode || itemData.hsn_code || '',
      gstRate: itemData.gstRate || itemData.gst_rate || 18,
      purchaseUom: itemData.purchaseUom || itemData.purchase_uom || itemData.uom || 'Nos',
      preferredSupplier: itemData.preferredSupplier || itemData.preferred_supplier || '',
      leadTimeDays: Number(itemData.leadTimeDays || itemData.lead_time_days || 15),
      supplierPartNo: itemData.supplierPartNo || itemData.supplier_part_no || '',

      // Inventory Details (Optional)
      minimumStock: Number(itemData.minimumStock || itemData.minimum_stock || 10),
      maximumStock: Number(itemData.maximumStock || itemData.maximum_stock || 100),
      reorderLevel: Number(itemData.reorderLevel || itemData.reorder_level || 25),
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
    };

    get()._updateAndSave((state) => ({
      items: [newItem, ...state.items],
      notifications: [
        {
          id: `NOTIF-${Date.now()}`,
          department: 'Engineering',
          targetRole: 'ENGINEERING_MANAGER',
          title: initialStatus === 'DRAFT' ? 'Item Master Draft Created' : 'Item Master Pending Approval',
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

    get()._updateAndSave((state) => ({
      items: state.items.map(i => {
        if (i.id === itemId || i.code === itemId) {
          return {
            ...i,
            ...updatedData,
            updatedAt: new Date().toISOString(),
            updatedBy: currentEmp ? currentEmp.name : 'System'
          };
        }
        return i;
      }),
      auditLogs: [
        {
          id: `AUD-${Date.now()}`,
          action: 'UPDATE_ITEM',
          details: `Updated item ${existing.code}`,
          actor: currentEmp?.name || 'System',
          timestamp: new Date().toISOString()
        },
        ...state.auditLogs
      ]
    }));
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
          targetRole: 'ENGINEERING_MANAGER',
          title: 'Item Submitted For Approval',
          message: `Item ${item.code} - ${item.name} submitted for review by ${currentEmp?.name || 'Engineering Creator'}`,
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

    const approverName = approverEmployee?.name || (typeof approverEmployee === 'string' ? approverEmployee : 'Vikram Patel (Engineering Manager)');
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

    const rejecterName = approverEmployee?.name || (typeof approverEmployee === 'string' ? approverEmployee : 'Vikram Patel (Engineering Manager)');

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
          targetRole: 'ENGINEERING_CREATOR',
          title: 'Item Master Rejected',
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
      deletedBy: get().currentEmployee ? get().currentEmployee.name : 'Engineering Manager',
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
      restoredBy: get().currentEmployee ? get().currentEmployee.name : 'Engineering Manager'
    };

    get()._updateAndSave((state) => ({
      deletedItems: (state.deletedItems || []).filter(i => i.id !== itemId && i.code !== itemId),
      items: [restoredItem, ...state.items],
      auditLogs: [
        {
          id: `AUD-${Date.now()}`,
          action: 'RESTORE_ITEM',
          details: `Restored deleted item ${restoredItem.code} back into Drafts`,
          actor: state.currentEmployee ? state.currentEmployee.name : 'Engineering Manager',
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

    const newBOM = {
      ...bomData,
      id: bomData.id || `BOM-${Date.now()}`,
      bomNumber: bomData.bomNumber || `BOM-${String(get().boms.length + 1).padStart(4, '0')}`,
      productModel: bomData.productModel || bomData.model || '',
      itemCode: bomData.itemCode || '',
      itemName: bomData.itemName || bomData.productModel || '',
      description: bomData.description || `Bill of Materials for ${bomData.productModel}`,
      revision: bomData.revision || 'Rev 1.0',
      baseQuantity: Number(bomData.baseQuantity || 1),
      uom: bomData.uom || 'Nos',
      components: bomData.components || [], // [{ itemId, itemCode, itemName, quantity, uom, scrapPercentage, remarks }]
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

    // Automatically generate linked Purchase Requisition (PR) from newly created BOM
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

    const linkedPR = {
      id: reqId,
      requisitionNo,
      requisitionDate: new Date().toISOString().split('T')[0],
      requestedBy: currentEmp ? currentEmp.id : 'EMP004',
      requestedByName: currentEmp ? currentEmp.name : 'Engineering System',
      department: 'Engineering',
      plant: 'Bangalore Plant',
      parentItemId: newBOM.itemCode || '',
      parentItemCode: newBOM.itemCode || newBOM.productModel || '',
      parentItemName: newBOM.itemName || newBOM.productModel || '',
      bomId: newBOM.bomNumber,
      requiredDate: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
      priority: 'NORMAL',
      status: 'PENDING_APPROVAL',
      remarks: `Requirement derived from ${newBOM.bomNumber} (${newBOM.productModel || newBOM.itemName || 'Engineering BOM'})`,
      lines: prLines,
      totalEstimatedValue,
      totalQuantity,
      itemCount: prLines.length,
      createdAt: new Date().toISOString(),
      createdBy: currentEmp ? currentEmp.name : 'Engineering System',
      createdById: currentEmp ? currentEmp.id : null
    };

    get()._updateAndSave((state) => ({
      boms: [newBOM, ...state.boms],
      purchaseRequisitions: [linkedPR, ...state.purchaseRequisitions],
      notifications: [
        {
          id: `NOTIF-${Date.now()}`,
          department: 'Engineering',
          targetRole: 'ENGINEERING_MANAGER',
          title: initialStatus === 'DRAFT' ? 'BOM Draft Created' : 'BOM Pending Approval',
          message: `BOM ${newBOM.bomNumber} for ${newBOM.productModel} (${initialStatus}) by ${newBOM.createdBy}`,
          timestamp: new Date().toISOString(),
          read: false
        },
        {
          id: `NOTIF-${Date.now()}-PR`,
          department: 'Purchase',
          targetRole: 'PURCHASE_MANAGER',
          title: 'PR Generated from BOM',
          message: `Requisition ${requisitionNo} automatically generated from BOM ${newBOM.bomNumber} awaiting Purchase Manager approval.`,
          timestamp: new Date().toISOString(),
          read: false
        },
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

    get()._updateAndSave((state) => ({
      boms: state.boms.map(b => (b.id === bomId || b.bomNumber === bomId) ? {
        ...b,
        ...updatedData,
        updatedAt: new Date().toISOString(),
        updatedBy: currentEmp ? currentEmp.name : 'System'
      } : b),
      auditLogs: [
        {
          id: `AUD-${Date.now()}`,
          action: 'UPDATE_BOM',
          details: `Updated BOM ${existing.bomNumber}`,
          actor: currentEmp?.name || 'System',
          timestamp: new Date().toISOString()
        },
        ...state.auditLogs
      ]
    }));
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
          targetRole: 'ENGINEERING_MANAGER',
          title: 'BOM Submitted For Approval',
          message: `BOM ${bom.bomNumber} for ${bom.productModel} submitted by ${currentEmp?.name || 'Engineering Creator'}`,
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

    const approverName = approverEmployee?.name || (typeof approverEmployee === 'string' ? approverEmployee : 'Vikram Patel (Engineering Manager)');

    get()._updateAndSave((state) => ({
      boms: state.boms.map(b => (b.id === bomId || b.bomNumber === bomId) ? {
        ...b,
        status: 'APPROVED',
        approvedBy: approverName,
        approvedAt: new Date().toISOString(),
        approvalRemarks: remarks,
        rejectionReason: null
      } : b),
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

    const rejecterName = approverEmployee?.name || (typeof approverEmployee === 'string' ? approverEmployee : 'Vikram Patel (Engineering Manager)');

    get()._updateAndSave((state) => ({
      boms: state.boms.map(b => (b.id === bomId || b.bomNumber === bomId) ? {
        ...b,
        status: 'REJECTED',
        approvedBy: rejecterName,
        approvedAt: new Date().toISOString(),
        rejectionReason: reason
      } : b),
      notifications: [
        {
          id: `NOTIF-${Date.now()}`,
          department: 'Engineering',
          targetRole: 'ENGINEERING_CREATOR',
          title: 'BOM Rejected',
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
      deletedBy: get().currentEmployee ? get().currentEmployee.name : 'Engineering Manager',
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
      restoredBy: get().currentEmployee ? get().currentEmployee.name : 'Engineering Manager'
    };

    get()._updateAndSave((state) => ({
      deletedBoms: (state.deletedBoms || []).filter(b => b.id !== bomId && b.bomNumber !== bomId),
      boms: [restoredBom, ...state.boms],
      auditLogs: [
        {
          id: `AUD-${Date.now()}`,
          action: 'RESTORE_BOM',
          details: `Restored deleted BOM ${restoredBom.bomNumber} back into Drafts`,
          actor: state.currentEmployee ? state.currentEmployee.name : 'Engineering Manager',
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

    get()._updateAndSave((state) => ({
      vendors: [newVendor, ...state.vendors],
      notifications: [
        {
          id: `NOTIF-${Date.now()}`,
          department: 'Purchase',
          targetRole: 'PURCHASE_HEAD',
          title: 'Vendor Master Pending Approval',
          message: `New Vendor ${newVendor.code} - ${newVendor.name} submitted by ${newVendor.createdBy}`,
          timestamp: new Date().toISOString(),
          read: false
        },
        ...state.notifications
      ]
    }));
    return newVendor;
  },

  approveVendor: (vendorId, approverEmployee) => {
    const vendor = get().vendors.find(v => v.id === vendorId);
    if (!vendor) throw new Error('Vendor not found.');
    if (vendor.createdById && approverEmployee && vendor.createdById === approverEmployee.id) {
      throw new Error('Creator and Approver must be different employees.');
    }

    get()._updateAndSave((state) => ({
      vendors: state.vendors.map(v => v.id === vendorId ? {
        ...v,
        status: 'APPROVED',
        approvedBy: approverEmployee?.name || 'Purchase Head',
        approvedAt: new Date().toISOString()
      } : v)
    }));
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

    get()._updateAndSave((state) => ({
      purchaseRequisitions: [newPR, ...state.purchaseRequisitions]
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
    const approverName = approverEmp ? (approverEmp.name || approverEmp) : 'Purchase Manager';
    get()._updateAndSave((state) => ({
      purchaseRequisitions: state.purchaseRequisitions.map(pr => {
        if (pr.id === prId || pr.requisitionNo === prId) {
          return {
            ...pr,
            status: 'APPROVED',
            approvedBy: approverName,
            approvedAt: new Date().toISOString(),
            approvalRemarks: remarks || 'Material requisition approved for PO conversion.',
            lines: (pr.lines || []).map(l => ({ ...l, lineStatus: 'APPROVED' }))
          };
        }
        return pr;
      })
    }));
  },

  rejectPurchaseRequisition: (prId, rejectorEmp, reason) => {
    const rejectorName = rejectorEmp ? (rejectorEmp.name || rejectorEmp) : 'Purchase Manager';
    get()._updateAndSave((state) => ({
      purchaseRequisitions: state.purchaseRequisitions.map(pr => {
        if (pr.id === prId || pr.requisitionNo === prId) {
          return {
            ...pr,
            status: 'REJECTED',
            rejectionReason: reason || 'Specifications or budget require revision.',
            rejectedBy: rejectorName,
            rejectedAt: new Date().toISOString(),
            lines: (pr.lines || []).map(l => ({ ...l, lineStatus: 'REJECTED' }))
          };
        }
        return pr;
      }),
      notifications: [
        {
          id: `NOTIF-${Date.now()}`,
          department: 'Purchase',
          targetRole: 'PURCHASE_STAFF',
          title: 'Requisition Returned / Rejected',
          message: `${prId} was rejected by ${rejectorName}: "${reason || 'Needs revision'}"`,
          timestamp: new Date().toISOString(),
          read: false
        },
        ...state.notifications
      ]
    }));
  },

  rejectPO: (poId, rejectorEmp, reason) => {
    const rejectorName = rejectorEmp ? (rejectorEmp.name || rejectorEmp) : 'Purchase Manager';
    get()._updateAndSave((state) => ({
      purchaseOrders: (state.purchaseOrders || []).map(po => {
        if (po.id === poId || po.poNumber === poId) {
          return {
            ...po,
            status: 'REJECTED',
            rejectionReason: reason || 'Specifications, pricing, or terms require revision.',
            rejectedBy: rejectorName,
            rejectedAt: new Date().toISOString()
          };
        }
        return po;
      }),
      notifications: [
        {
          id: `NOTIF-${Date.now()}`,
          department: 'Purchase',
          targetRole: 'PURCHASE_STAFF',
          title: 'Purchase Order Returned / Rejected',
          message: `${poId} was rejected by ${rejectorName}: "${reason || 'Needs revision'}"`,
          timestamp: new Date().toISOString(),
          read: false
        },
        ...state.notifications
      ]
    }));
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
    const poNumber = `PO-${new Date().getFullYear()}-${String(get().purchaseOrders.length + 1).padStart(4, '0')}`;
    const qty = Number(poData.quantity) || 1;
    const rate = Number(poData.rate) || 0;

    const newPO = {
      id: `PO-${Date.now()}`,
      poNumber,
      poType: poData.poType || 'RAW_MATERIAL', // RAW_MATERIAL | JOB_WORK
      vendorId: poData.vendorId,
      vendorCode: poData.vendorCode,
      vendorName: poData.vendorName,
      itemId: poData.itemId,
      itemCode: poData.itemCode,
      itemName: poData.itemName,
      description: poData.description || '',
      quantity: qty,
      receivedQuantity: 0,
      outstandingQuantity: qty,
      uom: poData.uom || 'PCS',
      rate,
      totalAmount: qty * rate,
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

    get()._updateAndSave((state) => ({
      purchaseOrders: [newPO, ...state.purchaseOrders],
      notifications: [
        {
          id: `NOTIF-${Date.now()}`,
          department: 'Purchase',
          targetRole: 'PURCHASE_HEAD',
          title: 'PO Pending Approval',
          message: `${newPO.poNumber} (${newPO.vendorName}) for ${newPO.quantity} ${newPO.uom} submitted for approval`,
          timestamp: new Date().toISOString(),
          read: false
        },
        ...state.notifications
      ]
    }));

    return newPO;
  },

  approvePO: (poId, approverEmployee) => {
    const po = get().purchaseOrders.find(p => p.id === poId);
    if (!po) throw new Error('Purchase Order not found.');
    if (po.createdById && approverEmployee && po.createdById === approverEmployee.id) {
      throw new Error('Creator and Approver must be different employees. You cannot approve your own PO.');
    }

    get()._updateAndSave((state) => ({
      purchaseOrders: state.purchaseOrders.map(p => p.id === poId ? {
        ...p,
        status: 'APPROVED',
        approvedBy: approverEmployee?.name || 'Purchase Head',
        approvedById: approverEmployee?.id || null,
        approvedAt: new Date().toISOString()
      } : p),
      notifications: [
        {
          id: `NOTIF-${Date.now()}`,
          department: 'Stores',
          targetRole: 'STORES_INWARD',
          title: 'New Approved PO Ready for Inward',
          message: `${po.poNumber} (${po.vendorName}) approved. Ready for Goods Receipt.`,
          timestamp: new Date().toISOString(),
          read: false
        },
        ...state.notifications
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
    const trackingType = item?.trackingType || 'INDIVIDUAL';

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
        const compId = `FT-${itemCode.slice(-3)}-${seqNumber}`;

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
    const grn = get().grns.find(g => g.id === grnId || g.grnNumber === grnId);
    if (!grn) throw new Error('GRN not found.');

    get()._updateAndSave((state) => ({
      grns: state.grns.map(g => {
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
      }),
      componentIdentities: (state.componentIdentities || []).map(c => {
        if (c.grnId === grn.id || c.grnNumber === grn.grnNumber) {
          return {
            ...c,
            qualityStatus: 'QC_PENDING'
          };
        }
        return c;
      }),
      notifications: [
        {
          id: `NOTIF-${Date.now()}`,
          department: 'Quality',
          targetRole: 'QC_INSPECTOR',
          title: `GRN Approved by Store Manager: Staged for IQC`,
          message: `${grn.grnNumber} approved by Store Manager. Ready for IQC inspection.`,
          timestamp,
          read: false,
          type: 'SUCCESS'
        },
        ...(state.notifications || [])
      ]
    }));

    return { grnNumber: grn.grnNumber, status: 'QC_PENDING' };
  },

  rejectGrnByStoreManager: (grnId, rejectionReason = 'Consignment rejected during Store Manager verification') => {
    const currentEmp = get().currentEmployee;
    const activeRole = get().activeRole;
    const timestamp = new Date().toISOString();
    const grn = get().grns.find(g => g.id === grnId || g.grnNumber === grnId);
    if (!grn) throw new Error('GRN not found.');

    get()._updateAndSave((state) => ({
      grns: state.grns.map(g => {
        if (g.id === grn.id || g.grnNumber === grn.grnNumber) {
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
      componentIdentities: (state.componentIdentities || []).map(c => {
        if (c.grnId === grn.id || c.grnNumber === grn.grnNumber) {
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
          message: `${grn.grnNumber} rejected: ${rejectionReason}`,
          timestamp,
          read: false,
          type: 'WARNING'
        },
        ...(state.notifications || [])
      ]
    }));

    return { grnNumber: grn.grnNumber, status: 'REJECTED' };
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

  qcInspectGRN: ({ grnId, result, rackLocation, defectReason, remarks, inspectorName }) => {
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
    const assignedRack = isOkst ? (rackLocation || 'RCK-A-01') : (rackLocation || 'RED-BIN-01');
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

    // 3. Update related componentIdentities
    let updatedComponents = get().componentIdentities.map(c => {
      if (c.grnNumber === grn.grnNumber || c.grnId === grn.id || c.batchNumber === grn.batchNumber) {
        return {
          ...c,
          qualityStatus: isOkst ? 'OKST' : 'RJST',
          custodyLocation: assignedRack,
          lifecycleStatus: isOkst ? 'STORED' : 'BLOCKED',
          currentRack: assignedRack,
          qcRecordId: newQcRecord.id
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
            lifecycleStatus: 'STORED',
            currentRack: assignedRack,
            qrBarcode: `2D-DM-${serialId}`,
            qcRecordId: newQcRecord.id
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
        release_status: 'Released'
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
        disposition: 'PENDING_VENDOR_RETURN'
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
      recorded_by: inspector
    };

    get()._updateAndSave((state) => ({
      qcInspections: [newQcRecord, ...state.qcInspections],
      grns: updatedGrns,
      jobWorkReturns: isJobWork 
        ? (state.jobWorkReturns || []).map(r => (r.id === grn.id || r.returnNumber === grn.grnNumber) ? {
            ...r,
            status: isOkst ? 'IQC_COMPLETED' : 'RJST',
            acceptedQuantity: isOkst ? grn.receivedQuantity : 0,
            rejectedQuantity: isOkst ? 0 : grn.receivedQuantity,
            inspectedBy: inspector,
            inspectionDate: timestamp,
            defectReason: isOkst ? '' : defectReason
          } : r)
        : (state.jobWorkReturns || []),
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
    }));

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
    const assignedRack = isOkst ? (targetLocation || comp.currentRack || 'RCK-A-01') : 'RED-BIN-01';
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
  // DEPARTMENT 5: PRODUCTION & ASSEMBLY
  // ---------------------------------------------
  createManufacturingOrder: (moData) => {
    const currentEmp = get().currentEmployee;
    const moNumber = `MO-${new Date().getFullYear()}-${String(get().manufacturingOrders.length + 1).padStart(4, '0')}`;
    const targetQty = Number(moData.targetQuantity) || 1;

    const newMO = {
      id: `MO-${Date.now()}`,
      moNumber,
      productModel: moData.productModel,
      bomId: moData.bomId || null,
      targetQuantity: targetQty,
      completedQuantity: 0,
      status: 'APPROVED', // APPROVED | IN_PROGRESS | COMPLETED
      startDate: moData.startDate || new Date().toISOString().slice(0, 10),
      plannedCompletionDate: moData.plannedCompletionDate || '',
      issuedComponents: [],
      createdBy: currentEmp ? currentEmp.name : 'Production Planner',
      createdAt: new Date().toISOString()
    };

    get()._updateAndSave((state) => ({
      manufacturingOrders: [newMO, ...state.manufacturingOrders],
      notifications: [
        {
          id: `NOTIF-${Date.now()}`,
          department: 'Production',
          targetRole: 'PRODUCTION_SUPERVISOR',
          title: `Manufacturing Order ${newMO.moNumber} Released`,
          message: `MO created for ${newMO.targetQuantity} units of ${newMO.productModel}`,
          timestamp: new Date().toISOString(),
          read: false
        },
        ...state.notifications
      ]
    }));

    return newMO;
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

  // ---------------------------------------------
  // DEPARTMENT 6: JOB WORK
  // ---------------------------------------------
  createJobWorkPO: (jwData) => {
    const currentEmp = get().currentEmployee;
    const jwPoNumber = `JWPO-${new Date().getFullYear()}-${String(get().jobWorkPOs.length + 1).padStart(3, '0')}`;
    const qty = Number(jwData.quantity) || 1;

    const newJWPO = {
      id: `JWPO-${Date.now()}`,
      poNumber: jwPoNumber,
      vendorId: jwData.vendorId,
      vendorName: jwData.vendorName,
      processName: jwData.processName || 'Shaft Hardening & Precision Grinding',
      itemCode: jwData.itemCode,
      quantity: qty,
      dispatchedQuantity: 0,
      returnedQuantity: 0,
      acceptedQuantity: 0,
      rejectedQuantity: 0,
      rate: Number(jwData.rate) || 0,
      deliveryDate: jwData.deliveryDate || '',
      status: 'APPROVED',
      createdBy: currentEmp ? currentEmp.name : 'Job Work Manager',
      createdAt: new Date().toISOString()
    };

    get()._updateAndSave((state) => ({
      jobWorkPOs: [newJWPO, ...state.jobWorkPOs]
    }));

    return newJWPO;
  },

  dispatchJobWork: (dispatchData) => {
    const { jwPoId, componentIds, remarks } = dispatchData;
    const jwPo = get().jobWorkPOs.find(j => j.id === jwPoId);
    if (!jwPo) throw new Error('Job Work PO not found.');

    const components = get().componentIdentities.filter(c => componentIds.includes(c.componentId));
    if (!components.length) throw new Error('No components selected for dispatch.');

    // Validate each piece is OKST
    for (const comp of components) {
      if (comp.qualityStatus !== 'OKST') {
        throw new Error(`Component ${comp.componentId} cannot be dispatched for Job Work: Status is ${comp.qualityStatus}`);
      }
    }

    const currentEmp = get().currentEmployee;
    const timestamp = new Date().toISOString();
    const dcNumber = `JW-DC-${new Date().getFullYear()}-${String(get().jobWorkDispatches.length + 1).padStart(3, '0')}`;

    const newDispatch = {
      id: `JWD-${Date.now()}`,
      dcNumber,
      jwPoId: jwPo.id,
      jwPoNumber: jwPo.poNumber,
      vendorId: jwPo.vendorId,
      vendorName: jwPo.vendorName,
      processName: jwPo.processName,
      dispatchedComponents: componentIds,
      quantity: componentIds.length,
      status: 'DISPATCHED',
      dispatchedBy: currentEmp ? currentEmp.name : 'Job Work Manager',
      timestamp,
      remarks: remarks || ''
    };

    const newTxs = componentIds.map(cid => ({
      id: `TX-${Date.now()}-${cid}`,
      transactionId: `TX-JWD-${Date.now()}-${cid}`,
      materialId: cid,
      batchId: 'JOB-WORK',
      quantity: 1,
      uom: 'PCS',
      sourceLocation: 'STORES_RACK',
      destinationLocation: `Subcontractor: ${jwPo.vendorName}`,
      type: 'JOB_WORK_DISPATCH',
      qualityState: 'OKST',
      lifecycleState: 'JOB_WORK',
      employee: currentEmp ? currentEmp.name : 'Job Work Manager',
      timestamp,
      linkedDocument: dcNumber,
      remarks: `Dispatched for ${jwPo.processName}`
    }));

    get()._updateAndSave((state) => ({
      jobWorkDispatches: [newDispatch, ...state.jobWorkDispatches],
      jobWorkPOs: state.jobWorkPOs.map(j => j.id === jwPo.id ? {
        ...j,
        dispatchedQuantity: j.dispatchedQuantity + componentIds.length
      } : j),
      componentIdentities: state.componentIdentities.map(c => componentIds.includes(c.componentId) ? {
        ...c,
        custodyLocation: 'JOB_WORKER',
        lifecycleStatus: 'JOB_WORK',
        currentRack: `SUBCONTRACTOR_${jwPo.vendorName}`,
        genealogy: {
          ...c.genealogy,
          jobWorkReference: dcNumber
        }
      } : c),
      transactions: [...newTxs, ...state.transactions]
    }));

    return newDispatch;
  },

  receiveJobWorkReturn: (returnData) => {
    const { dispatchId, returnedComponents, isTransformed = false, transformedItemCode = null, remarks } = returnData;
    const dispatch = get().jobWorkDispatches.find(d => d.id === dispatchId);
    if (!dispatch) throw new Error('Dispatch record not found.');

    const currentEmp = get().currentEmployee;
    const timestamp = new Date().toISOString();
    const returnNumber = `JW-RET-${new Date().getFullYear()}-${String(get().jobWorkReturns.length + 1).padStart(3, '0')}`;

    // Calculate reconciliations
    let acceptedCount = 0;
    let rejectedCount = 0;

    const newCompsToAdd = [];
    const updatedComps = [...get().componentIdentities];
    const newTxs = [];

    for (const item of returnedComponents) {
      const { componentId, result, defectReason } = item;
      const originalComp = updatedComps.find(c => c.componentId === componentId);
      if (!originalComp) continue;

      if (result === 'OKST') {
        acceptedCount++;
      } else {
        rejectedCount++;
      }

      if (isTransformed && transformedItemCode) {
        // Creates a transformed assembly/part with parent-child genealogy
        const transformedId = `FT-${transformedItemCode.slice(0, 3)}-TR-${Date.now()}`;
        const newPart = {
          id: `CMP-${Date.now()}-${transformedId}`,
          componentId: transformedId,
          itemId: transformedItemCode,
          itemCode: transformedItemCode,
          itemName: `Transformed ${transformedItemCode}`,
          vendorName: dispatch.vendorName,
          receivedDate: timestamp,
          qualityStatus: result === 'OKST' ? 'OKST' : 'RJST',
          custodyLocation: result === 'OKST' ? 'STORES_RACK' : 'QUARANTINE',
          lifecycleStatus: result === 'OKST' ? 'TRANSFORMED' : 'STORED',
          currentRack: 'STORES_RACK',
          genealogy: {
            parents: [componentId],
            children: [],
            jobWorkReference: returnNumber
          }
        };
        newCompsToAdd.push(newPart);

        // Mark original as consumed/transformed
        const idx = updatedComps.findIndex(c => c.componentId === componentId);
        if (idx !== -1) {
          updatedComps[idx] = {
            ...updatedComps[idx],
            lifecycleStatus: 'TRANSFORMED',
            custodyLocation: 'PRODUCTION',
            genealogy: {
              ...updatedComps[idx].genealogy,
              children: [...(updatedComps[idx].genealogy.children || []), transformedId]
            }
          };
        }
      } else {
        // Physical piece retains original identity!
        const idx = updatedComps.findIndex(c => c.componentId === componentId);
        if (idx !== -1) {
          updatedComps[idx] = {
            ...updatedComps[idx],
            qualityStatus: result === 'OKST' ? 'OKST' : 'RJST',
            custodyLocation: result === 'OKST' ? 'STORES_RACK' : 'QUARANTINE',
            lifecycleStatus: 'RETURNED',
            currentRack: result === 'OKST' ? 'STORES_RACK' : 'QUARANTINE_BAY'
          };
        }
      }

      newTxs.push({
        id: `TX-${Date.now()}-${componentId}`,
        transactionId: `TX-JWR-${Date.now()}-${componentId}`,
        materialId: componentId,
        batchId: 'JOB-WORK-RETURN',
        quantity: 1,
        uom: 'PCS',
        sourceLocation: `Subcontractor: ${dispatch.vendorName}`,
        destinationLocation: result === 'OKST' ? 'STORES_RACK' : 'QUARANTINE',
        type: 'JOB_WORK_RETURN',
        qualityState: result === 'OKST' ? 'OKST' : 'RJST',
        lifecycleState: 'RETURNED',
        employee: currentEmp ? currentEmp.name : 'Job Work Manager',
        timestamp,
        linkedDocument: returnNumber,
        remarks: `Returned from Job Work: ${result}${defectReason ? ` (${defectReason})` : ''}`
      });
    }

    const newJWReturn = {
      id: `JWR-${Date.now()}`,
      returnNumber,
      dispatchId,
      dcNumber: dispatch.dcNumber,
      vendorName: dispatch.vendorName,
      totalReturned: returnedComponents.length,
      acceptedCount,
      rejectedCount,
      timestamp,
      remarks: remarks || ''
    };

    get()._updateAndSave((state) => ({
      jobWorkReturns: [newJWReturn, ...state.jobWorkReturns],
      jobWorkPOs: state.jobWorkPOs.map(j => j.id === dispatch.jwPoId ? {
        ...j,
        returnedQuantity: j.returnedQuantity + returnedComponents.length,
        acceptedQuantity: j.acceptedQuantity + acceptedCount,
        rejectedQuantity: j.rejectedQuantity + rejectedCount
      } : j),
      componentIdentities: [...newCompsToAdd, ...updatedComps],
      transactions: [...newTxs, ...state.transactions]
    }));

    return newJWReturn;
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

  // ---------------------------------------------
  // DEPARTMENT 8: SALES & CUSTOMER DISPATCH
  // ---------------------------------------------
  createSalesOrder: (soData) => {
    const currentEmp = get().currentEmployee;
    const soNumber = `SO-${new Date().getFullYear()}-${String(get().salesOrders.length + 1).padStart(4, '0')}`;

    const newSO = {
      id: `SO-${Date.now()}`,
      soNumber,
      customerName: soData.customerName,
      customerAddress: soData.customerAddress || '',
      productModel: soData.productModel,
      orderedQuantity: Number(soData.orderedQuantity) || 1,
      dispatchedQuantity: 0,
      pricePerUnit: Number(soData.pricePerUnit) || 0,
      status: 'OPEN',
      createdBy: currentEmp ? currentEmp.name : 'Sales Executive',
      createdAt: new Date().toISOString()
    };

    get()._updateAndSave((state) => ({
      salesOrders: [newSO, ...state.salesOrders]
    }));

    return newSO;
  },

  dispatchSales: (dispatchData) => {
    const { soId, pumpSerialNumber, customerName, invoiceReference, remarks } = dispatchData;
    const pump = get().finishedGoods.find(f => f.serialNumber === pumpSerialNumber);
    if (!pump) throw new Error('Pump not found.');

    if (pump.qualityStatus !== 'OKST') {
      throw new Error(`Only tested & passed (OKST) pumps can be dispatched. Current status: ${pump.qualityStatus}`);
    }

    if (pump.lifecycleStatus === 'DISPATCHED' || pump.lifecycleStatus === 'SOLD') {
      throw new Error(`Pump ${pumpSerialNumber} is already dispatched.`);
    }

    const currentEmp = get().currentEmployee;
    const timestamp = new Date().toISOString();
    const dcNumber = `DISP-DC-${new Date().getFullYear()}-${String(get().salesDispatches.length + 1).padStart(3, '0')}`;

    const newDispatch = {
      id: `DSP-${Date.now()}`,
      dcNumber,
      soId: soId || null,
      pumpSerialNumber,
      productModel: pump.productModel,
      customerName: customerName || pump.customerName || 'Customer Client',
      invoiceReference: invoiceReference || 'INV-SALES-01',
      dispatchedBy: currentEmp ? currentEmp.name : 'Dispatch Operator',
      timestamp,
      remarks: remarks || ''
    };

    const newTx = {
      id: `TX-${Date.now()}`,
      transactionId: `TX-SLS-${Date.now()}`,
      materialId: pumpSerialNumber,
      batchId: 'SALES-DELIVERY',
      quantity: 1,
      uom: 'UNIT',
      sourceLocation: pump.warehouseRack || 'FINISHED_GOODS',
      destinationLocation: `Customer: ${newDispatch.customerName}`,
      type: 'SALES_DISPATCH',
      qualityState: 'OKST',
      lifecycleState: 'DISPATCHED',
      employee: currentEmp ? currentEmp.name : 'Dispatch Operator',
      timestamp,
      linkedDocument: dcNumber,
      remarks: `Dispatched to customer ${newDispatch.customerName} under invoice ${newDispatch.invoiceReference}`
    };

    get()._updateAndSave((state) => ({
      salesDispatches: [newDispatch, ...state.salesDispatches],
      finishedGoods: state.finishedGoods.map(f => f.serialNumber === pumpSerialNumber ? {
        ...f,
        custodyLocation: 'CUSTOMER',
        lifecycleStatus: 'DISPATCHED',
        dispatchedAt: timestamp,
        customerName: newDispatch.customerName
      } : f),
      salesOrders: soId ? state.salesOrders.map(s => s.id === soId ? {
        ...s,
        dispatchedQuantity: (s.dispatchedQuantity || 0) + 1,
        status: (s.dispatchedQuantity || 0) + 1 >= s.orderedQuantity ? 'FULFILLED' : 'PARTIAL'
      } : s) : state.salesOrders,
      transactions: [newTx, ...state.transactions]
    }));

    return newDispatch;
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

