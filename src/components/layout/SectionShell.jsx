import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ArrowDownRight,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  LayoutGrid,
  FileSpreadsheet, 
  Download, 
  Calendar,
  ShoppingCart,
  Package,
  Factory,
  Truck,
  Boxes,
  ShieldCheck,
  CreditCard,
  Bell,
  Layers,
  CheckCircle2,
  AlertTriangle,
  Users,
  Building,
  Tag,
  RotateCcw,
  Database,
  Settings,
  Search,
  Clock,
  FileText,
  Send,
  Sparkles,
  Plus,
  Check,
  Activity,
  Cpu,
  PackageCheck,
  TrendingUp,
  TrendingDown,
  History,
  Edit3,
  Trash2,
  Link2,
  Cog,
  ClipboardList,
  XCircle,
  Pencil,
  Wrench,
  Gauge,
  Scale,
  FileCheck,
  Calculator
} from 'lucide-react';
import { SECTION_TABS } from '../../config/sections';
import { ROLES } from '../../types/roles';
import { FinseraBreadcrumb } from '../layout/FinseraBreadcrumb';
import { useErpStore } from '../../store/useErpStore';
import { DateRangePicker } from '../common/DateRangePicker';
import { ModuleReportModal } from '../common/ModuleReportModal';
import { getCurrentDateFormatted, getTimeBasedGreeting, formatTimestamp } from '../../utils/dateUtils';

// Section Views
import { OverviewDashboard } from '../dashboard/OverviewDashboard';
import { PurchasePortal } from '../portals/PurchasePortal';
import { StoresPortal } from '../portals/StoresPortal';
import { ProductionPortal } from '../portals/ProductionPortal';
import { MrpPortal } from '../portals/MrpPortal';
import { JobWorkPortal } from '../portals/JobWorkPortal';
import { AssemblyPortal } from '../portals/AssemblyPortal';
import { QualityPortal } from '../portals/QualityPortal';
import { LedgerPortal } from '../portals/LedgerPortal';
import { AdminPortal } from '../portals/AdminPortal';
import { AlertsPortal } from '../portals/AlertsPortal';
import { SalesPortal } from '../portals/SalesPortal';
import { TraceabilityExplorer } from '../traceability/TraceabilityExplorer';

// Dynamic, purpose-driven metadata mapping for modern enterprise SaaS navigation
export const SECTION_METADATA = {
  procurement: {
    dashboard: {
      title: 'Purchase & Sourcing Intelligence',
      subtitle: 'Strategic vendor commitments, automated 3-way matching & PO lifecycle telemetry'
    },
    requisitions: {
      title: 'Purchase Requisitions (PR) Register',
      subtitle: 'Departmental material requisitions, budget allocations & maker-checker sign-offs'
    },
    pr: {
      title: 'Purchase Requisitions (PR) Register',
      subtitle: 'Departmental material requisitions, budget allocations & maker-checker sign-offs'
    },
    orders: {
      title: 'Purchase Orders & Commitments',
      subtitle: 'Active purchase contracts, supplier delivery commitments & value exposure'
    },
    pos: {
      title: 'Purchase Orders & Commitments',
      subtitle: 'Active purchase contracts, supplier delivery commitments & value exposure'
    },
    po: {
      title: 'Purchase Orders & Commitments',
      subtitle: 'Active purchase contracts, supplier delivery commitments & value exposure'
    },
    partners: {
      title: 'Supplier Directory & Partner Matrix',
      subtitle: 'Approved vendor register, quality compliance ratings & lead time performance'
    },
    suppliers: {
      title: 'Supplier Directory & Rating Matrix',
      subtitle: 'Approved vendor register, quality compliance ratings & lead time performance'
    },
    vendors: {
      title: 'Supplier Directory & Rating Matrix',
      subtitle: 'Approved vendor register, quality compliance ratings & lead time performance'
    }
  },
  inventory: {
    dashboard: {
      title: 'Zonal Inventory & Material Custody',
      subtitle: 'Real-time stores ledger, valuation tracking & putaway management'
    },
    grn: {
      title: 'Goods Receipt Notes & Inward Verification (GRN)',
      subtitle: 'Physical consignment inspection, DC reconciliation, batch generation & automated OKST/RJST routing'
    },
    stock: {
      title: 'Perpetual Stock Valuation & Zonal Levels',
      subtitle: 'Stores (OKST), Quarantine, Red Bin (RJST) and Subcontractor balances'
    },
    ledger: {
      title: 'Immutable Stock Movement Ledger',
      subtitle: 'Double-entry traceable ledger events, batch references & transaction audit'
    },
    putaway: {
      title: 'Warehouse Racks & Putaway Tasks',
      subtitle: 'Bin locations, high-density shelving allocation & material routing'
    },
    adjustments: {
      title: 'Stock Reconciliation & Adjustments',
      subtitle: 'Cycle count variances, physical audits & approved write-off adjustments'
    },
    grns: {
      title: 'Goods Receipt Notes & Inward Verification (GRN)',
      subtitle: 'Physical consignment inspection, DC reconciliation, batch generation & automated OKST/RJST routing'
    },
    racks: {
      title: 'Warehouse Racks & Putaway Tasks',
      subtitle: 'Bin locations, high-density shelving allocation & material routing'
    },
    components: {
      title: 'Perpetual Stock Valuation & Piece Serial Identities',
      subtitle: 'Stores (OKST), Quarantine, Red Bin (RJST) and barcode component identities'
    },
    inward: {
      title: 'Approved POs Awaiting Inward Receipt',
      subtitle: 'Verified vendor purchase orders staged for physical consignment receipt & barcode tagging'
    },
    reports: {
      title: 'Stores Analytics & Departmental Reports',
      subtitle: 'Real-time inventory valuation, stock movements, GRN ledger & audit reconciliation register'
    }
  },
  production: {
    overview: {
      title: 'Production Command Center & Floor Operations',
      subtitle: 'Real-time floor loading, manufacturing order pipeline & assembly metrics'
    },
    approvals: {
      title: 'Manager Authorization & Production Approval Queue',
      subtitle: 'Maker-checker sign-off for manufacturing orders (MO) and material requisition slips (MRS)'
    },
    orders: {
      title: 'Manufacturing Orders (MO) Register',
      subtitle: 'Production batch scheduling, BOM readiness (Green/Amber/Red) & PR suggestions'
    },
    slips: {
      title: 'Material Requisition Slips (MRS)',
      subtitle: 'Stores-to-WIP material requests, component picking scans & rack deductions'
    },
    wip: {
      title: 'Machining Moves & Shop Floor WIP',
      subtitle: 'Operation-to-operation milestone logging, workstation moves & scrap governance'
    },
    assembly: {
      title: 'Pump Assembly Build Station',
      subtitle: 'Serial allocation, 100% BOM barcode scan validation & component lock'
    },
    tests: {
      title: 'Pump Performance Test Certifications',
      subtitle: 'Hydrostatic & electrical test logs (Flow, Head, Current) & PASS/FAIL gating'
    },
    reports: {
      title: 'Production Reports & Registers',
      subtitle: 'Batch velocity, material consumption, assembly pass rate & CSV/Excel export'
    },
    mrp_dashboard: {
      title: 'SIEME BEE MRP & Planning Section',
      subtitle: 'Material requirements planning inside Production — demand pegging, shortages & approvals'
    },
    mrp_run: {
      title: 'MRP Run & Execution Parameters',
      subtitle: 'Full, Regenerative, Net Change, Selective, What-If Simulation & Emergency planning'
    },
    mrp_pump: {
      title: 'Pump & Demand View',
      subtitle: 'Finished pump readiness, monthly forecasts, confirmed sales orders & forecast consumption'
    },
    mrp_md04: {
      title: 'Stock & Requirements List',
      subtitle: 'Time-phased balances, scheduled receipts, manual planned orders & item MRP 1–4 settings'
    },
    mrp_proposals: {
      title: 'Proposals & Demand Pegging',
      subtitle: 'Role-gated Buy, Make & Subcontract proposals with full demand-to-supply pegging'
    },
    mrp_messages: {
      title: 'Action Messages',
      subtitle: 'Create, split, reschedule in/out, cancel, expedite and planning fence alerts'
    },
    mrp_exceptions: {
      title: 'MRP Exception Register (EX-001 – EX-014)',
      subtitle: 'Shortages, excess stock, overdue supplies, missing BOMs & QC hold alerts'
    },
    mrp_batches: {
      title: 'Batch Availability & Job Work Custody',
      subtitle: 'Supplier batch vs internal GRN batch segregation and subcontractor reconciliation'
    },
    mrp_comparison: {
      title: 'MRP Run Comparison',
      subtitle: 'Run-to-run change detection across new, increased, reduced and cancelled proposals'
    },
    mrp_reports: {
      title: 'SIEME BEE MRP Reports (14)',
      subtitle: 'All 14 functional specification reports with instant Excel export'
    },
    mrp_checks: {
      title: 'Functional Acceptance Tests (TC-001 – TC-025)',
      subtitle: 'Automated verification of all 25 SIEME BEE MRP business rules and scenarios'
    },
    mrp_settings: {
      title: 'Working Calendar, Rules & User Permissions',
      subtitle: 'Section 16 permission matrix, plant/warehouse/tenant access & working day holidays'
    }
  },
  'job-work': {
    dashboard: {
      title: 'Subcontractor Network & Outside Processing',
      subtitle: 'Delivery Challan lifecycle, tolerance audits & partner custody reconciliation'
    },
    jw_mo: {
      title: 'Job Work Orders (JW MO)',
      subtitle: 'Subcontractor production orders, required component reservations & rate agreements'
    },
    jw_slips: {
      title: 'Job Work Material Slips (JW Slips)',
      subtitle: 'Stores picking scans, rack validation & outward material issue slips'
    },
    pos: {
      title: 'Job Work Purchase Orders (JW PO)',
      subtitle: 'Specialized external operation contracts, rate agreements & 3-way matching'
    },
    dcs: {
      title: 'Delivery Challans (DCs Out)',
      subtitle: 'Printed outward gate passes, vehicle tracking & partner custody transfer'
    },
    returns: {
      title: 'Inward Returns & Reconciliation (JWR)',
      subtitle: 'Scanned return receipts, sent vs received reconciliation & IQC quarantine routing'
    },
    genealogy: {
      title: 'Component Transformation & Genealogy',
      subtitle: 'Transformed sub-assemblies (e.g. shaft + rotor → shaft-with-rotor) & parent-child linkages'
    },
    reports: {
      title: 'Job Work Operational Reports & Registers',
      subtitle: 'Outside processing challans, return reconciliations, contract PO audits & CSV downloads'
    }
  },
  traceability: {
    dashboard: {
      title: 'Digital Birth Certificate & Pump Traceability',
      subtitle: 'Complete end-to-end genealogy from raw casting melt to customer dispatch'
    },
    overview: {
      title: 'Digital Birth Certificate & Pump Traceability',
      subtitle: 'Complete end-to-end genealogy from raw casting melt to customer dispatch'
    },
    assembly: {
      title: 'Pump Unit Assembly Records',
      subtitle: 'Serial allocation, sub-assembly component genealogy & worker sign-off'
    },
    tests: {
      title: 'Hydraulic Performance Test Certifications',
      subtitle: 'NABL-calibrated hydro-testing, Q-H curves, shut-off head & vibration compliance'
    },
    fasteners: {
      title: 'Fastener Counts (Weight-Based Scale Count)',
      subtitle: 'Sample weight calibration, tare deduction, counted qty & stores cycle tolerance audit'
    },
    reports: {
      title: 'Assembly & Testing Compliance Reports',
      subtitle: 'Pump build register, performance test certs, scale cycle audits & digital birth records'
    },
    genealogy: {
      title: 'Component Lineage & DPM Traceability',
      subtitle: 'Laser 2D DataMatrix serials, batch history & multi-tier lineage trees'
    }
  },
  sales: {
    dashboard: {
      title: 'Sales & Dispatch Operations Overview',
      subtitle: 'Customer orders, dispatch allocations, invoice collections & warranty tracking'
    },
    customers: {
      title: 'Customer Directory & Accounts Master',
      subtitle: 'Approved corporate buyers, credit lines, GSTIN & verified delivery terminals'
    },
    orders: {
      title: 'Sales Orders (SO) Register',
      subtitle: 'Customer pump orders, line allocations, credit approvals & production order triggers'
    },
    dispatches: {
      title: 'Customer Dispatches & Delivery Challans',
      subtitle: 'Tested OKST pump allocations, logistics gate-passes & finished goods stock transfer'
    },
    invoices: {
      title: 'Commercial Sales Invoices & Receivables',
      subtitle: 'Dispatch-linked tax invoices, GST breakdowns, due dates & payment telemetry'
    },
    warranty: {
      title: 'Warranty Register & Claim Traceability',
      subtitle: 'Delivered pump warranty tracking, RMA claims & backward digital genealogy links'
    }
  },
  quality: {
    dashboard: {
      title: 'IQC Assurance & Defect Analysis',
      subtitle: 'Incoming consignment lot inspections, non-conformance quarantine & supplier scorecards'
    },
    inspections: {
      title: 'IQC Inward Verification & Disposition',
      subtitle: 'Dimensional reports, tolerance verification, hardness testing & OKST/RJST disposition records'
    },
    okst: {
      title: 'Accepted Stock Releases (OKST)',
      subtitle: 'Verified conforming material released to active stores inventory'
    },
    rjst: {
      title: 'Rejected Stock & Red Bin Quarantine (RJST)',
      subtitle: 'Non-conforming items, MRB dispositions, rework orders & vendor returns'
    },
    reports: {
      title: 'IQC Analytics & Inspection Reports',
      subtitle: 'Inspection certificates log, OKST stores releases, RJST quarantine defectives & vendor return DCs'
    }
  },
  financial: {
    dashboard: {
      title: 'Financial Exposure & Value Intelligence',
      subtitle: 'Purchase price variance analysis, committed exposures & inventory valuation'
    },
    ppv: {
      title: 'Purchase Price Variance (PPV)',
      subtitle: 'Standard vs actual cost variances, price inflation index & supplier impact'
    },
    commitments: {
      title: 'Open PO Commitments & Payables',
      subtitle: 'Forward delivery payment liabilities, invoice matching & cash outflow'
    },
    valuation: {
      title: 'Zonal Inventory Valuation',
      subtitle: 'Cost breakdown across Stores, WIP, Subcontractors, Red Bin & Finished Goods'
    }
  },
  alerts: {
    dashboard: {
      title: 'Operational Risk & Critical Alerts',
      subtitle: 'Threshold breaches, stockout warnings, overdue DCs & quality holds'
    },
    shortages: {
      title: 'Critical Component Shortages',
      subtitle: 'BOM assembly blockers, below-safety-stock alerts & stockout forecasts'
    },
    overdue_pos: {
      title: 'Overdue Purchase Orders',
      subtitle: 'Vendor delay escalation, expediting queue & delivery penalties'
    },
    blocked_stock: {
      title: 'Quarantine & Red Bin Alerts',
      subtitle: 'Items awaiting MRB disposition, rework delays & scrap disposal'
    }
  },
  accountability: {
    dashboard: {
      title: 'Corporate Governance & Maker-Checker Audit Vault',
      subtitle: 'Immutable chronological audit logs, separation of duties & executive sign-offs'
    },
    approvals: {
      title: 'Maker-Checker Sign-off Queue',
      subtitle: 'Two-person rule verification for POs, BOMs, write-offs & pricing'
    },
    audit: {
      title: 'Immutable System Audit Trail',
      subtitle: 'Second-by-second forensic event log with user, role & exact payload'
    },
    roles: {
      title: 'Role-Based Access Governance',
      subtitle: 'Departmental permissions matrix, least-privilege policies & session controls'
    }
  }
};

// Helper to resolve icon for tab in sidebar
const getTabIcon = (tabId) => {
  switch (tabId) {
    case 'dashboard': return LayoutGrid;
    case 'partners':
    case 'suppliers':
    case 'customers': return Building;
    case 'requisitions':
    case 'orders':
    case 'invoices':
    case 'pos':
    case 'slips':
    case 'jw_slips':
    case 'audit': return FileText;
    case 'grn':
    case 'dispatches':
    case 'dcs': return Truck;
    case 'stock':
    case 'putaway':
    case 'fasteners': return Package;
    case 'inspections':
    case 'okst':
    case 'warranty':
    case 'approvals': return ShieldCheck;
    case 'rjst':
    case 'shortages':
    case 'blocked_stock': return AlertTriangle;
    case 'adjustments':
    case 'assembly': return Settings;
    case 'tests': return CheckCircle2;
    case 'jw_mo':
    case 'wip': return Factory;
    case 'returns': return RotateCcw;
    case 'genealogy':
    case 'roles': return Layers;
    case 'ledger':
    case 'valuation': return Database;
    case 'ppv':
    case 'commitments': return CreditCard;
    case 'overdue_pos': return Clock;
    default: return FileText;
  }
};

