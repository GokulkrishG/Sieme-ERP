// Route and Action Level Permissions
// Enterprise Role-Based Access Control (RBAC) & Governance Matrix

export const ROUTE_PERMISSIONS = {
  '/': {
    allowedRoles: [
      'SUPER_ADMIN', 'ADMIN', 'CEO', 'MANAGEMENT_VIEWER'
    ],
    label: 'Operations Command Center'
  },
  '/overview': {
    allowedRoles: [
      'SUPER_ADMIN', 'ADMIN', 'CEO', 'MANAGEMENT_VIEWER'
    ],
    label: 'Executive Command Center'
  },
  '/engineering': {
    allowedRoles: [
      'SUPER_ADMIN', 'ADMIN', 'CEO', 'MANAGEMENT_VIEWER',
      'ENGINEERING_CREATOR', 'ENGINEERING_MANAGER', 'ENGINEERING_HEAD'
    ],
    label: 'Engineering & BOM Portal'
  },
  '/procurement': {
    allowedRoles: [
      'SUPER_ADMIN', 'ADMIN', 'CEO', 'MANAGEMENT_VIEWER',
      'PURCHASE_CREATOR', 'PURCHASE_MANAGER', 'PURCHASE_HEAD'
    ],
    label: 'Procurement & Purchase Portal'
  },
  '/inventory': {
    allowedRoles: [
      'SUPER_ADMIN', 'ADMIN', 'CEO', 'MANAGEMENT_VIEWER',
      'STORES_INWARD', 'STORES_MANAGER', 'QC_INSPECTOR', 'QUALITY_MANAGER'
    ],
    label: 'Inventory & Stores Portal'
  },
  '/quality': {
    allowedRoles: [
      'SUPER_ADMIN', 'ADMIN', 'CEO', 'MANAGEMENT_VIEWER',
      'QC_INSPECTOR', 'QUALITY_MANAGER', 'STORES_INWARD'
    ],
    label: 'Quality & Inward Inspection Portal'
  },
  '/production': {
    allowedRoles: [
      'SUPER_ADMIN', 'ADMIN', 'CEO', 'MANAGEMENT_VIEWER',
      'PRODUCTION_PLANNER', 'PRODUCTION_MANAGER', 'PRODUCTION_SUPERVISOR', 'PRODUCTION_OPERATOR'
    ],
    label: 'Production & Shopfloor Portal'
  },
  '/job-work': {
    allowedRoles: [
      'SUPER_ADMIN', 'ADMIN', 'CEO', 'MANAGEMENT_VIEWER',
      'JOB_WORK_MANAGER', 'PURCHASE_MANAGER', 'PURCHASE_HEAD'
    ],
    label: 'Job Work & Subcontracting Portal'
  },
  '/traceability': {
    allowedRoles: [
      'SUPER_ADMIN', 'ADMIN', 'CEO', 'MANAGEMENT_VIEWER',
      'ENGINEERING_CREATOR', 'ENGINEERING_MANAGER', 'ENGINEERING_HEAD',
      'PURCHASE_CREATOR', 'PURCHASE_MANAGER', 'PURCHASE_HEAD',
      'STORES_INWARD', 'STORES_MANAGER',
      'QC_INSPECTOR', 'QUALITY_MANAGER',
      'PRODUCTION_PLANNER', 'PRODUCTION_MANAGER', 'PRODUCTION_SUPERVISOR', 'PRODUCTION_OPERATOR',
      'JOB_WORK_MANAGER', 'ASSEMBLY_OPERATOR', 'FINISHED_GOODS_DISPATCH'
    ],
    label: 'Traceability & Genealogy Explorer'
  },
  '/financial': {
    allowedRoles: [
      'SUPER_ADMIN', 'ADMIN', 'CEO', 'MANAGEMENT_VIEWER',
      'PURCHASE_MANAGER', 'PURCHASE_HEAD'
    ],
    label: 'Financial Exposure & Valuation'
  },
  '/alerts': {
    allowedRoles: [
      'SUPER_ADMIN', 'ADMIN', 'CEO', 'MANAGEMENT_VIEWER',
      'PURCHASE_MANAGER', 'STORES_MANAGER', 'QUALITY_MANAGER', 'PRODUCTION_MANAGER', 'ENGINEERING_MANAGER'
    ],
    label: 'Open Alerts & Notifications'
  },
  '/accountability': {
    allowedRoles: [
      'SUPER_ADMIN', 'ADMIN', 'CEO', 'MANAGEMENT_VIEWER',
      'ENGINEERING_MANAGER', 'PURCHASE_MANAGER', 'STORES_MANAGER', 'QUALITY_MANAGER', 'PRODUCTION_MANAGER'
    ],
    label: 'Accountability & Maker-Checker Queue'
  },
  '/settings': {
    allowedRoles: ['SUPER_ADMIN', 'ADMIN', 'CEO'],
    label: 'System Administration & Settings'
  },
  '/admin': {
    allowedRoles: ['SUPER_ADMIN', 'ADMIN', 'CEO'],
    label: 'Executive Admin Dashboard'
  },
  '/admin/overview': {
    allowedRoles: ['SUPER_ADMIN', 'ADMIN', 'CEO'],
    label: 'Executive Admin Overview'
  },
  '/admin/users': {
    allowedRoles: ['SUPER_ADMIN', 'ADMIN', 'CEO'],
    label: 'User Management & Provisioning'
  },

  // Legacy route mappings & redirects
  '/purchase': {
    allowedRoles: ['SUPER_ADMIN', 'ADMIN', 'CEO', 'PURCHASE_CREATOR', 'PURCHASE_MANAGER', 'PURCHASE_HEAD', 'MANAGEMENT_VIEWER'],
    label: 'Purchase Portal'
  },
  '/stores': {
    allowedRoles: ['SUPER_ADMIN', 'ADMIN', 'CEO', 'STORES_INWARD', 'STORES_MANAGER', 'QC_INSPECTOR', 'MANAGEMENT_VIEWER'],
    label: 'Stores Portal'
  },
  '/assembly': {
    allowedRoles: ['SUPER_ADMIN', 'ADMIN', 'CEO', 'ASSEMBLY_OPERATOR', 'PRODUCTION_MANAGER', 'PRODUCTION_SUPERVISOR', 'MANAGEMENT_VIEWER'],
    label: 'Assembly Portal'
  },
  '/sales': {
    allowedRoles: ['SUPER_ADMIN', 'ADMIN', 'CEO', 'FINISHED_GOODS_DISPATCH', 'MANAGEMENT_VIEWER'],
    label: 'Sales & FG Portal'
  },
  '/ledger': {
    allowedRoles: ['SUPER_ADMIN', 'ADMIN', 'CEO', 'MANAGEMENT_VIEWER', 'PURCHASE_MANAGER', 'PURCHASE_HEAD', 'FINISHED_GOODS_DISPATCH'],
    label: 'Transaction Ledger'
  }
};

