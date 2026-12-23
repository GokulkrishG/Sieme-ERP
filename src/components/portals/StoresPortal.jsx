import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  PackageCheck, 
  Plus, 
  Layers, 
  QrCode, 
  Building2, 
  CheckCircle2, 
  AlertCircle, 
  AlertTriangle,
  MapPin,
  ArrowRight,
  ArrowLeft,
  Boxes,
  Search,
  Filter,
  Eye,
  X,
  Clock,
  Truck,
  FileText,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  RotateCw,
  ShieldCheck,
  ShieldAlert,
  Lock,
  Scale,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
  Factory,
  History,
  SlidersHorizontal,
  FileSpreadsheet,
  Download,
  Calendar,
  Database,
  Trash2,
  RotateCcw,
  ShoppingCart
} from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { StatusBadge } from '../common/StatusBadge';
import { EmptyState } from '../common/EmptyState';
import { FinseraBreadcrumb } from '../layout/FinseraBreadcrumb';
import { DateRangePicker } from '../common/DateRangePicker';
import { exportTableToExcel } from '../../services/excelExportService';
import { selectEffectiveBom } from '../../services/mrpEngineService';
import { generateReportDataset, MODULE_REPORT_CONFIGS } from '../../services/reportGenerationService';
import { parseDateRangeString } from '../../utils/dateUtils';
import { useNavigate, useSearchParams } from 'react-router-dom';
import SearchableSelect from '../common/SearchableSelect';
import { ITEM_FLOW_BUCKETS, reconcileBatchFlow } from '../../services/itemFlowService';