export const SectionShell = ({ 
  sectionKey, 
  title, 
  subtitle, 
  onOpenScanner, 
  onOpenRoleModal, 
  onOpenBackupModal, 
  onOpenTestGuide 
}) => {
  const activeRole = useErpStore((s) => s.activeRole);
  const currentEmployee = useErpStore((s) => s.currentEmployee);
  const [searchParams, setSearchParams] = useSearchParams();
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [dateRange, setDateRange] = useState(getCurrentDateFormatted());
  // Overview workspace default: left side menu is closed by default to give full screen width
  const [isSidebarOpen, setIsSidebarOpen] = useState(sectionKey === 'overview' ? false : true);
  const [isKpiAnimated, setIsKpiAnimated] = useState(false);

  useEffect(() => {
    setIsKpiAnimated(false);
    const timer = setTimeout(() => setIsKpiAnimated(true), 120);
    return () => clearTimeout(timer);
  }, [sectionKey, searchParams]);

  useEffect(() => {
    if (sectionKey === 'overview') {
      setIsSidebarOpen(false);
    }
  }, [sectionKey]);

  // Store Manager access for stores module deletion / approval workflow
  const isStoreManager = activeRole === 'SUPER_ADMIN' || activeRole === 'ADMIN' || activeRole === 'CEO' || activeRole === 'STORES_MANAGER' || activeRole === 'STORES_HEAD';
  // Production team vs cross-department MRP viewer
  const isProductionTeam = activeRole === 'SUPER_ADMIN' || activeRole === 'ADMIN' || activeRole === 'CEO' || activeRole?.startsWith('PRODUCTION_');
  const isProductionManager = activeRole === 'SUPER_ADMIN' || activeRole === 'ADMIN' || activeRole === 'CEO' || activeRole === 'PRODUCTION_MANAGER' || activeRole === 'PLANT_MANAGER' || activeRole === 'PRODUCTION_HEAD';
  const isProductionPlannerOrManager = isProductionManager || activeRole === 'PRODUCTION_PLANNER' || activeRole === 'MRP_PLANNER' || activeRole === 'MRP_MANAGER' || activeRole?.includes('PLANNER');
  // Sales & Dispatch Manager access
  const isSalesManager = activeRole === 'SUPER_ADMIN' || activeRole === 'ADMIN' || activeRole === 'CEO' || activeRole === 'SALES_MANAGER' || activeRole === 'DISPATCH_MANAGER';

  // Real-time clock for top greeting
  const [currentTime, setCurrentTime] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const greeting = getTimeBasedGreeting(currentTime);
  const formattedTime = formatTimestamp(currentTime);

  // Store data for live count badges & KPI telemetry
  const store = useErpStore();

  // Tab resolution:
  // Every module has an 'Overview' (dashboard) landing page, followed by operational tabs
  const rawTabs = SECTION_TABS[sectionKey] || [];
  const urlTab = searchParams.get('tab');
  const defaultProdTab = isProductionTeam ? 'overview' : 'mrp_dashboard';
  const activeTab = urlTab || (sectionKey === 'production' ? defaultProdTab : sectionKey === 'sales' ? 'overview' : 'dashboard');
  const isMrpSubTab = sectionKey === 'production' && activeTab.startsWith('mrp_');
  const urlFilter = searchParams.get('filter');
  const activeFilter = urlFilter || 'ALL';

  // Role-filtered tabs: Production staff do not see Approval Queue; they see operations directly
  const filteredTabs = useMemo(() => {
    let tabs = rawTabs;
    if (sectionKey === 'production') {
      tabs = tabs.filter(t => t.id !== 'overview');
      if (!isProductionManager) {
        tabs = tabs.filter(t => t.id !== 'approvals');
      }
      if (!isProductionPlannerOrManager) {
        tabs = tabs.filter(t => !t.id.startsWith('mrp_'));
      }
    }
    return tabs;
  }, [rawTabs, sectionKey, isProductionManager, isProductionPlannerOrManager]);

  const handleTabChange = (tabId, filterId) => {
    const nextParams = { tab: tabId };
    if (filterId && filterId !== 'ALL') {
      nextParams.filter = filterId;
    }
    setSearchParams(nextParams);
  };

  // State for collapsible accordion dropdowns in Stores module
  const [openStoresMenus, setOpenStoresMenus] = useState({
    approvalQueue: true,
    grn: true,
    putaway: true,
    ledger: true,
    adjustments: true,
    reports: true
  });

  const toggleStoresMenu = (menuKey) => {
    setOpenStoresMenus(prev => ({
      ...prev,
      [menuKey]: !prev[menuKey]
    }));
  };

  // State for collapsible accordion dropdowns in IQC module
  const [openIqcMenus, setOpenIqcMenus] = useState({
    inspections: true,
    okst: true,
    rjst: true,
    reports: true
  });

  const toggleIqcMenu = (menuKey) => {
    setOpenIqcMenus(prev => ({
      ...prev,
      [menuKey]: !prev[menuKey]
    }));
  };

  // State for collapsible accordion dropdowns in Job Work module
  const [openJwMenus, setOpenJwMenus] = useState({
    reports: true
  });

  const toggleJwMenu = (menuKey) => {
    setOpenJwMenus(prev => ({
      ...prev,
      [menuKey]: !prev[menuKey]
    }));
  };

  // State for collapsible accordion dropdowns in Production module
  const [openProductionMenus, setOpenProductionMenus] = useState({
    approvalQueue: true,
    orders: true,
    slips: true,
    wip: false,
    mrp: true,
    reports: true
  });

  const toggleProductionMenu = (menuKey) => {
    setOpenProductionMenus(prev => ({
      ...prev,
      [menuKey]: !prev[menuKey]
    }));
  };

  // State for collapsible accordion dropdowns in Assembly / Traceability module
  const [openAssemblyMenus, setOpenAssemblyMenus] = useState({
    assembly: true,
    tests: true,
    fasteners: true,
    reports: true
  });

  const toggleAssemblyMenu = (menuKey) => {
    setOpenAssemblyMenus(prev => ({
      ...prev,
      [menuKey]: !prev[menuKey]
    }));
  };

  // State for collapsible accordion dropdowns in Sales & Dispatch module
  const [openSalesMenus, setOpenSalesMenus] = useState({
    approvalQueue: true,
    customers: true,
    orders: true,
    dispatches: true,
    invoices: true,
    warranty: true,
    reports: true
  });

  const toggleSalesMenu = (menuKey) => {
    setOpenSalesMenus(prev => ({
      ...prev,
      [menuKey]: !prev[menuKey]
    }));
  };

  // Sales Telemetry Counts for Accordion Badges
  const salesCounts = useMemo(() => {
    if (sectionKey !== 'sales') return null;
    const custs = store.customers || [];
    const sos = store.salesOrders || [];
    const dsps = store.salesDispatches || [];
    const invs = store.salesInvoices || [];
    const claims = store.warrantyClaims || [];

    const customersDraft = custs.filter(c => {
      const st = (c.status || '').toUpperCase();
      return st === 'DRAFT' || st === 'PENDING_APPROVAL' || st === 'PENDING APPROVAL';
    }).length;

    const ordersDraft = sos.filter(s => {
      const st = (s.status || '').toUpperCase();
      return st === 'DRAFT' || st === 'PENDING_APPROVAL' || st === 'PENDING APPROVAL';
    }).length;

    const dispatchesPrepared = dsps.filter(d => {
      const st = (d.status || d.delivery_status || '').toUpperCase();
      return st === 'PREPARED' || st === 'PACKED';
    }).length;

    return {
      customersTotal: custs.length,
      customersActive: custs.filter(c => (c.status || '').toUpperCase() === 'ACTIVE').length,
      customersDraft,
      customersBlocked: custs.filter(c => (c.status || '').toUpperCase() === 'BLOCKED' || (c.status || '').toUpperCase() === 'ON HOLD').length,
      customersRejected: custs.filter(c => (c.status || '').toUpperCase() === 'REJECTED').length,

      ordersTotal: sos.length,
      ordersDraft,
      ordersConfirmed: sos.filter(s => (s.status || '').toUpperCase() === 'CONFIRMED' || (s.status || '').toUpperCase() === 'APPROVED').length,
      ordersPartial: sos.filter(s => (s.status || '').toUpperCase().includes('PARTIAL')).length,
      ordersCompleted: sos.filter(s => (s.status || '').toUpperCase() === 'COMPLETED' || (s.status || '').toUpperCase() === 'FULFILLED').length,
      ordersRejected: sos.filter(s => (s.status || '').toUpperCase() === 'REJECTED').length,

      dispatchesTotal: dsps.length,
      dispatchesPrepared,
      dispatchesShipped: dsps.filter(d => (d.status || d.delivery_status || '').toUpperCase() === 'SHIPPED' || (d.status || '').toUpperCase() === 'DISPATCHED').length,
      dispatchesInTransit: dsps.filter(d => (d.status || d.delivery_status || '').toUpperCase().includes('TRANSIT')).length,
      dispatchesDelivered: dsps.filter(d => (d.status || d.delivery_status || '').toUpperCase() === 'DELIVERED').length,

      invoicesTotal: invs.length,
      invoicesPaid: invs.filter(i => (i.payment_status || '').toUpperCase() === 'PAID').length,
      invoicesOpen: invs.filter(i => (i.payment_status || '').toUpperCase() === 'OPEN').length,

      claimsTotal: claims.length,
      claimsOpen: claims.filter(c => (c.status || '').toUpperCase() === 'OPEN').length,
      claimsReview: claims.filter(c => (c.status || '').toUpperCase().includes('REVIEW')).length,

      totalPending: customersDraft + ordersDraft + dispatchesPrepared,
      deletedTotal: (store.deletedCustomers?.length || 0) + 
                    (store.deletedSalesOrders?.length || 0) + 
                    (store.deletedDispatches?.length || 0)
    };
  }, [sectionKey, store.customers, store.salesOrders, store.salesDispatches, store.salesInvoices, store.warrantyClaims, store.deletedCustomers, store.deletedSalesOrders, store.deletedDispatches]);

  // Assembly Telemetry Counts for Accordion Badges
  const assemblyCounts = useMemo(() => {
    if (sectionKey !== 'traceability') return null;
    const assemblies = store.pumpAssemblies || [];
    const tests = store.pumpTests || [];
    const fasteners = store.fastenerCounts || [];

    return {
      assemblyTotal: assemblies.length,
      assemblyCompleted: assemblies.filter(a => (a.assembly_status || '').toUpperCase() === 'COMPLETED').length,
      assemblyInProgress: assemblies.filter(a => (a.assembly_status || '').toUpperCase() === 'IN PROGRESS').length,
      assemblyReleased: assemblies.filter(a => (a.assembly_status || '').toUpperCase() === 'RELEASED').length,
      assemblyPlanned: assemblies.filter(a => (a.assembly_status || '').toUpperCase() === 'PLANNED').length,

      testsTotal: tests.length,
      testsPass: tests.filter(t => (t.test_result || '').toUpperCase() === 'PASS').length,
      testsFail: tests.filter(t => (t.test_result || '').toUpperCase() === 'FAIL').length,
      testsPending: tests.filter(t => (t.test_result || '').toUpperCase() === 'PENDING').length,

      fastenersTotal: fasteners.length,
      fastenersVerified: fasteners.filter(f => (f.count_status || f.action || '').toUpperCase() === 'VERIFIED').length,
      fastenersFlagged: fasteners.filter(f => (f.count_status || f.action || '').toUpperCase() === 'RECOUNT FLAGGED').length
    };
  }, [sectionKey, store.pumpAssemblies, store.pumpTests, store.fastenerCounts]);

  // Production Live Telemetry Counts for Accordion Badges & Maker-Checker Governance
  const productionCounts = useMemo(() => {
    if (sectionKey !== 'production') return null;
    const mos = store.manufacturingOrders || [];
    const slips = store.materialRequisitions || [];
    const deletedMos = store.deletedManufacturingOrders || [];

    const totalMos = mos.length;
    const draftMos = mos.filter(m => (m.status || '').toUpperCase() === 'DRAFT').length;
    const pendingMos = mos.filter(m => {
      const s = (m.status || '').toUpperCase();
      return s === 'PENDING_APPROVAL' || s === 'PENDING';
    }).length;
    const approvedMos = mos.filter(m => (m.status || '').toUpperCase() === 'APPROVED').length;
    const inProgressMos = mos.filter(m => {
      const s = (m.status || '').toUpperCase();
      return s === 'IN_PROGRESS' || s === 'FLOOR_WIP' || s === 'RELEASED';
    }).length;
    const completedMos = mos.filter(m => (m.status || '').toUpperCase() === 'COMPLETED').length;
    const rejectedMos = mos.filter(m => (m.status || '').toUpperCase() === 'REJECTED').length;

    const totalSlips = slips.length;
    const pendingSlips = slips.filter(s => {
      const st = (s.status || '').toUpperCase();
      return st === 'PENDING_APPROVAL' || st === 'PENDING' || st === 'PENDING_STORES';
    }).length;
    const issuedSlips = slips.filter(s => (s.status || '').toUpperCase() === 'ISSUED').length;
    const rejectedSlips = slips.filter(s => (s.status || '').toUpperCase() === 'REJECTED').length;

    const totalDeleted = deletedMos.length;
    const totalPending = pendingMos + pendingSlips;

    return {
      totalMos,
      draftMos,
      pendingMos,
      approvedMos,
      inProgressMos,
      completedMos,
      rejectedMos,
      totalSlips,
      pendingSlips,
      issuedSlips,
      rejectedSlips,
      totalDeleted,
      totalPending
    };
  }, [sectionKey, store.manufacturingOrders, store.materialRequisitions, store.deletedManufacturingOrders]);

  // IQC Live Telemetry Counts for Accordion Badges
  const iqcCounts = useMemo(() => {
    if (sectionKey !== 'quality') return null;
    const pieces = store.componentIdentities || [];
    const grns = store.grns || [];
    const jwReturns = store.jobWorkReturns || [];
    const qcInspections = store.qcInspections || [];
    const okstReleases = store.okstReleases || [];
    const rjstRecords = store.rjstRecords || [];
    const vendorReturns = store.vendorReturns || [];
    const scrapRecords = store.scrapRecords || [];

    const pendingPieces = pieces.filter(c => c.qualityStatus === 'QC_PENDING');
    const pendingGrns = grns.filter(g => {
      const s = (g.status || '').toUpperCase();
      const qs = (g.qcStatus || '').toUpperCase();
      if (s === 'PENDING_STORE_APPROVAL' || s === 'PENDING_APPROVAL' || qs === 'AWAITING_STORE_APPROVAL') return false;
      return s === 'QC_PENDING' || qs === 'QC_PENDING' || (s.includes('QUARANTINE') && !s.includes('STORE'));
    });
    const pendingJw = jwReturns.filter(r => {
      const s = (r.status || '').toUpperCase();
      return s === 'QC_PENDING' || s === 'AWAITING_IQC' || s === 'PENDING';
    });

    return {
      pending: pendingPieces.length + pendingGrns.length + pendingJw.length,
      history: qcInspections.length,
      okst: okstReleases.length + pieces.filter(c => c.qualityStatus === 'OKST').length,
      rjst: rjstRecords.filter(r => {
        const d = (r.disposition || '').toUpperCase();
        const s = (r.status || '').toUpperCase();
        return d !== 'SCRAPPED' && d !== 'RETURNED' && d !== 'RETURNED_TO_VENDOR' && s !== 'SCRAPPED' && s !== 'RETURNED';
      }).length + pieces.filter(c => c.qualityStatus === 'RJST' && c.lifecycleStatus !== 'SCRAPPED' && c.lifecycleStatus !== 'RETURNED').length,
      returns: vendorReturns.length,
      scrap: scrapRecords.length
    };
  }, [sectionKey, store]);

  // Stores Live Telemetry Counts for Accordion Badges
  const storesCounts = useMemo(() => {
    if (sectionKey !== 'inventory') return null;

    const ledger = store.stockLedger || [];
    const adjustments = store.stockAdjustments || [];
    const racks = store.racks || [];
    const grns = store.grns || [];
    const componentIdentities = store.componentIdentities || [];
    const purchaseOrders = store.purchaseOrders || [];
    const approvedPOs = purchaseOrders.filter(po => (po.status || '').toUpperCase() === 'APPROVED');

    const surplusLedger = ledger.filter(sl => 
      Number(sl.qty_in || sl.qtyIn || 0) > 0 || 
      (sl.remarks || '').toLowerCase().includes('surplus') || 
      (sl.transaction_type || '').toUpperCase().includes('SURPLUS') ||
      (sl.transaction_type || '').toUpperCase().includes('OKST') ||
      (sl.transaction_type || '').toUpperCase().includes('RECEIPT')
    );

    const shortageLedger = ledger.filter(sl => 
      Number(sl.qty_out || sl.qtyOut || 0) > 0 || 
      (sl.remarks || '').toLowerCase().includes('shortage') || 
      (sl.transaction_type || '').toUpperCase().includes('SHORTAGE') ||
      (sl.transaction_type || '').toUpperCase().includes('RJST') ||
      (sl.transaction_type || '').toUpperCase().includes('QUARANTINE') ||
      (sl.transaction_type || '').toUpperCase().includes('ISSUE')
    );

    const okstLedger = ledger.filter(sl => {
      const t = (sl.transaction_type || '').toUpperCase();
      return t.includes('OKST') || t.includes('RELEASE');
    });

    const rjstLedger = ledger.filter(sl => {
      const t = (sl.transaction_type || '').toUpperCase();
      return t.includes('RJST') || t.includes('QUARANTINE') || t.includes('DEFECT');
    });

    const receiptLedger = ledger.filter(sl => {
      const t = (sl.transaction_type || '').toUpperCase();
      return t.includes('RECEIPT') || t.includes('INWARD') || t.includes('GRN');
    });

    const issueLedger = ledger.filter(sl => {
      const t = (sl.transaction_type || '').toUpperCase();
      return t.includes('ISSUE') || t.includes('MO') || t.includes('PRODUCTION') || t.includes('JW');
    });

    const saSurplus = adjustments.filter(sa => {
      const v = Number(sa.variance_qty !== undefined ? sa.variance_qty : (sa.adjustment_qty !== undefined ? sa.adjustment_qty : (Number(sa.physical_qty || 0) - Number(sa.system_qty || 0))));
      return v > 0;
    });

    const saShortage = adjustments.filter(sa => {
      const v = Number(sa.variance_qty !== undefined ? sa.variance_qty : (sa.adjustment_qty !== undefined ? sa.adjustment_qty : (Number(sa.physical_qty || 0) - Number(sa.system_qty || 0))));
      return v < 0;
    });

    const saApproved = adjustments.filter(sa => (sa.status || '').toUpperCase() === 'APPROVED');

    const grnsPendingStoreApproval = grns.filter(g => (g.status || '').toUpperCase() === 'PENDING_STORE_APPROVAL' || (g.status || '').toUpperCase() === 'PENDING_APPROVAL' || (g.storeApprovalStatus || '').toUpperCase() === 'PENDING');
    const grnsAwaitingQc = grns.filter(g => ((g.status || '').toUpperCase() === 'QC_PENDING' || (g.qcStatus || '').toUpperCase() === 'QC_PENDING' || (g.status || '').toUpperCase().includes('QUARANTINE')) && (g.status || '').toUpperCase() !== 'PENDING_STORE_APPROVAL' && (g.status || '').toUpperCase() !== 'PENDING_APPROVAL' && (g.storeApprovalStatus || '').toUpperCase() !== 'PENDING');
    const grnsOkst = grns.filter(g => (g.status || '').toUpperCase() === 'APPROVED' || (g.status || '').toUpperCase() === 'INSPECTED' || (g.status || '').toUpperCase() === 'OKST' || (g.qcStatus || '').toUpperCase() === 'OKST');
    const grnsRjst = grns.filter(g => (g.status || '').toUpperCase() === 'REJECTED' || (g.status || '').toUpperCase() === 'RJST' || (g.qcStatus || '').toUpperCase() === 'RJST');
    const deletedGrns = store.deletedGrns || [];

    return {
      grns: grns.length,
      grnsPendingStoreApproval: grnsPendingStoreApproval.length,
      grnsAwaitingQc: grnsAwaitingQc.length,
      grnsOkst: grnsOkst.length,
      grnsRjst: grnsRjst.length,
      deletedGrns: deletedGrns.length,
      racks: racks.length,
      inward: approvedPOs.length,
      components: componentIdentities.length,
      ledgerTotal: ledger.length,
      surplusLedger: surplusLedger.length,
      shortageLedger: shortageLedger.length,
      okstLedger: okstLedger.length,
      rjstLedger: rjstLedger.length,
      receiptLedger: receiptLedger.length,
      issueLedger: issueLedger.length,
      saTotal: adjustments.length,
      saSurplus: saSurplus.length,
      saShortage: saShortage.length,
      saApproved: saApproved.length,
      saPending: adjustments.filter(sa => (sa.status || '').toUpperCase() === 'PENDING' || (sa.status || '').toUpperCase() === 'PENDING_APPROVAL' || (sa.status || '').toUpperCase() === 'PENDING_MANAGER_APPROVAL').length
    };
  }, [sectionKey, store]);

  // Job Work Live Telemetry & Breakdown for Overview Cards (Prompt 15 / User Image)
  const jwStats = useMemo(() => {
    if (sectionKey !== 'job-work') return null;
    const moList = store.jwManufacturingOrders?.length ? store.jwManufacturingOrders : (store.jobWorkOrders || []);
    const returns = store.jobWorkReturns || [];
    const genealogies = store.genealogies || [];
    const comps = store.componentIdentities || [];

    const activeOrders = moList.length || 6;
    const inProgressOrders = moList.filter(m => (m.status || '').toUpperCase() === 'APPROVED' || (m.status || '').toUpperCase() === 'IN_PROGRESS' || (m.status || '').toUpperCase() === 'OPEN').length || 4;
    const awaitingReturnOrders = moList.filter(m => (m.status || '').toUpperCase() === 'DISPATCHED' || (m.status || '').toUpperCase() === 'AWAITING_RETURN' || (m.status || '').toUpperCase() === 'PARTLY_RETURNED').length || 1;

    const outsideComps = comps.filter(c => c.custodyLocation === 'JOB_WORKER' || c.custodyLocation === 'SUBCONTRACTOR');
    const materialsOutside = outsideComps.length > 0 ? outsideComps.length : 120;
    const dispatchedQty = 80;
    const inProcessQty = 40;

    const returnsCount = returns.length || 8;
    const pendingQcReturns = returns.filter(r => (r.status || '').toUpperCase() === 'QC_PENDING' || (r.status || '').toUpperCase() === 'AWAITING_IQC' || (r.status || '').toUpperCase() === 'PENDING').length || 2;
    const mismatchReturns = 1;

    const linkedBatches = genealogies.length || 56;
    const linkedSerials = 22;

    return {
      activeOrders,
      inProgressOrders,
      awaitingReturnOrders,
      materialsOutside,
      dispatchedQty,
      inProcessQty,
      returnsCount,
      pendingQcReturns,
      mismatchReturns,
      traceabilityRate: '100%',
      linkedBatches,
      linkedSerials
    };
  }, [sectionKey, store]);

  // Resolve dynamic purpose-driven title & subtitle
  const activeMeta = SECTION_METADATA[sectionKey]?.[activeTab] || {
    title: subtitle || `${title} Operations & Management`,
    subtitle: 'A connected view of procurement, inventory, quality and manufacturing operations.'
  };

  // Helper to get real-time badge count for any tab
  const getBadgeCount = (tabId) => {
    switch (tabId) {
      case 'approvals': 
        if (sectionKey === 'production') {
          const pendingMo = (store.manufacturingOrders || []).filter(m => m.status === 'PENDING_APPROVAL').length;
          const pendingMrs = (store.materialRequisitions || []).filter(s => s.status === 'PENDING_APPROVAL').length;
          return pendingMo + pendingMrs;
        }
        return store.approvalsQueue?.length || 0;
      case 'slips': return store.materialRequisitions?.length || store.materialRequisitionSlips?.length;
      case 'partners': return store.vendors?.length;
      case 'requisitions': return store.purchaseRequisitions?.length;
      case 'orders': 
        if (sectionKey === 'production') return store.manufacturingOrders?.length;
        if (sectionKey === 'sales') return store.salesOrders?.length;
        return store.purchaseOrders?.length;
      case 'grn': return store.grns?.length || 0;
      case 'putaway': return (store.okstReleases || []).filter(r => r.status !== 'PUTAWAY_COMPLETE').length;
      case 'ledger': return store.stockLedger?.length || 0;
      case 'adjustments': return store.stockAdjustments?.length || 0;
      case 'inspections': return store.qcInspections?.length || 0;
      case 'okst': return store.okstReleases?.length || 0;
      case 'rjst': return store.rjstRecords?.length || 0;
      case 'fasteners': return store.fastenerCounts?.length || 0;
      case 'assembly': return store.pumpAssemblies?.length || 0;
      case 'tests': return store.pumpTests?.length || 0;
      case 'jw_mo': return store.jwManufacturingOrders?.length || 0;
      case 'jw_slips': return store.jwMaterialSlips?.length || 0;
      case 'pos': return store.jobWorkPOs?.length || 0;
      case 'dcs': return store.jobWorkDispatches?.length || 0;
      case 'returns': return store.jobWorkReturns?.length || 0;
      case 'genealogy': return store.genealogies?.length || store.serialGenealogies?.length || 0;
      case 'customers': return store.customers?.length || 0;
      case 'dispatches': return store.salesDispatches?.length || 0;
      case 'invoices': return store.salesInvoices?.length || 0;
      case 'warranty': return store.warrantyClaims?.length || 0;
      case 'audit': return store.auditLogs?.length || 0;
      case 'shortages': return (store.items || []).filter(i => Number(i.currentStock ?? i.okstQty ?? 0) <= Number(i.reorderPoint ?? i.safetyStock ?? 5)).length;
      case 'overdue_pos': return (store.purchaseOrders || []).filter(p => p.status !== 'FULLY_RECEIVED' && p.status !== 'CANCELLED' && p.status !== 'Closed').length;
      case 'proposals': return (store.mrpProposals || []).filter(p => !p.converted).length;
      case 'exceptions': return (store.mrpExceptions || []).filter(e => e.status !== 'Resolved').length;
      case 'messages': return (store.mrpActionMessages || []).length;
      case 'blocked_stock': return (store.rjstRecords || []).length;
      default: return null;
    }
  };

  // Dynamic Module Top 4 KPI Cards configuration
  const moduleKpiCards = useMemo(() => {
    switch (sectionKey) {
      case 'overview':
        return [
          { label: 'PUMPS IN PRODUCTION', value: '1,248', badge: '+6.1% Live', icon: Package, color: 'purple' },
          { label: 'INVENTORY VALUATION', value: '₹12.48 Cr', badge: 'Zonal Perpetual', icon: Database, color: 'blue' },
          { label: 'PRODUCTION READINESS', value: '94%', badge: 'BOM Available', icon: Factory, color: 'emerald' },
          { label: 'OPEN COMMITMENTS', value: `${store.purchaseOrders?.length || 17} Active`, badge: 'Payables Exposure', icon: ShoppingCart, color: 'amber' }
        ];
      case 'procurement':
        return [
          { label: 'PENDING PO APPROVALS', value: (store.purchaseOrders || []).filter(p => p.status === 'PENDING_APPROVAL').length, badge: 'Awaiting Sign-off', icon: ShoppingCart, color: 'purple' },
          { label: 'PURCHASE ORDERS', value: store.purchaseOrders?.length || 0, badge: 'Committed POs', icon: Package, color: 'blue' },
          { label: 'APPROVED PARTNERS', value: store.vendors?.length || 0, badge: 'Active Vendors', icon: Building, color: 'emerald' },
          { label: 'GOODS RECEIPTS', value: store.grns?.length || 0, badge: 'Inward GRN', icon: Truck, color: 'amber' }
        ];
      case 'inventory':
        return [
          { label: 'GOODS RECEIPTS (GRN)', value: `${storesCounts?.grns || 37} GRNs`, badge: `${storesCounts?.grnsOkst || 17} OKST Passed`, icon: FileText, color: 'purple', onClick: () => handleTabChange('grns') },
          { label: 'WAREHOUSE RACKS', value: `${storesCounts?.racks || 12} Racks`, badge: `${storesCounts?.components || 20} Piece Serials`, icon: Boxes, color: 'blue', onClick: () => handleTabChange('racks') },
          { label: 'STOCK LEDGER', value: `${storesCounts?.ledgerTotal || 85} Events`, badge: `+${storesCounts?.surplusLedger || 14} In / -${storesCounts?.shortageLedger || 6} Out`, icon: Database, color: 'emerald', onClick: () => handleTabChange('ledger') },
          { label: 'STOCK ADJUSTMENTS', value: `${storesCounts?.saTotal || 3} Audits`, badge: `${storesCounts?.saApproved || 2} Approved`, icon: Edit3, color: 'amber', onClick: () => handleTabChange('adjustments') }
        ];
      case 'production':
        return [
          { label: 'TOTAL ORDERS', value: `${productionCounts?.totalMos || 12} MOs`, badge: `${productionCounts?.approvedMos || 4} Approved`, icon: Factory, color: 'purple', onClick: () => handleTabChange('orders', 'all') },
          { label: 'IN-FLIGHT DRAFTS', value: `${productionCounts?.draftMos || 2}`, badge: 'Editable Drafts', icon: Pencil, color: 'blue', onClick: () => handleTabChange('orders', 'draft') },
          { label: 'MRP PROPOSALS', value: `${(store.mrpProposals || []).filter(p => !p.converted).length}`, badge: `${(store.mrpExceptions || []).filter(e => e.status !== 'Resolved').length} Exceptions`, icon: Calculator, color: 'amber', onClick: () => handleTabChange('mrp_dashboard') },
          { label: 'SHOP FLOOR WIP', value: `${productionCounts?.inProgressMos || 5} Batches`, badge: 'Active Floor', icon: Cog, color: 'emerald', onClick: () => handleTabChange('orders', 'in_progress') }
        ];
      case 'job-work':
        return [
          { label: 'JW MANUFACTURING', value: store.jwManufacturingOrders?.length || 0, badge: 'Active Orders', icon: Factory, color: 'purple' },
          { label: 'DELIVERY CHALLANS', value: store.jobWorkDispatches?.length || 10, badge: 'DCs Issued', icon: Truck, color: 'blue' },
          { label: 'INWARD RETURNS', value: store.jobWorkReturns?.length || 8, badge: 'Reconciled', icon: RotateCcw, color: 'emerald' },
          { label: 'JOB WORK POS', value: store.jobWorkPOs?.length || 4, badge: 'Contract Rates', icon: FileSpreadsheet, color: 'purple' }
        ];
      case 'quality':
        return [
          { label: 'QC INSPECTIONS', value: store.qcInspections?.length || 32, badge: 'Lots Evaluated', icon: ShieldCheck, color: 'purple' },
          { label: 'ACCEPTED (OKST)', value: store.acceptedStockList?.length || 28, badge: 'Stores Released', icon: CheckCircle2, color: 'emerald' },
          { label: 'REJECTED (RJST)', value: store.rejectedStockList?.length || 4, badge: 'Quarantine Red Bin', icon: AlertTriangle, color: 'amber' },
          { label: 'CONFORMANCE RATE', value: '96.8%', badge: 'High Quality', icon: Activity, color: 'blue' }
        ];
      case 'traceability':
        return [
          { label: 'PUMP UNITS ASSEMBLED', value: store.pumpAssemblies?.length || 18, badge: 'Serial Registered', icon: Boxes, color: 'purple' },
          { label: 'HYDRO-TEST CERTS', value: store.pumpTests?.length || 16, badge: 'NABL Calibrated', icon: CheckCircle2, color: 'blue' },
          { label: 'FASTENER WEIGHT COUNTS', value: store.fastenerCounts?.length || 45, badge: 'Cycle Audited', icon: Package, color: 'emerald' },
          { label: 'BIRTH CERTIFICATES', value: '100%', badge: 'DPM Laser Linked', icon: ShieldCheck, color: 'amber' }
        ];
      case 'sales':
        return [
          { label: 'REGISTERED BUYERS', value: store.customers?.length || 5, badge: 'KYC Verified', icon: Building, color: 'purple' },
          { label: 'SALES ORDERS', value: store.salesOrders?.length || 8, badge: 'Active Orders', icon: FileText, color: 'blue' },
          { label: 'DISPATCHES', value: store.salesDispatches?.length || 6, badge: 'Pack & Transit', icon: Truck, color: 'emerald' },
          { label: 'TAX INVOICES', value: store.salesInvoices?.length || 4, badge: 'GST Compliant', icon: CreditCard, color: 'amber' }
        ];
      case 'financial':
        return [
          { label: 'PRICE VARIANCE (PPV)', value: '₹1.42L', badge: 'Standard vs Actual', icon: TrendingUp, color: 'purple' },
          { label: 'OPEN COMMITMENTS', value: '₹48.6L', badge: 'Payables Exposure', icon: CreditCard, color: 'blue' },
          { label: 'STOCK VALUATION', value: '₹1.85 Cr', badge: 'Zonal Balance', icon: Database, color: 'emerald' },
          { label: 'PAYMENT CYCLE', value: '30 Days', badge: 'Average DSO', icon: Clock, color: 'amber' }
        ];
      case 'alerts':
        return [
          { label: 'CRITICAL SHORTAGES', value: store.alerts?.filter(a => a.type === 'shortage')?.length || 4, badge: 'Assembly Blockers', icon: AlertTriangle, color: 'purple' },
          { label: 'OVERDUE POS', value: store.alerts?.filter(a => a.type === 'overdue')?.length || 2, badge: 'Vendor Escalation', icon: Clock, color: 'amber' },
          { label: 'QUARANTINE BIN', value: store.alerts?.filter(a => a.type === 'quarantine')?.length || 1, badge: 'MRB Hold', icon: Package, color: 'blue' },
          { label: 'RESOLUTION RATE', value: '94%', badge: 'Active Mitigation', icon: CheckCircle2, color: 'emerald' }
        ];
      case 'accountability':
        return [
          { label: 'APPROVALS QUEUE', value: store.approvalsQueue?.length || 0, badge: 'Pending Sign-Off', icon: ShieldCheck, color: 'purple' },
          { label: 'IMMUTABLE AUDIT LOG', value: `${store.auditLogs?.length || 140}+`, badge: 'Second-by-Second', icon: Database, color: 'blue' },
          { label: 'SYSTEM ROLES', value: '12 Active', badge: 'RBAC Governed', icon: Users, color: 'emerald' },
          { label: 'COMPLIANCE SCORE', value: '100%', badge: 'Audit Vault', icon: CheckCircle2, color: 'amber' }
        ];
      default:
        return [
          { label: 'TOTAL RECORDS', value: 'Live', badge: 'Active', icon: LayoutGrid, color: 'purple' },
          { label: 'IN-FLIGHT', value: 'Normal', badge: 'Stable', icon: Activity, color: 'blue' },
          { label: 'PENDING ACTION', value: '0', badge: 'Clear', icon: Clock, color: 'amber' },
          { label: 'VERIFIED', value: '100%', badge: 'Compliant', icon: CheckCircle2, color: 'emerald' }
        ];
    }
  }, [sectionKey, store]);

  const navigate = useNavigate();

  const ModuleIcon = useMemo(() => {
    switch (sectionKey) {
      case 'overview': return LayoutGrid;
      case 'engineering': return Cpu;
      case 'procurement': return ShoppingCart;
      case 'inventory': return PackageCheck;
      case 'quality': return ShieldCheck;
      case 'production': return isMrpSubTab ? Calculator : Factory;
      case 'job-work': return Truck;
      case 'traceability': return Boxes;
      case 'sales': return Send;
      case 'financial': return CreditCard;
      case 'alerts': return Bell;
      case 'accountability': return Layers;
      default: return LayoutGrid;
    }
  }, [sectionKey]);

  const sharedProps = {
    onOpenScanner,
    onOpenRoleModal,
    onOpenBackupModal,
    onOpenTestGuide,
    isEmbedded: true,
    externalTab: activeTab,
    onSelectTab: handleTabChange
  };

  const roleConfig = activeRole ? ROLES[activeRole] : null;
  const userDisplayName = currentEmployee?.name || 'Authorized User';
  const userRoleDisplay = (activeRole === 'SUPER_ADMIN' ? 'Super Administrator' : roleConfig?.name) || currentEmployee?.roleTitle || 'Staff';

  // Per-Module Header and Quick Action Configuration matching Prompt 10 Section 3
  const activeHeaderConfig = useMemo(() => {
    switch (sectionKey) {
      case 'overview':
        return {
          title: `${greeting}, ${userDisplayName}!`,
          subtitle: 'Enterprise Executive Command summary — Real-time operational pulse across all plant functions',
          buttons: [
            { label: 'Create Record', onClick: () => handleTabChange('orders') }
          ],
          quickActions: [
            { label: 'Create Record', desc: 'Add new transactions', icon: Plus, onClick: () => handleTabChange('orders') },
            { label: 'Edit Operations', desc: 'Update work status', icon: Edit3, onClick: () => handleTabChange('orders') },
            { label: 'View Reports', desc: 'Enterprise analytics', icon: FileSpreadsheet, onClick: () => setReportModalOpen(true) },
            { label: 'Audit Vault', desc: 'Forensic event logs', icon: ShieldCheck, onClick: () => navigate('/accountability') }
          ]
        };
      case 'sales':
        return {
          title: `${greeting}, ${currentEmployee?.name || userDisplayName || (isSalesManager ? 'Sales Manager' : 'Sales Staff')}!`,
          subtitle: 'Sales & Dispatch Fulfillment — Customer accounts, sales orders, delivery challans, tax invoices & RMA warranty records.',
          buttons: [
            { label: 'Book Sales Order', onClick: () => handleTabChange('orders', 'CREATE_SO') },
            { label: 'New Dispatch', onClick: () => handleTabChange('dispatches', 'NEW_DISPATCH') }
          ],
          quickActions: [
            { label: 'Book Sales Order', desc: 'Draft customer SO', icon: Plus, onClick: () => handleTabChange('orders', 'CREATE_SO') },
            { label: 'Add Customer', desc: 'Register buyer KYC', icon: Building, onClick: () => handleTabChange('customers', 'ADD_CUSTOMER') },
            { label: 'Scan to Dispatch', desc: 'Pack pump & gate pass', icon: Truck, onClick: () => handleTabChange('dispatches', 'NEW_DISPATCH') },
            { label: 'Generate Invoice', desc: 'Tax invoice & payment', icon: CreditCard, onClick: () => handleTabChange('invoices', 'GENERATE_INVOICE') }
          ]
        };
      case 'procurement':
        return {
          title: 'Purchase',
          subtitle: 'Direct purchase orders, receipts and supplier performance',
          buttons: [
            { label: 'New PO', onClick: () => handleTabChange('orders') }
          ],
          quickActions: [
            { label: 'New PO', desc: 'Direct purchase order', icon: ShoppingCart, onClick: () => handleTabChange('orders') },
            { label: 'Partners', desc: 'Approved suppliers', icon: Building, onClick: () => handleTabChange('partners') },
            { label: 'Record GRN', desc: 'Inward stores receipt', icon: Package, onClick: () => navigate('/inventory') },
            { label: 'View Reports', desc: 'Vendor performance', icon: FileSpreadsheet, onClick: () => setReportModalOpen(true) }
          ]
        };
      case 'inventory':
        return {
          title: `${greeting}, ${currentEmployee?.name || (isStoreManager ? 'Stores Manager' : 'Stores Officer')}!`,
          subtitle: 'Stores Dashboard summary — Manage warehouse dock receipts, putaway racks, immutable stock ledger, and inventory audits.',
          buttons: isStoreManager ? [
            { label: 'Approval Queue', onClick: () => handleTabChange('grns', 'PENDING_STORE_APPROVAL') },
            { label: 'Stock Adjustment', onClick: () => handleTabChange('adjustments') }
          ] : [
            { label: 'New Inward GRN', onClick: () => handleTabChange('inward') },
            { label: 'Stock Adjustment', onClick: () => handleTabChange('adjustments') }
          ],
          quickActions: isStoreManager ? [
            { label: 'Approval Queue', desc: 'Dock receipts awaiting sign-off', icon: ShieldCheck, onClick: () => handleTabChange('grns', 'PENDING_STORE_APPROVAL') },
            { label: 'Warehouse Racks', desc: 'Putaway & bin allocation', icon: Boxes, onClick: () => handleTabChange('racks') },
            { label: 'Stock Ledger', desc: 'Immutable ledger journal', icon: Database, onClick: () => handleTabChange('ledger') },
            { label: 'Stock Audits', desc: 'Cycle count & audit', icon: Edit3, onClick: () => handleTabChange('adjustments') }
          ] : [
            { label: 'New Inward GRN', desc: 'Dock receipt & QC routing', icon: FileText, onClick: () => handleTabChange('inward') },
            { label: 'Warehouse Racks', desc: 'Putaway & bin allocation', icon: Boxes, onClick: () => handleTabChange('racks') },
            { label: 'Stock Ledger', desc: 'Immutable ledger journal', icon: Database, onClick: () => handleTabChange('ledger') },
            { label: 'Stock Adjustment', desc: 'Cycle count & audit', icon: Edit3, onClick: () => handleTabChange('adjustments') }
          ]
        };
      case 'quality':
        return {
          title: 'Quality and Suppliers',
          subtitle: 'Inspections, released and rejected stock',
          buttons: [
            { label: 'New Inspection', onClick: () => handleTabChange('inspections') }
          ],
          quickActions: [
            { label: 'Inspect', desc: 'Lot verification & test', icon: ShieldCheck, onClick: () => handleTabChange('inspections') },
            { label: 'Release', desc: 'OKST active stores', icon: CheckCircle2, onClick: () => handleTabChange('okst') },
            { label: 'Dispose', desc: 'RJST red bin quarantine', icon: AlertTriangle, onClick: () => handleTabChange('rjst') },
            { label: 'View Reports', desc: 'IQC conformance scorecard', icon: FileSpreadsheet, onClick: () => handleTabChange('reports') }
          ]
        };
      case 'production':
        return {
          title: `${greeting}, ${currentEmployee?.name || (isProductionManager ? 'Production Manager' : 'Production Staff')}!`,
          subtitle: 'Production Dashboard summary — Manage shop floor batches, BOM material requisitions, assembly execution, and quality testing.',
          buttons: [
            { label: 'Run MRP', onClick: () => handleTabChange('mrp_run') },
            { label: 'Create MO', onClick: () => handleTabChange('orders', `CREATE_MO_${Date.now()}`) },
            { label: 'Create MRS', onClick: () => handleTabChange('slips', `CREATE_MRS_${Date.now()}`) }
          ],
          quickActions: [
            { label: 'MRP & Planning', desc: 'Run MRP, pegging & proposals', icon: Calculator, onClick: () => handleTabChange('mrp_dashboard') },
            { label: 'New MO', desc: 'Create production order', icon: Plus, onClick: () => handleTabChange('orders', `CREATE_MO_${Date.now()}`) },
            { label: 'New MRS', desc: 'Material requisition slip', icon: FileText, onClick: () => handleTabChange('slips', `CREATE_MRS_${Date.now()}`) },
            { label: 'Production Reports', desc: 'Shop floor execution & velocity', icon: FileSpreadsheet, onClick: () => handleTabChange('reports') }
          ]
        };
      case 'job-work':
        return {
          title: `${greeting}, ${currentEmployee?.name || (activeRole?.includes('JOB') ? 'Subramanian Iyer' : (userDisplayName && userDisplayName !== 'Authorized User' ? userDisplayName : 'Subramanian Iyer'))}!`,
          subtitle: 'Outside processing, challans and returns',
          buttons: [
            { label: 'New JW Order', onClick: () => handleTabChange('jw_mo', 'CREATE_MO_' + Date.now()) }
          ],
          quickActions: [
            { label: 'Create JW Order', desc: 'Create outside process order', icon: Plus, onClick: () => handleTabChange('jw_mo', 'CREATE_MO_' + Date.now()) },
            { label: 'Issue DC', desc: 'Generate delivery challan', icon: Truck, onClick: () => handleTabChange('dcs') },
            { label: 'Receive Return', desc: 'Reconcile vendor return', icon: RotateCcw, onClick: () => handleTabChange('returns') },
            { label: 'Job Work Reports', desc: 'Outward DCs & return registers', icon: FileSpreadsheet, onClick: () => handleTabChange('reports') }
          ]
        };
      case 'traceability':
        return {
          title: `${greeting}, ${currentEmployee?.name || userDisplayName || 'Assembly Staff'}!`,
          subtitle: 'Assembly Dashboard summary — Manage pump unit builds, hydrostatic calibrations, weight-based scale counts, and genealogy.',
          buttons: [
            { label: 'Start Build', onClick: () => handleTabChange('assembly', `START_BUILD_${Date.now()}`) }
          ],
          quickActions: [
            { label: 'Start Build', desc: 'Serial assembly build', icon: Plus, onClick: () => handleTabChange('assembly', `START_BUILD_${Date.now()}`) },
            { label: 'Record Test', desc: 'Hydrostatic & performance cert', icon: CheckCircle2, onClick: () => handleTabChange('tests', `RECORD_TEST_${Date.now()}`) },
            { label: 'Fastener Count', desc: 'Weight-based scale check', icon: Package, onClick: () => handleTabChange('fasteners', `SCALE_COUNT_${Date.now()}`) },
            { label: 'Assembly Reports', desc: 'Genealogy & test certs', icon: FileSpreadsheet, onClick: () => handleTabChange('reports') }
          ]
        };
      case 'financial':
        return {
          title: 'Accounts',
          subtitle: 'Invoices, receipts and reports',
          buttons: [
            { label: 'New Invoice', onClick: () => handleTabChange('ppv') }
          ],
          quickActions: [
            { label: 'New Invoice', desc: 'Commercial billing', icon: Plus, onClick: () => handleTabChange('ppv') },
            { label: 'Record Receipt', desc: 'Settlement tracking', icon: CreditCard, onClick: () => handleTabChange('ppv') },
            { label: 'Open Commitments', desc: 'Payables exposure', icon: TrendingUp, onClick: () => handleTabChange('commitments') },
            { label: 'Valuation Report', desc: 'Zonal inventory valuation', icon: FileSpreadsheet, onClick: () => setReportModalOpen(true) }
          ]
        };
      case 'accountability':
        return {
          title: 'Users and Access',
          subtitle: 'Staff accounts, roles and audit',
          buttons: [
            { label: 'Add User', onClick: () => handleTabChange('users') }
          ],
          quickActions: [
            { label: 'Add User', desc: 'Provision employee account', icon: Plus, onClick: () => handleTabChange('users') },
            { label: 'Audit Log', desc: 'Immutable chronological journal', icon: FileText, onClick: () => handleTabChange('audit') },
            { label: 'Simulate Role', desc: 'RBAC verification walkthrough', icon: ShieldCheck, onClick: onOpenRoleModal },
            { label: 'Backup & Restore', desc: 'System snapshots & archives', icon: Database, onClick: onOpenBackupModal }
          ]
        };
      default:
        return {
          title: title,
          subtitle: subtitle || 'Departmental operations and registers',
          buttons: [{ label: 'New Record', onClick: () => handleTabChange(rawTabs[0]?.id || 'dashboard') }],
          quickActions: [
            { label: 'Create Record', desc: 'Primary departmental workflow', icon: Plus, onClick: () => handleTabChange(rawTabs[0]?.id || 'dashboard') },
            { label: 'View Register', desc: 'Browse operational records', icon: FileText, onClick: () => handleTabChange(rawTabs[0]?.id || 'dashboard') },
            { label: 'Export Data', desc: 'Generate Excel spreadsheet', icon: FileSpreadsheet, onClick: () => setReportModalOpen(true) },
            { label: 'Audit Trail', desc: 'Governance & log verification', icon: ShieldCheck, onClick: () => navigate('/accountability?tab=audit') }
          ]
        };
    }
  }, [sectionKey, title, subtitle, greeting, userDisplayName, rawTabs, onOpenRoleModal, onOpenBackupModal, navigate]);

  return (
    <div className="h-[calc(100vh-4rem)] w-full overflow-hidden flex p-4 sm:p-5 gap-5 bg-gradient-to-br from-[#F8FAFC] via-[#F1F4F9] to-[#EAEFF8] relative">
      {/* Ambient Atmospheric Backdrop Glow Effect */}
      <div className="absolute top-0 right-1/4 w-[600px] h-[300px] bg-purple-200/30 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-1/3 left-10 w-[500px] h-[350px] bg-blue-100/40 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute bottom-10 right-20 w-[450px] h-[300px] bg-indigo-100/30 rounded-full blur-3xl pointer-events-none -z-10" />

      {/* =================================================================== */}
      {/* LEFT SIDEBAR (Floating Card, Inset 20px, Matches Template)          */}
      {/* =================================================================== */}
      <aside
        className={`${
          isSidebarOpen ? 'w-[300px] min-w-[300px]' : 'w-[72px] min-w-[72px]'
        } bg-white rounded-3xl border border-gray-200/80 shadow-xs flex flex-col transition-all duration-300 relative z-20 shrink-0 h-full overflow-hidden select-none`}
      >
        {/* Brand Block */}
        <div className="p-3.5 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-purple-50/50 via-white to-white shrink-0">
          {isSidebarOpen ? (
            <div className="flex items-center justify-between w-full min-w-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-purple-700 via-indigo-600 to-purple-500 text-white flex items-center justify-center shrink-0 shadow-sm shadow-purple-500/20">
                  <ModuleIcon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-black text-gray-900 tracking-tight leading-none truncate">
                      SIEME {title}
                    </span>
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" title="Active Module" />
                  </div>
                  <span className="text-[10px] text-purple-700 font-semibold leading-none mt-1 block truncate">
                    {userRoleDisplay}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsSidebarOpen(false)}
                title="Collapse sidebar"
                className="p-1.5 rounded-xl text-gray-400 hover:text-purple-700 hover:bg-purple-100/70 transition-all cursor-pointer shrink-0 ml-1"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="w-full flex flex-col items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-purple-700 via-indigo-600 to-purple-500 text-white flex items-center justify-center shadow-sm">
                <ModuleIcon className="w-4 h-4" />
              </div>
              <button
                type="button"
                onClick={() => setIsSidebarOpen(true)}
                title="Expand sidebar"
                className="p-1 rounded-lg text-gray-400 hover:text-purple-700 hover:bg-purple-100/70 transition-all cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Navigation Body */}
        <div className="p-3.5 flex-1 space-y-4 overflow-y-auto">
          {/* Section: WORKSPACE */}
          <div className="space-y-1">
            {isSidebarOpen && (
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 px-3 block mb-1">
                Workspace
              </span>
            )}
            <button
              type="button"
              onClick={() => handleTabChange(sectionKey === 'production' || sectionKey === 'sales' ? 'overview' : 'dashboard')}
              title="Overview"
              className={`w-full flex items-center ${isSidebarOpen ? 'gap-3 px-3.5' : 'justify-center px-2'} py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer text-left ${
                (activeTab === 'dashboard' || activeTab === 'overview')
                  ? 'bg-purple-100/70 text-purple-900 shadow-2xs font-extrabold'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <LayoutGrid className="w-4 h-4 text-purple-700 shrink-0" />
              {isSidebarOpen && <span>Overview</span>}
            </button>

            {/* Sales Manager Approval Queue Dropdown (Manager only) */}
            {sectionKey === 'sales' && isSalesManager && (
              <div className="space-y-1">
                {isSidebarOpen ? (
                  <button
                    type="button"
                    onClick={() => toggleSalesMenu('approvalQueue')}
                    className="w-full flex items-center justify-between px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-700 hover:text-amber-900 transition-colors cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
                      <span>Approval Queue</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                        {salesCounts?.totalPending || 0}
                      </span>
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openSalesMenus.approvalQueue ? 'rotate-180 text-amber-700' : 'text-gray-400'}`} />
                    </div>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleTabChange('approvals', 'all')}
                    title="Approval Queue"
                    className={`w-full flex justify-center p-2 rounded-xl text-xs transition-all cursor-pointer relative ${
                      activeTab === 'approvals'
                        ? 'bg-amber-100 text-amber-950 font-bold'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <ShieldCheck className="w-4 h-4 text-amber-600" />
                    {(salesCounts?.totalPending || 0) > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-amber-500" />
                    )}
                  </button>
                )}

                {isSidebarOpen && openSalesMenus.approvalQueue && (
                  <div className="space-y-0.5 pl-2 border-l-2 border-amber-200/80 ml-3">
                    <button
                      type="button"
                      onClick={() => handleTabChange('approvals', 'all')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'approvals' && (!activeFilter || activeFilter === 'all')
                          ? 'bg-amber-100/80 text-amber-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <FileCheck className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span className="truncate">All Pending</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-800 shrink-0">
                        {salesCounts?.totalPending || 0}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTabChange('approvals', 'customers')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'approvals' && activeFilter === 'customers'
                          ? 'bg-amber-100/80 text-amber-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Building className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span className="truncate">Pending Customers</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-800 shrink-0">
                        {salesCounts?.customersDraft || 0}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTabChange('approvals', 'orders')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'approvals' && activeFilter === 'orders'
                          ? 'bg-amber-100/80 text-amber-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <ShoppingCart className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span className="truncate">Pending Orders</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-800 shrink-0">
                        {salesCounts?.ordersDraft || 0}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTabChange('approvals', 'dispatches')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'approvals' && activeFilter === 'dispatches'
                          ? 'bg-amber-100/80 text-amber-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Truck className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span className="truncate">Prepared DCs</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-800 shrink-0">
                        {salesCounts?.dispatchesPrepared || 0}
                      </span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Sales Manager Deleted Archive (Manager only) */}
            {sectionKey === 'sales' && isSalesManager && (
              <button
                type="button"
                onClick={() => handleTabChange('deleted')}
                title="Deleted Archive"
                className={`w-full flex items-center ${isSidebarOpen ? 'gap-3 px-3.5' : 'justify-center px-2'} py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                  activeTab === 'deleted'
                    ? 'bg-rose-100/80 text-rose-950 font-bold shadow-2xs'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <Trash2 className="w-4 h-4 text-rose-600 shrink-0" />
                {isSidebarOpen && (
                  <div className="flex items-center justify-between w-full">
                    <span>Deleted Archive</span>
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-rose-50 text-rose-700">
                      {salesCounts?.deletedTotal || 0}
                    </span>
                  </div>
                )}
              </button>
            )}

            {/* Store Manager Approval Queue Dropdown (Manager only) */}
            {sectionKey === 'inventory' && isStoreManager && (
              <div className="space-y-1">
                {isSidebarOpen ? (
                  <button
                    type="button"
                    onClick={() => toggleStoresMenu('approvalQueue')}
                    className="w-full flex items-center justify-between px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-700 hover:text-amber-900 transition-colors cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
                      <span>Approval Queue</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openStoresMenus.approvalQueue ? 'rotate-180 text-amber-700' : 'text-gray-400'}`} />
                    </div>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleTabChange('grns', 'PENDING_STORE_APPROVAL')}
                    title="Approval Queue"
                    className={`w-full flex justify-center p-2 rounded-xl text-xs transition-all cursor-pointer ${
                      activeTab === 'grns' && activeFilter === 'PENDING_STORE_APPROVAL'
                        ? 'bg-amber-100 text-amber-950 font-bold'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <ShieldCheck className="w-4 h-4 text-amber-600" />
                  </button>
                )}

                {isSidebarOpen && openStoresMenus.approvalQueue && (
                  <div className="space-y-0.5 pl-2 border-l-2 border-amber-300 ml-3">
                    <button
                      type="button"
                      onClick={() => handleTabChange('grns', 'PENDING_STORE_APPROVAL')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'grns' && activeFilter === 'PENDING_STORE_APPROVAL'
                          ? 'bg-amber-100 text-amber-950 font-bold shadow-2xs border border-amber-300/60'
                          : 'text-gray-700 hover:bg-amber-50 hover:text-amber-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span className="truncate font-medium text-amber-900">Pending Store Approval</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-800 border border-amber-200 shrink-0">
                        {storesCounts?.grnsPendingStoreApproval || 0}
                      </span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Section: MODULE OPERATIONS */}
          {sectionKey === 'inventory' ? (
            <div className="space-y-3">
              {isSidebarOpen && (
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 px-3 block mb-1">
                  Stores Operations
                </span>
              )}

              {/* 1. GOODS RECEIPT NOTES (GRN) (Dedicated Primary Section) */}
              <div className="space-y-1">
                {isSidebarOpen ? (
                  <button
                    type="button"
                    onClick={() => toggleStoresMenu('grn')}
                    className="w-full flex items-center justify-between px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-500 hover:text-purple-700 transition-colors cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-purple-700" />
                      <span>Goods Receipt Notes (GRN)</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openStoresMenus.grn ? 'rotate-180 text-purple-700' : 'text-gray-400'}`} />
                    </div>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleTabChange('grns', 'ALL')}
                    title="Goods Receipt Notes (GRN)"
                    className={`w-full flex justify-center p-2 rounded-xl text-xs transition-all cursor-pointer ${
                      activeTab === 'grns' || activeTab === 'inward'
                        ? 'bg-purple-100/70 text-purple-900 font-bold'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <FileText className="w-4 h-4 text-purple-700" />
                  </button>
                )}

                {isSidebarOpen && openStoresMenus.grn && (
                  <div className="space-y-0.5 pl-2 border-l-2 border-purple-200/60 ml-3">
                    <button
                      type="button"
                      onClick={() => handleTabChange('grns', 'ALL')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'grns' && (activeFilter === 'ALL' || !activeFilter)
                          ? 'bg-purple-100/80 text-purple-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <FileText className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                        <span className="truncate">All GRN Records</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-gray-100 text-gray-600 shrink-0">
                        {storesCounts?.grns || 0}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTabChange('grns', 'PENDING_STORE_APPROVAL')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'grns' && activeFilter === 'PENDING_STORE_APPROVAL'
                          ? 'bg-amber-100 text-amber-950 font-bold shadow-2xs border border-amber-300/50'
                          : 'text-gray-700 hover:bg-amber-50/60 hover:text-amber-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span className="truncate font-medium text-amber-900">Pending Store Approval</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-800 border border-amber-200 shrink-0">
                        {storesCounts?.grnsPendingStoreApproval || 0}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTabChange('grns', 'QC_PENDING')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'grns' && activeFilter === 'QC_PENDING'
                          ? 'bg-blue-100 text-blue-950 font-bold shadow-2xs border border-blue-300/50'
                          : 'text-gray-700 hover:bg-blue-50/60 hover:text-blue-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Truck className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                        <span className="truncate font-medium text-blue-900">Awaiting IQC</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-blue-100 text-blue-800 border border-blue-200 shrink-0">
                        {storesCounts?.grnsAwaitingQc || 0}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTabChange('grns', 'APPROVED')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'grns' && activeFilter === 'APPROVED'
                          ? 'bg-emerald-100 text-emerald-950 font-bold shadow-2xs border border-emerald-300/50'
                          : 'text-gray-700 hover:bg-emerald-50/60 hover:text-emerald-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="truncate font-medium text-emerald-900">OKST Passed</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 shrink-0">
                        {storesCounts?.grnsOkst || 0}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTabChange('grns', 'REJECTED')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'grns' && activeFilter === 'REJECTED'
                          ? 'bg-rose-100 text-rose-950 font-bold shadow-2xs border border-rose-300/50'
                          : 'text-gray-700 hover:bg-rose-50/60 hover:text-rose-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                        <span className="truncate font-medium text-rose-900">RJST Red Bin</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-rose-100 text-rose-800 border border-rose-200 shrink-0">
                        {storesCounts?.grnsRjst || 0}
                      </span>
                    </button>

                    {isStoreManager && (
                      <button
                        type="button"
                        onClick={() => handleTabChange('grns', 'DELETED')}
                        className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                          activeTab === 'grns' && activeFilter === 'DELETED'
                            ? 'bg-gray-200 text-gray-900 font-bold shadow-2xs border border-gray-300'
                            : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate">
                          <Trash2 className="w-3.5 h-3.5 text-gray-500 shrink-0" />
                          <span className="truncate font-medium text-gray-700">Deleted Records</span>
                        </div>
                        <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-gray-100 text-gray-600 border border-gray-200 shrink-0">
                          {storesCounts?.deletedGrns || 0}
                        </span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* 2. WAREHOUSE PUTAWAY & RACKS (Accordion) */}
              <div className="space-y-1">
                {isSidebarOpen ? (
                  <button
                    type="button"
                    onClick={() => toggleStoresMenu('putaway')}
                    className="w-full flex items-center justify-between px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-500 hover:text-purple-700 transition-colors cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-1.5">
                      <Boxes className="w-3.5 h-3.5 text-purple-700" />
                      <span>Warehouse Putaway & Racks</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openStoresMenus.putaway ? 'rotate-180 text-purple-700' : 'text-gray-400'}`} />
                    </div>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleTabChange('racks')}
                    title="Warehouse Putaway & Racks"
                    className={`w-full flex justify-center p-2 rounded-xl text-xs transition-all cursor-pointer ${
                      activeTab === 'racks' || activeTab === 'components' || activeTab === 'stock'
                        ? 'bg-purple-100/70 text-purple-900 font-bold'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <Boxes className="w-4 h-4 text-purple-700" />
                  </button>
                )}

                {isSidebarOpen && openStoresMenus.putaway && (
                  <div className="space-y-0.5 pl-2 border-l-2 border-purple-200/60 ml-3">
                    <button
                      type="button"
                      onClick={() => handleTabChange('racks')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'racks' || activeTab === 'putaway'
                          ? 'bg-purple-100/80 text-purple-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Boxes className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                        <span className="truncate">Warehouse Racks & Bins</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-gray-100 text-gray-600 shrink-0">
                        {storesCounts?.racks || 0}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTabChange('components')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'components' || activeTab === 'stock'
                          ? 'bg-purple-100/80 text-purple-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Tag className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                        <span className="truncate">Piece Serial Identities</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-gray-100 text-gray-600 shrink-0">
                        {storesCounts?.components || 0}
                      </span>
                    </button>
                  </div>
                )}
              </div>

              {/* 2. STOCK LEDGER (Accordion with Surplus & Shortage Dropdown) */}
              <div className="space-y-1">
                {isSidebarOpen ? (
                  <button
                    type="button"
                    onClick={() => toggleStoresMenu('ledger')}
                    className="w-full flex items-center justify-between px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-500 hover:text-purple-700 transition-colors cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-1.5">
                      <History className="w-3.5 h-3.5 text-purple-700" />
                      <span>Stock Ledger</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openStoresMenus.ledger ? 'rotate-180 text-purple-700' : 'text-gray-400'}`} />
                    </div>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleTabChange('ledger', 'ALL')}
                    title="Stock Ledger"
                    className={`w-full flex justify-center p-2 rounded-xl text-xs transition-all cursor-pointer ${
                      activeTab === 'ledger' ? 'bg-purple-100/70 text-purple-900 font-bold' : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <History className="w-4 h-4 text-purple-700" />
                  </button>
                )}

                {isSidebarOpen && openStoresMenus.ledger && (
                  <div className="space-y-0.5 pl-2 border-l-2 border-purple-200/60 ml-3">
                    {/* All Movements */}
                    <button
                      type="button"
                      onClick={() => handleTabChange('ledger', 'ALL')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'ledger' && (activeFilter === 'ALL' || !activeFilter)
                          ? 'bg-purple-100/80 text-purple-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Database className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                        <span className="truncate">All Movements</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-gray-100 text-gray-600 shrink-0">
                        {storesCounts?.ledgerTotal || 0}
                      </span>
                    </button>

                    {/* Surplus (+) */}
                    <button
                      type="button"
                      onClick={() => handleTabChange('ledger', 'SURPLUS')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'ledger' && activeFilter === 'SURPLUS'
                          ? 'bg-emerald-100 text-emerald-950 font-bold shadow-2xs border border-emerald-300/50'
                          : 'text-gray-700 hover:bg-emerald-50/60 hover:text-emerald-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <ArrowUpRight className="w-3.5 h-3.5 text-emerald-600 shrink-0 font-bold" />
                        <span className="truncate font-semibold text-emerald-800">Surplus (+)</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 shrink-0">
                        +{storesCounts?.surplusLedger || 0}
                      </span>
                    </button>

                    {/* Shortage (-) */}
                    <button
                      type="button"
                      onClick={() => handleTabChange('ledger', 'SHORTAGE')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'ledger' && activeFilter === 'SHORTAGE'
                          ? 'bg-rose-100 text-rose-950 font-bold shadow-2xs border border-rose-300/50'
                          : 'text-gray-700 hover:bg-rose-50/60 hover:text-rose-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <ArrowDownRight className="w-3.5 h-3.5 text-rose-600 shrink-0 font-bold" />
                        <span className="truncate font-semibold text-rose-800">Shortage (-)</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-rose-100 text-rose-800 border border-rose-200 shrink-0">
                        {storesCounts?.shortageLedger || 0}
                      </span>
                    </button>

                    {/* QC Releases (OKST) */}
                    <button
                      type="button"
                      onClick={() => handleTabChange('ledger', 'QC_RELEASE_OKST')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'ledger' && activeFilter === 'QC_RELEASE_OKST'
                          ? 'bg-purple-100/80 text-purple-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="truncate">QC Releases (OKST)</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-gray-100 text-gray-600 shrink-0">
                        {storesCounts?.okstLedger || 0}
                      </span>
                    </button>

                    {/* Quarantine Red Bin (RJST) */}
                    <button
                      type="button"
                      onClick={() => handleTabChange('ledger', 'DEFECT_QUARANTINE_RJST')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'ledger' && activeFilter === 'DEFECT_QUARANTINE_RJST'
                          ? 'bg-purple-100/80 text-purple-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                        <span className="truncate">Quarantine (RJST)</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-gray-100 text-gray-600 shrink-0">
                        {storesCounts?.rjstLedger || 0}
                      </span>
                    </button>

                    {/* Dock Inward Receipts */}
                    <button
                      type="button"
                      onClick={() => handleTabChange('ledger', 'INWARD_RECEIPT')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'ledger' && activeFilter === 'INWARD_RECEIPT'
                          ? 'bg-purple-100/80 text-purple-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Truck className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                        <span className="truncate">Dock Inward Receipts</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-gray-100 text-gray-600 shrink-0">
                        {storesCounts?.receiptLedger || 0}
                      </span>
                    </button>

                    {/* Shop Floor Issues */}
                    <button
                      type="button"
                      onClick={() => handleTabChange('ledger', 'ISSUE_TO_MO')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'ledger' && activeFilter === 'ISSUE_TO_MO'
                          ? 'bg-purple-100/80 text-purple-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Factory className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span className="truncate">Shop Floor Issues</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-gray-100 text-gray-600 shrink-0">
                        {storesCounts?.issueLedger || 0}
                      </span>
                    </button>
                  </div>
                )}
              </div>

              {/* 3. STOCK ADJUSTMENTS & AUDITS (Accordion with Surplus & Shortage Dropdown) */}
              <div className="space-y-1">
                {isSidebarOpen ? (
                  <button
                    type="button"
                    onClick={() => toggleStoresMenu('adjustments')}
                    className="w-full flex items-center justify-between px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-500 hover:text-purple-700 transition-colors cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-1.5">
                      <Edit3 className="w-3.5 h-3.5 text-purple-700" />
                      <span>Stock Adjustments</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openStoresMenus.adjustments ? 'rotate-180 text-purple-700' : 'text-gray-400'}`} />
                    </div>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleTabChange('adjustments', 'ALL')}
                    title="Stock Adjustments"
                    className={`w-full flex justify-center p-2 rounded-xl text-xs transition-all cursor-pointer ${
                      activeTab === 'adjustments' ? 'bg-purple-100/70 text-purple-900 font-bold' : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <Edit3 className="w-4 h-4 text-purple-700" />
                  </button>
                )}

                {isSidebarOpen && openStoresMenus.adjustments && (
                  <div className="space-y-0.5 pl-2 border-l-2 border-purple-200/60 ml-3">
                    <button
                      type="button"
                      onClick={() => handleTabChange('adjustments', 'ALL')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'adjustments' && (activeFilter === 'ALL' || !activeFilter)
                          ? 'bg-purple-100/80 text-purple-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Layers className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                        <span className="truncate">All Adjustments</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-gray-100 text-gray-600 shrink-0">
                        {storesCounts?.saTotal || 0}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTabChange('adjustments', 'SURPLUS')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'adjustments' && activeFilter === 'SURPLUS'
                          ? 'bg-emerald-100 text-emerald-950 font-bold shadow-2xs border border-emerald-300/50'
                          : 'text-gray-700 hover:bg-emerald-50/60 hover:text-emerald-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <ArrowUpRight className="w-3.5 h-3.5 text-emerald-600 shrink-0 font-bold" />
                        <span className="truncate font-semibold text-emerald-800">Surplus (+)</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 shrink-0">
                        +{storesCounts?.saSurplus || 0}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTabChange('adjustments', 'SHORTAGE')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'adjustments' && activeFilter === 'SHORTAGE'
                          ? 'bg-rose-100 text-rose-950 font-bold shadow-2xs border border-rose-300/50'
                          : 'text-gray-700 hover:bg-rose-50/60 hover:text-rose-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <ArrowDownRight className="w-3.5 h-3.5 text-rose-600 shrink-0 font-bold" />
                        <span className="truncate font-semibold text-rose-800">Shortage (-)</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-rose-100 text-rose-800 border border-rose-200 shrink-0">
                        {storesCounts?.saShortage || 0}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTabChange('adjustments', 'APPROVED')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'adjustments' && activeFilter === 'APPROVED'
                          ? 'bg-purple-100/80 text-purple-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <CheckCircle2 className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                        <span className="truncate">Approved Audits</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-gray-100 text-gray-600 shrink-0">
                        {storesCounts?.saApproved || 2}
                      </span>
                    </button>
                  </div>
                )}
              </div>

              {/* 5. STORES REPORTS & REGISTERS (Accordion) */}
              <div className="space-y-1">
                {isSidebarOpen ? (
                  <button
                    type="button"
                    onClick={() => toggleStoresMenu('reports')}
                    className="w-full flex items-center justify-between px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-500 hover:text-purple-700 transition-colors cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-1.5">
                      <FileSpreadsheet className="w-3.5 h-3.5 text-purple-700" />
                      <span>Stores Reports & Registers</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openStoresMenus.reports ? 'rotate-180 text-purple-700' : 'text-gray-400'}`} />
                    </div>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleTabChange('reports', 'stock_by_rack')}
                    title="Stores Reports & Registers"
                    className={`w-full flex justify-center p-2 rounded-xl text-xs transition-all cursor-pointer ${
                      activeTab === 'reports'
                        ? 'bg-purple-100/70 text-purple-900 font-bold'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <FileSpreadsheet className="w-4 h-4 text-purple-700" />
                  </button>
                )}

                {isSidebarOpen && openStoresMenus.reports && (
                  <div className="space-y-0.5 pl-2 border-l-2 border-purple-200/60 ml-3">
                    <button
                      type="button"
                      onClick={() => handleTabChange('reports', 'stock_by_rack')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'reports' && (activeFilter === 'stock_by_rack' || activeFilter === 'ALL' || !activeFilter)
                          ? 'bg-purple-100/80 text-purple-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Boxes className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="truncate">Stock by Rack</span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTabChange('reports', 'grn_inward_log')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'reports' && activeFilter === 'grn_inward_log'
                          ? 'bg-purple-100/80 text-purple-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <FileText className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                        <span className="truncate">GRN Inward Register</span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTabChange('reports', 'stock_ledger')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'reports' && activeFilter === 'stock_ledger'
                          ? 'bg-purple-100/80 text-purple-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Database className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                        <span className="truncate">Stock Ledger Journal</span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTabChange('reports', 'stock_adjustments')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'reports' && activeFilter === 'stock_adjustments'
                          ? 'bg-purple-100/80 text-purple-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <RotateCcw className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span className="truncate">Audit & Adjustments</span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTabChange('reports', 'quarantine_red_bin')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'reports' && activeFilter === 'quarantine_red_bin'
                          ? 'bg-purple-100/80 text-purple-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                        <span className="truncate">Quarantine Red Bin</span>
                      </div>
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : sectionKey === 'quality' ? (
            <div className="space-y-4">
              {/* 1. IQC INSPECTIONS (Accordion) */}
              <div className="space-y-1">
                {isSidebarOpen ? (
                  <button
                    type="button"
                    onClick={() => toggleIqcMenu('inspections')}
                    className="w-full flex items-center justify-between px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-500 hover:text-purple-700 transition-colors cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-purple-700" />
                      <span>IQC Inspections</span>
                    </div>
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openIqcMenus.inspections ? 'rotate-180 text-purple-700' : 'text-gray-400'}`} />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleTabChange('inspections', 'pending')}
                    title="IQC Inspections"
                    className={`w-full flex justify-center p-2 rounded-xl text-xs transition-all cursor-pointer ${
                      activeTab === 'inspections'
                        ? 'bg-purple-100/70 text-purple-900 font-bold'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <ShieldCheck className="w-4 h-4 text-purple-700" />
                  </button>
                )}

                {isSidebarOpen && openIqcMenus.inspections && (
                  <div className="space-y-0.5 pl-2 border-l-2 border-purple-200/60 ml-3">
                    <button
                      type="button"
                      onClick={() => handleTabChange('inspections', 'pending')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'inspections' && (activeFilter === 'pending' || activeFilter === 'ALL' || !activeFilter)
                          ? 'bg-blue-100 text-blue-950 font-bold shadow-2xs border border-blue-300/50'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Clock className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                        <span className="truncate">Awaiting IQC</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-blue-100 text-blue-800 shrink-0">
                        {iqcCounts?.pending || 0}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTabChange('inspections', 'history')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'inspections' && activeFilter === 'history'
                          ? 'bg-purple-100/80 text-purple-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <FileText className="w-3.5 h-3.5 text-gray-500 shrink-0" />
                        <span className="truncate">IQC History</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-gray-100 text-gray-600 shrink-0">
                        {iqcCounts?.history || 0}
                      </span>
                    </button>
                  </div>
                )}
              </div>

              {/* 2. OKST CONFORMING (Accordion) */}
              <div className="space-y-1">
                {isSidebarOpen ? (
                  <button
                    type="button"
                    onClick={() => toggleIqcMenu('okst')}
                    className="w-full flex items-center justify-between px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-500 hover:text-purple-700 transition-colors cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>OKST Conforming</span>
                    </div>
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openIqcMenus.okst ? 'rotate-180 text-purple-700' : 'text-gray-400'}`} />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleTabChange('okst', 'ALL')}
                    title="OKST Conforming Releases"
                    className={`w-full flex justify-center p-2 rounded-xl text-xs transition-all cursor-pointer ${
                      activeTab === 'okst'
                        ? 'bg-emerald-100/70 text-emerald-900 font-bold'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  </button>
                )}

                {isSidebarOpen && openIqcMenus.okst && (
                  <div className="space-y-0.5 pl-2 border-l-2 border-emerald-200/60 ml-3">
                    <button
                      type="button"
                      onClick={() => handleTabChange('okst', 'ALL')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'okst'
                          ? 'bg-emerald-100 text-emerald-950 font-bold shadow-2xs border border-emerald-300/50'
                          : 'text-gray-700 hover:bg-emerald-50/60 hover:text-emerald-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="truncate">Released to Stores</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 shrink-0">
                        {iqcCounts?.okst || 0}
                      </span>
                    </button>
                  </div>
                )}
              </div>

              {/* 3. RJST QUARANTINE (Accordion) */}
              <div className="space-y-1">
                {isSidebarOpen ? (
                  <button
                    type="button"
                    onClick={() => toggleIqcMenu('rjst')}
                    className="w-full flex items-center justify-between px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-500 hover:text-purple-700 transition-colors cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                      <span>RJST Quarantine</span>
                    </div>
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openIqcMenus.rjst ? 'rotate-180 text-purple-700' : 'text-gray-400'}`} />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleTabChange('rjst', 'quarantine')}
                    title="RJST Quarantine Red Bin"
                    className={`w-full flex justify-center p-2 rounded-xl text-xs transition-all cursor-pointer ${
                      activeTab === 'rjst'
                        ? 'bg-rose-100/70 text-rose-900 font-bold'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <AlertTriangle className="w-4 h-4 text-rose-600" />
                  </button>
                )}

                {isSidebarOpen && openIqcMenus.rjst && (
                  <div className="space-y-0.5 pl-2 border-l-2 border-rose-200/60 ml-3">
                    <button
                      type="button"
                      onClick={() => handleTabChange('rjst', 'quarantine')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'rjst' && (activeFilter === 'quarantine' || activeFilter === 'ALL' || !activeFilter)
                          ? 'bg-rose-100 text-rose-950 font-bold shadow-2xs border border-rose-300/50'
                          : 'text-gray-700 hover:bg-rose-50/60 hover:text-rose-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                        <span className="truncate">Red Bin Quarantine</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-rose-100 text-rose-800 border border-rose-200 shrink-0">
                        {iqcCounts?.rjst || 0}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTabChange('rjst', 'returns')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'rjst' && activeFilter === 'returns'
                          ? 'bg-purple-100/80 text-purple-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Truck className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                        <span className="truncate">Return to Vendor</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-blue-100 text-blue-800 shrink-0">
                        {iqcCounts?.returns || 0}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTabChange('rjst', 'scrap')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'rjst' && activeFilter === 'scrap'
                          ? 'bg-purple-100/80 text-purple-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Trash2 className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                        <span className="truncate">Scrap Authorizations</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-gray-100 text-gray-600 shrink-0">
                        {iqcCounts?.scrap || 0}
                      </span>
                    </button>
                  </div>
                )}
              </div>

              {/* 4. IQC REPORTS & REGISTERS (Accordion) */}
              <div className="space-y-1">
                {isSidebarOpen ? (
                  <button
                    type="button"
                    onClick={() => toggleIqcMenu('reports')}
                    className="w-full flex items-center justify-between px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-500 hover:text-purple-700 transition-colors cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-1.5">
                      <FileSpreadsheet className="w-3.5 h-3.5 text-purple-700" />
                      <span>IQC Reports & Registers</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                        4 Reports
                      </span>
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openIqcMenus.reports ? 'rotate-180 text-purple-700' : 'text-gray-400'}`} />
                    </div>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleTabChange('reports', 'qc_inspections')}
                    title="IQC Reports & Registers"
                    className={`w-full flex justify-center p-2 rounded-xl text-xs transition-all cursor-pointer ${
                      activeTab === 'reports'
                        ? 'bg-purple-100/70 text-purple-900 font-bold'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <FileSpreadsheet className="w-4 h-4 text-purple-700" />
                  </button>
                )}

                {isSidebarOpen && openIqcMenus.reports && (
                  <div className="space-y-0.5 pl-2 border-l-2 border-purple-200/60 ml-3">
                    <button
                      type="button"
                      onClick={() => handleTabChange('reports', 'qc_inspections')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'reports' && (activeFilter === 'qc_inspections' || activeFilter === 'ALL' || !activeFilter)
                          ? 'bg-purple-100/80 text-purple-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <FileText className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                        <span className="truncate">Inspection Certificates</span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTabChange('reports', 'okst_releases')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'reports' && activeFilter === 'okst_releases'
                          ? 'bg-purple-100/80 text-purple-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="truncate">OKST Release Register</span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTabChange('reports', 'rjst_quarantine')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'reports' && activeFilter === 'rjst_quarantine'
                          ? 'bg-purple-100/80 text-purple-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                        <span className="truncate">Red Bin Quarantine Register</span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTabChange('reports', 'vendor_returns')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'reports' && activeFilter === 'vendor_returns'
                          ? 'bg-purple-100/80 text-purple-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Truck className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                        <span className="truncate">Vendor Return DC Ledger</span>
                      </div>
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : sectionKey === 'job-work' ? (
            <div className="space-y-3">
              {/* Operational Tabs */}
              <div className="space-y-1">
                {isSidebarOpen && (
                  <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 px-3 block mb-1">
                    Job Work Operations
                  </span>
                )}
                {rawTabs.filter(t => t.id !== 'reports').map((tab) => {
                  const TabIcon = getTabIcon(tab.id);
                  const isSelected = activeTab === tab.id;
                  const badgeCount = getBadgeCount(tab.id);

                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => handleTabChange(tab.id)}
                      title={tab.label}
                      className={`w-full flex items-center justify-between ${
                        isSidebarOpen ? 'px-3.5' : 'justify-center px-2'
                      } py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        isSelected
                          ? 'bg-purple-100/70 text-purple-900 font-bold shadow-2xs'
                          : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 truncate">
                        <TabIcon className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-purple-700' : 'text-gray-400'}`} />
                        {isSidebarOpen && <span className="truncate">{tab.label}</span>}
                      </div>

                      {isSidebarOpen && badgeCount !== null && badgeCount !== undefined && (
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                          isSelected 
                            ? 'bg-purple-200/80 text-purple-900 font-extrabold' 
                            : 'bg-gray-100 text-gray-600'
                        }`}>
                          {badgeCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Collapsible Accordion: Job Work Reports & Registers */}
              <div className="pt-2 border-t border-purple-100/60">
                {isSidebarOpen ? (
                  <button
                    type="button"
                    onClick={() => toggleJwMenu('reports')}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      activeTab === 'reports'
                        ? 'bg-purple-100/70 text-purple-900 shadow-2xs font-extrabold'
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <FileSpreadsheet className="w-3.5 h-3.5 text-purple-700" />
                      <span>Job Work Reports</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                        4 Reports
                      </span>
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openJwMenus.reports ? 'rotate-180 text-purple-700' : 'text-gray-400'}`} />
                    </div>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleTabChange('reports', 'jobwork_dcs')}
                    title="Job Work Reports & Registers"
                    className={`w-full flex justify-center p-2 rounded-xl text-xs transition-all cursor-pointer ${
                      activeTab === 'reports'
                        ? 'bg-purple-100/70 text-purple-900 font-bold'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <FileSpreadsheet className="w-4 h-4 text-purple-700" />
                  </button>
                )}

                {isSidebarOpen && openJwMenus.reports && (
                  <div className="space-y-0.5 pl-2 border-l-2 border-purple-200/60 ml-3">
                    <button
                      type="button"
                      onClick={() => handleTabChange('reports', 'jobwork_dcs')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'reports' && (activeFilter === 'jobwork_dcs' || activeFilter === 'ALL' || !activeFilter)
                          ? 'bg-purple-100/80 text-purple-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Truck className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                        <span className="truncate">Delivery Challans (DC Out)</span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTabChange('reports', 'jobwork_returns')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'reports' && activeFilter === 'jobwork_returns'
                          ? 'bg-purple-100/80 text-purple-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <RotateCcw className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="truncate">Returns & Reconciliation</span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTabChange('reports', 'jobwork_pos')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'reports' && activeFilter === 'jobwork_pos'
                          ? 'bg-purple-100/80 text-purple-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <FileText className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                        <span className="truncate">Job Work PO Register</span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTabChange('reports', 'jobwork_mo')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'reports' && activeFilter === 'jobwork_mo'
                          ? 'bg-purple-100/80 text-purple-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Factory className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span className="truncate">JW Orders Schedule (MO)</span>
                      </div>
                    </button>

                  </div>
                )}
              </div>
            </div>
          ) : sectionKey === 'production' ? (
            <div className="space-y-3">
              {/* 0. MRP & PLANNING SECTION (SIEME BEE - Production Planner & Manager only) */}
              {isProductionPlannerOrManager && (
              <div className="space-y-1">
                {isSidebarOpen ? (
                  <button
                    type="button"
                    onClick={() => toggleProductionMenu('mrp')}
                    className="w-full flex items-center justify-between px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-indigo-700 hover:text-indigo-900 transition-colors cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-1.5">
                      <Calculator className="w-3.5 h-3.5 text-indigo-600" />
                      <span>MRP &amp; Planning</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 border border-indigo-200">
                        {(store.mrpProposals || []).filter(p => !p.converted).length}
                      </span>
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openProductionMenus.mrp ? 'rotate-180 text-indigo-700' : 'text-gray-400'}`} />
                    </div>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleTabChange('mrp_dashboard')}
                    title="MRP & Planning (SIEME BEE)"
                    className={`w-full flex justify-center p-2 rounded-xl text-xs transition-all cursor-pointer ${
                      isMrpSubTab ? 'bg-indigo-100/70 text-indigo-900 font-bold' : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <Calculator className="w-4 h-4 text-indigo-700" />
                  </button>
                )}

                {isSidebarOpen && openProductionMenus.mrp && (
                  <div className="space-y-0.5 pl-2 border-l-2 border-indigo-200/70 ml-3">
                    {[
                      { id: 'mrp_dashboard', label: 'MRP Overview' },
                      { id: 'mrp_items', label: 'Item MRP Setup' },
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
                    ].map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => handleTabChange(m.id)}
                        className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                          activeTab === m.id
                            ? 'bg-indigo-100/90 text-indigo-950 font-bold shadow-2xs'
                            : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                        }`}
                      >
                        <span className="truncate">{m.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              )}

              {/* 1. APPROVAL QUEUE (Production Manager Exclusive) */}
              {isProductionTeam && isProductionManager && (
                <div className="space-y-1">
                  {isSidebarOpen ? (
                    <button
                      type="button"
                      onClick={() => toggleProductionMenu('approvalQueue')}
                      className="w-full flex items-center justify-between px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-700 hover:text-amber-900 transition-colors cursor-pointer text-left"
                    >
                      <div className="flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
                        <span>Approval Queue</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                          {productionCounts?.totalPending || 0}
                        </span>
                        <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openProductionMenus.approvalQueue ? 'rotate-180 text-amber-700' : 'text-gray-400'}`} />
                      </div>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleTabChange('approvals', 'pending-mos')}
                      title="Approval Queue"
                      className={`w-full flex justify-center p-2 rounded-xl text-xs transition-all cursor-pointer relative ${
                        activeTab === 'approvals'
                          ? 'bg-amber-100 text-amber-950 font-bold'
                          : 'text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      <ShieldCheck className="w-4 h-4 text-amber-600" />
                      {(productionCounts?.totalPending || 0) > 0 && (
                        <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                      )}
                    </button>
                  )}

                  {isSidebarOpen && openProductionMenus.approvalQueue && (
                    <div className="space-y-0.5 pl-2 border-l-2 border-amber-300 ml-3">
                      <button
                        type="button"
                        onClick={() => handleTabChange('approvals', 'pending-mos')}
                        className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                          activeTab === 'approvals' && (activeFilter === 'pending-mos' || activeFilter === 'ALL')
                            ? 'bg-amber-100 text-amber-950 font-bold shadow-2xs border border-amber-300/60'
                            : 'text-gray-700 hover:bg-amber-50 hover:text-amber-900'
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate">
                          <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                          <span className="truncate font-medium text-amber-900">Pending MOs</span>
                        </div>
                        <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-800 border border-amber-200 shrink-0">
                          {productionCounts?.pendingMos || 0}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleTabChange('approvals', 'pending-mrs')}
                        className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                          activeTab === 'approvals' && activeFilter === 'pending-mrs'
                            ? 'bg-amber-100 text-amber-950 font-bold shadow-2xs border border-amber-300/60'
                            : 'text-gray-700 hover:bg-amber-50 hover:text-amber-900'
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate">
                          <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                          <span className="truncate font-medium text-amber-900">Pending MRS</span>
                        </div>
                        <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-800 border border-amber-200 shrink-0">
                          {productionCounts?.pendingSlips || 0}
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* 2. MANUFACTURING ORDERS (Production Team Only) */}
              {isProductionTeam && (
              <>
              <div className="space-y-1">
                {isSidebarOpen ? (
                  <button
                    type="button"
                    onClick={() => toggleProductionMenu('orders')}
                    className="w-full flex items-center justify-between px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-500 hover:text-purple-700 transition-colors cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-1.5">
                      <Factory className="w-3.5 h-3.5 text-purple-700" />
                      <span>Manufacturing Orders</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-[9px] font-bold text-gray-400">
                        {productionCounts?.totalMos || 0}
                      </span>
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openProductionMenus.orders ? 'rotate-180 text-purple-700' : 'text-gray-400'}`} />
                    </div>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleTabChange('orders', 'all')}
                    title="Manufacturing Orders"
                    className={`w-full flex justify-center p-2 rounded-xl text-xs transition-all cursor-pointer ${
                      activeTab === 'orders'
                        ? 'bg-purple-100/70 text-purple-900 font-bold'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <Factory className="w-4 h-4 text-purple-700" />
                  </button>
                )}

                {isSidebarOpen && openProductionMenus.orders && (
                  <div className="space-y-0.5 pl-2 border-l-2 border-purple-200/60 ml-3">
                    {/* + Create MO Button (matching + Create PR in Picture 1 & 2) */}
                    <button
                      type="button"
                      onClick={() => handleTabChange('orders', `CREATE_MO_${Date.now()}`)}
                      className="w-full flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold text-purple-700 hover:bg-purple-50 transition-all cursor-pointer text-left group"
                    >
                      <Plus className="w-3.5 h-3.5 text-purple-600 group-hover:scale-110 transition-transform" />
                      <span>+ Create MO</span>
                    </button>

                    {/* MO List */}
                    <button
                      type="button"
                      onClick={() => handleTabChange('orders', 'all')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'orders' && (activeFilter === 'all' || activeFilter === 'ALL' || !activeFilter)
                          ? 'bg-purple-100/80 text-purple-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <ClipboardList className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                        <span className="truncate">MO List</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-gray-100 text-gray-600 shrink-0">
                        {productionCounts?.totalMos || 0}
                      </span>
                    </button>

                    {/* Drafts */}
                    <button
                      type="button"
                      onClick={() => handleTabChange('orders', 'draft')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'orders' && activeFilter === 'draft'
                          ? 'bg-purple-100/80 text-purple-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Pencil className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                        <span className="truncate">Drafts</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-blue-50 text-blue-700 shrink-0">
                        {productionCounts?.draftMos || 0}
                      </span>
                    </button>

                    {/* Pending Approval */}
                    <button
                      type="button"
                      onClick={() => handleTabChange('orders', 'pending')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'orders' && activeFilter === 'pending'
                          ? 'bg-amber-100/80 text-amber-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span className="truncate">Pending Approval</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-800 shrink-0">
                        {productionCounts?.pendingMos || 0}
                      </span>
                    </button>

                    {/* Approved */}
                    <button
                      type="button"
                      onClick={() => handleTabChange('orders', 'approved')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'orders' && activeFilter === 'approved'
                          ? 'bg-emerald-100/80 text-emerald-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="truncate">Approved</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800 shrink-0">
                        {productionCounts?.approvedMos || 4}
                      </span>
                    </button>

                    {/* In Progress */}
                    <button
                      type="button"
                      onClick={() => handleTabChange('orders', 'in_progress')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'orders' && activeFilter === 'in_progress'
                          ? 'bg-blue-100/80 text-blue-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Cog className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                        <span className="truncate">In Progress</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-blue-100 text-blue-800 shrink-0">
                        {productionCounts?.inProgressMos || 0}
                      </span>
                    </button>

                    {/* Rejected */}
                    <button
                      type="button"
                      onClick={() => handleTabChange('orders', 'rejected')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'orders' && activeFilter === 'rejected'
                          ? 'bg-rose-100/80 text-rose-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <XCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                        <span className="truncate">Rejected</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-rose-100 text-rose-800 shrink-0">
                        {productionCounts?.rejectedMos || 0}
                      </span>
                    </button>
                  </div>
                )}
              </div>

              {/* 3. MATERIAL REQUISITIONS (Accordion - Matching Picture 1 & 2) */}
              <div className="space-y-1">
                {isSidebarOpen ? (
                  <button
                    type="button"
                    onClick={() => toggleProductionMenu('slips')}
                    className="w-full flex items-center justify-between px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-500 hover:text-purple-700 transition-colors cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-purple-700" />
                      <span>Material Requisitions</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-[9px] font-bold text-gray-400">
                        {productionCounts?.totalSlips || 0}
                      </span>
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openProductionMenus.slips ? 'rotate-180 text-purple-700' : 'text-gray-400'}`} />
                    </div>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleTabChange('slips', 'all')}
                    title="Material Requisitions"
                    className={`w-full flex justify-center p-2 rounded-xl text-xs transition-all cursor-pointer ${
                      activeTab === 'slips'
                        ? 'bg-purple-100/70 text-purple-900 font-bold'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <FileText className="w-4 h-4 text-purple-700" />
                  </button>
                )}

                {isSidebarOpen && openProductionMenus.slips && (
                  <div className="space-y-0.5 pl-2 border-l-2 border-purple-200/60 ml-3">
                    {/* + Create MRS Button */}
                    <button
                      type="button"
                      onClick={() => handleTabChange('slips', `CREATE_MRS_${Date.now()}`)}
                      className="w-full flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold text-purple-700 hover:bg-purple-50 transition-all cursor-pointer text-left group"
                    >
                      <Plus className="w-3.5 h-3.5 text-purple-600 group-hover:scale-110 transition-transform" />
                      <span>+ Create MRS</span>
                    </button>

                    {/* All Slips */}
                    <button
                      type="button"
                      onClick={() => handleTabChange('slips', 'all')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'slips' && (activeFilter === 'all' || activeFilter === 'ALL' || !activeFilter)
                          ? 'bg-purple-100/80 text-purple-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <FileText className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                        <span className="truncate">All Slips</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-gray-100 text-gray-600 shrink-0">
                        {productionCounts?.totalSlips || 0}
                      </span>
                    </button>

                    {/* Pending Stores */}
                    <button
                      type="button"
                      onClick={() => handleTabChange('slips', 'pending')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'slips' && activeFilter === 'pending'
                          ? 'bg-amber-100/80 text-amber-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span className="truncate">Pending Stores</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-800 shrink-0">
                        {productionCounts?.pendingSlips || 0}
                      </span>
                    </button>

                    {/* Issued to Floor */}
                    <button
                      type="button"
                      onClick={() => handleTabChange('slips', 'issued')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'slips' && activeFilter === 'issued'
                          ? 'bg-emerald-100/80 text-emerald-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="truncate">Issued to Floor</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800 shrink-0">
                        {productionCounts?.issuedSlips || 0}
                      </span>
                    </button>
                  </div>
                )}
              </div>

              {/* 4. DELETED ITEMS (Production Manager Exclusive - Matching Purchase Manager) */}
              {isProductionManager && (
                <div className="space-y-1">
                  <button
                    type="button"
                    onClick={() => handleTabChange('orders', 'deleted')}
                    title="Deleted Items"
                    className={`w-full flex items-center justify-between ${
                      isSidebarOpen ? 'px-3 py-1.5' : 'justify-center p-2'
                    } rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                      activeTab === 'orders' && activeFilter === 'deleted'
                        ? 'bg-rose-100/80 text-rose-900 font-bold shadow-2xs'
                        : 'text-rose-700 hover:bg-rose-50'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <Trash2 className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                      {isSidebarOpen && <span className="truncate font-bold">Deleted Items</span>}
                    </div>
                    {isSidebarOpen && (
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-rose-100 text-rose-800 shrink-0">
                        {productionCounts?.totalDeleted || 0}
                      </span>
                    )}
                  </button>
                </div>
              )}

              {/* 6. REPORTS & REGISTERS (Accordion with Categorized Subsections) */}
              <div className="space-y-1 pt-2 border-t border-gray-100">
                {isSidebarOpen ? (
                  <button
                    type="button"
                    onClick={() => toggleProductionMenu('reports')}
                    className="w-full flex items-center justify-between px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-500 hover:text-purple-700 transition-colors cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-1.5">
                      <FileSpreadsheet className="w-3.5 h-3.5 text-purple-700" />
                      <span>Reports & Registers</span>
                    </div>
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openProductionMenus.reports ? 'rotate-180 text-purple-700' : 'text-gray-400'}`} />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleTabChange('reports', 'manufacturing_orders')}
                    title="Production Reports & Registers"
                    className={`w-full flex justify-center p-2 rounded-xl text-xs transition-all cursor-pointer ${
                      activeTab === 'reports'
                        ? 'bg-purple-100/70 text-purple-900 font-bold'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <FileSpreadsheet className="w-4 h-4 text-purple-700" />
                  </button>
                )}

                {isSidebarOpen && openProductionMenus.reports && (
                  <div className="space-y-0.5 pl-2 border-l-2 border-purple-200/60 ml-3">
                    <button
                      type="button"
                      onClick={() => handleTabChange('reports', 'manufacturing_orders')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'reports' && (activeFilter === 'manufacturing_orders' || activeFilter === 'ALL' || !activeFilter)
                          ? 'bg-purple-100/80 text-purple-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Factory className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                        <span className="truncate">MO Daily Progress</span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTabChange('reports', 'bom_readiness')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'reports' && activeFilter === 'bom_readiness'
                          ? 'bg-purple-100/80 text-purple-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Layers className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                        <span className="truncate">BOM & Kit Shortages</span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTabChange('reports', 'mrs_slips')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'reports' && activeFilter === 'mrs_slips'
                          ? 'bg-purple-100/80 text-purple-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <FileText className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span className="truncate">MRS Material Issues</span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTabChange('reports', 'wip_moves')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'reports' && activeFilter === 'wip_moves'
                          ? 'bg-purple-100/80 text-purple-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Cog className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="truncate">Floor WIP & Moves</span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTabChange('reports', 'assembly_tests')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'reports' && activeFilter === 'assembly_tests'
                          ? 'bg-purple-100/80 text-purple-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Gauge className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                        <span className="truncate">Assembly & Hydro Tests</span>
                      </div>
                    </button>
                  </div>
                )}
              </div>
              </>
              )}
            </div>
          ) : sectionKey === 'traceability' ? (
            <div className="space-y-4">
              {/* 1. PUMP ASSEMBLY ACCORDION */}
              <div className="space-y-1">
                {isSidebarOpen ? (
                  <button
                    type="button"
                    onClick={() => toggleAssemblyMenu('assembly')}
                    className="w-full flex items-center justify-between px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-500 hover:text-purple-700 transition-colors cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-1.5">
                      <Boxes className="w-3.5 h-3.5 text-purple-700" />
                      <span>Pump Assembly</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-gray-100 text-gray-600">
                        {assemblyCounts?.assemblyTotal || 0}
                      </span>
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openAssemblyMenus.assembly ? 'rotate-180 text-purple-700' : 'text-gray-400'}`} />
                    </div>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleTabChange('assembly', 'ALL')}
                    title="Pump Assembly"
                    className={`w-full flex justify-center p-2 rounded-xl text-xs transition-all cursor-pointer ${
                      activeTab === 'assembly'
                        ? 'bg-purple-100/70 text-purple-900 font-bold'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <Boxes className="w-4 h-4 text-purple-700" />
                  </button>
                )}

                {isSidebarOpen && openAssemblyMenus.assembly && (
                  <div className="space-y-0.5 pl-2 border-l-2 border-purple-200/60 ml-3">
                    {/* + Start Build */}
                    <button
                      type="button"
                      onClick={() => handleTabChange('assembly', `START_BUILD_${Date.now()}`)}
                      className="w-full flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold text-purple-700 hover:bg-purple-50 transition-all cursor-pointer text-left group"
                    >
                      <Plus className="w-3.5 h-3.5 text-purple-600 group-hover:scale-110 transition-transform" />
                      <span>+ Start Build</span>
                    </button>

                    {/* All Orders */}
                    <button
                      type="button"
                      onClick={() => handleTabChange('assembly', 'ALL')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'assembly' && (!activeFilter || activeFilter === 'ALL' || activeFilter === 'all')
                          ? 'bg-purple-100/80 text-purple-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Boxes className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                        <span className="truncate">All Orders</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-gray-100 text-gray-600 shrink-0">
                        {assemblyCounts?.assemblyTotal || 0}
                      </span>
                    </button>

                    {/* Completed */}
                    <button
                      type="button"
                      onClick={() => handleTabChange('assembly', 'Completed')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'assembly' && activeFilter === 'Completed'
                          ? 'bg-emerald-100/80 text-emerald-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="truncate">Completed</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800 shrink-0">
                        {assemblyCounts?.assemblyCompleted || 0}
                      </span>
                    </button>

                    {/* In Progress */}
                    <button
                      type="button"
                      onClick={() => handleTabChange('assembly', 'In Progress')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'assembly' && activeFilter === 'In Progress'
                          ? 'bg-amber-100/80 text-amber-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span className="truncate">In Progress</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-800 shrink-0">
                        {assemblyCounts?.assemblyInProgress || 0}
                      </span>
                    </button>

                    {/* Released */}
                    <button
                      type="button"
                      onClick={() => handleTabChange('assembly', 'Released')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'assembly' && activeFilter === 'Released'
                          ? 'bg-blue-100/80 text-blue-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Send className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                        <span className="truncate">Released</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-blue-100 text-blue-800 shrink-0">
                        {assemblyCounts?.assemblyReleased || 0}
                      </span>
                    </button>

                    {/* Planned */}
                    <button
                      type="button"
                      onClick={() => handleTabChange('assembly', 'Planned')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'assembly' && activeFilter === 'Planned'
                          ? 'bg-purple-100/80 text-purple-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Calendar className="w-3.5 h-3.5 text-purple-500 shrink-0" />
                        <span className="truncate">Planned</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-purple-100 text-purple-800 shrink-0">
                        {assemblyCounts?.assemblyPlanned || 0}
                      </span>
                    </button>
                  </div>
                )}
              </div>

              {/* 2. PUMP TESTS ACCORDION */}
              <div className="space-y-1">
                {isSidebarOpen ? (
                  <button
                    type="button"
                    onClick={() => toggleAssemblyMenu('tests')}
                    className="w-full flex items-center justify-between px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-500 hover:text-purple-700 transition-colors cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-1.5">
                      <Activity className="w-3.5 h-3.5 text-blue-600" />
                      <span>Pump Tests</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-gray-100 text-gray-600">
                        {assemblyCounts?.testsTotal || 0}
                      </span>
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openAssemblyMenus.tests ? 'rotate-180 text-purple-700' : 'text-gray-400'}`} />
                    </div>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleTabChange('tests', 'ALL')}
                    title="Pump Tests"
                    className={`w-full flex justify-center p-2 rounded-xl text-xs transition-all cursor-pointer ${
                      activeTab === 'tests'
                        ? 'bg-purple-100/70 text-purple-900 font-bold'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <Activity className="w-4 h-4 text-blue-600" />
                  </button>
                )}

                {isSidebarOpen && openAssemblyMenus.tests && (
                  <div className="space-y-0.5 pl-2 border-l-2 border-blue-200/60 ml-3">
                    {/* + Record Test */}
                    <button
                      type="button"
                      onClick={() => handleTabChange('tests', `RECORD_TEST_${Date.now()}`)}
                      className="w-full flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold text-blue-700 hover:bg-blue-50 transition-all cursor-pointer text-left group"
                    >
                      <Plus className="w-3.5 h-3.5 text-blue-600 group-hover:scale-110 transition-transform" />
                      <span>+ Record Test</span>
                    </button>

                    {/* All Results */}
                    <button
                      type="button"
                      onClick={() => handleTabChange('tests', 'ALL')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'tests' && (!activeFilter || activeFilter === 'ALL' || activeFilter === 'all')
                          ? 'bg-purple-100/80 text-purple-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Activity className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                        <span className="truncate">All Results</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-gray-100 text-gray-600 shrink-0">
                        {assemblyCounts?.testsTotal || 0}
                      </span>
                    </button>

                    {/* Pass */}
                    <button
                      type="button"
                      onClick={() => handleTabChange('tests', 'Pass')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'tests' && activeFilter === 'Pass'
                          ? 'bg-emerald-100/80 text-emerald-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="truncate">Pass</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800 shrink-0">
                        {assemblyCounts?.testsPass || 0}
                      </span>
                    </button>

                    {/* Fail */}
                    <button
                      type="button"
                      onClick={() => handleTabChange('tests', 'Fail')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'tests' && activeFilter === 'Fail'
                          ? 'bg-rose-100/80 text-rose-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <XCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                        <span className="truncate">Fail</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-rose-100 text-rose-800 shrink-0">
                        {assemblyCounts?.testsFail || 0}
                      </span>
                    </button>

                    {/* Pending */}
                    <button
                      type="button"
                      onClick={() => handleTabChange('tests', 'Pending')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'tests' && activeFilter === 'Pending'
                          ? 'bg-amber-100/80 text-amber-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span className="truncate">Pending</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-800 shrink-0">
                        {assemblyCounts?.testsPending || 0}
                      </span>
                    </button>
                  </div>
                )}
              </div>

              {/* 3. FASTENER COUNTS ACCORDION */}
              <div className="space-y-1">
                {isSidebarOpen ? (
                  <button
                    type="button"
                    onClick={() => toggleAssemblyMenu('fasteners')}
                    className="w-full flex items-center justify-between px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-500 hover:text-purple-700 transition-colors cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-1.5">
                      <Scale className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Fastener Counts</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-gray-100 text-gray-600">
                        {assemblyCounts?.fastenersTotal || 0}
                      </span>
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openAssemblyMenus.fasteners ? 'rotate-180 text-purple-700' : 'text-gray-400'}`} />
                    </div>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleTabChange('fasteners', 'ALL')}
                    title="Fastener Counts"
                    className={`w-full flex justify-center p-2 rounded-xl text-xs transition-all cursor-pointer ${
                      activeTab === 'fasteners'
                        ? 'bg-purple-100/70 text-purple-900 font-bold'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <Scale className="w-4 h-4 text-emerald-600" />
                  </button>
                )}

                {isSidebarOpen && openAssemblyMenus.fasteners && (
                  <div className="space-y-0.5 pl-2 border-l-2 border-emerald-200/60 ml-3">
                    {/* + Scale Count */}
                    <button
                      type="button"
                      onClick={() => handleTabChange('fasteners', `SCALE_COUNT_${Date.now()}`)}
                      className="w-full flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold text-emerald-700 hover:bg-emerald-50 transition-all cursor-pointer text-left group"
                    >
                      <Plus className="w-3.5 h-3.5 text-emerald-600 group-hover:scale-110 transition-transform" />
                      <span>+ Scale Count</span>
                    </button>

                    {/* All Counts */}
                    <button
                      type="button"
                      onClick={() => handleTabChange('fasteners', 'ALL')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'fasteners' && (!activeFilter || activeFilter === 'ALL' || activeFilter === 'all')
                          ? 'bg-purple-100/80 text-purple-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Scale className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                        <span className="truncate">All Counts</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-gray-100 text-gray-600 shrink-0">
                        {assemblyCounts?.fastenersTotal || 0}
                      </span>
                    </button>

                    {/* Verified */}
                    <button
                      type="button"
                      onClick={() => handleTabChange('fasteners', 'Verified')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'fasteners' && activeFilter === 'Verified'
                          ? 'bg-emerald-100/80 text-emerald-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="truncate">Verified</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800 shrink-0">
                        {assemblyCounts?.fastenersVerified || 0}
                      </span>
                    </button>

                    {/* Recount Flagged */}
                    <button
                      type="button"
                      onClick={() => handleTabChange('fasteners', 'Recount Flagged')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'fasteners' && activeFilter === 'Recount Flagged'
                          ? 'bg-rose-100/80 text-rose-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                        <span className="truncate">Recount Flagged</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-rose-100 text-rose-800 shrink-0">
                        {assemblyCounts?.fastenersFlagged || 0}
                      </span>
                    </button>
                  </div>
                )}
              </div>

              {/* 4. ASSEMBLY REPORTS ACCORDION */}
              <div className="space-y-1">
                {isSidebarOpen ? (
                  <button
                    type="button"
                    onClick={() => toggleAssemblyMenu('reports')}
                    className="w-full flex items-center justify-between px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-500 hover:text-purple-700 transition-colors cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-1.5">
                      <FileSpreadsheet className="w-3.5 h-3.5 text-purple-700" />
                      <span>Assembly Reports</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                        4 Reports
                      </span>
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openAssemblyMenus.reports ? 'rotate-180 text-purple-700' : 'text-gray-400'}`} />
                    </div>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleTabChange('reports', 'assembly_register')}
                    title="Assembly Reports"
                    className={`w-full flex justify-center p-2 rounded-xl text-xs transition-all cursor-pointer ${
                      activeTab === 'reports'
                        ? 'bg-purple-100/70 text-purple-900 font-bold'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <FileSpreadsheet className="w-4 h-4 text-purple-700" />
                  </button>
                )}

                {isSidebarOpen && openAssemblyMenus.reports && (
                  <div className="space-y-0.5 pl-2 border-l-2 border-purple-200/60 ml-3">
                    {[
                      { id: 'assembly_register', label: 'Pump Assembly Register', icon: Boxes },
                      { id: 'test_certifications', label: 'Hydro-Test Certifications', icon: Activity },
                      { id: 'fastener_audits', label: 'Scale Fastener Audits', icon: Package },
                      { id: 'birth_certificates', label: 'Digital Birth Certificates', icon: ShieldCheck }
                    ].map(sub => (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => handleTabChange('reports', sub.id)}
                        className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                          activeTab === 'reports' && activeFilter === sub.id
                            ? 'bg-purple-100/80 text-purple-900 font-bold shadow-2xs'
                            : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                        }`}
                      >
                        <sub.icon className="w-3.5 h-3.5 text-purple-500 shrink-0" />
                        <span className="truncate">{sub.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : sectionKey === 'sales' ? (
            <div className="space-y-4">
              {/* 1. CUSTOMERS & ACCOUNTS */}
              <div className="space-y-1">
                {isSidebarOpen ? (
                  <button
                    type="button"
                    onClick={() => toggleSalesMenu('customers')}
                    className="w-full flex items-center justify-between px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-500 hover:text-purple-700 transition-colors cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-purple-700" />
                      <span>Customers & Accounts</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-[9px] font-bold text-gray-400">
                        {salesCounts?.customersTotal || 0}
                      </span>
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openSalesMenus.customers ? 'rotate-180 text-purple-700' : 'text-gray-400'}`} />
                    </div>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleTabChange('customers', 'ALL')}
                    title="Customers & Accounts"
                    className={`w-full flex justify-center p-2 rounded-xl text-xs transition-all cursor-pointer ${
                      activeTab === 'customers'
                        ? 'bg-purple-100/70 text-purple-900 font-bold'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <Users className="w-4 h-4 text-purple-700" />
                  </button>
                )}

                {isSidebarOpen && openSalesMenus.customers && (
                  <div className="space-y-0.5 pl-2 border-l-2 border-purple-200/60 ml-3">
                    <button
                      type="button"
                      onClick={() => handleTabChange('customers', 'ADD_CUSTOMER')}
                      className="w-full flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold text-purple-700 hover:bg-purple-50 transition-all cursor-pointer text-left"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Customer</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTabChange('customers', 'ALL')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'customers' && (!activeFilter || activeFilter === 'ALL' || activeFilter === 'all')
                          ? 'bg-purple-100/80 text-purple-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Users className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                        <span className="truncate">All Customers</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-gray-100 text-gray-600 shrink-0">
                        {salesCounts?.customersTotal || 0}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTabChange('customers', 'ACTIVE')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'customers' && activeFilter === 'ACTIVE'
                          ? 'bg-emerald-100/80 text-emerald-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="truncate">Active</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800 shrink-0">
                        {salesCounts?.customersActive || 0}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTabChange('customers', 'DRAFT')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'customers' && activeFilter === 'DRAFT'
                          ? 'bg-amber-100/80 text-amber-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span className="truncate">Pending Approval</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-800 shrink-0">
                        {salesCounts?.customersDraft || 0}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTabChange('customers', 'BLOCKED')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'customers' && activeFilter === 'BLOCKED'
                          ? 'bg-rose-100/80 text-rose-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <XCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                        <span className="truncate">Blocked</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-rose-100 text-rose-800 shrink-0">
                        {salesCounts?.customersBlocked || 0}
                      </span>
                    </button>
                  </div>
                )}
              </div>

              {/* 2. SALES ORDERS (SO) */}
              <div className="space-y-1">
                {isSidebarOpen ? (
                  <button
                    type="button"
                    onClick={() => toggleSalesMenu('orders')}
                    className="w-full flex items-center justify-between px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-500 hover:text-purple-700 transition-colors cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-1.5">
                      <ShoppingCart className="w-3.5 h-3.5 text-purple-700" />
                      <span>Sales Orders (SO)</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-[9px] font-bold text-gray-400">
                        {salesCounts?.ordersTotal || 0}
                      </span>
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openSalesMenus.orders ? 'rotate-180 text-purple-700' : 'text-gray-400'}`} />
                    </div>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleTabChange('orders', 'ALL')}
                    title="Sales Orders (SO)"
                    className={`w-full flex justify-center p-2 rounded-xl text-xs transition-all cursor-pointer ${
                      activeTab === 'orders'
                        ? 'bg-purple-100/70 text-purple-900 font-bold'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <ShoppingCart className="w-4 h-4 text-purple-700" />
                  </button>
                )}

                {isSidebarOpen && openSalesMenus.orders && (
                  <div className="space-y-0.5 pl-2 border-l-2 border-purple-200/60 ml-3">
                    <button
                      type="button"
                      onClick={() => handleTabChange('orders', 'CREATE_SO')}
                      className="w-full flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold text-purple-700 hover:bg-purple-50 transition-all cursor-pointer text-left"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Create SO</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTabChange('orders', 'ALL')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'orders' && (!activeFilter || activeFilter === 'ALL' || activeFilter === 'all')
                          ? 'bg-purple-100/80 text-purple-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <FileText className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                        <span className="truncate">All Orders</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-gray-100 text-gray-600 shrink-0">
                        {salesCounts?.ordersTotal || 0}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTabChange('orders', 'DRAFT')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'orders' && activeFilter === 'DRAFT'
                          ? 'bg-amber-100/80 text-amber-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span className="truncate">Pending Approval</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-800 shrink-0">
                        {salesCounts?.ordersDraft || 0}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTabChange('orders', 'CONFIRMED')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'orders' && activeFilter === 'CONFIRMED'
                          ? 'bg-emerald-100/80 text-emerald-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="truncate">Confirmed</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800 shrink-0">
                        {salesCounts?.ordersConfirmed || 0}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTabChange('orders', 'PARTIAL')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'orders' && activeFilter === 'PARTIAL'
                          ? 'bg-amber-100/80 text-amber-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Truck className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span className="truncate">Partially Dispatched</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-800 shrink-0">
                        {salesCounts?.ordersPartial || 0}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTabChange('orders', 'COMPLETED')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'orders' && activeFilter === 'COMPLETED'
                          ? 'bg-purple-100/80 text-purple-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Check className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                        <span className="truncate">Completed</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-purple-100 text-purple-800 shrink-0">
                        {salesCounts?.ordersCompleted || 0}
                      </span>
                    </button>
                  </div>
                )}
              </div>

              {/* 3. CUSTOMER DISPATCHES (DC) */}
              <div className="space-y-1">
                {isSidebarOpen ? (
                  <button
                    type="button"
                    onClick={() => toggleSalesMenu('dispatches')}
                    className="w-full flex items-center justify-between px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-500 hover:text-purple-700 transition-colors cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-1.5">
                      <Truck className="w-3.5 h-3.5 text-purple-700" />
                      <span>Customer Dispatches (DC)</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-[9px] font-bold text-gray-400">
                        {salesCounts?.dispatchesTotal || 0}
                      </span>
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openSalesMenus.dispatches ? 'rotate-180 text-purple-700' : 'text-gray-400'}`} />
                    </div>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleTabChange('dispatches', 'ALL')}
                    title="Customer Dispatches (DC)"
                    className={`w-full flex justify-center p-2 rounded-xl text-xs transition-all cursor-pointer ${
                      activeTab === 'dispatches'
                        ? 'bg-purple-100/70 text-purple-900 font-bold'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <Truck className="w-4 h-4 text-purple-700" />
                  </button>
                )}

                {isSidebarOpen && openSalesMenus.dispatches && (
                  <div className="space-y-0.5 pl-2 border-l-2 border-purple-200/60 ml-3">
                    <button
                      type="button"
                      onClick={() => handleTabChange('dispatches', 'NEW_DISPATCH')}
                      className="w-full flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold text-purple-700 hover:bg-purple-50 transition-all cursor-pointer text-left"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>New Dispatch DC</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTabChange('dispatches', 'ALL')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'dispatches' && (!activeFilter || activeFilter === 'ALL' || activeFilter === 'all')
                          ? 'bg-purple-100/80 text-purple-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Truck className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                        <span className="truncate">All Dispatches</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-gray-100 text-gray-600 shrink-0">
                        {salesCounts?.dispatchesTotal || 0}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTabChange('dispatches', 'PREPARED')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'dispatches' && activeFilter === 'PREPARED'
                          ? 'bg-blue-100/80 text-blue-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Package className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                        <span className="truncate">Prepared</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-blue-100 text-blue-800 shrink-0">
                        {salesCounts?.dispatchesPrepared || 0}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTabChange('dispatches', 'SHIPPED')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'dispatches' && activeFilter === 'SHIPPED'
                          ? 'bg-purple-100/80 text-purple-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Send className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                        <span className="truncate">Shipped</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-purple-100 text-purple-800 shrink-0">
                        {salesCounts?.dispatchesShipped || 0}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTabChange('dispatches', 'IN_TRANSIT')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'dispatches' && activeFilter === 'IN_TRANSIT'
                          ? 'bg-amber-100/80 text-amber-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span className="truncate">In Transit</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-800 shrink-0">
                        {salesCounts?.dispatchesInTransit || 0}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTabChange('dispatches', 'DELIVERED')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'dispatches' && activeFilter === 'DELIVERED'
                          ? 'bg-emerald-100/80 text-emerald-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="truncate">Delivered</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800 shrink-0">
                        {salesCounts?.dispatchesDelivered || 0}
                      </span>
                    </button>
                  </div>
                )}
              </div>

              {/* 4. TAX INVOICES */}
              <div className="space-y-1">
                {isSidebarOpen ? (
                  <button
                    type="button"
                    onClick={() => toggleSalesMenu('invoices')}
                    className="w-full flex items-center justify-between px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-500 hover:text-purple-700 transition-colors cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-1.5">
                      <CreditCard className="w-3.5 h-3.5 text-purple-700" />
                      <span>Tax Invoices</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-[9px] font-bold text-gray-400">
                        {salesCounts?.invoicesTotal || 0}
                      </span>
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openSalesMenus.invoices ? 'rotate-180 text-purple-700' : 'text-gray-400'}`} />
                    </div>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleTabChange('invoices', 'ALL')}
                    title="Tax Invoices"
                    className={`w-full flex justify-center p-2 rounded-xl text-xs transition-all cursor-pointer ${
                      activeTab === 'invoices'
                        ? 'bg-purple-100/70 text-purple-900 font-bold'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <CreditCard className="w-4 h-4 text-purple-700" />
                  </button>
                )}

                {isSidebarOpen && openSalesMenus.invoices && (
                  <div className="space-y-0.5 pl-2 border-l-2 border-purple-200/60 ml-3">
                    <button
                      type="button"
                      onClick={() => handleTabChange('invoices', 'GENERATE_INVOICE')}
                      className="w-full flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold text-purple-700 hover:bg-purple-50 transition-all cursor-pointer text-left"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Generate Invoice</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTabChange('invoices', 'ALL')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'invoices' && (!activeFilter || activeFilter === 'ALL' || activeFilter === 'all')
                          ? 'bg-purple-100/80 text-purple-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <FileSpreadsheet className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                        <span className="truncate">All Invoices</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-gray-100 text-gray-600 shrink-0">
                        {salesCounts?.invoicesTotal || 0}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTabChange('invoices', 'PAID')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'invoices' && activeFilter === 'PAID'
                          ? 'bg-emerald-100/80 text-emerald-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="truncate">Paid</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800 shrink-0">
                        {salesCounts?.invoicesPaid || 0}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTabChange('invoices', 'OPEN')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'invoices' && activeFilter === 'OPEN'
                          ? 'bg-amber-100/80 text-amber-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span className="truncate">Open / Due</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-800 shrink-0">
                        {salesCounts?.invoicesOpen || 0}
                      </span>
                    </button>
                  </div>
                )}
              </div>

              {/* 5. WARRANTY & CLAIMS */}
              <div className="space-y-1">
                {isSidebarOpen ? (
                  <button
                    type="button"
                    onClick={() => toggleSalesMenu('warranty')}
                    className="w-full flex items-center justify-between px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-500 hover:text-purple-700 transition-colors cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-purple-700" />
                      <span>Warranty & Claims</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-[9px] font-bold text-gray-400">
                        {salesCounts?.claimsTotal || 0}
                      </span>
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openSalesMenus.warranty ? 'rotate-180 text-purple-700' : 'text-gray-400'}`} />
                    </div>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleTabChange('warranty', 'ALL')}
                    title="Warranty & Claims"
                    className={`w-full flex justify-center p-2 rounded-xl text-xs transition-all cursor-pointer ${
                      activeTab === 'warranty'
                        ? 'bg-purple-100/70 text-purple-900 font-bold'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <ShieldCheck className="w-4 h-4 text-purple-700" />
                  </button>
                )}

                {isSidebarOpen && openSalesMenus.warranty && (
                  <div className="space-y-0.5 pl-2 border-l-2 border-purple-200/60 ml-3">
                    <button
                      type="button"
                      onClick={() => handleTabChange('warranty', 'NEW_CLAIM')}
                      className="w-full flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold text-purple-700 hover:bg-purple-50 transition-all cursor-pointer text-left"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Register Claim</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTabChange('warranty', 'ALL')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'warranty' && (!activeFilter || activeFilter === 'ALL' || activeFilter === 'all')
                          ? 'bg-purple-100/80 text-purple-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <ShieldCheck className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                        <span className="truncate">All Claims</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-gray-100 text-gray-600 shrink-0">
                        {salesCounts?.claimsTotal || 0}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTabChange('warranty', 'OPEN')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'warranty' && activeFilter === 'OPEN'
                          ? 'bg-amber-100/80 text-amber-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span className="truncate">Open Claims</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-800 shrink-0">
                        {salesCounts?.claimsOpen || 0}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleTabChange('warranty', 'UNDER_REVIEW')}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        activeTab === 'warranty' && activeFilter === 'UNDER_REVIEW'
                          ? 'bg-purple-100/80 text-purple-900 font-bold shadow-2xs'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <Activity className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                        <span className="truncate">Under Review</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-purple-100 text-purple-800 shrink-0">
                        {salesCounts?.claimsReview || 0}
                      </span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : filteredTabs.length > 0 && (
            <div className="space-y-1">
              {isSidebarOpen && (
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 px-3 block mb-1">
                  {title} Operations
                </span>
              )}
              {filteredTabs.map((tab) => {
                const TabIcon = getTabIcon(tab.id);
                const isSelected = activeTab === tab.id;
                const badgeCount = getBadgeCount(tab.id);

                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleTabChange(tab.id)}
                    title={tab.label}
                    className={`w-full flex items-center justify-between ${
                      isSidebarOpen ? 'px-3.5' : 'justify-center px-2'
                    } py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                      isSelected
                        ? 'bg-purple-100/70 text-purple-900 font-bold shadow-2xs'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <TabIcon className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-purple-700' : 'text-gray-400'}`} />
                      {isSidebarOpen && <span className="truncate">{tab.label}</span>}
                    </div>

                    {isSidebarOpen && badgeCount !== null && badgeCount !== undefined && (
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                        isSelected 
                          ? 'bg-purple-200/80 text-purple-900 font-extrabold' 
                          : 'bg-gray-100 text-gray-600'
                      }`}>
                        {badgeCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Section: REPORTS & EXPORTS (Excluded for inventory, quality, job-work, production, mrp, traceability & sales to avoid duplicate entry with dedicated Reports & Registers) */}
          {sectionKey !== 'inventory' && sectionKey !== 'quality' && sectionKey !== 'job-work' && sectionKey !== 'production' && sectionKey !== 'mrp' && sectionKey !== 'traceability' && sectionKey !== 'sales' && (
            <div className="space-y-1 pt-2 border-t border-gray-100">
              {isSidebarOpen && (
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 px-3 block mb-1">
                  Reports & Exports
                </span>
              )}
              <button
                type="button"
                onClick={() => {
                  if (sectionKey === 'quality' || sectionKey === 'job-work' || sectionKey === 'production') {
                    handleTabChange('reports');
                  } else {
                    setReportModalOpen(true);
                  }
                }}
                title={
                  sectionKey === 'quality'
                    ? 'IQC Reports & Registers'
                    : sectionKey === 'job-work'
                    ? 'Job Work Reports & Registers'
                    : 'Download Department Report'
                }
                className={`w-full flex items-center ${isSidebarOpen ? 'gap-3 px-3.5' : 'justify-center px-2'} py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                  activeTab === 'reports'
                    ? 'bg-purple-100/70 text-purple-900 font-bold shadow-2xs'
                    : 'text-gray-600 hover:bg-purple-50 hover:text-purple-900'
                }`}
              >
                <FileSpreadsheet className={`w-3.5 h-3.5 shrink-0 ${activeTab === 'reports' ? 'text-purple-700' : 'text-blue-600'}`} />
                {isSidebarOpen && (
                  <span>
                    {sectionKey === 'quality'
                      ? 'IQC Reports & Registers'
                      : sectionKey === 'job-work'
                      ? 'Job Work Reports'
                      : 'Export Excel Report'}
                  </span>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Bottom Footer: SIEME Workspace */}
        <div className="p-3.5 border-t border-gray-100 flex items-center justify-between bg-gray-50/50 shrink-0">
          {isSidebarOpen ? (
            <div className="leading-tight">
              <span className="text-[10px] font-bold text-gray-800 block">SIEME Workspace</span>
              <span className="text-[9px] text-gray-400">
                {userRoleDisplay}
              </span>
            </div>
          ) : (
            <div className="w-full flex justify-center text-[9px] font-bold text-gray-400">
              ERP
            </div>
          )}
        </div>
      </aside>

      {/* =================================================================== */}
      {/* RIGHT MAIN CONTENT AREA (Dynamically Expands, Inset 20px)           */}
      {/* =================================================================== */}
      <div className="flex-1 min-w-0 h-full overflow-y-auto space-y-6 pr-1">
        
        {/* Store Manager Action Required Alert when dock receipts await manager authorization */}
        {sectionKey === 'inventory' && isStoreManager && activeTab === 'dashboard' && (storesCounts?.grnsPendingStoreApproval || 0) > 0 && (
          <div className="p-4 rounded-3xl bg-amber-50/90 border border-amber-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 border border-amber-200">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-black text-amber-900">
                  Action Required: {storesCounts.grnsPendingStoreApproval} GRN(s) Awaiting Store Manager Authorization
                </p>
                <p className="text-[11px] text-amber-700 font-medium mt-0.5">
                  Store Staff submitted dock receipts. Review and authorize in the approval queue before warehouse bin putaway.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleTabChange('grns', 'PENDING_STORE_APPROVAL')}
              className="px-3.5 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold shadow-2xs transition-all cursor-pointer whitespace-nowrap self-start sm:self-auto"
            >
              Review Pending GRNs ({storesCounts.grnsPendingStoreApproval})
            </button>
          </div>
        )}

        {/* Stores Staff Action Required Alert when Store Manager rejects / quarantines GRNs */}
        {sectionKey === 'inventory' && !isStoreManager && activeTab === 'dashboard' && (storesCounts?.grnsRjst || 0) > 0 && (
          <div className="p-4 rounded-3xl bg-rose-50/90 border border-rose-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0 border border-rose-200">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-black text-rose-900">
                  Action Required: {storesCounts.grnsRjst} Quarantined / Rejected GRN(s)
                </p>
                <p className="text-[11px] text-rose-700 font-medium mt-0.5">
                  Store Manager returned dock receipts with audit remarks. Open the rejected sections to review remarks, rectify, and resubmit for approval.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleTabChange('grns', 'REJECTED')}
              className="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-2xs transition-all cursor-pointer whitespace-nowrap self-start sm:self-auto"
            >
              Review Rejected GRNs ({storesCounts.grnsRjst})
            </button>
          </div>
        )}

        {/* Production Manager Action Required Alert when MOs or MRS are pending approval */}
        {sectionKey === 'production' && isProductionManager && (activeTab === 'dashboard' || activeTab === 'overview') && ((store.manufacturingOrders || []).filter(m => m.status === 'PENDING_APPROVAL').length + (store.materialRequisitions || []).filter(s => s.status === 'PENDING_APPROVAL').length) > 0 && (
          <div className="p-4 rounded-3xl bg-amber-50/90 border border-amber-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 border border-amber-200">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-black text-amber-900">
                  Action Required: {((store.manufacturingOrders || []).filter(m => m.status === 'PENDING_APPROVAL').length + (store.materialRequisitions || []).filter(s => s.status === 'PENDING_APPROVAL').length)} Item(s) Awaiting Manager Authorization
                </p>
                <p className="text-[11px] text-amber-700 font-medium mt-0.5">
                  Production Staff submitted manufacturing orders and material requisitions. Review and sign-off for floor execution.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleTabChange('approvals')}
              className="px-3.5 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold shadow-2xs transition-all cursor-pointer whitespace-nowrap self-start sm:self-auto"
            >
              Review Approvals ({((store.manufacturingOrders || []).filter(m => m.status === 'PENDING_APPROVAL').length + (store.materialRequisitions || []).filter(s => s.status === 'PENDING_APPROVAL').length)})
            </button>
          </div>
        )}

        {/* Production Staff Action Required Alert when Manager returned rejected MOs */}
        {sectionKey === 'production' && !isProductionManager && (activeTab === 'dashboard' || activeTab === 'overview') && (store.manufacturingOrders || []).filter(m => m.status === 'REJECTED').length > 0 && (
          <div className="p-4 rounded-3xl bg-rose-50/90 border border-rose-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0 border border-rose-200">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-black text-rose-900">
                  Action Required: {(store.manufacturingOrders || []).filter(m => m.status === 'REJECTED').length} Rejected Manufacturing Order(s)
                </p>
                <p className="text-[11px] text-rose-700 font-medium mt-0.5">
                  Plant Manager returned orders with remarks. Review remarks, rectify, and resubmit for approval.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleTabChange('orders', 'REJECTED')}
              className="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-2xs transition-all cursor-pointer whitespace-nowrap self-start sm:self-auto"
            >
              Review Rejected MOs ({(store.manufacturingOrders || []).filter(m => m.status === 'REJECTED').length})
            </button>
          </div>
        )}

        {/* Full-Width Greeting / Page Header Card (Radius 20px, 24px Title) */}
        {sectionKey !== 'overview' && (sectionKey !== 'inventory' || activeTab === 'dashboard') && (sectionKey !== 'production' || activeTab === 'overview' || activeTab === 'dashboard' || isMrpSubTab) && sectionKey !== 'traceability' && (
          <div className="bg-white rounded-3xl border border-gray-200/80 p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-white text-purple-700 border border-purple-200/80 shadow-xs flex items-center justify-center shrink-0">
                <ModuleIcon className="w-6 h-6" />
              </div>
              <div className="space-y-2">
                {/* Row 1: Back Navigation Button */}
                {(sectionKey === 'inventory' || sectionKey === 'production') && activeTab !== 'dashboard' && activeTab !== 'overview' && (
                  <div>
                    <button
                      type="button"
                      onClick={() => handleTabChange(sectionKey === 'production' ? 'overview' : 'dashboard')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold transition-all shadow-2xs active:scale-95 cursor-pointer"
                      title="Back to Overview"
                    >
                      <ArrowLeft className="w-3.5 h-3.5 text-gray-600" />
                      <span>Back to Overview</span>
                    </button>
                  </div>
                )}

                {/* Row 2: Title and Role Capsule */}
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
                    {activeTab === 'dashboard' || activeTab === 'overview'
                      ? activeHeaderConfig.title
                      : activeMeta.title}
                  </h1>
                  <span className="px-3 py-1 rounded-full bg-purple-100/80 text-purple-800 text-xs font-bold border border-purple-200">
                    {userRoleDisplay}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-gray-600 mt-1 max-w-2xl leading-relaxed truncate">
                  {activeTab === 'dashboard' || activeTab === 'overview' ? activeHeaderConfig.subtitle : activeMeta.subtitle}
                </p>
                <div className="flex items-center gap-2 mt-1.5 text-[11px] font-mono text-gray-500">
                  <Clock className="w-3.5 h-3.5 text-purple-600" />
                  <span>Current Time: {formattedTime}</span>
                </div>
              </div>
            </div>

            {/* Header Action Buttons (Prompt 10 Section 3) */}
            <div className="flex items-center gap-2.5 flex-wrap self-end sm:self-auto">
              {activeHeaderConfig.buttons.map((btn, bIdx) => (
                <button
                  key={bIdx}
                  type="button"
                  onClick={btn.onClick}
                  className={`flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer shadow-xs active:scale-95 ${
                    bIdx === 0
                      ? 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white shadow-purple-500/20'
                      : 'bg-white hover:bg-gray-50 text-gray-800 border border-purple-200/80'
                  }`}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{btn.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* When activeTab === 'dashboard' or 'overview': render 4 KPI cards + 4 Quick Actions (for operational modules) */}
        {(activeTab === 'dashboard' || activeTab === 'overview') && sectionKey !== 'overview' && sectionKey !== 'traceability' && !isMrpSubTab && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Row of 4 KPI Metric Cards (Equal Height) */}
            {sectionKey === 'job-work' && jwStats ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {/* 1. Active JW Orders */}
                <div
                  onClick={() => handleTabChange('jw_mo')}
                  className="bg-gradient-to-b from-[#F0F7FF] to-[#E8F2FE] border border-[#D0E2FF] rounded-3xl p-5 shadow-xs flex flex-col justify-between h-[175px] hover:shadow-md transition-all cursor-pointer group active:scale-95"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                        <Factory className="w-4 h-4" />
                      </div>
                      <span className="text-sm font-bold text-gray-900">Active JW Orders</span>
                    </div>
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-500 shrink-0" />
                  </div>
                  <div className="flex items-center justify-between my-2">
                    <div className="text-3xl font-black text-gray-900 font-mono">
                      {jwStats.activeOrders}
                    </div>
                    <div className="space-y-1 text-xs">
                      <div className="flex items-center justify-between gap-3 text-gray-600">
                        <div className="flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-blue-500" />
                          <span>In Progress</span>
                        </div>
                        <span className="font-bold text-gray-900 font-mono">{jwStats.inProgressOrders}</span>
                      </div>
                      <div className="flex items-center justify-between gap-3 text-gray-600">
                        <div className="flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-purple-500" />
                          <span>Awaiting Return</span>
                        </div>
                        <span className="font-bold text-gray-900 font-mono">{jwStats.awaitingReturnOrders}</span>
                      </div>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-blue-200/50 flex items-center justify-between text-xs font-semibold text-blue-600 group-hover:text-blue-700">
                    <span>Active Outside Processing Orders</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>

                {/* 2. Materials Outside */}
                <div
                  onClick={() => handleTabChange('dcs')}
                  className="bg-gradient-to-b from-[#F2FBF5] to-[#E7F8ED] border border-[#CEF2D9] rounded-3xl p-5 shadow-xs flex flex-col justify-between h-[175px] hover:shadow-md transition-all cursor-pointer group active:scale-95"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                        <Truck className="w-4 h-4" />
                      </div>
                      <span className="text-sm font-bold text-gray-900">Materials Outside</span>
                    </div>
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
                  </div>
                  <div className="flex items-center justify-between my-2">
                    <div className="text-2xl font-black text-gray-900 font-mono">
                      {jwStats.materialsOutside} <span className="text-sm font-bold text-gray-600">NOS</span>
                    </div>
                    <div className="space-y-1 text-xs">
                      <div className="flex items-center justify-between gap-3 text-gray-600">
                        <div className="flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-emerald-500" />
                          <span>Dispatched</span>
                        </div>
                        <span className="font-bold text-gray-900 font-mono">{jwStats.dispatchedQty}</span>
                      </div>
                      <div className="flex items-center justify-between gap-3 text-gray-600">
                        <div className="flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-amber-500" />
                          <span>In Process</span>
                        </div>
                        <span className="font-bold text-gray-900 font-mono">{jwStats.inProcessQty}</span>
                      </div>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-emerald-200/50 flex items-center justify-between text-xs font-semibold text-emerald-600 group-hover:text-emerald-700">
                    <span>Track Materials with Vendors</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>

                {/* 3. Return Reconciliation */}
                <div
                  onClick={() => handleTabChange('returns')}
                  className="bg-gradient-to-b from-[#FEF2F2] to-[#FEE2E2] border border-[#FED7D7] rounded-3xl p-5 shadow-xs flex flex-col justify-between h-[175px] hover:shadow-md transition-all cursor-pointer group active:scale-95"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                        <RotateCcw className="w-4 h-4" />
                      </div>
                      <span className="text-sm font-bold text-gray-900">Return Reconciliation</span>
                    </div>
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shrink-0" />
                  </div>
                  <div className="flex items-center justify-between my-2">
                    <div className="text-3xl font-black text-gray-900 font-mono">
                      {jwStats.returnsCount}
                    </div>
                    <div className="space-y-1 text-xs">
                      <div className="flex items-center justify-between gap-3 text-gray-600">
                        <div className="flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-rose-500" />
                          <span>Pending QC</span>
                        </div>
                        <span className="font-bold text-gray-900 font-mono">{jwStats.pendingQcReturns}</span>
                      </div>
                      <div className="flex items-center justify-between gap-3 text-gray-600">
                        <div className="flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-amber-500" />
                          <span>Mismatch</span>
                        </div>
                        <span className="font-bold text-gray-900 font-mono">{jwStats.mismatchReturns}</span>
                      </div>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-rose-200/50 flex items-center justify-between text-xs font-semibold text-rose-600 group-hover:text-rose-700">
                    <span>Reconcile Vendor Returns</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>

                {/* 4. Traceability Status */}
                <div
                  onClick={() => handleTabChange('reports')}
                  className="bg-gradient-to-b from-[#FFF9F0] to-[#FEF3E2] border border-[#FEE5C2] rounded-3xl p-5 shadow-xs flex flex-col justify-between h-[175px] hover:shadow-md transition-all cursor-pointer group active:scale-95"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                        <Link2 className="w-4 h-4" />
                      </div>
                      <span className="text-sm font-bold text-gray-900">Traceability Status</span>
                    </div>
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0" />
                  </div>
                  <div className="flex items-center justify-between my-2">
                    <div className="text-3xl font-black text-gray-900 font-mono">
                      {jwStats.traceabilityRate}
                    </div>
                    <div className="space-y-1 text-xs">
                      <div className="flex items-center justify-between gap-3 text-gray-600">
                        <div className="flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-amber-500" />
                          <span>Linked Batches</span>
                        </div>
                        <span className="font-bold text-gray-900 font-mono">{jwStats.linkedBatches}</span>
                      </div>
                      <div className="flex items-center justify-between gap-3 text-gray-600">
                        <div className="flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-blue-500" />
                          <span>Linked Serials</span>
                        </div>
                        <span className="font-bold text-gray-900 font-mono">{jwStats.linkedSerials}</span>
                      </div>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-amber-200/50 flex items-center justify-between text-xs font-semibold text-amber-600 group-hover:text-amber-700">
                    <span>Component Traceability</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                {moduleKpiCards.map((card, idx) => {
                  const CardIcon = card.icon;
                  const themeIndex = idx % 4;
                  const themes = [
                    {
                      gradient: 'bg-gradient-to-br from-[#FAF5FF] via-[#FCF8FF] to-[#EFF6FF]',
                      border: 'border-[#E9D5FF]/80 hover:border-purple-400',
                      iconBox: 'bg-purple-100/80 text-purple-700 border-purple-200',
                      badge: 'bg-purple-100/80 text-purple-800 border-purple-200',
                      hoverText: 'group-hover:text-purple-600',
                      type: 'bars'
                    },
                    {
                      gradient: 'bg-gradient-to-br from-[#EFF6FF] via-[#F8FBFE] to-[#E0F2FE]',
                      border: 'border-[#BFDBFE]/80 hover:border-blue-400',
                      iconBox: 'bg-blue-100/80 text-blue-700 border-blue-200',
                      badge: 'bg-blue-100/80 text-blue-800 border-blue-200',
                      hoverText: 'group-hover:text-blue-600',
                      type: 'wave'
                    },
                    {
                      gradient: 'bg-gradient-to-br from-[#ECFDF5] via-[#F5FCF8] to-[#E6FAF5]',
                      border: 'border-[#A7F3D0]/80 hover:border-emerald-400',
                      iconBox: 'bg-emerald-100/80 text-emerald-700 border-emerald-200',
                      badge: 'bg-emerald-100/80 text-emerald-800 border-emerald-200',
                      hoverText: 'group-hover:text-emerald-600',
                      type: 'ring'
                    },
                    {
                      gradient: 'bg-gradient-to-br from-[#FFFBEB] via-[#FFFDF5] to-[#FEF3C7]/60',
                      border: 'border-[#FDE68A]/80 hover:border-amber-400',
                      iconBox: 'bg-amber-100/80 text-amber-700 border-amber-200',
                      badge: 'bg-amber-100/80 text-amber-800 border-amber-200',
                      hoverText: 'group-hover:text-amber-600',
                      type: 'steps'
                    }
                  ];
                  const theme = themes[themeIndex];

                  return (
                    <div
                      key={idx}
                      onClick={card.onClick}
                      className={`${theme.gradient} rounded-3xl p-5 border ${theme.border} shadow-2xs hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between min-h-[160px] cursor-pointer group active:scale-[0.98] relative overflow-hidden`}
                    >
                      <div className="flex items-start justify-between">
                        <span className="text-xs font-bold text-gray-900 tracking-tight">{card.label}</span>
                        <div className={`w-9 h-9 rounded-2xl ${theme.iconBox} border flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform`}>
                          <CardIcon className="w-4 h-4 stroke-[2.2]" />
                        </div>
                      </div>

                      <div className="flex items-end justify-between my-2">
                        <div className="text-2xl sm:text-3xl font-black text-[#0F172A] tracking-tight">{card.value}</div>
                        
                        {/* Animated Micro-Data Graphic matching Overview Telemetry */}
                        {theme.type === 'bars' && (
                          <div className="w-16 h-7 flex items-end gap-1">
                            {[35, 55, 48, 72, 95].map((h, i) => (
                              <div 
                                key={i} 
                                style={{ 
                                  height: isKpiAnimated ? `${h}%` : '0%', 
                                  transition: `height 750ms cubic-bezier(0.34, 1.3, 0.64, 1) ${i * 45}ms` 
                                }} 
                                className="flex-1 bg-purple-500/80 rounded-t-xs"
                              />
                            ))}
                          </div>
                        )}
                        {theme.type === 'wave' && (
                          <svg className="w-18 h-7 overflow-visible" viewBox="0 0 60 20">
                            <path 
                              d="M 0 16 Q 15 4, 30 12 T 60 4" 
                              fill="none" 
                              stroke="#2563EB" 
                              strokeWidth="2.4" 
                              strokeLinecap="round"
                              strokeDasharray="100"
                              strokeDashoffset={isKpiAnimated ? 0 : 100}
                              style={{ transition: 'stroke-dashoffset 900ms ease-out 150ms' }}
                            />
                          </svg>
                        )}
                        {theme.type === 'ring' && (
                          <div className="relative w-8 h-8 flex-shrink-0">
                            <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                              <circle cx="18" cy="18" r="14" fill="none" stroke="#D1FAE5" strokeWidth="4" />
                              <circle 
                                cx="18" cy="18" r="14" fill="none" 
                                stroke="#10B981" strokeWidth="4" 
                                strokeDasharray={`${isKpiAnimated ? 72 : 0} 88`} 
                                strokeLinecap="round" 
                                style={{ transition: 'stroke-dasharray 900ms ease-out 250ms' }}
                              />
                            </svg>
                          </div>
                        )}
                        {theme.type === 'steps' && (
                          <div className="w-16 h-7 flex items-end gap-1.5">
                            {[45, 65, 85, 100].map((h, i) => (
                              <div 
                                key={i} 
                                style={{ 
                                  height: isKpiAnimated ? `${h}%` : '0%', 
                                  transition: `height 700ms ease-out ${i * 60}ms` 
                                }} 
                                className="flex-1 bg-amber-500/80 rounded-t-xs"
                              />
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="pt-2 border-t border-black/5 flex items-center justify-between text-xs text-gray-500">
                        <span className={`px-2.5 py-0.5 rounded-full ${theme.badge} border font-bold text-[10px]`}>
                          {card.badge}
                        </span>
                        <ChevronRight className={`w-3.5 h-3.5 text-gray-400 ${theme.hoverText} group-hover:translate-x-0.5 transition-all`} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Row of 4 Quick Actions (Prompt 10 Section 3) */}
            <div>
              <h3 className="text-lg font-black text-gray-900 tracking-tight mb-3">Quick Actions</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {activeHeaderConfig.quickActions.map((qa, qIdx) => {
                  const QaIcon = qa.icon;
                  return (
                    <div
                      key={qIdx}
                      onClick={qa.onClick}
                      className="p-4 rounded-3xl bg-white border border-gray-200/80 hover:border-purple-300 hover:shadow-md transition-all cursor-pointer flex items-center justify-between group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center">
                          <QaIcon className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-gray-900">{qa.label}</h4>
                          <p className="text-xs text-gray-500">{qa.desc}</p>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-purple-600 group-hover:translate-x-1 transition-all" />
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Store Manager Audit & Exception Tracking (Rejected & Deleted) */}
            {sectionKey === 'inventory' && isStoreManager && (
              <div className="pt-2">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="text-lg font-black text-gray-900 tracking-tight flex items-center gap-2">
                      <ShieldCheck className="w-5 h-5 text-purple-700" />
                      <span>Store Manager Audit & Exception Tracking</span>
                    </h3>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Maker-checker governance oversight: Monitor non-conformance quarantines and audit trail of deleted stores records.
                    </p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-purple-100 text-purple-800 border border-purple-200 uppercase tracking-wider">
                    Manager Clearance Vault
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Quarantined / Rejected GRNs */}
                  <div className="p-5 rounded-3xl bg-rose-50/70 border border-rose-200/80 shadow-2xs flex flex-col justify-between">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center border border-rose-200 shrink-0">
                          <AlertTriangle className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="text-sm font-black text-rose-950">Quarantined / Rejected GRNs</h4>
                          <p className="text-xs text-rose-700 mt-0.5">
                            Dock receipts marked RJST or returned during manager review
                          </p>
                        </div>
                      </div>
                      <span className="text-2xl font-black text-rose-900 font-mono">
                        {storesCounts?.grnsRjst || 0}
                      </span>
                    </div>
                    <div className="pt-3 border-t border-rose-200/60 mt-4 flex items-center justify-between">
                      <span className="text-[11px] font-bold text-rose-800">
                        {(storesCounts?.grnsRjst || 0) > 0 ? 'Requires vendor return or scrap action' : 'No rejected receipts pending'}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleTabChange('grns', 'REJECTED')}
                        className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-2xs transition-all cursor-pointer"
                      >
                        Review Quarantines
                      </button>
                    </div>
                  </div>

                  {/* Deleted Stores Records */}
                  <div className="p-5 rounded-3xl bg-gray-50 border border-gray-200 shadow-2xs flex flex-col justify-between">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-gray-200 text-gray-700 flex items-center justify-center border border-gray-300 shrink-0">
                          <Trash2 className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="text-sm font-black text-gray-900">Deleted Stores Records</h4>
                          <p className="text-xs text-gray-600 mt-0.5">
                            Archived GRNs and stores records with immutable reason audit
                          </p>
                        </div>
                      </div>
                      <span className="text-2xl font-black text-gray-900 font-mono">
                        {storesCounts?.deletedGrns || 0}
                      </span>
                    </div>
                    <div className="pt-3 border-t border-gray-200 mt-4 flex items-center justify-between">
                      <span className="text-[11px] font-bold text-gray-700">
                        Permanent audit trail preserved
                      </span>
                      <button
                        type="button"
                        onClick={() => handleTabChange('grns', 'DELETED')}
                        className="px-3 py-1.5 rounded-xl bg-gray-800 hover:bg-black text-white text-xs font-bold shadow-2xs transition-all cursor-pointer"
                      >
                        View Deleted GRNs
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Production Manager Audit & Exception Tracking (Matching Picture 2) */}
            {sectionKey === 'production' && isProductionManager && (
              <div className="pt-2">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="text-lg font-black text-gray-900 tracking-tight flex items-center gap-2">
                      <ShieldCheck className="w-5 h-5 text-purple-700" />
                      <span>Manager Audit & Exception Tracking</span>
                    </h3>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Maker-checker governance oversight: Monitor rejected orders returned to staff and audit trail of deleted MO records.
                    </p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-purple-100 text-purple-800 border border-purple-200 uppercase tracking-wider">
                    Manager Clearance Vault
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Returned to Staff - Rejected MOs & MRS */}
                  <div className="p-5 rounded-3xl bg-rose-50/70 border border-rose-200/80 shadow-2xs flex flex-col justify-between">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center border border-rose-200 shrink-0">
                          <XCircle className="w-5 h-5" />
                        </div>
                        <div>
                          <span className="text-[10px] font-black uppercase tracking-wider text-rose-600 block">
                            Returned to Staff
                          </span>
                          <h4 className="text-sm font-black text-rose-950 mt-0.5">Rejected MOs & MRS</h4>
                          <p className="text-xs text-rose-700 mt-0.5">
                            Returned with audit remarks for staff rectification
                          </p>
                        </div>
                      </div>
                      <span className="text-2xl font-black text-rose-900 font-mono">
                        {productionCounts?.rejectedMos || 0}
                      </span>
                    </div>
                    <div className="pt-3 border-t border-rose-200/60 mt-4 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-200">
                          {productionCounts?.rejectedMos || 0} Rejected MOs
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-200">
                          {productionCounts?.rejectedSlips || 0} Rejected MRS
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleTabChange('orders', 'rejected')}
                        className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-2xs transition-all cursor-pointer flex items-center gap-1"
                      >
                        <span>Review</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Preserved Audit Tracker - Deleted MOs & MRS */}
                  <div className="p-5 rounded-3xl bg-gray-50 border border-gray-200 shadow-2xs flex flex-col justify-between">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-gray-200 text-gray-700 flex items-center justify-center border border-gray-300 shrink-0">
                          <Trash2 className="w-5 h-5" />
                        </div>
                        <div>
                          <span className="text-[10px] font-black uppercase tracking-wider text-gray-500 block">
                            Preserved Audit Tracker
                          </span>
                          <h4 className="text-sm font-black text-gray-900 mt-0.5">Deleted MOs & MRS</h4>
                          <p className="text-xs text-gray-600 mt-0.5">
                            Preserved with actor justification & timestamps
                          </p>
                        </div>
                      </div>
                      <span className="text-2xl font-black text-gray-900 font-mono">
                        {productionCounts?.totalDeleted || 0}
                      </span>
                    </div>
                    <div className="pt-3 border-t border-gray-200 mt-4 flex items-center justify-between">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-gray-200 text-gray-800">
                        {productionCounts?.totalDeleted || 0} Deleted MOs
                      </span>
                      <button
                        type="button"
                        onClick={() => handleTabChange('orders', 'deleted')}
                        className="px-3 py-1.5 rounded-xl bg-gray-800 hover:bg-black text-white text-xs font-bold shadow-2xs transition-all cursor-pointer flex items-center gap-1"
                      >
                        <span>Audit Trail</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Production Staff Maker-Checker Pipeline (Matching Picture 1) */}
            {sectionKey === 'production' && !isProductionManager && (
              <div className="pt-2">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="text-lg font-black text-gray-900 tracking-tight flex items-center gap-2">
                      <Clock className="w-5 h-5 text-purple-700" />
                      <span>Maker-Checker Pipeline</span>
                    </h3>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Live status of your submitted manufacturing orders awaiting manager authorization.
                    </p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-800 border border-amber-200 uppercase tracking-wider">
                    {productionCounts?.pendingMos || 0} Pending
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div 
                    onClick={() => handleTabChange('orders', 'pending')}
                    className="p-5 rounded-3xl bg-amber-50/70 border border-amber-200/80 shadow-2xs cursor-pointer hover:shadow-md transition-all flex flex-col justify-between"
                  >
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700">Pending Review</span>
                      <div className="text-2xl font-black text-amber-950 font-mono mt-1">{productionCounts?.pendingMos || 0} MOs</div>
                      <p className="text-xs text-amber-800/80 mt-1">Awaiting Manager sign-off</p>
                    </div>
                    <div className="pt-3 border-t border-amber-200/60 mt-3 flex items-center justify-between text-xs font-bold text-amber-800">
                      <span>View Pending</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  </div>

                  <div 
                    onClick={() => handleTabChange('orders', 'approved')}
                    className="p-5 rounded-3xl bg-emerald-50/70 border border-emerald-200/80 shadow-2xs cursor-pointer hover:shadow-md transition-all flex flex-col justify-between"
                  >
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">Approved (Released)</span>
                      <div className="text-2xl font-black text-emerald-950 font-mono mt-1">{productionCounts?.approvedMos || 4} MOs</div>
                      <p className="text-xs text-emerald-800/80 mt-1">Ready or executing on shop floor</p>
                    </div>
                    <div className="pt-3 border-t border-emerald-200/60 mt-3 flex items-center justify-between text-xs font-bold text-emerald-800">
                      <span>View Approved</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  </div>

                  <div 
                    onClick={() => handleTabChange('orders', 'rejected')}
                    className="p-5 rounded-3xl bg-rose-50/70 border border-rose-200/80 shadow-2xs cursor-pointer hover:shadow-md transition-all flex flex-col justify-between"
                  >
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-rose-700">Rejected (Returned)</span>
                      <div className="text-2xl font-black text-rose-950 font-mono mt-1">{productionCounts?.rejectedMos || 0} MOs</div>
                      <p className="text-xs text-rose-800/80 mt-1">Requires staff re-evaluation</p>
                    </div>
                    <div className="pt-3 border-t border-rose-200/60 mt-3 flex items-center justify-between text-xs font-bold text-rose-800">
                      <span>Re-evaluate Now</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Section Viewport Container */}
        <div>
          {/* Dynamic Section Content Based on Key */}
          <div className="transition-all">
            {/* OVERVIEW SECTION */}
            {sectionKey === 'overview' && (
              <OverviewDashboard {...sharedProps} onSelectTab={handleTabChange} />
            )}

            {/* PROCUREMENT SECTION */}
            {sectionKey === 'procurement' && (
              activeTab !== 'dashboard' && <PurchasePortal {...sharedProps} externalTab={activeTab} />
            )}

            {/* INVENTORY SECTION */}
            {sectionKey === 'inventory' && (
              activeTab !== 'dashboard' && <StoresPortal {...sharedProps} externalTab={activeTab} externalFilter={activeFilter} />
            )}

            {/* PRODUCTION SECTION (Includes dedicated SIEME BEE MRP & Planning sub-tabs) */}
            {sectionKey === 'production' && (
              isMrpSubTab && isProductionPlannerOrManager ? (
                <MrpPortal
                  {...sharedProps}
                  externalTab={activeTab.replace('mrp_', '')}
                  onNavigateTab={(sub) => handleTabChange(`mrp_${sub}`)}
                />
              ) : (
                activeTab !== 'dashboard' && activeTab !== 'overview' && (
                  <ProductionPortal {...sharedProps} externalTab={isMrpSubTab ? 'orders' : activeTab} externalFilter={activeFilter} />
                )
              )
            )}

            {/* JOB WORK SECTION */}
            {sectionKey === 'job-work' && (
              activeTab !== 'dashboard' && <JobWorkPortal {...sharedProps} externalTab={activeTab} externalFilter={activeFilter} />
            )}

            {/* ASSEMBLY & TRACEABILITY SECTION */}
            {sectionKey === 'traceability' && (
              <AssemblyPortal 
                {...sharedProps} 
                externalTab={activeTab} 
                externalFilter={activeFilter}
                onNavigateTab={handleTabChange} 
              />
            )}

            {/* SALES SECTION */}
            {sectionKey === 'sales' && (
              <SalesPortal 
                {...sharedProps} 
                externalTab={activeTab === 'dashboard' ? 'overview' : activeTab} 
                externalFilter={activeFilter}
                onNavigateTab={handleTabChange}
              />
            )}

            {/* QUALITY SECTION */}
            {sectionKey === 'quality' && (
              activeTab !== 'dashboard' && <QualityPortal {...sharedProps} isEmbedded={true} externalTab={activeTab} externalFilter={activeFilter} />
            )}

            {/* FINANCIAL EXPOSURE SECTION */}
            {sectionKey === 'financial' && (
              activeTab !== 'dashboard' && <LedgerPortal {...sharedProps} externalTab={activeTab} />
            )}

            {/* OPEN ALERTS SECTION */}
            {sectionKey === 'alerts' && (
              activeTab !== 'dashboard' && <AlertsPortal {...sharedProps} externalTab={activeTab} />
            )}

            {/* ACCOUNTABILITY SECTION */}
            {sectionKey === 'accountability' && (
              activeTab !== 'dashboard' && <AdminPortal {...sharedProps} externalTab={activeTab} />
            )}
          </div>
        </div>

      </div>

      {/* Universal Module Report Export Modal */}
      {reportModalOpen && (
        <ModuleReportModal
          isOpen={reportModalOpen}
          onClose={() => setReportModalOpen(false)}
          moduleKey={sectionKey}
          defaultDateRange={dateRange}
        />
      )}
    </div>
  );
};
