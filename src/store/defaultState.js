import { INITIAL_COMPONENT_IDENTITIES } from './initialComponentIdentities.js';

// ZERO MOCK DATA - Strictly pristine empty state
// All collections begin completely empty as requested in Part 1.
export const initialErpState = {
  // Authentication & Portals
  currentEmployee: null, // No active user until login or registration
  activeRole: null,
  simulationMode: false,
  employees: [], // Must be created manually by Admin

  // Department 1: Engineering
  items: [], // Item Master records
  boms: [], // Bill of Materials
  deletedItems: [], // Deleted item master tracking & audit
  deletedBoms: [], // Deleted BOM tracking & audit
  ecns: [], // Engineering Change Notices (ECN)
  ecnImpacts: [], // ECN Impact Review line items
  ecnAcknowledgements: [], // ECN Departmental Sign-offs

  // Department 2: Purchase (Vendor Master belongs exclusively to Purchase)
  vendors: [], // Vendor Master
  vendorItemMappings: [], // Approved Vendor <-> Item mappings
  supplierQuotations: [], // Price quotations
  purchaseRequisitions: [], // Material requisitions
  deletedPurchaseRequisitions: [], // Deleted purchase requisition tracking & audit
  purchaseOrders: [], // Purchase Orders (Raw Material & Job Work)
  deletedPurchaseOrders: [], // Deleted purchase orders tracking & audit

  // Department 3: Stores & Inward
  grns: [], // Goods Receipt Notes
  receiptBatches: [], // Inward Batches (e.g., BATCH-001)
  componentIdentities: INITIAL_COMPONENT_IDENTITIES || [], // Unique Component IDs (e.g. FT-SH-000001)
  racks: [], // Physical Rack -> Shelf -> Bin layout (configured manually)
  okstReleases: [], // Accepted OKST releases into stores
  rjstRecords: [], // Rejected RJST red-bin items
  stockAdjustments: [], // Physical cycle count adjustments (SA0001-SA0009)
  stockLedger: [], // Immutable stock ledger postings (SL0001-SL0013)

  // Department 4: Quality Control
  qcInspections: [], // Detailed inspection reports
  vendorReturns: [], // RJST material returns to supplier
  scrapRecords: [], // RJST scrap authorization & disposal

  // Department 5: Production
  productionPlans: [], // Production planning orders
  manufacturingOrders: [], // Approved MOs
  materialIssueOrders: [], // Material Issue Orders (MIO)
  materialRequisitions: [], // Material Requisition Forms (MRF)
  componentLoadings: [], // Scanned component loading sessions

  // Department 6: Job Work
  jwManufacturingOrders: [], // Job-work manufacturing orders (JW MO)
  jwMaterialSlips: [], // Job-work material issue slips (JW Slips)
  jobWorkPOs: [], // Job-work purchase orders
  jobWorkDispatches: [], // Outward DCs for job work
  jobWorkReturns: [], // Inward returns & reconciliation
  genealogies: [], // Input-to-output component genealogy trees

  // Department 7: Assembly & Finished Goods
  assemblies: [], // Sub-assemblies with preserved input genealogy
  finishedGoods: [], // Completed pump units with serial numbers
  pumpTests: [], // Final pump performance testing records
  fastenerCounts: [], // Weight-based fastener counting records

  // Department 8: Sales & Customer Dispatch
  customers: [], // Customer Master
  salesOrders: [], // Sales Orders
  salesDispatches: [], // Customer Delivery Challans

  // Central Immutable Ledger & Audit
  transactions: [], // Every inventory & custody movement
  notifications: [], // Departmental alerts & approvals
  auditLogs: [], // System audit trail

  // System Settings
  settings: {
    companyName: 'Sieme Korva ERP',
    tagline: 'Enterprise Resource Planning & Intelligent Operations',
    version: '2.0.0-PROD',
    allowSimulator: false,
    barcodePrefix: 'SK',
    defaultCurrency: 'INR (₹)'
  }
};

