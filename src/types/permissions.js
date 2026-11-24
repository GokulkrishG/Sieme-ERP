// Standardized Role-Based Access Control (RBAC) & Governance Matrix (Prompt 9 Specification)
// Every department has two roles: Staff and Manager.
// Permission Matrix (applies to every department):
// - View own department records: Staff Yes, Manager (own) Yes, Manager (other) No, CEO Yes
// - View linked department record (read-only): Staff Yes, Manager (own) Yes, Manager (other) Yes, CEO Yes
// - Create a record: Staff Yes, Manager (own) Yes, Manager (other) No, CEO No
// - Edit own Draft: Staff Yes, Manager (own) Yes, Manager (other) No, CEO No
// - Submit own record: Staff Yes, Manager (own) Yes, Manager (other) No, CEO No
// - Approve or reject a record: Staff No, Manager (own) Yes (not their own), Manager (other) No, CEO Yes (above limit)
// - Edit any open record: Staff No, Manager (own) Yes (with reason), Manager (other) No, CEO No
// - Cancel a record: Staff No, Manager (own) Yes (with reason), Manager (other) No, CEO Yes (with reason)
// - Delete: Staff (Own unused Draft), Manager (Unused Draft), Manager (other) No, CEO No
// - Rupee values: Staff No, Manager (Own department only, where spec allows), Manager (other) No, CEO Yes
// - Admin (create/deactivate users): Only Super Administrator

export const ADMIN_MASTER_ROLES = ['SUPER_ADMIN', 'ADMIN', 'CEO'];

export const DEPARTMENT_KEYS = [
  'Engineering',
  'Procurement',
  'Stores and Inventory',
  'Quality and Suppliers',
  'Production',
  'Job Work',
  'Assembly and Test',
  'Sales',
  'Dispatch',
  'Accounts',
  'Administration',
  'Leadership'
];

export const DEPARTMENT_ROLES = {
  Engineering: {
    staff: 'ENGINEERING_STAFF',
    manager: 'ENGINEERING_MANAGER',
    menus: ['Item Master', 'Bill of Materials', 'Engineering reports']
  },
  Procurement: {
    staff: 'PURCHASE_STAFF',
    manager: 'PURCHASE_MANAGER',
    menus: ['Purchase requisitions', 'Purchase orders', 'GRN', 'Partners']
  },
  'Stores and Inventory': {
    staff: 'STORES_STAFF',
    manager: 'STORES_MANAGER',
    menus: ['Stock ledger', 'Stock adjustments', 'Putaway', 'Racks', 'Fastener counts']
  },
  'Quality and Suppliers': {
    staff: 'QC_INSPECTOR',
    manager: 'QC_MANAGER',
    menus: ['QC inspections', 'Accepted and rejected stock', 'Serial register']
  },
  Production: {
    staff: 'PRODUCTION_STAFF',
    manager: 'PRODUCTION_MANAGER',
    menus: ['Manufacturing orders', 'Material requisition slips']
  },
  'Job Work': {
    staff: 'JOB_WORK_STAFF',
    manager: 'JOB_WORK_MANAGER',
    menus: ['JW orders', 'JW slips', 'Job work POs', 'DCs', 'Returns', 'Genealogy']
  },
  'Assembly and Test': {
    staff: 'ASSEMBLY_STAFF',
    manager: 'ASSEMBLY_MANAGER',
    menus: ['Pump assembly', 'Pump tests', 'Fastener counts (view)']
  },
  Sales: {
    staff: 'SALES_STAFF',
    manager: 'SALES_MANAGER',
    menus: ['Customers', 'Sales orders', 'Invoices', 'Warranty and claims']
  },
  Dispatch: {
    staff: 'DISPATCH_STAFF',
    manager: 'DISPATCH_MANAGER',
    menus: ['Dispatches', 'packing']
  },
  Accounts: {
    staff: 'ACCOUNTS_STAFF',
    manager: 'ACCOUNTS_MANAGER',
    menus: ['Invoices (matching)', 'Payments', 'Financial reports']
  },
  Administration: {
    staff: null,
    manager: 'SUPER_ADMIN',
    menus: ['Users and Access', 'Settings', 'Audit log']
  },
  Leadership: {
    staff: null,
    manager: 'CEO',
    menus: ['Executive Command Center', 'Overview', 'Approvals Queue']
  }
};

