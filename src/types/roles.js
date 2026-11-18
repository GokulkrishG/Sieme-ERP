// Roles and Workspaces for Flowtech ERP
export const ROLES = {
  SUPER_ADMIN: {
    id: 'SUPER_ADMIN',
    name: 'Super Administrator',
    department: 'Administration',
    description: 'Master access across all portals, governance, approvals, and full system configuration',
    canCreateItems: true,
    canApproveItems: true,
    canCreateVendors: true,
    canApproveVendors: true,
    canCreatePO: true,
    canApprovePO: true,
    canReceiveStores: true,
    canInspectQC: true,
    canIssueProduction: true,
    canManageJobWork: true,
    canPerformAssembly: true,
    canDispatchSales: true,
    isAdmin: true,
    isSuperAdmin: true,
    isManager: true
  },
  ADMIN: {
    id: 'ADMIN',
    name: 'Admin',
    department: 'Administration',
    description: 'Executive administration, multi-department operational overview and analytics dashboard',
    isAdmin: true,
    isSuperAdmin: false,
    isManager: true,
    canViewAnalytics: true
  },
  ENGINEERING_CREATOR: {
    id: 'ENGINEERING_CREATOR',
    name: 'Engineering Creator',
    department: 'Engineering',
    description: 'Creates and drafts Item Master specifications and Bill of Materials (BOM). All created data must be approved by Engineering Manager.',
    canCreateItems: true,
    canApproveItems: false,
    isCreator: true,
    isManager: false
  },
  ENGINEERING_MANAGER: {
    id: 'ENGINEERING_MANAGER',
    name: 'Engineering Manager',
    department: 'Engineering',
    description: 'Full CRUD control over technical specifications. Reviews, edits, approves, or rejects Item Masters and BOMs drafted by Engineering Creators.',
    canCreateItems: true,
    canApproveItems: true,
    canEditItems: true,
    canDeleteItems: true,
    isCreator: false,
    isManager: true
  },
  PURCHASE_CREATOR: {
    id: 'PURCHASE_CREATOR',
    name: 'Purchase Creator',
    department: 'Purchase',
    description: 'Creates and drafts Purchase Requisitions (PR) and POs. All created data must be approved by Purchase Manager.',
    canCreateVendors: true,
    canApproveVendors: false,
    canCreatePO: true,
    canApprovePO: false,
    isCreator: true,
    isManager: false
  },
  PURCHASE_MANAGER: {
    id: 'PURCHASE_MANAGER',
    name: 'Purchase Manager',
    department: 'Purchase',
    description: 'Full CRUD on procurement. Reviews, approves, modifies, and authorizes Purchase Requisitions, Vendor Master records, and Purchase Orders.',
    canCreateVendors: true,
    canApproveVendors: true,
    canCreatePO: true,
    canApprovePO: true,
    canEditPO: true,
    canDeletePO: true,
    isCreator: false,
    isManager: true
  },
  STORES_INWARD: {
    id: 'STORES_INWARD',
    name: 'Stores / Inward Employee',
    department: 'Stores',
    description: 'Inwards PO receipts, creates GRN, prints serialized barcode labels, and places parts into Quarantine/Stores racks.',
    canReceiveStores: true,
    isCreator: true,
    isManager: false
  },
  STORES_MANAGER: {
    id: 'STORES_MANAGER',
    name: 'Stores Manager',
    department: 'Stores',
    description: 'Full CRUD on warehouse inventory, zone allocations (OKST, Quarantine, Red Bin), rack definitions, and inward approvals.',
    canReceiveStores: true,
    canManageRacks: true,
    isManager: true
  },
  QC_INSPECTOR: {
    id: 'QC_INSPECTOR',
    name: 'QC Inspector',
    department: 'Quality',
    description: 'Inspects received and WIP parts, records precision measurements, designates OKST (Accepted) or RJST (Rejected).',
    canInspectQC: true,
    isCreator: true,
    isManager: false
  },
  QUALITY_MANAGER: {
    id: 'QUALITY_MANAGER',
    name: 'Quality Manager',
    department: 'Quality',
    description: 'Full CRUD on inspection standards, authorizes scrap dispositions, vendor return MRBs, and final quality releases.',
    canInspectQC: true,
    canAuthorizeScrap: true,
    isManager: true
  },
  PRODUCTION_PLANNER: {
    id: 'PRODUCTION_PLANNER',
    name: 'Production Planner',
    department: 'Production',
    description: 'Creates production schedules, manufacturing orders (MO), and routing sheets. Created plans require Production Manager approval.',
    canPlanProduction: true,
    isCreator: true,
    isManager: false
  },
  PRODUCTION_MANAGER: {
    id: 'PRODUCTION_MANAGER',
    name: 'Production Manager',
    department: 'Production',
    description: 'Full CRUD on Manufacturing Orders (MO), schedules production batches, approves Material Requisition Slips (MRS), and authorizes material issues from Stores to WIP.',
    canSuperviseProduction: true,
    canIssueProduction: true,
    canApproveMO: true,
    isManager: true
  },
  PRODUCTION_OPERATOR: {
    id: 'PRODUCTION_OPERATOR',
    name: 'Production Operator',
    department: 'Production',
    description: 'Scans component barcodes at assembly stations, logs workstation milestones, requests MRS issues, and executes component loading.',
    canOperateProduction: true,
    isCreator: true,
    isManager: false
  },
  JOB_WORK_MANAGER: {
    id: 'JOB_WORK_MANAGER',
    name: 'Job Work Manager',
    department: 'Job Work',
    description: 'Full CRUD on subcontractor work orders, issues dispatch DCs, tracks external custody, and reconciles returned parts.',
    canManageJobWork: true,
    isManager: true
  },
  ASSEMBLY_OPERATOR: {
    id: 'ASSEMBLY_OPERATOR',
    name: 'Assembly Operator',
    department: 'Assembly',
    description: 'Assembles pump units, links sub-component serial identities, and records hydrostatic & electrical test parameters.',
    canPerformAssembly: true,
    isCreator: true,
    isManager: false
  },
  FINISHED_GOODS_DISPATCH: {
    id: 'FINISHED_GOODS_DISPATCH',
    name: 'Finished Goods / Dispatch Operator',
    department: 'Finished Goods',
    description: 'Receives inspected pumps into FG warehouse, picks against sales orders, and issues outward Dispatch Delivery Challans.',
    canDispatchSales: true,
    isCreator: true,
    isManager: false
  },
  MANAGEMENT_VIEWER: {
    id: 'MANAGEMENT_VIEWER',
    name: 'Management Viewer',
    department: 'Executive',
    description: 'Executive read-only visibility into operational dashboards, end-to-end pump traceability, and audit trail logs.',
    isReadOnly: true,
    isManager: false
  }
};