// Administrative Master Roles that have full operational privileges across modules
export const ADMIN_MASTER_ROLES = ['SUPER_ADMIN', 'ADMIN', 'CEO'];

// CRUD Action Permissions
export const ACTION_PERMISSIONS = {
  // Engineering: Creator can only draft, Manager & Admin have full CRUD (Edit, Delete, Approve)
  CREATE_ITEM: ['SUPER_ADMIN', 'ADMIN', 'CEO', 'ENGINEERING_CREATOR', 'ENGINEERING_MANAGER', 'ENGINEERING_HEAD'],
  EDIT_ITEM: ['SUPER_ADMIN', 'ADMIN', 'CEO', 'ENGINEERING_MANAGER', 'ENGINEERING_HEAD'],
  DELETE_ITEM: ['SUPER_ADMIN', 'ADMIN', 'CEO', 'ENGINEERING_MANAGER', 'ENGINEERING_HEAD'],
  APPROVE_ITEM: ['SUPER_ADMIN', 'ADMIN', 'CEO', 'ENGINEERING_MANAGER', 'ENGINEERING_HEAD'],
  
  CREATE_BOM: ['SUPER_ADMIN', 'ADMIN', 'CEO', 'ENGINEERING_CREATOR', 'ENGINEERING_MANAGER', 'ENGINEERING_HEAD'],
  EDIT_BOM: ['SUPER_ADMIN', 'ADMIN', 'CEO', 'ENGINEERING_MANAGER', 'ENGINEERING_HEAD'],
  DELETE_BOM: ['SUPER_ADMIN', 'ADMIN', 'CEO', 'ENGINEERING_MANAGER', 'ENGINEERING_HEAD'],
  APPROVE_BOM: ['SUPER_ADMIN', 'ADMIN', 'CEO', 'ENGINEERING_MANAGER', 'ENGINEERING_HEAD'],

  // Purchase: Creator creates PO/Vendors, Manager & Admin approve & full CRUD
  CREATE_VENDOR: ['SUPER_ADMIN', 'ADMIN', 'CEO', 'PURCHASE_CREATOR', 'PURCHASE_MANAGER', 'PURCHASE_HEAD'],
  EDIT_VENDOR: ['SUPER_ADMIN', 'ADMIN', 'CEO', 'PURCHASE_MANAGER', 'PURCHASE_HEAD'],
  DELETE_VENDOR: ['SUPER_ADMIN', 'ADMIN', 'CEO', 'PURCHASE_MANAGER', 'PURCHASE_HEAD'],
  APPROVE_VENDOR: ['SUPER_ADMIN', 'ADMIN', 'CEO', 'PURCHASE_MANAGER', 'PURCHASE_HEAD'],

  CREATE_PO: ['SUPER_ADMIN', 'ADMIN', 'CEO', 'PURCHASE_CREATOR', 'PURCHASE_MANAGER', 'PURCHASE_HEAD'],
  EDIT_PO: ['SUPER_ADMIN', 'ADMIN', 'CEO', 'PURCHASE_MANAGER', 'PURCHASE_HEAD'],
  DELETE_PO: ['SUPER_ADMIN', 'ADMIN', 'CEO', 'PURCHASE_MANAGER', 'PURCHASE_HEAD'],
  APPROVE_PO: ['SUPER_ADMIN', 'ADMIN', 'CEO', 'PURCHASE_MANAGER', 'PURCHASE_HEAD'],

  // Stores
  RECEIVE_GOODS: ['SUPER_ADMIN', 'ADMIN', 'CEO', 'STORES_INWARD', 'STORES_MANAGER'],
  MANAGE_RACKS: ['SUPER_ADMIN', 'ADMIN', 'CEO', 'STORES_MANAGER'],

  // Quality
  INSPECT_QC: ['SUPER_ADMIN', 'ADMIN', 'CEO', 'QC_INSPECTOR', 'QUALITY_MANAGER'],
  AUTHORIZE_SCRAP: ['SUPER_ADMIN', 'ADMIN', 'CEO', 'QUALITY_MANAGER'],
  VENDOR_RETURN: ['SUPER_ADMIN', 'ADMIN', 'CEO', 'QC_INSPECTOR', 'QUALITY_MANAGER'],

  // Production
  CREATE_MO: ['SUPER_ADMIN', 'ADMIN', 'CEO', 'PRODUCTION_PLANNER', 'PRODUCTION_MANAGER'],
  APPROVE_MO: ['SUPER_ADMIN', 'ADMIN', 'CEO', 'PRODUCTION_MANAGER'],
  ISSUE_MATERIAL: ['SUPER_ADMIN', 'ADMIN', 'CEO', 'PRODUCTION_MANAGER', 'PRODUCTION_SUPERVISOR'],
  OPERATE_PRODUCTION: ['SUPER_ADMIN', 'ADMIN', 'CEO', 'PRODUCTION_OPERATOR', 'PRODUCTION_SUPERVISOR', 'PRODUCTION_MANAGER'],

  // Job Work
  MANAGE_JOB_WORK: ['SUPER_ADMIN', 'ADMIN', 'CEO', 'JOB_WORK_MANAGER'],

  // Assembly
  PERFORM_ASSEMBLY: ['SUPER_ADMIN', 'ADMIN', 'CEO', 'ASSEMBLY_OPERATOR'],
  RECORD_TEST: ['SUPER_ADMIN', 'ADMIN', 'CEO', 'ASSEMBLY_OPERATOR'],

  // Sales
  CREATE_SO: ['SUPER_ADMIN', 'ADMIN', 'CEO', 'FINISHED_GOODS_DISPATCH'],
  DISPATCH_SALES: ['SUPER_ADMIN', 'ADMIN', 'CEO', 'FINISHED_GOODS_DISPATCH'],

  // Admin
  MANAGE_USERS: ['SUPER_ADMIN', 'ADMIN', 'CEO'],
  SYSTEM_SETTINGS: ['SUPER_ADMIN', 'ADMIN', 'CEO'],
  VIEW_AUDIT_LOG: ['SUPER_ADMIN', 'ADMIN', 'CEO', 'MANAGEMENT_VIEWER']
};

