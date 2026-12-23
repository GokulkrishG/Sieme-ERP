export const ROLE_DEFAULT_ROUTES = {
  SUPER_ADMIN: '/admin/users',
  ADMIN: '/admin/users',
  CEO: '/management',
  MANAGEMENT: '/management',

  // 1. Engineering (Approvals routed to Management / CEO)
  ENGINEERING_STAFF: '/engineering',
  ENGINEERING_CREATOR: '/engineering',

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

  // 5. Production (Planner runs MRP; Manager approves Production orders)
  PRODUCTION_PLANNER: '/production?tab=mrp_run',
  PRODUCTION_STAFF: '/production?tab=mrp_run',
  PRODUCTION_MANAGER: '/production?tab=orders',
  PRODUCTION_SUPERVISOR: '/production?tab=orders',
  PRODUCTION_OPERATOR: '/production?tab=orders',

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

  // 8. Sales (Order Acknowledgements OA approved by CEO & Sale Order Forecast Projection)
  SALES_STAFF: '/sales?tab=oa',

  // 9. Dispatch (Assembly & Final Dispatch)
  DISPATCH_STAFF: '/traceability?tab=overview',
  DISPATCH_MANAGER: '/traceability?tab=overview',
  FINISHED_GOODS_DISPATCH: '/traceability?tab=overview',

  // 10. Accounts
  ACCOUNTS_STAFF: '/financial',
  ACCOUNTS_MANAGER: '/financial'
};

export const getRoleDefaultRoute = (roleId) => {
  return ROLE_DEFAULT_ROUTES[roleId] || '/overview';
};