// Workspaces / Departments matching Finsera pill navigation
export const WORKSPACES = [
  { id: 'home', name: 'Home', icon: 'LayoutGrid', path: '/' },
  { id: 'admin', name: 'Admin Portal', icon: 'Shield', path: '/admin' },
  { id: 'engineering', name: 'Engineering', icon: 'Cpu', path: '/engineering' },
  { id: 'purchase', name: 'Purchase', icon: 'ShoppingCart', path: '/purchase' },
  { id: 'stores', name: 'Stores', icon: 'PackageCheck', path: '/stores' },
  { id: 'quality', name: 'Quality', icon: 'ShieldCheck', path: '/quality' },
  { id: 'production', name: 'Production', icon: 'Factory', path: '/production' },
  { id: 'jobwork', name: 'Job Work', icon: 'Truck', path: '/job-work' },
  { id: 'assembly', name: 'Assembly', icon: 'Boxes', path: '/assembly' },
  { id: 'sales', name: 'Sales & FG', icon: 'Send', path: '/sales' },
  { id: 'traceability', name: 'Traceability', icon: 'GitMerge', path: '/traceability' },
  { id: 'ledger', name: 'Ledger', icon: 'Layers', path: '/ledger' }
];

// Three Independent Status Dimensions
export const QUALITY_STATUS = {
  QC_PENDING: { id: 'QC_PENDING', label: 'QC Pending', color: 'bg-yellow-50 text-yellow-800 border-yellow-200' },
  OKST: { id: 'OKST', label: 'OKST (Approved)', color: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  RJST: { id: 'RJST', label: 'RJST (Rejected)', color: 'bg-rose-50 text-rose-800 border-rose-200' },
  UNDER_REWORK: { id: 'UNDER_REWORK', label: 'Under Rework', color: 'bg-amber-50 text-amber-800 border-amber-200' },
  RELEASED_AFTER_REWORK: { id: 'RELEASED_AFTER_REWORK', label: 'Released Rework', color: 'bg-teal-50 text-teal-800 border-teal-200' }
};

export const CUSTODY_LOCATION = {
  RECEIVING: { id: 'RECEIVING', label: 'Receiving Dock', type: 'inward' },
  QC_HOLD: { id: 'QC_HOLD', label: 'QC Hold Bay', type: 'inspection' },
  STORES_RACK: { id: 'STORES_RACK', label: 'Stores Rack', type: 'inventory' },
  PRODUCTION: { id: 'PRODUCTION', label: 'Shop Floor WIP', type: 'wip' },
  JOB_WORKER: { id: 'JOB_WORKER', label: 'Subcontractor Custody', type: 'external' },
  QUARANTINE: { id: 'QUARANTINE', label: 'Quarantine Bay', type: 'rejection' },
  FINISHED_GOODS: { id: 'FINISHED_GOODS', label: 'Finished Goods Warehouse', type: 'warehouse' },
  CUSTOMER: { id: 'CUSTOMER', label: 'Customer Dispatched', type: 'dispatched' },
  SCRAP: { id: 'SCRAP', label: 'Scrap Yard', type: 'disposal' }
};

export const LIFECYCLE_STATUS = {
  RECEIVED: { id: 'RECEIVED', label: 'Received', color: 'bg-blue-50 text-blue-700' },
  STORED: { id: 'STORED', label: 'Stored in Rack', color: 'bg-slate-100 text-slate-700' },
  RESERVED: { id: 'RESERVED', label: 'Reserved for MO', color: 'bg-purple-50 text-purple-700' },
  ISSUED: { id: 'ISSUED', label: 'Issued to Floor', color: 'bg-indigo-50 text-indigo-700' },
  WIP: { id: 'WIP', label: 'In Machining / WIP', color: 'bg-cyan-50 text-cyan-800' },
  JOB_WORK: { id: 'JOB_WORK', label: 'Out for Job Work', color: 'bg-orange-50 text-orange-800' },
  RETURNED: { id: 'RETURNED', label: 'Returned from Job Work', color: 'bg-sky-50 text-sky-800' },
  TRANSFORMED: { id: 'TRANSFORMED', label: 'Transformed Sub-Assembly', color: 'bg-violet-50 text-violet-800' },
  CONSUMED: { id: 'CONSUMED', label: 'Consumed in Assembly', color: 'bg-zinc-100 text-zinc-600' },
  FINISHED: { id: 'FINISHED', label: 'Finished Pump Ready', color: 'bg-emerald-50 text-emerald-800' },
  DISPATCHED: { id: 'DISPATCHED', label: 'Dispatched to Customer', color: 'bg-green-100 text-green-900' },
  SOLD: { id: 'SOLD', label: 'Delivered / Sold', color: 'bg-emerald-100 text-emerald-900' },
  SCRAPPED: { id: 'SCRAPPED', label: 'Scrapped / Disposed', color: 'bg-rose-100 text-rose-900' }
};
