// Standardized Enterprise Roles and Permissions for Sieme ERP (Prompt 9 Specification)
// Every department has two roles: Staff (creates & submits) and Manager (approves, edits, cancels, deletes unused drafts).
// Super Administrator and CEO govern cross-departmental operations and policy approvals.

export const ROLES = {
  // Leadership & Administration
  SUPER_ADMIN: {
    id: 'SUPER_ADMIN',
    name: 'Super Administrator',
    department: 'Administration',
    description: 'Master access across all portals, governance, approvals, user provisioning and audit logs.',
    isAdmin: true,
    isSuperAdmin: true,
    isManager: true,
    canManageUsers: true
  },
  CEO: {
    id: 'CEO',
    name: 'Chief Executive Officer',
    department: 'Leadership',
    description: 'Executive oversight, approvals above limit, read-only view of all operational registers and rupee values.',
    isAdmin: true,
    isCEO: true,
    isManager: true,
    canViewRupees: true
  },
  ADMIN: {
    id: 'ADMIN',
    name: 'Administrator',
    department: 'Administration',
    description: 'Executive administration, multi-department operational overview and analytics dashboard.',
    isAdmin: true,
    isManager: true
  },

  // 1. Engineering
  ENGINEERING_STAFF: {
    id: 'ENGINEERING_STAFF',
    name: 'Engineering Staff',
    department: 'Engineering',
    description: 'Creates and drafts Item Master specifications and Bill of Materials (BOM). Submits for Manager approval.',
    canCreateItems: true,
    canApproveItems: false,
    isStaff: true,
    isManager: false
  },
  ENGINEERING_CREATOR: {
    id: 'ENGINEERING_STAFF',
    name: 'Engineering Staff',
    department: 'Engineering',
    description: 'Creates and drafts Item Master specifications and Bill of Materials (BOM). Submits for Manager approval.',
    canCreateItems: true,
    canApproveItems: false,
    isStaff: true,
    isManager: false,
    deprecated: true
  },
  ENGINEERING_MANAGER: {
    id: 'ENGINEERING_MANAGER',
    name: 'Engineering Manager',
    department: 'Engineering',
    description: 'Full CRUD control over technical specifications. Approves Item Masters, BOM versions, and sets default BOM.',
    canCreateItems: true,
    canApproveItems: true,
    canEditItems: true,
    canDeleteItems: true,
    isStaff: false,
    isManager: true
  },

  // 2. Purchase
  PURCHASE_STAFF: {
    id: 'PURCHASE_STAFF',
    name: 'Purchase Staff',
    department: 'Purchase',
    description: 'Creates and drafts Purchase Requisitions (PR) and POs. Submits for Manager approval.',
    canCreateVendors: true,
    canCreatePO: true,
    canApprovePO: false,
    isStaff: true,
    isManager: false
  },
  PURCHASE_CREATOR: {
    id: 'PURCHASE_STAFF',
    name: 'Purchase Staff',
    department: 'Purchase',
    description: 'Creates and drafts Purchase Requisitions (PR) and POs. Submits for Manager approval.',
    canCreateVendors: true,
    canCreatePO: true,
    canApprovePO: false,
    isStaff: true,
    isManager: false,
    deprecated: true
  },
  PURCHASE_MANAGER: {
    id: 'PURCHASE_MANAGER',
    name: 'Purchase Manager',
    department: 'Purchase',
    description: 'Reviews, approves, modifies and authorizes Purchase Requisitions, Vendor Master records and Purchase Orders.',
    canCreateVendors: true,
    canApproveVendors: true,
    canCreatePO: true,
    canApprovePO: true,
    canEditPO: true,
    canDeletePO: true,
    isStaff: false,
    isManager: true
  },

  // 3. Stores and Inventory
  STORES_STAFF: {
    id: 'STORES_STAFF',
    name: 'Stores Staff',
    department: 'Stores and Inventory',
    description: 'Scans receipts, putaway, issues and stock counts. Inwards PO receipts and creates GRN. Cannot approve adjustments.',
    canReceiveStores: true,
    isStaff: true,
    isManager: false
  },
  STORES_INWARD: {
    id: 'STORES_STAFF',
    name: 'Stores Staff',
    department: 'Stores and Inventory',
    description: 'Inwards PO receipts, creates GRN, prints serialized barcode labels, and places parts into Quarantine/Stores racks.',
    canReceiveStores: true,
    isStaff: true,
    isManager: false,
    deprecated: true
  },
  STORES_MANAGER: {
    id: 'STORES_MANAGER',
    name: 'Stores Manager',
    department: 'Stores and Inventory',
    description: 'Full CRUD on inventory, zone allocations, approves receipts with variance, stock adjustments, and emergency issues.',
    canReceiveStores: true,
    canManageRacks: true,
    isStaff: false,
    isManager: true
  },

  // 4. Quality and Suppliers
  QC_INSPECTOR: {
    id: 'QC_INSPECTOR',
    name: 'QC Inspector',
    department: 'Quality and Suppliers',
    description: 'Inspects received consignments, tests hardness and dimensions, records OKST or RJST disposition.',
    canInspectQC: true,
    isStaff: true,
    isManager: false
  },
  IQC_INSPECTOR: {
    id: 'QC_INSPECTOR',
    name: 'QC Inspector',
    department: 'Quality and Suppliers',
    description: 'Inward Quality Control (IQC) inspection.',
    canInspectQC: true,
    isStaff: true,
    isManager: false,
    deprecated: true
  },
  QC_MANAGER: {
    id: 'QC_MANAGER',
    name: 'QC Manager',
    department: 'Quality and Suppliers',
    description: 'Authorizes final quality dispositions, MRB non-conformance quarantine, vendor returns and scrap authorization.',
    canInspectQC: true,
    canAuthorizeScrap: true,
    isStaff: false,
    isManager: true
  },
  QUALITY_MANAGER: {
    id: 'QC_MANAGER',
    name: 'QC Manager',
    department: 'Quality and Suppliers',
    description: 'Quality Manager alias.',
    canInspectQC: true,
    canAuthorizeScrap: true,
    isStaff: false,
    isManager: true,
    deprecated: true
  },

  // 5. Production
  PRODUCTION_STAFF: {
    id: 'PRODUCTION_STAFF',
    name: 'Production Staff',
    department: 'Production',
    description: 'Creates production schedules, manufacturing orders (MO), and material requisitions.',
    canPlanProduction: true,
    isStaff: true,
    isManager: false
  },
  PRODUCTION_PLANNER: {
    id: 'PRODUCTION_PLANNER',
    name: 'Production Planner',
    department: 'Production',
    description: 'Executes SIEME BEE MRP runs inside Production, maintains demand forecasts, firms authorized proposals and reviews shortages/exceptions.',
    canPlanProduction: true,
    canRunMRP: true,
    isStaff: true,
    isManager: false
  },
  PRODUCTION_OPERATOR: {
    id: 'PRODUCTION_STAFF',
    name: 'Production Staff',
    department: 'Production',
    description: 'Production Operator alias.',
    canOperateProduction: true,
    isStaff: true,
    isManager: false,
    deprecated: true
  },
  PRODUCTION_MANAGER: {
    id: 'PRODUCTION_MANAGER',
    name: 'Production Manager',
    department: 'Production',
    description: 'Approves Manufacturing Orders, authorizes material issues from Stores to WIP, releases batches.',
    canSuperviseProduction: true,
    canIssueProduction: true,
    canApproveMO: true,
    isStaff: false,
    isManager: true
  },

  // 6. Job Work
  JOB_WORK_STAFF: {
    id: 'JOB_WORK_STAFF',
    name: 'Job Work Staff',
    department: 'Job Work',
    description: 'Drafts subcontracting orders, prepares material issue slips and logs inward return receipts.',
    canDraftJobWork: true,
    isStaff: true,
    isManager: false
  },
  JOB_WORK_MANAGER: {
    id: 'JOB_WORK_MANAGER',
    name: 'Job Work Manager',
    department: 'Job Work',
    description: 'Full CRUD on subcontractor work orders, authorizes dispatch DCs, reconciles material balances and genealogy.',
    canManageJobWork: true,
    isStaff: false,
    isManager: true
  },

  // 7. Assembly and Test
  ASSEMBLY_STAFF: {
    id: 'ASSEMBLY_STAFF',
    name: 'Assembler / Tester',
    department: 'Assembly and Test',
    description: 'Assembles pump units, links sub-assembly component identities, records hydraulic and electrical test parameters.',
    canPerformAssembly: true,
    isStaff: true,
    isManager: false
  },
  ASSEMBLY_OPERATOR: {
    id: 'ASSEMBLY_STAFF',
    name: 'Assembler / Tester',
    department: 'Assembly and Test',
    description: 'Assembly Operator alias.',
    canPerformAssembly: true,
    isStaff: true,
    isManager: false,
    deprecated: true
  },
  ASSEMBLY_MANAGER: {
    id: 'ASSEMBLY_MANAGER',
    name: 'Assembly Manager',
    department: 'Assembly and Test',
    description: 'Supervises pump unit assembly lines, certifies test completions, approves serial number birth certificates.',
    canPerformAssembly: true,
    canCertifyTests: true,
    isStaff: false,
    isManager: true
  },

  // 8. Sales
  SALES_STAFF: {
    id: 'SALES_STAFF',
    name: 'Sales Staff',
    department: 'Sales',
    description: 'Creates customers as Draft and books sales orders. Cannot allocate stock or authorize dispatches.',
    canCreateSO: true,
    isStaff: true,
    isManager: false
  },
  SALES_MANAGER: {
    id: 'SALES_MANAGER',
    name: 'Sales Manager',
    department: 'Sales',
    description: 'Approves customer registrations and sales orders. Sets credit limits, approves price/discount exceptions, short closes with reason.',
    canCreateSO: true,
    canApproveSO: true,
    isStaff: false,
    isManager: true
  },

  // 9. Dispatch
  DISPATCH_STAFF: {
    id: 'DISPATCH_STAFF',
    name: 'Dispatch Staff',
    department: 'Dispatch',
    description: 'Scans and packs verified PASS and Ready pump serials into packages. Cannot approve dispatch gate pass.',
    canPackDispatch: true,
    isStaff: true,
    isManager: false
  },
  FINISHED_GOODS_DISPATCH: {
    id: 'DISPATCH_STAFF',
    name: 'Dispatch Staff',
    department: 'Dispatch',
    description: 'Finished Goods Dispatch alias.',
    canPackDispatch: true,
    isStaff: true,
    isManager: false,
    deprecated: true
  },
  DISPATCH_MANAGER: {
    id: 'DISPATCH_MANAGER',
    name: 'Dispatch Manager',
    department: 'Dispatch',
    description: 'Approves delivery challan gate passes, issues outward dispatches, transfers custody, releases reservations on cancellation.',
    canApproveDispatch: true,
    isStaff: false,
    isManager: true
  },

  // 10. Accounts
  ACCOUNTS_STAFF: {
    id: 'ACCOUNTS_STAFF',
    name: 'Accounts Staff',
    department: 'Accounts',
    description: 'Performs 3-way invoice matching against GRN and dispatches, records payments and prepares journal vouchers.',
    canDraftInvoices: true,
    isStaff: true,
    isManager: false
  },
  ACCOUNTS_MANAGER: {
    id: 'ACCOUNTS_MANAGER',
    name: 'Accounts Manager',
    department: 'Accounts',
    description: 'Authorizes vendor disbursements, approves customer credit adjustments, audits financial valuation and exposure.',
    canApprovePayments: true,
    isStaff: false,
    isManager: true
  },

  // Executive Viewer
  MANAGEMENT_VIEWER: {
    id: 'MANAGEMENT_VIEWER',
    name: 'Management Viewer',
    department: 'Leadership',
    description: 'Executive read-only visibility into operational dashboards, end-to-end pump traceability, and audit trail logs.',
    isReadOnly: true,
    isManager: false
  }
};

