// 10 Sections matching exact user sequence & Sieme ERP specification
export const SECTIONS = [
  { id: 'overview', name: 'Overview', path: '/overview', defaultTab: 'overview', icon: 'LayoutGrid' },
  { id: 'engineering', name: 'Engineering', path: '/engineering', defaultTab: 'items', icon: 'Cpu' },
  { id: 'procurement', name: 'Purchase', path: '/procurement', defaultTab: 'partners', icon: 'ShoppingCart' },
  { id: 'quality', name: 'IQC', path: '/quality', defaultTab: 'inspections', icon: 'ShieldCheck' },
  { id: 'inventory', name: 'Stores', path: '/inventory', defaultTab: 'putaway', icon: 'PackageCheck' },
  { id: 'traceability', name: 'Assembly', path: '/traceability', defaultTab: 'fasteners', icon: 'Boxes' },
  { id: 'production', name: 'Production', path: '/production', defaultTab: 'orders', icon: 'Factory' },
  { id: 'job-work', name: 'Job Work', path: '/job-work', defaultTab: 'jw_mo', icon: 'Truck' },
  { id: 'sales', name: 'Sales', path: '/sales', defaultTab: 'orders', icon: 'Send' },
  { id: 'financial', name: 'Financial Exposure', path: '/financial', defaultTab: 'ppv', icon: 'IndianRupee' },
  { id: 'alerts', name: 'Open Alerts', path: '/alerts', defaultTab: 'shortages', icon: 'Bell' },
  { id: 'accountability', name: 'Accountability', path: '/accountability', defaultTab: 'approvals', icon: 'Layers' },
  { id: 'settings', name: 'Settings', path: '/settings', defaultTab: 'overview', icon: 'Settings' }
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

  // 5. Assembly > Fastener counts, Pump assembly, Pump tests
  traceability: [
    { id: 'fasteners', label: 'Fastener counts' },
    { id: 'assembly', label: 'Pump assembly' },
    { id: 'tests', label: 'Pump tests' }
  ],

  // 6. Production > Production orders (MO), Material requisition slips (MRS)
  production: [
    { id: 'orders', label: 'Production orders (MO)' },
    { id: 'slips', label: 'Material requisition slips (MRS)' }
  ],

  // 7. Job Work > JW manufacturing orders, JW material slips, Job work POs, Job work DCs, JW returns, Genealogy
  'job-work': [
    { id: 'jw_mo', label: 'JW manufacturing orders' },
    { id: 'jw_slips', label: 'JW material slips' },
    { id: 'pos', label: 'Job work POs' },
    { id: 'dcs', label: 'Job work DCs' },
    { id: 'returns', label: 'JW returns' },
    { id: 'genealogy', label: 'Genealogy' }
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
  ],
  settings: [
    { id: 'overview', label: 'Executive Dashboard' },
    { id: 'users', label: 'Users & Roles' },
    { id: 'approvals-matrix', label: 'Who Can Approve What' },
    { id: 'audit', label: 'Audit Log' }
  ]
};