// =========================================================================
// COLUMN VISIBILITY DROPDOWN COMPONENT (Filter Columns / Show All / Reset)
// =========================================================================
const ColumnVisibilityDropdown = ({
  columns = [],
  visibleKeys = [],
  onToggleKey,
  onShowAll,
  onReset,
  label = "Filter Columns"
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleOutside);
    }
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [isOpen]);

  const allVisible = columns.length > 0 && visibleKeys.length === columns.length;

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-bold transition-all active:scale-95 cursor-pointer flex-shrink-0 ${
          allVisible
            ? 'bg-purple-600 text-white border-purple-600 shadow-2xs'
            : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50 hover:text-purple-700 shadow-2xs'
        }`}
        title="Show or hide table columns"
      >
        <SlidersHorizontal className="w-3.5 h-3.5" />
        <span>{allVisible ? `All Columns (${columns.length})` : `${label} (${visibleKeys.length}/${columns.length})`}</span>
        <ChevronDown className={`w-3 h-3 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-gray-200 p-3 z-50 animate-modal-pop text-left space-y-2 max-h-80 overflow-y-auto">
          <div className="flex items-center justify-between pb-2 border-b border-gray-100 text-xs">
            <span className="font-bold text-gray-800">Display Columns</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onShowAll}
                className="text-[11px] font-bold text-purple-600 hover:text-purple-800 hover:underline cursor-pointer"
              >
                Show All
              </button>
              {onReset && (
                <>
                  <span className="text-gray-300">|</span>
                  <button
                    type="button"
                    onClick={onReset}
                    className="text-[11px] font-semibold text-gray-500 hover:text-gray-700 hover:underline cursor-pointer"
                  >
                    Reset
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="space-y-1.5 pt-1">
            {columns.map(col => {
              const isChecked = visibleKeys.includes(col.key);
              return (
                <label
                  key={col.key}
                  className="flex items-center gap-2.5 px-2 py-1.5 rounded-xl hover:bg-purple-50/60 cursor-pointer text-xs text-gray-700 transition-colors select-none"
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => onToggleKey(col.key)}
                    className="rounded text-purple-600 focus:ring-purple-500 w-3.5 h-3.5 cursor-pointer accent-purple-600"
                  />
                  <span className={`truncate ${isChecked ? 'font-medium text-gray-900' : 'text-gray-400'}`}>
                    {col.label}
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

// Column Definitions for Stores Tables
const GRN_TABLE_COLUMNS = [
  { key: 'grnNo', label: 'GRN No & Timestamp' },
  { key: 'poDetails', label: 'Linked PO & Vendor' },
  { key: 'itemDetails', label: 'Component Details' },
  { key: 'quantities', label: 'Inward Qty' },
  { key: 'challan', label: 'DC & Invoice Ref' },
  { key: 'rack', label: 'Stores Putaway Rack' },
  { key: 'status', label: 'Inspection State' },
  { key: 'actions', label: 'Actions' }
];

const LEDGER_TABLE_COLUMNS = [
  { key: 'ledgerId', label: 'Ledger ID & Timestamp' },
  { key: 'item', label: 'Item Details' },
  { key: 'type', label: 'Transaction Type' },
  { key: 'doc', label: 'Reference Document' },
  { key: 'movement', label: 'Custody Movement' },
  { key: 'qty', label: 'Qty (In / Out)' },
  { key: 'balance', label: 'Running Balance' },
  { key: 'recordedBy', label: 'Recorded By' }
];

const SA_TABLE_COLUMNS = [
  { key: 'adjustmentNo', label: 'Adjustment No & Date' },
  { key: 'item', label: 'Item Details' },
  { key: 'rack', label: 'Rack Location' },
  { key: 'systemQty', label: 'System Recorded Qty' },
  { key: 'physicalQty', label: 'Physical Count Qty' },
  { key: 'variance', label: 'Variance (+ / -)' },
  { key: 'reason', label: 'Audit Reason' },
  { key: 'status', label: 'Status & Sign-Off' },
  { key: 'actions', label: 'Actions' }
];

const INWARD_TABLE_COLUMNS = [
  { key: 'poNumber', label: 'PO Number' },
  { key: 'vendor', label: 'Supplier & Vendor' },
  { key: 'itemDetails', label: 'Item Code & Name' },
  { key: 'ordered', label: 'Ordered Qty' },
  { key: 'received', label: 'Received Qty' },
  { key: 'outstanding', label: 'Outstanding Qty' },
  { key: 'actions', label: 'Action' }
];

const COMPONENT_TABLE_COLUMNS = [
  { key: 'componentId', label: 'Component ID' },
  { key: 'itemCode', label: 'Item Code' },
  { key: 'batchNumber', label: 'Batch Number' },
  { key: 'vendor', label: 'Vendor' },
  { key: 'status', label: 'Quality Status' },
  { key: 'location', label: 'Custody Location' },
  { key: 'lifecycle', label: 'Lifecycle State' },
  { key: 'labelStatus', label: 'Label Status' }
];

export const StoresPortal = ({ 
  onOpenScanner, 
  onOpenRoleModal, 
  onOpenBackupModal, 
  onOpenTestGuide,
  isEmbedded = false,
  externalTab = 'grn',
  externalFilter = 'ALL'
}) => {
  const [activeTab, setActiveTab] = useState(
    externalTab === 'stock' || externalTab === 'components' ? 'components' : 
    (externalTab === 'putaway' || externalTab === 'racks' ? 'racks' : 
    (externalTab === 'grn' || externalTab === 'grns' ? 'grns' : 
    (externalTab === 'ledger' ? 'ledger' : 
    (externalTab === 'adjustments' ? 'adjustments' : 
    (externalTab === 'reports' ? 'reports' : externalTab))))) || 'grns'
  );
  const [selectedPoId, setSelectedPoId] = useState('');
  const [feedback, setFeedback] = useState(null);
  const navigate = useNavigate();
  const [, setSearchParams] = useSearchParams();
  const navigateToOverview = () => setSearchParams({ tab: 'dashboard' });

  // GRN Filtering, Search & Modal State
  const [grnFilter, setGrnFilter] = useState(externalFilter || 'ALL'); // 'ALL' | 'QC_PENDING' | 'APPROVED' | 'REJECTED'
  const [grnCategoryTab, setGrnCategoryTab] = useState('ALL'); // 'ALL' | 'PURCHASE_ORDER' | 'JOB_WORK'
  const [grnSearch, setGrnSearch] = useState('');
  const [selectedGrnDetails, setSelectedGrnDetails] = useState(null);
  const [selectedJwGrnDetails, setSelectedJwGrnDetails] = useState(null);
  const [grnPage, setGrnPage] = useState(1);
  const grnPageSize = 10;
  const [inwardModalOpen, setInwardModalOpen] = useState(false);
  // Rack assignment for OKST GRNs (Inventory module role)
  const [assignRackGrn, setAssignRackGrn] = useState(null);
  const [assignRackValue, setAssignRackValue] = useState('');

  // Close any open popup/modal on pressing Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSelectedGrnDetails(null);
        setSelectedJwGrnDetails(null);
        setRejectionModalGrn(null);
        setDeletionModalGrn(null);
        setAssignRackGrn(null);
        setIsCreateSaModalOpen(false);
        setSelectedSaDetails(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Column Visibility States for all Stores Tables
  const [grnVisibleColumns, setGrnVisibleColumns] = useState(GRN_TABLE_COLUMNS.map(c => c.key));
  const toggleGrnColumn = (key) => {
    setGrnVisibleColumns(prev => prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]);
  };

  const [ledgerVisibleColumns, setLedgerVisibleColumns] = useState(LEDGER_TABLE_COLUMNS.map(c => c.key));
  const toggleLedgerColumn = (key) => {
    setLedgerVisibleColumns(prev => prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]);
  };

  const [saVisibleColumns, setSaVisibleColumns] = useState(SA_TABLE_COLUMNS.map(c => c.key));
  const toggleSaColumn = (key) => {
    setSaVisibleColumns(prev => prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]);
  };

  const [inwardVisibleColumns, setInwardVisibleColumns] = useState(INWARD_TABLE_COLUMNS.map(c => c.key));
  const toggleInwardColumn = (key) => {
    setInwardVisibleColumns(prev => prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]);
  };

  const [componentVisibleColumns, setComponentVisibleColumns] = useState(COMPONENT_TABLE_COLUMNS.map(c => c.key));
  const toggleComponentColumn = (key) => {
    setComponentVisibleColumns(prev => prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]);
  };

  // Dedicated Inline Reports Workspace State
  const [activeReportId, setActiveReportId] = useState('stock_by_rack');
  const [reportDateRange, setReportDateRange] = useState('All Dates (Full History)');
  const [reportSearchQuery, setReportSearchQuery] = useState('');
  const [reportPage, setReportPage] = useState(1);
  const reportPageSize = 10;

  const store = useErpStore();
  const availableReports = useMemo(() => MODULE_REPORT_CONFIGS.inventory || [], []);
  const activeReportConfig = useMemo(() => {
    return availableReports.find(r => r.id === activeReportId) || availableReports[0] || {
      id: 'stock_by_rack',
      title: 'Perpetual Stock by Rack',
      columns: []
    };
  }, [availableReports, activeReportId]);

  const reportDateBounds = useMemo(() => {
    return parseDateRangeString(reportDateRange);
  }, [reportDateRange]);

  const reportDataset = useMemo(() => {
    try {
      const res = generateReportDataset('inventory', activeReportId, store, reportDateBounds);
      const cols = res?.columns || activeReportConfig.columns || [];
      const rows = Array.isArray(res?.rows) ? res.rows : (Array.isArray(res) ? res : []);
      return { columns: cols, rows };
    } catch (err) {
      console.warn('Error generating stores report dataset:', err);
      return { columns: activeReportConfig.columns || [], rows: [] };
    }
  }, [activeReportId, store, reportDateBounds, activeReportConfig]);

  const [reportVisibleKeys, setReportVisibleKeys] = useState([]);
  useEffect(() => {
    if (reportDataset.columns && reportDataset.columns.length > 0) {
      setReportVisibleKeys(reportDataset.columns.map(c => c.key));
    }
  }, [activeReportId, reportDataset.columns]);

  const toggleReportColumn = (key) => {
    setReportVisibleKeys(prev => 
      prev.includes(key) 
        ? (prev.length > 1 ? prev.filter(k => k !== key) : prev) 
        : [...prev, key]
    );
  };

  const filteredReportRows = useMemo(() => {
    const list = reportDataset.rows || [];
    if (!reportSearchQuery.trim()) return list;
    const q = reportSearchQuery.toLowerCase().trim();
    return list.filter(row =>
      row && typeof row === 'object' && Object.values(row).some(val =>
        String(val ?? '').toLowerCase().includes(q)
      )
    );
  }, [reportDataset.rows, reportSearchQuery]);

  const totalReportPages = Math.ceil(filteredReportRows.length / reportPageSize) || 1;
  const paginatedReportRows = useMemo(() => {
    const start = (reportPage - 1) * reportPageSize;
    return filteredReportRows.slice(start, start + reportPageSize);
  }, [filteredReportRows, reportPage, reportPageSize]);

  const handleExportReport = () => {
    if (filteredReportRows.length === 0) {
      setFeedback({ type: 'error', text: 'No records available to export for this report.' });
      return;
    }
    const colsToExport = (reportDataset.columns || []).filter(c => 
      reportVisibleKeys.length === 0 || reportVisibleKeys.includes(c.key)
    );
    exportTableToExcel(
      activeReportConfig.filename || `stores_${activeReportId}_report`,
      colsToExport,
      filteredReportRows,
      {
        title: activeReportConfig.title,
        department: 'STORES & WAREHOUSE',
        dateRange: reportDateRange || 'Current Operational Horizon',
        generatedBy: `Stores Department Lead (STORES_LEAD)`
      }
    );
    setFeedback({
      type: 'success',
      text: `Exported ${filteredReportRows.length} rows to Excel for ${activeReportConfig.title}!`
    });
  };

  // Sync with externalTab from SectionShell
  React.useEffect(() => {
    if (externalTab) {
      if (externalTab === 'stock' || externalTab === 'components') setActiveTab('components');
      else if (externalTab === 'putaway' || externalTab === 'racks') setActiveTab('racks');
      else if (externalTab === 'grn' || externalTab === 'grns') setActiveTab('grns');
      else if (externalTab === 'inward') setActiveTab('inward');
      else if (externalTab === 'ledger') setActiveTab('ledger');
      else if (externalTab === 'adjustments') setActiveTab('adjustments');
      else if (externalTab === 'reports') setActiveTab('reports');
      else setActiveTab(externalTab);
    }
  }, [externalTab]);

  // Sync externalFilter with ledgerFilter, saFilter, grnFilter, and activeReportId
  React.useEffect(() => {
    if (externalFilter) {
      setLedgerFilter(externalFilter);
      setSaFilter(externalFilter);
      setGrnFilter(externalFilter);
      setLedgerPage(1);
      setSaPage(1);
      setGrnPage(1);
      if (['stock_by_rack', 'grn_inward_log', 'stock_ledger', 'stock_adjustments', 'quarantine_red_bin'].includes(externalFilter)) {
        setActiveReportId(externalFilter);
        setReportPage(1);
      }
    }
  }, [externalFilter]);

  // Section-by-Section Material Inventory State
  const [stockSubView, setStockSubView] = useState('pieces'); // 'pieces'
  const [stockCategoryFilter, setStockCategoryFilter] = useState('ALL');
  const [stockSearchQuery, setStockSearchQuery] = useState('');

  // Piece Serial Identities Search & Pagination
  const [compSearch, setCompSearch] = useState('');
  const [compPage, setCompPage] = useState(1);
  const compPageSize = 10;

  // GRN Approval, Rejection & Deletion Modal State
  const [rejectionModalGrn, setRejectionModalGrn] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [deletionModalGrn, setDeletionModalGrn] = useState(null);
  const [deletionReason, setDeletionReason] = useState('');

  const purchaseOrders = useErpStore((s) => s.purchaseOrders);
  const grns = useErpStore((s) => s.grns) || [];
  const deletedGrns = useErpStore((s) => s.deletedGrns) || [];
  const approveGrnByStoreManager = useErpStore((s) => s.approveGrnByStoreManager);
  const rejectGrnByStoreManager = useErpStore((s) => s.rejectGrnByStoreManager);
  const deleteGrn = useErpStore((s) => s.deleteGrn);
  const restoreGrn = useErpStore((s) => s.restoreGrn);
  const componentIdentities = useErpStore((s) => s.componentIdentities) || [];
  const racks = useErpStore((s) => s.racks) || [];
  const okstReleases = useErpStore((s) => s.okstReleases) || [];
  const rjstRecords = useErpStore((s) => s.rjstRecords) || [];
  const receiveGoods = useErpStore((s) => s.receiveGoods);
  const assignRackToOkstGrn = useErpStore((s) => s.assignRackToOkstGrn);
  const assignRackToItem = useErpStore((s) => s.assignRackToItem);
  const createRack = useErpStore((s) => s.createRack);
  const activeRole = useErpStore((s) => s.activeRole);
  const vendors = useErpStore((s) => s.vendors) || [];
  const items = useErpStore((s) => s.items) || [];
  const boms = useErpStore((s) => s.boms) || [];
  const salesOrders = useErpStore((s) => s.salesOrders) || [];
  const batchBuckets = useErpStore((s) => s.batchBuckets) || [];
  const materialRequisitions = useErpStore((s) => s.materialRequisitions) || [];
  const issueMaterialRequisitionSlip = useErpStore((s) => s.issueMaterialRequisitionSlip);
  const issueMrComponentToStage = useErpStore((s) => s.issueMrComponentToStage);
  const [selectedIssueSlip, setSelectedIssueSlip] = useState(null);
  const [issueSlipFilter, setIssueSlipFilter] = useState('ALL'); // 'ALL' | 'PENDING' | 'ISSUED'
  const jobWorkDispatches = useErpStore((s) => s.jobWorkDispatches) || [];
  const jwManufacturingOrders = useErpStore((s) => s.jwManufacturingOrders) || [];
  const dispatchJobWork = useErpStore((s) => s.dispatchJobWork);
  const receiveJobWorkReturn = useErpStore((s) => s.receiveJobWorkReturn);
  const approveJwManufacturingOrder = useErpStore((s) => s.approveJwManufacturingOrder);
  const manufacturingOrders = useErpStore((s) => s.manufacturingOrders) || [];
  const [jwOutForm, setJwOutForm] = useState({
    jwMoNumber: '',
    dcNumber: '',
    itemCode: '',
    vendorId: '',
    quantity: 5,
    unitRate: 250,
    allowedLossPct: 2,
    gstPct: 18,
    expectedReturnDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
    vehicleNumber: '',
    processName: 'CNC Machining & Coating',
    remarks: ''
  });
  const [jwReturnForm, setJwReturnForm] = useState({
    dcId: '',
    returnedQuantity: 5,
    lossQuantity: 0,
    supplierDcNo: '',
    supplierInvoiceNo: '',
    remarks: ''
  });
  const rejectedGrns = useMemo(() => grns.filter(g => (g.status || '').toUpperCase() === 'REJECTED' || (g.qcStatus || '').toUpperCase() === 'RJST'), [grns]);
  const pendingStoreApprovalGrns = useMemo(() => grns.filter(g => (g.status || '').toUpperCase() === 'PENDING_STORE_APPROVAL' || (g.status || '').toUpperCase() === 'PENDING_APPROVAL' || (g.storeApprovalStatus || '').toUpperCase() === 'PENDING'), [grns]);

  // Helper to resolve canonical material category for section-by-section tracking
  const getItemCategory = (item) => {
    const code = (item.code || item.item_code || '').toUpperCase();
    const name = (item.name || item.item_name || '').toLowerCase();
    const cat = (item.category || '').toLowerCase();

    if (code.includes('CAS') || name.includes('casing') || name.includes('cast') || cat.includes('cast')) return 'Castings & Forgings';
    if (code.includes('IMP') || code.includes('SHF') || name.includes('impeller') || name.includes('shaft') || cat.includes('machin')) return 'Precision Machined';
    if (code.includes('BLT') || code.includes('NUT') || code.includes('SCR') || name.includes('bolt') || name.includes('nut') || name.includes('stud') || cat.includes('fasten') || cat.includes('hardw')) return 'Hardware & Fasteners';
    if (code.includes('SEAL') || code.includes('GSK') || code.includes('BRG') || name.includes('seal') || name.includes('gasket') || name.includes('bearing') || cat.includes('seal') || cat.includes('bear')) return 'Seals & Bearings';
    if (code.includes('MOT') || code.includes('WND') || name.includes('motor') || name.includes('wire') || name.includes('stator') || cat.includes('elect')) return 'Electrical & Motors';
    return 'Consumables & Sub-Assemblies';
  };

  // Section-by-Section Material Inventory
  const stockInventorySections = useMemo(() => {
    const defaultSampleItems = [
      { id: 'ITM-01', code: 'FT-1530-CAS', name: 'Cast Iron Pump Casing 1530', category: 'Castings & Forgings', uom: 'NOS', cost: 4200, currentStock: 24, reorderPoint: 10 },
      { id: 'ITM-02', code: 'RM-CAST-IMP-3HP', name: 'CI Impeller Casting Blank', category: 'Castings & Forgings', uom: 'NOS', cost: 2380, currentStock: 18, reorderPoint: 8 },
      { id: 'ITM-03', code: 'FT-IMP-01', name: 'Precision CNC Milled Impeller', category: 'Precision Machined', uom: 'NOS', cost: 3650, currentStock: 15, reorderPoint: 5 },
      { id: 'ITM-04', code: 'FT-SHF-01', name: 'EN-8 Hardened Drive Shaft', category: 'Precision Machined', uom: 'NOS', cost: 2900, currentStock: 12, reorderPoint: 6 },
      { id: 'ITM-05', code: 'BO-SEAL-32', name: 'Silicon Carbide Mechanical Seal 32mm', category: 'Seals & Bearings', uom: 'NOS', cost: 1450, currentStock: 35, reorderPoint: 15 },
      { id: 'ITM-06', code: 'BO-BRG-6205', name: 'Deep Groove Ball Bearing 6205-2RS', category: 'Seals & Bearings', uom: 'NOS', cost: 480, currentStock: 48, reorderPoint: 20 },
      { id: 'ITM-07', code: 'HD-BLT-M12', name: 'SS 316 Hex Head Studs M12x45', category: 'Hardware & Fasteners', uom: 'NOS', cost: 45, currentStock: 150, reorderPoint: 50 },
      { id: 'ITM-08', code: 'EL-MTR-3HP', name: '415V 3-Phase Induction Stator Motor', category: 'Electrical & Motors', uom: 'NOS', cost: 14800, currentStock: 8, reorderPoint: 4 }
    ];

    const sourceList = items.length > 0 ? items : defaultSampleItems;

    return sourceList.map(item => {
      const iCode = (item.code || item.item_code || '').toUpperCase();
      const category = getItemCategory(item);

      // Pieces belonging to this item
      const itemPieces = componentIdentities.filter(c => (c.itemCode || '').toUpperCase() === iCode);
      const okstPieces = itemPieces.filter(c => 
        (c.qualityStatus === 'OKST' || c.qualityStatus === 'APPROVED') &&
        c.custodyLocation !== 'JOB_WORKER' &&
        c.custodyLocation !== 'PRODUCTION' &&
        c.custodyLocation !== 'CUSTOMER' &&
        c.lifecycleStatus !== 'CONSUMED' &&
        c.lifecycleStatus !== 'WIP' &&
        c.lifecycleStatus !== 'JOB_WORK'
      );
      const qcPendingPieces = itemPieces.filter(c => c.qualityStatus === 'QC_PENDING');
      const rjstPieces = itemPieces.filter(c => c.qualityStatus === 'RJST');

      // GRNs belonging to this item
      const itemGrns = grns.filter(g => (g.itemCode || '').toUpperCase() === iCode);
      const okstGrns = itemGrns.filter(g => g.status === 'OKST' || g.status === 'APPROVED' || g.qcStatus === 'OKST');
      const pendingGrns = itemGrns.filter(g => (g.status || '').includes('QC_PENDING') || (g.qcStatus || '').includes('QC_PENDING'));
      const rjstGrns = itemGrns.filter(g => g.status === 'RJST' || g.qcStatus === 'RJST');

      const okstGrnQty = okstGrns.reduce((s, g) => s + (Number(g.receivedQuantity) || 0), 0);
      const pendingGrnQty = pendingGrns.reduce((s, g) => s + (Number(g.receivedQuantity) || 0), 0);
      const rjstGrnQty = rjstGrns.reduce((s, g) => s + (Number(g.receivedQuantity) || 0), 0);

      // RJST records belonging to this item
      const matchingRjstRecords = rjstRecords.filter(r => (r.item_code || r.itemCode || '').toUpperCase() === iCode);
      const rjstRecordQty = matchingRjstRecords.reduce((s, r) => s + (Number(r.rejected_qty || r.rejectedQuantity) || 1), 0);

      const okstQty = item.currentStock !== undefined 
        ? Math.max(0, Number(item.currentStock))
        : Math.max(okstPieces.length, okstGrnQty);
      const quarantineQty = Math.max(qcPendingPieces.length, pendingGrnQty);
      const rjstQty = Math.max(rjstPieces.length, rjstGrnQty, rjstRecordQty);

      // Find primary assigned warehouse rack
      const assignedRack = item.assignedRack || item.rackLocation || okstPieces[0]?.custodyLocation || okstPieces[0]?.currentRack || okstGrns[0]?.rackLocation || (racks.find(r => r.category?.toLowerCase() === category.toLowerCase())?.code) || 'RCK-A-01';
      const rackDetails = racks.find(r => r.code === assignedRack);

      // Find primary assigned Red Bin quarantine rack
      const redBinRack = item.redBinRack || item.quarantineRack || matchingRjstRecords[0]?.quarantine_rack || matchingRjstRecords[0]?.target_rack || rjstPieces[0]?.custodyLocation || rjstPieces[0]?.currentRack || rjstGrns[0]?.rackLocation || 'RED-BIN-01';
      const redBinRackDetails = racks.find(r => r.code === redBinRack);

      const unitRate = Number(item.standardCost || item.cost || item.unit_price || 1200);
      const valuation = okstQty * unitRate;

      return {
        ...item,
        canonicalCategory: category,
        assignedRack,
        shelfBin: rackDetails ? `Shelf ${rackDetails.shelf} • Bin ${rackDetails.bin}` : 'Stores Bay A',
        redBinRack,
        redBinShelfBin: redBinRackDetails ? `Shelf ${redBinRackDetails.shelf} • Bin ${redBinRackDetails.bin}` : 'Red Bin Quarantine Bay',
        okstQty,
        quarantineQty,
        rjstQty,
        totalPhysicalQty: okstQty + quarantineQty,
        unitRate,
        valuation,
        stockStatus: okstQty === 0 ? 'ZERO_BALANCE' : okstQty <= (item.reorderPoint || 10) ? 'LOW_STOCK' : 'HEALTHY'
      };
    });
  }, [items, componentIdentities, grns, racks, rjstRecords]);

  // Stock Adjustments State
  const stockAdjustments = useErpStore((s) => s.stockAdjustments) || [];
  const createStockAdjustment = useErpStore((s) => s.createStockAdjustment);
  const [saFilter, setSaFilter] = useState('ALL'); // 'ALL' | 'SURPLUS' | 'SHORTAGE' | 'APPROVED'
  const [saSearch, setSaSearch] = useState('');
  const [saPage, setSaPage] = useState(1);
  const saPageSize = 10;
  const [isCreateSaModalOpen, setIsCreateSaModalOpen] = useState(false);
  const [selectedSaDetails, setSelectedSaDetails] = useState(null);
  const [saForm, setSaForm] = useState({
    itemCode: 'FT-1530-CAS',
    itemName: 'Pump Casing',
    rackLocation: 'RACK-01-A',
    systemQuantity: 24,
    physicalQuantity: 26,
    reason: 'Physical cycle count variance',
    remarks: ''
  });

  // Immutable Stock Ledger State
  const stockLedger = useErpStore((s) => s.stockLedger) || [];
  const [ledgerFilter, setLedgerFilter] = useState('ALL'); // 'ALL' | 'QC_RELEASE_OKST' | 'DEFECT_QUARANTINE_RJST' | 'STOCK_ADJUSTMENT' | 'INWARD_RECEIPT'
  const [ledgerSearch, setLedgerSearch] = useState('');
  const [ledgerPage, setLedgerPage] = useState(1);
  const ledgerPageSize = 10;

  const isAdmin = activeRole === 'SUPER_ADMIN' || activeRole === 'ADMIN' || activeRole === 'CEO';
  const isViewer = activeRole === 'MANAGEMENT_VIEWER';
  const isStoreManager = isAdmin || activeRole === 'STORES_MANAGER' || activeRole === 'STORES_HEAD';
  const isStoresStaff = !isStoreManager && !isAdmin;
  const canReceive = !isViewer;

  // Defensive Dynamic Helper to resolve PO line details, quantities & vendor
  const getPoMetrics = (po) => {
    if (!po) return { ordered: 0, received: 0, outstanding: 0, itemCode: 'FT-1530-CAS', itemName: 'Pump Casing', uom: 'NOS', vendor: 'Apex Mechanical Works', vendorCode: 'VEN002' };
    const lineSum = po.lines?.reduce((sum, l) => sum + (Number(l.orderedQty || l.quantity) || 0), 0);
    const ordered = Number(po.quantity) || Number(po.totalQuantity) || lineSum || 10;
    const grnSum = grns.filter(g => g.poId === po.id || g.poNumber === po.poNumber).reduce((sum, g) => sum + (Number(g.receivedQuantity) || 0), 0);
    const lineRec = po.lines?.reduce((sum, l) => sum + (Number(l.receivedQty || l.receivedQuantity) || 0), 0) || 0;
    const received = Math.max(po.receivedQuantity !== undefined ? Number(po.receivedQuantity) : 0, grnSum, lineRec);
    const outstanding = po.outstandingQuantity !== undefined ? Number(po.outstandingQuantity) : Math.max(0, ordered - received);
    
    const firstLine = po.lines?.[0];
    const itemCode = po.itemCode || po.primaryCode || firstLine?.itemCode || 'FT-1530-CAS';
    const itemName = po.itemName || po.primaryItem || (po.lines?.length > 1 ? `${firstLine?.itemName} (+${po.lines.length - 1} items)` : firstLine?.itemName) || 'Pump Casing';
    const uom = po.uom || firstLine?.uom || 'NOS';
    
    const matchedVendor = vendors.find(p => 
      (p.code || p.id)?.toUpperCase() === (po.partnerId || po.vendorCode || po.supplierId)?.toUpperCase()
    );
    const vendor = matchedVendor?.partner_name || matchedVendor?.name || po.vendorName || po.supplierName || 'Apex Mechanical Works';
    const vendorCode = po.vendorCode || po.supplierId || po.partnerId || matchedVendor?.code || 'VEN002';

    return { ordered, received, outstanding, itemCode, itemName, uom, vendor, vendorCode };
  };

  // Include approved, sent to supplier, and partially received POs ready for dock receipt
  const approvedPOs = useMemo(() => {
    return purchaseOrders.filter(
      (p) => (p.status === 'APPROVED' || p.status === 'SENT_TO_SUPPLIER' || p.status === 'PARTIALLY_RECEIVED') &&
             getPoMetrics(p).outstanding > 0
    );
  }, [purchaseOrders]);

  const allStoresGrns = useMemo(() => {
    const jwReturns = store.jobWorkReturns || [];
    // Existing grns mapped with inwardType
    const baseGrns = (grns || []).map(g => ({
      ...g,
      inwardType: (g.source === 'JOB_WORK' || g.inwardType === 'JOB_WORK' || !!g.linkedDcNo) ? 'JOB_WORK' : 'PURCHASE_ORDER',
      isJobWork: (g.source === 'JOB_WORK' || g.inwardType === 'JOB_WORK' || !!g.linkedDcNo)
    }));

    // Add any jobWorkReturns not already in baseGrns
    const existingGrnNumbers = new Set(baseGrns.map(g => g.grnNumber || g.id));
    const synthesizedJwGrns = jwReturns
      .filter(r => !existingGrnNumbers.has(r.returnNumber) && !existingGrnNumbers.has(r.id) && !existingGrnNumbers.has(r.grnNumber))
      .map(r => ({
        id: r.id || r.returnNumber,
        grnNumber: r.returnNumber || r.grnNumber || r.id,
        poNumber: r.dcNumber || r.jwMoNumber || 'DC-OUT',
        linkedDcNo: r.dcNumber,
        jwMoNumber: r.jwMoNumber,
        inwardType: 'JOB_WORK',
        isJobWork: true,
        source: 'JOB_WORK',
        vendorName: r.vendorName || 'Apex Mechanical Works',
        vendorCode: r.vendorId || 'VEN002',
        itemCode: r.outputItemCode || 'SA-100',
        itemName: r.outputItemName || 'Shaft with Rotor Sub-Assembly',
        receivedQuantity: Number(r.returnedQuantity || r.sentQuantity || 10),
        uom: r.uom || 'NOS',
        batchNumber: `BATCH-JW-${(r.returnNumber || '').slice(-4)}`,
        supplierDcNo: r.supplierDcIn || r.dcNumber || 'DC-RET-01',
        supplierInvoiceNo: r.supplierInvoiceNo || 'INV-01',
        rackLocation: r.assignedRack || r.targetRack || r.rackLocation || ((r.status === 'OKST' || r.status === 'IQC_COMPLETED') ? 'RCK-A-01' : 'QUARANTINE-01'),
        status: (r.status === 'IQC_COMPLETED' || r.status === 'OKST') ? 'OKST' : (r.status === 'QC_PENDING' || r.status === 'PENDING_IQC') ? 'QC_PENDING' : 'PENDING_STORE_APPROVAL',
        storeApprovalStatus: (r.status === 'IQC_COMPLETED' || r.status === 'OKST' || r.status === 'QC_PENDING') ? 'APPROVED' : 'PENDING',
        qcStatus: (r.status === 'IQC_COMPLETED' || r.status === 'OKST') ? 'OKST' : (r.status === 'QC_PENDING' || r.status === 'PENDING_IQC') ? 'QC_PENDING' : 'PENDING',
        inwardDate: r.returnDate || '2026-11-20',
        inputItems: [
          { itemCode: 'SH-100', itemName: 'EN-8 Hardened Drive Shaft Blank', quantity: r.returnedQuantity || 10 },
          { itemCode: 'RT-100', itemName: 'Induction Rotor Core 100mm', quantity: r.returnedQuantity || 10 },
          { itemCode: 'CS-100', itemName: 'CI Impeller & Casing Raw Body', quantity: r.returnedQuantity || 10 }
        ]
      }));

    // Deduplicate combined GRNs strictly by canonical key so React keys never collide (e.g. JWR-GRN-2026-0003)
    const seenKeys = new Set();
    return [...baseGrns, ...synthesizedJwGrns].filter((g, i) => {
      const k = String(g.id || g.grnNumber || `ROW-${i}`);
      if (seenKeys.has(k)) return false;
      seenKeys.add(k);
      return true;
    });
  }, [grns, store.jobWorkReturns]);

  const supplierGrnsCount = useMemo(() => {
    return allStoresGrns.filter(g => g.inwardType !== 'JOB_WORK' && !g.isJobWork).length;
  }, [allStoresGrns]);

  const jobWorkGrnsCount = useMemo(() => {
    return allStoresGrns.filter(g => g.inwardType === 'JOB_WORK' || g.isJobWork).length;
  }, [allStoresGrns]);

  const filteredGRNs = useMemo(() => {
    if (grnFilter === 'DELETED' && !isStoreManager) return [];
    const sourceList = grnFilter === 'DELETED' ? deletedGrns : allStoresGrns;
    return sourceList.filter(g => {
      // 1. Filter by Category Tab (All / PO / JW)
      if (grnCategoryTab === 'PURCHASE_ORDER' && (g.inwardType === 'JOB_WORK' || g.isJobWork)) return false;
      if (grnCategoryTab === 'JOB_WORK' && (g.inwardType !== 'JOB_WORK' && !g.isJobWork)) return false;

      // 2. Filter by Inspection / Approval Status
      const s = (g.status || '').toUpperCase();
      const qs = (g.qcStatus || '').toUpperCase();
      const sas = (g.storeApprovalStatus || '').toUpperCase();

      if (grnFilter === 'PENDING_STORE_APPROVAL') {
        if (s !== 'PENDING_STORE_APPROVAL' && s !== 'PENDING_APPROVAL' && sas !== 'PENDING') return false;
      } else if (grnFilter === 'QC_PENDING') {
        if (s === 'PENDING_STORE_APPROVAL' || s === 'PENDING_APPROVAL' || sas === 'PENDING') return false;
        if (s !== 'QC_PENDING' && !s.includes('QUARANTINE') && qs !== 'QC_PENDING') return false;
      } else if (grnFilter === 'APPROVED') {
        if (s !== 'APPROVED' && s !== 'INSPECTED' && s !== 'OKST' && qs !== 'OKST') return false;
      } else if (grnFilter === 'REJECTED') {
        if (s !== 'REJECTED' && s !== 'RJST' && qs !== 'RJST') return false;
      }

      if (grnSearch.trim()) {
        const q = grnSearch.toLowerCase();
        const gNum = (g.grnNumber || '').toLowerCase();
        const pNum = (g.poNumber || g.poId || '').toLowerCase();
        const vName = (g.vendorName || '').toLowerCase();
        const vCode = (g.vendorCode || '').toLowerCase();
        const iCode = (g.itemCode || '').toLowerCase();
        const iName = (g.itemName || '').toLowerCase();
        const dc = (g.supplierDcNo || g.linkedDcNo || '').toLowerCase();
        const inv = (g.supplierInvoiceNo || '').toLowerCase();
        const delBy = (g.deletedBy || '').toLowerCase();
        const delR = (g.deletionReason || '').toLowerCase();
        return gNum.includes(q) || pNum.includes(q) || vName.includes(q) || vCode.includes(q) || 
               iCode.includes(q) || iName.includes(q) || dc.includes(q) || inv.includes(q) ||
               delBy.includes(q) || delR.includes(q);
      }
      return true;
    });
  }, [allStoresGrns, deletedGrns, grnCategoryTab, grnFilter, grnSearch, isStoreManager]);

  const totalGrnPages = Math.max(1, Math.ceil(filteredGRNs.length / grnPageSize));
  const paginatedGRNs = useMemo(() => {
    const start = (grnPage - 1) * grnPageSize;
    return filteredGRNs.slice(start, start + grnPageSize);
  }, [filteredGRNs, grnPage, grnPageSize]);

  // Component Piece Serial Identities Filter & Pagination
  const filteredComponentIdentities = useMemo(() => {
    if (!compSearch.trim()) return componentIdentities;
    const q = compSearch.toLowerCase().trim();
    return componentIdentities.filter(c => 
      (c.componentId || '').toLowerCase().includes(q) ||
      (c.itemCode || '').toLowerCase().includes(q) ||
      (c.itemName || '').toLowerCase().includes(q) ||
      (c.batchNumber || '').toLowerCase().includes(q) ||
      (c.vendorName || c.vendor || '').toLowerCase().includes(q) ||
      (c.custodyLocation || '').toLowerCase().includes(q) ||
      (c.qualityStatus || '').toLowerCase().includes(q)
    );
  }, [componentIdentities, compSearch]);

  const totalCompPages = Math.max(1, Math.ceil(filteredComponentIdentities.length / compPageSize));
  const paginatedComponentIdentities = useMemo(() => {
    const start = (compPage - 1) * compPageSize;
    return filteredComponentIdentities.slice(start, start + compPageSize);
  }, [filteredComponentIdentities, compPage, compPageSize]);

  // Stock Adjustments Filtering & Pagination
  const filteredStockAdjustments = useMemo(() => {
    return stockAdjustments.filter(sa => {
      const v = Number(
        sa.variance_qty !== undefined 
          ? sa.variance_qty 
          : (sa.adjustment_qty !== undefined 
              ? sa.adjustment_qty 
              : (Number(sa.physical_qty || sa.physicalQuantity || 0) - Number(sa.system_qty || sa.systemQuantity || 0)))
      );
      if (saFilter === 'SURPLUS' && v <= 0) return false;
      if (saFilter === 'SHORTAGE' && v >= 0) return false;
      if (saFilter === 'APPROVED' && (sa.status || '').toUpperCase() !== 'APPROVED') return false;

      if (saSearch.trim()) {
        const q = saSearch.toLowerCase();
        const no = (sa.adjustment_no || sa.adjustmentNo || sa.adjustment_id || '').toLowerCase();
        const code = (sa.item_code || sa.itemCode || '').toLowerCase();
        const name = (sa.item_name || sa.itemName || '').toLowerCase();
        const rack = (sa.rack_location || sa.rackLocation || sa.location_code || '').toLowerCase();
        const reason = (sa.reason || '').toLowerCase();
        return no.includes(q) || code.includes(q) || name.includes(q) || rack.includes(q) || reason.includes(q);
      }
      return true;
    });
  }, [stockAdjustments, saFilter, saSearch]);

  const totalSaPages = Math.max(1, Math.ceil(filteredStockAdjustments.length / saPageSize));
  const paginatedStockAdjustments = useMemo(() => {
    const start = (saPage - 1) * saPageSize;
    return filteredStockAdjustments.slice(start, start + saPageSize);
  }, [filteredStockAdjustments, saPage, saPageSize]);

  // Immutable Stock Ledger Filtering & Pagination
  const filteredStockLedger = useMemo(() => {
    return stockLedger.filter(sl => {
      const isQtyIn = Number(sl.qty_in || sl.qtyIn || 0) > 0;
      const isQtyOut = Number(sl.qty_out || sl.qtyOut || 0) > 0;
      const t = (sl.transaction_type || sl.transactionType || '').toUpperCase();
      const remarks = (sl.remarks || '').toLowerCase();

      if (ledgerFilter === 'SURPLUS') {
        const isSurplusText = remarks.includes('surplus') || t.includes('SURPLUS') || t.includes('OKST') || t.includes('RECEIPT');
        if (!isQtyIn && !isSurplusText) return false;
      } else if (ledgerFilter === 'SHORTAGE') {
        const isShortageText = remarks.includes('shortage') || t.includes('SHORTAGE') || t.includes('RJST') || t.includes('QUARANTINE') || t.includes('ISSUE');
        if (!isQtyOut && !isShortageText) return false;
      } else if (ledgerFilter === 'QC_RELEASE_OKST') {
        if (!t.includes('OKST') && !t.includes('RELEASE')) return false;
      } else if (ledgerFilter === 'DEFECT_QUARANTINE_RJST') {
        if (!t.includes('RJST') && !t.includes('QUARANTINE') && !t.includes('DEFECT')) return false;
      } else if (ledgerFilter === 'STOCK_ADJUSTMENT') {
        if (!t.includes('ADJUSTMENT')) return false;
      } else if (ledgerFilter === 'INWARD_RECEIPT') {
        if (!t.includes('RECEIPT') && !t.includes('INWARD') && !t.includes('GRN')) return false;
      } else if (ledgerFilter === 'ISSUE_TO_MO') {
        if (!t.includes('ISSUE') && !t.includes('MO') && !t.includes('PRODUCTION') && !t.includes('JW')) return false;
      } else if (ledgerFilter !== 'ALL') {
        if (!t.includes(ledgerFilter.toUpperCase())) return false;
      }

      if (ledgerSearch.trim()) {
        const q = ledgerSearch.toLowerCase();
        const id = (sl.ledger_id || sl.stock_ledger_id || sl.id || '').toLowerCase();
        const code = (sl.item_code || sl.itemCode || '').toLowerCase();
        const name = (sl.item_name || sl.itemName || '').toLowerCase();
        const doc = (sl.reference_doc || sl.referenceDoc || sl.source_document_id || '').toLowerCase();
        const from = (sl.from_location || sl.location_code || '').toLowerCase();
        const to = (sl.to_location || '').toLowerCase();
        const by = (sl.recorded_by || sl.created_by || '').toLowerCase();
        return id.includes(q) || code.includes(q) || name.includes(q) || doc.includes(q) || from.includes(q) || to.includes(q) || by.includes(q);
      }
      return true;
    });
  }, [stockLedger, ledgerFilter, ledgerSearch]);

  const totalLedgerPages = Math.max(1, Math.ceil(filteredStockLedger.length / ledgerPageSize));
  const paginatedStockLedger = useMemo(() => {
    const start = (ledgerPage - 1) * ledgerPageSize;
    return filteredStockLedger.slice(start, start + ledgerPageSize);
  }, [filteredStockLedger, ledgerPage, ledgerPageSize]);

  const handleCreateSaSubmit = (e) => {
    e.preventDefault();
    try {
      const res = createStockAdjustment(saForm);
      setFeedback({
        type: 'success',
        text: `Stock Adjustment ${res.adjustment_no} recorded! Variance ${res.variance_qty >= 0 ? '+' : ''}${res.variance_qty} NOS posted to Stock Ledger & Rack ${res.rack_location}.`
      });
      setIsCreateSaModalOpen(false);
      setSaForm({
        itemCode: 'FT-1530-CAS',
        itemName: 'Pump Casing',
        rackLocation: 'RACK-01-A',
        systemQuantity: 24,
        physicalQuantity: 26,
        reason: 'Physical cycle count variance',
        remarks: ''
      });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  // Inward Goods Receipt Form states
  const [inwardSourceTab, setInwardSourceTab] = useState('PO'); // 'PO' | 'JOB_WORK'
  const [receiveForm, setReceiveForm] = useState({
    inwardType: 'PURCHASE_ORDER', // 'PURCHASE_ORDER' | 'JOB_WORK'
    poId: '',
    jobWorkDcId: '',
    outputItemCode: 'SA-100',
    outputItemName: 'Shaft with Rotor Sub-Assembly',
    quantity: 10,
    supplierInvoiceNo: 'INV-ST-2025-01',
    supplierDcNo: 'DC-ST-091',
    invoiceDate: new Date().toISOString().slice(0, 10),
    rackLocation: 'QUARANTINE-01',
    remarks: ''
  });

  // Rack Creation form
  const [rackForm, setRackForm] = useState({
    code: 'RCK-A-01',
    zone: 'Stores Main Bay',
    shelf: 'S-1',
    bin: 'B-1',
    category: 'Mechanical'
  });

  const handleStartReceive = (po) => {
    setSelectedPoId(po.id);
    const m = getPoMetrics(po);
    setReceiveForm({
      inwardType: 'PURCHASE_ORDER',
      poId: po.id,
      jobWorkDcId: '',
      outputItemCode: m.itemCode,
      outputItemName: m.itemName,
      quantity: m.outstanding > 0 ? Math.min(m.outstanding, 50) : 1,
      supplierInvoiceNo: `INV-${m.vendorCode}-${Date.now().toString().slice(-4)}`,
      supplierDcNo: `DC-${m.vendorCode}-01`,
      invoiceDate: new Date().toISOString().slice(0, 10),
      rackLocation: 'QUARANTINE-01',
      remarks: `Goods receipt against ${po.poNumber}`
    });
    setActiveTab('receive');
  };

  const handleStartReceiveJobWork = (dc) => {
    setReceiveForm({
      inwardType: 'JOB_WORK',
      poId: '',
      jobWorkDcId: dc.id || dc.dcNumber,
      outputItemCode: dc.targetOutputItemCode || 'SA-100',
      outputItemName: dc.targetOutputItemName || 'Shaft with Rotor Sub-Assembly',
      quantity: Number(dc.quantity) || 10,
      supplierInvoiceNo: `INV-${((dc.vendorName || dc.subcontractor || 'SUB')).slice(0, 4).toUpperCase()}-${Date.now().toString().slice(-4)}`,
      supplierDcNo: `DC-RET-${Date.now().toString().slice(-4)}`,
      invoiceDate: new Date().toISOString().slice(0, 10),
      rackLocation: 'QUARANTINE-01',
      remarks: `Subcontractor processed assembly return against Outward DC ${dc.dcNumber}`
    });
    setActiveTab('receive');
  };

  const handleReceiveSubmit = (e) => {
    e.preventDefault();
    try {
      const res = receiveGoods(receiveForm);
      setFeedback({
        type: 'success',
        text: `Successfully inwarded ${res.grn.grnNumber}! Staged for Store Manager Approval before Quality IQC routing.`
      });
      setGrnFilter('PENDING_STORE_APPROVAL');
      setActiveTab('grns');
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleOpenAssignRack = (itemOrGrn) => {
    setAssignRackGrn(itemOrGrn);
    const isRejected = itemOrGrn.isRjst || (itemOrGrn.status || '').toUpperCase() === 'REJECTED' || (itemOrGrn.status || '').toUpperCase() === 'RJST' || (itemOrGrn.qcStatus || '').toUpperCase() === 'RJST';
    const currentLoc = itemOrGrn.assignedRack || itemOrGrn.rackLocation || '';
    if (isRejected) {
      setAssignRackValue(currentLoc && currentLoc.includes('RED') ? currentLoc : 'RED-BIN-01');
    } else {
      const initialRack = (!currentLoc || currentLoc.includes('QUARANTINE') || currentLoc.includes('RED') || currentLoc.includes('STAGING')) 
        ? 'RACK-01-A' 
        : currentLoc;
      setAssignRackValue(initialRack);
    }
  };

  const handleAssignRackSubmit = (e) => {
    e.preventDefault();
    if (!assignRackGrn || !assignRackValue) return;
    try {
      const itemCode = assignRackGrn.itemCode || assignRackGrn.code || assignRackGrn.item_code;
      const isRejected = assignRackGrn.isRjst || (assignRackGrn.status || '').toUpperCase() === 'REJECTED' || (assignRackGrn.status || '').toUpperCase() === 'RJST' || (assignRackGrn.qcStatus || '').toUpperCase() === 'RJST';

      if (assignRackGrn.isItemSKU || !assignRackGrn.grnNumber) {
        assignRackToItem({
          itemCode,
          rackCode: assignRackValue,
          moveQuantity: isRejected ? (assignRackGrn.rjstQty || 1) : (assignRackGrn.okstQty || assignRackGrn.currentStock || assignRackGrn.receivedQuantity || 1),
          isRjst: isRejected
        });
        setFeedback({
          type: 'success',
          text: isRejected
            ? `Red Bin Rack ${assignRackValue} successfully assigned to rejected item ${itemCode} (${assignRackGrn.rjstQty || 1} units). Quarantined and tracked in Red Bin.`
            : `Warehouse Rack ${assignRackValue} successfully assigned to ${itemCode} (${assignRackGrn.itemName || assignRackGrn.name || 'Component'}). Physical stock updated and relocated to ${assignRackValue}.`
        });
      } else {
        assignRackToOkstGrn({
          grnId: assignRackGrn.id || assignRackGrn.grnNumber,
          rackCode: assignRackValue
        });
        setFeedback({
          type: 'success',
          text: isRejected 
            ? `Red Bin Rack ${assignRackValue} assigned to rejected GRN ${assignRackGrn.grnNumber} (${assignRackGrn.receivedQuantity} units). Quarantined for supplier disposition.`
            : `Stores Rack ${assignRackValue} successfully assigned to ${assignRackGrn.grnNumber} (${assignRackGrn.receivedQuantity} units). Stock allocated to active Stores inventory.`
        });
      }
      setAssignRackGrn(null);
      setAssignRackValue('');
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleCreateRackSubmit = (e) => {
    e.preventDefault();
    try {
      const r = createRack(rackForm);
      setFeedback({ type: 'success', text: `Rack ${r.code} registered with location barcode.` });
      setRackForm({
        code: `RCK-A-0${racks.length + 2}`,
        zone: 'Stores Main Bay',
        shelf: 'S-1',
        bin: 'B-1',
        category: 'Mechanical'
      });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const selectedPO = purchaseOrders.find(p => p.id === (receiveForm.poId || selectedPoId));

  return (
    <div className={isEmbedded ? "space-y-6" : "min-h-screen bg-[#F4F4F4] pb-24"}>
      {/* Finsera Breadcrumb (Only when not embedded in SectionShell) */}
      {!isEmbedded && (
        <FinseraBreadcrumb
          department="Stores"
          title="Inward Goods Receipt & Barcode Identification"
          actionLabel={canReceive && approvedPOs.length > 0 ? '+ Inward Material' : null}
          onAction={() => {
            if (approvedPOs.length > 0) {
              handleStartReceive(approvedPOs[0]);
            }
          }}
          onOpenScanner={onOpenScanner}
          onOpenTestGuide={onOpenTestGuide}
          onOpenBackupModal={onOpenBackupModal}
        />
      )}

      <div className={isEmbedded ? "space-y-6" : "max-w-[1720px] mx-auto px-4 sm:px-8 space-y-6"}>
        
        {/* Pending Authorization Alert Banner for Store Manager */}
        {isStoreManager && pendingStoreApprovalGrns.length > 0 && (
          <div className="p-4 rounded-3xl bg-amber-50/90 border border-amber-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 border border-amber-200">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-black text-amber-900">
                  Action Required: {pendingStoreApprovalGrns.length} GRN(s) Awaiting Store Manager Authorization
                </p>
                <p className="text-[11px] text-amber-700 font-medium mt-0.5">
                  Store Staff submitted dock receipts. Review and authorize before inventory bin allocation.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setActiveTab('grns');
                setGrnFilter('PENDING_STORE_APPROVAL');
                setGrnPage(1);
              }}
              className="px-3.5 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold shadow-2xs transition-all cursor-pointer whitespace-nowrap self-start sm:self-auto"
            >
              Review Pending GRNs ({pendingStoreApprovalGrns.length})
            </button>
          </div>
        )}

        {/* Rejection Notification Alert Banner for Store Staff */}
        {!isStoreManager && rejectedGrns.length > 0 && (
          <div className="p-4 rounded-3xl bg-rose-50/90 border border-rose-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0 border border-rose-200">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-black text-rose-900">
                  Action Required: {rejectedGrns.length} Quarantined / Rejected GRN(s)
                </p>
                <p className="text-[11px] text-rose-700 font-medium mt-0.5">
                  Store Manager returned dock receipts with audit remarks. Open the rejected sections to review remarks, rectify, and resubmit for approval.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setActiveTab('grns');
                setGrnFilter('REJECTED');
                setGrnPage(1);
              }}
              className="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-2xs transition-all cursor-pointer whitespace-nowrap self-start sm:self-auto"
            >
              Review Rejected GRNs ({rejectedGrns.length})
            </button>
          </div>
        )}
        
        {/* Navigation Tabs (Only shown in standalone mode; SectionShell manages tabs when embedded) */}
        {!isEmbedded && (
          <div className="flex items-center justify-between border-b border-gray-200 pb-3">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveTab('inward')}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                  activeTab === 'inward'
                    ? 'bg-[#272727] text-white shadow-sm'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                Approved POs Awaiting Receipt ({approvedPOs.length})
              </button>
              <button
                onClick={() => setActiveTab('components')}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                  activeTab === 'components'
                    ? 'bg-[#272727] text-white shadow-sm'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                Piece Serial Identities ({componentIdentities.length})
              </button>
              <button
                onClick={() => setActiveTab('grns')}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                  activeTab === 'grns'
                    ? 'bg-[#272727] text-white shadow-sm'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                Receipt &amp; GRN ({grns.length})
              </button>
              <button
                onClick={() => setActiveTab('issue')}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                  activeTab === 'issue'
                    ? 'bg-emerald-700 text-white shadow-sm'
                    : 'bg-white text-emerald-800 border border-emerald-200 hover:bg-emerald-50'
                }`}
              >
                Issue MR ({materialRequisitions.filter((m) => String(m.status || '').toUpperCase() !== 'ISSUED').length})
              </button>
              <button
                onClick={() => setActiveTab('jobwork_receive')}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                  activeTab === 'jobwork_receive'
                    ? 'bg-purple-700 text-white shadow-sm'
                    : 'bg-white text-purple-800 border border-purple-200 hover:bg-purple-50'
                }`}
              >
                Job Work — Receive ({jobWorkDispatches.filter((d) => Math.max(0, Number(d.totalPieces || d.quantity || 0) - Number(d.returnedQuantity || 0)) > 0).length})
              </button>
              <button
                onClick={() => setActiveTab('racks')}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                  activeTab === 'racks'
                    ? 'bg-[#272727] text-white shadow-sm'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                Rack Putaway ({racks.length})
              </button>
              <button
                onClick={() => setActiveTab('ledger')}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                  activeTab === 'ledger'
                    ? 'bg-[#272727] text-white shadow-sm'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                Stock Ledger ({stockLedger.length})
              </button>
              <button
                onClick={() => setActiveTab('adjustments')}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                  activeTab === 'adjustments'
                    ? 'bg-[#272727] text-white shadow-sm'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                Stock Adjustments ({stockAdjustments.length})
              </button>
              <button
                onClick={() => setActiveTab('reports')}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                  activeTab === 'reports'
                    ? 'bg-[#272727] text-white shadow-sm'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                Reports & Exports
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs text-gray-500">
              <span>Role:</span>
              <span className="font-bold text-[#272727]">{activeRole || 'Stores Inward'}</span>
            </div>
          </div>
        )}

        {/* Feedback Alert */}
        {feedback && (
          <div className={`p-4 rounded-2xl text-xs font-semibold flex items-center justify-between shadow-sm animate-fadeIn ${
            feedback.type === 'error' ? 'bg-rose-50 text-rose-800 border border-rose-200' : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
          }`}>
            <div className="flex items-center gap-2">
              {feedback.type === 'error' ? <AlertCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
              <span>{feedback.text}</span>
            </div>
            <button onClick={() => setFeedback(null)} className="text-gray-400 hover:text-black">✕</button>
          </div>
        )}

        {/* TAB 1: APPROVED POS AWAITING INWARD */}
        {activeTab === 'inward' && (
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-4">
            {/* Row 1: Back Navigation */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={navigateToOverview}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold transition-all shadow-2xs active:scale-95 cursor-pointer"
                title="Back to Stores Overview"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-gray-600" />
                <span>Back to Overview</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('grns')}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-purple-50 hover:bg-purple-100 text-purple-900 border border-purple-200 text-xs font-bold transition-all shadow-2xs active:scale-95 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-purple-700" />
                <span>Back to GRN Register</span>
              </button>
            </div>

            {/* Row 2: Header with Title, Counts, and Column Filter */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-[#1F1F1F]">
                    {inwardSourceTab === 'JOB_WORK' ? 'Job Work Dispatched Challans Awaiting Inward Return' : 'Approved Purchase Orders Ready for Inward'}
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[11px] font-bold">
                    {inwardSourceTab === 'JOB_WORK' 
                      ? `${(store.jobWorkDispatches || []).filter(d => d.status !== 'CLOSED').length} DCs Active`
                      : `${approvedPOs.length} Orders Ready`}
                  </span>
                </div>
                <p className="text-xs text-[#888888] mt-0.5">
                  {inwardSourceTab === 'JOB_WORK'
                    ? 'Receive assembled single components returning against 3-component outward delivery challans.'
                    : 'Supports partial goods receipts, batching & piece identification against approved contracts.'}
                </p>
              </div>

              {/* Source Switcher: Supplier PO vs Job Work DC */}
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 p-1 bg-gray-100 rounded-2xl">
                  <button
                    type="button"
                    onClick={() => setInwardSourceTab('PO')}
                    className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      inwardSourceTab === 'PO' ? 'bg-[#272727] text-white shadow-sm' : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Supplier POs ({approvedPOs.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setInwardSourceTab('JOB_WORK')}
                    className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      inwardSourceTab === 'JOB_WORK' ? 'bg-purple-700 text-white shadow-sm' : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Job Work DCs ({(store.jobWorkDispatches || []).filter(d => d.status !== 'CLOSED').length})
                  </button>
                </div>

                {inwardSourceTab === 'PO' && (
                  <ColumnVisibilityDropdown
                    columns={INWARD_TABLE_COLUMNS}
                    visibleKeys={inwardVisibleColumns}
                    onToggleKey={toggleInwardColumn}
                    onShowAll={() => setInwardVisibleColumns(INWARD_TABLE_COLUMNS.map(c => c.key))}
                    onReset={() => setInwardVisibleColumns(INWARD_TABLE_COLUMNS.map(c => c.key))}
                  />
                )}
              </div>
            </div>

            {inwardSourceTab === 'JOB_WORK' ? (() => {
              const activeDcs = (store.jobWorkDispatches || []).filter(d => d.status !== 'CLOSED');
              if (activeDcs.length === 0) {
                return (
                  <EmptyState
                    icon={Truck}
                    title="No Active Job Work DCs Dispatched"
                    description="Zero outward delivery challans active at outside contractors. Dispatch components from the Job Work module to track returns here."
                  />
                );
              }

              return (
                <div className="overflow-x-auto rounded-2xl border border-gray-100">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-gray-50/70 border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                        <th className="py-3 px-4">DC Number</th>
                        <th className="py-3 px-4">Subcontractor Partner</th>
                        <th className="py-3 px-4">Linked Job Order (MO)</th>
                        <th className="py-3 px-4">Dispatched 3 Input Parts</th>
                        <th className="py-3 px-4">Target Output Assembly</th>
                        <th className="py-3 px-4 text-center">Qty</th>
                        <th className="py-3 px-4 text-right">Inward Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 bg-white">
                      {activeDcs.map((dc) => {
                        const inputParts = (dc.lines && dc.lines.length > 0) ? dc.lines : [
                          { itemCode: 'SH-100', itemName: 'Shaft Blank', quantity: dc.quantity || 10 },
                          { itemCode: 'RT-100', itemName: 'Rotor Core', quantity: dc.quantity || 10 },
                          { itemCode: 'CS-100', itemName: 'Casing Raw Body', quantity: dc.quantity || 10 }
                        ];

                        return (
                          <tr key={dc.id || dc.dcNumber} className="hover:bg-gray-50/70 transition-colors">
                            <td className="py-3.5 px-4 font-mono font-bold text-purple-700">
                              <span className="px-2 py-0.5 rounded-md bg-purple-50 border border-purple-200">
                                {dc.dcNumber}
                              </span>
                              <div className="text-[10px] text-gray-400 font-normal mt-0.5">{dc.dispatchDate || '2026-11-20'}</div>
                            </td>
                            <td className="py-3.5 px-4 font-semibold text-gray-900">
                              {dc.vendorName || dc.subcontractor || 'Apex Mechanical Works'}
                            </td>
                            <td className="py-3.5 px-4 font-mono font-bold text-gray-700">
                              {dc.jwMoNumber || 'PR-2026-0002'}
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="flex flex-wrap gap-1">
                                {inputParts.map((p, pIdx) => (
                                  <span key={pIdx} className="px-1.5 py-0.5 bg-blue-50 text-blue-700 border border-blue-200 rounded text-[10px] font-mono">
                                    {p.itemCode}
                                  </span>
                                ))}
                              </div>
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="font-mono font-bold text-gray-900">
                                {dc.targetOutputItemCode || 'SA-100'}
                              </div>
                              <div className="text-[11px] text-gray-500">
                                {dc.targetOutputItemName || 'Shaft with Rotor Sub-Assembly'}
                              </div>
                            </td>
                            <td className="py-3.5 px-4 text-center font-bold font-mono text-emerald-600">
                              {dc.quantity || 10} NOS
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <button
                                onClick={() => handleStartReceiveJobWork(dc)}
                                className="px-4 py-1.5 bg-purple-700 text-white rounded-full text-xs font-bold hover:bg-purple-800 transition-all shadow-sm flex items-center gap-1.5 ml-auto active:scale-95 cursor-pointer"
                              >
                                <span>Receive JW Return</span>
                                <ArrowRight className="w-3 h-3" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              );
            })() : (
              approvedPOs.length === 0 ? (
              <EmptyState
                icon={PackageCheck}
                title="No Approved POs Awaiting Receipt"
                description="Zero pending purchase orders ready for inward receipt. Approve a PO in the Purchase department to initiate receiving."
              />
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-gray-100">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-gray-50/70 border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                      {inwardVisibleColumns.includes('poNumber') && <th className="py-3 px-4">PO Number</th>}
                      {inwardVisibleColumns.includes('vendor') && <th className="py-3 px-4">Vendor</th>}
                      {inwardVisibleColumns.includes('itemDetails') && <th className="py-3 px-4">Item Code & Name</th>}
                      {inwardVisibleColumns.includes('ordered') && <th className="py-3 px-4 text-center">Ordered</th>}
                      {inwardVisibleColumns.includes('received') && <th className="py-3 px-4 text-center">Received</th>}
                      {inwardVisibleColumns.includes('outstanding') && <th className="py-3 px-4 text-center">Outstanding</th>}
                      {inwardVisibleColumns.includes('actions') && <th className="py-3 px-4 text-right">Action</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 bg-white">
                    {approvedPOs.map((po) => {
                      const m = getPoMetrics(po);
                      return (
                        <tr key={po.id || po.poNumber} className="hover:bg-gray-50/80 transition-colors">
                          {inwardVisibleColumns.includes('poNumber') && (
                            <td className="py-3.5 px-4 font-mono font-bold text-[#272727] whitespace-nowrap">
                              <span className="px-2 py-0.5 rounded-md bg-gray-100 border border-gray-200">
                                {po.poNumber}
                              </span>
                            </td>
                          )}
                          {inwardVisibleColumns.includes('vendor') && (
                            <td className="py-3.5 px-4 font-semibold text-gray-900">{m.vendor}</td>
                          )}
                          {inwardVisibleColumns.includes('itemDetails') && (
                            <td className="py-3.5 px-4">
                              <div className="font-semibold font-mono text-gray-900">{m.itemCode}</div>
                              <div className="text-[11px] text-gray-500">{m.itemName}</div>
                            </td>
                          )}
                          {inwardVisibleColumns.includes('ordered') && (
                            <td className="py-3.5 px-4 text-center font-bold font-mono">{m.ordered} {m.uom}</td>
                          )}
                          {inwardVisibleColumns.includes('received') && (
                            <td className="py-3.5 px-4 text-center font-bold font-mono text-emerald-600">{m.received} {m.uom}</td>
                          )}
                          {inwardVisibleColumns.includes('outstanding') && (
                            <td className="py-3.5 px-4 text-center font-bold font-mono text-amber-600">{m.outstanding} {m.uom}</td>
                          )}
                          {inwardVisibleColumns.includes('actions') && (
                            <td className="py-3.5 px-4 text-right">
                              <button
                                onClick={() => handleStartReceive(po)}
                                className="px-4 py-1.5 bg-[#272727] text-white rounded-full text-xs font-bold hover:bg-black transition-all shadow-sm flex items-center gap-1.5 ml-auto active:scale-95 cursor-pointer"
                              >
                                <span>Receive Goods</span>
                                <ArrowRight className="w-3 h-3" />
                              </button>
                            </td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                </div>
              )
            )}
          </div>
        )}

        {/* TAB 2: RECEIVE GOODS FORM (PARTIAL / FULL) */}
        {activeTab === 'receive' && (() => {
          const currentPo = approvedPOs.find(p => p.id === selectedPoId || p.poNumber === selectedPoId) || selectedPO || approvedPOs[0];
          const m = getPoMetrics(currentPo);
          return (
            <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-7 shadow-finsera max-w-4xl mx-auto space-y-6">
              {/* Row 1: Back Navigation */}
              <div className="flex items-center gap-2">
                <button 
                  type="button"
                  onClick={navigateToOverview} 
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gray-100 hover:bg-gray-200 text-xs font-bold text-gray-700 transition-all shadow-2xs active:scale-95 cursor-pointer"
                  title="Back to Stores Overview"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-gray-600" />
                  <span>Back to Overview</span>
                </button>
                <button 
                  type="button"
                  onClick={() => setActiveTab('inward')} 
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-purple-50 hover:bg-purple-100 text-purple-900 border border-purple-200 text-xs font-bold transition-all shadow-2xs active:scale-95 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-purple-700" />
                  <span>Back to POs</span>
                </button>
              </div>

              {/* Row 2: Title and Subtitle */}
              <div className="pb-4 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-[#1F1F1F]">Inward Goods Receipt Note (GRN)</h3>
                  <p className="text-xs text-[#888888]">Physical dock receipt verification, Delivery Challan reconciliation & quarantine routing.</p>
                </div>

                {/* Receipt Category Toggle: Standard PO vs Job Work Return */}
                <div className="flex items-center gap-1.5 p-1 bg-gray-100 rounded-2xl w-fit">
                  <button
                    type="button"
                    onClick={() => setReceiveForm(prev => ({ ...prev, inwardType: 'PURCHASE_ORDER' }))}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      receiveForm.inwardType === 'PURCHASE_ORDER' ? 'bg-[#272727] text-white shadow-sm' : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Purchase Order (PO)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const activeDc = (store.jobWorkDispatches || [])[0];
                      setReceiveForm(prev => ({
                        ...prev,
                        inwardType: 'JOB_WORK',
                        jobWorkDcId: activeDc ? (activeDc.id || activeDc.dcNumber) : '',
                        outputItemCode: activeDc?.targetOutputItemCode || 'SA-100',
                        outputItemName: activeDc?.targetOutputItemName || 'Shaft with Rotor Sub-Assembly',
                        quantity: activeDc?.quantity || 10
                      }));
                    }}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      receiveForm.inwardType === 'JOB_WORK' ? 'bg-purple-700 text-white shadow-sm' : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Job Work Return (Against DC)
                  </button>
                </div>
              </div>

              {receiveForm.inwardType === 'JOB_WORK' ? (() => {
                const activeDcs = (store.jobWorkDispatches || []);
                const selectedDc = activeDcs.find(d => (d.id === receiveForm.jobWorkDcId || d.dcNumber === receiveForm.jobWorkDcId)) || activeDcs[0];
                const inputItems = (selectedDc?.lines && selectedDc.lines.length > 0) ? selectedDc.lines : (selectedDc?.items && selectedDc.items.length > 0 ? selectedDc.items : [
                  { itemCode: 'SH-100', itemName: 'EN-8 Hardened Drive Shaft Blank', quantity: receiveForm.quantity },
                  { itemCode: 'RT-100', itemName: 'Induction Rotor Core 100mm', quantity: receiveForm.quantity },
                  { itemCode: 'CS-100', itemName: 'CI Impeller & Casing Raw Body', quantity: receiveForm.quantity }
                ]);

                return (
                  <div className="space-y-4">
                    {/* DC Selector */}
                    <div className="p-4 rounded-2xl bg-purple-50/50 border border-purple-200 space-y-2">
                      <label className="block text-xs font-bold text-gray-800 flex items-center justify-between">
                        <span className="flex items-center gap-1.5">
                          <Truck className="w-4 h-4 text-purple-600" />
                          <span>Select Job Work Outward Delivery Challan (DC) *</span>
                        </span>
                        <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800">
                          {activeDcs.length} Dispatched DCs
                        </span>
                      </label>
                      <SearchableSelect
                        value={selectedDc?.id || selectedDc?.dcNumber || ''}
                        onChange={(val) => {
                          const targetDc = activeDcs.find(d => d.id === val || d.dcNumber === val);
                          if (targetDc) {
                            handleStartReceiveJobWork(targetDc);
                          }
                        }}
                        options={activeDcs.map((dc) => ({
                          value: dc.id || dc.dcNumber,
                          label: `${dc.dcNumber} — ${dc.vendorName || dc.subcontractor || 'Subcontractor'}`,
                          sublabel: `MO: ${dc.jwMoNumber || '—'} • Outward Date: ${dc.dispatchDate || '2026-11-20'}`,
                          badge: `${dc.quantity || 10} NOS`
                        }))}
                        placeholder="-- Search & Select Dispatched DC for Return --"
                        searchPlaceholder="Search DC #, subcontractor, MO..."
                        className="w-full"
                      />
                      <p className="text-[10px] text-gray-500">
                        Select which outward delivery challan consignment has returned from the outside contractor.
                      </p>
                    </div>

                    {selectedDc && (
                      <div className="space-y-4">
                        {/* 3 items sent out card */}
                        <div className="p-5 rounded-2xl bg-gray-50/90 border border-gray-200 space-y-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Truck className="w-4 h-4 text-blue-600" />
                              <span className="font-bold text-xs text-gray-900">
                                Outward DC #{selectedDc.dcNumber} • Subcontractor: {selectedDc.vendorName || selectedDc.subcontractor}
                              </span>
                            </div>
                            <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-200">
                              3 Components Dispatched Outside
                            </span>
                          </div>
                          <div className="text-xs text-gray-500">
                            Linked Job Order (JW MO): <strong className="font-mono text-gray-800">{selectedDc.jwMoNumber || 'PR-2026-0002'}</strong>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-gray-200">
                            {inputItems.map((item, idx) => (
                              <div key={idx} className="p-3 bg-white rounded-xl border border-gray-200">
                                <span className="text-[10px] text-gray-400 uppercase font-bold block">Dispatched Part {idx + 1}</span>
                                <div className="font-mono font-bold text-xs text-gray-900 mt-0.5">{item.itemCode}</div>
                                <div className="text-[11px] text-gray-600 truncate">{item.itemName}</div>
                                <div className="text-[10px] font-mono font-bold text-blue-700 mt-1">Ordered / Sent: {item.quantity || selectedDc.quantity || selectedDc.totalPieces || receiveForm.quantity} NOS</div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Returning single assembled item form */}
                        <div className="p-5 rounded-2xl bg-purple-50/40 border border-purple-200 space-y-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Layers className="w-4 h-4 text-purple-600" />
                              <span className="font-bold text-xs text-gray-900">
                                Returning Inward Processed / Assembled Item
                              </span>
                            </div>
                            <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 border border-purple-200">
                              1 Item Inward
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-xs font-semibold text-gray-700 mb-1">
                                Assembled Item Code &amp; Name *
                              </label>
                              <div className="flex items-center gap-2">
                                <span className="px-2.5 py-2.5 bg-gray-100 border border-gray-300 rounded-xl text-xs font-mono font-bold text-gray-700 shrink-0">
                                  {receiveForm.outputItemCode || 'SA-100'}
                                </span>
                                <input
                                  type="text"
                                  value={receiveForm.outputItemName || ''}
                                  placeholder="Shaft with Rotor Sub-Assembly"
                                  onChange={(e) => setReceiveForm({ ...receiveForm, outputItemName: e.target.value })}
                                  className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-xl text-xs font-bold text-[#272727] focus:outline-none focus:border-[#272727]"
                                />
                              </div>
                              <span className="text-[10px] text-gray-400 mt-0.5 block">
                                Target assembled component receiving into Stores from subcontractor.
                              </span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div>
                                <label className="block text-xs font-semibold text-gray-700 mb-1">
                                  Ordered / Dispatched Qty (DC)
                                </label>
                                <div className="w-full px-3.5 py-2.5 bg-gray-100 border border-gray-300 rounded-xl text-xs font-mono font-black text-gray-800 flex items-center justify-between">
                                  <span>{Number(selectedDc.quantity || selectedDc.totalPieces || receiveForm.quantity || 0)} NOS</span>
                                  <span className="text-[10px] font-bold text-gray-500 flex items-center gap-1"><Lock className="w-3 h-3" /> DC Qty</span>
                                </div>
                                <span className="text-[10px] text-gray-500 mt-0.5 block">
                                  Quantity sent out on DC #{selectedDc.dcNumber}.
                                </span>
                              </div>

                              <div>
                                <label className="block text-xs font-semibold text-gray-700 mb-1 flex items-center justify-between">
                                  <span>Received Return Qty (NOS) *</span>
                                  <span className="text-[10px] text-purple-700 font-bold">
                                    Bal: {Math.max(0, Number(selectedDc.quantity || selectedDc.totalPieces || 0) - Number(receiveForm.quantity || 0))} NOS
                                  </span>
                                </label>
                                <input
                                  type="number"
                                  min="1"
                                  required
                                  value={receiveForm.quantity}
                                  onChange={(e) => setReceiveForm({ ...receiveForm, quantity: Number(e.target.value) })}
                                  className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-xl text-xs font-bold text-[#272727] focus:outline-none focus:border-[#272727]"
                                />
                                <span className="text-[10px] text-gray-500 mt-0.5 block">
                                  Physical processed qty returned from subcontractor.
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })() : (
                <>
                  {/* PO Selection Dropdown */}
                  <div className="p-4 rounded-2xl bg-gray-50/80 border border-gray-200 space-y-2">
                    <label className="block text-xs font-bold text-gray-800 flex items-center justify-between">
                      <span className="flex items-center gap-1.5">
                        <PackageCheck className="w-4 h-4 text-emerald-600" />
                        <span>Select Purchase Order for Inward Receipt *</span>
                      </span>
                      <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800">
                        {approvedPOs.length} Orders Awaiting Inward
                      </span>
                    </label>
                    <SearchableSelect
                      value={currentPo?.id || currentPo?.poNumber || ''}
                      onChange={(val) => {
                        const targetPo = approvedPOs.find(p => p.id === val || p.poNumber === val);
                        if (targetPo) {
                          handleStartReceive(targetPo);
                        }
                      }}
                      options={approvedPOs.map((po) => {
                        const pm = getPoMetrics(po);
                        return {
                          value: po.id || po.poNumber,
                          label: `${po.poNumber} — ${pm.vendor}`,
                          sublabel: `${pm.itemCode} (${pm.itemName}) • Outstanding: ${pm.outstanding} ${pm.uom}`,
                          badge: `${pm.outstanding} ${pm.uom}`
                        };
                      })}
                      placeholder="-- Search & Select Approved PO for Inward --"
                      searchPlaceholder="Search PO #, vendor, item code or name..."
                      className="w-full"
                    />
                    <p className="text-[10px] text-gray-500">
                      Select which approved PO consignment has arrived at stores dock. Fixed contract terms, vendor, and outstanding balances are retrieved automatically.
                    </p>
                  </div>

                  {currentPo && (
                    <div className="p-5 rounded-2xl bg-gray-50/80 border border-gray-200 grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
                      <div>
                        <span className="text-gray-400 block text-[10px] uppercase font-bold">PO NUMBER</span>
                        <span className="font-mono font-bold text-[#272727] text-sm">{currentPo.poNumber}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block text-[10px] uppercase font-bold">VENDOR</span>
                        <span className="font-semibold text-gray-800 truncate block">{m.vendor}</span>
                        <span className="text-[10px] font-mono text-gray-400">{m.vendorCode}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block text-[10px] uppercase font-bold">COMPONENT</span>
                        <span className="font-mono font-bold text-gray-900">{m.itemCode}</span>
                        <span className="text-[10px] text-gray-500 block truncate">{m.itemName}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block text-[10px] uppercase font-bold">PO CONTRACT QTY</span>
                        <span className="inline-flex items-center gap-1 font-mono font-bold text-gray-700 bg-gray-200/80 px-2.5 py-0.5 rounded-full mt-0.5 text-xs">
                          <Lock className="w-3 h-3 text-gray-500" />
                          {m.ordered} {m.uom}
                        </span>
                        <span className="text-[9px] text-gray-400 block mt-0.5">Non-editable</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block text-[10px] uppercase font-bold">OUTSTANDING BALANCE</span>
                        <span className="font-mono font-bold text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200 mt-0.5 inline-block">
                          {m.outstanding} {m.uom}
                        </span>
                        <span className="text-[9px] text-gray-400 block mt-0.5">Prior Received: {m.received} {m.uom}</span>
                      </div>
                    </div>
                  )}
                </>
              )}

              <form onSubmit={handleReceiveSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {receiveForm.inwardType !== 'JOB_WORK' ? (
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1 flex items-center justify-between">
                        <span>PO Contract Quantity</span>
                        <span className="text-[10px] text-gray-400 font-normal">Non-editable</span>
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          disabled
                          value={`${m.ordered} ${m.uom}`}
                          className="w-full px-3.5 py-2.5 bg-gray-100 border border-gray-200 rounded-xl text-xs font-mono font-bold text-gray-600 cursor-not-allowed pl-8"
                        />
                        <Lock className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                      </div>
                      <span className="text-[10px] text-gray-400 mt-0.5 block">
                        Fixed by approved purchase agreement.
                      </span>
                    </div>
                  ) : (
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1 flex items-center justify-between">
                        <span>Job Order Status</span>
                        <span className="text-[10px] text-purple-700 font-bold">Inwarding</span>
                      </label>
                      <input
                        type="text"
                        disabled
                        value="Outside Subcontract Return"
                        className="w-full px-3.5 py-2.5 bg-purple-50/70 border border-purple-200 rounded-xl text-xs font-mono font-bold text-purple-900 cursor-not-allowed"
                      />
                      <span className="text-[10px] text-gray-400 mt-0.5 block">
                        Subcontractor delivery returning to dock.
                      </span>
                    </div>
                  )}

                  {/* Actual Received Quantity */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1 flex items-center justify-between">
                      <span>Actual Received Quantity *</span>
                      {receiveForm.inwardType !== 'JOB_WORK' && <span className="text-[10px] text-emerald-600 font-bold">Max: {m.outstanding}</span>}
                    </label>
                    <input
                      type="number"
                      min="1"
                      max={receiveForm.inwardType !== 'JOB_WORK' ? m.outstanding : undefined}
                      required
                      value={receiveForm.quantity}
                      onChange={(e) => setReceiveForm({ ...receiveForm, quantity: receiveForm.inwardType !== 'JOB_WORK' ? Math.min(Number(e.target.value), m.outstanding) : Number(e.target.value) })}
                      className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-xl text-xs font-bold text-[#272727] focus:outline-none focus:border-[#272727]"
                    />
                    <span className="text-[10px] text-gray-500 mt-0.5 block">
                      Physical inward count for this delivery challan.
                    </span>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Inward Staging Dock / Quarantine *
                    </label>
                    <SearchableSelect
                      value={receiveForm.rackLocation}
                      onChange={(val) => setReceiveForm({ ...receiveForm, rackLocation: val })}
                      options={[
                        { value: 'QUARANTINE-01', label: 'QUARANTINE-01', sublabel: 'Quarantine Staging - Awaiting IQC' },
                        { value: 'RECEIVING-BAY-01', label: 'RECEIVING-BAY-01', sublabel: 'Inward Receiving Bay' },
                        { value: 'QC-HOLD-BAY', label: 'QC-HOLD-BAY', sublabel: 'Incoming Inspection Hold' }
                      ]}
                      placeholder="-- Select Inward Staging Dock --"
                      searchPlaceholder="Search staging location..."
                      className="w-full"
                    />
                    <span className="text-[10px] text-gray-400 mt-0.5 block">
                      Items stage in Quarantine until IQC inspection.
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Supplier DC Number *
                    </label>
                    <input
                      type="text"
                      required
                      value={receiveForm.supplierDcNo}
                      onChange={(e) => setReceiveForm({ ...receiveForm, supplierDcNo: e.target.value })}
                      placeholder="e.g. DC-VEN-01"
                      className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-xl text-xs focus:outline-none focus:border-[#272727]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Supplier Invoice No. *
                    </label>
                    <input
                      type="text"
                      required
                      value={receiveForm.supplierInvoiceNo}
                      onChange={(e) => setReceiveForm({ ...receiveForm, supplierInvoiceNo: e.target.value })}
                      placeholder="e.g. INV-VEN-2026-01"
                      className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-xl text-xs focus:outline-none focus:border-[#272727]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Invoice Date
                    </label>
                    <input
                      type="date"
                      value={receiveForm.invoiceDate}
                      onChange={(e) => setReceiveForm({ ...receiveForm, invoiceDate: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-xl text-xs focus:outline-none focus:border-[#272727]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Consignment Remarks / Delivery Notes
                  </label>
                  <input
                    type="text"
                    value={receiveForm.remarks}
                    onChange={(e) => setReceiveForm({ ...receiveForm, remarks: e.target.value })}
                    placeholder="e.g. Consignment intact, delivery driver vehicle KA-04-1234, received in good condition"
                    className="w-full px-3.5 py-2 bg-white border border-gray-300 rounded-xl text-xs focus:outline-none focus:border-[#272727]"
                  />
                </div>

                <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 text-xs text-amber-900 space-y-1">
                  <div className="font-bold flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-amber-600" />
                    <span>Inward Workflow Telemetry:</span>
                  </div>
                  <div>• Creates formal <strong>Goods Receipt Note (GRN)</strong> with initial state <strong>Awaiting Inward QC</strong>.</div>
                  <div>• Material placed into <strong>QUARANTINE</strong> zone. Blocks issuing to MRS or production until inspected.</div>
                  <div>• On QC Verification: Conforming parts (<strong>OKST</strong>) trigger Putaway to rack and Barcode printing; rejected parts (<strong>RJST</strong>) route to Red Bin.</div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => setActiveTab('inward')}
                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-full text-xs font-semibold hover:bg-gray-200 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-emerald-600 text-white rounded-full text-xs font-bold hover:bg-emerald-700 transition-all shadow-md active:scale-95 cursor-pointer"
                  >
                    Confirm Inward Receipt & Stage for QC →
                  </button>
                </div>
              </form>
            </div>
          );
        })()}

        {/* TAB 3: COMPONENT PIECE SERIAL IDENTITIES */}
        {(activeTab === 'stock' || activeTab === 'components') && (
          <div className="space-y-6">
            <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-4 sm:p-6 shadow-finsera space-y-4">
              
              {/* Row 1: Back Navigation */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={navigateToOverview}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold transition-all shadow-2xs active:scale-95 cursor-pointer shrink-0"
                  title="Back to Stores Overview"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-gray-600" />
                  <span>Back to Overview</span>
                </button>
              </div>

              {/* Row 2: Header with Title, Counts, and Column Filter */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-[#1F1F1F]">
                      Component Piece Serial Identities
                    </h3>
                    <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[11px] font-bold">
                      {componentIdentities.length} Tracked Units
                    </span>
                  </div>
                  <p className="text-xs text-[#888888] mt-0.5">
                    Every physical piece carries a permanent lookup identity linked to PO, GRN & Vendor. 2D Barcodes generated upon OKST release.
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <ColumnVisibilityDropdown
                    columns={COMPONENT_TABLE_COLUMNS}
                    visibleKeys={componentVisibleColumns}
                    onToggleKey={toggleComponentColumn}
                    onShowAll={() => setComponentVisibleColumns(COMPONENT_TABLE_COLUMNS.map(c => c.key))}
                    onReset={() => setComponentVisibleColumns(COMPONENT_TABLE_COLUMNS.map(c => c.key))}
                    label="Filter Columns"
                  />
                  <div className="relative min-w-[240px]">
                    <Search className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search ID, item code, batch, rack..."
                      value={compSearch}
                      onChange={(e) => {
                        setCompSearch(e.target.value);
                        setCompPage(1);
                      }}
                      className="w-full pl-9 pr-8 py-1.5 bg-gray-50 border border-gray-200 rounded-full text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#272727] focus:bg-white transition-all"
                    />
                    {compSearch && (
                      <button
                        onClick={() => { setCompSearch(''); setCompPage(1); }}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Table */}
              {filteredComponentIdentities.length === 0 ? (
                <EmptyState
                  icon={QrCode}
                  title="No Components Found"
                  description={compSearch ? "No component identities match your search query." : "Zero component identities generated yet. Inward an approved purchase order to generate unique piece records."}
                />
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-gray-100">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-gray-50/70 border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                        {componentVisibleColumns.includes('componentId') && <th className="py-3 px-4">Component ID</th>}
                        {componentVisibleColumns.includes('itemCode') && <th className="py-3 px-4">Item Code</th>}
                        {componentVisibleColumns.includes('batchNumber') && <th className="py-3 px-4">Batch Number</th>}
                        {componentVisibleColumns.includes('vendor') && <th className="py-3 px-4">Vendor</th>}
                        {componentVisibleColumns.includes('status') && <th className="py-3 px-4">Quality Status</th>}
                        {componentVisibleColumns.includes('location') && <th className="py-3 px-4">Custody Location</th>}
                        {componentVisibleColumns.includes('lifecycle') && <th className="py-3 px-4">Lifecycle</th>}
                        {componentVisibleColumns.includes('labelStatus') && <th className="py-3 px-4 text-right">Label Status</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 bg-white">
                      {paginatedComponentIdentities.map((comp) => (
                        <tr key={comp.id || comp.componentId} className="hover:bg-gray-50/80 transition-colors">
                          {componentVisibleColumns.includes('componentId') && (
                            <td className="py-3.5 px-4 font-mono font-bold text-[#272727]">
                              <div className="flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-blue-600" />
                                <span>{comp.componentId}</span>
                              </div>
                              {comp.tags && (
                                <div className="flex items-center gap-1.5 mt-1 flex-wrap text-[10px] font-sans font-normal text-gray-500">
                                  {comp.tags.dcNumber && (
                                    <span className="px-1.5 py-0.2 bg-blue-50 border border-blue-200 text-blue-700 rounded font-mono">
                                      DC: {comp.tags.dcNumber}
                                    </span>
                                  )}
                                  {comp.tags.jwMo && (
                                    <span className="px-1.5 py-0.2 bg-purple-50 border border-purple-200 text-purple-700 rounded font-mono">
                                      MO: {comp.tags.jwMo}
                                    </span>
                                  )}
                                </div>
                              )}
                            </td>
                          )}

                          {componentVisibleColumns.includes('itemCode') && (
                            <td className="py-3.5 px-4">
                              <div className="font-mono font-bold text-gray-900">{comp.itemCode}</div>
                              <div className="text-[11px] text-gray-500">{comp.itemName || 'Industrial Precision Part'}</div>
                            </td>
                          )}

                          {componentVisibleColumns.includes('batchNumber') && (
                            <td className="py-3.5 px-4 font-mono text-gray-700">
                              <span className="bg-gray-50 px-2 py-0.5 rounded border border-gray-200">
                                {comp.batchNumber || 'BATCH-001'}
                              </span>
                            </td>
                          )}

                          {componentVisibleColumns.includes('vendor') && (
                            <td className="py-3.5 px-4">
                              <div className="font-semibold text-gray-800">{comp.vendor || comp.vendorName || 'Apex Mechanical Works'}</div>
                              <div className="text-[10px] font-mono text-gray-400">PO: {comp.poNumber || 'PO-2025-001'}</div>
                            </td>
                          )}

                          {componentVisibleColumns.includes('status') && (
                            <td className="py-3.5 px-4">
                              {comp.qualityStatus === 'OKST' || comp.qualityStatus === 'APPROVED' ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                  OKST Passed
                                </span>
                              ) : comp.qualityStatus === 'RJST' || comp.qualityStatus === 'REJECTED' ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                                  <AlertCircle className="w-3 h-3 text-rose-600" />
                                  RJST Red Bin
                                </span>
                              ) : comp.qualityStatus === 'PENDING_STORE_APPROVAL' ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-300">
                                  <Clock className="w-3 h-3 text-amber-600" />
                                  Pending Store Approval
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                                  <Clock className="w-3 h-3 text-blue-600" />
                                  Awaiting IQC
                                </span>
                              )}
                            </td>
                          )}

                          {componentVisibleColumns.includes('location') && (
                            <td className="py-3.5 px-4">
                              <div className="flex items-center gap-1.5 font-mono text-gray-700">
                                <MapPin className="w-3 h-3 text-gray-400" />
                                <span>{comp.custodyLocation || comp.currentRack || 'STAGING-INWARD'}</span>
                              </div>
                            </td>
                          )}

                          {componentVisibleColumns.includes('lifecycle') && (
                            <td className="py-3.5 px-4">
                              <StatusBadge type="lifecycle" status={comp.lifecycleStatus || 'STORES'} />
                            </td>
                          )}

                          {componentVisibleColumns.includes('labelStatus') && (
                            <td className="py-3.5 px-4 text-right">
                              {(comp.qualityStatus === 'OKST' || comp.qualityStatus === 'APPROVED') ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                  2D Barcode (QC Print)
                                </span>
                              ) : comp.qualityStatus === 'RJST' ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                                  <AlertCircle className="w-3 h-3 text-rose-600" />
                                  Red Bin (No Label)
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                                  <Clock className="w-3 h-3 text-amber-600" />
                                  Awaiting IQC
                                </span>
                              )}
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Pagination */}
              {filteredComponentIdentities.length > 0 && (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-gray-100 text-xs text-gray-500">
                  <div>
                    Showing <span className="font-bold text-gray-900">{Math.min((compPage - 1) * compPageSize + 1, filteredComponentIdentities.length)}</span> to{' '}
                    <span className="font-bold text-gray-900">{Math.min(compPage * compPageSize, filteredComponentIdentities.length)}</span> of{' '}
                    <span className="font-bold text-gray-900">{filteredComponentIdentities.length}</span> pieces
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setCompPage(p => Math.max(1, p - 1))}
                      disabled={compPage === 1}
                      className="px-3 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 text-xs font-semibold text-gray-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      Previous
                    </button>
                    <span className="px-2 text-xs font-bold text-gray-700">
                      Page {compPage} of {totalCompPages}
                    </span>
                    <button
                      onClick={() => setCompPage(p => Math.min(totalCompPages, p + 1))}
                      disabled={compPage === totalCompPages}
                      className="px-3 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 text-xs font-semibold text-gray-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
        
        {/* TAB: GOODS RECEIPT NOTES (GRN) REGISTER & INWARD STAGING */}
        {activeTab === 'grns' && (
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-4 sm:p-6 shadow-finsera space-y-4">
            
            {/* Row 1: Back Navigation */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={navigateToOverview}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold transition-all shadow-2xs active:scale-95 cursor-pointer"
                title="Back to Stores Overview"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-gray-600" />
                <span>Back to Overview</span>
              </button>

              {grnFilter !== 'ALL' && (
                <button
                  type="button"
                  onClick={() => { setGrnFilter('ALL'); setGrnPage(1); }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-purple-50 hover:bg-purple-100 text-purple-900 border border-purple-200 text-xs font-bold transition-all shadow-2xs active:scale-95 cursor-pointer"
                  title="Back to All GRN Records"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-purple-700" />
                  <span>Back to All GRNs</span>
                </button>
              )}
            </div>

            {/* Row 2: Header: Title, Counts, and Inward Material Trigger */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-gray-100">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-[#1F1F1F]">Goods Receipt Notes (GRN) Register</h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                    {allStoresGrns.length} Records
                  </span>
                </div>
                <p className="text-xs text-[#888888] mt-0.5">
                  Tracks every item sitting in <strong>Receipt (Pre-IQC)</strong> — clearly separated as <strong>New Material (PO)</strong> vs. <strong>Job Work Return (DC)</strong> before IQC verifies OKST/RJST.
                </p>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  <button
                    type="button"
                    onClick={() => { setGrnCategoryTab('ALL'); setGrnPage(1); }}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold border cursor-pointer ${grnCategoryTab === 'ALL' ? 'bg-gray-900 text-white border-gray-900' : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'}`}
                  >
                    All Receipts ({allStoresGrns.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => { setGrnCategoryTab('PURCHASE_ORDER'); setGrnPage(1); }}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold border cursor-pointer ${grnCategoryTab === 'PURCHASE_ORDER' ? 'bg-blue-700 text-white border-blue-700' : 'bg-blue-50 text-blue-800 border-blue-200 hover:bg-blue-100'}`}
                  >
                    New Material / PO ({supplierGrnsCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => { setGrnCategoryTab('JOB_WORK'); setGrnPage(1); }}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold border cursor-pointer ${grnCategoryTab === 'JOB_WORK' ? 'bg-purple-700 text-white border-purple-700' : 'bg-purple-50 text-purple-800 border-purple-200 hover:bg-purple-100'}`}
                  >
                    Job Work Returns / DC ({jobWorkGrnsCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('jobwork')}
                    className="px-2.5 py-1 rounded-full text-[10px] font-bold border bg-teal-50 text-teal-800 border-teal-200 hover:bg-teal-100 cursor-pointer"
                  >
                    Sent for Job Work Outside ({jobWorkDispatches.filter((d) => Math.max(0, Number(d.totalPieces || d.quantity || 0) - Number(d.returnedQuantity || 0)) > 0).length} DCs) →
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => {
                    if (grnCategoryTab === 'JOB_WORK') {
                      const activeDcs = (store.jobWorkDispatches || []).filter(d => d.status !== 'CLOSED');
                      if (activeDcs.length > 0) {
                        handleStartReceiveJobWork(activeDcs[0]);
                      } else {
                        setInwardSourceTab('JOB_WORK');
                        setActiveTab('inward');
                      }
                    } else if (approvedPOs.length > 0) {
                      handleStartReceive(approvedPOs[0]);
                    } else {
                      setActiveTab('inward');
                    }
                  }}
                  className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-700 text-white rounded-full text-xs font-bold shadow-md hover:opacity-95 transition-all active:scale-95 cursor-pointer"
                  title="Inward incoming consignment and generate official Goods Receipt Note (GRN)"
                >
                  <Plus className="w-4 h-4" />
                  <span>+ New Inward GRN</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('inward')}
                  className="flex items-center gap-1.5 px-3.5 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full text-xs font-bold transition-all cursor-pointer"
                  title="View orders and delivery challans awaiting inward dock receipt"
                >
                  <PackageCheck className="w-3.5 h-3.5 text-gray-500" />
                  <span>Approved Orders Ready ({approvedPOs.length})</span>
                </button>
              </div>
            </div>

            {/* Subtab Category Switcher: All vs Supplier PO vs Job Work GRNs */}
            <div className="flex items-center gap-2 p-1.5 bg-gray-100/80 rounded-2xl w-fit flex-wrap">
              <button
                type="button"
                onClick={() => { setGrnCategoryTab('ALL'); setGrnPage(1); }}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  grnCategoryTab === 'ALL'
                    ? 'bg-white text-gray-900 shadow-xs'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <PackageCheck className="w-3.5 h-3.5 text-gray-600" />
                <span>All Goods Receipts ({allStoresGrns.length})</span>
              </button>
              <button
                type="button"
                onClick={() => { setGrnCategoryTab('PURCHASE_ORDER'); setGrnPage(1); }}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  grnCategoryTab === 'PURCHASE_ORDER'
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <ShoppingCart className="w-3.5 h-3.5" />
                <span>Supplier Purchase PO GRNs ({supplierGrnsCount})</span>
              </button>
              <button
                type="button"
                onClick={() => { setGrnCategoryTab('JOB_WORK'); setGrnPage(1); }}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  grnCategoryTab === 'JOB_WORK'
                    ? 'bg-purple-700 text-white shadow-xs'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Job Work GRNs ({jobWorkGrnsCount})</span>
              </button>
            </div>

            {/* Table Controls (Search & Column Filter - Sub-sections pill strip & metric cards removed) */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
              <div className="relative w-full sm:w-80">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={grnSearch}
                  onChange={(e) => { setGrnSearch(e.target.value); setGrnPage(1); }}
                  placeholder="Search GRN, PO, supplier, item, DC..."
                  className="w-full pl-9 pr-3 py-1.5 bg-gray-50 border border-gray-200 rounded-full text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:border-purple-600 focus:bg-white"
                />
              </div>

              <div className="flex items-center gap-2">
                <ColumnVisibilityDropdown
                  columns={GRN_TABLE_COLUMNS}
                  visibleKeys={grnVisibleColumns}
                  onToggleKey={toggleGrnColumn}
                  onShowAll={() => setGrnVisibleColumns(GRN_TABLE_COLUMNS.map(c => c.key))}
                  onReset={() => setGrnVisibleColumns(GRN_TABLE_COLUMNS.map(c => c.key))}
                  label="Filter Columns"
                />
              </div>
            </div>

            {/* GRN Table */}
            {filteredGRNs.length === 0 ? (
              <EmptyState
                icon={PackageCheck}
                title={grnFilter === 'DELETED' && !isStoreManager ? "Access Restricted to Store Manager" : (grnFilter === 'DELETED' ? "No Deleted Records Found" : grnFilter === 'PENDING_STORE_APPROVAL' ? "No GRNs Pending Store Approval" : "No Goods Receipts Found")}
                description={grnFilter === 'DELETED' && !isStoreManager ? "Deleted records archive is restricted to Store Managers only." : (grnSearch ? "No GRN records match your search query." : grnFilter === 'DELETED' ? "The deleted records archive is currently empty." : grnFilter === 'PENDING_STORE_APPROVAL' ? "Zero goods receipts are awaiting Store Manager approval." : "Zero goods receipt records registered. When material is inwarded, official GRNs appear here.")}
                actionLabel={canReceive && approvedPOs.length > 0 && grnFilter !== 'DELETED' ? "Inward Approved PO" : null}
                onAction={() => setActiveTab('inward')}
              />
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-gray-100">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-gray-50/70 border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                      {grnVisibleColumns.includes('grnNo') && <th className="py-3 px-4">GRN & Date</th>}
                      {grnVisibleColumns.includes('poDetails') && <th className="py-3 px-4">Linked PO & Vendor</th>}
                      {grnVisibleColumns.includes('itemDetails') && <th className="py-3 px-4">Component Details</th>}
                      {grnVisibleColumns.includes('quantities') && <th className="py-3 px-4 text-center">Inward Qty</th>}
                      {grnVisibleColumns.includes('challan') && <th className="py-3 px-4">DC & Invoice</th>}
                      {grnVisibleColumns.includes('rack') && <th className="py-3 px-4">Putaway Rack / Staging</th>}
                      {grnVisibleColumns.includes('status') && <th className="py-3 px-4">Inspection State</th>}
                      {grnVisibleColumns.includes('actions') && <th className="py-3 px-4 text-right">Actions</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 bg-white">
                    {paginatedGRNs.map((g, rowIdx) => {
                      const isPendingStoreApproval = (g.status || '').toUpperCase() === 'PENDING_STORE_APPROVAL' || (g.status || '').toUpperCase() === 'PENDING_APPROVAL' || (g.storeApprovalStatus || '').toUpperCase() === 'PENDING';
                      const isQCApproved = (g.status || '').toUpperCase() === 'APPROVED' || (g.status || '').toUpperCase() === 'INSPECTED' || (g.status || '').toUpperCase() === 'OKST' || (g.qcStatus || '').toUpperCase() === 'OKST';
                      const isQCRejected = (g.status || '').toUpperCase() === 'REJECTED' || (g.status || '').toUpperCase() === 'RJST' || (g.qcStatus || '').toUpperCase() === 'RJST';
                      const isDeleted = g.isDeleted || grnFilter === 'DELETED';

                      return (
                        <tr key={`${g.id || g.grnNumber}-${rowIdx}`} className={`hover:bg-gray-50/70 transition-colors ${isDeleted ? 'bg-gray-50/50' : ''}`}>
                          {grnVisibleColumns.includes('grnNo') && (
                            <td className="py-3.5 px-4 font-mono font-bold text-[#272727] whitespace-nowrap">
                              <span className="px-2 py-0.5 rounded-md bg-gray-100 border border-gray-200">
                                {g.grnNumber}
                              </span>
                              <div className="text-[10px] text-gray-400 font-normal mt-0.5">
                                {g.inwardDate ? new Date(g.inwardDate).toLocaleDateString('en-IN') : (g.receivedAt ? new Date(g.receivedAt).toLocaleDateString('en-IN') : '16 Nov 2026')}
                              </div>
                              {g.inwardType === 'JOB_WORK' || g.isJobWork ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9.5px] font-bold bg-purple-100 text-purple-800 border border-purple-200 mt-1">
                                  <Layers className="w-3 h-3 text-purple-600" />
                                  <span>Job Work GRN</span>
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9.5px] font-bold bg-blue-100 text-blue-800 border border-blue-200 mt-1">
                                  <ShoppingCart className="w-3 h-3 text-blue-600" />
                                  <span>New Material · PO</span>
                                </span>
                              )}
                              {isDeleted && g.deletedBy && (
                                <div className="text-[9px] text-rose-600 font-sans mt-0.5">
                                  Deleted by: {g.deletedBy}
                                </div>
                              )}
                            </td>
                          )}

                          {grnVisibleColumns.includes('poDetails') && (
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <div className="font-semibold text-gray-800">{g.vendorName || 'Apex Mechanical Works'}</div>
                              <div className="flex items-center gap-1.5 mt-0.5">
                                {g.inwardType === 'JOB_WORK' || g.isJobWork ? (
                                  <>
                                    <span className="font-mono text-purple-700 font-bold">DC: {g.linkedDcNo || g.poNumber}</span>
                                    {g.jwMoNumber && <span className="text-[10px] font-mono text-gray-400">MO: {g.jwMoNumber}</span>}
                                  </>
                                ) : (
                                  <>
                                    <span className="font-mono text-gray-500 font-bold">{g.poNumber || 'PO-2026-0042'}</span>
                                    <span className="text-[10px] text-gray-400">({g.vendorCode || 'VEN002'})</span>
                                  </>
                                )}
                              </div>
                            </td>
                          )}

                          {grnVisibleColumns.includes('itemDetails') && (
                            <td className="py-3.5 px-4">
                              <div className="font-mono font-bold text-gray-900">{g.itemCode || 'FT-1530-CAS'}</div>
                              <div className="text-gray-600 truncate max-w-[200px] text-[11px]">{g.itemName || 'Cast Iron Pump Casing 1530'}</div>
                              <div className="text-[10px] text-gray-400 mt-0.5">{getItemCategory(g)}</div>
                            </td>
                          )}

                          {grnVisibleColumns.includes('quantities') && (
                            <td className="py-3.5 px-4 text-center whitespace-nowrap font-mono font-bold">
                              <span className="text-sm text-gray-900 bg-gray-100 px-2 py-0.5 rounded-md border border-gray-200">
                                {g.receivedQuantity || 10} {g.uom || 'NOS'}
                              </span>
                              <div className="text-[10px] font-mono text-gray-400 mt-0.5">{g.batchNumber || 'BATCH-001'}</div>
                            </td>
                          )}

                          {grnVisibleColumns.includes('challan') && (
                            <td className="py-3.5 px-4 whitespace-nowrap font-mono text-[11px]">
                              <div className="text-gray-700">DC: <strong>{g.supplierDcNo || 'DC-891'}</strong></div>
                              <div className="text-gray-500 text-[10px]">INV: {g.supplierInvoiceNo || 'INV-104'}</div>
                            </td>
                          )}

                          {grnVisibleColumns.includes('rack') && (
                            <td className="py-3.5 px-4 whitespace-nowrap font-mono text-gray-600">
                              {isQCApproved ? (
                                <div className="flex flex-col">
                                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold ${
                                    g.rackLocation && !g.rackLocation.includes('STAGING')
                                      ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                                      : 'bg-amber-50 border border-amber-200 text-amber-800'
                                  }`}>
                                    <span className={`w-1.5 h-1.5 rounded-full ${g.rackLocation && !g.rackLocation.includes('STAGING') ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'}`}></span>
                                    {g.rackLocation && !g.rackLocation.includes('STAGING') ? g.rackLocation : 'Unassigned Rack'}
                                  </span>
                                  <span className="text-[9px] text-emerald-600 mt-0.5 font-sans font-medium">
                                    {g.rackLocation && !g.rackLocation.includes('STAGING') ? 'Putaway OKST' : 'Assign Required'}
                                  </span>
                                </div>
                              ) : isQCRejected ? (
                                <div className="flex flex-col">
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-50 border border-rose-200 text-rose-800 text-[11px] font-bold">
                                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                                    {g.rackLocation || 'RED-BIN-01'}
                                  </span>
                                  <span className="text-[9px] text-rose-600 mt-0.5 font-sans font-medium">Quarantine Red Bin</span>
                                </div>
                              ) : isPendingStoreApproval ? (
                                <div className="flex flex-col">
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-bold">
                                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                                    STAGING-DOCK
                                  </span>
                                  <span className="text-[9px] text-amber-600 mt-0.5 font-sans font-medium">Awaiting Store Approval</span>
                                </div>
                              ) : (
                                <div className="flex flex-col">
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-50 border border-blue-200 text-blue-800 text-[11px] font-bold">
                                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></span>
                                    {g.rackLocation || 'STAGING-INWARD'}
                                  </span>
                                  <span className="text-[9px] text-blue-600 mt-0.5 font-sans font-medium">Awaiting IQC Routing</span>
                                </div>
                              )}
                            </td>
                          )}

                          {grnVisibleColumns.includes('status') && (
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                                isDeleted
                                  ? 'bg-gray-100 text-gray-700 border-gray-300'
                                  : isPendingStoreApproval
                                  ? 'bg-amber-50 text-amber-800 border-amber-300'
                                  : isQCApproved 
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                                  : isQCRejected
                                  ? 'bg-rose-50 text-rose-700 border-rose-200'
                                  : 'bg-blue-50 text-blue-700 border-blue-200'
                              }`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${isDeleted ? 'bg-gray-400' : isPendingStoreApproval ? 'bg-amber-500 animate-pulse' : isQCApproved ? 'bg-emerald-500' : isQCRejected ? 'bg-rose-500' : 'bg-blue-500 animate-pulse'}`} />
                                <span>
                                  {isDeleted 
                                    ? 'Deleted'
                                    : isPendingStoreApproval 
                                    ? 'Pending Store Approval' 
                                    : isQCApproved 
                                    ? 'OKST Conforming' 
                                    : isQCRejected 
                                    ? 'RJST Rejected (Red Bin)' 
                                    : isPendingStoreApproval
                                    ? 'In Receipt (Not Sent to IQC)'
                                    : 'Sent to IQC (Awaiting Check)'}
                                </span>
                              </span>
                            </td>
                          )}

                          {grnVisibleColumns.includes('actions') && (
                            <td className="py-3.5 px-4 text-right whitespace-nowrap">
                              <div className="flex items-center justify-end gap-1.5">
                                {isDeleted ? (
                                  isStoreManager ? (
                                    <button
                                      onClick={() => {
                                        try {
                                          restoreGrn(g.id || g.grnNumber);
                                          setFeedback({ type: 'success', text: `GRN ${g.grnNumber} restored successfully!` });
                                        } catch (err) {
                                          setFeedback({ type: 'error', text: err.message });
                                        }
                                      }}
                                      className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-all shadow-2xs cursor-pointer active:scale-95"
                                      title="Restore deleted GRN"
                                    >
                                      <RotateCcw className="w-3.5 h-3.5" />
                                      <span>Restore</span>
                                    </button>
                                  ) : (
                                    <span className="text-[10px] text-gray-400 font-mono">Deleted (Archived)</span>
                                  )
                                ) : isPendingStoreApproval ? (
                                  <>
                                    {(g.inwardType === 'JOB_WORK' || g.isJobWork) && (
                                      <button
                                        type="button"
                                        onClick={() => setSelectedJwGrnDetails(g)}
                                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 rounded-lg text-xs font-bold transition-all shadow-2xs cursor-pointer active:scale-95"
                                        title="View Job Work Consignment Details"
                                      >
                                        <Eye className="w-3.5 h-3.5" />
                                        <span>JW Details</span>
                                      </button>
                                    )}

                                    <button
                                      type="button"
                                      onClick={() => {
                                        try {
                                          approveGrnByStoreManager(g.id || g.grnNumber, 'Approved by Store Manager');
                                          setFeedback({ type: 'success', text: `GRN ${g.grnNumber} accepted and routed to IQC inspection queue!` });
                                        } catch (err) {
                                          setFeedback({ type: 'error', text: err.message });
                                        }
                                      }}
                                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-gradient-to-r from-emerald-600 to-teal-700 hover:opacity-95 text-white rounded-lg text-xs font-bold transition-all shadow-xs cursor-pointer active:scale-95"
                                      title="Accept GRN & Route to IQC"
                                    >
                                      <CheckCircle2 className="w-3.5 h-3.5" />
                                      <span>Send to IQC →</span>
                                    </button>

                                    {isStoreManager && (
                                      <>
                                        <button
                                          onClick={() => {
                                            setRejectionModalGrn(g);
                                            setRejectionReason('');
                                          }}
                                          className="inline-flex items-center gap-1 px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold transition-all shadow-xs cursor-pointer active:scale-95"
                                          title="Reject GRN"
                                        >
                                          <X className="w-3.5 h-3.5" />
                                          <span>Reject</span>
                                        </button>

                                        <button
                                          onClick={() => {
                                            setDeletionModalGrn(g);
                                            setDeletionReason('');
                                          }}
                                          className="p-1.5 rounded-lg bg-gray-100 hover:bg-rose-100 text-gray-500 hover:text-rose-700 transition-colors cursor-pointer"
                                          title="Delete GRN (Store Manager Only)"
                                        >
                                          <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                      </>
                                    )}
                                  </>
                                ) : (
                                  <>
                                    {(g.inwardType === 'JOB_WORK' || g.isJobWork) && (
                                      <button
                                        type="button"
                                        onClick={() => setSelectedJwGrnDetails(g)}
                                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 rounded-lg text-xs font-bold transition-all shadow-2xs cursor-pointer active:scale-95"
                                        title="View Job Work Consignment Details"
                                      >
                                        <Eye className="w-3.5 h-3.5" />
                                        <span>JW Details</span>
                                      </button>
                                    )}
                                    {!isQCApproved && !isQCRejected && (
                                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-blue-50 text-blue-800 border border-blue-200">
                                        <Clock className="w-3 h-3 text-blue-600 animate-spin" />
                                        <span>In IQC Queue</span>
                                      </span>
                                    )}

                                    {isQCApproved && (!g.rackLocation || g.rackLocation.includes('STAGING')) && (
                                      <button
                                        onClick={() => {
                                          setAssignRackGrn(g);
                                          setAssignRackValue(racks[0]?.code || 'RCK-A-01');
                                        }}
                                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-bold transition-all shadow-xs cursor-pointer"
                                        title="Assign permanent warehouse rack"
                                      >
                                        <Boxes className="w-3.5 h-3.5" />
                                        <span>Putaway</span>
                                      </button>
                                    )}

                                    {/* Delete GRN - Only Store Manager / Admin has access; Staff cannot delete */}
                                    {isStoreManager && (
                                      <button
                                        onClick={() => {
                                          setDeletionModalGrn(g);
                                          setDeletionReason('');
                                        }}
                                        className="p-1.5 rounded-lg bg-gray-50 hover:bg-rose-100 text-gray-400 hover:text-rose-700 transition-colors cursor-pointer"
                                        title="Delete GRN (Store Manager Only)"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    )}
                                  </>
                                )}

                                {/* View Full GRN Details */}
                                <button
                                  onClick={() => setSelectedGrnDetails(g)}
                                  title="View Full GRN Details"
                                  className="p-1.5 rounded-lg bg-gray-50 hover:bg-gray-200 text-gray-700 transition-colors cursor-pointer"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination Controls */}
            {filteredGRNs.length > 0 && (
              <div className="flex items-center justify-between pt-3 border-t border-gray-100 text-xs text-gray-500">
                <span>
                  Showing {Math.min((grnPage - 1) * grnPageSize + 1, filteredGRNs.length)} to {Math.min(grnPage * grnPageSize, filteredGRNs.length)} of {filteredGRNs.length} GRNs
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setGrnPage(p => Math.max(1, p - 1))}
                    disabled={grnPage === 1}
                    className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed text-gray-700 transition-all cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="font-semibold px-2">Page {grnPage} of {totalGrnPages}</span>
                  <button
                    onClick={() => setGrnPage(p => Math.min(totalGrnPages, p + 1))}
                    disabled={grnPage === totalGrnPages}
                    className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed text-gray-700 transition-all cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

          </div>
        )}

        {/* TAB 5: RACK & SHELF PUTAWAY */}
        {activeTab === 'racks' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-3">
              {/* Row 1: Back Navigation */}
              <div>
                <button
                  type="button"
                  onClick={navigateToOverview}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold transition-all shadow-2xs active:scale-95 cursor-pointer shrink-0"
                  title="Back to Stores Overview"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-gray-600" />
                  <span>Back to Overview</span>
                </button>
              </div>

              {/* Row 2: Title and Subtitle */}
              <div>
                <h3 className="text-base font-bold text-[#1F1F1F]">Configured Warehouse Racks & Bins</h3>
                <p className="text-xs text-[#888888] mt-0.5">Every physical location has its own QR / Barcode for scan-validated putaway.</p>
              </div>

              {racks.length === 0 ? (
                <EmptyState
                  icon={MapPin}
                  title="No Warehouse Racks Configured"
                  description="Register your first rack, shelf, and bin location."
                />
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {racks.map((r) => {
                    const isRedBin = (r.code || '').includes('RED') || (r.zone || '').includes('Red Bin');
                    
                    // 1. Direct matching GRNs assigned to this rack
                    const rackGrns = grns.filter(g => 
                      ((g.rackLocation === r.code || g.assignedRack === r.code)) &&
                      (isRedBin 
                        ? ((g.status || '').toUpperCase() === 'REJECTED' || (g.status || '').toUpperCase() === 'RJST' || (g.qcStatus || '').toUpperCase() === 'RJST')
                        : ((g.status || '').toUpperCase() === 'APPROVED' || (g.status || '').toUpperCase() === 'OKST' || (g.status || '').toUpperCase() === 'INSPECTED' || (g.qcStatus || '').toUpperCase() === 'OKST')
                      )
                    );

                    // 2. Matching OKST components or pieces stored in this rack
                    const rackComponents = componentIdentities.filter(c => 
                      (c.custodyLocation === r.code || c.currentRack === r.code || c.assignedRack === r.code) &&
                      (isRedBin ? (c.qualityStatus === 'RJST') : (c.qualityStatus === 'OKST' || c.qualityStatus === 'APPROVED'))
                    );
                    
                    // 3. Matching OKST releases
                    const rackReleases = okstReleases.filter(o => 
                      (o.release_location === r.code || o.releaseLocation === r.code)
                    );
                    
                    // 4. Matching RJST records for red bins
                    const rackRjsts = rjstRecords.filter(rj => 
                      (rj.quarantine_rack === r.code || rj.quarantineRack === r.code)
                    );

                    // Aggregate stored items summary - combine all sources seamlessly
                    const itemsMap = new Map();

                    // From GRNs
                    rackGrns.forEach(g => {
                      const code = g.itemCode || g.item_code;
                      const qty = Number(g.receivedQuantity) || 1;
                      if (!itemsMap.has(code)) {
                        itemsMap.set(code, {
                          code,
                          name: g.itemName || g.item_name || code,
                          qty,
                          uom: g.uom || 'NOS'
                        });
                      } else {
                        itemsMap.get(code).qty += qty;
                      }
                    });

                    // From OKST releases / RJST records if not already captured
                    if (isRedBin) {
                      rackRjsts.forEach(rj => {
                        const code = rj.item_code || rj.itemCode;
                        if (!itemsMap.has(code)) {
                          itemsMap.set(code, {
                            code,
                            name: rj.item_name || rj.itemName || code,
                            qty: Number(rj.rejected_qty || rj.rejectedQuantity) || 1,
                            uom: rj.uom || 'NOS'
                          });
                        }
                      });
                    } else {
                      rackReleases.forEach(rel => {
                        const code = rel.item_code || rel.itemCode;
                        if (!itemsMap.has(code)) {
                          itemsMap.set(code, {
                            code,
                            name: rel.item_name || rel.itemName || code,
                            qty: Number(rel.released_qty || rel.releasedQuantity) || 1,
                            uom: rel.uom || 'NOS'
                          });
                        }
                      });
                    }

                    // From piece components: aggregate per itemCode
                    rackComponents.forEach(comp => {
                      const code = comp.itemCode;
                      if (!itemsMap.has(code)) {
                        itemsMap.set(code, {
                          code,
                          name: comp.itemName || code,
                          qty: 1,
                          uom: 'NOS'
                        });
                      } else {
                        const existing = itemsMap.get(code);
                        existing.qty = (Number(existing.qty) || 0) + 1;
                      }
                    });

                    // From item master SKUs assigned to this rack
                    if (!isRedBin) {
                      const rackItems = items.filter(i => (i.assignedRack === r.code || i.rackLocation === r.code));
                      rackItems.forEach(i => {
                        const code = i.code || i.item_code;
                        if (!itemsMap.has(code)) {
                          itemsMap.set(code, {
                            code,
                            name: i.name || i.item_name || code,
                            qty: Number(i.currentStock ?? i.okstQty ?? 0),
                            uom: i.uom || 'NOS'
                          });
                        }
                      });
                    } else {
                      const redBinItems = stockInventorySections.filter(i => (i.redBinRack === r.code) && i.rjstQty > 0);
                      redBinItems.forEach(i => {
                        const code = i.code || i.item_code;
                        if (!itemsMap.has(code)) {
                          itemsMap.set(code, {
                            code,
                            name: i.name || i.item_name || code,
                            qty: Number(i.rjstQty) || 1,
                            uom: i.uom || 'NOS'
                          });
                        }
                      });
                    }

                    const storedItems = Array.from(itemsMap.values());
                    const totalStoredQty = storedItems.reduce((sum, item) => sum + item.qty, 0);

                    return (
                      <div key={r.id || r.code} className={`p-4 rounded-2xl border transition-all ${
                        isRedBin ? 'border-rose-300 bg-rose-50/40 shadow-xs' : 'border-gray-200 bg-gray-50/50'
                      }`}>
                        <div className="flex items-center justify-between">
                          <span className={`font-mono font-bold text-sm ${isRedBin ? 'text-rose-900' : 'text-[#272727]'}`}>
                            {r.code}
                          </span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                            isRedBin ? 'bg-rose-100 text-rose-800 border border-rose-200' : 'bg-gray-200 text-gray-700'
                          }`}>
                            {isRedBin ? '🔴 Red Bin (RJST)' : r.zone}
                          </span>
                        </div>
                        <div className="text-xs text-gray-500 mt-2">
                          <span className="font-semibold text-gray-700">Location:</span> Shelf {r.shelf} • Bin {r.bin}
                        </div>
                        <div className="text-[11px] text-gray-400 mt-0.5 font-mono">Barcode: {r.barcode || `LOC-${r.code}`}</div>
                        
                        {/* Stored Inventory Status & Material Details */}
                        <div className="mt-3 pt-2.5 border-t border-gray-200/80">
                          <div className="flex items-center justify-between text-xs mb-1.5">
                            <span className="text-[10px] uppercase font-bold text-gray-400">Inventory Status:</span>
                            {totalStoredQty > 0 ? (
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                isRedBin 
                                  ? 'bg-rose-100 text-rose-800 border border-rose-200' 
                                  : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                              }`}>
                                {isRedBin ? 'Quarantine Blocked' : 'Occupied'} ({totalStoredQty} Units)
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-gray-100 text-gray-500 border border-gray-200">
                                Available Bin
                              </span>
                            )}
                          </div>

                          {storedItems.length > 0 ? (
                            <div className="space-y-1 mt-1.5">
                              {storedItems.slice(0, 3).map((item, idx) => (
                                <div key={idx} className="flex items-center justify-between text-[11px] bg-white/70 px-2.5 py-1 rounded-lg border border-gray-200/50">
                                  <div className="truncate pr-2">
                                    <span className="font-mono font-bold text-gray-900">{item.code}</span>
                                    <span className="text-gray-500 text-[10px] ml-1.5 truncate hidden sm:inline">({item.name})</span>
                                  </div>
                                  <span className={`font-mono font-bold whitespace-nowrap ${isRedBin ? 'text-rose-700' : 'text-emerald-700'}`}>
                                    {item.qty} {item.uom}
                                  </span>
                                </div>
                              ))}
                              {storedItems.length > 3 && (
                                <div className="text-[10px] text-gray-400 text-right italic font-medium">
                                  +{storedItems.length - 3} more items
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="text-[10px] text-gray-400 italic mt-1">
                              No active inventory assigned. Ready for next OKST putaway.
                            </div>
                          )}
                        </div>

                        {isRedBin && (
                          <div className="text-[10px] text-rose-700 font-semibold mt-2 bg-rose-50 px-2 py-1 rounded border border-rose-100">
                            Segregated Quarantine for Rejected Non-conforming Stock
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Add Rack Form */}
            <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera">
              <h3 className="text-sm font-bold text-[#1F1F1F] mb-1">Add Location Rack</h3>
              <p className="text-xs text-[#888888] mb-4">Create physical warehouse coordinates.</p>

              <form onSubmit={handleCreateRackSubmit} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Rack Code *</label>
                  <input
                    type="text"
                    required
                    value={rackForm.code}
                    onChange={(e) => setRackForm({ ...rackForm, code: e.target.value.toUpperCase() })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs font-mono font-bold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Zone Area</label>
                  <input
                    type="text"
                    value={rackForm.zone}
                    onChange={(e) => setRackForm({ ...rackForm, zone: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Shelf</label>
                    <input
                      type="text"
                      value={rackForm.shelf}
                      onChange={(e) => setRackForm({ ...rackForm, shelf: e.target.value })}
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Bin</label>
                    <input
                      type="text"
                      value={rackForm.bin}
                      onChange={(e) => setRackForm({ ...rackForm, bin: e.target.value })}
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs focus:outline-none"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 bg-[#272727] text-white rounded-xl text-xs font-bold hover:bg-black transition-colors"
                >
                  Register Rack Location
                </button>
              </form>
            </div>
          </div>
        )}

        {/* TAB 6: IMMUTABLE STOCK MOVEMENT LEDGER */}
        {activeTab === 'ledger' && (
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-4">
            {/* Row 1: Back Navigation */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={navigateToOverview}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold transition-all shadow-2xs active:scale-95 cursor-pointer shrink-0"
                title="Back to Stores Overview"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-gray-600" />
                <span>Back to Overview</span>
              </button>
              {ledgerFilter !== 'ALL' && (
                <button
                  type="button"
                  onClick={() => { setLedgerFilter('ALL'); setLedgerPage(1); }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-purple-50 hover:bg-purple-100 text-purple-900 border border-purple-200 text-xs font-bold transition-all shadow-2xs active:scale-95 cursor-pointer shrink-0"
                  title="Back to All Movements"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-purple-700" />
                  <span>Back to All</span>
                </button>
              )}
            </div>

            {/* Row 2: Header with Title, Dynamic Badges, Column Filter & Search */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-gray-100">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-base font-bold text-[#1F1F1F]">Immutable Stock Movement Ledger</h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                    {stockLedger.length} Movements
                  </span>
                  {/* Dynamic Active View Badge Driven by Sidebar Dropdown */}
                  {ledgerFilter === 'SURPLUS' && (
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold border border-emerald-300 flex items-center gap-1">
                      <ArrowUpRight className="w-3 h-3 text-emerald-700 font-bold" />
                      View: Surplus Inward Movements (+) ({filteredStockLedger.length})
                    </span>
                  )}
                  {ledgerFilter === 'SHORTAGE' && (
                    <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[11px] font-bold border border-rose-300 flex items-center gap-1">
                      <ArrowDownRight className="w-3 h-3 text-rose-700 font-bold" />
                      View: Shortage & Outward Deductions (-) ({filteredStockLedger.length})
                    </span>
                  )}
                  {ledgerFilter === 'QC_RELEASE_OKST' && (
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold border border-emerald-300 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-emerald-700 font-bold" />
                      View: QC Releases (OKST) ({filteredStockLedger.length})
                    </span>
                  )}
                  {ledgerFilter === 'DEFECT_QUARANTINE_RJST' && (
                    <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[11px] font-bold border border-rose-300 flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3 text-rose-700 font-bold" />
                      View: Quarantine Red Bin (RJST) ({filteredStockLedger.length})
                    </span>
                  )}
                  {ledgerFilter === 'INWARD_RECEIPT' && (
                    <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[11px] font-bold border border-blue-300 flex items-center gap-1">
                      <Truck className="w-3 h-3 text-blue-700 font-bold" />
                      View: Dock Inward Receipts ({filteredStockLedger.length})
                    </span>
                  )}
                  {ledgerFilter === 'ISSUE_TO_MO' && (
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold border border-amber-300 flex items-center gap-1">
                      <Factory className="w-3 h-3 text-amber-700 font-bold" />
                      View: Shop Floor Issues ({filteredStockLedger.length})
                    </span>
                  )}
                  {ledgerFilter === 'STOCK_ADJUSTMENT' && (
                    <span className="px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-[11px] font-bold border border-indigo-300 flex items-center gap-1">
                      <Layers className="w-3 h-3 text-indigo-700 font-bold" />
                      View: Cycle Adjustments ({filteredStockLedger.length})
                    </span>
                  )}
                  {(ledgerFilter === 'ALL' || !ledgerFilter) && (
                    <span className="px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-700 text-[11px] font-bold border border-gray-200">
                      View: All Movements ({filteredStockLedger.length})
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#888888] mt-0.5">
                  Double-entry perpetual movements across Dock, Quarantine, Stores Racks & Shop Floor WIP.
                </p>
              </div>

              {/* Search Bar & Column Filter */}
              <div className="flex items-center gap-2 flex-wrap">
                <ColumnVisibilityDropdown
                  columns={LEDGER_TABLE_COLUMNS}
                  visibleKeys={ledgerVisibleColumns}
                  onToggleKey={toggleLedgerColumn}
                  onShowAll={() => setLedgerVisibleColumns(LEDGER_TABLE_COLUMNS.map(c => c.key))}
                  onReset={() => setLedgerVisibleColumns(LEDGER_TABLE_COLUMNS.map(c => c.key))}
                  label="Filter Columns"
                />
                <div className="relative min-w-[260px]">
                  <Search className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search ledger, doc, item or location..."
                    value={ledgerSearch}
                    onChange={(e) => {
                      setLedgerSearch(e.target.value);
                      setLedgerPage(1);
                    }}
                    className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-full text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#272727] focus:bg-white transition-all"
                  />
                  {ledgerSearch && (
                    <button
                      onClick={() => {
                        setLedgerSearch('');
                        setLedgerPage(1);
                      }}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Table */}
            {filteredStockLedger.length === 0 ? (
              <EmptyState
                icon={History}
                title="No Ledger Records Found"
                description="Zero stock movements match your search query or filter criteria."
              />
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-gray-100">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-gray-50/70 border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                      {ledgerVisibleColumns.includes('ledgerId') && <th className="py-3 px-4">Ledger ID & Timestamp</th>}
                      {ledgerVisibleColumns.includes('item') && <th className="py-3 px-4">Item Details</th>}
                      {ledgerVisibleColumns.includes('type') && <th className="py-3 px-4">Transaction Type</th>}
                      {ledgerVisibleColumns.includes('doc') && <th className="py-3 px-4">Reference Document</th>}
                      {ledgerVisibleColumns.includes('movement') && <th className="py-3 px-4">Custody Movement</th>}
                      {ledgerVisibleColumns.includes('qty') && <th className="py-3 px-4 text-center">Qty (In / Out)</th>}
                      {ledgerVisibleColumns.includes('balance') && <th className="py-3 px-4 text-center">Running Balance</th>}
                      {ledgerVisibleColumns.includes('recordedBy') && <th className="py-3 px-4 text-right">Recorded By</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 bg-white">
                    {paginatedStockLedger.map((sl) => {
                      const isQtyIn = Number(sl.qty_in || 0) > 0;
                      const isQtyOut = Number(sl.qty_out || 0) > 0;
                      const isOkst = sl.transaction_type?.includes('OKST') || sl.transaction_type?.includes('RECEIPT');
                      const isRjst = sl.transaction_type?.includes('RJST') || sl.transaction_type?.includes('QUARANTINE');
                      const isSa = sl.transaction_type?.includes('ADJUSTMENT');

                      return (
                        <tr key={sl.id || sl.ledger_id} className="hover:bg-gray-50/80 transition-colors">
                          {ledgerVisibleColumns.includes('ledgerId') && (
                            <td className="py-3 px-4">
                              <span className="font-mono font-bold text-[#272727] px-2 py-0.5 rounded bg-gray-100 border border-gray-200 text-[11px]">
                                {sl.ledger_id || sl.id}
                              </span>
                              <div className="text-[10px] text-gray-400 mt-1 flex items-center gap-1">
                                <Clock className="w-2.5 h-2.5" />
                                {sl.date?.replace('T', ' ').slice(0, 16) || '2026-03-15'}
                              </div>
                            </td>
                          )}
                          {ledgerVisibleColumns.includes('item') && (
                            <td className="py-3 px-4">
                              <div className="font-mono font-semibold text-gray-900">{sl.item_code}</div>
                              <div className="text-[11px] text-gray-500">{sl.item_name}</div>
                            </td>
                          )}
                          {ledgerVisibleColumns.includes('type') && (
                            <td className="py-3 px-4">
                              <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider inline-flex items-center gap-1 ${
                                isOkst
                                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                  : isRjst
                                  ? 'bg-rose-50 text-rose-800 border border-rose-200'
                                  : isSa
                                  ? 'bg-blue-50 text-blue-800 border border-blue-200'
                                  : 'bg-gray-100 text-gray-800'
                              }`}>
                                {sl.transaction_type}
                              </span>
                            </td>
                          )}
                          {ledgerVisibleColumns.includes('doc') && (
                            <td className="py-3 px-4 font-mono text-gray-700 font-semibold text-[11px]">
                              {sl.reference_doc}
                            </td>
                          )}
                          {ledgerVisibleColumns.includes('movement') && (
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-1.5 font-mono text-xs">
                                <span className="px-1.5 py-0.5 bg-gray-100 rounded text-gray-700 text-[10px]">
                                  {sl.from_location || 'DOCK'}
                                </span>
                                <ArrowRight className="w-3 h-3 text-gray-400" />
                                <span className="px-1.5 py-0.5 bg-blue-50 text-blue-700 rounded font-semibold text-[10px]">
                                  {sl.to_location || 'STORES'}
                                </span>
                              </div>
                            </td>
                          )}
                          {ledgerVisibleColumns.includes('qty') && (
                            <td className="py-3 px-4 text-center font-mono font-bold">
                              {isQtyIn && (
                                <span className="text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full text-[11px]">
                                  +{sl.qty_in} NOS
                                </span>
                              )}
                              {isQtyOut && (
                                <span className="text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full text-[11px]">
                                  -{sl.qty_out} NOS
                                </span>
                              )}
                              {!isQtyIn && !isQtyOut && (
                                <span className="text-gray-400">0 NOS</span>
                              )}
                            </td>
                          )}
                          {ledgerVisibleColumns.includes('balance') && (
                            <td className="py-3 px-4 text-center font-mono font-bold text-gray-900">
                              {sl.balance_qty !== undefined ? `${sl.balance_qty} NOS` : '—'}
                            </td>
                          )}
                          {ledgerVisibleColumns.includes('recordedBy') && (
                            <td className="py-3 px-4 text-right">
                              <span className="text-[11px] font-semibold text-gray-700">
                                {sl.recorded_by || 'Stores Lead'}
                              </span>
                            </td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination Controls */}
            {filteredStockLedger.length > 0 && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-gray-100 text-xs text-gray-500">
                <div>
                  Showing <span className="font-bold text-gray-900">{Math.min((ledgerPage - 1) * ledgerPageSize + 1, filteredStockLedger.length)}</span> to{' '}
                  <span className="font-bold text-gray-900">{Math.min(ledgerPage * ledgerPageSize, filteredStockLedger.length)}</span> of{' '}
                  <span className="font-bold text-gray-900">{filteredStockLedger.length}</span> movements (10 per page)
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setLedgerPage(p => Math.max(1, p - 1))}
                    disabled={ledgerPage === 1}
                    className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-100 disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="px-3 py-1 font-bold text-gray-800 text-xs">
                    {ledgerPage} / {totalLedgerPages}
                  </span>
                  <button
                    onClick={() => setLedgerPage(p => Math.min(totalLedgerPages, p + 1))}
                    disabled={ledgerPage === totalLedgerPages}
                    className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-100 disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* 9-Bucket Batch Conservation & Double-Entry Reconciliation (Prompt 25) */}
            {batchBuckets.length > 0 && (
              <div className="pt-4 border-t border-gray-100 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black uppercase tracking-wider text-gray-800">
                    9-Bucket Batch Conservation &amp; Double-Entry Reconciliation
                  </h4>
                  <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-800 text-[10px] font-bold">
                    {ITEM_FLOW_BUCKETS.length} Buckets · Zero-Variance Enforced
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left border-collapse">
                    <thead>
                      <tr className="border-b border-gray-200 text-gray-500 uppercase text-[10px]">
                        <th className="py-2 px-2">Batch / Item</th>
                        <th className="py-2 px-2 text-right">Received</th>
                        <th className="py-2 px-2 text-right">IQC Hold</th>
                        <th className="py-2 px-2 text-right">OKST</th>
                        <th className="py-2 px-2 text-right">RJST</th>
                        <th className="py-2 px-2 text-right">Rework</th>
                        <th className="py-2 px-2 text-right">WIP</th>
                        <th className="py-2 px-2 text-right">Subcon</th>
                        <th className="py-2 px-2 text-right">Scrap</th>
                        <th className="py-2 px-2 text-right">FG / Held</th>
                        <th className="py-2 px-2">Reconciled</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {batchBuckets.map((b) => {
                        const rec = reconcileBatchFlow(b);
                        return (
                          <tr key={`${b.itemCode}-${b.batchNumber}`} className="hover:bg-gray-50/70">
                            <td className="py-2 px-2 font-mono font-bold text-gray-900">
                              {b.batchNumber}
                              <span className="block text-[10px] text-gray-500 font-normal">{b.itemCode}</span>
                            </td>
                            <td className="py-2 px-2 text-right font-mono font-bold">{b.receivedQty}</td>
                            <td className="py-2 px-2 text-right font-mono">{b.buckets.IQC_HOLD}</td>
                            <td className="py-2 px-2 text-right font-mono font-bold text-emerald-700">{b.buckets.OKST}</td>
                            <td className="py-2 px-2 text-right font-mono text-rose-700">{b.buckets.RJST}</td>
                            <td className="py-2 px-2 text-right font-mono text-amber-700">{b.buckets.REWORK_HOLD}</td>
                            <td className="py-2 px-2 text-right font-mono text-indigo-700">{b.buckets.WIP}</td>
                            <td className="py-2 px-2 text-right font-mono text-teal-700">{b.buckets.AT_SUBCONTRACTOR}</td>
                            <td className="py-2 px-2 text-right font-mono text-gray-600">{b.buckets.SCRAP}</td>
                            <td className="py-2 px-2 text-right font-mono">{b.buckets.FG_STOCK} / {b.buckets.HELD_SERIAL}</td>
                            <td className="py-2 px-2">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${rec.reconciled ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                                {rec.reconciled ? '100% Match' : `Var: ${rec.variance}`}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 7: STOCK ADJUSTMENTS & RECONCILIATIONS */}
        {activeTab === 'adjustments' && (
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-4">
            {/* Row 1: Back Navigation */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={navigateToOverview}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold transition-all shadow-2xs active:scale-95 cursor-pointer shrink-0"
                title="Back to Stores Overview"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-gray-600" />
                <span>Back to Overview</span>
              </button>
            </div>

            {/* Row 2: Header with Title, Count & New Adjustment CTA */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-100">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-[#1F1F1F]">Stock Reconciliation & Cycle Count Adjustments</h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[11px] font-bold">
                    {stockAdjustments.length} Audited Records
                  </span>
                </div>
                <p className="text-xs text-[#888888] mt-0.5">
                  Physical count audits, cycle reconciliation, damaged write-offs & approved rack balances.
                </p>
              </div>

              <div className="flex items-center gap-2.5 flex-wrap">
                <button
                  onClick={() => setIsCreateSaModalOpen(true)}
                  className="flex items-center gap-1.5 px-4 py-2 bg-[#272727] hover:bg-black text-white rounded-full text-xs font-bold transition-all shadow-sm active:scale-95 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Record Stock Adjustment</span>
                </button>
              </div>
            </div>

            {/* Search and Filters */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              {/* Active Filter Badge from Sidebar */}
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-semibold text-gray-400 flex items-center gap-1">
                  <Filter className="w-3.5 h-3.5" /> Active View:
                </span>
                {saFilter === 'SURPLUS' && (
                  <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold border border-emerald-300 flex items-center gap-1">
                    <ArrowUpRight className="w-3.5 h-3.5 text-emerald-700 font-bold" />
                    Surplus Found (+) · {filteredStockAdjustments.length} Records
                  </span>
                )}
                {saFilter === 'SHORTAGE' && (
                  <span className="px-2.5 py-1 rounded-full bg-rose-100 text-rose-800 text-xs font-bold border border-rose-300 flex items-center gap-1">
                    <ArrowDownRight className="w-3.5 h-3.5 text-rose-700 font-bold" />
                    Shortage / Scrapped (-) · {filteredStockAdjustments.length} Records
                  </span>
                )}
                {saFilter === 'APPROVED' && (
                  <span className="px-2.5 py-1 rounded-full bg-purple-100 text-purple-800 text-xs font-bold border border-purple-300 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-purple-700 font-bold" />
                    Approved Audits · {filteredStockAdjustments.length} Records
                  </span>
                )}
                {(saFilter === 'ALL' || !saFilter) && (
                  <span className="px-2.5 py-1 rounded-full bg-gray-100 text-gray-700 text-xs font-bold border border-gray-200">
                    All Adjustments · {filteredStockAdjustments.length} Records
                  </span>
                )}
              </div>

              {/* Search Bar & Column Filter */}
              <div className="flex items-center gap-2">
                <ColumnVisibilityDropdown
                  columns={SA_TABLE_COLUMNS}
                  visibleKeys={saVisibleColumns}
                  onToggleKey={toggleSaColumn}
                  onShowAll={() => setSaVisibleColumns(SA_TABLE_COLUMNS.map(c => c.key))}
                  onReset={() => setSaVisibleColumns(SA_TABLE_COLUMNS.map(c => c.key))}
                  label="Filter Columns"
                />
                <div className="relative min-w-[240px]">
                  <Search className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search adjustment no, item, rack..."
                    value={saSearch}
                    onChange={(e) => {
                      setSaSearch(e.target.value);
                      setSaPage(1);
                    }}
                    className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-full text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#272727] focus:bg-white transition-all"
                  />
                  {saSearch && (
                    <button
                      onClick={() => {
                        setSaSearch('');
                        setSaPage(1);
                      }}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Table */}
            {filteredStockAdjustments.length === 0 ? (
              <EmptyState
                icon={Scale}
                title="No Stock Adjustments Found"
                description="Zero cycle count adjustments match your filter or search criteria."
              />
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-gray-100">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-gray-50/70 border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                      {saVisibleColumns.includes('adjustmentNo') && <th className="py-3 px-4">Adjustment No & Date</th>}
                      {saVisibleColumns.includes('item') && <th className="py-3 px-4">Item Details</th>}
                      {saVisibleColumns.includes('rack') && <th className="py-3 px-4">Rack Location</th>}
                      {saVisibleColumns.includes('systemQty') && <th className="py-3 px-4 text-center">System Recorded</th>}
                      {saVisibleColumns.includes('physicalQty') && <th className="py-3 px-4 text-center">Physical Count</th>}
                      {saVisibleColumns.includes('variance') && <th className="py-3 px-4 text-center">Variance</th>}
                      {saVisibleColumns.includes('reason') && <th className="py-3 px-4">Audit Reason</th>}
                      {saVisibleColumns.includes('status') && <th className="py-3 px-4">Status & Sign-Off</th>}
                      {saVisibleColumns.includes('actions') && <th className="py-3 px-4 text-right">Actions</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 bg-white">
                    {paginatedStockAdjustments.map((sa) => {
                      const v = Number(sa.variance_qty !== undefined ? sa.variance_qty : (Number(sa.physical_qty || 0) - Number(sa.system_qty || 0)));
                      const isPositive = v > 0;
                      const isZero = v === 0;

                      return (
                        <tr key={sa.id || sa.adjustment_id} className="hover:bg-gray-50/80 transition-colors">
                          {saVisibleColumns.includes('adjustmentNo') && (
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <span className="font-mono font-bold text-[#272727] px-2 py-0.5 rounded bg-gray-100 border border-gray-200">
                                {sa.adjustment_no || sa.adjustmentNo || sa.adjustment_id}
                              </span>
                              <div className="text-[10px] text-gray-400 mt-1 flex items-center gap-1">
                                <Clock className="w-2.5 h-2.5" />
                                {sa.date}
                              </div>
                            </td>
                          )}
                          {saVisibleColumns.includes('item') && (
                            <td className="py-3.5 px-4">
                              <div className="font-mono font-semibold text-gray-900">{sa.item_code || sa.itemCode}</div>
                              <div className="text-[11px] text-gray-500">{sa.item_name || sa.itemName}</div>
                            </td>
                          )}
                          {saVisibleColumns.includes('rack') && (
                            <td className="py-3.5 px-4">
                              <span className="font-mono font-semibold text-blue-800 bg-blue-50 px-2.5 py-1 rounded-full text-[11px] border border-blue-100">
                                {sa.rack_location || sa.rackLocation}
                              </span>
                            </td>
                          )}
                          {saVisibleColumns.includes('systemQty') && (
                            <td className="py-3.5 px-4 text-center font-mono font-bold text-gray-600">
                              {sa.system_qty || sa.systemQuantity} NOS
                            </td>
                          )}
                          {saVisibleColumns.includes('physicalQty') && (
                            <td className="py-3.5 px-4 text-center font-mono font-bold text-gray-900">
                              {sa.physical_qty || sa.physicalQuantity} NOS
                            </td>
                          )}
                          {saVisibleColumns.includes('variance') && (
                            <td className="py-3.5 px-4 text-center">
                              <span className={`px-2.5 py-1 rounded-full font-mono font-bold text-xs inline-flex items-center gap-1 ${
                                isPositive
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : isZero
                                  ? 'bg-gray-100 text-gray-700'
                                  : 'bg-rose-100 text-rose-800'
                              }`}>
                                {isPositive ? <TrendingUp className="w-3 h-3" /> : (isZero ? null : <TrendingDown className="w-3 h-3" />)}
                                {isPositive ? `+${v}` : v} NOS
                              </span>
                            </td>
                          )}
                          {saVisibleColumns.includes('reason') && (
                            <td className="py-3.5 px-4 text-gray-600 max-w-xs truncate" title={sa.reason}>
                              {sa.reason || 'Cycle count reconciliation'}
                            </td>
                          )}
                          {saVisibleColumns.includes('status') && (
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold">
                                {sa.status || 'APPROVED'}
                              </span>
                              <div className="text-[10px] text-gray-400 mt-0.5">{sa.approved_by || 'Raghavan Pillai'}</div>
                            </td>
                          )}
                          {saVisibleColumns.includes('actions') && (
                            <td className="py-3.5 px-4 text-right">
                              <button
                                onClick={() => setSelectedSaDetails(sa)}
                                className="p-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 transition-colors cursor-pointer"
                                title="View Adjustment Audit Voucher"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination */}
            {filteredStockAdjustments.length > 0 && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-gray-100 text-xs text-gray-500">
                <div>
                  Showing <span className="font-bold text-gray-900">{Math.min((saPage - 1) * saPageSize + 1, filteredStockAdjustments.length)}</span> to{' '}
                  <span className="font-bold text-gray-900">{Math.min(saPage * saPageSize, filteredStockAdjustments.length)}</span> of{' '}
                  <span className="font-bold text-gray-900">{filteredStockAdjustments.length}</span> records (10 per page)
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setSaPage(p => Math.max(1, p - 1))}
                    disabled={saPage === 1}
                    className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-100 disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="px-3 py-1 font-bold text-gray-800 text-xs">
                    {saPage} / {totalSaPages}
                  </span>
                  <button
                    onClick={() => setSaPage(p => Math.min(totalSaPages, p + 1))}
                    disabled={saPage === totalSaPages}
                    className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-100 disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* 9-Bucket Batch Conservation & Double-Entry Reconciliation (Prompt 25) */}
            {batchBuckets.length > 0 && (
              <div className="pt-4 border-t border-gray-100 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black uppercase tracking-wider text-gray-800">
                    9-Bucket Batch Conservation &amp; Double-Entry Reconciliation
                  </h4>
                  <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-800 text-[10px] font-bold">
                    {ITEM_FLOW_BUCKETS.length} Buckets · Zero-Variance Enforced
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left border-collapse">
                    <thead>
                      <tr className="border-b border-gray-200 text-gray-500 uppercase text-[10px]">
                        <th className="py-2 px-2">Batch / Item</th>
                        <th className="py-2 px-2 text-right">Received</th>
                        <th className="py-2 px-2 text-right">IQC Hold</th>
                        <th className="py-2 px-2 text-right">OKST</th>
                        <th className="py-2 px-2 text-right">RJST</th>
                        <th className="py-2 px-2 text-right">Rework</th>
                        <th className="py-2 px-2 text-right">WIP</th>
                        <th className="py-2 px-2 text-right">Subcon</th>
                        <th className="py-2 px-2 text-right">Scrap</th>
                        <th className="py-2 px-2 text-right">FG / Held</th>
                        <th className="py-2 px-2">Reconciled</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {batchBuckets.map((b) => {
                        const rec = reconcileBatchFlow(b);
                        return (
                          <tr key={`${b.itemCode}-${b.batchNumber}`} className="hover:bg-gray-50/70">
                            <td className="py-2 px-2 font-mono font-bold text-gray-900">
                              {b.batchNumber}
                              <span className="block text-[10px] text-gray-500 font-normal">{b.itemCode}</span>
                            </td>
                            <td className="py-2 px-2 text-right font-mono font-bold">{b.receivedQty}</td>
                            <td className="py-2 px-2 text-right font-mono">{b.buckets.IQC_HOLD}</td>
                            <td className="py-2 px-2 text-right font-mono font-bold text-emerald-700">{b.buckets.OKST}</td>
                            <td className="py-2 px-2 text-right font-mono text-rose-700">{b.buckets.RJST}</td>
                            <td className="py-2 px-2 text-right font-mono text-amber-700">{b.buckets.REWORK_HOLD}</td>
                            <td className="py-2 px-2 text-right font-mono text-indigo-700">{b.buckets.WIP}</td>
                            <td className="py-2 px-2 text-right font-mono text-teal-700">{b.buckets.AT_SUBCONTRACTOR}</td>
                            <td className="py-2 px-2 text-right font-mono text-gray-600">{b.buckets.SCRAP}</td>
                            <td className="py-2 px-2 text-right font-mono">{b.buckets.FG_STOCK} / {b.buckets.HELD_SERIAL}</td>
                            <td className="py-2 px-2">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${rec.reconciled ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                                {rec.reconciled ? '100% Match' : `Var: ${rec.variance}`}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB: STORES & WAREHOUSE INLINE REPORTS WORKSPACE */}
        {activeTab === 'reports' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Header: Report Title, Description & Horizon */}
            <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-4">
              {/* Row 1: Back Navigation */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={navigateToOverview}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold transition-all shadow-2xs active:scale-95 cursor-pointer shrink-0"
                  title="Back to Stores Overview"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-gray-600" />
                  <span>Back to Overview</span>
                </button>
              </div>

              {/* Row 2: Title, Description & Horizon */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-2 border-b border-gray-100">
                <div className="flex items-start gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 border border-emerald-100 flex items-center justify-center shrink-0">
                    <FileSpreadsheet className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-lg font-extrabold text-[#1F1F1F]">
                        {activeReportConfig.title}
                      </h2>
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-[11px] font-bold border border-emerald-200">
                        {filteredReportRows.length} Rows Generated
                      </span>
                    </div>
                    <p className="text-xs text-[#888888] mt-1 max-w-2xl">
                      {activeReportConfig.description}
                    </p>
                  </div>
                </div>

                {/* Horizon Date Range Picker */}
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                    Horizon:
                  </span>
                  <DateRangePicker
                    value={reportDateRange}
                    onChange={(newRange) => {
                      setReportDateRange(newRange);
                      setReportPage(1);
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Filter Table Container */}
            <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-4">
              {/* Table Sub-bar: Search in table + Column Visibility + Export to Excel */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-gray-100">
                <div className="relative flex-1 max-w-sm">
                  <Search className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    value={reportSearchQuery}
                    onChange={(e) => {
                      setReportSearchQuery(e.target.value);
                      setReportPage(1);
                    }}
                    placeholder="Search in report table..."
                    className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-full text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#272727] focus:bg-white transition-all font-medium"
                  />
                  {reportSearchQuery && (
                    <button
                      onClick={() => {
                        setReportSearchQuery('');
                        setReportPage(1);
                      }}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2.5 flex-wrap">
                  <div className="text-xs text-gray-500 font-medium">
                    Showing <span className="font-bold text-gray-900">{filteredReportRows.length}</span> matching records
                  </div>

                  <ColumnVisibilityDropdown
                    columns={reportDataset.columns || []}
                    visibleKeys={reportVisibleKeys}
                    onToggleKey={toggleReportColumn}
                    onShowAll={() => setReportVisibleKeys((reportDataset.columns || []).map(c => c.key))}
                    onReset={() => setReportVisibleKeys((reportDataset.columns || []).map(c => c.key))}
                    label="Filter Columns"
                  />

                  <button
                    type="button"
                    onClick={handleExportReport}
                    disabled={filteredReportRows.length === 0}
                    className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all shadow-xs ${
                      filteredReportRows.length > 0
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer active:scale-95'
                        : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Excel (.xlsx)</span>
                  </button>
                </div>
              </div>

              {/* Table Data or Empty State */}
              {filteredReportRows.length === 0 ? (
                <EmptyState
                  icon={FileSpreadsheet}
                  title="No Report Records Found"
                  description={reportSearchQuery ? `No records matched "${reportSearchQuery}".` : "No entries logged for the selected date horizon or filter."}
                  actionLabel={reportSearchQuery ? "Clear Search" : "Reset Date Horizon"}
                  onAction={reportSearchQuery ? () => setReportSearchQuery('') : () => setReportDateRange('All Dates (Full History)')}
                />
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-gray-100">
                  <table className="w-full text-left text-xs border-collapse min-w-[850px]">
                    <thead>
                      <tr className="bg-gray-50/75 border-b border-gray-200/80 text-gray-500 font-semibold tracking-wider uppercase text-[10px]">
                        {(reportDataset.columns || [])
                          .filter(col => reportVisibleKeys.includes(col.key))
                          .map(col => (
                            <th key={col.key} className="py-3 px-4 whitespace-nowrap">
                              {col.label}
                            </th>
                          ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-gray-700 bg-white">
                      {paginatedReportRows.map((row, rIdx) => (
                        <tr key={row.id || rIdx} className="hover:bg-emerald-50/30 transition-colors">
                          {(reportDataset.columns || [])
                            .filter(col => reportVisibleKeys.includes(col.key))
                            .map(col => {
                              const val = row[col.key];
                              const isStatus = col.key.toLowerCase().includes('status');
                              const isMoney = col.key.toLowerCase().includes('cost') || col.key.toLowerCase().includes('value') || col.key.toLowerCase().includes('rate');
                              const isNumber = col.key.toLowerCase().includes('qty') || col.key.toLowerCase().includes('quantity') || col.key.toLowerCase().includes('count');

                              return (
                                <td key={col.key} className="py-3.5 px-4 whitespace-nowrap">
                                  {isStatus ? (
                                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                      String(val).toLowerCase().includes('approved') || String(val).toLowerCase().includes('okst') || String(val).toLowerCase().includes('conforming') || String(val).toLowerCase().includes('occupied')
                                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                        : String(val).toLowerCase().includes('rejected') || String(val).toLowerCase().includes('rjst') || String(val).toLowerCase().includes('quarantine')
                                        ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                        : 'bg-amber-50 text-amber-800 border border-amber-200'
                                    }`}>
                                      {val || '—'}
                                    </span>
                                  ) : isMoney ? (
                                    <span className="font-mono font-bold text-gray-900">
                                      {typeof val === 'number' ? `₹ ${val.toLocaleString('en-IN')}` : (val || '—')}
                                    </span>
                                  ) : isNumber ? (
                                    <span className="font-mono font-bold text-gray-900">
                                      {val !== undefined && val !== null ? val : '—'}
                                    </span>
                                  ) : (
                                    <span className="text-gray-800">
                                      {val !== undefined && val !== null ? String(val) : '—'}
                                    </span>
                                  )}
                                </td>
                              );
                            })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Pagination Controls */}
              {filteredReportRows.length > 0 && (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-gray-100 text-xs text-gray-500">
                  <div>
                    Showing <span className="font-bold text-gray-900">{Math.min((reportPage - 1) * reportPageSize + 1, filteredReportRows.length)}</span> to{' '}
                    <span className="font-bold text-gray-900">{Math.min(reportPage * reportPageSize, filteredReportRows.length)}</span> of{' '}
                    <span className="font-bold text-gray-900">{filteredReportRows.length}</span> report entries (10 per page)
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setReportPage(p => Math.max(1, p - 1))}
                      disabled={reportPage === 1}
                      className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="px-3 py-1 font-mono font-bold text-gray-800 bg-gray-50 rounded-lg border border-gray-200 text-xs">
                      {reportPage} / {totalReportPages}
                    </span>
                    <button
                      onClick={() => setReportPage(p => Math.min(totalReportPages, p + 1))}
                      disabled={reportPage === totalReportPages}
                      className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB: ISSUE SLIP (FG MR TABLE -> POPUP COMPONENT BOM & FLOWCHART ROUTING) */}
        {activeTab === 'issue' && (() => {
          const getOkstForItem = (code) => {
            const u = String(code || '').toUpperCase();
            const it = items.find((i) => String(i.code || i.item_code || '').toUpperCase() === u);
            if (it && (it.currentStock !== undefined || it.okstQty !== undefined)) {
              return Math.max(0, Number(it.currentStock ?? it.okstQty ?? 0));
            }
            return componentIdentities.filter((c) => String(c.itemCode || '').toUpperCase() === u && c.qualityStatus === 'OKST' && c.custodyLocation !== 'PRODUCTION' && c.custodyLocation !== 'JOB_WORKER' && c.lifecycleStatus !== 'WIP').length;
          };

          const getFlowDestination = (compCode, compItem = {}, line = {}) => {
            const codeU = String(compCode || '').toUpperCase();
            const pt = String(compItem.procurementType || compItem.makeOrBuy || line.procurementType || '').toUpperCase();
            const sp = String(compItem.specialProcurement || '').toUpperCase();
            const opSeq = Number(line.operationSequence || line.stageNo || 0);
            if (codeU.includes('PAINT') || codeU.includes('POWDER') || codeU.includes('PRIMER') || opSeq === 7) {
              return { label: 'Direct → Stage 7 · Painting', shortLabel: 'Painting', stageNo: 7, group: 'S6', cls: 'bg-amber-50 text-amber-800 border-amber-200', btnCls: 'bg-amber-600 hover:bg-amber-700 text-white' };
            }
            if (pt.includes('SUBCONTRACT') || sp.includes('SUBCONTRACT') || compItem.jobWorkRequired || codeU.includes('COAT') || opSeq === 4) {
              return { label: 'Job Work → Stage 4 (DC Out)', shortLabel: 'Job Work', stageNo: 4, group: 'JW', cls: 'bg-teal-50 text-teal-800 border-teal-200', btnCls: 'bg-teal-600 hover:bg-teal-700 text-white' };
            }
            if (codeU.includes('WND') || codeU.includes('STAT') || codeU.includes('COIL') || codeU.includes('WIRE') || codeU.includes('VARN') || codeU.includes('TAPE') || opSeq === 3) {
              return { label: 'Direct → Stage 3 · Winding', shortLabel: 'Winding', stageNo: 3, group: 'S3', cls: 'bg-indigo-50 text-indigo-800 border-indigo-200', btnCls: 'bg-indigo-600 hover:bg-indigo-700 text-white' };
            }
            if (codeU.includes('CAST') || codeU.includes('CAS') || codeU.includes('MACH') || opSeq === 1 || opSeq === 2) {
              return { label: 'Stage 1–2 · Machining & Leak Test', shortLabel: 'Machining', stageNo: 1, group: 'S1', cls: 'bg-purple-50 text-purple-800 border-purple-200', btnCls: 'bg-purple-600 hover:bg-purple-700 text-white' };
            }
            if (codeU.includes('SEAL') || codeU.includes('BRG') || codeU.includes('SHA') || codeU.includes('IMP') || codeU.includes('BLT') || codeU.includes('FAST') || codeU.includes('WSH') || codeU.includes('TERM') || codeU.includes('GASK') || codeU.includes('ORING') || opSeq === 5) {
              return { label: 'Direct → Stage 5 · Assembly', shortLabel: 'Assembly', stageNo: 5, group: 'S5', cls: 'bg-blue-50 text-blue-800 border-blue-200', btnCls: 'bg-blue-600 hover:bg-blue-700 text-white' };
            }
            if (codeU.includes('PKG') || codeU.includes('BOX') || codeU.includes('CRATE') || codeU.includes('NAME') || codeU.includes('TEST') || opSeq >= 6) {
              return { label: 'Direct → Stage 6–8 · Test & Packing', shortLabel: 'Packing', stageNo: 8, group: 'S6', cls: 'bg-emerald-50 text-emerald-800 border-emerald-200', btnCls: 'bg-emerald-600 hover:bg-emerald-700 text-white' };
            }
            return { label: 'Direct → Stage 5 · Assembly', shortLabel: 'Assembly', stageNo: 5, group: 'S5', cls: 'bg-blue-50 text-blue-800 border-blue-200', btnCls: 'bg-blue-600 hover:bg-blue-700 text-white' };
          };

          const getFgComponentsForSlip = (slip) => {
            const fgCode = String(slip.itemCode || slip.productCode || '').toUpperCase();
            const fgQty = Math.max(1, Number(slip.requestedQuantity || 1));
            const issuedSet = new Set(
              (Array.isArray(slip.issuedComponents) ? slip.issuedComponents : []).map((x) =>
                String(x.itemCode || '').toUpperCase()
              )
            );
            const bom = selectEffectiveBom(fgCode, (slip.createdAt || new Date().toISOString()).slice(0, 10), boms);
            const rawLines = bom?.components || bom?.lines || [];

            const mapBomRow = (ln, idx) => {
              const cCode = ln.componentCode || ln.itemCode || ln.component_code || `COMP-${idx + 1}`;
              const cItem = items.find((i) => String(i.code || i.item_code || '').toUpperCase() === String(cCode).toUpperCase()) || {};
              const perUnit = Number(ln.quantity ?? ln.qty ?? ln.qtyPerUnit ?? 1);
              const scrapPct = Number(ln.scrapPct ?? ln.scrapPercentage ?? 0);
              const reqQty = Math.ceil(perUnit * fgQty * (1 + scrapPct / 100) * 100) / 100;
              const okst = getOkstForItem(cCode);
              const compIssued = issuedSet.has(String(cCode).toUpperCase());
              const issuedQty = compIssued ? reqQty : 0;
              const pendingQty = Math.max(0, reqQty - issuedQty);
              const flow = getFlowDestination(cCode, cItem, ln);
              return {
                itemCode: cCode,
                name: cItem.name || cItem.item_name || ln.componentName || ln.itemName || cCode,
                description: cItem.description || ln.description || cItem.specification || `${ln.uom || cItem.uom || 'NOS'} · BOM Qty ${perUnit}/FG${scrapPct > 0 ? ` (+${scrapPct}% scrap)` : ''}`,
                uom: ln.uom || cItem.uom || 'NOS',
                requiredQty: reqQty,
                okstStock: okst,
                issuedQty,
                pendingQty,
                flow,
                sufficient: okst >= pendingQty
              };
            };

            const bomRows = rawLines.map(mapBomRow);
            const existingCodes = new Set(bomRows.map((r) => String(r.itemCode).toUpperCase()));

            // Enrich FG component list with standard direct-to-stage items if BOM has fewer than 6 lines
            const standardFgExtras = [
              { code: 'RM-CAST-1530', name: 'Cast Iron Pump Casing (Raw)', desc: 'Machining & hydraulic leak test before assembly', perUnit: 1, uom: 'NOS', opSeq: 1 },
              { code: 'CU-WIRE-1.0', name: 'Enamelled Copper Winding Wire 1.0mm', desc: 'Direct issue to Stator Winding stage', perUnit: 2, uom: 'KG', opSeq: 3 },
              { code: 'VARN-WIND', name: 'Insulating Winding Varnish', desc: 'Direct issue to Stator Winding stage', perUnit: 0.5, uom: 'LTR', opSeq: 3 },
              { code: 'SFG-CAS-COAT', name: 'Machined Casing (Anti-Rust Coating)', desc: 'Outward Job Work coating via DC before assembly', perUnit: 1, uom: 'NOS', opSeq: 4 },
              { code: 'BO-SEAL-32', name: 'Silicon Carbide Mechanical Seal 32mm', desc: 'Bought-out ready — direct to Pump Assembly', perUnit: 1, uom: 'NOS', opSeq: 5 },
              { code: 'BO-BRG-6205', name: 'Deep Groove Ball Bearing 6205-2RS', desc: 'Bought-out ready — direct to Pump Assembly', perUnit: 2, uom: 'NOS', opSeq: 5 },
              { code: 'FS-WSH-M8', name: 'SS 316 Fasteners & Washers Kit M8', desc: 'Bought-out ready — direct to Pump Assembly', perUnit: 8, uom: 'NOS', opSeq: 5 },
              { code: 'TERM-BLK', name: 'Terminal Block & Gland Assembly', desc: 'Bought-out ready — direct to Pump Assembly', perUnit: 1, uom: 'NOS', opSeq: 5 },
              { code: 'PAINT-EPOXY', name: 'Epoxy Blue Industrial Paint', desc: 'Direct issue to Painting stage', perUnit: 0.5, uom: 'LTR', opSeq: 7 },
              { code: 'PKG-CRATE-FG', name: 'Wooden Export Crate & Nameplate', desc: 'Direct to Stage 6–8 Testing & Final Packing', perUnit: 1, uom: 'SET', opSeq: 8 }
            ];

            if (bomRows.length === 0) {
              const cItem = items.find((i) => String(i.code || i.item_code || '').toUpperCase() === fgCode) || {};
              const compIssued = issuedSet.has(fgCode);
              const issuedQty = compIssued ? fgQty : 0;
              const pendingQty = Math.max(0, fgQty - issuedQty);
              bomRows.push({
                itemCode: fgCode || '—',
                name: slip.itemName || cItem.name || cItem.item_name || fgCode,
                description: cItem.description || slip.remarks || 'Primary FG Material Requisition Line',
                uom: slip.uom || cItem.uom || 'NOS',
                requiredQty: fgQty,
                okstStock: getOkstForItem(fgCode),
                issuedQty,
                pendingQty,
                flow: getFlowDestination(fgCode, cItem, { opSeq: 5 }),
                sufficient: getOkstForItem(fgCode) >= pendingQty
              });
              existingCodes.add(fgCode);
            }

            if (bomRows.length < 6) {
              standardFgExtras.forEach((ext) => {
                if (existingCodes.has(ext.code)) return;
                const cItem = items.find((i) => String(i.code || i.item_code || '').toUpperCase() === ext.code) || {};
                const reqQty = Math.ceil(ext.perUnit * fgQty * 100) / 100;
                const okst = getOkstForItem(ext.code);
                const compIssued = issuedSet.has(String(ext.code).toUpperCase());
                const issuedQty = compIssued ? reqQty : 0;
                const pendingQty = Math.max(0, reqQty - issuedQty);
                bomRows.push({
                  itemCode: ext.code,
                  name: cItem.name || cItem.item_name || ext.name,
                  description: cItem.description || ext.desc,
                  uom: cItem.uom || ext.uom,
                  requiredQty: reqQty,
                  okstStock: okst,
                  issuedQty,
                  pendingQty,
                  flow: getFlowDestination(ext.code, cItem, { operationSequence: ext.opSeq }),
                  sufficient: okst >= pendingQty
                });
                existingCodes.add(ext.code);
              });
            }

            return bomRows;
          };

          const allPendingCount = materialRequisitions.filter((m) => String(m.status || '').toUpperCase() !== 'ISSUED').length;
          const allIssuedCount = materialRequisitions.filter((m) => String(m.status || '').toUpperCase() === 'ISSUED').length;
          const displayedSlips = materialRequisitions.filter((m) => {
            const isIss = String(m.status || '').toUpperCase() === 'ISSUED';
            if (issueSlipFilter === 'PENDING') return !isIss;
            if (issueSlipFilter === 'ISSUED') return isIss;
            return true;
          });

          const okstReadyItems = items
            .map((it) => ({
              code: it.code || it.item_code,
              name: it.name || it.item_name,
              uom: it.uom || 'NOS',
              rack: it.assignedRack || it.issueStorageLocation || 'RCK-A-01',
              okst: getOkstForItem(it.code || it.item_code)
            }))
            .filter((x) => x.okst > 0);

          const activeModalSlip = selectedIssueSlip
            ? (materialRequisitions.find((m) => (m.id || m.slipNumber) === (selectedIssueSlip.id || selectedIssueSlip.slipNumber)) || selectedIssueSlip)
            : null;
          const activeModalOa = activeModalSlip
            ? salesOrders.find((so) => {
                const ref = String(activeModalSlip.oaNo || activeModalSlip.moNumber || '').toUpperCase();
                return ref && (String(so.oa_no || '').toUpperCase() === ref || String(so.so_no || '').toUpperCase() === ref || String(so.id || '').toUpperCase() === ref);
              })
            : null;
          const activeModalComponents = activeModalSlip ? getFgComponentsForSlip(activeModalSlip) : [];

          return (
            <div className="space-y-6">
              <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-xs text-emerald-950 font-medium">
                <strong>Issue MR Workflow:</strong> Live MR/MRS slips created in <strong>Production</strong> appear below showing <strong>FG Stock summary only</strong>. Click any row to open <strong>Issue Material</strong> and click the <strong>Issue To</strong> stage button (e.g., <strong>Painting →</strong>, <strong>Winding →</strong>) to issue each item directly into <strong>Production Stages</strong>.
              </div>

              <div className="bg-white rounded-[24px] border border-gray-200 p-6 space-y-4 shadow-2xs">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-extrabold text-gray-900">Issue MR — Issue Material (FG Requisitions from Production)</h3>
                    <p className="text-xs text-gray-500">Click any FG row to open its <strong>Issue Material</strong> sheet with full component list &amp; direct-to-stage routing.</p>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    {[
                      { id: 'ALL', label: `All (${materialRequisitions.length})` },
                      { id: 'PENDING', label: `Pending Issue (${allPendingCount})` },
                      { id: 'ISSUED', label: `Issued (${allIssuedCount})` }
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setIssueSlipFilter(f.id)}
                        className={`px-3 py-1 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                          issueSlipFilter === f.id
                            ? 'bg-[#272727] text-white border-[#272727]'
                            : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* FG-Only MR Table */}
                <div className="overflow-x-auto border border-gray-200 rounded-2xl">
                  <table className="w-full text-xs text-left border-collapse bg-white">
                    <thead className="bg-gray-50 border-b border-gray-200 text-gray-600 uppercase text-[10px] tracking-wider">
                      <tr>
                        <th className="py-3 px-4 font-bold">MR No</th>
                        <th className="py-3 px-3 font-bold">OA No</th>
                        <th className="py-3 px-3 font-bold">FG Item Name &amp; Description</th>
                        <th className="py-3 px-3 text-right font-bold">Required Quantity</th>
                        <th className="py-3 px-3 font-bold">Status</th>
                        <th className="py-3 px-4 text-right font-bold">Issue Material</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {displayedSlips.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-8 text-center text-gray-400">
                            No Material Requisition Slips found for this filter.
                          </td>
                        </tr>
                      ) : displayedSlips.map((slip) => {
                        const fgItem = items.find((i) => String(i.code || i.item_code || '').toUpperCase() === String(slip.itemCode || '').toUpperCase());
                        const stUpper = String(slip.status || 'READY').toUpperCase();
                        const isIssued = stUpper === 'ISSUED';
                        const issuedCompCnt = Array.isArray(slip.issuedComponents) ? slip.issuedComponents.length : 0;
                        const oaRef = slip.oaNo || slip.moNumber || '—';
                        const reqQty = Number(slip.requestedQuantity || 0);
                        return (
                          <tr
                            key={slip.id || slip.slipNumber}
                            onClick={() => setSelectedIssueSlip(slip)}
                            className="hover:bg-emerald-50/40 transition-colors cursor-pointer"
                          >
                            <td className="py-3.5 px-4">
                              <span className="font-mono font-bold text-gray-900">{slip.slipNumber || slip.id}</span>
                              <span className="block text-[10px] text-gray-500 font-mono">
                                {(slip.requestedAt || slip.createdAt || '').slice(0, 10) || '—'}
                              </span>
                            </td>
                            <td className="py-3.5 px-3">
                              <span className="font-mono font-bold text-indigo-800">{oaRef}</span>
                            </td>
                            <td className="py-3.5 px-3">
                              <div className="font-bold text-gray-900">{slip.itemName || fgItem?.name || slip.itemCode}</div>
                              <div className="text-[11px] text-gray-500">
                                <span className="font-mono font-semibold text-purple-800">{slip.itemCode}</span>
                                {fgItem?.description ? ` · ${fgItem.description}` : (slip.remarks ? ` · ${slip.remarks}` : '')}
                              </div>
                            </td>
                            <td className="py-3.5 px-3 text-right font-mono font-black text-gray-900 whitespace-nowrap">
                              {reqQty} {slip.uom || 'NOS'}
                            </td>
                            <td className="py-3.5 px-3">
                              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                                isIssued
                                  ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                                  : 'bg-blue-50 text-blue-800 border-blue-200'
                              }`}>
                                {isIssued ? (issuedCompCnt > 0 ? `Issued (${issuedCompCnt} item${issuedCompCnt > 1 ? 's' : ''})` : 'Issued') : 'Ready to Issue'}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedIssueSlip(slip);
                                }}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-bold cursor-pointer"
                              >
                                <Eye className="w-3 h-3" />
                                <span>Open Issue Material</span>
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="bg-white rounded-[24px] border border-gray-200 p-6 space-y-3 shadow-2xs">
                <h3 className="text-sm font-extrabold text-gray-900">OKST Usable Stock Ready for Issue ({okstReadyItems.length} Items)</h3>
                <div className="overflow-x-auto max-h-64 overflow-y-auto border border-gray-200 rounded-2xl">
                  <table className="w-full text-xs text-left border-collapse bg-white">
                    <thead className="bg-gray-50 border-b border-gray-200 text-gray-600 uppercase text-[10px]">
                      <tr>
                        <th className="py-2.5 px-4">Item Code</th>
                        <th className="py-2.5 px-3">Description</th>
                        <th className="py-2.5 px-3">Rack / Bin</th>
                        <th className="py-2.5 px-4 text-right">OKST Available</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {okstReadyItems.map((row) => (
                        <tr key={row.code} className="hover:bg-gray-50">
                          <td className="py-2 px-4 font-mono font-bold text-gray-900">{row.code}</td>
                          <td className="py-2 px-3 text-gray-700">{row.name}</td>
                          <td className="py-2 px-3 font-mono text-gray-500">{row.rack}</td>
                          <td className="py-2 px-4 text-right font-mono font-extrabold text-emerald-700">{row.okst} {row.uom}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* ================================================================ */}
              {/* POPUP MODAL: STRUCTURED ISSUE SLIP (CLICKED FROM FG MR ROW)      */}
              {/* Row 1: Issue Slip No & Date                                      */}
              {/* Row 2: MR No + Date & OA No + Date                               */}
              {/* Row 3: FG Item & Required Qty                                    */}
              {/* Row 4: Component Table (Item, Name, Desc, Req, OKST, Pend, Flow) */}
              {/* ================================================================ */}
              {activeModalSlip && (() => {
                const stUpper = String(activeModalSlip.status || 'PENDING_APPROVAL').toUpperCase();
                const isIssued = stUpper === 'ISSUED';
                const isApproved = stUpper === 'APPROVED';
                const issueSlipNo = activeModalSlip.issueSlipNo || `IS-${String(activeModalSlip.slipNumber || activeModalSlip.id || '0001').replace(/^MRS-?/i, '')}`;
                const slipDate = (activeModalSlip.issuedAt || new Date().toISOString()).slice(0, 10);
                const mrDate = (activeModalSlip.requestedAt || activeModalSlip.createdAt || '—').slice(0, 10);
                const oaRef = activeModalSlip.oaNo || activeModalSlip.moNumber || '—';
                const oaDate = (activeModalOa?.oa_date || activeModalOa?.order_date || activeModalOa?.delivery_date || '—').slice(0, 10);
                const fgItem = items.find((i) => String(i.code || i.item_code || '').toUpperCase() === String(activeModalSlip.itemCode || '').toUpperCase());
                const reqFgQty = Number(activeModalSlip.requestedQuantity || 0);
                const readyCompCount = activeModalComponents.filter((c) => c.sufficient).length;
                const shortCompCount = activeModalComponents.length - readyCompCount;

                return (
                  <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
                    onClick={() => setSelectedIssueSlip(null)}
                  >
                    <div
                      className="bg-white rounded-3xl max-w-6xl w-full shadow-2xl border border-gray-200 max-h-[92vh] overflow-y-auto p-6 space-y-5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {/* Modal Header */}
                      <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">Stores · Issue MR Document</span>
                          <h3 className="text-lg font-black text-gray-900">Issue Material</h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedIssueSlip(null)}
                          className="p-2 rounded-full hover:bg-gray-100 text-gray-500 cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Structured Table Header (Rows 1, 2, 3) */}
                      <div className="overflow-x-auto border border-gray-300 rounded-2xl">
                        <table className="w-full text-xs text-left border-collapse">
                          <tbody>
                            {/* Row 1: Issue Slip & Date */}
                            <tr className="border-b border-gray-300 bg-emerald-50/70">
                              <th className="py-2.5 px-4 font-bold uppercase text-[10px] text-emerald-900 w-36 border-r border-gray-300">Issue Slip No</th>
                              <td className="py-2.5 px-4 font-mono font-black text-emerald-950 border-r border-gray-300">{issueSlipNo}</td>
                              <th className="py-2.5 px-4 font-bold uppercase text-[10px] text-emerald-900 w-36 border-r border-gray-300">Date</th>
                              <td className="py-2.5 px-4 font-mono font-bold text-gray-900">{slipDate}</td>
                            </tr>
                            {/* Row 2: MR & Date | OA & Date */}
                            <tr className="border-b border-gray-300 bg-white">
                              <th className="py-2.5 px-4 font-bold uppercase text-[10px] text-gray-600 border-r border-gray-300">MR No &amp; Date</th>
                              <td className="py-2.5 px-4 border-r border-gray-300">
                                <span className="font-mono font-bold text-gray-900">{activeModalSlip.slipNumber || activeModalSlip.id}</span>
                                <span className="ml-2 text-[11px] font-mono text-gray-500">({mrDate})</span>
                              </td>
                              <th className="py-2.5 px-4 font-bold uppercase text-[10px] text-gray-600 border-r border-gray-300">OA No &amp; Date</th>
                              <td className="py-2.5 px-4">
                                <span className="font-mono font-bold text-indigo-800">{oaRef}</span>
                                <span className="ml-2 text-[11px] font-mono text-gray-500">({oaDate})</span>
                                {activeModalOa?.customerName && (
                                  <span className="block text-[10px] text-gray-500">{activeModalOa.customerName}</span>
                                )}
                              </td>
                            </tr>
                            {/* Row 3: FG Item & Required Qty */}
                            <tr className="bg-indigo-50/50">
                              <th className="py-2.5 px-4 font-bold uppercase text-[10px] text-indigo-900 border-r border-gray-300">FG Item</th>
                              <td className="py-2.5 px-4 border-r border-gray-300">
                                <span className="font-mono font-bold text-purple-900">{activeModalSlip.itemCode}</span>
                                <span className="font-bold text-gray-900"> — {activeModalSlip.itemName || fgItem?.name || ''}</span>
                                {fgItem?.description && <span className="block text-[11px] text-gray-600">{fgItem.description}</span>}
                              </td>
                              <th className="py-2.5 px-4 font-bold uppercase text-[10px] text-indigo-900 border-r border-gray-300">Required Qty</th>
                              <td className="py-2.5 px-4 font-mono font-black text-indigo-950 text-sm">
                                {reqFgQty} {activeModalSlip.uom || 'NOS'}
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>

                      {/* Direct-issue note */}
                      <div className="p-3 rounded-2xl bg-blue-50/70 border border-blue-200 text-xs text-blue-900 font-medium">
                        Review the component list, OKST stock, and flowchart routing below, then click <strong>Issue to Production</strong> at the bottom right.
                      </div>

                      {/* Row 4: Whole Components Breakdown Table with Flowchart Column */}
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h4 className="text-xs font-extrabold uppercase tracking-wider text-gray-800">
                            FG Component Issue Breakdown ({activeModalComponents.length} Item{activeModalComponents.length !== 1 ? 's' : ''})
                          </h4>
                          <div className="flex items-center gap-2 text-[11px] font-bold flex-wrap">
                            <span className="px-2 py-0.5 rounded-full bg-purple-50 text-purple-800 border border-purple-200">
                              Machining (1–2): {activeModalComponents.filter((c) => c.flow.group === 'S1').length}
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-800 border border-indigo-200">
                              Direct → Winding (3): {activeModalComponents.filter((c) => c.flow.group === 'S3').length}
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200">
                              Job Work (4): {activeModalComponents.filter((c) => c.flow.group === 'JW').length}
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200">
                              Direct → Assembly (5): {activeModalComponents.filter((c) => c.flow.group === 'S5').length}
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                              Direct → Test/Pack (6–8): {activeModalComponents.filter((c) => c.flow.group === 'S6').length}
                            </span>
                            <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-200">
                              {readyCompCount} OKST Ready
                            </span>
                            {shortCompCount > 0 && (
                              <span className="px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-800 border border-rose-200">
                                {shortCompCount} Shortage
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="overflow-x-auto border border-gray-200 rounded-2xl">
                          <table className="w-full text-xs text-left border-collapse bg-white">
                            <thead className="bg-gray-50 border-b border-gray-200 text-gray-600 uppercase text-[10px] tracking-wider">
                              <tr>
                                <th className="py-3 px-3 font-bold">Item</th>
                                <th className="py-3 px-3 font-bold">Name</th>
                                <th className="py-3 px-3 font-bold">Description</th>
                                <th className="py-3 px-3 text-right font-bold">Required Qty</th>
                                <th className="py-3 px-3 text-right font-bold">OKST Stock</th>
                                <th className="py-3 px-3 text-right font-bold">Pending</th>
                                <th className="py-3 px-3 font-bold">Issued To (Flowchart)</th>
                                <th className="py-3 px-3 text-center font-bold">Status</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                              {activeModalComponents.map((comp) => {
                                const issuedList = Array.isArray(activeModalSlip.issuedComponents) ? activeModalSlip.issuedComponents : [];
                                const persistedIssued = issuedList.find((x) => String(x.itemCode).toUpperCase() === String(comp.itemCode).toUpperCase());
                                const rowIsIssued = isIssued || Boolean(persistedIssued);
                                return (
                                <tr key={comp.itemCode} className="hover:bg-gray-50">
                                  <td className="py-2.5 px-3 font-mono font-bold text-gray-900 whitespace-nowrap">{comp.itemCode}</td>
                                  <td className="py-2.5 px-3 font-semibold text-gray-900">{comp.name}</td>
                                  <td className="py-2.5 px-3 text-gray-600 max-w-xs">{comp.description}</td>
                                  <td className="py-2.5 px-3 text-right font-mono font-bold whitespace-nowrap">{comp.requiredQty} {comp.uom}</td>
                                  <td className={`py-2.5 px-3 text-right font-mono font-bold whitespace-nowrap ${comp.sufficient ? 'text-emerald-700' : 'text-rose-700'}`}>
                                    {comp.okstStock} {comp.uom}
                                  </td>
                                  <td className="py-2.5 px-3 text-right font-mono font-bold text-amber-800 whitespace-nowrap">
                                    {rowIsIssued ? 0 : comp.pendingQty} {comp.uom}
                                  </td>
                                  <td className="py-2.5 px-3 whitespace-nowrap">
                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${comp.flow.cls}`}>
                                      {comp.flow.label}
                                    </span>
                                  </td>
                                  <td className="py-2.5 px-3 text-center whitespace-nowrap">
                                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                                      rowIsIssued
                                        ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                                        : comp.sufficient
                                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                        : 'bg-rose-50 text-rose-700 border-rose-200'
                                    }`}>
                                      {rowIsIssued ? 'Issued' : comp.sufficient ? 'OKST Ready' : 'Shortage'}
                                    </span>
                                  </td>
                                </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* In-Modal Feedback Banner (visible immediately when clicking Issue to Production) */}
                      {feedback && (
                        <div className={`p-3 rounded-2xl text-xs font-semibold flex items-center justify-between border ${
                          feedback.type === 'error'
                            ? 'bg-rose-50 text-rose-800 border-rose-200'
                            : 'bg-emerald-50 text-emerald-900 border-emerald-200'
                        }`}>
                          <span>{feedback.text}</span>
                          <button type="button" onClick={() => setFeedback(null)} className="text-gray-400 hover:text-black cursor-pointer ml-2">✕</button>
                        </div>
                      )}

                      {/* Footer Buttons */}
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-gray-100">
                        <span className="text-[11px] text-gray-500">
                          Source Rack: <strong className="font-mono text-gray-800">{activeModalSlip.sourceRack || 'RCK-A-01'}</strong>
                          {activeModalSlip.approvedBy && <> · Approved by <strong>{activeModalSlip.approvedBy}</strong></>}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedIssueSlip(null)}
                            className="px-4 py-2 rounded-full border border-gray-300 text-gray-700 text-xs font-bold hover:bg-gray-50 cursor-pointer"
                          >
                            Close
                          </button>
                          {isIssued && (
                            <span className="px-3.5 py-2 rounded-full bg-emerald-50 text-emerald-900 border border-emerald-200 text-xs font-bold inline-flex items-center gap-1.5">
                              <CheckCircle2 className="w-4 h-4" />
                              <span>Issued</span>
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              try {
                                const matchingSerials = componentIdentities
                                  .filter((c) => String(c.itemCode || '').toUpperCase() === String(activeModalSlip.itemCode || '').toUpperCase() && c.qualityStatus === 'OKST' && c.custodyLocation !== 'PRODUCTION' && c.lifecycleStatus !== 'WIP')
                                  .slice(0, reqFgQty)
                                  .map((c) => c.componentId);
                                const res = issueMaterialRequisitionSlip({
                                  slipId: activeModalSlip.id || activeModalSlip.slipNumber,
                                  rackScanned: activeModalSlip.sourceRack || 'RCK-A-01',
                                  issuedSerials: matchingSerials,
                                  components: activeModalComponents.map((c) => ({
                                    itemCode: c.itemCode,
                                    requiredQty: c.requiredQty,
                                    uom: c.uom,
                                    name: c.name
                                  }))
                                });
                                setFeedback({
                                  type: 'success',
                                  text: `Issued to Production via ${issueSlipNo} (${res.deductedItems} item stock balance(s) deducted from OKST & Stock Ledger updated).`
                                });
                              } catch (err) {
                                setFeedback({ type: 'error', text: err.message });
                              }
                            }}
                            className="px-5 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1.5 shadow-sm"
                          >
                            <ArrowRight className="w-3.5 h-3.5" />
                            <span>{isIssued ? 'Re-Issue & Deduct OKST' : 'Issue to Production'}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          );
        })()}

        {/* TAB: JOB WORK (OUTWARD DC & RETURN — SEPARATE SECTION INSIDE STORES) */}
        {activeTab === 'jobwork' && (() => {
          const subcontractItems = items.filter((it) => {
            const pt = String(it.procurementType || it.makeOrBuy || '').toUpperCase();
            const sp = String(it.specialProcurement || '').toUpperCase();
            return pt.includes('SUBCONTRACT') || sp.includes('SUBCONTRACT') || it.jobWorkRequired === true;
          });
          const getOkstForItem = (code) => {
            const u = String(code || '').toUpperCase();
            const it = items.find((i) => String(i.code || i.item_code || '').toUpperCase() === u);
            return Number(it?.currentStock ?? it?.okstQty ?? 0);
          };
          const todayIso = new Date().toISOString().slice(0, 10);
          return (
            <div className="space-y-6">
              {/* Subcontract-Flagged Items from Item Master */}
              <div className="bg-white rounded-[24px] border border-gray-200 p-6 space-y-3 shadow-2xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-extrabold text-gray-900">Items Marked for Job Work (from Item Master)</h3>
                    <p className="text-xs text-gray-500">Items classified as <strong>Subcontract / Job Work</strong> in Engineering Item Master automatically appear here for outward tracking.</p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-teal-50 text-teal-800 border border-teal-200 text-xs font-bold">
                    {subcontractItems.length} Job Work Item(s)
                  </span>
                </div>
                {subcontractItems.length === 0 ? (
                  <p className="text-xs text-gray-400 py-2">No items flagged as Subcontract in Item Master yet. You can still dispatch any OKST item below.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {subcontractItems.map((it) => {
                      const code = it.code || it.item_code;
                      const okst = getOkstForItem(code);
                      return (
                        <div key={code} className="p-3.5 rounded-2xl bg-teal-50/40 border border-teal-200 text-xs space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="font-mono font-extrabold text-teal-950">{code}</span>
                            <span className="px-2 py-0.5 rounded-full bg-white text-teal-800 border border-teal-200 text-[10px] font-bold">
                              OKST: {okst} {it.uom || 'NOS'}
                            </span>
                          </div>
                          <div className="font-semibold text-gray-800">{it.name || it.item_name}</div>
                          <div className="text-[10px] text-gray-500">
                            Vendor: {it.preferredSubcontractor || it.preferredSupplier || 'Assign on DC'} · LT: {it.jobWorkLeadTimeDays || it.procurementLeadTimeDays || 7}d
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Send OKST Item Outward for Job Work (DC) + Live Estimator */}
              <div className="bg-white rounded-[24px] border border-gray-200 p-6 space-y-4 shadow-2xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-extrabold text-gray-900">Job Work Cost &amp; Loss Estimator + Create Outward DC</h3>
                    <p className="text-xs text-gray-500">Select a <strong>JWO Request Number</strong> submitted by Production Planner to auto-fill all details, enter subcontractor &amp; price, then click <strong>Dispatch DC Out</strong> to generate a DC No.</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-teal-50 text-teal-800 border border-teal-200 text-[10px] font-bold">
                    {jwManufacturingOrders.length} JWO Request(s)
                  </span>
                </div>

                {/* JWO Request Number Selector (Fetched Live from Production Planner -> Create Job Work) */}
                {(() => {
                  const selectedJwo = jwManufacturingOrders.find(
                    (m) => (m.jwoRequestNumber || m.moNumber || m.id) === jwOutForm.jwMoNumber
                  );
                  return (
                    <div className="space-y-3">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                        <label className="space-y-1">
                          <span className="font-bold text-teal-900 block">JWO Request Number (from Production Planner)</span>
                          <select
                            value={jwOutForm.jwMoNumber}
                            onChange={(e) => {
                              const chosen = e.target.value;
                              const req = jwManufacturingOrders.find(
                                (m) => (m.jwoRequestNumber || m.moNumber || m.id) === chosen
                              );
                              if (!req) {
                                setJwOutForm((prev) => ({ ...prev, jwMoNumber: '', dcNumber: '' }));
                                return;
                              }
                              const firstLine = (req.lines && req.lines[0]) || (req.inputComponents && req.inputComponents[0]) || {};
                              setJwOutForm((prev) => ({
                                ...prev,
                                jwMoNumber: chosen,
                                dcNumber: req.dcNumber || req.dc_no || '',
                                itemCode: firstLine.itemCode || req.outputItemCode || prev.itemCode,
                                quantity: Number(req.plannedQuantity || firstLine.qty || firstLine.requiredQty || prev.quantity || 1),
                                expectedReturnDate: req.expectedReturnDate || req.expectedCompletionDate || prev.expectedReturnDate,
                                processName: req.processType || req.processName || prev.processName,
                                remarks: req.processDescription || req.deliveryInstructions || prev.remarks
                              }));
                            }}
                            className="w-full h-[40px] px-3 rounded-xl border border-teal-300 bg-teal-50/50 font-mono font-bold text-teal-950"
                          >
                            <option value="">-- Select JWO Request Number (or enter manually) --</option>
                            {jwManufacturingOrders.map((m) => {
                              const refNo = m.jwoRequestNumber || m.moNumber || m.id;
                              return (
                                <option key={refNo} value={refNo}>
                                  {refNo} — {m.processType || m.processName} ({m.outputItemCode} × {m.plannedQuantity || 0}) [{m.status || 'PENDING'}]
                                </option>
                              );
                            })}
                          </select>
                        </label>
                        <label className="space-y-1">
                          <span className="font-bold text-gray-600 block">DC Number (Auto-generated if blank)</span>
                          <input
                            type="text"
                            placeholder="Auto: DC-26-XXXX (or keep Planner DC No)"
                            value={jwOutForm.dcNumber}
                            onChange={(e) => setJwOutForm({ ...jwOutForm, dcNumber: e.target.value })}
                            className="w-full h-[40px] px-3 rounded-xl border border-gray-300 bg-white font-mono font-semibold"
                          />
                        </label>
                      </div>

                      {selectedJwo && (
                        <div className="p-3.5 rounded-2xl bg-indigo-50/50 border border-indigo-200 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                          <div>
                            <span className="text-[10px] font-bold uppercase text-indigo-700 block">Process &amp; Priority</span>
                            <span className="font-bold text-gray-900">{selectedJwo.processType || selectedJwo.processName}</span>
                            <span className="block text-[10px] text-gray-500">Priority: {selectedJwo.priority || 'Normal'}</span>
                          </div>
                          <div>
                            <span className="text-[10px] font-bold uppercase text-indigo-700 block">Item &amp; Qty</span>
                            <span className="font-mono font-bold text-gray-900">{selectedJwo.outputItemCode} × {selectedJwo.plannedQuantity || 0}</span>
                            <span className="block text-[10px] text-gray-500">{selectedJwo.outputItemName}</span>
                          </div>
                          <div>
                            <span className="text-[10px] font-bold uppercase text-indigo-700 block">Dispatch / Return</span>
                            <span className="font-mono font-semibold text-gray-900">{selectedJwo.requestedDispatchDate || '—'} → {selectedJwo.expectedReturnDate || selectedJwo.expectedCompletionDate || '—'}</span>
                            <span className="block text-[10px] text-gray-500">Ref MO: {selectedJwo.referenceMo || '—'}</span>
                          </div>
                          <div>
                            <span className="text-[10px] font-bold uppercase text-indigo-700 block">Stage &amp; Notes</span>
                            <span className="font-semibold text-gray-800">{selectedJwo.stageReference || '—'}</span>
                            <span className="block text-[10px] text-gray-500 truncate" title={selectedJwo.processDescription || selectedJwo.deliveryInstructions}>
                              {selectedJwo.processDescription || selectedJwo.deliveryInstructions || '—'}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })()}
                {(() => {
                  const estQty = Math.max(0, Number(jwOutForm.quantity || 0));
                  const estLossPct = Math.max(0, Number(jwOutForm.allowedLossPct || 0));
                  const estLossQty = Math.round((estQty * estLossPct / 100) * 100) / 100;
                  const estNetReturn = Math.max(0, Math.round((estQty - estLossQty) * 100) / 100);
                  const estRate = Math.max(0, Number(jwOutForm.unitRate || 0));
                  const estSubtotal = Math.round(estQty * estRate * 100) / 100;
                  const estGst = Math.round(estSubtotal * (Number(jwOutForm.gstPct || 18) / 100) * 100) / 100;
                  const estTotal = Math.round((estSubtotal + estGst) * 100) / 100;
                  return (
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 p-3.5 rounded-2xl bg-teal-50/50 border border-teal-200 text-xs">
                      <div><span className="text-[10px] font-bold uppercase text-teal-700 block">Dispatch Qty</span><span className="font-mono font-extrabold text-gray-900 text-sm">{estQty} Nos</span></div>
                      <div><span className="text-[10px] font-bold uppercase text-amber-700 block">Allowed Loss ({estLossPct}%)</span><span className="font-mono font-extrabold text-amber-800 text-sm">{estLossQty} Nos</span></div>
                      <div><span className="text-[10px] font-bold uppercase text-emerald-700 block">Expected Return</span><span className="font-mono font-extrabold text-emerald-800 text-sm">{estNetReturn} Nos</span></div>
                      <div><span className="text-[10px] font-bold uppercase text-gray-500 block">Processing Cost</span><span className="font-mono font-extrabold text-gray-900 text-sm">₹{estSubtotal.toLocaleString('en-IN')}</span></div>
                      <div><span className="text-[10px] font-bold uppercase text-indigo-700 block">Est. Total (incl. GST)</span><span className="font-mono font-extrabold text-indigo-900 text-sm">₹{estTotal.toLocaleString('en-IN')}</span></div>
                    </div>
                  );
                })()}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const selItem = items.find((i) => (i.code || i.item_code) === jwOutForm.itemCode);
                    const selVen = vendors.find((v) => (v.id || v.code) === jwOutForm.vendorId);
                    const qty = Number(jwOutForm.quantity || 0);
                    if (!selItem || !selVen || qty <= 0) {
                      setFeedback({ type: 'error', text: 'Select an item, subcontractor vendor, and valid quantity.' });
                      return;
                    }
                    const avail = getOkstForItem(selItem.code || selItem.item_code);
                    if (!jwOutForm.jwMoNumber && qty > avail) {
                      setFeedback({ type: 'error', text: `Insufficient OKST stock (${avail}) for ${selItem.code || selItem.item_code}. Only OKST stock can go for Job Work.` });
                      return;
                    }
                    const res = dispatchJobWork({
                      jwMoNumber: jwOutForm.jwMoNumber || undefined,
                      dcNumber: jwOutForm.dcNumber?.trim() || undefined,
                      vendorId: selVen.code || selVen.id,
                      vendorName: selVen.name || selVen.partner_name,
                      processName: jwOutForm.processName || 'Outside Processing',
                      expectedReturnDate: jwOutForm.expectedReturnDate,
                      vehicleNumber: jwOutForm.vehicleNumber || 'KA-01-JW-01',
                      remarks: jwOutForm.remarks || `Outward (${selItem.code || selItem.item_code} x ${qty}, Est ₹${Math.round(qty * Number(jwOutForm.unitRate || 0) * (1 + Number(jwOutForm.gstPct || 18) / 100))}, Loss ${jwOutForm.allowedLossPct || 0}%)`,
                      lines: [{ itemCode: selItem.code || selItem.item_code, itemName: selItem.name || selItem.item_name, quantity: qty }]
                    });
                    if (jwOutForm.jwMoNumber && approveJwManufacturingOrder) {
                      approveJwManufacturingOrder(jwOutForm.jwMoNumber);
                    }
                    setFeedback({ type: 'success', text: `Outward DC ${res?.dcNumber || 'created'} dispatched! ${selItem.code || selItem.item_code} × ${qty} moved to AT SUBCONTRACTOR (linked to ${jwOutForm.jwMoNumber || 'Direct DC'}).` });
                  }}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-8 gap-3 text-xs items-end"
                >
                  <label className="space-y-1 lg:col-span-2">
                    <span className="font-bold text-gray-600 block">Item (OKST Only) *</span>
                    <select
                      value={jwOutForm.itemCode}
                      onChange={(e) => setJwOutForm({ ...jwOutForm, itemCode: e.target.value })}
                      className="w-full h-[38px] px-3 rounded-xl border border-gray-300 bg-white font-semibold"
                    >
                      <option value="">-- Select Item --</option>
                      {items.map((it) => {
                        const code = it.code || it.item_code;
                        return (
                          <option key={code} value={code}>
                            {code} — {it.name || it.item_name} (OKST: {getOkstForItem(code)})
                          </option>
                        );
                      })}
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="font-bold text-gray-600 block">Subcontractor *</span>
                    <select
                      value={jwOutForm.vendorId}
                      onChange={(e) => setJwOutForm({ ...jwOutForm, vendorId: e.target.value })}
                      className="w-full h-[38px] px-3 rounded-xl border border-gray-300 bg-white font-semibold"
                    >
                      <option value="">-- Vendor --</option>
                      {vendors.map((v) => (
                        <option key={v.id || v.code} value={v.id || v.code}>
                          {v.name || v.partner_name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="font-bold text-gray-600 block">Qty *</span>
                    <input
                      type="number"
                      min="1"
                      value={jwOutForm.quantity}
                      onChange={(e) => setJwOutForm({ ...jwOutForm, quantity: Number(e.target.value || 0) })}
                      className="w-full h-[38px] px-3 rounded-xl border border-gray-300 bg-white font-semibold"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-bold text-gray-600 block">Rate (₹/unit)</span>
                    <input
                      type="number"
                      min="0"
                      value={jwOutForm.unitRate}
                      onChange={(e) => setJwOutForm({ ...jwOutForm, unitRate: Number(e.target.value || 0) })}
                      className="w-full h-[38px] px-3 rounded-xl border border-gray-300 bg-white font-semibold"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-bold text-gray-600 block">Loss %</span>
                    <input
                      type="number"
                      min="0"
                      max="50"
                      step="0.5"
                      value={jwOutForm.allowedLossPct}
                      onChange={(e) => setJwOutForm({ ...jwOutForm, allowedLossPct: Number(e.target.value || 0) })}
                      className="w-full h-[38px] px-3 rounded-xl border border-gray-300 bg-white font-semibold"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-bold text-gray-600 block">Expected Return</span>
                    <input
                      type="date"
                      value={jwOutForm.expectedReturnDate}
                      onChange={(e) => setJwOutForm({ ...jwOutForm, expectedReturnDate: e.target.value })}
                      className="w-full h-[38px] px-3 rounded-xl border border-gray-300 bg-white font-semibold"
                    />
                  </label>
                  <button
                    type="submit"
                    className="h-[38px] px-4 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold cursor-pointer"
                  >
                    Dispatch DC Out →
                  </button>
                </form>
              </div>

              {/* Active Job Work Custody Table (AT SUBCONTRACTOR) */}
              <div className="bg-white rounded-[24px] border border-gray-200 p-6 space-y-3 shadow-2xs">
                <h3 className="text-sm font-extrabold text-gray-900">Job Work Custody Register — Items Outside at Subcontractor ({jobWorkDispatches.length})</h3>
                <div className="overflow-x-auto border border-gray-200 rounded-2xl">
                  <table className="w-full text-xs text-left border-collapse bg-white">
                    <thead className="bg-gray-50 border-b border-gray-200 text-gray-600 uppercase text-[10px] tracking-wider">
                      <tr>
                        <th className="py-3 px-4">DC No / Date</th>
                        <th className="py-3 px-3">Subcontractor</th>
                        <th className="py-3 px-3">Items Dispatched</th>
                        <th className="py-3 px-3 text-right">Sent</th>
                        <th className="py-3 px-3 text-right">Returned</th>
                        <th className="py-3 px-3 text-right">At Vendor</th>
                        <th className="py-3 px-3">Expected Return</th>
                        <th className="py-3 px-3">Status</th>
                        <th className="py-3 px-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {jobWorkDispatches.length === 0 ? (
                        <tr>
                          <td colSpan={9} className="py-8 text-center text-gray-400">
                            No outward Job Work DCs recorded yet.
                          </td>
                        </tr>
                      ) : jobWorkDispatches.map((dc) => {
                        const sent = Number(dc.totalPieces || dc.quantity || 0);
                        const returned = Number(dc.returnedQuantity || 0);
                        const pending = Math.max(0, sent - returned);
                        const isOverdue = pending > 0 && dc.expectedReturnDate && dc.expectedReturnDate < todayIso;
                        const itemSummary = (dc.lines || []).map((l) => `${l.itemCode} × ${l.quantity}`).join(', ') || 'Subcontract Lot';
                        return (
                          <tr key={dc.id || dc.dcNumber} className="hover:bg-gray-50">
                            <td className="py-3 px-4">
                              <span className="font-mono font-bold text-gray-900">{dc.dcNumber}</span>
                              <span className="block text-[10px] text-gray-500">{dc.dispatchDate || '—'}</span>
                            </td>
                            <td className="py-3 px-3 font-semibold text-gray-800">{dc.vendorName || '—'}</td>
                            <td className="py-3 px-3 font-mono text-[11px] text-gray-700">{itemSummary}</td>
                            <td className="py-3 px-3 text-right font-mono font-bold">{sent}</td>
                            <td className="py-3 px-3 text-right font-mono text-emerald-700 font-bold">{returned}</td>
                            <td className="py-3 px-3 text-right font-mono text-teal-800 font-extrabold">{pending}</td>
                            <td className="py-3 px-3 font-mono">
                              {dc.expectedReturnDate || '—'}
                              {isOverdue && <span className="ml-1.5 px-1.5 py-0.5 rounded bg-rose-600 text-white text-[8px] font-bold">OVERDUE</span>}
                            </td>
                            <td className="py-3 px-3">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${pending === 0 ? 'bg-emerald-100 text-emerald-800' : isOverdue ? 'bg-rose-100 text-rose-800' : 'bg-teal-100 text-teal-800'}`}>
                                {pending === 0 ? 'RETURNED' : dc.status || 'AT SUBCONTRACTOR'}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right">
                              {pending > 0 && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setJwReturnForm({
                                      dcId: dc.id || dc.dcNumber,
                                      returnedQuantity: pending,
                                      lossQuantity: 0,
                                      supplierDcNo: '',
                                      supplierInvoiceNo: '',
                                      remarks: ''
                                    });
                                    setActiveTab('jobwork_receive');
                                  }}
                                  className="px-2.5 py-1 rounded-lg bg-purple-50 hover:bg-purple-100 border border-purple-200 text-purple-800 text-[10px] font-bold cursor-pointer"
                                >
                                  Receive Return →
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          );
        })()}

        {/* TAB: JOB WORK — RECEIVE RETURN INTO RECEIPT (PRE-IQC) */}
        {activeTab === 'jobwork_receive' && (() => {
          const openDcs = jobWorkDispatches.filter(
            (d) => Math.max(0, Number(d.totalPieces || d.quantity || 0) - Number(d.returnedQuantity || 0)) > 0
          );
          const selectedDc = jobWorkDispatches.find(
            (d) => d.id === jwReturnForm.dcId || d.dcNumber === jwReturnForm.dcId
          ) || null;
          const jwGrns = allStoresGrns.filter((g) => g.inwardType === 'JOB_WORK' || g.isJobWork);
          return (
            <div className="space-y-6">
              <div className="p-4 rounded-2xl bg-purple-50/70 border border-purple-200 text-xs text-purple-950 font-medium">
                <strong>Receipt Segregation Rule:</strong> Receiving a Job Work return here creates a GRN tagged explicitly as <strong>JOB WORK RETURN (DC-xxxx)</strong> inside <strong>Receipt (Pre-IQC)</strong> — never mixed with fresh Supplier PO receipts. Once IQC approves it as <strong>OKST</strong>, it immediately unlocks inside <strong>Store Operations → Issue MR</strong>.
              </div>

              <div className="bg-white rounded-[24px] border border-gray-200 p-6 space-y-4 shadow-2xs">
                <h3 className="text-base font-extrabold text-gray-900">Receive Returning Job Work Material Against Outward DC</h3>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!selectedDc) {
                      setFeedback({ type: 'error', text: 'Please select an open Outward Job Work DC first.' });
                      return;
                    }
                    const retQty = Number(jwReturnForm.returnedQuantity || 0);
                    if (retQty <= 0) {
                      setFeedback({ type: 'error', text: 'Returned quantity must be greater than zero.' });
                      return;
                    }
                    try {
                      const res = receiveGoods({
                        inwardType: 'JOB_WORK',
                        jobWorkDcId: selectedDc.id || selectedDc.dcNumber,
                        quantity: retQty,
                        supplierDcNo: jwReturnForm.supplierDcNo || `DC-RET-${Date.now().toString().slice(-4)}`,
                        supplierInvoiceNo: jwReturnForm.supplierInvoiceNo || `INV-JW-${Date.now().toString().slice(-4)}`,
                        remarks: jwReturnForm.remarks || `Job Work return against ${selectedDc.dcNumber} (Loss: ${jwReturnForm.lossQuantity || 0})`
                      });
                      if (receiveJobWorkReturn) {
                        receiveJobWorkReturn({
                          dcNumber: selectedDc.dcNumber || selectedDc.id,
                          dispatchId: selectedDc.id || selectedDc.dcNumber,
                          grnNumber: res?.grn?.grnNumber,
                          returnedQuantity: retQty,
                          acceptedQuantity: 0,
                          rejectedQuantity: 0,
                          reworkQuantity: 0,
                          vendorDcNo: jwReturnForm.supplierDcNo || `DC-RET-${Date.now().toString().slice(-4)}`,
                          remarks: jwReturnForm.remarks || `Received via Stores GRN ${res?.grn?.grnNumber} — Pending IQC`
                        });
                      }
                      setFeedback({
                        type: 'success',
                        text: `Job Work Return GRN ${res.grn.grnNumber} created in Receipt (Pre-IQC) tagged JOB WORK RETURN (${selectedDc.dcNumber}) and synced live to Job Work Portal → JW returns!`
                      });
                      setActiveTab('grns');
                      setGrnCategoryTab('JOB_WORK');
                    } catch (err) {
                      setFeedback({ type: 'error', text: err.message });
                    }
                  }}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 text-xs items-end"
                >
                  <label className="space-y-1 lg:col-span-2">
                    <span className="font-bold text-gray-600 block">Open Outward DC *</span>
                    <select
                      value={jwReturnForm.dcId}
                      onChange={(e) => {
                        const dc = jobWorkDispatches.find((d) => (d.id || d.dcNumber) === e.target.value);
                        const rem = dc ? Math.max(0, Number(dc.totalPieces || dc.quantity || 0) - Number(dc.returnedQuantity || 0)) : 0;
                        setJwReturnForm({ ...jwReturnForm, dcId: e.target.value, returnedQuantity: rem || 1 });
                      }}
                      className="w-full h-[38px] px-3 rounded-xl border border-gray-300 bg-white font-semibold"
                    >
                      <option value="">-- Select Open DC ({openDcs.length}) --</option>
                      {openDcs.map((dc) => {
                        const rem = Math.max(0, Number(dc.totalPieces || dc.quantity || 0) - Number(dc.returnedQuantity || 0));
                        return (
                          <option key={dc.id || dc.dcNumber} value={dc.id || dc.dcNumber}>
                            {dc.dcNumber} · {dc.vendorName} · Pending: {rem} pcs
                          </option>
                        );
                      })}
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="font-bold text-gray-600 block">Returned Qty *</span>
                    <input
                      type="number"
                      min="1"
                      value={jwReturnForm.returnedQuantity}
                      onChange={(e) => setJwReturnForm({ ...jwReturnForm, returnedQuantity: Number(e.target.value || 0) })}
                      className="w-full h-[38px] px-3 rounded-xl border border-gray-300 bg-white font-semibold"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-bold text-gray-600 block">Loss / Scrap Qty</span>
                    <input
                      type="number"
                      min="0"
                      value={jwReturnForm.lossQuantity}
                      onChange={(e) => setJwReturnForm({ ...jwReturnForm, lossQuantity: Number(e.target.value || 0) })}
                      className="w-full h-[38px] px-3 rounded-xl border border-gray-300 bg-white font-semibold"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-bold text-gray-600 block">Vendor Return DC / Inv</span>
                    <input
                      type="text"
                      placeholder="DC-RET-001"
                      value={jwReturnForm.supplierDcNo}
                      onChange={(e) => setJwReturnForm({ ...jwReturnForm, supplierDcNo: e.target.value })}
                      className="w-full h-[38px] px-3 rounded-xl border border-gray-300 bg-white font-semibold"
                    />
                  </label>
                  <button
                    type="submit"
                    className="h-[38px] px-4 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-bold cursor-pointer"
                  >
                    Receive to Receipt →
                  </button>
                </form>
              </div>

              <div className="bg-white rounded-[24px] border border-gray-200 p-6 space-y-3 shadow-2xs">
                <h3 className="text-sm font-extrabold text-gray-900">Job Work Returns in Receipt / IQC ({jwGrns.length})</h3>
                <div className="overflow-x-auto border border-gray-200 rounded-2xl">
                  <table className="w-full text-xs text-left border-collapse bg-white">
                    <thead className="bg-gray-50 border-b border-gray-200 text-gray-600 uppercase text-[10px]">
                      <tr>
                        <th className="py-2.5 px-4">GRN No</th>
                        <th className="py-2.5 px-3">Source Tag</th>
                        <th className="py-2.5 px-3">Linked DC</th>
                        <th className="py-2.5 px-3">Vendor</th>
                        <th className="py-2.5 px-3">Item</th>
                        <th className="py-2.5 px-3 text-right">Qty</th>
                        <th className="py-2.5 px-4">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {jwGrns.length === 0 ? (
                        <tr><td colSpan={7} className="py-6 text-center text-gray-400">No Job Work return GRNs recorded yet.</td></tr>
                      ) : jwGrns.slice(0, 15).map((g) => (
                        <tr key={g.id || g.grnNumber} className="hover:bg-gray-50">
                          <td className="py-2.5 px-4 font-mono font-bold text-gray-900">{g.grnNumber}</td>
                          <td className="py-2.5 px-3"><span className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 border border-purple-200 text-[9.5px] font-bold">JOB WORK RETURN</span></td>
                          <td className="py-2.5 px-3 font-mono font-bold text-teal-800">{g.linkedDcNo || g.poNumber || '—'}</td>
                          <td className="py-2.5 px-3">{g.vendorName || '—'}</td>
                          <td className="py-2.5 px-3 font-mono">{g.itemCode}</td>
                          <td className="py-2.5 px-3 text-right font-mono font-bold">{g.receivedQuantity} {g.uom || 'NOS'}</td>
                          <td className="py-2.5 px-4">
                            <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-bold">
                              {g.status === 'PENDING_STORE_APPROVAL' ? 'In Receipt (Pre-IQC)' : g.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          );
        })()}

      </div>

      {/* RECORD STOCK ADJUSTMENT MODAL */}
      {isCreateSaModalOpen && (
        <div 
          onClick={(e) => { if (e.target === e.currentTarget) setIsCreateSaModalOpen(false); }}
          onMouseDown={(e) => { if (e.target === e.currentTarget) setIsCreateSaModalOpen(false); }}
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200 cursor-pointer"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden my-auto animate-in zoom-in-95 duration-200 cursor-default"
          >
            {/* Header */}
            <div className="p-5 sm:p-6 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-blue-50/50 to-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-blue-100 text-blue-800 flex items-center justify-center">
                  <Scale className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#1F1F1F]">Record Physical Stock Adjustment</h3>
                  <p className="text-xs text-gray-500">Post cycle count variances to Stores ledger & adjust rack balances</p>
                </div>
              </div>
              <button
                onClick={() => setIsCreateSaModalOpen(false)}
                className="p-2 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleCreateSaSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Item Code */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Item Code *</label>
                  <SearchableSelect
                    value={saForm.itemCode}
                    onChange={(val) => {
                      const selectedItem = items.find(i => (i.code || i.item_code) === val);
                      setSaForm({
                        ...saForm,
                        itemCode: val,
                        itemName: selectedItem ? (selectedItem.name || selectedItem.item_name) : saForm.itemName,
                        rackLocation: selectedItem?.assignedRack || selectedItem?.rackLocation || saForm.rackLocation,
                        systemQuantity: selectedItem ? Number(selectedItem.currentStock ?? selectedItem.okstQty ?? 0) : saForm.systemQuantity
                      });
                    }}
                    options={items.map((it) => ({
                      value: it.code || it.item_code,
                      label: `${it.code || it.item_code} - ${it.name || it.item_name}`,
                      sublabel: it.category || it.type
                    }))}
                    placeholder="-- Search & Select Item Code --"
                    searchPlaceholder="Search item code or name..."
                    className="w-full"
                  />
                </div>

                {/* Rack Location */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Rack / Bin Location *</label>
                  <SearchableSelect
                    value={saForm.rackLocation}
                    onChange={(val) => setSaForm({ ...saForm, rackLocation: val })}
                    options={racks.map((r) => ({
                      value: r.code,
                      label: r.code,
                      sublabel: `Zone: ${r.zone} • Shelf: ${r.shelf} • Bin: ${r.bin}`
                    }))}
                    placeholder="-- Select Rack / Bin --"
                    searchPlaceholder="Search rack..."
                    className="w-full"
                  />
                </div>

                {/* System Recorded Qty */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">System Recorded Qty *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    readOnly
                    value={saForm.systemQuantity}
                    className="w-full px-3.5 py-2.5 bg-gray-100 border border-gray-300 rounded-xl text-xs font-mono font-bold text-gray-700 cursor-not-allowed focus:outline-none"
                  />
                </div>

                {/* Physical Count Qty */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Physical Count Qty *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={saForm.physicalQuantity}
                    onChange={(e) => setSaForm({ ...saForm, physicalQuantity: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-mono font-bold text-gray-900 focus:outline-none focus:border-[#272727]"
                  />
                </div>
              </div>

              {/* Live Variance Callout */}
              {(() => {
                const diff = Number(saForm.physicalQuantity || 0) - Number(saForm.systemQuantity || 0);
                return (
                  <div className={`p-3.5 rounded-2xl flex items-center justify-between border ${
                    diff > 0 
                      ? 'bg-emerald-50 text-emerald-900 border-emerald-200' 
                      : diff < 0 
                      ? 'bg-rose-50 text-rose-900 border-rose-200'
                      : 'bg-gray-50 text-gray-700 border-gray-200'
                  }`}>
                    <div className="flex items-center gap-2">
                      <Scale className="w-4 h-4" />
                      <span className="text-xs font-semibold">Calculated Stock Variance:</span>
                    </div>
                    <span className="font-mono font-bold text-sm">
                      {diff > 0 ? `+${diff}` : diff} NOS {diff > 0 ? '(Surplus Found)' : (diff < 0 ? '(Physical Shortage)' : '(Balanced)')}
                    </span>
                  </div>
                );
              })()}

              {/* Reason */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Adjustment Reason *</label>
                <SearchableSelect
                  value={saForm.reason}
                  onChange={(val) => setSaForm({ ...saForm, reason: val })}
                  options={[
                    { value: 'Physical cycle count variance', label: 'Physical cycle count variance' },
                    { value: 'Damaged / scrap write-off', label: 'Damaged / scrap write-off' },
                    { value: 'Assembly line unrecorded return', label: 'Assembly line unrecorded return' },
                    { value: 'Calibration & batch count reconciliation', label: 'Calibration & batch count reconciliation' },
                    { value: 'Found surplus material', label: 'Found surplus material' }
                  ]}
                  placeholder="-- Select Adjustment Reason --"
                  className="w-full"
                />
              </div>

              {/* Remarks */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Auditor Remarks / Notes</label>
                <input
                  type="text"
                  value={saForm.remarks}
                  onChange={(e) => setSaForm({ ...saForm, remarks: e.target.value })}
                  placeholder="e.g. Verified during Q1 physical audit with Stores Manager"
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs text-gray-900 focus:outline-none focus:border-[#272727]"
                />
              </div>

              {/* CTA Buttons */}
              <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsCreateSaModalOpen(false)}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-full text-xs font-semibold hover:bg-gray-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#272727] hover:bg-black text-white rounded-full text-xs font-bold shadow-md active:scale-95 transition-all cursor-pointer"
                >
                  Post Adjustment & Reconcile Ledger →
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VIEW STOCK ADJUSTMENT DETAILS MODAL */}
      {selectedSaDetails && (
        <div 
          onClick={(e) => { if (e.target === e.currentTarget) setSelectedSaDetails(null); }}
          onMouseDown={(e) => { if (e.target === e.currentTarget) setSelectedSaDetails(null); }}
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200 cursor-pointer"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden my-auto animate-in zoom-in-95 duration-200 cursor-default"
          >
            <div className="p-5 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-blue-50/50 to-white">
              <div>
                <span className="font-mono font-bold text-xs text-blue-700 bg-blue-100 px-2.5 py-0.5 rounded-full">
                  {selectedSaDetails.adjustment_no || selectedSaDetails.adjustmentNo || selectedSaDetails.adjustment_id}
                </span>
                <h3 className="text-base font-bold text-[#1F1F1F] mt-1">Stock Adjustment Audit Voucher</h3>
              </div>
              <button
                onClick={() => setSelectedSaDetails(null)}
                className="p-2 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3 p-4 rounded-2xl bg-gray-50 border border-gray-200">
                <div>
                  <span className="text-gray-500 font-semibold block text-[10px]">Item Code & Name</span>
                  <span className="font-mono font-bold text-gray-900">{selectedSaDetails.item_code || selectedSaDetails.itemCode}</span>
                  <div className="text-gray-600 text-[11px]">{selectedSaDetails.item_name || selectedSaDetails.itemName}</div>
                </div>
                <div>
                  <span className="text-gray-500 font-semibold block text-[10px]">Rack Location</span>
                  <span className="font-mono font-bold text-blue-800">{selectedSaDetails.rack_location || selectedSaDetails.rackLocation}</span>
                </div>
                <div>
                  <span className="text-gray-500 font-semibold block text-[10px]">System Recorded</span>
                  <span className="font-mono font-bold text-gray-800">{selectedSaDetails.system_qty || selectedSaDetails.systemQuantity} NOS</span>
                </div>
                <div>
                  <span className="text-gray-500 font-semibold block text-[10px]">Physical Counted</span>
                  <span className="font-mono font-bold text-gray-900">{selectedSaDetails.physical_qty || selectedSaDetails.physicalQuantity} NOS</span>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-blue-50/60 border border-blue-100 flex items-center justify-between">
                <span className="font-semibold text-gray-700">Variance Approved:</span>
                <span className="font-mono font-bold text-sm text-blue-900">
                  {Number(selectedSaDetails.variance_qty || 0) >= 0 ? `+${selectedSaDetails.variance_qty}` : selectedSaDetails.variance_qty} NOS
                </span>
              </div>

              <div className="space-y-1">
                <span className="text-gray-500 font-semibold block text-[10px]">Audit Reason & Remarks</span>
                <p className="text-gray-800 bg-gray-50 p-3 rounded-xl border border-gray-200">
                  {selectedSaDetails.reason || 'Cycle count reconciliation'}. {selectedSaDetails.remarks || ''}
                </p>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-gray-100 text-[11px] text-gray-500">
                <span>Audited by: <strong className="text-gray-900">{selectedSaDetails.approved_by || 'Raghavan Pillai'}</strong></span>
                <span>Date: <strong className="text-gray-900">{selectedSaDetails.date}</strong></span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* JOB WORK GRN DETAILS MODAL */}
      {selectedJwGrnDetails && (
        <div 
          onClick={(e) => { if (e.target === e.currentTarget) setSelectedJwGrnDetails(null); }}
          onMouseDown={(e) => { if (e.target === e.currentTarget) setSelectedJwGrnDetails(null); }}
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200 cursor-pointer"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden my-auto max-h-[90vh] flex flex-col animate-in zoom-in-95 duration-200 cursor-default"
          >
            {/* Modal Header */}
            <div className="p-5 sm:p-6 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-purple-50 to-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-purple-700 text-white flex items-center justify-center shadow-md">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base sm:text-lg font-bold text-gray-900 font-mono">
                      {selectedJwGrnDetails.grnNumber || selectedJwGrnDetails.id}
                    </h2>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-800 border border-purple-200">
                      Job Work Return GRN
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                      (selectedJwGrnDetails.status || '').toUpperCase() === 'APPROVED' || (selectedJwGrnDetails.status || '').toUpperCase() === 'OKST'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : (selectedJwGrnDetails.status || '').toUpperCase() === 'QC_PENDING'
                        ? 'bg-blue-50 text-blue-700 border-blue-200'
                        : 'bg-amber-50 text-amber-700 border-amber-200'
                    }`}>
                      {(selectedJwGrnDetails.status || '').toUpperCase() === 'APPROVED' || (selectedJwGrnDetails.status || '').toUpperCase() === 'OKST' 
                        ? 'OKST Certified' 
                        : (selectedJwGrnDetails.status || '').toUpperCase() === 'QC_PENDING' 
                        ? 'Awaiting IQC Clearance' 
                        : 'Pending Store Approval'}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Subcontract Delivery Challan Return • Received on {selectedJwGrnDetails.inwardDate || '2026-11-20'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedJwGrnDetails(null)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
              {/* Info Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-200">
                  <div className="text-[10px] uppercase font-bold text-gray-400">Subcontractor Partner</div>
                  <div className="font-bold text-xs text-gray-900 mt-0.5">{selectedJwGrnDetails.vendorName || 'Apex Mechanical Works'}</div>
                  <div className="text-[11px] text-gray-500 font-mono">{selectedJwGrnDetails.vendorCode || 'VEN002'}</div>
                </div>

                <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-200">
                  <div className="text-[10px] uppercase font-bold text-gray-400">Outward Delivery Challan (DC)</div>
                  <div className="font-mono font-bold text-xs text-purple-700 mt-0.5">{selectedJwGrnDetails.linkedDcNo || selectedJwGrnDetails.poNumber || 'DC-0001'}</div>
                  <div className="text-[11px] text-gray-500">Linked JW MO: <strong className="font-mono text-gray-700">{selectedJwGrnDetails.jwMoNumber || 'PR-2026-0001'}</strong></div>
                </div>

                <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-200">
                  <div className="text-[10px] uppercase font-bold text-gray-400">Vendor Challan & Invoice</div>
                  <div className="font-mono font-bold text-xs text-gray-800 mt-0.5">DC: {selectedJwGrnDetails.supplierDcNo || 'DC-RET-01'}</div>
                  <div className="text-[11px] text-gray-500 font-mono">INV: {selectedJwGrnDetails.supplierInvoiceNo || 'INV-01'}</div>
                </div>

                <div className="p-3.5 rounded-2xl bg-purple-50/60 border border-purple-200">
                  <div className="text-[10px] uppercase font-bold text-purple-700">Dock & Quarantine Rack</div>
                  <div className="font-mono font-bold text-xs text-purple-900 mt-0.5">{selectedJwGrnDetails.batchNumber || 'BATCH-JW-01'}</div>
                  <div className="text-[11px] text-purple-700 font-mono font-bold">{selectedJwGrnDetails.rackLocation || 'QUARANTINE-01'}</div>
                </div>
              </div>

              {/* 3 Dispatched Input Parts -> 1 Assembled Output Part Transformation */}
              <div className="space-y-3">
                <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-blue-900 flex items-center gap-1.5">
                      <Truck className="w-3.5 h-3.5 text-blue-600" />
                      <span>3 Components Dispatched Outside against DC {selectedJwGrnDetails.linkedDcNo || selectedJwGrnDetails.poNumber}</span>
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                      Dispatched Input Parts
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                    {(selectedJwGrnDetails.inputItems || [
                      { itemCode: 'SH-100', itemName: 'EN-8 Hardened Drive Shaft Blank', quantity: selectedJwGrnDetails.receivedQuantity || 10 },
                      { itemCode: 'RT-100', itemName: 'Induction Rotor Core 100mm', quantity: selectedJwGrnDetails.receivedQuantity || 10 },
                      { itemCode: 'CS-100', itemName: 'CI Impeller & Casing Raw Body', quantity: selectedJwGrnDetails.receivedQuantity || 10 }
                    ]).map((it, idx) => (
                      <div key={idx} className="p-2.5 bg-white rounded-xl border border-blue-100 text-xs">
                        <div className="text-[10px] text-gray-400 font-bold uppercase">Input Part {idx + 1}</div>
                        <div className="font-mono font-bold text-gray-900 mt-0.5">{it.itemCode}</div>
                        <div className="text-[11px] text-gray-600 truncate">{it.itemName}</div>
                        <div className="text-[10px] font-mono font-bold text-blue-700 mt-1">Dispatched: {it.quantity || selectedJwGrnDetails.receivedQuantity || 10} NOS</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-purple-50/70 border border-purple-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-purple-900 flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-purple-600" />
                      <span>1 Assembled Sub-Assembly Item Returned & Received in GRN</span>
                    </span>
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-purple-200 text-purple-900">
                      Returned Assembly
                    </span>
                  </div>
                  <div className="p-3 bg-white rounded-xl border border-purple-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="font-mono font-bold text-sm text-purple-950">{selectedJwGrnDetails.itemCode}</div>
                      <div className="text-xs text-gray-700 font-medium">{selectedJwGrnDetails.itemName}</div>
                      <div className="text-[10px] text-gray-400 mt-0.5">Transformed outside by subcontractor via precision press-fit & machining</div>
                    </div>
                    <div className="text-right sm:text-right">
                      <span className="text-base font-black font-mono text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-xl">
                        +{selectedJwGrnDetails.receivedQuantity} {selectedJwGrnDetails.uom || 'NOS'}
                      </span>
                      <div className="text-[10px] text-gray-400 mt-1">Batch: {selectedJwGrnDetails.batchNumber || 'BATCH-JW-01'}</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons in Modal */}
              <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                <div className="text-xs text-gray-500">
                  {((selectedJwGrnDetails.status || '').toUpperCase() === 'PENDING_STORE_APPROVAL' || (selectedJwGrnDetails.storeApprovalStatus || '').toUpperCase() === 'PENDING') ? (
                    <span className="text-amber-700 font-medium">Ready for Store acceptance. Accepting will stage this consignment for Quality IQC.</span>
                  ) : (
                    <span className="text-emerald-700 font-medium">Consignment accepted and tracked across Stores, Quality, and Production.</span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedJwGrnDetails(null)}
                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-full text-xs font-semibold hover:bg-gray-200 cursor-pointer"
                  >
                    Close
                  </button>

                  {((selectedJwGrnDetails.status || '').toUpperCase() === 'PENDING_STORE_APPROVAL' || (selectedJwGrnDetails.storeApprovalStatus || '').toUpperCase() === 'PENDING') && (
                    <button
                      type="button"
                      onClick={() => {
                        try {
                          approveGrnByStoreManager(selectedJwGrnDetails.id || selectedJwGrnDetails.grnNumber, 'Approved by Store Manager');
                          setFeedback({ type: 'success', text: `Job Work GRN ${selectedJwGrnDetails.grnNumber} accepted and routed to Quality IQC inspection queue!` });
                          setSelectedJwGrnDetails(null);
                        } catch (err) {
                          setFeedback({ type: 'error', text: err.message });
                        }
                      }}
                      className="px-5 py-2 bg-gradient-to-r from-emerald-600 to-teal-700 text-white rounded-full text-xs font-bold shadow-md hover:opacity-95 transition-all active:scale-95 cursor-pointer flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Accept GRN & Route to IQC →</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* GRN DETAILS MODAL */}
      {selectedGrnDetails && (
        <div 
          onClick={(e) => { if (e.target === e.currentTarget) setSelectedGrnDetails(null); }}
          onMouseDown={(e) => { if (e.target === e.currentTarget) setSelectedGrnDetails(null); }}
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200 cursor-pointer"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden my-auto max-h-[90vh] flex flex-col animate-in zoom-in-95 duration-200 cursor-default"
          >
            {/* Modal Header */}
            <div className="p-5 sm:p-6 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-emerald-50/50 to-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-md">
                  <PackageCheck className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base sm:text-lg font-bold text-gray-900 font-mono">
                      {selectedGrnDetails.grnNumber || selectedGrnDetails.id}
                    </h2>
                    {(() => {
                      const st = String(selectedGrnDetails.status || '').toUpperCase();
                      const qst = String(selectedGrnDetails.qcStatus || '').toUpperCase();
                      const isOk = st === 'APPROVED' || st === 'INSPECTED' || qst === 'OKST';
                      const isRej = st === 'REJECTED' || st === 'RJST' || qst === 'RJST';
                      const isPendingStore = st === 'PENDING_STORE_APPROVAL' || st === 'PENDING_APPROVAL';
                      const badgeCls = isOk
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : isRej
                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                          : 'bg-amber-50 text-amber-700 border-amber-200';
                      const label = isOk ? 'OKST Conforming' : isRej ? 'Rejected / RJST' : isPendingStore ? 'Pending Store Approval' : 'Awaiting IQC';
                      return (
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${badgeCls}`}>
                          {label}
                        </span>
                      );
                    })()}
                  </div>
                  <p className="text-xs text-gray-500">
                    Receipt Date: {selectedGrnDetails.inwardDate ? new Date(selectedGrnDetails.inwardDate).toLocaleDateString('en-IN') : (selectedGrnDetails.receivedAt ? new Date(selectedGrnDetails.receivedAt).toLocaleDateString('en-IN') : '16 Nov 2026')} • Received By: {selectedGrnDetails.receivedBy || 'Stores Inward'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedGrnDetails(null)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
              {/* Header Info Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-200/80">
                  <div className="text-[10px] uppercase font-bold text-gray-400">Supplier / Vendor</div>
                  <div className="font-bold text-xs text-gray-900 mt-0.5">{selectedGrnDetails.vendorName}</div>
                  <div className="text-[11px] text-gray-500 font-mono">{selectedGrnDetails.vendorCode || selectedGrnDetails.vendorId}</div>
                </div>

                <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-200/80">
                  <div className="text-[10px] uppercase font-bold text-gray-400">Linked Purchase Order</div>
                  <div className="font-mono font-bold text-xs text-blue-600 mt-0.5">{selectedGrnDetails.poNumber || selectedGrnDetails.poId}</div>
                  <div className="text-[11px] text-gray-500">Raw Material Inward</div>
                </div>

                <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-200/80">
                  <div className="text-[10px] uppercase font-bold text-gray-400">Delivery Challan & Invoice</div>
                  <div className="font-mono font-bold text-xs text-gray-800 mt-0.5">DC: {selectedGrnDetails.supplierDcNo || 'DC-891'}</div>
                  <div className="text-[11px] text-gray-500 font-mono">INV: {selectedGrnDetails.supplierInvoiceNo || 'INV-104'}</div>
                </div>

                <div className="p-3.5 rounded-2xl bg-emerald-50/60 border border-emerald-200/80">
                  <div className="text-[10px] uppercase font-bold text-emerald-700">Receipt Batch & Bay</div>
                  <div className="font-mono font-bold text-xs text-emerald-900 mt-0.5">{selectedGrnDetails.batchNumber || 'BATCH-001'}</div>
                  <div className="text-[11px] text-emerald-700 font-mono">{selectedGrnDetails.rackLocation || 'RECEIVING-BAY-01'}</div>
                </div>
              </div>

              {/* Inward Line Items */}
              <div>
                <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Boxes className="w-3.5 h-3.5 text-emerald-600" />
                  Received Component Consignment Lines
                </h4>
                <div className="overflow-x-auto rounded-2xl border border-gray-200">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-gray-100/70 border-b border-gray-200 text-gray-500 text-[10px] uppercase font-bold">
                        <th className="py-2.5 px-3">Item Code</th>
                        <th className="py-2.5 px-3">Item Description</th>
                        <th className="py-2.5 px-3 text-center">Batch No</th>
                        <th className="py-2.5 px-3 text-center">Received Qty</th>
                        <th className="py-2.5 px-3 text-center">UOM</th>
                        <th className="py-2.5 px-3 text-center">Inspection Disposition</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200/60 bg-white">
                      <tr className="hover:bg-gray-50/60">
                        <td className="py-3 px-3 font-mono font-bold text-gray-900">{selectedGrnDetails.itemCode}</td>
                        <td className="py-3 px-3 text-gray-700">{selectedGrnDetails.itemName}</td>
                        <td className="py-3 px-3 text-center font-mono text-gray-600">{selectedGrnDetails.batchNumber || 'BATCH-001'}</td>
                        <td className="py-3 px-3 text-center font-mono font-bold text-emerald-700">+{selectedGrnDetails.receivedQuantity}</td>
                        <td className="py-3 px-3 text-center font-mono text-gray-600">{selectedGrnDetails.uom || 'NOS'}</td>
                        <td className="py-3 px-3 text-center">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                            {(selectedGrnDetails.status || '').toUpperCase() === 'APPROVED' ? 'OKST Passed' : 'Inward QC Verification'}
                          </span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setSelectedGrnDetails(null)}
                  className="px-5 py-2 bg-gray-100 text-gray-700 rounded-full text-xs font-semibold hover:bg-gray-200 cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ASSIGN WAREHOUSE RACK MODAL (Stores / Inventory Module Action for OKST Materials) */}

      {/* GRN Rejection Reason Modal */}
      {rejectionModalGrn && (
        <div 
          onClick={(e) => { if (e.target === e.currentTarget) setRejectionModalGrn(null); }}
          onMouseDown={(e) => { if (e.target === e.currentTarget) setRejectionModalGrn(null); }}
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200 cursor-pointer"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-100 space-y-4 cursor-default animate-in zoom-in-95 duration-200"
          >
            <div className="flex items-center justify-between pb-2 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center">
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-gray-900 text-sm">Reject Goods Receipt Note</h3>
              </div>
              <button onClick={() => setRejectionModalGrn(null)} className="text-gray-400 hover:text-gray-600 p-1 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-gray-600">
              Rejecting <strong className="text-gray-900 font-mono">{rejectionModalGrn.grnNumber}</strong> against PO {rejectionModalGrn.poNumber}. This will reject the GRN and will NOT route it to Quality IQC.
            </p>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Rejection Reason *</label>
              <textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Specify reason (e.g. Broken packaging, wrong heat number, delivery challan mismatch)..."
                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-900 focus:outline-none focus:border-rose-500"
                rows={3}
              />
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRejectionModalGrn(null)}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!rejectionReason.trim()) {
                    setFeedback({ type: 'error', text: 'Please enter a rejection reason.' });
                    return;
                  }
                  try {
                    rejectGrnByStoreManager(rejectionModalGrn.id || rejectionModalGrn.grnNumber, rejectionReason);
                    setFeedback({ type: 'success', text: `GRN ${rejectionModalGrn.grnNumber} rejected.` });
                    setRejectionModalGrn(null);
                  } catch (err) {
                    setFeedback({ type: 'error', text: err.message });
                  }
                }}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-full text-xs font-bold transition-all shadow-xs cursor-pointer active:scale-95"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* GRN Deletion Modal (Store Manager Exclusive) */}
      {deletionModalGrn && isStoreManager && (
        <div 
          onClick={(e) => { if (e.target === e.currentTarget) setDeletionModalGrn(null); }}
          onMouseDown={(e) => { if (e.target === e.currentTarget) setDeletionModalGrn(null); }}
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200 cursor-pointer"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-100 space-y-4 cursor-default animate-in zoom-in-95 duration-200"
          >
            <div className="flex items-center justify-between pb-2 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center">
                  <Trash2 className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-gray-900 text-sm">Delete GRN Record</h3>
              </div>
              <button onClick={() => setDeletionModalGrn(null)} className="text-gray-400 hover:text-gray-600 p-1 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-gray-600">
              Are you sure you want to delete <strong className="text-gray-900 font-mono">{deletionModalGrn.grnNumber}</strong>? It will be archived into Deleted Records and can be restored anytime by the Store Manager.
            </p>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Reason for Deletion</label>
              <input
                type="text"
                value={deletionReason}
                onChange={(e) => setDeletionReason(e.target.value)}
                placeholder="e.g. Duplicate entry, incorrect PO selected, canceled delivery..."
                className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-900 focus:outline-none focus:border-rose-500"
              />
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeletionModalGrn(null)}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!isStoreManager) {
                    setFeedback({ type: 'error', text: 'Unauthorized: Only Store Manager has permission to delete GRN records.' });
                    setDeletionModalGrn(null);
                    return;
                  }
                  try {
                    deleteGrn(deletionModalGrn.id || deletionModalGrn.grnNumber, deletionReason || 'Deleted by Store Manager');
                    setFeedback({ type: 'success', text: `GRN ${deletionModalGrn.grnNumber} moved to Deleted Records archive.` });
                    setDeletionModalGrn(null);
                  } catch (err) {
                    setFeedback({ type: 'error', text: err.message });
                  }
                }}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-full text-xs font-bold transition-all shadow-xs cursor-pointer active:scale-95"
              >
                Move to Deleted
              </button>
            </div>
          </div>
        </div>
      )}
      {assignRackGrn && (
        <div 
          onClick={(e) => { if (e.target === e.currentTarget) setAssignRackGrn(null); }}
          onMouseDown={(e) => { if (e.target === e.currentTarget) setAssignRackGrn(null); }}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200 cursor-pointer"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden my-auto flex flex-col animate-in zoom-in-95 duration-200 cursor-default"
          >
            {/* Modal Header */}
            {(() => {
              const isRejected = (assignRackGrn.status || '').toUpperCase() === 'REJECTED' || (assignRackGrn.status || '').toUpperCase() === 'RJST' || (assignRackGrn.qcStatus || '').toUpperCase() === 'RJST';
              return (
                <div className={`p-5 sm:p-6 border-b border-gray-100 flex items-center justify-between ${
                  isRejected 
                    ? 'bg-gradient-to-r from-rose-50/70 via-red-50/40 to-white' 
                    : 'bg-gradient-to-r from-emerald-50/70 via-teal-50/40 to-white'
                }`}>
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shadow-md text-white ${
                      isRejected ? 'bg-rose-600' : 'bg-emerald-600'
                    }`}>
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-gray-900">
                        {isRejected ? 'Assign Quarantine / Red Bin Rack' : 'Assign Stores Warehouse Rack'}
                      </h3>
                      <p className="text-xs text-gray-500 mt-0.5">
                        Allocate {isRejected ? 'Red Bin defect quarantine' : 'putaway'} coordinates for {assignRackGrn.itemCode || assignRackGrn.code || assignRackGrn.grnNumber}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setAssignRackGrn(null)}
                    className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center transition-all cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              );
            })()}

            {/* Modal Body */}
            {(() => {
              const isRejected = (assignRackGrn.status || '').toUpperCase() === 'REJECTED' || (assignRackGrn.status || '').toUpperCase() === 'RJST' || (assignRackGrn.qcStatus || '').toUpperCase() === 'RJST';
              return (
                <form onSubmit={handleAssignRackSubmit} className="p-5 sm:p-6 space-y-4">
                  <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-200 grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-[10px] text-gray-400 font-bold uppercase block">ITEM DETAILS</span>
                      <span className="font-mono font-bold text-gray-900">{assignRackGrn.itemCode || assignRackGrn.code}</span>
                      <span className="text-[11px] text-gray-500 block truncate">{assignRackGrn.itemName || assignRackGrn.name}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-gray-400 font-bold uppercase block">
                        {isRejected ? 'RJST REJECTED QUANTITY' : 'CONFORMING STORES STOCK'}
                      </span>
                      <span className={`font-mono font-bold px-2 py-0.5 rounded border inline-block ${
                        isRejected 
                          ? 'text-rose-700 bg-rose-50 border-rose-200' 
                          : 'text-emerald-700 bg-emerald-50 border-emerald-200'
                      }`}>
                        +{assignRackGrn.okstQty || assignRackGrn.currentStock || assignRackGrn.receivedQuantity || 1} {assignRackGrn.uom || 'NOS'}
                      </span>
                      <span className="text-[10px] text-gray-400 block mt-0.5 font-mono">
                        Current: {assignRackGrn.assignedRack || assignRackGrn.rackLocation || 'Unassigned'}
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-800 mb-1.5">
                      Select Target {isRejected ? 'Quarantine / Red Bin' : 'Warehouse'} Rack *
                    </label>
                    <SearchableSelect
                      value={assignRackValue}
                      onChange={(val) => setAssignRackValue(val)}
                      options={
                        isRejected ? [
                          { value: 'RED-BIN-01', label: 'RED-BIN-01', sublabel: 'Quarantine Zone • Scrap Bin 1' },
                          { value: 'RED-BIN-02', label: 'RED-BIN-02', sublabel: 'Quarantine Zone • Scrap Bin 2' },
                          { value: 'QUARANTINE-01', label: 'QUARANTINE-01', sublabel: 'Inward Inspection Holding Bay' },
                          { value: 'QUARANTINE-02', label: 'QUARANTINE-02', sublabel: 'Heavy Castings Staging' },
                          ...racks.filter(r => r.code.includes('RED') || r.zone === 'REDBIN').map(r => ({
                            value: r.code,
                            label: r.code,
                            sublabel: `${r.zone} • Shelf: ${r.shelf}`
                          }))
                        ] : racks.filter(r => !r.code.includes('RED')).map(r => ({
                          value: r.code,
                          label: r.code,
                          sublabel: `${r.zone} • Shelf: ${r.shelf} • Bin: ${r.bin} - ${r.category}`
                        }))
                      }
                      placeholder={`-- Select Target ${isRejected ? 'Quarantine' : 'Warehouse'} Rack --`}
                      searchPlaceholder="Search rack / bin..."
                      className="w-full"
                    />
                    <p className="text-[11px] text-gray-500 mt-1">
                      Assigned rack will immediately update the component inventory location and stock records.
                    </p>
                  </div>

                  <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-gray-100">
                    <button
                      type="button"
                      onClick={() => setAssignRackGrn(null)}
                      className="px-4 py-2 bg-gray-100 text-gray-700 rounded-full text-xs font-semibold hover:bg-gray-200 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className={`px-5 py-2 text-white rounded-full text-xs font-bold shadow-md active:scale-95 cursor-pointer transition-all ${
                        isRejected ? 'bg-rose-600 hover:bg-rose-700' : 'bg-emerald-600 hover:bg-emerald-700'
                      }`}
                    >
                      Confirm Rack Assignment →
                    </button>
                  </div>
                </form>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
};

