import { ROLES } from '../../types/roles';

// Maps each role to their designated starting portal endpoint
export const ROLE_DEFAULT_ROUTES = {
  SUPER_ADMIN: '/overview',
  ADMIN: '/overview',
  ENGINEERING_CREATOR: '/engineering',
  ENGINEERING_MANAGER: '/engineering',
  ENGINEERING_HEAD: '/engineering',
  PURCHASE_CREATOR: '/procurement',
  PURCHASE_MANAGER: '/procurement',
  PURCHASE_HEAD: '/procurement',
  STORES_INWARD: '/inventory',
  STORES_MANAGER: '/inventory',
  QC_INSPECTOR: '/quality',
  QUALITY_MANAGER: '/quality',
  PRODUCTION_PLANNER: '/production',
  PRODUCTION_MANAGER: '/production',
  PRODUCTION_SUPERVISOR: '/production',
  PRODUCTION_OPERATOR: '/production',
  JOB_WORK_MANAGER: '/job-work',
  ASSEMBLY_OPERATOR: '/traceability?tab=assembly',
  FINISHED_GOODS_DISPATCH: '/traceability?tab=dispatches',
  MANAGEMENT_VIEWER: '/overview'
};

export const getRoleDefaultRoute = (roleId) => {
  return ROLE_DEFAULT_ROUTES[roleId] || '/overview';
};
