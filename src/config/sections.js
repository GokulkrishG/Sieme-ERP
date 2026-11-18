// 10 Sections matching exact user sequence
export const SECTIONS = [
  { id: 'overview', name: 'Overview', path: '/overview', defaultTab: 'overview', icon: 'LayoutGrid' },
  { id: 'procurement', name: 'Procurement', path: '/procurement', defaultTab: 'dashboard', icon: 'ShoppingCart' },
  { id: 'inventory', name: 'Inventory', path: '/inventory', defaultTab: 'dashboard', icon: 'PackageCheck' },
  { id: 'production', name: 'Production', path: '/production', defaultTab: 'dashboard', icon: 'Factory' },
  { id: 'job-work', name: 'Job Work', path: '/job-work', defaultTab: 'dashboard', icon: 'Truck' },
  { id: 'traceability', name: 'Pump Traceability', path: '/traceability', defaultTab: 'dashboard', icon: 'Boxes' },
  { id: 'quality', name: 'Quality & Suppliers', path: '/quality', defaultTab: 'dashboard', icon: 'ShieldCheck' },
  { id: 'financial', name: 'Financial Exposure', path: '/financial', defaultTab: 'dashboard', icon: 'IndianRupee' },
  { id: 'alerts', name: 'Open Alerts', path: '/alerts', defaultTab: 'dashboard', icon: 'Bell' },
  { id: 'accountability', name: 'Accountability', path: '/accountability', defaultTab: 'dashboard', icon: 'Layers' },
  { id: 'settings', name: 'Settings', path: '/settings', defaultTab: 'general', icon: 'Settings' }
];

export const SECTION_TABS = {
  procurement: [
    { id: 'dashboard', label: 'Procurement Dashboard' },
    { id: 'requisitions', label: 'Purchase Requisitions (PR)' },
    { id: 'orders', label: 'Purchase Orders (PO)' },
    { id: 'suppliers', label: 'Suppliers & Partners' }
  ],
  inventory: [
    { id: 'dashboard', label: 'Inventory Dashboard' },
    { id: 'grn', label: 'Goods Receipt Notes (GRN)' },
    { id: 'stock', label: 'Stock Valuation & Levels' },
    { id: 'ledger', label: 'Immutable Stock Ledger' },
    { id: 'putaway', label: 'Racks & Putaway Tasks' },
    { id: 'adjustments', label: 'Stock Adjustments' }
  ],
  production: [
    { id: 'dashboard', label: 'Production Dashboard' },
    { id: 'orders', label: 'Manufacturing Orders (MO)' },
    { id: 'slips', label: 'Material Requisition Slips (MRS)' },
    { id: 'wip', label: 'Shop Floor WIP & Loading' }
  ],
  'job-work': [
    { id: 'dashboard', label: 'Job Work Dashboard' },
    { id: 'pos', label: 'Subcontractor POs' },
    { id: 'dcs', label: 'Delivery Challans (DC Out)' },
    { id: 'returns', label: 'Inward Returns & Reconciliation' }
  ],
  traceability: [
    { id: 'dashboard', label: 'Traceability Dashboard' },
    { id: 'assembly', label: 'Pump Unit Assembly' },
    { id: 'tests', label: 'Performance Test Records' },
    { id: 'genealogy', label: 'Component Genealogy Explorer' }
  ],
  quality: [
    { id: 'dashboard', label: 'Quality Dashboard' },
    { id: 'inspections', label: 'Inward & WIP QC Inspections' },
    { id: 'okst', label: 'Accepted Stock (OKST Releases)' },
    { id: 'rjst', label: 'Rejected Stock (RJST Red Bin)' }
  ],
  financial: [
    { id: 'dashboard', label: 'Financial Dashboard' },
    { id: 'ppv', label: 'Purchase Price Variance (PPV)' },
    { id: 'commitments', label: 'Open PO Commitments' },
    { id: 'valuation', label: 'Zonal Inventory Valuation' }
  ],
  alerts: [
    { id: 'dashboard', label: 'Alerts Dashboard' },
    { id: 'shortages', label: 'Critical Shortages' },
    { id: 'overdue_pos', label: 'Overdue Purchase Orders' },
    { id: 'blocked_stock', label: 'Quarantine & Rejected Red Bin' }
  ],
  accountability: [
    { id: 'dashboard', label: 'Accountability Dashboard' },
    { id: 'approvals', label: 'Maker-Checker Approval Queue' },
    { id: 'audit', label: 'Immutable Audit Log' },
    { id: 'roles', label: 'Roles & User Governance' }
  ]
};
