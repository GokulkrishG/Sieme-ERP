// 10 Sections matching exact user sequence & Sieme ERP specification
export const SECTIONS = [
  { id: 'overview', name: 'Overview', path: '/overview', defaultTab: 'overview', icon: 'LayoutGrid' },
  { id: 'engineering', name: 'Engineering', path: '/engineering', defaultTab: 'items', icon: 'Cpu' },
  { id: 'procurement', name: 'Purchase', path: '/procurement', defaultTab: 'partners', icon: 'ShoppingCart' },
  { id: 'quality', name: 'IQC', path: '/quality', defaultTab: 'inspections', icon: 'ShieldCheck' },
  { id: 'inventory', name: 'Stores', path: '/inventory', defaultTab: 'putaway', icon: 'PackageCheck' },
  { id: 'traceability', name: 'Assembly', path: '/traceability', defaultTab: 'overview', icon: 'Boxes' },
  { id: 'production', name: 'Production', path: '/production', defaultTab: 'overview', icon: 'Factory' },
  { id: 'job-work', name: 'Job Work', path: '/job-work', defaultTab: 'jw_mo', icon: 'Truck' },
  { id: 'sales', name: 'Sales', path: '/sales', defaultTab: 'orders', icon: 'Send' },
  { id: 'financial', name: 'Financial Exposure', path: '/financial', defaultTab: 'ppv', icon: 'IndianRupee' },
  { id: 'alerts', name: 'Open Alerts', path: '/alerts', defaultTab: 'shortages', icon: 'Bell' },
  { id: 'accountability', name: 'Accountability', path: '/accountability', defaultTab: 'approvals', icon: 'Layers' }
];

export const SECTION_TABS = {
  // 1. Engineering > Items, BOM
  engineering: [
    { id: 'items', label: 'Items' },
    { id: 'bom', label: 'BOM' }
  ],

  // 2. Purchase > Partners, Purchase requisitions, Purchase orders
  procurement: [
    { id: 'partners', label: 'Partners' },
    { id: 'requisitions', label: 'Purchase requisitions' },
    { id: 'orders', label: 'Purchase orders' }
  ],

  // 3. IQC > IQC inspections, OKST (accepted), RJST (rejected), Reports
  quality: [
    { id: 'inspections', label: 'IQC inspections' },
    { id: 'okst', label: 'OKST (accepted)' },
    { id: 'rjst', label: 'RJST (rejected)' },
    { id: 'reports', label: 'IQC reports' }
  ],

  // 4. Stores > Putaway, Stock ledger, Stock adjustments
  inventory: [
    { id: 'putaway', label: 'Putaway' },
    { id: 'ledger', label: 'Stock ledger' },
    { id: 'adjustments', label: 'Stock adjustments' }
  ],

  // 5. Assembly > Overview, Pump assembly, Pump tests, Fastener counts, Assembly reports
  traceability: [
    { id: 'overview', label: 'Overview' },
    { id: 'assembly', label: 'Pump assembly' },
    { id: 'tests', label: 'Pump tests' },
    { id: 'fasteners', label: 'Fastener counts' },
    { id: 'reports', label: 'Assembly reports' }
  ],

  // 6. Production > Overview, Approval queue, Production orders (MO), Material requisition slips (MRS), Production reports + MRP & Planning Section
  production: [
    { id: 'overview', label: 'Overview' },
    { id: 'approvals', label: 'Approval queue' },
    { id: 'orders', label: 'Production orders (MO)' },
    { id: 'slips', label: 'Material requisition slips (MRS)' },
    { id: 'reports', label: 'Production reports' },
    { id: 'mrp_dashboard', label: 'MRP Overview' },
    { id: 'mrp_run', label: 'MRP Run & Config' },
    { id: 'mrp_pump', label: 'Pump & Demand View' },
    { id: 'mrp_md04', label: 'Stock & Requirements' },
    { id: 'mrp_proposals', label: 'Proposals & Pegging' },
    { id: 'mrp_messages', label: 'Action Messages' },
    { id: 'mrp_exceptions', label: 'Exception Register' },
    { id: 'mrp_batches', label: 'Batch Availability' },
    { id: 'mrp_comparison', label: 'Run Comparison' },
    { id: 'mrp_reports', label: 'MRP Reports (14)' },
    { id: 'mrp_checks', label: 'Acceptance Tests (25)' },
    { id: 'mrp_settings', label: 'Calendar & Permissions' }
  ],

  // 7. Job Work > JW manufacturing orders, JW material slips, Job work POs, Job work DCs, JW returns, Reports
  'job-work': [
    { id: 'jw_mo', label: 'JW manufacturing orders' },
    { id: 'jw_slips', label: 'JW material slips' },
    { id: 'pos', label: 'Job work POs' },
    { id: 'dcs', label: 'Job work DCs' },
    { id: 'returns', label: 'JW returns' },
    { id: 'reports', label: 'Job Work reports' }
  ],

  // 8. Sales > Customers, Sales orders, Dispatches
  sales: [
    { id: 'customers', label: 'Customers' },
    { id: 'orders', label: 'Sales orders' },
    { id: 'dispatches', label: 'Dispatches' },
    { id: 'invoices', label: 'Invoices' },
    { id: 'warranty', label: 'Warranty and claims' }
  ],

  financial: [
    { id: 'ppv', label: 'Purchase Price Variance (PPV)' },
    { id: 'commitments', label: 'Open PO Commitments' },
    { id: 'valuation', label: 'Zonal Inventory Valuation' }
  ],
  alerts: [
    { id: 'shortages', label: 'Critical Shortages' },
    { id: 'overdue_pos', label: 'Overdue Purchase Orders' },
    { id: 'blocked_stock', label: 'Quarantine & Rejected Red Bin' }
  ],
  accountability: [
    { id: 'approvals', label: 'Maker-Checker Approval Queue' },
    { id: 'audit', label: 'Immutable Audit Log' },
    { id: 'roles', label: 'Roles & Responsibilities' }
  ]
};
