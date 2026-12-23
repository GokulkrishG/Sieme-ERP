import { INITIAL_COMPONENT_IDENTITIES } from './initialComponentIdentities.js';
import { INITIAL_MANUFACTURING_ORDERS, INITIAL_MATERIAL_REQUISITIONS } from './productionSeed.js';
import { 
  INITIAL_JOB_WORK_MO, 
  INITIAL_JW_MATERIAL_SLIPS, 
  INITIAL_JW_POS, 
  INITIAL_JW_DISPATCHES, 
  INITIAL_JW_RETURNS, 
  INITIAL_GENEALOGIES 
} from './jobWorkProductionSeed.js';
import {
  INITIAL_JWT_ORDERS,
  INITIAL_JWT_INPUT_LINES,
  INITIAL_JWT_OUTPUT_LINES,
  INITIAL_GENEALOGY_LINKS
} from './initialTransformationSeed.js';
import {
  INITIAL_MRP_CONFIG,
  INITIAL_SALES_FORECASTS,
  INITIAL_MRP_DEMAND_ORDERS,
  INITIAL_MRP_MANUAL_PLANNED
} from './mrpSeed.js';
import { INITIAL_OA_FORECASTS } from './initialSalesSeed.js';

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
  manufacturingOrders: INITIAL_MANUFACTURING_ORDERS || [], // Manufacturing orders (MO)
  deletedManufacturingOrders: [], // Preserved audit tracking for deleted MOs
  materialIssueOrders: [], // Material Issue Orders (MIO)
  materialRequisitions: INITIAL_MATERIAL_REQUISITIONS || [], // Material Requisition Slips (MRS)
  componentLoadings: [], // Scanned component loading sessions

  // Department 5B: SIEME BEE MRP & Planning
  mrpConfig: INITIAL_MRP_CONFIG,
  salesForecasts: INITIAL_SALES_FORECASTS || [],
  oaForecasts: INITIAL_OA_FORECASTS || [], // Calendar-date phased forecast projections (Confirmed OA + Standalone Forecast)
  mrpDemandOrders: INITIAL_MRP_DEMAND_ORDERS || [],
  mrpRuns: [], // MRP_RUN_HEADER
  mrpRunDetails: [], // MRP_RUN_DETAILS
  mrpDemands: [], // MRP_DEMAND
  mrpSupplies: [], // MRP_SUPPLY
  mrpNetRequirements: [], // MRP_NET_REQUIREMENTS
  mrpDateSchedule: [], // Exact date-wise OKST, Pending PO, Shortage/Excess & Suggestions
  mrpItemSummaries: [], // 3-Month Item Summary rows (Required, Pending PO, Shortage/Excess)
  mrpProposals: [], // MRP_PLANNED_ORDERS
  mrpManualPlanned: INITIAL_MRP_MANUAL_PLANNED || [],
  mrpPegging: [], // MRP_PEGGING
  mrpExceptions: [], // MRP_EXCEPTIONS (EX-001..EX-014)
  mrpActionMessages: [], // Create, Split, Reschedule In/Out, Cancel, Excess, Expedite, Frozen
  mrpBatchAllocations: [], // MRP_BATCH_ALLOCATION
  mrpJobWorkSupplies: [], // MRP_JOBWORK_SUPPLY
  mrpApprovals: [], // MRP_APPROVALS
  mrpRunHistory: [], // MRP_RUN_HISTORY snapshots
  mrpLastFingerprints: {}, // For Net-Change / Regenerative diffing
  mrpRunLock: false, // Concurrency protection (TC-025)

  // Department 6: Job Work
  jwManufacturingOrders: INITIAL_JOB_WORK_MO || [], // Job-work manufacturing orders (JW MO)
  jwMaterialSlips: INITIAL_JW_MATERIAL_SLIPS || [], // Job-work material issue slips (JW Slips)
  jobWorkPOs: INITIAL_JW_POS || [], // Job-work purchase orders
  jobWorkDispatches: INITIAL_JW_DISPATCHES || [], // Outward DCs for job work
  jobWorkReturns: INITIAL_JW_RETURNS || [], // Inward returns & reconciliation
  genealogies: INITIAL_GENEALOGIES || [], // Input-to-output component genealogy trees
  jwt_orders: INITIAL_JWT_ORDERS || [], // Multi-input transformation batch orders (Prompt 15)
  jwt_input_lines: INITIAL_JWT_INPUT_LINES || [], // Multi-input lines per transformation
  jwt_output_lines: INITIAL_JWT_OUTPUT_LINES || [], // Multi-input return outputs
  genealogy_links: INITIAL_GENEALOGY_LINKS || [], // N-input genealogy connections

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
  batchBuckets: [], // Prompt 25: 9-bucket batch balances
  bucketLedger: [], // Prompt 25: Double-entry bucket transfer ledger
  serialGenealogies: [], // Prompt 25: Forward/backward serial genealogy
  leakTestRecords: [], // Prompt 25: Stage 2 hydraulic leak test records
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

