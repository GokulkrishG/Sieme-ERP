import { ROLES } from '../../types/roles';

// Maps each role to their designated starting portal endpoint
export const ROLE_DEFAULT_ROUTES = {
  SUPER_ADMIN: '/admin/users',
  ADMIN: '/admin/users',
  CEO: '/management',
  MANAGEMENT_VIEWER: '/management',

  // 1. Engineering
  ENGINEERING_STAFF: '/engineering',
  ENGINEERING_CREATOR: '/engineering',
  ENGINEERING_MANAGER: '/engineering',
  ENGINEERING_HEAD: '/engineering',

  // 2. Procurement
  PURCHASE_STAFF: '/procurement',
  PURCHASE_CREATOR: '/procurement',
  PURCHASE_MANAGER: '/procurement',
  PURCHASE_HEAD: '/procurement',

  // 3. Stores and Inventory
  STORES_STAFF: '/inventory',
  STORES_INWARD: '/inventory',
  STORES_MANAGER: '/inventory',

  // 4. Quality Control (IQC)
  QC_INSPECTOR: '/quality',
  IQC_INSPECTOR: '/quality',
  QC_MANAGER: '/quality',
  QUALITY_MANAGER: '/quality',

  // 5. Production (includes MRP & Planning Section)
  PRODUCTION_STAFF: '/production',
  PRODUCTION_PLANNER: '/production?tab=mrp_dashboard',
  PRODUCTION_MANAGER: '/production',
  PRODUCTION_SUPERVISOR: '/production',
  PRODUCTION_OPERATOR: '/production',

  // Fallback aliases
  MRP_PLANNER: '/production?tab=mrp_dashboard',
  MRP_MANAGER: '/production?tab=mrp_dashboard',

  // 6. Job Work
  JOB_WORK_STAFF: '/job-work',
  JOB_WORK_MANAGER: '/job-work',

  // 7. Assembly and Test
  ASSEMBLY_STAFF: '/traceability?tab=overview',
  ASSEMBLY_OPERATOR: '/traceability?tab=overview',
  ASSEMBLY_MANAGER: '/traceability?tab=overview',

  // 8. Sales
  SALES_STAFF: '/sales?tab=overview',
  SALES_MANAGER: '/sales?tab=overview',

  // 9. Dispatch
  DISPATCH_STAFF: '/sales?tab=overview',
  DISPATCH_MANAGER: '/sales?tab=overview',
  FINISHED_GOODS_DISPATCH: '/sales?tab=overview',

  // 10. Accounts
  ACCOUNTS_STAFF: '/sales?tab=invoices',
  ACCOUNTS_MANAGER: '/financial'
};

export const getRoleDefaultRoute = (roleId) => {
  return ROLE_DEFAULT_ROUTES[roleId] || '/overview';
};