// Route Access Matrix
export const ROUTE_PERMISSIONS = {
  '/': {
    allowedRoles: ['SUPER_ADMIN', 'ADMIN', 'CEO', 'MANAGEMENT_VIEWER'],
    label: 'Operations Command Center'
  },
  '/overview': {
    allowedRoles: ['SUPER_ADMIN', 'ADMIN', 'CEO', 'MANAGEMENT_VIEWER'],
    label: 'Executive Command Center'
  },
  '/engineering': {
    allowedRoles: ['SUPER_ADMIN', 'ADMIN', 'CEO', 'ENGINEERING_STAFF', 'ENGINEERING_CREATOR', 'ENGINEERING_MANAGER', 'MANAGEMENT_VIEWER'],
    label: 'Engineering & BOM Portal'
  },
  '/procurement': {
    allowedRoles: ['SUPER_ADMIN', 'ADMIN', 'CEO', 'PURCHASE_STAFF', 'PURCHASE_CREATOR', 'PURCHASE_MANAGER', 'MANAGEMENT_VIEWER'],
    label: 'Procurement & Purchase Portal'
  },
  '/inventory': {
    allowedRoles: ['SUPER_ADMIN', 'ADMIN', 'CEO', 'STORES_STAFF', 'STORES_INWARD', 'STORES_MANAGER', 'QC_INSPECTOR', 'QC_MANAGER', 'MANAGEMENT_VIEWER'],
    label: 'Inventory & Stores Portal'
  },
  '/quality': {
    allowedRoles: ['SUPER_ADMIN', 'ADMIN', 'CEO', 'QC_INSPECTOR', 'IQC_INSPECTOR', 'QC_MANAGER', 'QUALITY_MANAGER', 'MANAGEMENT_VIEWER'],
    label: 'Quality & Inward Inspection Portal'
  },
  '/production': {
    allowedRoles: ['SUPER_ADMIN', 'ADMIN', 'CEO', 'PRODUCTION_STAFF', 'PRODUCTION_PLANNER', 'PRODUCTION_OPERATOR', 'PRODUCTION_MANAGER', 'MANAGEMENT_VIEWER'],
    label: 'Production & Shopfloor Portal'
  },
  '/job-work': {
    allowedRoles: ['SUPER_ADMIN', 'ADMIN', 'CEO', 'JOB_WORK_STAFF', 'JOB_WORK_MANAGER', 'PURCHASE_MANAGER', 'MANAGEMENT_VIEWER'],
    label: 'Job Work & Subcontracting Portal'
  },
  '/traceability': {
    allowedRoles: [
      'SUPER_ADMIN', 'ADMIN', 'CEO',
      'ASSEMBLY_STAFF', 'ASSEMBLY_OPERATOR', 'ASSEMBLY_MANAGER',
      'ENGINEERING_STAFF', 'ENGINEERING_MANAGER',
      'STORES_STAFF', 'STORES_MANAGER',
      'QC_INSPECTOR', 'QC_MANAGER',
      'PRODUCTION_STAFF', 'PRODUCTION_MANAGER',
      'DISPATCH_STAFF', 'DISPATCH_MANAGER',
      'MANAGEMENT_VIEWER'
    ],
    label: 'Traceability & Genealogy Explorer'
  },
  '/sales': {
    allowedRoles: [
      'SUPER_ADMIN', 'ADMIN', 'CEO',
      'SALES_STAFF', 'SALES_MANAGER',
      'DISPATCH_STAFF', 'DISPATCH_MANAGER', 'FINISHED_GOODS_DISPATCH',
      'ACCOUNTS_STAFF', 'ACCOUNTS_MANAGER',
      'MANAGEMENT_VIEWER'
    ],
    label: 'Sales & Dispatch Portal'
  },
  '/financial': {
    allowedRoles: ['SUPER_ADMIN', 'ADMIN', 'CEO', 'ACCOUNTS_STAFF', 'ACCOUNTS_MANAGER', 'PURCHASE_MANAGER', 'MANAGEMENT_VIEWER'],
    label: 'Financial Exposure & Valuation'
  },
  '/alerts': {
    allowedRoles: ['SUPER_ADMIN', 'ADMIN', 'CEO', 'PURCHASE_MANAGER', 'STORES_MANAGER', 'QC_MANAGER', 'PRODUCTION_MANAGER', 'ENGINEERING_MANAGER', 'SALES_MANAGER', 'MANAGEMENT_VIEWER'],
    label: 'Open Alerts & Notifications'
  },
  '/accountability': {
    allowedRoles: ['SUPER_ADMIN', 'ADMIN', 'CEO', 'ENGINEERING_MANAGER', 'PURCHASE_MANAGER', 'STORES_MANAGER', 'QC_MANAGER', 'PRODUCTION_MANAGER', 'SALES_MANAGER', 'DISPATCH_MANAGER', 'MANAGEMENT_VIEWER'],
    label: 'Accountability & Maker-Checker Queue'
  },
  '/settings': {
    allowedRoles: ['SUPER_ADMIN'],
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
    allowedRoles: ['SUPER_ADMIN'],
    label: 'User Management & Provisioning'
  }
};