// Workspaces / Departments matching Finsera navigation
export const WORKSPACES = [
  { id: 'overview', name: 'Overview', icon: 'LayoutGrid', path: '/overview' },
  { id: 'engineering', name: 'Engineering', icon: 'Cpu', path: '/engineering' },
  { id: 'procurement', name: 'Purchase', icon: 'ShoppingCart', path: '/procurement' },
  { id: 'quality', name: 'IQC', icon: 'ShieldCheck', path: '/quality' },
  { id: 'inventory', name: 'Stores', icon: 'PackageCheck', path: '/inventory' },
  { id: 'production', name: 'Production', icon: 'Factory', path: '/production' },
  { id: 'job-work', name: 'Job Work', icon: 'Truck', path: '/job-work' },
  { id: 'traceability', name: 'Assembly', icon: 'Boxes', path: '/traceability' },
  { id: 'sales', name: 'Sales & Dispatch', icon: 'Send', path: '/sales' },
  { id: 'financial', name: 'Financial Exposure', icon: 'IndianRupee', path: '/financial' },
  { id: 'alerts', name: 'Open Alerts', icon: 'Bell', path: '/alerts' },
  { id: 'accountability', name: 'Accountability', icon: 'Layers', path: '/accountability' }
];

// Three Independent Status Dimensions
export const QUALITY_STATUS = {
  QC_PENDING: { id: 'QC_PENDING', label: 'Awaiting IQC', color: 'bg-yellow-50 text-yellow-800 border-yellow-200' },
  OKST: { id: 'OKST', label: 'OKST (Approved)', color: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  RJST: { id: 'RJST', label: 'RJST (Rejected)', color: 'bg-rose-50 text-rose-800 border-rose-200' },
  UNDER_REWORK: { id: 'UNDER_REWORK', label: 'Under Rework', color: 'bg-amber-50 text-amber-800 border-amber-200' },
  RELEASED_AFTER_REWORK: { id: 'RELEASED_AFTER_REWORK', label: 'Released Rework', color: 'bg-teal-50 text-teal-800 border-teal-200' }
};

export const CUSTODY_LOCATION = {
  RECEIVING: { id: 'RECEIVING', label: 'Receiving Dock', type: 'inward' },
  QC_HOLD: { id: 'QC_HOLD', label: 'IQC Hold Bay', type: 'inspection' },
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
