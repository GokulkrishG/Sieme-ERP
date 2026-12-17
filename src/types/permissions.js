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
    planner: 'PRODUCTION_PLANNER',
    manager: 'PRODUCTION_MANAGER',
    menus: ['Manufacturing orders', 'Material requisition slips', 'MRP & Planning (Section)']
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
  '/purchase': {
    allowedRoles: ['SUPER_ADMIN', 'ADMIN', 'CEO', 'PURCHASE_STAFF', 'PURCHASE_CREATOR', 'PURCHASE_MANAGER', 'MANAGEMENT_VIEWER'],
    label: 'Purchase Portal'
  },
  '/purchase/reports/requisitions': {
    allowedRoles: ['SUPER_ADMIN', 'ADMIN', 'CEO', 'PURCHASE_STAFF', 'PURCHASE_CREATOR', 'PURCHASE_MANAGER', 'MANAGEMENT_VIEWER'],
    label: 'Purchase Requisition Report'
  },
  '/purchase/reports/commitments': {
    allowedRoles: ['SUPER_ADMIN', 'ADMIN', 'CEO', 'PURCHASE_STAFF', 'PURCHASE_CREATOR', 'PURCHASE_MANAGER', 'MANAGEMENT_VIEWER'],
    label: 'Purchase Commitments Report'
  },
  '/purchase/reports/supplier-spend': {
    allowedRoles: ['SUPER_ADMIN', 'ADMIN', 'CEO', 'PURCHASE_STAFF', 'PURCHASE_CREATOR', 'PURCHASE_MANAGER', 'MANAGEMENT_VIEWER'],
    label: 'Supplier Spend Report'
  },
  '/purchase/reports/audit': {
    allowedRoles: ['SUPER_ADMIN', 'ADMIN', 'CEO', 'PURCHASE_STAFF', 'PURCHASE_CREATOR', 'PURCHASE_MANAGER', 'MANAGEMENT_VIEWER'],
    label: 'Purchase Audit Report'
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
    allowedRoles: [
      'SUPER_ADMIN', 'ADMIN', 'CEO',
      'PRODUCTION_STAFF', 'PRODUCTION_PLANNER', 'PRODUCTION_OPERATOR', 'PRODUCTION_MANAGER',
      'PURCHASE_STAFF', 'PURCHASE_CREATOR', 'PURCHASE_MANAGER',
      'JOB_WORK_STAFF', 'JOB_WORK_MANAGER',
      'ENGINEERING_MANAGER', 'STORES_MANAGER', 'QC_MANAGER',
      'MANAGEMENT_VIEWER'
    ],
    label: 'Production & MRP Planning Portal'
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
  '/management': {
    allowedRoles: ['SUPER_ADMIN', 'ADMIN', 'CEO', 'MANAGEMENT_VIEWER'],
    label: 'Executive KPI Dashboard'
  },
  '/settings': {
    allowedRoles: ['SUPER_ADMIN', 'ADMIN'],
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
    allowedRoles: ['SUPER_ADMIN', 'ADMIN'],
    label: 'User Management & Provisioning'
  },
  '/admin/audit': {
    allowedRoles: ['SUPER_ADMIN', 'ADMIN', 'CEO'],
    label: 'System Audit Log'
  },
  '/admin/sessions': {
    allowedRoles: ['SUPER_ADMIN', 'ADMIN', 'CEO'],
    label: 'User Session Audit'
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
  return deptRoles.staff === activeRole || deptRoles.manager === activeRole || deptRoles.planner === activeRole;
};

/**
 * Spec Section 16: SIEME BEE MRP User Permissions Matrix
 * Exact mapping across Planner, Purchase, Production, Management, and Admin.
 */
export const MRP_PERMISSION_MATRIX = [
  { key: 'EXECUTE_MRP', label: 'Execute MRP', planner: 'Yes', purchase: 'No', production: 'No', management: 'Optional', admin: 'Yes' },
  { key: 'VIEW_RESULTS', label: 'View MRP results', planner: 'Yes', purchase: 'Yes', production: 'Yes', management: 'Yes', admin: 'Yes' },
  { key: 'APPROVE_PURCHASE', label: 'Approve purchase proposal', planner: 'No', purchase: 'Yes', production: 'No', management: 'As configured', admin: 'Yes' },
  { key: 'APPROVE_PRODUCTION', label: 'Approve production proposal', planner: 'No', purchase: 'No', production: 'Yes', management: 'As configured', admin: 'Yes' },
  { key: 'APPROVE_JOB_WORK', label: 'Approve job work proposal', planner: 'No', purchase: 'Configurable', production: 'Configurable', management: 'As configured', admin: 'Yes' },
  { key: 'CHANGE_PARAMS', label: 'Change planning parameters', planner: 'No', purchase: 'Limited', production: 'Limited', management: 'No', admin: 'Yes' },
  { key: 'FIRM_PROPOSAL', label: 'Firm planning proposal', planner: 'Yes, if authorized', purchase: 'Limited', production: 'Limited', management: 'Optional', admin: 'Configurable' },
  { key: 'VIEW_AUDIT_LOGS', label: 'View audit logs', planner: 'Limited', purchase: 'Limited', production: 'Limited', management: 'Yes', admin: 'Yes' }
];

export const getMrpRoleColumn = (activeRole) => {
  if (!activeRole) return 'NONE';
  if (activeRole === 'SUPER_ADMIN' || activeRole === 'ADMIN') return 'ADMIN';
  if (activeRole === 'CEO' || activeRole === 'MANAGEMENT_VIEWER') return 'MANAGEMENT';
  if (activeRole === 'PRODUCTION_PLANNER' || activeRole === 'PRODUCTION_STAFF' || activeRole === 'MRP_PLANNER') return 'PLANNER';
  if (activeRole === 'PRODUCTION_MANAGER' || activeRole === 'PRODUCTION_OPERATOR' || activeRole === 'JOB_WORK_MANAGER' || activeRole === 'JOB_WORK_STAFF') return 'PRODUCTION';
  if (activeRole.startsWith('PURCHASE_') || activeRole.startsWith('PROCUREMENT_')) return 'PURCHASE';
  if (activeRole === 'ENGINEERING_MANAGER' || activeRole === 'STORES_MANAGER' || activeRole === 'QC_MANAGER') return 'LINKED_VIEW';
  return 'NONE';
};

/**
 * Evaluates an MRP action against Spec Section 16 & plant/warehouse/tenant restrictions.
 */
export const evaluateMrpPermission = (activeRole, actionKey, mrpConfig = {}, context = {}) => {
  const col = getMrpRoleColumn(activeRole);
  const rp = mrpConfig.rolePermissions || {};

  // Plant / Warehouse / Tenant access restriction check
  const emp = context.employee;
  if (emp && col !== 'ADMIN') {
    const reqTenant = mrpConfig.tenantId;
    if (reqTenant && emp.tenantId && emp.tenantId !== 'ALL' && emp.tenantId !== reqTenant) {
      return { allowed: false, level: 'None', reason: `Tenant access restricted to ${emp.tenantId}` };
    }
    const reqPlant = mrpConfig.plant;
    if (reqPlant && emp.plantAccess && emp.plantAccess !== 'ALL' && emp.plantAccess !== reqPlant) {
      return { allowed: false, level: 'None', reason: `Plant access restricted to ${emp.plantAccess}` };
    }
    const reqWh = mrpConfig.warehouse;
    if (reqWh && emp.warehouseAccess && emp.warehouseAccess !== 'ALL' && emp.warehouseAccess !== reqWh) {
      return { allowed: false, level: 'None', reason: `Warehouse access restricted to ${emp.warehouseAccess}` };
    }
  }

  switch (actionKey) {
    case 'EXECUTE_MRP':
      if (col === 'ADMIN' || col === 'PLANNER') return { allowed: true, level: 'Yes' };
      if (col === 'MANAGEMENT') {
        const ok = Boolean(rp.managementCanExecuteMrp);
        return { allowed: ok, level: 'Optional', reason: ok ? '' : 'Disabled by Management MRP config' };
      }
      return { allowed: false, level: 'No', reason: 'Only Production Planner (Production Team) or Admin executes MRP runs' };

    case 'VIEW_RESULTS':
      return { allowed: col !== 'NONE', level: col !== 'NONE' ? 'Yes' : 'No' };

    case 'APPROVE_PURCHASE':
      if (col === 'ADMIN') return { allowed: true, level: 'Yes' };
      if (activeRole === 'PURCHASE_MANAGER') return { allowed: true, level: 'Yes' };
      if (col === 'MANAGEMENT') {
        const ok = Boolean(rp.managementCanApprovePurchase);
        return { allowed: ok, level: 'As configured', reason: ok ? '' : 'Not configured for Management approval' };
      }
      return { allowed: false, level: 'No', reason: 'Purchase Manager approval required' };

    case 'APPROVE_PRODUCTION':
      if (col === 'ADMIN') return { allowed: true, level: 'Yes' };
      if (activeRole === 'PRODUCTION_MANAGER') return { allowed: true, level: 'Yes' };
      if (col === 'MANAGEMENT') {
        const ok = Boolean(rp.managementCanApproveProduction);
        return { allowed: ok, level: 'As configured', reason: ok ? '' : 'Not configured for Management approval' };
      }
      return { allowed: false, level: 'No', reason: 'Production Manager approval required' };

    case 'APPROVE_JOB_WORK':
      if (col === 'ADMIN' || activeRole === 'JOB_WORK_MANAGER') return { allowed: true, level: 'Yes' };
      if (activeRole === 'PURCHASE_MANAGER') {
        const ok = Boolean(rp.purchaseCanApproveJobWork);
        return { allowed: ok, level: 'Configurable', reason: ok ? '' : 'Enable Purchase JW Approval in MRP settings' };
      }
      if (activeRole === 'PRODUCTION_MANAGER') {
        const ok = Boolean(rp.productionCanApproveJobWork);
        return { allowed: ok, level: 'Configurable', reason: ok ? '' : 'Enable Production JW Approval in MRP settings' };
      }
      if (col === 'MANAGEMENT') {
        const ok = Boolean(rp.managementCanApproveJobWork);
        return { allowed: ok, level: 'As configured', reason: ok ? '' : 'Not configured for Management approval' };
      }
      return { allowed: false, level: 'No', reason: 'Authorized Subcontracting / Configured Manager required' };

    case 'CHANGE_PARAMS':
      if (col === 'ADMIN') return { allowed: true, level: 'Yes' };
      if (col === 'PURCHASE' || col === 'PRODUCTION') {
        if (context.scope === 'GLOBAL_CONFIG') {
          return { allowed: false, level: 'Limited', reason: 'Global planning parameters require Admin' };
        }
        return { allowed: true, level: 'Limited' };
      }
      return { allowed: false, level: 'No', reason: 'Only Admin changes global planning parameters' };

    case 'FIRM_PROPOSAL':
      if (col === 'ADMIN') {
        const ok = rp.adminCanFirm !== false;
        return { allowed: ok, level: 'Configurable', reason: ok ? '' : 'Admin firming disabled' };
      }
      if (col === 'PLANNER') {
        const ok = rp.plannerAuthorizedToFirm !== false;
        return { allowed: ok, level: 'Yes, if authorized', reason: ok ? '' : 'Planner not authorized to firm' };
      }
      if (activeRole === 'PURCHASE_MANAGER') {
        const ok = !context.proposalType || context.proposalType === 'PURCHASE';
        return { allowed: ok, level: 'Limited', reason: ok ? '' : 'Purchase can only firm Buy proposals' };
      }
      if (activeRole === 'PRODUCTION_MANAGER') {
        const ok = !context.proposalType || context.proposalType === 'PRODUCTION';
        return { allowed: ok, level: 'Limited', reason: ok ? '' : 'Production can only firm Make proposals' };
      }
      if (activeRole === 'JOB_WORK_MANAGER') {
        const ok = !context.proposalType || context.proposalType === 'JOB_WORK';
        return { allowed: ok, level: 'Limited' };
      }
      if (col === 'MANAGEMENT') {
        const ok = Boolean(rp.managementCanFirm);
        return { allowed: ok, level: 'Optional', reason: ok ? '' : 'Management firming disabled' };
      }
      return { allowed: false, level: 'No' };

    case 'VIEW_AUDIT_LOGS':
      if (col === 'ADMIN' || col === 'MANAGEMENT') return { allowed: true, level: 'Yes' };
      if (col === 'PLANNER' || col === 'PURCHASE' || col === 'PRODUCTION') return { allowed: true, level: 'Limited' };
      return { allowed: false, level: 'No' };

    default:
      return { allowed: false, level: 'No' };
  }
};