/**
 * Checks whether an active role has permission to access a route.
 */
export const hasRouteAccess = (activeRole, pathname) => {
  if (!activeRole) return false;
  if (activeRole === 'SUPER_ADMIN') return true;
  const config = ROUTE_PERMISSIONS[pathname];
  if (!config) return true;
  return config.allowedRoles.includes(activeRole);
};

/**
 * Universal Permission Matrix evaluator (Prompt 9 Part B2)
 * @param {string} role User's active role ID
 * @param {string} targetDepartment Department that owns the record
 * @param {string} action Action to check
 * @param {object} context Context including created_by, isDraft, isUnused, isLinkedRecord, rupeeAmount
 */
export const evaluatePermission = (role, targetDepartment, action, context = {}) => {
  if (!role) return { allowed: false, reason: 'Authentication required' };

  // Super Administrator possesses overarching admin rights
  if (role === 'SUPER_ADMIN') {
    if (action === 'APPROVE_RECORD' && context.created_by && context.currentUserId === context.created_by) {
      return { allowed: false, reason: 'A user cannot approve their own record (maker-checker violation).' };
    }
    return { allowed: true };
  }

  // Determine user's own department and role level
  let userDept = null;
  let isStaff = false;
  let isManager = false;
  const isCEO = role === 'CEO';

  for (const [dept, roles] of Object.entries(DEPARTMENT_ROLES)) {
    if (roles.staff === role || (roles.staff === 'ENGINEERING_STAFF' && role === 'ENGINEERING_CREATOR') || (roles.staff === 'PURCHASE_STAFF' && role === 'PURCHASE_CREATOR') || (roles.staff === 'STORES_STAFF' && role === 'STORES_INWARD') || (roles.staff === 'DISPATCH_STAFF' && role === 'FINISHED_GOODS_DISPATCH')) {
      userDept = dept;
      isStaff = true;
      break;
    }
    if (roles.manager === role || (roles.manager === 'QC_MANAGER' && role === 'QUALITY_MANAGER')) {
      userDept = dept;
      isManager = true;
      break;
    }
  }

  const isOwnDepartment = userDept === targetDepartment;

  switch (action) {
    case 'VIEW_RECORD':
      if (isCEO) return { allowed: true };
      if (isOwnDepartment) return { allowed: true };
      if (context.isLinkedRecord) return { allowed: true };
      return { allowed: false, reason: 'Not authorized to view other department records.' };

    case 'CREATE_RECORD':
      if (isCEO) return { allowed: false, reason: 'CEO has read-only and approval authority only.' };
      if (isOwnDepartment && (isStaff || isManager)) return { allowed: true };
      return { allowed: false, reason: 'Cannot create records outside your department.' };

    case 'EDIT_OWN_DRAFT':
      if (isCEO) return { allowed: false, reason: 'CEO does not edit drafts.' };
      if (isOwnDepartment && context.isDraft && context.isOwnRecord) return { allowed: true };
      return { allowed: false, reason: 'Can only edit your own Draft records.' };

    case 'SUBMIT_RECORD':
      if (isCEO) return { allowed: false, reason: 'CEO does not submit records.' };
      if (isOwnDepartment && (isStaff || isManager)) return { allowed: true };
      return { allowed: false, reason: 'Can only submit records in your own department.' };

    case 'APPROVE_RECORD':
      if (context.created_by && context.currentUserId === context.created_by) {
        return { allowed: false, reason: 'Maker-checker rule: You cannot approve your own record.' };
      }
      if (isCEO) {
        if (context.isAboveLimit || context.requiresCeoApproval) return { allowed: true };
        return { allowed: true, reason: 'Executive authorization' };
      }
      if (isOwnDepartment && isManager) return { allowed: true };
      return { allowed: false, reason: 'Only department managers can approve records.' };

    case 'EDIT_OPEN_RECORD':
      if (isOwnDepartment && isManager) {
        if (!context.reason || context.reason.trim().length === 0) {
          return { allowed: false, reason: 'Reason is required to edit an open record.' };
        }
        return { allowed: true };
      }
      return { allowed: false, reason: 'Only department managers with a documented reason can edit open records.' };

    case 'CANCEL_RECORD':
      if (!context.reason || context.reason.trim().length === 0) {
        return { allowed: false, reason: 'Reason is required to cancel a record.' };
      }
      if (isCEO) return { allowed: true };
      if (isOwnDepartment && isManager) return { allowed: true };
      return { allowed: false, reason: 'Only department managers or CEO can cancel records.' };

    case 'DELETE_DRAFT':
      if (isOwnDepartment && context.isDraft && context.isUnused) {
        if (isStaff && context.isOwnRecord) return { allowed: true };
        if (isManager) return { allowed: true };
      }
      return { allowed: false, reason: 'Can only delete unused Draft records.' };

    case 'VIEW_RUPEE_VALUES':
      if (isCEO || role === 'SUPER_ADMIN') return { allowed: true };
      if (isOwnDepartment && isManager && (userDept === 'Sales' || userDept === 'Procurement' || userDept === 'Accounts')) {
        return { allowed: true };
      }
      return { allowed: false, reason: 'Rupee values restricted per domain security rules.' };

    case 'MANAGE_USERS':
      if (role === 'SUPER_ADMIN') return { allowed: true };
      return { allowed: false, reason: 'Only Super Administrator can create or deactivate user accounts.' };

    default:
      return { allowed: false, reason: 'Unknown permission action.' };
  }
};

/**
 * Checks whether the current active role has permission to execute an action.
 */
export const canPerformAction = (activeRole, action, context = {}) => {
  if (!activeRole) return false;
  if (activeRole === 'SUPER_ADMIN') return true;
  if (activeRole === 'MANAGEMENT_VIEWER') return false;
  const dept = context.department || 'Administration';
  return evaluatePermission(activeRole, dept, action, context).allowed;
};

export const hasPermission = (activeRole, action, context = {}) => {
  return canPerformAction(activeRole, action, context);
};

export const hasDepartmentAccess = (activeRole, department) => {
  if (!activeRole) return false;
  if (activeRole === 'SUPER_ADMIN' || activeRole === 'ADMIN' || activeRole === 'CEO' || activeRole === 'MANAGEMENT_VIEWER') return true;
  const deptRoles = DEPARTMENT_ROLES[department];
  if (!deptRoles) return false;
  return deptRoles.staff === activeRole || deptRoles.manager === activeRole;
};
