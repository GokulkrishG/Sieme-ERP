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
  Trash2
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
    dashboard: {
      title: 'Production Command Center & Floor Loading',
      subtitle: 'Work-in-progress valuation, assembly schedules & bottleneck tracking'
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
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Store Manager access for stores module deletion / approval workflow
  const isStoreManager = activeRole === 'SUPER_ADMIN' || activeRole === 'ADMIN' || activeRole === 'CEO' || activeRole === 'STORES_MANAGER' || activeRole === 'STORES_HEAD';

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
  const activeTab = urlTab || 'dashboard';
  const urlFilter = searchParams.get('filter');
  const activeFilter = urlFilter || 'ALL';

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

  // Resolve dynamic purpose-driven title & subtitle
  const activeMeta = SECTION_METADATA[sectionKey]?.[activeTab] || {
    title: subtitle || `${title} Operations & Management`,
    subtitle: 'A connected view of procurement, inventory, quality and manufacturing operations.'
  };

  // Helper to get real-time badge count for any tab
  const getBadgeCount = (tabId) => {
    switch (tabId) {
      case 'partners': return store.vendors?.length;
      case 'requisitions': return store.purchaseRequisitions?.length;
      case 'orders': 
        if (sectionKey === 'production') return store.manufacturingOrders?.length;
        if (sectionKey === 'sales') return store.salesOrders?.length;
        return store.purchaseOrders?.length;
      case 'grn': return store.grnList?.length;
      case 'putaway': return store.rackPutawayTasks?.length;
      case 'ledger': return store.stockLedger?.length;
      case 'adjustments': return store.stockAdjustments?.length;
      case 'inspections': return store.qcInspections?.length;
      case 'okst': return store.acceptedStockList?.length;
      case 'rjst': return store.rejectedStockList?.length;
      case 'fasteners': return store.fastenerCounts?.length;
      case 'assembly': return store.pumpAssemblies?.length;
      case 'tests': return store.pumpTests?.length;
      case 'slips': return store.materialRequisitionSlips?.length;
      case 'jw_mo': return store.jobWorkOrders?.length;
      case 'jw_slips': return store.jobWorkSlips?.length;
      case 'pos': return store.jobWorkPOs?.length;
      case 'dcs': return store.jobWorkDispatches?.length;
      case 'returns': return store.jobWorkReturns?.length;
      case 'customers': return store.customers?.length;
      case 'dispatches': return store.salesDispatches?.length;
      case 'invoices': return store.salesInvoices?.length;
      case 'warranty': return store.warrantyClaims?.length;
      case 'approvals': return store.approvalsQueue?.length;
      case 'audit': return store.auditLogs?.length;
      case 'shortages': return store.alerts?.filter(a => a.type === 'shortage')?.length || 4;
      case 'overdue_pos': return store.alerts?.filter(a => a.type === 'overdue')?.length || 2;
      case 'blocked_stock': return store.alerts?.filter(a => a.type === 'quarantine')?.length || 1;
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
          { label: 'PURCHASE REQUISITIONS', value: store.purchaseRequisitions?.length || 0, badge: 'Active PRs', icon: ShoppingCart, color: 'purple' },
          { label: 'PURCHASE ORDERS', value: store.purchaseOrders?.length || 0, badge: 'Committed POs', icon: Package, color: 'blue' },
          { label: 'APPROVED PARTNERS', value: store.vendors?.length || 0, badge: 'Active Vendors', icon: Building, color: 'emerald' },
          { label: 'GOODS RECEIPTS', value: store.grnList?.length || 12, badge: 'Inward GRN', icon: Truck, color: 'amber' }
        ];
      case 'inventory':
        return [
          { label: 'GOODS RECEIPTS (GRN)', value: `${storesCounts?.grns || 37} GRNs`, badge: `${storesCounts?.grnsOkst || 17} OKST Passed`, icon: FileText, color: 'purple', onClick: () => handleTabChange('grns') },
          { label: 'WAREHOUSE RACKS', value: `${storesCounts?.racks || 12} Racks`, badge: `${storesCounts?.components || 20} Piece Serials`, icon: Boxes, color: 'blue', onClick: () => handleTabChange('racks') },
          { label: 'STOCK LEDGER', value: `${storesCounts?.ledgerTotal || 85} Events`, badge: `+${storesCounts?.surplusLedger || 0} In / -${storesCounts?.shortageLedger || 0} Out`, icon: Database, color: 'emerald', onClick: () => handleTabChange('ledger') },
          { label: 'STOCK ADJUSTMENTS', value: `${storesCounts?.saTotal || 3} Audits`, badge: `${storesCounts?.saApproved || 0} Approved`, icon: Edit3, color: 'amber', onClick: () => handleTabChange('adjustments') }
        ];
      case 'production':
        return [
          { label: 'MANUFACTURING ORDERS', value: store.manufacturingOrders?.length || 8, badge: 'In Production', icon: Factory, color: 'purple' },
          { label: 'MATERIAL SLIPS (MRS)', value: store.materialRequisitionSlips?.length || 14, badge: 'Issued to WIP', icon: FileText, color: 'blue' },
          { label: 'PUMP ASSEMBLIES', value: store.pumpAssemblies?.length || 18, badge: 'Units Built', icon: Boxes, color: 'emerald' },
          { label: 'TEST CERTIFICATIONS', value: store.pumpTests?.length || 16, badge: '100% Passed', icon: CheckCircle2, color: 'amber' }
        ];
      case 'job-work':
        return [
          { label: 'JW MANUFACTURING', value: store.jobWorkOrders?.length || 6, badge: 'Active Orders', icon: Factory, color: 'purple' },
          { label: 'DELIVERY CHALLANS', value: store.jobWorkDispatches?.length || 10, badge: 'DCs Issued', icon: Truck, color: 'blue' },
          { label: 'INWARD RETURNS', value: store.jobWorkReturns?.length || 8, badge: 'Reconciled', icon: RotateCcw, color: 'emerald' },
          { label: 'GENEALOGY LINKS', value: '100%', badge: 'Batch Traced', icon: Layers, color: 'amber' }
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
      case 'production': return Factory;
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
          title: 'Sales and Dispatch',
          subtitle: 'Customers, sales orders, dispatches and invoices',
          buttons: [
            { label: 'New Sales Order', onClick: () => handleTabChange('orders') }
          ],
          quickActions: [
            { label: 'New Sales Order', desc: 'Book customer SO', icon: Plus, onClick: () => handleTabChange('orders') },
            { label: 'New Customer', desc: 'Register buyer KYC', icon: Building, onClick: () => handleTabChange('customers') },
            { label: 'New Dispatch', desc: 'Pack & gate-pass DC', icon: Truck, onClick: () => handleTabChange('dispatches') },
            { label: 'Generate Invoice', desc: 'Tax invoice & payment', icon: CreditCard, onClick: () => handleTabChange('invoices') }
          ]
        };
      case 'procurement':
        return {
          title: 'Purchase',
          subtitle: 'Requisitions, orders, receipts and supplier performance',
          buttons: [
            { label: 'New PR', onClick: () => handleTabChange('requisitions') },
            { label: 'New PO', onClick: () => handleTabChange('orders') }
          ],
          quickActions: [
            { label: 'New PR', desc: 'Material requisition', icon: Plus, onClick: () => handleTabChange('requisitions') },
            { label: 'New PO', desc: 'Purchase contract', icon: ShoppingCart, onClick: () => handleTabChange('orders') },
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
          title: 'Production',
          subtitle: 'Manufacturing orders, material slips and assembly',
          buttons: [
            { label: 'New MO', onClick: () => handleTabChange('orders') }
          ],
          quickActions: [
            { label: 'New MO', desc: 'Production order', icon: Plus, onClick: () => handleTabChange('orders') },
            { label: 'New MRS', desc: 'Material requisition slip', icon: FileText, onClick: () => handleTabChange('slips') },
            { label: 'Scan Assembly', desc: 'Build validation lock', icon: Boxes, onClick: () => handleTabChange('orders') },
            { label: 'View Reports', desc: 'Shop floor loading & WIP', icon: FileSpreadsheet, onClick: () => setReportModalOpen(true) }
          ]
        };
      case 'job-work':
        return {
          title: 'Job Work',
          subtitle: 'Outside processing, challans and returns',
          buttons: [
            { label: 'New JW Order', onClick: () => handleTabChange('jw_mo') }
          ],
          quickActions: [
            { label: 'New JW Order', desc: 'Outside process order', icon: Plus, onClick: () => handleTabChange('jw_mo') },
            { label: 'New DC', desc: 'Outward Delivery Challan', icon: Truck, onClick: () => handleTabChange('dcs') },
            { label: 'Receive Return', desc: 'Inward challan reconciliation', icon: RotateCcw, onClick: () => handleTabChange('returns') },
            { label: 'Genealogy', desc: 'Component conversion tree', icon: Layers, onClick: () => handleTabChange('genealogy') }
          ]
        };
      case 'traceability':
        return {
          title: 'Assembly and Test',
          subtitle: 'Pump builds and tests',
          buttons: [
            { label: 'Start Build', onClick: () => handleTabChange('assembly') }
          ],
          quickActions: [
            { label: 'Start Build', desc: 'Serial assembly lock', icon: Plus, onClick: () => handleTabChange('assembly') },
            { label: 'Record Test', desc: 'Hydrostatic & Q-H curve', icon: CheckCircle2, onClick: () => handleTabChange('tests') },
            { label: 'Fastener Count', desc: 'Weight-based audit', icon: Package, onClick: () => handleTabChange('fasteners') },
            { label: 'View Reports', desc: 'Digital Birth Certificates', icon: FileSpreadsheet, onClick: () => setReportModalOpen(true) }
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
            { label: 'Add User', onClick: () => handleTabChange('approvals') }
          ],
          quickActions: [
            { label: 'Add User', desc: 'Provision employee account', icon: Plus, onClick: () => handleTabChange('approvals') },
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
            { label: 'Create Record', desc: 'Primary departmental workflow', icon: Plus, onClick: () => {} },
            { label: 'View Register', desc: 'Browse operational records', icon: FileText, onClick: () => {} },
            { label: 'Export Data', desc: 'Generate Excel spreadsheet', icon: FileSpreadsheet, onClick: () => setReportModalOpen(true) },
            { label: 'Audit Trail', desc: 'Governance & log verification', icon: ShieldCheck, onClick: () => {} }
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
              onClick={() => handleTabChange('dashboard')}
              title="Overview"
              className={`w-full flex items-center ${isSidebarOpen ? 'gap-3 px-3.5' : 'justify-center px-2'} py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer text-left ${
                activeTab === 'dashboard'
                  ? 'bg-purple-100/70 text-purple-900 shadow-2xs font-extrabold'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <LayoutGrid className="w-4 h-4 text-purple-700 shrink-0" />
              {isSidebarOpen && <span>Overview</span>}
            </button>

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
                        {storesCounts?.saApproved || 0}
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
          ) : rawTabs.length > 0 && (
            <div className="space-y-1">
              {isSidebarOpen && (
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 px-3 block mb-1">
                  {title} Operations
                </span>
              )}
              {rawTabs.map((tab) => {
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

          {/* Section: REPORTS & EXPORTS (Excluded for inventory & quality to avoid duplicate entry with dedicated Reports & Registers) */}
          {sectionKey !== 'inventory' && sectionKey !== 'quality' && (
            <div className="space-y-1 pt-2 border-t border-gray-100">
              {isSidebarOpen && (
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 px-3 block mb-1">
                  Reports & Exports
                </span>
              )}
              <button
                type="button"
                onClick={() => {
                  if (sectionKey === 'quality') {
                    handleTabChange('reports');
                  } else {
                    setReportModalOpen(true);
                  }
                }}
                title={
                  sectionKey === 'quality'
                    ? 'IQC Reports & Registers'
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

        {/* Full-Width Greeting / Page Header Card (Radius 20px, 24px Title) */}
        {sectionKey !== 'overview' && (sectionKey !== 'inventory' || activeTab === 'dashboard') && (
          <div className="bg-white rounded-3xl border border-gray-200/80 p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-white text-purple-700 border border-purple-200/80 shadow-xs flex items-center justify-center shrink-0">
                <ModuleIcon className="w-6 h-6" />
              </div>
              <div className="space-y-2">
                {/* Row 1: Back Navigation Button */}
                {sectionKey === 'inventory' && activeTab !== 'dashboard' && (
                  <div>
                    <button
                      type="button"
                      onClick={() => handleTabChange('dashboard')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold transition-all shadow-2xs active:scale-95 cursor-pointer"
                      title="Back to Stores Overview"
                    >
                      <ArrowLeft className="w-3.5 h-3.5 text-gray-600" />
                      <span>Back to Overview</span>
                    </button>
                  </div>
                )}

                {/* Row 2: Title and Role Capsule */}
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
                    {activeTab === 'dashboard'
                      ? activeHeaderConfig.title
                      : activeMeta.title}
                  </h1>
                  <span className="px-3 py-1 rounded-full bg-purple-100/80 text-purple-800 text-xs font-bold border border-purple-200">
                    {userRoleDisplay}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-gray-600 mt-1 max-w-2xl leading-relaxed truncate">
                  {activeTab === 'dashboard' ? activeHeaderConfig.subtitle : activeMeta.subtitle}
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

        {/* When activeTab === 'dashboard': render 4 KPI cards + 4 Quick Actions (for operational modules) */}
        {activeTab === 'dashboard' && sectionKey !== 'overview' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Row of 4 KPI Metric Cards (Equal Height) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {moduleKpiCards.map((card, idx) => {
                const CardIcon = card.icon;
                return (
                  <div
                    key={idx}
                    onClick={card.onClick}
                    className="bg-white rounded-3xl p-5 border border-gray-200/80 shadow-xs hover:border-purple-300 hover:shadow-md transition-all flex flex-col justify-between h-[155px] cursor-pointer group active:scale-95"
                  >
                    <div className="flex items-start justify-between">
                      <span className="text-xs font-bold text-gray-900">{card.label}</span>
                      <div className="w-9 h-9 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                        <CardIcon className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="my-2">
                      <div className="text-3xl font-black text-gray-900">{card.value}</div>
                    </div>
                    <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                      <span className="px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 font-bold text-[10px]">
                        {card.badge}
                      </span>
                      <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
                    </div>
                  </div>
                );
              })}
            </div>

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

            {/* PRODUCTION SECTION */}
            {sectionKey === 'production' && (
              activeTab !== 'dashboard' && <ProductionPortal {...sharedProps} externalTab={activeTab} />
            )}

            {/* JOB WORK SECTION */}
            {sectionKey === 'job-work' && (
              activeTab !== 'dashboard' && <JobWorkPortal {...sharedProps} externalTab={activeTab} />
            )}

            {/* ASSEMBLY & TRACEABILITY SECTION */}
            {sectionKey === 'traceability' && (
              activeTab === 'assembly' || activeTab === 'tests' || activeTab === 'fasteners'
                ? <AssemblyPortal {...sharedProps} externalTab={activeTab} />
                : (activeTab !== 'dashboard' && <TraceabilityExplorer {...sharedProps} externalTab={activeTab} onSelectTab={handleTabChange} />)
            )}

            {/* SALES SECTION */}
            {sectionKey === 'sales' && (
              activeTab !== 'dashboard' && <SalesPortal {...sharedProps} externalTab={activeTab} />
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