/**
 * Checks whether the current active role has permission to execute a specific action.
 * Super Admin, Admin, and CEO roles possess master operational permission across all ERP modules.
 * Management Viewer is strictly read-only.
 */
export const canPerformAction = (activeRole, action) => {
  if (!activeRole) return false;
  // Super Admin, Admin, CEO have master operational pass across modules
  if (ADMIN_MASTER_ROLES.includes(activeRole)) return true;
  // Management Viewer is strictly read-only
  if (activeRole === 'MANAGEMENT_VIEWER') return false;
  return ACTION_PERMISSIONS[action]?.includes(activeRole) || false;
};

/**
 * Alias for canPerformAction for universal permission verification.
 */
export const hasPermission = (activeRole, action) => {
  return canPerformAction(activeRole, action);
};

/**
 * Checks whether an active role has authorization to access a given URL path.
 */
export const hasRouteAccess = (activeRole, pathname) => {
  if (!activeRole) return false;
  if (ADMIN_MASTER_ROLES.includes(activeRole)) return true;
  const config = ROUTE_PERMISSIONS[pathname];
  if (!config) return true; // Unprotected / wildcard route
  return config.allowedRoles.includes(activeRole);
};

/**
 * Checks whether a user has access to a specific department.
 */
export const hasDepartmentAccess = (activeRole, department) => {
  if (!activeRole) return false;
  if (ADMIN_MASTER_ROLES.includes(activeRole)) return true;
  if (activeRole === 'MANAGEMENT_VIEWER') return true;

  const normalizedDept = (department || '').toLowerCase();
  if (normalizedDept.includes('eng') && activeRole.startsWith('ENGINEERING_')) return true;
  if (normalizedDept.includes('purch') && activeRole.startsWith('PURCHASE_')) return true;
  if (normalizedDept.includes('store') && activeRole.startsWith('STORES_')) return true;
  if (normalizedDept.includes('qual') && (activeRole.startsWith('QC_') || activeRole.startsWith('QUALITY_'))) return true;
  if (normalizedDept.includes('prod') && activeRole.startsWith('PRODUCTION_')) return true;
  if (normalizedDept.includes('job') && activeRole.startsWith('JOB_WORK_')) return true;
  if (normalizedDept.includes('assembly') && activeRole.startsWith('ASSEMBLY_')) return true;
  if (normalizedDept.includes('sales') && activeRole.startsWith('FINISHED_GOODS_')) return true;

  return false;
};
