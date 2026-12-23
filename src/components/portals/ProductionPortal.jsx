import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { 
  Factory, 
  Plus, 
  Layers, 
  CheckCircle2, 
  AlertCircle, 
  QrCode, 
  FileCheck, 
  ArrowRight,
  ShieldCheck,
  Check,
  ClipboardList,
  FileSpreadsheet,
  Cog,
  Wrench,
  Gauge,
  Activity,
  AlertTriangle,
  MapPin,
  Clock,
  Search,
  X,
  Sliders,
  Printer,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Flame,
  CheckSquare,
  Truck,
  Warehouse,
  Boxes,
  PackageCheck,
  Info,
  Trash2,
  Edit,
  RotateCw,
  RotateCcw,
  Download,
  Filter,
  SlidersHorizontal,
  Calendar,
  LayoutGrid,
  TrendingUp,
  Award,
  Eye
} from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { StatusBadge } from '../common/StatusBadge';
import { EmptyState } from '../common/EmptyState';
import { FinseraBreadcrumb } from '../layout/FinseraBreadcrumb';
import { 
  getTimeBasedGreeting, 
  formatTimestamp, 
  getDynamicDatePresets, 
  parseDateRangeString, 
  isTimestampInRange,
  getCurrentDateFormatted
} from '../../utils/dateUtils';
import { exportTableToExcel } from '../../services/excelExportService';
import { computeInventorySnapshot, selectEffectiveBom } from '../../services/mrpEngineService';
import { PUMP_PRODUCTION_STAGES } from '../../store/mrpSeed';
import ItemMrpSetupPanel from './ItemMrpSetupPanel';

// -------------------------------------------------------------
// COLUMN VISIBILITY DROPDOWN
// -------------------------------------------------------------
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
                  className="flex items-center gap-2.5 px-2 py-1.5 rounded-xl hover:bg-gray-50 cursor-pointer text-xs select-none transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => onToggleKey(col.key)}
                    className="w-4 h-4 text-purple-600 rounded border-gray-300 focus:ring-purple-500 cursor-pointer"
                  />
                  <span className={`truncate ${isChecked ? 'text-gray-900 font-semibold' : 'text-gray-400'}`}>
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

// Column definitions
const MO_COLUMNS_DEF = [
  { key: 'moNumber', label: 'MO Number' },
  { key: 'requisitionNo', label: 'PR Ref' },
  { key: 'productModel', label: 'Product Model' },
  { key: 'productCode', label: 'Product Code' },
  { key: 'targetQuantity', label: 'Target Qty' },
  { key: 'completedQuantity', label: 'Completed' },
  { key: 'readiness', label: 'BOM Readiness' },
  { key: 'priority', label: 'Priority' },
  { key: 'status', label: 'Status' },
  { key: 'startDate', label: 'Start Date' },
  { key: 'plannedCompletionDate', label: 'Target Date' },
  { key: 'createdBy', label: 'Created By' },
  { key: 'actions', label: 'Actions' }
];

const APPROVAL_MO_COLUMNS_DEF = [
  { key: 'moNumber', label: 'MO Number' },
  { key: 'requisitionNo', label: 'PR Reference' },
  { key: 'productModel', label: 'Product Model' },
  { key: 'targetQuantity', label: 'Target Qty' },
  { key: 'priority', label: 'Priority' },
  { key: 'startDate', label: 'Start Date' },
  { key: 'plannedCompletionDate', label: 'Target Date' },
  { key: 'createdBy', label: 'Submitted By' },
  { key: 'remarks', label: 'Staff Remarks' },
  { key: 'actions', label: 'Manager Actions' }
];

const APPROVAL_MRS_COLUMNS_DEF = [
  { key: 'slipNumber', label: 'MRS Slip No' },
  { key: 'moNumber', label: 'Linked OA' },
  { key: 'itemCode', label: 'Component Code' },
  { key: 'itemName', label: 'Description' },
  { key: 'requestedQuantity', label: 'Requested Qty' },
  { key: 'sourceRack', label: 'Rack' },
  { key: 'priority', label: 'Priority' },
  { key: 'createdBy', label: 'Requested By' },
  { key: 'actions', label: 'Manager Actions' }
];

const MRS_COLUMNS_DEF = [
  { key: 'slipNumber', label: 'MRS Slip No' },
  { key: 'moNumber', label: 'Linked OA' },
  { key: 'itemCode', label: 'Component Code' },
  { key: 'itemName', label: 'Description' },
  { key: 'requestedQuantity', label: 'Requested Qty' },
  { key: 'issuedQuantity', label: 'Issued Qty' },
  { key: 'sourceRack', label: 'Rack' },
  { key: 'status', label: 'Status' },
  { key: 'priority', label: 'Priority' },
  { key: 'createdBy', label: 'Requested By' },
  { key: 'actions', label: 'Actions' }
];

const PRODUCTION_REPORT_CONFIGS = [
  {
    id: 'manufacturing_orders',
    title: 'Manufacturing Orders (MO) Daily Progress',
    description: 'Pump assembly batches, floor loading, line velocity & completion status.',
    filename: 'manufacturing_orders_progress',
    columns: [
      { key: 'moNumber', label: 'MO Number' },
      { key: 'requisitionNo', label: 'PR Ref' },
      { key: 'productModel', label: 'Pump Model / Variant' },
      { key: 'productCode', label: 'Product Code' },
      { key: 'targetQuantity', label: 'Target Qty' },
      { key: 'completedQuantity', label: 'Completed' },
      { key: 'status', label: 'Status' },
      { key: 'priority', label: 'Priority' },
      { key: 'startDate', label: 'Scheduled Date' },
      { key: 'plannedCompletionDate', label: 'Target Date' },
      { key: 'createdBy', label: 'Created By' },
      { key: 'approvedBy', label: 'Approved By' }
    ]
  },
  {
    id: 'bom_readiness',
    title: 'BOM Readiness & Kit Shortages',
    description: 'Component bill of materials availability, stores reservation & shortages.',
    filename: 'bom_readiness_shortages',
    columns: [
      { key: 'moNumber', label: 'MO Number' },
      { key: 'productModel', label: 'Product Model' },
      { key: 'componentCode', label: 'Component SKU' },
      { key: 'componentName', label: 'Component Description' },
      { key: 'requiredQty', label: 'Required Qty' },
      { key: 'stockOnHand', label: 'Stock on Hand' },
      { key: 'shortageQty', label: 'Shortage' },
      { key: 'readinessState', label: 'BOM Readiness' },
      { key: 'rackLocation', label: 'Primary Rack' },
      { key: 'sourcingAction', label: 'Sourcing Action' }
    ]
  },
  {
    id: 'mrs_slips',
    title: 'Material Requisition Slips (MRS) Picking & Issues',
    description: 'Stores-to-floor component picking, BOM kit issues & shortages.',
    filename: 'mrs_picking_issues',
    columns: [
      { key: 'slipNumber', label: 'MRS Slip No' },
      { key: 'moNumber', label: 'Linked OA' },
      { key: 'itemCode', label: 'Component Code' },
      { key: 'itemName', label: 'Description' },
      { key: 'requestedQuantity', label: 'Requested Qty' },
      { key: 'issuedQuantity', label: 'Issued Qty' },
      { key: 'sourceRack', label: 'Source Rack' },
      { key: 'status', label: 'Status' },
      { key: 'priority', label: 'Priority' },
      { key: 'createdBy', label: 'Requested By' },
      { key: 'createdAt', label: 'Created Date' }
    ]
  },
  {
    id: 'wip_moves',
    title: 'Machining Moves & Shop Floor WIP',
    description: 'Operation-to-operation workstation moves, scrap logging & traceability.',
    filename: 'wip_machining_moves',
    columns: [
      { key: 'moveId', label: 'Move ID' },
      { key: 'pieceSerial', label: 'Component Serial' },
      { key: 'itemCode', label: 'Item Code' },
      { key: 'fromOp', label: 'From Operation' },
      { key: 'toOp', label: 'To Operation' },
      { key: 'machineId', label: 'Workstation' },
      { key: 'operator', label: 'Operator' },
      { key: 'timestamp', label: 'Timestamp' }
    ]
  },
  {
    id: 'assembly_tests',
    title: 'Assembly Station & Performance Test Logs',
    description: '100% BOM barcode scan build, hydro & electrical test certifications.',
    filename: 'pump_test_certifications',
    columns: [
      { key: 'testReportNumber', label: 'Test Cert No' },
      { key: 'pumpSerial', label: 'Pump Serial' },
      { key: 'moNumber', label: 'MO Ref' },
      { key: 'flowRate', label: 'Flow Rate (m³/h)' },
      { key: 'head', label: 'Head (m)' },
      { key: 'current', label: 'Current (A)' },
      { key: 'hydrostaticPressure', label: 'Hydro Pressure (bar)' },
      { key: 'result', label: 'Result (PASS/FAIL)' },
      { key: 'testedAt', label: 'Certification Date' }
    ]
  }
];

export const ProductionPortal = ({ 
  onOpenScanner, 
  onOpenRoleModal, 
  onOpenBackupModal, 
  onOpenTestGuide,
  isEmbedded = false,
  externalTab = 'slips',
  externalFilter = 'ALL',
  onSelectTab
}) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(externalTab === 'orders' ? 'slips' : (externalTab || 'slips'));
  const [feedback, setFeedback] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Subsections / Filters
  const [moSubSection, setMoSubSection] = useState('all'); // 'all' | 'pending' | 'approved' | 'in_progress' | 'completed'
  const [approvalSubSection, setApprovalSubSection] = useState('pending-mrs'); // MRS-only approval queue
  const [mrsSubSection, setMrsSubSection] = useState('all'); // 'all' | 'pending' | 'approved' | 'issued'
  const [selectedStageFilter, setSelectedStageFilter] = useState('ALL'); // 'ALL' | 1..8
  const [selectedTrackSlip, setSelectedTrackSlip] = useState(null);
  const [jwForm, setJwForm] = useState({
    dcNumber: '',
    processType: 'CNC Machining',
    priority: 'Normal',
    requestedDispatchDate: '',
    expectedReturnDate: '2027-01-01',
    referenceMo: '',
    stageReference: '',
    processDescription: '',
    deliveryInstructions: ''
  });
  const [jwLines, setJwLines] = useState([
    { itemCode: '', itemName: '', qty: 1, rate: 0, allowedLossPct: 0, taxPct: 0, processRef: '' }
  ]);

  // Modals & Interactive State
  const [isCreateMoModalOpen, setIsCreateMoModalOpen] = useState(false);
  const [editMoModalData, setEditMoModalData] = useState(null);
  const [rejectMoModalData, setRejectMoModalData] = useState(null);
  const [moRejectionReasonInput, setMoRejectionReasonInput] = useState('');
  const [deleteMoConfirmData, setDeleteMoConfirmData] = useState(null);
  const [viewMoModalData, setViewMoModalData] = useState(null);
  const [reevaluateMoModalData, setReevaluateMoModalData] = useState(null);
  const [reevaluateForm, setReevaluateForm] = useState({
    productModel: '',
    targetQuantity: 5,
    priority: 'Medium',
    startDate: '',
    plannedCompletionDate: '',
    remarks: '',
    notes: ''
  });

  const [isCreateMrsModalOpen, setIsCreateMrsModalOpen] = useState(false);
  const [isIssueMrsModalOpen, setIsIssueMrsModalOpen] = useState(false);
  const [isLogMoveModalOpen, setIsLogMoveModalOpen] = useState(false);
  const [isScrapModalOpen, setIsScrapModalOpen] = useState(false);
  const [isTestModalOpen, setIsTestModalOpen] = useState(false);
  const [selectedMrsForIssue, setSelectedMrsForIssue] = useState(null);
  const [viewMrsModalSlip, setViewMrsModalSlip] = useState(null);
  const [expandedMoId, setExpandedMoId] = useState(null);

  // Column Visibility States
  const [moVisibleColumns, setMoVisibleColumns] = useState(() => MO_COLUMNS_DEF.map(c => c.key));
  const [approvalMoVisibleColumns, setApprovalMoVisibleColumns] = useState(() => APPROVAL_MO_COLUMNS_DEF.map(c => c.key));
  const [approvalMrsVisibleColumns, setApprovalMrsVisibleColumns] = useState(() => APPROVAL_MRS_COLUMNS_DEF.map(c => c.key));
  const [mrsVisibleColumns, setMrsVisibleColumns] = useState(() => MRS_COLUMNS_DEF.map(c => c.key));

  // Reports Workspace State
  const [activeReportId, setActiveReportId] = useState('manufacturing_orders');
  const [reportDateRange, setReportDateRange] = useState('All Dates (Full History)');
  const [reportSearchQuery, setReportSearchQuery] = useState('');
  const activeReportConfig = useMemo(() => PRODUCTION_REPORT_CONFIGS.find(r => r.id === activeReportId) || PRODUCTION_REPORT_CONFIGS[0], [activeReportId]);
  const [reportVisibleColumns, setReportVisibleColumns] = useState(() => activeReportConfig.columns.map(c => c.key));

  useEffect(() => {
    setReportVisibleColumns(activeReportConfig.columns.map(c => c.key));
  }, [activeReportId]);

  // Real-time clock for dynamic greeting & timestamp display
  const [currentTime, setCurrentTime] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const greeting = getTimeBasedGreeting(currentTime);
  const formattedTime = formatTimestamp(currentTime);

  const navigateToTab = (tabId, extraParams = {}) => {
    setActiveTab(tabId);
    if (isEmbedded) {
      setSearchParams({ tab: tabId, ...extraParams });
    }
  };

  // Sync externalTab from SectionShell
  useEffect(() => {
    if (externalTab && externalTab !== 'overview' && externalTab !== 'dashboard') {
      setActiveTab(externalTab === 'orders' ? 'slips' : externalTab);
      if (externalTab === 'reports' && externalFilter && externalFilter !== 'ALL') {
        const ef = String(externalFilter).toLowerCase();
        if (PRODUCTION_REPORT_CONFIGS.some(r => r.id === ef)) {
          setActiveReportId(ef);
        }
      }
    }
  }, [externalTab, externalFilter]);

  // Sync externalFilter (e.g. CREATE_MRS from header button)
  useEffect(() => {
    if (externalFilter && String(externalFilter).startsWith('CREATE_MRS')) {
      setIsCreateMrsModalOpen(true);
    } else if (externalFilter) {
      const ef = String(externalFilter).toLowerCase();
      if (activeTab === 'slips') {
        setMrsSubSection(ef === 'all' ? 'all' : ef);
      } else if (activeTab === 'approvals') {
        setApprovalSubSection('pending-mrs');
      } else if (activeTab === 'reports') {
        if (PRODUCTION_REPORT_CONFIGS.some(r => r.id === ef)) {
          setActiveReportId(ef);
        }
      }
    }
  }, [externalFilter, activeTab]);

  // Global Escape key listener to close modals
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsCreateMoModalOpen(false);
        setEditMoModalData(null);
        setRejectMoModalData(null);
        setDeleteMoConfirmData(null);
        setViewMoModalData(null);
        setReevaluateMoModalData(null);
        setIsCreateMrsModalOpen(false);
        setIsIssueMrsModalOpen(false);
        setIsLogMoveModalOpen(false);
        setIsScrapModalOpen(false);
        setIsTestModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Store bindings
  const manufacturingOrders = useErpStore((s) => s.manufacturingOrders) || [];
  const jwManufacturingOrders = useErpStore((s) => s.jwManufacturingOrders) || [];
  const deletedManufacturingOrders = useErpStore((s) => s.deletedManufacturingOrders) || [];
  const materialRequisitions = useErpStore((s) => s.materialRequisitions) || [];
  const wipOperations = useErpStore((s) => s.wipOperations) || [];
  const assemblies = useErpStore((s) => s.assemblies) || [];
  const pumpTests = useErpStore((s) => s.pumpTests) || [];
  const finishedGoods = useErpStore((s) => s.finishedGoods) || [];
  const componentIdentities = useErpStore((s) => s.componentIdentities) || [];
  const items = useErpStore((s) => s.items) || [];
  const boms = useErpStore((s) => s.boms) || [];
  const racks = useErpStore((s) => s.racks) || [];
  const oaForecasts = useErpStore((s) => s.oaForecasts) || [];
  const salesOrders = useErpStore((s) => s.salesOrders) || [];
  const activeRole = useErpStore((s) => s.activeRole);
  const currentEmployee = useErpStore((s) => s.currentEmployee);

  // Role permissions
  const effectiveRole = (activeRole || currentEmployee?.role || 'PRODUCTION_PLANNER').replace(/_CREATOR/g, '_STAFF');
  const isManager = effectiveRole === 'PRODUCTION_MANAGER' || effectiveRole === 'PLANT_MANAGER' || effectiveRole === 'ADMIN' || effectiveRole === 'SUPER_ADMIN' || effectiveRole === 'CEO' || effectiveRole?.includes('MANAGER') || effectiveRole?.includes('LEAD');
  const isStaff = !isManager;
  const isPlannerOrManager =
    isManager ||
    effectiveRole === 'PRODUCTION_PLANNER' ||
    effectiveRole === 'MRP_PLANNER' ||
    effectiveRole === 'MRP_MANAGER' ||
    effectiveRole?.includes('PLANNER');

  // Store actions
  const createManufacturingOrder = useErpStore((s) => s.createManufacturingOrder);
  const approveManufacturingOrder = useErpStore((s) => s.approveManufacturingOrder);
  const advanceMoStage = useErpStore((s) => s.advanceMoStage);
  const rejectManufacturingOrder = useErpStore((s) => s.rejectManufacturingOrder);
  const resubmitManufacturingOrder = useErpStore((s) => s.resubmitManufacturingOrder);
  const updateManufacturingOrder = useErpStore((s) => s.updateManufacturingOrder);
  const deleteManufacturingOrder = useErpStore((s) => s.deleteManufacturingOrder);
  const createMaterialRequisitionSlip = useErpStore((s) => s.createMaterialRequisitionSlip);
  const createJwManufacturingOrder = useErpStore((s) => s.createJwManufacturingOrder);
  const approveMaterialRequisitionSlip = useErpStore((s) => s.approveMaterialRequisitionSlip);
  const advanceMrsStage = useErpStore((s) => s.advanceMrsStage);
  const advanceMrsComponentStage = useErpStore((s) => s.advanceMrsComponentStage);
  const deleteMaterialRequisitionSlip = useErpStore((s) => s.deleteMaterialRequisitionSlip);
  const issueMaterialRequisitionSlip = useErpStore((s) => s.issueMaterialRequisitionSlip);
  const logMachiningMove = useErpStore((s) => s.logMachiningMove);
  const scrapWipPiece = useErpStore((s) => s.scrapWipPiece);
  const completePumpAssembly = useErpStore((s) => s.completePumpAssembly);
  const recordPumpTestResult = useErpStore((s) => s.recordPumpTestResult);

  // Pending counts
  const pendingMos = useMemo(() => manufacturingOrders.filter(m => (m.status || '').toUpperCase() === 'PENDING_APPROVAL'), [manufacturingOrders]);
  const pendingMrs = useMemo(() => materialRequisitions.filter(s => (s.status || '').toUpperCase() === 'PENDING_APPROVAL'), [materialRequisitions]);
  const pendingMosCount = pendingMos.length;
  const pendingMrsCount = pendingMrs.length;
  const pendingTotalCount = pendingMosCount + pendingMrsCount;

  const rejectedMosCount = useMemo(() => manufacturingOrders.filter(m => (m.status || '').toUpperCase() === 'REJECTED').length, [manufacturingOrders]);
  const rejectedMrsCount = useMemo(() => materialRequisitions.filter(s => (s.status || '').toUpperCase() === 'REJECTED').length, [materialRequisitions]);
  const rejectedTotalCount = rejectedMosCount + rejectedMrsCount;

  const topRejectedProductionItems = useMemo(() => {
    return materialRequisitions
      .filter(m => (m.status || '').toUpperCase() === 'REJECTED')
      .map(m => ({
        type: 'MRS',
        id: m.id || m.slipNumber,
        code: m.slipNumber || m.id || 'MRS-REF',
        title: m.itemName || m.itemCode || 'Material Requisition Slip',
        subtitle: `Req Qty: ${m.requestedQuantity || 0}`,
        requestedBy: m.createdBy || 'Production Staff',
        remarks: m.rejectionReason || m.rejectionRemarks || m.remarks || 'Returned by manager for shortage/rack review',
        date: m.rejectedAt || m.rejectionDate || m.updatedAt || 'Recent',
        targetTab: 'slips'
      }))
      .slice(0, 5);
  }, [materialRequisitions]);

  // Forms
  const [moForm, setMoForm] = useState({
    productModel: 'Transformer Oil Pump Assembly',
    productCode: 'FT-1530-ASM',
    bomNumber: 'BOM-FT-1530',
    targetQuantity: 5,
    priority: 'High',
    startDate: new Date().toISOString().slice(0, 10),
    plannedCompletionDate: '2026-03-15',
    remarks: 'Scheduled production run for transformer oil pump assembly'
  });

  const [editMoForm, setEditMoForm] = useState({
    productModel: '',
    targetQuantity: 5,
    priority: 'Medium',
    startDate: '',
    plannedCompletionDate: '',
    remarks: ''
  });

  const [mrsForm, setMrsForm] = useState({
    oaNo: '',
    moNumber: '',
    customerName: '',
    itemCode: '',
    itemName: '',
    requestedQuantity: 1,
    uom: 'NOS',
    sourceRack: 'RCK-A-01',
    priority: 'High',
    remarks: 'Material Requisition Slip from confirmed Sales OA'
  });

  const [issueMrsForm, setIssueMrsForm] = useState({
    scannedSerialsText: 'FT26-FT-1530-CAS-0001, FT26-FT-1530-CAS-0002, FT26-FT-1530-CAS-0003, FT26-FT-1530-CAS-0004, FT26-FT-1530-CAS-0005, FT26-FT-1530-CAS-0006',
    rackLocation: 'RCK-A-01'
  });

  // Assembly Build Terminal state
  const [assemblyTerminal, setAssemblyTerminal] = useState({
    pumpSerial: 'PUMP-2026-SMP-0101',
    moNumber: 'MO-2026-0001',
    productModel: 'Transformer Oil Pump Assembly',
    productCode: 'FT-1530-ASM',
    shaftSerial: 'FT26-FT-1530-SHA-0001',
    impellerSerial: 'FT26-FT-1530-IMP-0001',
    casingSerial: 'FT26-FT-1530-CAS-0001'
  });

  // Test form state
  const [testForm, setTestForm] = useState({
    pumpSerial: 'PUMP-2026-SMP-0101',
    moNumber: 'MO-2026-0001',
    flowRate: 12.2,
    head: 28.6,
    current: 4.5,
    hydrostaticPressure: 16,
    hydrostaticResult: 'PASS',
    vibrationMmSec: 1.2,
    result: 'PASS',
    remarks: 'Duty point verified. Conforms to ISO 9906 Grade 2B standards.'
  });

  // WIP Move form state
  const [wipMoveForm, setWipMoveForm] = useState({
    pieceSerial: 'FT26-FT-1530-IMP-0001',
    itemCode: 'FT-1530-IMP',
    fromOp: 'Machining Final Bore',
    toOp: 'Dynamic Balancing',
    machineId: 'CNC-BAL-02',
    operator: 'Ramesh Balancer',
    remarks: 'Fine dynamic balancing on Schenck balancing machine.'
  });

  // Scrap form state
  const [scrapForm, setScrapForm] = useState({
    pieceSerial: 'FT26-FT-1530-IMP-0004',
    scrapCode: 'SCRAP-TOL-01',
    reason: 'Keyway slot width oversize by 0.12mm. Exceeds tolerance limit.',
    approvedBy: 'Suresh Patil (Plant Manager)'
  });

  // Handlers
  const handleCreateMo = (e) => {
    e.preventDefault();
    try {
      const mo = createManufacturingOrder(moForm);
      setFeedback({ 
        type: 'success', 
        text: isManager 
          ? `Manufacturing Order ${mo.moNumber} created and authorized for production floor!` 
          : `Manufacturing Order ${mo.moNumber} created successfully! Status: PENDING_APPROVAL. Waiting for Manager authorization.` 
      });
      setIsCreateMoModalOpen(false);
      setMoForm({
        productModel: 'Centrifugal Process Pump CP-100',
        productCode: 'FT-CP-100',
        bomNumber: 'BOM-CP-100',
        targetQuantity: 5,
        priority: 'High',
        startDate: new Date().toISOString().slice(0, 10),
        plannedCompletionDate: '2026-03-15',
        remarks: 'Scheduled production run for pump assembly'
      });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleDownloadMo = (mo) => {
    try {
      const rows = [
        ['Manufacturing Order', mo.moNumber],
        ['Requisition No', mo.requisitionNo || '—'],
        ['Product Model', mo.productModel],
        ['Product Assembly Code', mo.productCode],
        ['BOM Reference', mo.bomNumber || '—'],
        ['Target Quantity', `${mo.targetQuantity} Units`],
        ['Completed Quantity', `${mo.completedQuantity || 0} Built`],
        ['Priority', mo.priority || 'Medium'],
        ['Status', mo.status],
        ['Start Date', mo.startDate || '—'],
        ['Planned Target Date', mo.plannedCompletionDate || '—'],
        ['Submitted By', mo.createdBy || 'Production Staff'],
        ['Approved By', mo.approvedBy || 'Pending Manager Authorization'],
        ['Remarks', mo.remarks || '—']
      ];
      const csvContent = 'data:text/csv;charset=utf-8,' + rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute('download', `${mo.moNumber}_production_traveler.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setFeedback({ type: 'success', text: `Downloaded MO Traveler for ${mo.moNumber}` });
    } catch (err) {
      setFeedback({ type: 'error', text: 'Failed to download MO traveler: ' + err.message });
    }
  };

  const handleApproveMo = (moId) => {
    try {
      approveManufacturingOrder(moId, currentEmployee);
      setFeedback({ type: 'success', text: `Manufacturing Order ${moId} approved and authorized for production floor!` });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleRejectMo = () => {
    if (!rejectMoModalData) return;
    try {
      rejectManufacturingOrder(rejectMoModalData.id || rejectMoModalData.moNumber, moRejectionReasonInput.trim() || 'Rejected by Manager', currentEmployee);
      setFeedback({ type: 'success', text: `Manufacturing Order ${rejectMoModalData.moNumber} rejected and sent back with remarks.` });
      setRejectMoModalData(null);
      setMoRejectionReasonInput('');
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleOpenReevaluateMo = (mo) => {
    setReevaluateMoModalData(mo);
    setReevaluateForm({
      productModel: mo.productModel || '',
      targetQuantity: mo.targetQuantity || 5,
      priority: mo.priority || 'Medium',
      startDate: mo.startDate || '',
      plannedCompletionDate: mo.plannedCompletionDate || '',
      remarks: mo.remarks || '',
      notes: ''
    });
  };

  const handleConfirmReevaluateMo = (e) => {
    e.preventDefault();
    if (!reevaluateMoModalData) return;
    try {
      resubmitManufacturingOrder(
        reevaluateMoModalData.id || reevaluateMoModalData.moNumber,
        {
          productModel: reevaluateForm.productModel,
          targetQuantity: Number(reevaluateForm.targetQuantity),
          priority: reevaluateForm.priority,
          startDate: reevaluateForm.startDate,
          plannedCompletionDate: reevaluateForm.plannedCompletionDate,
          remarks: reevaluateForm.remarks
        },
        currentEmployee,
        reevaluateForm.notes.trim() || 'Rectified parameters and resubmitted for manager authorization.'
      );
      setFeedback({
        type: 'success',
        text: `MO ${reevaluateMoModalData.moNumber} re-evaluated & resubmitted for Manager approval!`
      });
      setReevaluateMoModalData(null);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleOpenEditMo = (mo) => {
    setEditMoModalData(mo);
    setEditMoForm({
      productModel: mo.productModel || '',
      targetQuantity: mo.targetQuantity || 5,
      priority: mo.priority || 'Medium',
      startDate: mo.startDate || '',
      plannedCompletionDate: mo.plannedCompletionDate || '',
      remarks: mo.remarks || ''
    });
  };

  const handleSaveEditMo = (e) => {
    e.preventDefault();
    if (!editMoModalData) return;
    try {
      updateManufacturingOrder(editMoModalData.id || editMoModalData.moNumber, editMoForm);
      setFeedback({ type: 'success', text: `Manufacturing Order ${editMoModalData.moNumber} updated successfully by Manager!` });
      setEditMoModalData(null);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleDeleteMo = () => {
    if (!deleteMoConfirmData) return;
    try {
      deleteManufacturingOrder(deleteMoConfirmData.id || deleteMoConfirmData.moNumber, 'Voided by Manager');
      setFeedback({ type: 'success', text: `Manufacturing Order ${deleteMoConfirmData.moNumber} removed by Manager.` });
      setDeleteMoConfirmData(null);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleCreateMrs = (e) => {
    e.preventDefault();
    try {
      const mrs = createMaterialRequisitionSlip(mrsForm);
      setFeedback({ 
        type: 'success', 
        text: isManager 
          ? `MRS Slip ${mrs.slipNumber} created and ready for sign-off!`
          : `MRS Slip ${mrs.slipNumber} submitted! Status: PENDING_APPROVAL. Waiting for Manager sign-off.` 
      });
      setIsCreateMrsModalOpen(false);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleApproveMrs = (slipId) => {
    try {
      approveMaterialRequisitionSlip(slipId, currentEmployee);
      setFeedback({ type: 'success', text: `MRS Slip ${slipId} approved! Production Stages (1–8) are now unlocked and Stores can issue OKST.` });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleDeleteMrs = (slipId) => {
    if (!window.confirm(`Void Material Requisition Slip ${slipId}?`)) return;
    try {
      deleteMaterialRequisitionSlip(slipId);
      setFeedback({ type: 'success', text: `MRS Slip ${slipId} voided successfully.` });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleIssueMrs = (e) => {
    e.preventDefault();
    if (!selectedMrsForIssue) return;
    try {
      const serials = issueMrsForm.scannedSerialsText.split(',').map(s => s.trim()).filter(Boolean);
      const res = issueMaterialRequisitionSlip({
        slipId: selectedMrsForIssue.id || selectedMrsForIssue.slipNumber,
        mrsId: selectedMrsForIssue.slipNumber || selectedMrsForIssue.id,
        issuedSerials: serials,
        scannedSerials: serials,
        rackScanned: issueMrsForm.rackLocation,
        rackLocation: issueMrsForm.rackLocation
      });
      setFeedback({
        type: 'success',
        text: `MRS ${res.slipNumber || selectedMrsForIssue.slipNumber} ISSUED! ${serials.length} component piece serials deducted from Stores Inventory.`
      });
      setSelectedMrsForIssue(null);
      setIsIssueMrsModalOpen(false);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleCompleteAssembly = (e) => {
    e.preventDefault();
    try {
      const res = completePumpAssembly({
        moNumber: assemblyTerminal.moNumber,
        pumpSerial: assemblyTerminal.pumpSerial,
        scannedComponents: [
          { itemCode: 'FT-1530-SHA', serial: assemblyTerminal.shaftSerial },
          { itemCode: 'FT-1530-IMP', serial: assemblyTerminal.impellerSerial },
          { itemCode: 'FT-1530-CAS', serial: assemblyTerminal.casingSerial }
        ]
      });
      setFeedback({
        type: 'success',
        text: `Pump ${res.pumpSerial} build completed! 100% components locked. Staged for performance testing.`
      });
      setAssemblyTerminal({
        ...assemblyTerminal,
        pumpSerial: `PUMP-2026-SMP-${String(Date.now()).slice(-4)}`,
        shaftSerial: '',
        impellerSerial: '',
        casingSerial: ''
      });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleLogMove = (e) => {
    e.preventDefault();
    try {
      const move = logMachiningMove(wipMoveForm);
      setFeedback({ type: 'success', text: `Operation move logged: ${move.pieceSerial} completed ${move.operation} on ${move.machineId}.` });
      setIsLogMoveModalOpen(false);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleScrapPiece = (e) => {
    e.preventDefault();
    try {
      const res = scrapWipPiece(scrapForm);
      setFeedback({
        type: 'success',
        text: `Piece ${res.pieceSerial} authorized for scrap! Moved to Red Bin RED-BIN-01 with Stop Flag.`
      });
      setIsScrapModalOpen(false);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleRecordTest = (e) => {
    e.preventDefault();
    try {
      const isPass = testForm.result === 'PASS';
      const test = recordPumpTestResult({
        pumpSerial: testForm.pumpSerial,
        moNumber: testForm.moNumber,
        parameters: {
          flowRate: Number(testForm.flowRate),
          head: Number(testForm.head),
          current: Number(testForm.current),
          hydrostaticPressure: Number(testForm.hydrostaticPressure),
          hydrostaticResult: testForm.hydrostaticResult,
          vibrationMmSec: Number(testForm.vibrationMmSec)
        },
        result: testForm.result,
        remarks: testForm.remarks
      });

      setFeedback({
        type: 'success',
        text: `Test Report ${test.testReportNumber} saved! Result: ${test.result}. ${isPass ? 'Pump transferred to Finished Goods Rack (FG-RACK-01).' : 'Pump staged in Quality Hold.'}`
      });
      setIsTestModalOpen(false);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  // Filtered MO list
  const filteredMos = useMemo(() => {
    let list = moSubSection === 'deleted' ? deletedManufacturingOrders : manufacturingOrders;
    if (moSubSection === 'pending') {
      list = list.filter(m => (m.status || '').toUpperCase() === 'PENDING_APPROVAL');
    } else if (moSubSection === 'approved') {
      list = list.filter(m => (m.status || '').toUpperCase() === 'APPROVED');
    } else if (moSubSection === 'in_progress') {
      list = list.filter(m => (m.status || '').toUpperCase() === 'IN_PROGRESS' || (m.status || '').toUpperCase() === 'RELEASED');
    } else if (moSubSection === 'completed') {
      list = list.filter(m => (m.status || '').toUpperCase() === 'COMPLETED');
    } else if (moSubSection === 'rejected') {
      list = list.filter(m => (m.status || '').toUpperCase() === 'REJECTED');
    } else if (moSubSection === 'draft') {
      list = list.filter(m => (m.status || '').toUpperCase() === 'DRAFT');
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(m => 
        (m.moNumber || '').toLowerCase().includes(q) ||
        (m.requisitionNo || '').toLowerCase().includes(q) ||
        (m.productModel || '').toLowerCase().includes(q) ||
        (m.productCode || '').toLowerCase().includes(q) ||
        (m.createdBy || '').toLowerCase().includes(q)
      );
    }
    return list;
  }, [manufacturingOrders, moSubSection, searchQuery]);

  // Filtered MRS list
  const filteredMrs = useMemo(() => {
    let list = materialRequisitions;
    if (mrsSubSection === 'pending') {
      list = list.filter(s => (s.status || '').toUpperCase() === 'PENDING_APPROVAL');
    } else if (mrsSubSection === 'approved') {
      list = list.filter(s => (s.status || '').toUpperCase() === 'APPROVED');
    } else if (mrsSubSection === 'issued') {
      list = list.filter(s => (s.status || '').toUpperCase() === 'ISSUED');
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(s => 
        (s.slipNumber || '').toLowerCase().includes(q) ||
        (s.moNumber || '').toLowerCase().includes(q) ||
        (s.itemCode || '').toLowerCase().includes(q) ||
        (s.itemName || '').toLowerCase().includes(q)
      );
    }
    return list;
  }, [materialRequisitions, mrsSubSection, searchQuery]);

  // Generated Report Rows
  const reportRows = useMemo(() => {
    const bounds = parseDateRangeString(reportDateRange);
    let rows = [];

    if (activeReportId === 'manufacturing_orders') {
      rows = manufacturingOrders.map(m => ({
        moNumber: m.moNumber,
        requisitionNo: m.requisitionNo || '—',
        productModel: m.productModel,
        productCode: m.productCode,
        targetQuantity: m.targetQuantity,
        completedQuantity: m.completedQuantity || 0,
        status: m.status,
        priority: m.priority || 'Medium',
        startDate: m.startDate || '—',
        plannedCompletionDate: m.plannedCompletionDate || '—',
        createdBy: m.createdBy || 'Production Planner',
        approvedBy: m.approvedBy || 'Pending'
      }));
    } else if (activeReportId === 'bom_readiness') {
      const stateNow = useErpStore.getState();
      const invSnapshot = computeInventorySnapshot(stateNow);
      const bomsList = stateNow.boms || [];
      const itemsList = stateNow.items || [];

      rows = [];
      manufacturingOrders.forEach(mo => {
        const targetQty = Math.max(1, Number(mo.targetQuantity) || 1);
        const { bom } = (mo.bomSnapshot && mo.bomSnapshot.length > 0)
          ? { bom: { components: mo.bomSnapshot, baseQuantity: 1 } }
          : selectEffectiveBom(mo.productCode, mo.startDate, bomsList, mo.bomNumber || mo.bomId);
        const bomComps = (bom?.components && bom.components.length > 0)
          ? bom.components
          : (mo.items && mo.items.length > 0 ? mo.items : []);

        bomComps.forEach(comp => {
          const code = (comp.itemCode || comp.code || '').toUpperCase();
          if (!code) return;
          const itemObj = itemsList.find(i => (i.code || i.item_code || '').toUpperCase() === code);
          const qtyPerPump = Number(comp.quantity ?? comp.qtyPerBom ?? 1) / Math.max(1, Number(bom?.baseQuantity || 1));
          const scrapPct = Number(comp.scrapPct ?? comp.scrapPercentage ?? 0);
          const reqQty = Math.ceil((targetQty * qtyPerPump) / (1 - Math.min(0.95, scrapPct / 100)));
          const bucket = invSnapshot.byItem[code];
          const stockOnHand = bucket ? bucket.netUsableStock : 0;
          const shortage = Math.max(0, reqQty - stockOnHand);
          const isReady = shortage === 0;

          rows.push({
            moNumber: mo.moNumber,
            productModel: mo.productModel,
            componentCode: code,
            componentName: comp.itemName || comp.name || itemObj?.name || code,
            requiredQty: reqQty,
            stockOnHand,
            shortageQty: shortage,
            readinessState: isReady ? 'READY (100%)' : (stockOnHand > 0 ? 'PARTIAL (Shortage)' : 'CRITICAL (Out of Stock)'),
            rackLocation: itemObj?.defaultRack || itemObj?.assignedRack || 'STORES_RACK',
            sourcingAction: shortage > 0 ? `MRP Proposal (${shortage} Shortage)` : 'Ready for Floor Issue'
          });
        });
      });
    } else if (activeReportId === 'mrs_slips') {
      rows = materialRequisitions.map(s => ({
        slipNumber: s.slipNumber,
        moNumber: s.moNumber,
        itemCode: s.itemCode,
        itemName: s.itemName,
        requestedQuantity: s.requestedQuantity,
        issuedQuantity: s.issuedQuantity || 0,
        sourceRack: s.sourceRack || 'RCK-A-01',
        status: s.status,
        priority: s.priority || 'Medium',
        createdBy: s.createdBy || 'Production Staff',
        createdAt: (s.createdAt || '').slice(0, 10) || '—'
      }));
    } else if (activeReportId === 'wip_moves') {
      rows = wipOperations.map((w, idx) => ({
        moveId: w.moveId || `MOV-${idx + 1}`,
        pieceSerial: w.pieceSerial,
        itemCode: w.itemCode,
        fromOp: w.fromOp,
        toOp: w.toOp,
        machineId: w.machineId,
        operator: w.operator,
        timestamp: (w.timestamp || '').slice(0, 19).replace('T', ' ')
      }));
    } else if (activeReportId === 'assembly_tests') {
      rows = pumpTests.map(t => ({
        testReportNumber: t.testReportNumber,
        pumpSerial: t.pumpSerial,
        moNumber: t.moNumber,
        flowRate: t.parameters?.flowRate ?? '—',
        head: t.parameters?.head ?? '—',
        current: t.parameters?.current ?? '—',
        hydrostaticPressure: t.parameters?.hydrostaticPressure ?? '—',
        result: t.result,
        testedAt: (t.testedAt || '').slice(0, 10)
      }));
    }

    if (reportSearchQuery.trim()) {
      const q = reportSearchQuery.toLowerCase().trim();
      rows = rows.filter(r => Object.values(r).some(val => String(val ?? '').toLowerCase().includes(q)));
    }

    return rows;
  }, [activeReportId, reportDateRange, reportSearchQuery, manufacturingOrders, materialRequisitions, wipOperations, pumpTests, componentIdentities]);

  const handleExportCsv = () => {
    if (!reportRows.length) {
      alert('No records available to export.');
      return;
    }
    const colsToExport = activeReportConfig.columns.filter(c => reportVisibleColumns.includes(c.key));
    const meta = {
      title: activeReportConfig.title,
      department: 'PRODUCTION & SHOP FLOOR',
      dateRange: reportDateRange,
      generatedBy: `${currentEmployee?.name || 'Production User'} (${effectiveRole})`
    };
    exportTableToExcel(activeReportConfig.filename || 'production_report', colsToExport, reportRows, meta);
    setFeedback({
      type: 'success',
      text: `Exported ${reportRows.length} records successfully as CSV / Excel.`
    });
  };

  // Standalone Navigation items
  const approvedMrsBadgeCount = materialRequisitions.filter((s) => ['APPROVED', 'ISSUED'].includes(String(s.status || '').toUpperCase())).length;
  const NAV_ITEMS = [
    { id: 'overview', label: 'Overview', icon: LayoutGrid },
    { id: 'approvals', label: 'Approval Queue', icon: ShieldCheck, badge: pendingMrsCount },
    { id: 'slips', label: 'Material Requisitions (MRS)', icon: FileSpreadsheet, badge: materialRequisitions.length },
    { id: 'issue_jobwork', label: 'Create Job Work', icon: Truck, badge: jwManufacturingOrders.length },
    { id: 'stages', label: 'Track OA Status', icon: Layers, badge: approvedMrsBadgeCount },
    { id: 'wip', label: 'Machining & WIP Moves', icon: Cog },
    { id: 'assembly', label: 'Pump Assembly Build', icon: Wrench },
    { id: 'tests', label: 'Performance Testing', icon: Gauge },
    { id: 'reports', label: 'Production Reports', icon: FileSpreadsheet }
  ];

  return (
    <div className={isEmbedded ? "space-y-6" : "min-h-screen bg-[#F4F4F4] pb-24"}>
      {/* Finsera Breadcrumb (Standalone mode) */}
      {!isEmbedded && (
        <FinseraBreadcrumb
          department="Production & Shop Floor"
          title="Material Requisitions (MRS) & 8-Stage Production Tracking"
          actionLabel="+ Create MRS"
          onAction={() => setIsCreateMrsModalOpen(true)}
          onOpenScanner={onOpenScanner}
          onOpenTestGuide={onOpenTestGuide}
          onOpenBackupModal={onOpenBackupModal}
        />
      )}

      {/* Standalone Navigation Tabs */}
      {!isEmbedded && (
        <div className="max-w-[1720px] mx-auto px-4 sm:px-8">
          <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-gray-200">
            {NAV_ITEMS.map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => navigateToTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-[#272727] text-white shadow-sm'
                      : 'bg-white text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                  {tab.badge > 0 && (
                    <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
                      tab.id === 'approvals' 
                        ? 'bg-amber-500 text-white' 
                        : (activeTab === tab.id ? 'bg-white/20 text-white' : 'bg-gray-200 text-gray-700')
                    }`}>
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className={isEmbedded ? "space-y-6" : "max-w-[1720px] mx-auto px-4 sm:px-8 space-y-6"}>
        {/* Feedback Alert */}
        {feedback && (
          <div className={`p-4 rounded-2xl flex items-center justify-between shadow-xs ${
            feedback.type === 'error' ? 'bg-rose-50 text-rose-800 border border-rose-200' : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
          }`}>
            <div className="flex items-center gap-2.5 text-xs font-semibold">
              {feedback.type === 'error' ? <AlertCircle className="w-4 h-4 text-rose-600" /> : <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
              <span>{feedback.text}</span>
            </div>
            <button onClick={() => setFeedback(null)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB: OVERVIEW (GREETING & LIVE TIMESTAMP)                */}
        {/* ======================================================== */}
        {activeTab === 'overview' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Dynamic Greeting & Live Clock Banner */}
            <div className="bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 text-white rounded-[28px] p-6 sm:p-8 shadow-xl relative overflow-hidden">
              <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="px-3 py-1 rounded-full bg-purple-500/20 text-purple-200 border border-purple-400/30 text-xs font-bold tracking-wide uppercase">
                      🏭 Flowtech Shop Floor & Production
                    </span>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold border ${
                      isManager 
                        ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/30' 
                        : 'bg-blue-500/20 text-blue-200 border-blue-400/30'
                    }`}>
                      {isManager ? 'Production Manager Authorized' : 'Production Planner'}
                    </span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                    {greeting}, {currentEmployee?.name || (isManager ? 'Production Lead' : 'Production Planner')} 👋
                  </h2>
                  <p className="text-sm text-purple-200/80 mt-1 max-w-2xl">
                    Pump assembly scheduling, BOM component readiness verification, and shop floor execution command center.
                  </p>
                </div>

                <div className="flex flex-col sm:items-end justify-center bg-white/10 backdrop-blur-md px-5 py-3.5 rounded-2xl border border-white/10 shadow-inner">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-purple-200">Live Production Clock</span>
                  <div className="flex items-center gap-2 text-xl font-black font-mono tracking-tight text-white mt-0.5">
                    <Clock className="w-4 h-4 text-emerald-400 animate-pulse" />
                    <span>{formattedTime}</span>
                  </div>
                  <span className="text-[11px] text-purple-200/70 mt-0.5">Bangalore Manufacturing Plant</span>
                </div>
              </div>
            </div>

            {/* Manager: Pending MRS Approvals Alert Banner */}
            {isManager && pendingMrsCount > 0 && (
              <div className="p-4 sm:p-5 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-sm">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-bold text-amber-950">
                      {pendingMrsCount} MRS Slip{pendingMrsCount > 1 ? 's' : ''} Awaiting Production Manager Approval
                    </h4>
                    <p className="text-xs text-amber-700 mt-0.5">
                      Approve pending MRS slips to unlock the 8 Production Stages and release OKST issue from Stores.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => navigateToTab('approvals')}
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-full text-xs font-bold transition-all shadow-sm active:scale-95 cursor-pointer flex items-center gap-1.5 shrink-0 self-start sm:self-auto"
                >
                  <span>Review Pending MRS</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Planner: Rejected MRS Slips Alert Banner */}
            {!isManager && rejectedMrsCount > 0 && (
              <div className="p-4 sm:p-5 rounded-2xl bg-rose-50 border border-rose-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-rose-500 text-white flex items-center justify-center shrink-0 shadow-sm">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-bold text-rose-950">
                      Action Required: {rejectedMrsCount} Rejected MRS Slip{rejectedMrsCount > 1 ? 's' : ''}
                    </h4>
                    <p className="text-xs text-rose-700 mt-0.5">
                      Production Manager returned {rejectedMrsCount} MRS slip{rejectedMrsCount !== 1 ? 's' : ''} with audit remarks for review.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => navigateToTab('slips')}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-full text-xs font-bold transition-all shadow-sm active:scale-95 cursor-pointer flex items-center gap-1.5 shrink-0 self-start sm:self-auto"
                >
                  <span>Review Rejected MRS</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Production Planner Indicator: ONLY CEO-Approved Sales OAs & FG Stock Readiness */}
            {(() => {
              const isCeoApprovedSo = (s) => {
                const st = String(s.status || '').toUpperCase();
                return ['CONFIRMED', 'APPROVED', 'PARTIALLY DISPATCHED', 'COMPLETED', 'OPEN'].includes(st) ||
                  String(s.oa_status || '').toUpperCase().includes('ACKNOWLEDGED');
              };
              const approvedOas = salesOrders.filter(isCeoApprovedSo);
              const pendingOasCount = salesOrders.filter((s) => ['DRAFT', 'PENDING_APPROVAL', 'PENDING APPROVAL'].includes(String(s.status || '').toUpperCase())).length;
              const fmtDate = (iso) => {
                if (!iso) return '—';
                const d = new Date(iso);
                return Number.isNaN(d.getTime()) ? String(iso).slice(0, 10) : d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
              };
              if (approvedOas.length === 0 && pendingOasCount === 0) return null;
              return (
              <div className="bg-white rounded-[24px] border border-gray-200 p-5 shadow-xs space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 block">
                      CEO-Approved Sales OAs → Production Planner
                    </span>
                    <h3 className="text-sm font-extrabold text-gray-900">
                      Approved Order Acknowledgements (OA) &amp; Current FG Stock Readiness
                    </h3>
                    {pendingOasCount > 0 && (
                      <p className="text-[11px] text-amber-700 font-semibold mt-0.5">
                        {pendingOasCount} Sales OA(s) awaiting CEO approval (hidden from Production Planner until approved).
                      </p>
                    )}
                  </div>
                  {effectiveRole !== 'PRODUCTION_MANAGER' && (
                    <button
                      type="button"
                      onClick={() => navigateToTab('mrp_run')}
                      className="px-4 py-2 rounded-full bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer self-start sm:self-auto"
                    >
                      <Activity className="w-3.5 h-3.5" />
                      <span>Open MRP Run &amp; Select OA</span>
                    </button>
                  )}
                </div>
                <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-gray-50 border-b border-gray-200 text-[10px] uppercase text-gray-600">
                      <tr>
                        <th className="py-2.5 px-3 font-bold">OA / SO #</th>
                        <th className="py-2.5 px-3 font-bold">Customer &amp; CEO Sign-Off Date</th>
                        <th className="py-2.5 px-3 font-bold">FG Item</th>
                        <th className="py-2.5 px-3 text-right font-bold">OA Qty</th>
                        <th className="py-2.5 px-3 text-right font-bold">Current FG Stock</th>
                        <th className="py-2.5 px-3 text-right font-bold">Net FG Needed</th>
                        <th className="py-2.5 px-3 font-bold">CEO-Approved Date(s)</th>
                        {effectiveRole !== 'PRODUCTION_MANAGER' && <th className="py-2.5 px-3 text-right font-bold">Action</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 bg-white">
                      {approvedOas.length === 0 ? (
                        <tr>
                          <td colSpan={effectiveRole !== 'PRODUCTION_MANAGER' ? 8 : 7} className="py-8 text-center text-gray-400">
                            No CEO-approved OAs available yet.
                          </td>
                        </tr>
                      ) : approvedOas
                        .slice(0, 8)
                        .map((so) => {
                          const oaNo = so.oa_no || so.oaNumber || so.so_no;
                          const fgCode = so.item_code || so.productCode || 'FT-1530-ASM';
                          const fgItem = items.find((i) => (i.code || i.item_code) === fgCode);
                          const fgOkst = Number(fgItem?.currentStock ?? 0);
                          const oaQty = Number(so.orderedQuantity || so.qty || 0);
                          const netNeeded = Math.max(0, oaQty - fgOkst);
                          const oaDates = oaForecasts
                            .filter((f) => f.oaNo === oaNo && String(f.approvalStatus || f.status || '').toUpperCase() === 'APPROVED')
                            .sort((a, b) => String(a.date).localeCompare(String(b.date)));
                          const fcPending = String(so.forecastStatus || '').toUpperCase() === 'PENDING_CEO_APPROVAL';
                          const ceoApprovedDate = fmtDate(so.approved_at || so.forecastApprovedAt || so.oa_date || so.order_date);
                          return (
                            <tr key={so.so_no || so.id} className="bg-white hover:bg-gray-50">
                              <td className="py-2.5 px-3 font-mono font-bold text-indigo-800">{oaNo}</td>
                              <td className="py-2.5 px-3">
                                <div className="font-semibold text-gray-900">{so.customerName || so.customer_name}</div>
                                <span className="inline-block mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                                  CEO Approved · {ceoApprovedDate}
                                </span>
                              </td>
                              <td className="py-2.5 px-3 font-mono text-purple-800">
                                {fgCode}
                                <div className="font-sans text-[11px] text-gray-500">{so.productModel || fgItem?.name || ''}</div>
                              </td>
                              <td className="py-2.5 px-3 text-right font-mono font-bold text-gray-900">{oaQty} Nos</td>
                              <td className="py-2.5 px-3 text-right font-mono font-bold text-emerald-700">{fgOkst} Nos</td>
                              <td className="py-2.5 px-3 text-right font-mono font-extrabold">
                                <span className={netNeeded > 0 ? 'text-rose-700' : 'text-emerald-700'}>
                                  {netNeeded > 0 ? `${netNeeded} Nos` : '0 (Stock OK)'}
                                </span>
                              </td>
                              <td className="py-2.5 px-3 font-mono text-[11px] text-gray-700">
                                {oaDates.length > 0
                                  ? oaDates.slice(0, 3).map((d) => `${d.date} (${d.qty})`).join(', ')
                                  : fcPending
                                  ? <span className="text-amber-700 font-sans font-bold">Forecast Awaiting CEO Approval</span>
                                  : (so.delivery_date || '—')}
                              </td>
                                {effectiveRole !== 'PRODUCTION_MANAGER' && (
                                <td className="py-2.5 px-3 text-right whitespace-nowrap">
                                  <div className="inline-flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setMrsForm({
                                          oaNo,
                                          moNumber: oaNo,
                                          customerName: so.customerName || so.customer_name || '',
                                          itemCode: fgCode,
                                          itemName: so.productModel || fgItem?.name || fgCode,
                                          requestedQuantity: Math.max(1, netNeeded || oaQty || 1),
                                          uom: fgItem?.uom || 'NOS',
                                          sourceRack: 'RCK-A-01',
                                          priority: 'High',
                                          remarks: `Material Requisition for confirmed OA ${oaNo} (${so.customerName || so.customer_name || ''})`
                                        });
                                        setIsCreateMrsModalOpen(true);
                                      }}
                                      className="px-3 py-1 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-bold cursor-pointer"
                                    >
                                      Create MRS
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => navigateToTab('mrp_run', { oaNo })}
                                      className="px-3 py-1 rounded-full bg-purple-700 hover:bg-purple-800 text-white text-[11px] font-bold cursor-pointer"
                                    >
                                      Run MRP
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
              </div>
              );
            })()}

            {/* Operational Metrics Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div 
                onClick={() => navigateToTab('slips')}
                className="bg-white p-5 rounded-2xl border border-gray-200 shadow-finsera hover:border-purple-300 transition-all cursor-pointer group"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Material Requisitions (MRS)</span>
                  <FileSpreadsheet className="w-4 h-4 text-gray-400 group-hover:text-purple-600 transition-colors" />
                </div>
                <div className="text-2xl font-black font-mono text-gray-900 mt-1">{materialRequisitions.length} MRS</div>
                <div className="text-xs text-gray-500 mt-1">Direct MRS workflow (no MO)</div>
              </div>

              <div 
                onClick={() => navigateToTab('approvals')}
                className="bg-white p-5 rounded-2xl border border-amber-200 shadow-finsera bg-amber-50/20 hover:border-amber-300 transition-all cursor-pointer group"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700">Pending Manager Sign-Off</span>
                  <Clock className="w-4 h-4 text-amber-600 animate-spin" />
                </div>
                <div className="text-2xl font-black font-mono text-amber-800 mt-1">{pendingMrsCount} Pending</div>
                <div className="text-xs text-amber-700 mt-1 font-semibold">MRS awaiting approval</div>
              </div>

              <div 
                onClick={() => navigateToTab('stages')}
                className="bg-white p-5 rounded-2xl border border-blue-200 shadow-finsera bg-blue-50/20 hover:border-blue-300 transition-all cursor-pointer group"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700">Track OA Status</span>
                  <Layers className="w-4 h-4 text-blue-600" />
                </div>
                <div className="text-2xl font-black font-mono text-blue-800 mt-1">
                  {approvedMrsBadgeCount} Unlocked
                </div>
                <div className="text-xs text-blue-600 mt-1 font-semibold">Approved MRS across Stages 1–8</div>
              </div>

              <div 
                onClick={() => navigateToTab('wip')}
                className="bg-white p-5 rounded-2xl border border-emerald-200 shadow-finsera bg-emerald-50/20 hover:border-emerald-300 transition-all cursor-pointer group"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">Shop Floor WIP &amp; Moves</span>
                  <Cog className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="text-2xl font-black font-mono text-emerald-800 mt-1">
                  {wipOperations.length} Moves
                </div>
                <div className="text-xs text-emerald-700 mt-1 font-semibold">Active workstation logs</div>
              </div>
            </div>

            {/* Quick Actions Grid */}
            <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-4">
              <h3 className="text-base font-bold text-gray-900">Production Operational Quick Actions</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <button
                  type="button"
                  onClick={() => setIsCreateMrsModalOpen(true)}
                  className="p-4 rounded-2xl bg-purple-50 hover:bg-purple-100 border border-purple-200 text-purple-900 text-left transition-all active:scale-95 cursor-pointer flex flex-col justify-between h-28"
                >
                  <Plus className="w-5 h-5 text-purple-600" />
                  <div>
                    <div className="font-bold text-xs">+ New MRS</div>
                    <div className="text-[10px] text-purple-700/80 mt-0.5">Submit for Manager approval</div>
                  </div>
                </button>

                {isManager ? (
                  <button
                    type="button"
                    onClick={() => navigateToTab('approvals')}
                    className="p-4 rounded-2xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 text-left transition-all active:scale-95 cursor-pointer flex flex-col justify-between h-28"
                  >
                    <ShieldCheck className="w-5 h-5 text-amber-600" />
                    <div>
                      <div className="font-bold text-xs">Approval Queue</div>
                      <div className="text-[10px] text-amber-700/80 mt-0.5">{pendingMrsCount} MRS awaiting sign-off</div>
                    </div>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => navigateToTab('mrp_run')}
                    className="p-4 rounded-2xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 text-left transition-all active:scale-95 cursor-pointer flex flex-col justify-between h-28"
                  >
                    <Activity className="w-5 h-5 text-amber-600" />
                    <div>
                      <div className="font-bold text-xs">Run MRP</div>
                      <div className="text-[10px] text-amber-700/80 mt-0.5">Plan shortages &amp; proposals</div>
                    </div>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => navigateToTab('stages')}
                  className="p-4 rounded-2xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-900 text-left transition-all active:scale-95 cursor-pointer flex flex-col justify-between h-28"
                >
                  <Layers className="w-5 h-5 text-blue-600" />
                  <div>
                    <div className="font-bold text-xs">Track OA Status</div>
                    <div className="text-[10px] text-blue-700/80 mt-0.5">Stages 1–8 (Approved MRS)</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => navigateToTab('reports')}
                  className="p-4 rounded-2xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 text-left transition-all active:scale-95 cursor-pointer flex flex-col justify-between h-28"
                >
                  <Download className="w-5 h-5 text-emerald-600" />
                  <div>
                    <div className="font-bold text-xs">Production Reports</div>
                    <div className="text-[10px] text-emerald-700/80 mt-0.5">CSV &amp; Excel exports</div>
                  </div>
                </button>
              </div>
            </div>

            {/* Manager Exception Tracking: Top 5 Rejected MRS Slips */}
            {isManager && (
              <div className="bg-white rounded-[28px] border border-rose-200/80 p-6 shadow-finsera space-y-3">
                <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center font-bold text-xs shrink-0 border border-rose-200">
                      5
                    </div>
                    <div>
                      <h4 className="text-xs font-black uppercase tracking-wider text-gray-900">
                        Top Rejected MRS Slips Returned
                      </h4>
                      <p className="text-[11px] text-gray-500 font-medium">
                        Latest material requisition slips returned with audit remarks for review
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => navigateToTab('slips')}
                      className="px-2.5 py-1 text-[11px] font-bold text-rose-700 hover:text-rose-900 bg-rose-50 hover:bg-rose-100 rounded-lg transition-colors cursor-pointer"
                    >
                      All MRS Slips ({materialRequisitions.length})
                    </button>
                  </div>
                </div>

                {topRejectedProductionItems.length === 0 ? (
                  <div className="py-6 text-center text-xs text-gray-400 font-medium">
                    No active rejected orders or slips. All production records are authorized or in progress.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-gray-100 text-[10px] font-black uppercase tracking-wider text-gray-400">
                          <th className="py-2 px-3">Type</th>
                          <th className="py-2 px-3">Reference No</th>
                          <th className="py-2 px-3">Model / Component</th>
                          <th className="py-2 px-3">Requested By</th>
                          <th className="py-2 px-3">Manager Rejection Remark</th>
                          <th className="py-2 px-3 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 text-xs">
                        {topRejectedProductionItems.map((item, idx) => (
                          <tr key={idx} className="hover:bg-rose-50/30 transition-colors">
                            <td className="py-2.5 px-3">
                              <span className={`px-2 py-0.5 rounded-full font-black text-[10px] ${
                                item.type === 'MO' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'
                              }`}>
                                {item.type}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 font-mono font-bold text-gray-900 whitespace-nowrap">
                              {item.code}
                            </td>
                            <td className="py-2.5 px-3">
                              <div className="font-semibold text-gray-800 truncate max-w-[200px]">{item.title}</div>
                              <div className="text-[10px] text-gray-400">{item.subtitle}</div>
                            </td>
                            <td className="py-2.5 px-3 text-gray-600 font-medium whitespace-nowrap">
                              {item.requestedBy}
                            </td>
                            <td className="py-2.5 px-3">
                              <span className="inline-block max-w-[280px] truncate text-[11px] text-rose-700 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-100 font-medium" title={item.remarks}>
                                "{item.remarks}"
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => navigateToTab(item.targetTab)}
                                className="px-2.5 py-1 bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 rounded-lg text-xs font-bold transition-all shadow-2xs cursor-pointer inline-flex items-center gap-1"
                              >
                                <span>Review</span>
                                <ArrowRight className="w-3 h-3" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB: PRODUCTION STAGES (STAGE 1–8)                       */}
        {/* GATED STRICTLY ON PRODUCTION MANAGER-APPROVED MRS SLIPS  */}
        {/* Visible & editable by BOTH Production Planner & Manager  */}
        {/* ======================================================== */}
        {activeTab === 'stages' && (() => {
          const approvedMrsList = materialRequisitions.filter((s) =>
            ['APPROVED', 'ISSUED'].includes(String(s.status || '').toUpperCase())
          );
          const pendingMrsCnt = materialRequisitions.filter(
            (s) => String(s.status || '').toUpperCase() === 'PENDING_APPROVAL'
          ).length;
          const approvedWaitingIssueCnt = materialRequisitions.filter(
            (s) => String(s.status || '').toUpperCase() === 'APPROVED'
          ).length;
          const issuedMrsCnt = materialRequisitions.filter(
            (s) => String(s.status || '').toUpperCase() === 'ISSUED'
          ).length;
          const filteredStageMrs = approvedMrsList.filter((s) =>
            selectedStageFilter === 'ALL' ? true : Number(s.currentStage || 1) === Number(selectedStageFilter)
          );
          return (
            <div className="space-y-6 animate-in fade-in duration-200">
              {/* End-to-End MRS -> Production Manager Approval -> Stores OKST Issue -> 8 Production Stages */}
              <div className="bg-white rounded-[24px] border border-gray-200 p-5 shadow-2xs space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-extrabold text-gray-900">
                      Track OA Status — Stages 1–8
                    </h3>
                    <p className="text-xs text-gray-500">
                      Every OA / MR issued from <strong>Stores → Issue MR</strong> appears below. Click any OA row to view its pump items &amp; live stage status.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-800 border border-indigo-200 text-[10px] font-bold">
                      Viewing as: {isManager ? 'Production Manager' : 'Production Planner'}
                    </span>
                    <button
                      type="button"
                      onClick={() => navigateToTab('slips')}
                      className="px-3 py-1.5 rounded-full bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold cursor-pointer"
                    >
                      Open MRS Slips →
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200">
                    <span className="text-[10px] font-bold uppercase text-amber-700 block">1. MRS Pending Manager</span>
                    <span className="text-xl font-black text-amber-900">{pendingMrsCnt} Slips</span>
                    <span className="block text-[10px] text-amber-700 mt-0.5">Locked — awaiting Production Manager approval</span>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-blue-50/70 border border-blue-200">
                    <span className="text-[10px] font-bold uppercase text-blue-700 block">2. MRS Approved (Unlocked)</span>
                    <span className="text-xl font-black text-blue-900">{approvedMrsList.length} Slips</span>
                    <span className="block text-[10px] text-blue-700 mt-0.5">{approvedWaitingIssueCnt} awaiting Stores OKST issue</span>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200">
                    <span className="text-[10px] font-bold uppercase text-emerald-700 block">3. OKST Issued (From Stores)</span>
                    <span className="text-xl font-black text-emerald-900">{issuedMrsCnt} Slips</span>
                    <span className="block text-[10px] text-emerald-700 mt-0.5">Material physically released to floor</span>
                  </div>
                </div>
              </div>

              {approvedMrsList.length === 0 ? (
                <div className="bg-white rounded-[24px] border-2 border-dashed border-amber-300 p-10 text-center space-y-3 shadow-2xs">
                  <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 border border-amber-200 flex items-center justify-center mx-auto">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <h4 className="text-base font-extrabold text-gray-900">
                    No MRS approved by Production Manager yet
                  </h4>
                  <p className="text-xs text-gray-600 max-w-md mx-auto">
                    Approve an MRS to unlock the 8 Production Stages. Pending and rejected MRS slips stay hidden here until the Production Manager signs them off.
                  </p>
                  <div className="flex items-center justify-center gap-2 pt-1">
                    {isManager ? (
                      <button
                        type="button"
                        onClick={() => navigateToTab('approvals')}
                        className="px-4 py-2 rounded-full bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer"
                      >
                        Go to Approval Queue ({pendingMrsCnt} Pending)
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => navigateToTab('slips')}
                      className="px-4 py-2 rounded-full bg-[#272727] hover:bg-black text-white text-xs font-bold cursor-pointer"
                    >
                      Open MRS Slips
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {/* Clickable 8-Stage Pipeline Cards */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
                    {PUMP_PRODUCTION_STAGES.map((st) => {
                      const cnt = approvedMrsList.filter((s) => Number(s.currentStage || 1) === st.stageNo).length;
                      const active = Number(selectedStageFilter) === st.stageNo;
                      return (
                        <button
                          key={st.stageNo}
                          type="button"
                          onClick={() => setSelectedStageFilter(active ? 'ALL' : st.stageNo)}
                          className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                            active
                              ? 'bg-indigo-700 text-white border-indigo-700 shadow-sm'
                              : 'bg-white text-gray-900 border-gray-200 hover:border-indigo-300'
                          }`}
                        >
                          <div className={`text-[10px] font-mono font-bold ${active ? 'text-indigo-100' : 'text-indigo-700'}`}>
                            Stage {st.stageNo} · {st.code || st.stageNo}
                          </div>
                          <div className="text-xs font-extrabold mt-0.5 truncate" title={st.name}>{st.name}</div>
                          <div className={`text-lg font-black mt-1 ${active ? 'text-white' : cnt > 0 ? 'text-gray-900' : 'text-gray-300'}`}>
                            {cnt}
                          </div>
                          <div className={`text-[9px] font-semibold truncate ${active ? 'text-indigo-100' : 'text-gray-500'}`}>
                            {st.route} · {st.leadTimeDays}d
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* OA-Level Track OA Status Table (Click any OA Row to open item-wise Stage Tracking Popup) */}
                  <div className="bg-white rounded-[24px] border border-gray-200 p-6 shadow-2xs space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-extrabold text-gray-900">
                          Track OA Status {selectedStageFilter !== 'ALL' ? `— Stage ${selectedStageFilter}` : '(All Stages)'}
                        </h4>
                        <p className="text-xs text-gray-500">
                          Click any OA row to open its pump items &amp; update Stages 1–8 directly.
                        </p>
                      </div>
                      {selectedStageFilter !== 'ALL' && (
                        <button
                          type="button"
                          onClick={() => setSelectedStageFilter('ALL')}
                          className="px-3 py-1 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold cursor-pointer"
                        >
                          Show All 8 Stages
                        </button>
                      )}
                    </div>
                    <div className="overflow-x-auto border border-gray-200 rounded-2xl">
                      <table className="w-full text-xs text-left border-collapse bg-white">
                        <thead className="bg-gray-50 border-b border-gray-200 text-gray-600 uppercase text-[10px] tracking-wider">
                          <tr>
                            <th className="py-3 px-4">OA No &amp; Customer</th>
                            <th className="py-3 px-3">MR No &amp; Date</th>
                            <th className="py-3 px-3">FG Pump Item</th>
                            <th className="py-3 px-3 text-right">Qty &amp; UOM</th>
                            <th className="py-3 px-3">Stores Issue Status</th>
                            <th className="py-3 px-3">Current Stage</th>
                            <th className="py-3 px-3 min-w-[140px]">8-Step Progress</th>
                            <th className="py-3 px-4 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {filteredStageMrs.length === 0 ? (
                            <tr><td colSpan={8} className="py-8 text-center text-gray-400">No OA / MR records currently at Stage {selectedStageFilter}.</td></tr>
                          ) : filteredStageMrs.map((slip) => {
                            const curStage = Math.min(8, Math.max(1, Number(slip.currentStage || 1)));
                            const isDone = String(slip.stageStatus || '').toUpperCase() === 'COMPLETED' || curStage >= 8;
                            const isIssued = String(slip.status || '').toUpperCase() === 'ISSUED';
                            const issuedComps = Array.isArray(slip.issuedComponents) ? slip.issuedComponents : [];
                            const oaRef = slip.oaNo || slip.moNumber || '—';
                            const matchedSo = salesOrders.find((so) => (so.oa_no || so.so_no) === oaRef);
                            const customerLabel = slip.customerName || matchedSo?.customerName || matchedSo?.customer_name || 'Sales Order Customer';
                            const stageInfo = PUMP_PRODUCTION_STAGES.find((s) => s.stageNo === curStage) || PUMP_PRODUCTION_STAGES[0];
                            return (
                              <tr
                                key={slip.id || slip.slipNumber}
                                onClick={() => setSelectedTrackSlip(slip)}
                                className="hover:bg-indigo-50/40 transition-colors cursor-pointer"
                              >
                                <td className="py-3 px-4">
                                  <span className="font-mono font-bold text-indigo-800">{oaRef}</span>
                                  <span className="block text-[11px] text-gray-600">{customerLabel}</span>
                                </td>
                                <td className="py-3 px-3">
                                  <span className="font-mono font-bold text-gray-900">{slip.slipNumber}</span>
                                  <span className="block text-[10px] text-gray-400 font-mono">{String(slip.createdAt || '').slice(0, 10) || '—'}</span>
                                </td>
                                <td className="py-3 px-3">
                                  <span className="font-mono font-bold text-purple-900">{slip.itemCode}</span>
                                  <span className="block text-[11px] text-gray-600">{slip.itemName}</span>
                                </td>
                                <td className="py-3 px-3 text-right font-mono font-bold whitespace-nowrap">
                                  {slip.requestedQuantity || 0} {slip.uom || 'NOS'}
                                </td>
                                <td className="py-3 px-3">
                                  {isIssued ? (
                                    <div className="space-y-1">
                                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 text-[10px] font-bold">
                                        OKST Issued ({slip.issuedQuantity || slip.requestedQuantity})
                                      </span>
                                      {issuedComps.length > 0 && (
                                        <span className="block text-[10px] font-bold text-indigo-700">
                                          {issuedComps.length} item{issuedComps.length > 1 ? 's' : ''} issued from Stores
                                        </span>
                                      )}
                                    </div>
                                  ) : (
                                    <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200 text-[10px] font-bold">
                                      Awaiting Stores Issue
                                    </span>
                                  )}
                                </td>
                                <td className="py-3 px-3">
                                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${isDone ? 'bg-emerald-100 text-emerald-800' : 'bg-indigo-100 text-indigo-900'}`}>
                                    {isDone ? 'Completed (Stage 8)' : `Stage ${curStage}/8 · ${stageInfo.name}`}
                                  </span>
                                  {isDone && slip.dispatchNumber && (
                                    <span className="block mt-1 px-2 py-0.5 rounded-full bg-purple-50 text-purple-800 border border-purple-200 text-[9.5px] font-mono font-bold w-fit">
                                      → Sales Dispatch · {slip.dispatchNumber}
                                    </span>
                                  )}
                                </td>
                                <td className="py-3 px-3">
                                  <div className="flex items-center gap-0.5">
                                    {PUMP_PRODUCTION_STAGES.map((st) => (
                                      <div
                                        key={st.stageNo}
                                        title={`Stage ${st.stageNo}: ${st.name}`}
                                        className={`h-2.5 flex-1 rounded-sm ${
                                          isDone || st.stageNo < curStage
                                            ? 'bg-emerald-500'
                                            : st.stageNo === curStage
                                            ? 'bg-indigo-600'
                                            : 'bg-gray-200'
                                        }`}
                                      />
                                    ))}
                                  </div>
                                </td>
                                <td className="py-3 px-4 text-right whitespace-nowrap">
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedTrackSlip(slip);
                                    }}
                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-indigo-700 hover:bg-indigo-800 text-white text-[11px] font-bold cursor-pointer"
                                  >
                                    <Eye className="w-3 h-3" />
                                    <span>Track Items</span>
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* POPUP MODAL: TRACK OA STATUS — EXACT SCREENSHOT ITEM-WISE 8-STAGE TABLE */}
                  {selectedTrackSlip && (() => {
                    const liveSlip = materialRequisitions.find((m) => (m.id || m.slipNumber) === (selectedTrackSlip.id || selectedTrackSlip.slipNumber)) || selectedTrackSlip;
                    const oaRef = liveSlip.oaNo || liveSlip.moNumber || '—';
                    const matchedSo = salesOrders.find((so) => (so.oa_no || so.so_no) === oaRef);
                    const customerLabel = liveSlip.customerName || matchedSo?.customerName || matchedSo?.customer_name || 'Sales Order Customer';
                    const oaDate = (matchedSo?.oa_date || matchedSo?.order_date || matchedSo?.delivery_date || '—').slice(0, 10);
                    const curStage = Math.min(8, Math.max(1, Number(liveSlip.currentStage || 1)));
                    const isDone = String(liveSlip.stageStatus || '').toUpperCase() === 'COMPLETED' || curStage >= 8;
                    const isIssued = String(liveSlip.status || '').toUpperCase() === 'ISSUED';
                    const issuedComps = Array.isArray(liveSlip.issuedComponents) ? liveSlip.issuedComponents : [];
                    const stageInfo = PUMP_PRODUCTION_STAGES.find((s) => s.stageNo === curStage) || PUMP_PRODUCTION_STAGES[0];
                    return (
                      <div
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
                        onClick={() => setSelectedTrackSlip(null)}
                      >
                        <div
                          className="bg-white rounded-3xl max-w-6xl w-full shadow-2xl border border-gray-200 max-h-[92vh] overflow-y-auto p-6 space-y-5"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex items-start justify-between border-b border-gray-100 pb-3">
                            <div>
                              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700">Production · Track OA Status</span>
                              <h3 className="text-lg font-black text-gray-900">
                                {oaRef} — {liveSlip.itemCode} ({liveSlip.itemName})
                              </h3>
                              <p className="text-xs text-gray-500 mt-0.5">
                                Customer: <strong>{customerLabel}</strong> · OA Date: <span className="font-mono">{oaDate}</span> · MR: <span className="font-mono font-bold">{liveSlip.slipNumber}</span> · Qty: <span className="font-mono font-bold">{liveSlip.requestedQuantity} {liveSlip.uom || 'NOS'}</span>
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => setSelectedTrackSlip(null)}
                              className="p-2 rounded-full hover:bg-gray-100 text-gray-500 cursor-pointer"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>

                          {/* Exact Screenshot-Style 8-Stage Tracking Table */}
                          <div className="overflow-x-auto border border-gray-200 rounded-2xl">
                            <table className="w-full text-xs text-left border-collapse bg-white">
                              <thead className="bg-gray-50 border-b border-gray-200 text-gray-600 uppercase text-[10px] tracking-wider">
                                <tr>
                                  <th className="py-3 px-4">MRS No &amp; Item</th>
                                  <th className="py-3 px-3 text-right">Qty &amp; UOM</th>
                                  <th className="py-3 px-3">Approved By</th>
                                  <th className="py-3 px-3">Stores Issue Status</th>
                                  <th className="py-3 px-3">Current Stage</th>
                                  <th className="py-3 px-3 min-w-[160px]">8-Step Progress Bar</th>
                                  <th className="py-3 px-4 text-right">Stage</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-gray-100">
                                {/* Primary FG / MRS Row */}
                                <tr className="bg-indigo-50/20 hover:bg-gray-50">
                                  <td className="py-3 px-4">
                                    <span className="font-mono font-bold text-gray-900">{liveSlip.slipNumber}</span>
                                    <span className="block text-[11px] text-gray-600">{liveSlip.itemCode} — {liveSlip.itemName}</span>
                                  </td>
                                  <td className="py-3 px-3 text-right font-mono font-bold whitespace-nowrap">
                                    {liveSlip.requestedQuantity || 0} {liveSlip.uom || 'NOS'}
                                  </td>
                                  <td className="py-3 px-3">
                                    <span className="font-semibold text-gray-800">{liveSlip.approvedBy || 'Production Manager'}</span>
                                    {liveSlip.approvedAt && (
                                      <span className="block text-[10px] text-gray-400 font-mono">{String(liveSlip.approvedAt).slice(0, 10)}</span>
                                    )}
                                  </td>
                                  <td className="py-3 px-3">
                                    {isIssued ? (
                                      <div className="space-y-1">
                                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 text-[10px] font-bold">
                                          OKST Issued ({liveSlip.issuedQuantity || liveSlip.requestedQuantity})
                                        </span>
                                        {issuedComps.length > 0 && (
                                          <div className="flex flex-wrap gap-1 pt-0.5">
                                            {issuedComps.map((ic) => (
                                              <span
                                                key={ic.itemCode}
                                                className="px-1.5 py-0.5 rounded-full bg-indigo-50 text-indigo-800 border border-indigo-200 text-[9.5px] font-bold"
                                              >
                                                {ic.itemCode} → {ic.stageLabel}
                                              </span>
                                            ))}
                                          </div>
                                        )}
                                      </div>
                                    ) : (
                                      <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200 text-[10px] font-bold">
                                        Awaiting Stores Issue
                                      </span>
                                    )}
                                  </td>
                                  <td className="py-3 px-3">
                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${isDone ? 'bg-emerald-100 text-emerald-800' : 'bg-indigo-100 text-indigo-900'}`}>
                                      {isDone ? 'Completed (Stage 8)' : `Stage ${curStage}/8 · ${stageInfo.name}`}
                                    </span>
                                    {isDone && liveSlip.dispatchNumber && (
                                      <span className="block mt-1 px-2 py-0.5 rounded-full bg-purple-50 text-purple-800 border border-purple-200 text-[9.5px] font-mono font-bold w-fit">
                                        → Sales Dispatch · {liveSlip.dispatchNumber}
                                      </span>
                                    )}
                                  </td>
                                  <td className="py-3 px-3">
                                    <div className="flex items-center gap-0.5">
                                      {PUMP_PRODUCTION_STAGES.map((st) => (
                                        <div
                                          key={st.stageNo}
                                          title={`Stage ${st.stageNo}: ${st.name}`}
                                          className={`h-2.5 flex-1 rounded-sm ${
                                            isDone || st.stageNo < curStage
                                              ? 'bg-emerald-500'
                                              : st.stageNo === curStage
                                              ? 'bg-indigo-600'
                                              : 'bg-gray-200'
                                          }`}
                                        />
                                      ))}
                                    </div>
                                  </td>
                                  <td className="py-3 px-4 text-right whitespace-nowrap">
                                    <select
                                      value={curStage}
                                      onChange={(e) => {
                                        try {
                                          const target = Number(e.target.value);
                                          const res = advanceMrsStage(liveSlip.id || liveSlip.slipNumber, target);
                                          setFeedback({
                                            type: 'success',
                                            text: res.isFinished
                                              ? `${res.slipNumber} completed Stage 8 (${res.stageName}) and moved directly to Sales → Dispatch${res.dispatchNumber ? ` (${res.dispatchNumber})` : ''}!`
                                              : `${res.slipNumber} moved to Stage ${res.stageNo}/8: ${res.stageName}`
                                          });
                                        } catch (err) {
                                          setFeedback({ type: 'error', text: err.message });
                                        }
                                      }}
                                      className="px-2 py-1 rounded-lg border border-indigo-200 bg-white text-[10px] font-bold text-indigo-900 cursor-pointer"
                                    >
                                      {PUMP_PRODUCTION_STAGES.map((st) => (
                                        <option key={st.stageNo} value={st.stageNo}>
                                          Stage {st.stageNo}: {st.name}
                                        </option>
                                      ))}
                                    </select>
                                  </td>
                                </tr>

                                {/* Individual Pump Items Issued from Stores */}
                                {issuedComps.map((ic) => {
                                  const icStage = Math.min(8, Math.max(1, Number(ic.stageNo || 1)));
                                  const icDone = icStage >= 8;
                                  const icInfo = PUMP_PRODUCTION_STAGES.find((s) => s.stageNo === icStage) || PUMP_PRODUCTION_STAGES[0];
                                  return (
                                    <tr key={ic.itemCode} className="hover:bg-gray-50">
                                      <td className="py-3 px-4 pl-8">
                                        <span className="font-mono font-bold text-purple-900">{ic.itemCode}</span>
                                        <span className="block text-[11px] text-gray-600">{ic.itemName}</span>
                                      </td>
                                      <td className="py-3 px-3 text-right font-mono font-bold whitespace-nowrap">
                                        {ic.qty} {ic.uom || 'NOS'}
                                      </td>
                                      <td className="py-3 px-3">
                                        <span className="font-semibold text-gray-700">{ic.issuedBy || 'Stores Staff'}</span>
                                        {ic.issuedAt && (
                                          <span className="block text-[10px] text-gray-400 font-mono">{String(ic.issuedAt).slice(0, 10)}</span>
                                        )}
                                      </td>
                                      <td className="py-3 px-3">
                                        <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-800 border border-indigo-200 text-[10px] font-bold">
                                          {ic.itemCode} → {ic.stageLabel}
                                        </span>
                                      </td>
                                      <td className="py-3 px-3">
                                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${icDone ? 'bg-emerald-100 text-emerald-800' : 'bg-indigo-100 text-indigo-900'}`}>
                                          {icDone ? 'Completed (Stage 8)' : `Stage ${icStage}/8 · ${icInfo.name}`}
                                        </span>
                                      </td>
                                      <td className="py-3 px-3">
                                        <div className="flex items-center gap-0.5">
                                          {PUMP_PRODUCTION_STAGES.map((st) => (
                                            <div
                                              key={st.stageNo}
                                              title={`Stage ${st.stageNo}: ${st.name}`}
                                              className={`h-2.5 flex-1 rounded-sm ${
                                                icDone || st.stageNo < icStage
                                                  ? 'bg-emerald-500'
                                                  : st.stageNo === icStage
                                                  ? 'bg-indigo-600'
                                                  : 'bg-gray-200'
                                              }`}
                                            />
                                          ))}
                                        </div>
                                      </td>
                                      <td className="py-3 px-4 text-right whitespace-nowrap">
                                        <select
                                          value={icStage}
                                          onChange={(e) => {
                                            const target = Number(e.target.value);
                                            advanceMrsComponentStage({
                                              slipId: liveSlip.id || liveSlip.slipNumber,
                                              itemCode: ic.itemCode,
                                              nextStage: target
                                            });
                                            setFeedback({
                                              type: 'success',
                                              text: `${ic.itemCode} updated to Stage ${target}/8`
                                            });
                                          }}
                                          className="px-2 py-1 rounded-lg border border-indigo-200 bg-white text-[10px] font-bold text-indigo-900 cursor-pointer"
                                        >
                                          {PUMP_PRODUCTION_STAGES.map((st) => (
                                            <option key={st.stageNo} value={st.stageNo}>
                                              Stage {st.stageNo}: {st.name}
                                            </option>
                                          ))}
                                        </select>
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>

                          <div className="flex justify-end pt-2 border-t border-gray-100">
                            <button
                              type="button"
                              onClick={() => setSelectedTrackSlip(null)}
                              className="px-5 py-2 rounded-full bg-[#272727] hover:bg-black text-white text-xs font-bold cursor-pointer"
                            >
                              Close
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </>
              )}
            </div>
          );
        })()}

        {/* ======================================================== */}
        {/* ======================================================== */}
        {/* TAB: PRODUCTION MANAGER MRS APPROVAL QUEUE               */}
        {/* ======================================================== */}
        {activeTab === 'approvals' && (
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-4 animate-in fade-in duration-200">
            {/* Header & Controls */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-200 shadow-2xs shrink-0 mt-0.5">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-base sm:text-lg font-bold text-gray-900">
                      Material Requisition Slips (MRS) Pending Production Manager Approval
                    </h3>
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[11px] font-black border border-amber-200">
                      {pendingMrsCount} Pending Slips
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Approve an MRS here to unlock the 8 Production Stages and notify Stores for OKST issue.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <ColumnVisibilityDropdown
                  columns={APPROVAL_MRS_COLUMNS_DEF}
                  visibleKeys={approvalMrsVisibleColumns}
                  onToggleKey={(key) => {
                    setApprovalMrsVisibleColumns(prev => prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]);
                  }}
                  onShowAll={() => setApprovalMrsVisibleColumns(APPROVAL_MRS_COLUMNS_DEF.map(c => c.key))}
                  onReset={() => setApprovalMrsVisibleColumns(APPROVAL_MRS_COLUMNS_DEF.map(c => c.key))}
                  label="Filter Columns"
                />

                <button
                  type="button"
                  onClick={() => {
                    useErpStore.getState().reloadFromStorage();
                    setFeedback({ type: 'success', text: 'MRS approval queue refreshed from live store.' });
                  }}
                  className="p-2 border border-gray-200 rounded-xl hover:bg-gray-50 text-gray-600 transition-all cursor-pointer shadow-2xs"
                  title="Refresh Queue"
                >
                  <RotateCw className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* PENDING MRS */}
            {true && (
              <div className="space-y-4">
                {pendingMrs.length === 0 ? (
                  <EmptyState
                    icon={CheckCircle2}
                    title="All Material Requisitions Approved"
                    description="Zero material requisition slips awaiting manager sign-off."
                  />
                ) : (
                  <div className="overflow-x-auto rounded-2xl border border-gray-100">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="bg-gray-50/70 border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                          {approvalMrsVisibleColumns.includes('slipNumber') && <th className="py-3 px-4">MRS Slip No</th>}
                          {approvalMrsVisibleColumns.includes('moNumber') && <th className="py-3 px-4">Linked OA</th>}
                          {approvalMrsVisibleColumns.includes('itemCode') && <th className="py-3 px-4">Component Code</th>}
                          {approvalMrsVisibleColumns.includes('itemName') && <th className="py-3 px-4">Description</th>}
                          {approvalMrsVisibleColumns.includes('requestedQuantity') && <th className="py-3 px-4 text-center">Requested Qty</th>}
                          {approvalMrsVisibleColumns.includes('sourceRack') && <th className="py-3 px-4 text-center">Source Rack</th>}
                          {approvalMrsVisibleColumns.includes('priority') && <th className="py-3 px-4 text-center">Priority</th>}
                          {approvalMrsVisibleColumns.includes('createdBy') && <th className="py-3 px-4">Requested By</th>}
                          {approvalMrsVisibleColumns.includes('actions') && <th className="py-3 px-4 text-right">Manager Actions</th>}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 bg-white">
                        {pendingMrs.map(slip => (
                          <tr key={slip.id || slip.slipNumber} className="hover:bg-amber-50/30 transition-colors">
                            {approvalMrsVisibleColumns.includes('slipNumber') && (
                              <td className="py-3.5 px-4 font-mono font-bold text-[#272727]">
                                <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-900 border border-amber-200">
                                  {slip.slipNumber}
                                </span>
                              </td>
                            )}
                            {approvalMrsVisibleColumns.includes('moNumber') && (
                              <td className="py-3.5 px-4 font-mono text-purple-700 font-semibold">{slip.moNumber}</td>
                            )}
                            {approvalMrsVisibleColumns.includes('itemCode') && (
                              <td className="py-3.5 px-4 font-mono font-bold text-gray-800">{slip.itemCode}</td>
                            )}
                            {approvalMrsVisibleColumns.includes('itemName') && (
                              <td className="py-3.5 px-4 text-gray-700">{slip.itemName}</td>
                            )}
                            {approvalMrsVisibleColumns.includes('requestedQuantity') && (
                              <td className="py-3.5 px-4 text-center font-mono font-bold text-gray-900">{slip.requestedQuantity} {slip.uom || 'NOS'}</td>
                            )}
                            {approvalMrsVisibleColumns.includes('sourceRack') && (
                              <td className="py-3.5 px-4 text-center font-mono text-gray-600">📍 {slip.sourceRack || 'RCK-A-01'}</td>
                            )}
                            {approvalMrsVisibleColumns.includes('priority') && (
                              <td className="py-3.5 px-4 text-center">
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                                  {slip.priority || 'Medium'}
                                </span>
                              </td>
                            )}
                            {approvalMrsVisibleColumns.includes('createdBy') && (
                              <td className="py-3.5 px-4 text-gray-700">{slip.createdBy}</td>
                            )}
                            {approvalMrsVisibleColumns.includes('actions') && (
                              <td className="py-3.5 px-4 text-right">
                                {isManager ? (
                                  <div className="flex items-center justify-end gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => handleApproveMrs(slip.id || slip.slipNumber)}
                                      className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-all shadow-2xs active:scale-95 cursor-pointer flex items-center gap-1"
                                      title="Authorize MRS picking slip"
                                    >
                                      <Check className="w-3.5 h-3.5" />
                                      <span>Approve</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteMrs(slip.id || slip.slipNumber)}
                                      className="px-2 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer"
                                      title="Void slip"
                                    >
                                      <X className="w-3.5 h-3.5" />
                                      <span>Void</span>
                                    </button>
                                  </div>
                                ) : (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                                    <Clock className="w-3 h-3 text-amber-500 animate-spin" />
                                    <span>Waiting for Manager</span>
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
              </div>
            )}
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB: MANUFACTURING ORDERS (MO) REGISTER                  */}
        {/* ======================================================== */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            {/* Sales OA Scheduled Delivery Dates Wired to Production */}
            {(oaForecasts.length > 0 || salesOrders.length > 0) && (
              <div className="bg-gradient-to-r from-indigo-50/80 via-white to-purple-50/70 rounded-[28px] border border-indigo-200 p-5 shadow-2xs space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-700 block">
                      Sales OA &amp; Forecast Commitments Wired to Production
                    </span>
                    <h3 className="text-sm font-extrabold text-gray-900">
                      Required Pump Quantities by Calendar Delivery Date
                    </h3>
                  </div>
                  {isPlannerOrManager && effectiveRole !== 'PRODUCTION_MANAGER' && (
                    <button
                      type="button"
                      onClick={() => navigateToTab('mrp_run')}
                      className="px-4 py-2 rounded-full bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer self-start sm:self-auto"
                    >
                      <Activity className="w-3.5 h-3.5" />
                      <span>Run MRP for Sales Dates</span>
                    </button>
                  )}
                </div>
                <div className="overflow-x-auto rounded-2xl border border-indigo-100 bg-white">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-indigo-50/70 border-b border-indigo-100 text-[10px] uppercase text-indigo-900">
                      <tr>
                        <th className="py-2.5 px-3 font-bold">OA Reference</th>
                        <th className="py-2.5 px-3 font-bold">Customer</th>
                        <th className="py-2.5 px-3 font-bold">FG Item &amp; Model</th>
                        <th className="py-2.5 px-3 font-bold">Committed Date</th>
                        <th className="py-2.5 px-3 text-right font-bold">Required Pumps</th>
                        <th className="py-2.5 px-3 font-bold">Schedule Note</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {(() => {
                        const approvedOaFc = oaForecasts.filter((f) => String(f.approvalStatus || f.status || '').toUpperCase() === 'APPROVED');
                        const displayRows = approvedOaFc.length > 0
                          ? [...approvedOaFc].sort((a, b) => String(a.date).localeCompare(String(b.date))).slice(0, 8)
                          : salesOrders
                              .filter((s) => ['CONFIRMED', 'APPROVED', 'PARTIALLY DISPATCHED', 'COMPLETED', 'OPEN'].includes(String(s.status || '').toUpperCase()))
                              .slice(0, 5)
                              .map((s) => ({
                                id: s.so_no || s.id,
                                oaNo: s.oa_no || s.so_no,
                                customerName: s.customerName || s.customer_name,
                                itemCode: s.item_code || s.productCode || 'FT-1530-ASM',
                                itemName: s.productModel || 'Transformer Oil Pump',
                                date: s.delivery_date,
                                qty: s.orderedQuantity || s.qty || 1,
                                remarks: `CEO Approved · ${(s.approved_at || s.oa_date || '').slice(0, 10) || 'Verified'}`
                              }));
                        return displayRows.map((row) => (
                        <tr key={row.id} className="hover:bg-indigo-50/30">
                          <td className="py-2 px-3 font-mono font-bold text-indigo-800">{row.oaNo}</td>
                          <td className="py-2 px-3 font-semibold text-gray-800">{row.customerName}</td>
                          <td className="py-2 px-3 font-mono text-purple-800">{row.itemCode} · <span className="font-sans text-gray-600">{row.itemName}</span></td>
                          <td className="py-2 px-3 font-mono font-bold text-gray-900">{row.date}</td>
                          <td className="py-2 px-3 text-right font-mono font-extrabold text-emerald-800">{row.qty} Nos</td>
                          <td className="py-2 px-3 text-gray-500">{row.remarks || 'Sales OA Schedule'}</td>
                        </tr>
                      ));
                      })()}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-4">
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
                <div>
                  <h3 className="text-base font-bold text-gray-900">
                    {moSubSection === 'deleted'
                      ? 'Deleted Manufacturing Orders Tracking (Audit Trail)'
                      : moSubSection === 'rejected'
                      ? 'Rejected Manufacturing Orders (Action Required)'
                      : moSubSection === 'draft'
                      ? 'Draft Manufacturing Orders'
                      : moSubSection === 'pending'
                      ? 'Manufacturing Orders Pending Approval'
                      : moSubSection === 'approved'
                      ? 'Approved Manufacturing Orders (Ready for Floor)'
                      : moSubSection === 'in_progress'
                      ? 'In Progress Manufacturing Orders'
                      : moSubSection === 'completed'
                      ? 'Completed Manufacturing Orders Archive'
                      : 'Manufacturing Orders (MO) Register'}
                  </h3>
                  <p className="text-xs text-gray-500">
                    {moSubSection === 'deleted'
                      ? 'Preserved deletion audit records with actor justification & recovery options.'
                      : moSubSection === 'rejected'
                      ? 'Orders returned by Production Manager with remarks for staff rectification.'
                      : 'Production schedule, BOM readiness verification, and floor batch execution tracking.'}
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-gray-100 text-xs font-semibold text-gray-600">
                    <span className={`w-2 h-2 rounded-full ${isManager ? 'bg-purple-600 animate-pulse' : 'bg-blue-600'}`} />
                    <span>Role: {isManager ? 'Production Manager (Authorized)' : 'Production Planner'}</span>
                  </div>
                  <button
                    onClick={() => setIsCreateMoModalOpen(true)}
                    className="flex items-center gap-1.5 px-4 py-2 bg-[#272727] text-white rounded-full text-xs font-bold hover:bg-black transition-all shadow-sm active:scale-95 cursor-pointer ml-auto"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{isManager ? '+ Create MO' : '+ Submit MO (Maker)'}</span>
                  </button>
                </div>
              </div>

              {/* Table Controls: Search & Column Filters */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                <div className="text-xs text-gray-500 font-medium">
                  Showing <span className="font-bold text-gray-900">{filteredMos.length}</span> order{filteredMos.length !== 1 ? 's' : ''}
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search MO, model, ref..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-8 pr-3 py-1.5 text-xs bg-gray-50 border border-gray-200 rounded-full w-48 sm:w-56 focus:outline-none focus:ring-1 focus:ring-purple-500"
                    />
                  </div>

                  <ColumnVisibilityDropdown
                    columns={MO_COLUMNS_DEF}
                    visibleKeys={moVisibleColumns}
                    onToggleKey={(k) => setMoVisibleColumns(prev => prev.includes(k) ? prev.filter(x => x !== k) : [...prev, k])}
                    onShowAll={() => setMoVisibleColumns(MO_COLUMNS_DEF.map(c => c.key))}
                    onReset={() => setMoVisibleColumns(MO_COLUMNS_DEF.map(c => c.key))}
                    label="Filter Columns"
                  />
                </div>
              </div>

              {/* Table */}
              {filteredMos.length === 0 ? (
                <EmptyState
                  icon={ClipboardList}
                  title="No Manufacturing Orders Found"
                  description="Try adjusting your filter or search criteria."
                />
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-gray-100">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-gray-50/70 border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                        <th className="py-3 px-3 w-8"></th>
                        {moVisibleColumns.includes('moNumber') && <th className="py-3 px-4">MO Number</th>}
                        {moVisibleColumns.includes('requisitionNo') && <th className="py-3 px-4">PR Ref</th>}
                        {moVisibleColumns.includes('productModel') && <th className="py-3 px-4">Product Model</th>}
                        {moVisibleColumns.includes('productCode') && <th className="py-3 px-4">Product Code</th>}
                        {moVisibleColumns.includes('targetQuantity') && <th className="py-3 px-4 text-center">Target Qty</th>}
                        {moVisibleColumns.includes('completedQuantity') && <th className="py-3 px-4 text-center">Completed</th>}
                        {moVisibleColumns.includes('readiness') && <th className="py-3 px-4 text-center">BOM Readiness</th>}
                        {moVisibleColumns.includes('priority') && <th className="py-3 px-4 text-center">Priority</th>}
                        {moVisibleColumns.includes('status') && <th className="py-3 px-4 text-center">Status</th>}
                        {moVisibleColumns.includes('startDate') && <th className="py-3 px-4">Start Date</th>}
                        {moVisibleColumns.includes('plannedCompletionDate') && <th className="py-3 px-4">Target Date</th>}
                        {moVisibleColumns.includes('createdBy') && <th className="py-3 px-4">Created By</th>}
                        {moVisibleColumns.includes('actions') && <th className="py-3 px-4 text-right">Actions</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 bg-white">
                      {filteredMos.map(mo => {
                        const isExpanded = expandedMoId === (mo.id || mo.moNumber);
                        const isPending = (mo.status || '').toUpperCase() === 'PENDING_APPROVAL';
                        const isApproved = (mo.status || '').toUpperCase() === 'APPROVED';
                        const isInProgress = (mo.status || '').toUpperCase() === 'IN_PROGRESS' || (mo.status || '').toUpperCase() === 'RELEASED';
                        const isCompleted = (mo.status || '').toUpperCase() === 'COMPLETED';
                        const isRejected = (mo.status || '').toUpperCase() === 'REJECTED';

                        return (
                          <React.Fragment key={mo.id || mo.moNumber}>
                            <tr className="hover:bg-gray-50/70 transition-colors">
                              <td className="py-3.5 px-3 text-center">
                                <button
                                  type="button"
                                  onClick={() => setExpandedMoId(isExpanded ? null : (mo.id || mo.moNumber))}
                                  className="p-1 rounded-md hover:bg-gray-200 text-gray-500 transition-colors cursor-pointer"
                                  title="View BOM Components"
                                >
                                  {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                                </button>
                              </td>
                              {moVisibleColumns.includes('moNumber') && (
                                <td className="py-3.5 px-4 font-mono font-bold text-[#272727]">
                                  <span className="px-2 py-0.5 rounded bg-gray-100 border border-gray-200">{mo.moNumber}</span>
                                </td>
                              )}
                              {moVisibleColumns.includes('requisitionNo') && (
                                <td className="py-3.5 px-4 font-mono text-gray-600">
                                  {mo.requisitionNo || '—'}
                                </td>
                              )}
                              {moVisibleColumns.includes('productModel') && (
                                <td className="py-3.5 px-4">
                                  <div className="font-bold text-gray-900">{mo.productModel}</div>
                                  <div className="text-[10px] font-mono text-gray-400">{mo.bomNumber || 'BOM-CP-100'}</div>
                                </td>
                              )}
                              {moVisibleColumns.includes('productCode') && (
                                <td className="py-3.5 px-4 font-mono text-gray-600">
                                  {mo.productCode}
                                </td>
                              )}
                              {moVisibleColumns.includes('targetQuantity') && (
                                <td className="py-3.5 px-4 text-center font-mono font-bold text-gray-800">
                                  {mo.targetQuantity} Units
                                </td>
                              )}
                              {moVisibleColumns.includes('completedQuantity') && (
                                <td className="py-3.5 px-4 text-center font-mono font-bold text-emerald-700">
                                  {mo.completedQuantity || 0} Built
                                </td>
                              )}
                              {moVisibleColumns.includes('readiness') && (
                                <td className="py-3.5 px-4 text-center">
                                  <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                                    isCompleted || isInProgress || isApproved 
                                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
                                      : 'bg-amber-50 text-amber-800 border-amber-200'
                                  }`}>
                                    <span className={`w-1.5 h-1.5 rounded-full ${isCompleted || isInProgress || isApproved ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'}`} />
                                    <span>{isCompleted || isInProgress || isApproved ? '100% Ready' : 'Pending Authorization'}</span>
                                  </span>
                                </td>
                              )}
                              {moVisibleColumns.includes('priority') && (
                                <td className="py-3.5 px-4 text-center">
                                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                    mo.priority === 'Urgent' 
                                      ? 'bg-rose-100 text-rose-800' 
                                      : (mo.priority === 'High' ? 'bg-amber-100 text-amber-800' : 'bg-gray-100 text-gray-700')
                                  }`}>
                                    {mo.priority || 'Medium'}
                                  </span>
                                </td>
                              )}
                              {moVisibleColumns.includes('status') && (
                                <td className="py-3.5 px-4 text-center">
                                  {isPending ? (
                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-900 border border-amber-200 shadow-2xs">
                                      <Clock className="w-3.5 h-3.5 text-amber-600 animate-spin" />
                                      <span>Pending Approval</span>
                                    </span>
                                  ) : isRejected ? (
                                    <span 
                                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-50 text-rose-800 border border-rose-200 shadow-2xs" 
                                      title={mo.rejectionReason || 'Rejected by Manager'}
                                    >
                                      <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
                                      <span>Rejected</span>
                                    </span>
                                  ) : isApproved ? (
                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 shadow-2xs">
                                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                      <span>Approved</span>
                                    </span>
                                  ) : isInProgress ? (
                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-blue-50 text-blue-800 border border-blue-200 shadow-2xs">
                                      <Cog className="w-3.5 h-3.5 text-blue-600 animate-spin" />
                                      <span>Floor WIP</span>
                                    </span>
                                  ) : isCompleted ? (
                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-purple-50 text-purple-800 border border-purple-200 shadow-2xs">
                                      <Check className="w-3.5 h-3.5 text-purple-600" />
                                      <span>Completed (FG Stock)</span>
                                    </span>
                                  ) : (
                                    <StatusBadge status={mo.status} />
                                  )}
                                  {(isApproved || isInProgress) && !isCompleted && (
                                    <div className="mt-1.5">
                                      <select
                                        value={Number(mo.currentStage || 1)}
                                        onChange={(e) => {
                                          const target = Number(e.target.value);
                                          const res = advanceMoStage(mo.id || mo.moNumber, target);
                                          setFeedback({
                                            type: 'success',
                                            text: res.isFinished
                                              ? `${res.moNumber} completed Stage 8 (${res.stageName}) and moved to FG Stock (FG-RACK-01).`
                                              : `${res.moNumber} updated to Stage ${res.stageNo}/8: ${res.stageName}`
                                          });
                                        }}
                                        onClick={(e) => e.stopPropagation()}
                                        className="px-2 py-1 rounded-lg border border-indigo-200 bg-indigo-50/70 text-[10px] font-bold text-indigo-900 cursor-pointer max-w-[165px]"
                                        title="Select current production stage for this MO"
                                      >
                                        {PUMP_PRODUCTION_STAGES.map((st) => (
                                          <option key={st.stageNo} value={st.stageNo}>
                                            {st.stageNo}. {st.owner} ({st.code})
                                          </option>
                                        ))}
                                      </select>
                                    </div>
                                  )}
                                </td>
                              )}
                              {moVisibleColumns.includes('startDate') && (
                                <td className="py-3.5 px-4 text-gray-600">{mo.startDate || '—'}</td>
                              )}
                              {moVisibleColumns.includes('plannedCompletionDate') && (
                                <td className="py-3.5 px-4 text-gray-600">{mo.plannedCompletionDate || '—'}</td>
                              )}
                              {moVisibleColumns.includes('createdBy') && (
                                <td className="py-3.5 px-4 text-gray-700">
                                  <div className="font-semibold">{mo.createdBy}</div>
                                  {mo.approvedBy && <div className="text-[10px] text-emerald-700">✓ {mo.approvedBy}</div>}
                                </td>
                              )}
                              {moVisibleColumns.includes('actions') && (
                                <td className="py-3.5 px-4 text-right">
                                  <div className="flex items-center justify-end gap-1.5">
                                    {(isApproved || isInProgress) && !isCompleted && (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const res = advanceMoStage(mo.id || mo.moNumber);
                                          setFeedback({
                                            type: 'success',
                                            text: res.isFinished
                                              ? `${res.moNumber} completed Stage 8 (${res.stageName}) and moved to FG Stock (FG-RACK-01).`
                                              : `${res.moNumber} moved to Stage ${res.stageNo}/8: ${res.stageName}`
                                          });
                                        }}
                                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold shadow-2xs cursor-pointer whitespace-nowrap"
                                        title="Advance to next production stage"
                                      >
                                        <span>Stage {Number(mo.currentStage || 1)}/8 →</span>
                                      </button>
                                    )}

                                    {/* Manager Actions */}
                                    {isManager && (
                                      <>
                                        {isPending && (
                                          <>
                                            <button
                                              type="button"
                                              onClick={() => handleApproveMo(mo.id || mo.moNumber)}
                                              className="inline-flex items-center gap-1 px-2.5 py-1 text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-all shadow-2xs active:scale-95 cursor-pointer text-xs font-bold"
                                              title="Approve & Authorize MO"
                                            >
                                              <Check className="w-3.5 h-3.5" />
                                              <span>Approve</span>
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => {
                                                setRejectMoModalData(mo);
                                                setMoRejectionReasonInput('');
                                              }}
                                              className="p-1.5 text-rose-700 hover:text-white hover:bg-rose-600 rounded-xl transition-all shadow-2xs active:scale-95 cursor-pointer border border-rose-200 bg-rose-50"
                                              title="Reject MO with Remarks"
                                            >
                                              <X className="w-3.5 h-3.5" />
                                            </button>
                                          </>
                                        )}
                                        <button
                                          type="button"
                                          onClick={() => handleOpenEditMo(mo)}
                                          className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all cursor-pointer"
                                          title="Edit MO"
                                        >
                                          <Edit className="w-3.5 h-3.5" />
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => setDeleteMoConfirmData(mo)}
                                          className="p-1.5 text-gray-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all cursor-pointer"
                                          title="Delete MO"
                                        >
                                          <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => setViewMoModalData(mo)}
                                          className="p-1.5 text-gray-500 hover:text-purple-600 hover:bg-purple-50 rounded-xl transition-all cursor-pointer"
                                          title="View MO Traveler Details"
                                        >
                                          <Eye className="w-3.5 h-3.5" />
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => handleDownloadMo(mo)}
                                          className="p-1.5 text-gray-500 hover:text-purple-600 hover:bg-purple-50 rounded-xl transition-all cursor-pointer"
                                          title="Download MO Traveler Route Card (.csv)"
                                        >
                                          <Download className="w-3.5 h-3.5" />
                                        </button>
                                      </>
                                    )}

                                    {/* Staff Actions */}
                                    {isStaff && (
                                      <>
                                        {isRejected && (
                                          <button
                                            type="button"
                                            onClick={() => handleOpenReevaluateMo(mo)}
                                            className="p-1.5 text-rose-600 hover:text-white hover:bg-rose-600 rounded-xl transition-all shadow-2xs active:scale-95 cursor-pointer border border-rose-200 bg-rose-50"
                                            title="Re-evaluate & Resubmit Order"
                                          >
                                            <RotateCcw className="w-3.5 h-3.5" />
                                          </button>
                                        )}
                                        <button
                                          type="button"
                                          onClick={() => setViewMoModalData(mo)}
                                          className="p-1.5 text-purple-700 hover:text-white hover:bg-purple-600 rounded-xl transition-all shadow-2xs active:scale-95 cursor-pointer border border-purple-200 bg-purple-50"
                                          title="View MO Traveler Details"
                                        >
                                          <Eye className="w-3.5 h-3.5" />
                                        </button>
                                      </>
                                    )}
                                  </div>
                                </td>
                              )}
                            </tr>

                            {/* Expanded BOM Drawer */}
                            {isExpanded && (
                              <tr className="bg-gray-50/80 border-b border-gray-100">
                                <td colSpan={14} className="p-4 sm:p-5">
                                  <div className="bg-white rounded-2xl border border-gray-200 p-4 space-y-4 shadow-xs">
                                    {/* 8-Stage Interactive Routing Progress */}
                                    <div className="space-y-2 pb-3 border-b border-gray-100">
                                      <div className="flex flex-wrap items-center justify-between gap-2">
                                        <span className="font-bold text-gray-900 text-xs">
                                          8-Stage Production Progress ({mo.fgTransferred ? 'Completed · Moved to FG Stock' : `Current: Stage ${Number(mo.currentStage || 1)}/8`})
                                        </span>
                                        {(isApproved || isInProgress) && !isCompleted && (
                                          <button
                                            type="button"
                                            onClick={() => {
                                              const res = advanceMoStage(mo.id || mo.moNumber);
                                              setFeedback({
                                                type: 'success',
                                                text: res.isFinished
                                                  ? `${res.moNumber} completed all 8 stages and moved to FG Stock (FG-RACK-01).`
                                                  : `${res.moNumber} moved to Stage ${res.stageNo}/8: ${res.stageName}`
                                              });
                                            }}
                                            className="px-3 py-1 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold cursor-pointer"
                                          >
                                            Advance Stage →
                                          </button>
                                        )}
                                      </div>
                                      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
                                        {PUMP_PRODUCTION_STAGES.map((st) => {
                                          const cur = Number(mo.currentStage || 1);
                                          const done = isCompleted || cur > st.stageNo;
                                          const active = !isCompleted && cur === st.stageNo;
                                          const canMove = (isApproved || isInProgress) && !isCompleted;
                                          return (
                                            <button
                                              key={st.stageNo}
                                              type="button"
                                              disabled={!canMove}
                                              onClick={() => {
                                                if (!canMove) return;
                                                const res = advanceMoStage(mo.id || mo.moNumber, st.stageNo);
                                                setFeedback({
                                                  type: 'success',
                                                  text: res.isFinished
                                                    ? `${res.moNumber} completed Stage 8 (${res.stageName}) and moved to FG Stock (FG-RACK-01).`
                                                    : `${res.moNumber} updated to Stage ${res.stageNo}/8: ${res.stageName}`
                                                });
                                              }}
                                              className={`p-2 rounded-xl border text-[10px] space-y-0.5 text-left transition-all ${
                                                canMove ? 'cursor-pointer hover:border-indigo-400' : 'cursor-default'
                                              } ${
                                                done
                                                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                                                  : active
                                                  ? 'bg-indigo-50 border-indigo-300 text-indigo-950 ring-1 ring-indigo-300'
                                                  : 'bg-gray-50 border-gray-200 text-gray-500'
                                              }`}
                                              title={canMove ? `Click to move ${mo.moNumber} to Stage ${st.stageNo}: ${st.name}` : st.name}
                                            >
                                              <div className="font-extrabold flex items-center justify-between">
                                                <span>{st.stageNo}. {st.code}</span>
                                                <span>{done ? '✓' : active ? '●' : ''}</span>
                                              </div>
                                              <div className="font-semibold leading-tight truncate">{st.owner}</div>
                                            </button>
                                          );
                                        })}
                                      </div>
                                    </div>

                                    <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                                      <span className="font-bold text-gray-800 text-xs">
                                        Component Bill of Materials (BOM) Breakdown for {mo.moNumber}
                                      </span>
                                      <span className="text-[11px] font-semibold text-gray-500">
                                        {(mo.items || []).length} Components Registered
                                      </span>
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                                      {(mo.items || [
                                        { itemCode: `${mo.productCode || 'FT'}-CAS`, itemName: 'Pump Casing', requestedQty: mo.targetQuantity || 5 },
                                        { itemCode: `${mo.productCode || 'FT'}-IMP`, itemName: 'Impeller', requestedQty: mo.targetQuantity || 5 },
                                        { itemCode: `${mo.productCode || 'FT'}-SHA`, itemName: 'Shaft', requestedQty: mo.targetQuantity || 5 },
                                        { itemCode: `${mo.productCode || 'FT'}-MOT`, itemName: 'Motor', requestedQty: mo.targetQuantity || 5 }
                                      ]).map((item, idx) => {
                                        const isJwPart = item.isJobWork || item.origin === 'JOB_WORK' || item.itemCode?.includes('CAS') || item.itemCode?.includes('IMP') || item.itemCode?.includes('SA-100');
                                        return (
                                          <div key={idx} className="p-3 bg-gray-50 rounded-xl border border-gray-200 text-xs space-y-1">
                                            <div className="flex items-center justify-between">
                                              <div className="font-mono font-bold text-gray-900">{item.itemCode}</div>
                                              {isJwPart ? (
                                                <span className="px-1.5 py-0.5 rounded-full bg-purple-100 text-purple-800 text-[9px] font-bold border border-purple-200">
                                                  JW Return (OKST)
                                                </span>
                                              ) : (
                                                <span className="px-1.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[9px] font-bold border border-blue-200">
                                                  In-House Stock
                                                </span>
                                              )}
                                            </div>
                                            <div className="text-[11px] text-gray-600">{item.itemName}</div>
                                            <div className="flex items-center justify-between pt-1 border-t border-gray-200 text-[10px]">
                                              <span className="text-gray-500">Required: {item.requestedQty || item.productionQty || 5} NOS</span>
                                              <span className="font-semibold text-emerald-700">✓ In Stock</span>
                                            </div>
                                            {isJwPart && (
                                              <div className="text-[9.5px] text-purple-700 pt-0.5">
                                                Subcontracted: Apex Mechanical Works
                                              </div>
                                            )}
                                          </div>
                                        );
                                      })}
                                    </div>
                                  </div>
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB: MATERIAL REQUISITION SLIPS (MRS)                    */}
        {/* ======================================================== */}
        {activeTab === 'slips' && (
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
              <div>
                <h3 className="text-base font-bold text-gray-900">
                  {mrsSubSection === 'pending'
                    ? 'Material Requisitions Pending Sign-Off'
                    : mrsSubSection === 'approved'
                    ? 'Approved Material Requisitions (Ready to Issue)'
                    : mrsSubSection === 'issued'
                    ? 'Issued Material Requisitions (Stock Deducted)'
                    : 'Material Requisition Slips (MRS) Register'}
                </h3>
                <p className="text-xs text-gray-500">
                  Stores-to-WIP material picking slips, component picking scans & warehouse rack deductions.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsCreateMrsModalOpen(true)}
                  className="flex items-center gap-1.5 px-4 py-2 bg-[#272727] text-white rounded-full text-xs font-bold hover:bg-black transition-all shadow-sm active:scale-95 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>+ New Requisition Slip</span>
                </button>
              </div>
            </div>

            {/* Table Controls: Search & Column Filters */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <div className="text-xs text-gray-500 font-medium">
                Showing <span className="font-bold text-gray-900">{filteredMrs.length}</span> slip{filteredMrs.length !== 1 ? 's' : ''}
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search slip, OA, item..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-8 pr-3 py-1.5 text-xs bg-gray-50 border border-gray-200 rounded-full w-48 sm:w-56 focus:outline-none focus:ring-1 focus:ring-purple-500"
                  />
                </div>

                <ColumnVisibilityDropdown
                  columns={MRS_COLUMNS_DEF}
                  visibleKeys={mrsVisibleColumns}
                  onToggleKey={(k) => setMrsVisibleColumns(prev => prev.includes(k) ? prev.filter(x => x !== k) : [...prev, k])}
                  onShowAll={() => setMrsVisibleColumns(MRS_COLUMNS_DEF.map(c => c.key))}
                  onReset={() => setMrsVisibleColumns(MRS_COLUMNS_DEF.map(c => c.key))}
                  label="Filter Columns"
                />
              </div>
            </div>

            {/* Table */}
            {filteredMrs.length === 0 ? (
              <EmptyState
                icon={FileSpreadsheet}
                title="No Material Requisitions Found"
                description="Zero material requisition slips match your selection."
              />
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-gray-100">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-gray-50/70 border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                      {mrsVisibleColumns.includes('slipNumber') && <th className="py-3 px-4">MRS Slip No</th>}
                      {mrsVisibleColumns.includes('moNumber') && <th className="py-3 px-4">Linked OA</th>}
                      {mrsVisibleColumns.includes('itemCode') && <th className="py-3 px-4">Component Code</th>}
                      {mrsVisibleColumns.includes('itemName') && <th className="py-3 px-4">Description</th>}
                      {mrsVisibleColumns.includes('requestedQuantity') && <th className="py-3 px-4 text-center">Requested Qty</th>}
                      {mrsVisibleColumns.includes('issuedQuantity') && <th className="py-3 px-4 text-center">Issued Qty</th>}
                      {mrsVisibleColumns.includes('sourceRack') && <th className="py-3 px-4 text-center">Rack</th>}
                      {mrsVisibleColumns.includes('status') && <th className="py-3 px-4 text-center">Status</th>}
                      {mrsVisibleColumns.includes('priority') && <th className="py-3 px-4 text-center">Priority</th>}
                      {mrsVisibleColumns.includes('createdBy') && <th className="py-3 px-4">Requested By</th>}
                      {mrsVisibleColumns.includes('actions') && <th className="py-3 px-4 text-right">Actions</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 bg-white">
                    {filteredMrs.map(slip => {
                      const isPending = (slip.status || '').toUpperCase() === 'PENDING_APPROVAL';
                      const isApproved = (slip.status || '').toUpperCase() === 'APPROVED';
                      const isIssued = (slip.status || '').toUpperCase() === 'ISSUED';

                      return (
                        <tr key={slip.id || slip.slipNumber} className="hover:bg-gray-50/70 transition-colors">
                          {mrsVisibleColumns.includes('slipNumber') && (
                            <td className="py-3.5 px-4 font-mono font-bold text-[#272727]">
                              <span className="px-2 py-0.5 rounded bg-gray-100 border border-gray-200">{slip.slipNumber}</span>
                            </td>
                          )}
                          {mrsVisibleColumns.includes('moNumber') && (
                            <td className="py-3.5 px-4 font-mono text-purple-700 font-semibold">{slip.moNumber}</td>
                          )}
                          {mrsVisibleColumns.includes('itemCode') && (
                            <td className="py-3.5 px-4 font-mono">
                              <div className="font-bold text-gray-800">{slip.itemCode}</div>
                              {slip.isJobWork || slip.origin === 'JOB_WORK' || slip.itemCode?.includes('CAS') || slip.itemCode?.includes('IMP') || slip.itemCode?.includes('SA-100') ? (
                                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-purple-100 text-purple-800 border border-purple-200 mt-0.5">
                                  <Layers className="w-2.5 h-2.5" />
                                  <span>JW Return OKST</span>
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-blue-50 text-blue-700 border border-blue-200 mt-0.5">
                                  <span>In-House Stock</span>
                                </span>
                              )}
                            </td>
                          )}
                          {mrsVisibleColumns.includes('itemName') && (
                            <td className="py-3.5 px-4 text-gray-700">{slip.itemName}</td>
                          )}
                          {mrsVisibleColumns.includes('requestedQuantity') && (
                            <td className="py-3.5 px-4 text-center font-mono font-bold text-gray-900">{slip.requestedQuantity} {slip.uom || 'NOS'}</td>
                          )}
                          {mrsVisibleColumns.includes('issuedQuantity') && (
                            <td className="py-3.5 px-4 text-center font-mono font-bold text-emerald-700">{slip.issuedQuantity || 0}</td>
                          )}
                          {mrsVisibleColumns.includes('sourceRack') && (
                            <td className="py-3.5 px-4 text-center font-mono text-gray-600">📍 {slip.sourceRack || 'RCK-A-01'}</td>
                          )}
                          {mrsVisibleColumns.includes('status') && (
                            <td className="py-3.5 px-4 text-center">
                              {isPending ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-200">
                                  <Clock className="w-3 h-3 text-amber-600 animate-spin" />
                                  <span>Pending Sign-Off</span>
                                </span>
                              ) : (
                                <StatusBadge status={slip.status} />
                              )}
                            </td>
                          )}
                          {mrsVisibleColumns.includes('priority') && (
                            <td className="py-3.5 px-4 text-center">
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-gray-100 text-gray-700">
                                {slip.priority || 'Medium'}
                              </span>
                            </td>
                          )}
                          {mrsVisibleColumns.includes('createdBy') && (
                            <td className="py-3.5 px-4 text-gray-700">{slip.createdBy}</td>
                          )}
                          {mrsVisibleColumns.includes('actions') && (
                            <td className="py-3.5 px-4 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setViewMrsModalSlip(slip)}
                                  className="p-1.5 text-purple-700 hover:bg-purple-50 border border-purple-200 rounded-lg transition-all cursor-pointer"
                                  title="View Component Details & Current OKST Stock"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                </button>
                                {isPending && isManager && (
                                  <button
                                    type="button"
                                    onClick={() => handleApproveMrs(slip.id || slip.slipNumber)}
                                    className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-all shadow-2xs active:scale-95 cursor-pointer"
                                  >
                                    Approve
                                  </button>
                                )}
                                {isApproved && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedMrsForIssue(slip);
                                      setIssueMrsForm({
                                        rackLocation: slip.sourceRack || 'RCK-A-01',
                                        scannedSerialsText: `${slip.itemCode || 'FT-CMP'}-0001`
                                      });
                                      setIsIssueMrsModalOpen(true);
                                    }}
                                    className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition-all shadow-2xs active:scale-95 cursor-pointer"
                                  >
                                    Issue Goods
                                  </button>
                                )}
                                {isManager && (
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteMrs(slip.id || slip.slipNumber)}
                                    className="p-1.5 text-gray-400 hover:text-rose-600 rounded-lg"
                                    title="Void MRS"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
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

            {/* POPUP: VIEW MRS COMPONENT DETAILS & CURRENT OKST STOCK AGAINST FG */}
            {viewMrsModalSlip && (() => {
              const fgCode = String(viewMrsModalSlip.itemCode || viewMrsModalSlip.productCode || '').toUpperCase();
              const fgQty = Math.max(1, Number(viewMrsModalSlip.requestedQuantity || 1));
              const fgItem = items.find((i) => String(i.code || i.item_code || '').toUpperCase() === fgCode) || {};
              const getLiveOkst = (code) => {
                const u = String(code || '').toUpperCase();
                const it = items.find((i) => String(i.code || i.item_code || '').toUpperCase() === u);
                if (it && (it.currentStock !== undefined || it.okstQty !== undefined)) {
                  return Math.max(0, Number(it.currentStock ?? it.okstQty ?? 0));
                }
                return componentIdentities.filter((c) => String(c.itemCode || '').toUpperCase() === u && c.qualityStatus === 'OKST' && c.custodyLocation !== 'PRODUCTION' && c.custodyLocation !== 'JOB_WORKER' && c.lifecycleStatus !== 'WIP').length;
              };
              const bom = selectEffectiveBom(fgCode, (viewMrsModalSlip.createdAt || new Date().toISOString()).slice(0, 10), boms);
              const rawLines = bom?.components || bom?.lines || [];
              const compRows = rawLines.map((ln, idx) => {
                const cCode = ln.componentCode || ln.itemCode || ln.component_code || `COMP-${idx + 1}`;
                const cItem = items.find((i) => String(i.code || i.item_code || '').toUpperCase() === String(cCode).toUpperCase()) || {};
                const perUnit = Number(ln.quantity ?? ln.qty ?? ln.qtyPerUnit ?? 1);
                const scrapPct = Number(ln.scrapPct ?? ln.scrapPercentage ?? 0);
                const reqQty = Math.ceil(perUnit * fgQty * (1 + scrapPct / 100) * 100) / 100;
                const okst = getLiveOkst(cCode);
                const shortage = Math.max(0, Math.round((reqQty - okst) * 100) / 100);
                return {
                  itemCode: cCode,
                  name: cItem.name || cItem.item_name || ln.componentName || ln.itemName || cCode,
                  description: cItem.description || ln.description || cItem.specification || `BOM ${perUnit}/FG${scrapPct > 0 ? ` (+${scrapPct}% scrap)` : ''}`,
                  uom: ln.uom || cItem.uom || 'NOS',
                  perUnit,
                  scrapPct,
                  reqQty,
                  okst,
                  shortage,
                  balance: Math.round((okst - reqQty) * 100) / 100
                };
              });
              const seen = new Set(compRows.map((r) => String(r.itemCode).toUpperCase()));
              if (compRows.length === 0) {
                const okst = getLiveOkst(fgCode);
                compRows.push({
                  itemCode: fgCode,
                  name: viewMrsModalSlip.itemName || fgItem.name || fgCode,
                  description: fgItem.description || viewMrsModalSlip.remarks || 'Primary FG MR Item',
                  uom: viewMrsModalSlip.uom || fgItem.uom || 'NOS',
                  perUnit: 1,
                  scrapPct: 0,
                  reqQty: fgQty,
                  okst,
                  shortage: Math.max(0, fgQty - okst),
                  balance: okst - fgQty
                });
                seen.add(fgCode);
              }
              if (compRows.length < 6) {
                [
                  { code: 'RM-CAST-1530', name: 'Cast Iron Pump Casing (Raw)', desc: 'Machining & hydraulic leak test', perUnit: 1, uom: 'NOS' },
                  { code: 'CU-WIRE-1.0', name: 'Enamelled Copper Winding Wire 1.0mm', desc: 'Direct to Stator Winding', perUnit: 2, uom: 'KG' },
                  { code: 'VARN-WIND', name: 'Insulating Winding Varnish', desc: 'Direct to Stator Winding', perUnit: 0.5, uom: 'LTR' },
                  { code: 'SFG-CAS-COAT', name: 'Machined Casing (Anti-Rust Coating)', desc: 'Job Work DC coating', perUnit: 1, uom: 'NOS' },
                  { code: 'BO-SEAL-32', name: 'Silicon Carbide Mechanical Seal 32mm', desc: 'Direct to Assembly', perUnit: 1, uom: 'NOS' },
                  { code: 'BO-BRG-6205', name: 'Deep Groove Ball Bearing 6205-2RS', desc: 'Direct to Assembly', perUnit: 2, uom: 'NOS' },
                  { code: 'FS-WSH-M8', name: 'SS 316 Fasteners & Washers Kit M8', desc: 'Direct to Assembly', perUnit: 8, uom: 'NOS' },
                  { code: 'TERM-BLK', name: 'Terminal Block & Gland Assembly', desc: 'Direct to Assembly', perUnit: 1, uom: 'NOS' },
                  { code: 'PAINT-EPOXY', name: 'Epoxy Blue Industrial Paint', desc: 'Direct to Painting', perUnit: 0.5, uom: 'LTR' },
                  { code: 'PKG-CRATE-FG', name: 'Wooden Export Crate & Nameplate', desc: 'Direct to Test & Packing', perUnit: 1, uom: 'SET' }
                ].forEach((ext) => {
                  if (seen.has(ext.code)) return;
                  const cItem = items.find((i) => String(i.code || i.item_code || '').toUpperCase() === ext.code) || {};
                  const reqQty = Math.ceil(ext.perUnit * fgQty * 100) / 100;
                  const okst = getLiveOkst(ext.code);
                  compRows.push({
                    itemCode: ext.code,
                    name: cItem.name || cItem.item_name || ext.name,
                    description: cItem.description || ext.desc,
                    uom: cItem.uom || ext.uom,
                    perUnit: ext.perUnit,
                    scrapPct: 0,
                    reqQty,
                    okst,
                    shortage: Math.max(0, Math.round((reqQty - okst) * 100) / 100),
                    balance: Math.round((okst - reqQty) * 100) / 100
                  });
                  seen.add(ext.code);
                });
              }
              const readyCount = compRows.filter((r) => r.shortage === 0).length;
              const shortCount = compRows.length - readyCount;

              return (
                <div
                  className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
                  onClick={() => setViewMrsModalSlip(null)}
                >
                  <div
                    className="bg-white rounded-3xl max-w-5xl w-full shadow-2xl border border-gray-200 max-h-[90vh] overflow-y-auto p-6 space-y-4"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex items-start justify-between border-b border-gray-100 pb-3">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700">Production · MR Component Availability</span>
                        <h3 className="text-lg font-black text-gray-900">
                          {viewMrsModalSlip.slipNumber} — {viewMrsModalSlip.itemCode} ({viewMrsModalSlip.itemName})
                        </h3>
                        <p className="text-xs text-gray-500 mt-0.5">
                          OA Ref: <span className="font-mono font-bold text-indigo-700">{viewMrsModalSlip.oaNo || viewMrsModalSlip.moNumber || '—'}</span> · FG Qty: <span className="font-mono font-bold text-gray-900">{fgQty} {viewMrsModalSlip.uom || 'NOS'}</span> · Current FG OKST: <span className="font-mono font-bold text-emerald-700">{getLiveOkst(fgCode)} {fgItem.uom || 'NOS'}</span>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setViewMrsModalSlip(null)}
                        className="p-2 rounded-full hover:bg-gray-100 text-gray-500 cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                      <span className="px-2.5 py-1 rounded-full bg-gray-100 text-gray-800">{compRows.length} Component Items</span>
                      <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">{readyCount} OKST Ready</span>
                      {shortCount > 0 && (
                        <span className="px-2.5 py-1 rounded-full bg-rose-50 text-rose-800 border border-rose-200">{shortCount} Shortage</span>
                      )}
                    </div>

                    <div className="overflow-x-auto border border-gray-200 rounded-2xl">
                      <table className="w-full text-xs text-left border-collapse bg-white">
                        <thead className="bg-gray-50 border-b border-gray-200 text-gray-600 uppercase text-[10px]">
                          <tr>
                            <th className="py-3 px-4 font-bold">Item Code</th>
                            <th className="py-3 px-3 font-bold">Name &amp; Description</th>
                            <th className="py-3 px-3 text-right font-bold">Qty / FG</th>
                            <th className="py-3 px-3 text-right font-bold">Required Stock (× {fgQty} FG)</th>
                            <th className="py-3 px-3 text-right font-bold">Current OKST</th>
                            <th className="py-3 px-3 text-right font-bold">Shortage / Excess</th>
                            <th className="py-3 px-4 text-center font-bold">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {compRows.map((c) => (
                            <tr key={c.itemCode} className="hover:bg-gray-50">
                              <td className="py-2.5 px-4 font-mono font-bold text-gray-900 whitespace-nowrap">{c.itemCode}</td>
                              <td className="py-2.5 px-3">
                                <div className="font-semibold text-gray-900">{c.name}</div>
                                <div className="text-[11px] text-gray-500">{c.description}</div>
                              </td>
                              <td className="py-2.5 px-3 text-right font-mono text-gray-600 whitespace-nowrap">
                                {c.perUnit} {c.uom}/FG{c.scrapPct > 0 ? <span className="block text-[9.5px] text-amber-700">+{c.scrapPct}% scrap</span> : null}
                              </td>
                              <td className="py-2.5 px-3 text-right font-mono font-bold whitespace-nowrap">
                                {c.reqQty} {c.uom}
                                <span className="block text-[9.5px] font-normal text-gray-400">{c.perUnit} × {fgQty}</span>
                              </td>
                              <td className={`py-2.5 px-3 text-right font-mono font-bold whitespace-nowrap ${c.shortage === 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                                {c.okst} {c.uom}
                              </td>
                              <td className={`py-2.5 px-3 text-right font-mono font-bold whitespace-nowrap ${c.balance >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                                {c.balance >= 0 ? `+${c.balance}` : c.balance} {c.uom}
                              </td>
                              <td className="py-2.5 px-4 text-center whitespace-nowrap">
                                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                                  c.shortage === 0
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                    : 'bg-rose-50 text-rose-700 border-rose-200'
                                }`}>
                                  {c.shortage === 0 ? 'OKST Ready' : `Short ${c.shortage}`}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-gray-100">
                      <span className="text-[11px] font-semibold text-gray-500">
                        {shortCount === 0
                          ? `All ${compRows.length} component(s) have sufficient OKST stock.`
                          : `${shortCount} component(s) short in OKST — receive stock via Purchase/IQC before issuing.`}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setViewMrsModalSlip(null)}
                          className="px-5 py-2 rounded-full border border-gray-300 text-gray-700 hover:bg-gray-50 text-xs font-bold cursor-pointer"
                        >
                          Close
                        </button>
                        {String(viewMrsModalSlip.status || '').toUpperCase() === 'ISSUED' ? (
                          <span className="px-4 py-2 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-200 text-xs font-bold inline-flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Issued to Production</span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={shortCount > 0}
                            onClick={() => {
                              try {
                                const slipId = viewMrsModalSlip.id || viewMrsModalSlip.slipNumber;
                                if (String(viewMrsModalSlip.status || '').toUpperCase() !== 'APPROVED') {
                                  approveMaterialRequisitionSlip(slipId, currentEmployee);
                                }
                                setFeedback({
                                  type: 'success',
                                  text: `${viewMrsModalSlip.slipNumber}: All ${compRows.length} items verified OKST Ready — approved & ready in Stores Issue MR / Track OA Status!`
                                });
                                setViewMrsModalSlip(null);
                              } catch (err) {
                                setFeedback({ type: 'error', text: err.message });
                              }
                            }}
                            title={shortCount > 0 ? 'Resolve shortages before issuing to Production' : 'All items available — approve for Production'}
                            className="px-5 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
                          >
                            <ArrowRight className="w-3.5 h-3.5" />
                            <span>Issue to Production</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB: ISSUE JOB WORK (PRODUCTION PLANNER → JOB WORK)      */}
        {/* ======================================================== */}
        {activeTab === 'issue_jobwork' && (() => {
          const jwEligibleItems = (() => {
            const subcon = items.filter((it) => {
              const pt = String(it.procurementType || it.makeOrBuy || '').toUpperCase();
              const sp = String(it.specialProcurement || '').toUpperCase();
              return pt.includes('SUBCONTRACT') || sp.includes('SUBCONTRACT') || it.jobWorkRequired === true;
            });
            const others = items.filter((it) => !subcon.includes(it));
            return [...subcon, ...others];
          })();

          const totalBaseCost = jwLines.reduce((sum, l) => sum + ((Number(l.qty) || 0) * (Number(l.rate) || 0)), 0);
          const totalTaxAmt = jwLines.reduce((sum, l) => sum + ((Number(l.qty) || 0) * (Number(l.rate) || 0) * ((Number(l.taxPct) || 0) / 100)), 0);
          const grandTotal = totalBaseCost + totalTaxAmt;

          const yearSuffix = new Date().getFullYear().toString().slice(-2);
          const nextJwoNumber = `JWO-${yearSuffix}-${String(jwManufacturingOrders.length + 1).padStart(4, '0')}`;

          const handleSubmitJobWork = (e) => {
            e.preventDefault();
            const validLines = jwLines.filter((l) => l.itemCode && Number(l.qty) > 0);
            if (validLines.length === 0) {
              setFeedback({ type: 'error', text: 'Please select at least one Job Work Item with Qty > 0.' });
              return;
            }
            if (!jwForm.expectedReturnDate) {
              setFeedback({ type: 'error', text: 'Expected Return Date is required.' });
              return;
            }
            try {
              const created = createJwManufacturingOrder({
                ...jwForm,
                jwoNumber: nextJwoNumber,
                processName: jwForm.processType,
                lines: validLines,
                status: 'PENDING_APPROVAL',
                sourceModule: 'Production Planner'
              });
              setFeedback({
                type: 'success',
                text: `Job Work ${created.moNumber} (${created.processType}, ${validLines.length} line(s)) submitted and synced live to the Job Work Portal!`
              });
              setJwForm({
                dcNumber: '',
                processType: 'CNC Machining',
                priority: 'Normal',
                requestedDispatchDate: '',
                expectedReturnDate: '2027-01-01',
                referenceMo: '',
                stageReference: '',
                processDescription: '',
                deliveryInstructions: ''
              });
              setJwLines([{ itemCode: '', itemName: '', qty: 1, rate: 0, allowedLossPct: 0, taxPct: 0, processRef: '' }]);
            } catch (err) {
              setFeedback({ type: 'error', text: err.message });
            }
          };

          return (
            <div className="space-y-6 animate-in fade-in duration-200">
              {/* Create Job Work Form Card */}
              <form onSubmit={handleSubmitJobWork} className="bg-white rounded-[28px] border border-gray-200 p-6 shadow-finsera space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-gray-100">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-teal-700">Production Planner · External Subcontracting</span>
                    <h3 className="text-lg font-extrabold text-gray-900">Create Job Work Request</h3>
                    <p className="text-xs text-gray-500">Submitted requests appear immediately inside the separate <strong>Job Work Portal</strong> (`/job-work`).</p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-teal-50 text-teal-800 border border-teal-200 text-xs font-bold">
                    {jwManufacturingOrders.length} Total JW Orders
                  </span>
                </div>

                {/* Top Header Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                  <div>
                    <label className="flex items-center justify-between font-bold text-gray-700 mb-1">
                      <span>JWO Request Number <span className="text-rose-500">*</span></span>
                      <span className="px-2 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-200 text-[9px] font-extrabold uppercase">
                        Auto-Generated
                      </span>
                    </label>
                    <input
                      type="text"
                      readOnly
                      value={nextJwoNumber}
                      className="w-full px-3.5 py-2.5 bg-teal-50/60 border border-teal-200 rounded-xl font-mono font-black text-teal-900 cursor-not-allowed"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-gray-700 mb-1">DC Number</label>
                    <input
                      type="text"
                      placeholder="e.g. DC-26-0045"
                      value={jwForm.dcNumber}
                      onChange={(e) => setJwForm({ ...jwForm, dcNumber: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl font-mono text-gray-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Process Type <span className="text-rose-500">*</span></label>
                    <select
                      required
                      value={jwForm.processType}
                      onChange={(e) => setJwForm({ ...jwForm, processType: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
                    >
                      <option value="CNC Machining">CNC Machining</option>
                      <option value="Surface Coating / Painting">Surface Coating / Painting</option>
                      <option value="Heat Treatment">Heat Treatment</option>
                      <option value="Dynamic Balancing">Dynamic Balancing</option>
                      <option value="Stator Winding">Stator Winding</option>
                      <option value="Grinding & Finishing">Grinding &amp; Finishing</option>
                      <option value="Casting Fettling">Casting Fettling</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Priority</label>
                    <select
                      value={jwForm.priority}
                      onChange={(e) => setJwForm({ ...jwForm, priority: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
                    >
                      <option value="Normal">Normal</option>
                      <option value="High">High</option>
                      <option value="Urgent">Urgent</option>
                      <option value="Low">Low</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Requested Dispatch Date</label>
                    <input
                      type="date"
                      value={jwForm.requestedDispatchDate}
                      onChange={(e) => setJwForm({ ...jwForm, requestedDispatchDate: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl font-mono text-gray-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Expected Return Date <span className="text-rose-500">*</span></label>
                    <input
                      type="date"
                      required
                      value={jwForm.expectedReturnDate}
                      onChange={(e) => setJwForm({ ...jwForm, expectedReturnDate: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl font-mono font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Reference Manufacturing Order</label>
                    <input
                      type="text"
                      placeholder="e.g. MO-2026-0012"
                      value={jwForm.referenceMo}
                      onChange={(e) => setJwForm({ ...jwForm, referenceMo: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl font-mono text-gray-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Production Stage Reference</label>
                    <input
                      type="text"
                      placeholder="e.g. Stage 2 — Machining"
                      value={jwForm.stageReference}
                      onChange={(e) => setJwForm({ ...jwForm, stageReference: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Process Description</label>
                    <textarea
                      rows={2}
                      placeholder="Scope of external work, tolerances, or special handling…"
                      value={jwForm.processDescription}
                      onChange={(e) => setJwForm({ ...jwForm, processDescription: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Delivery Instructions / Remarks</label>
                    <textarea
                      rows={2}
                      placeholder="Packing, vehicle, or vendor delivery notes…"
                      value={jwForm.deliveryInstructions}
                      onChange={(e) => setJwForm({ ...jwForm, deliveryInstructions: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                </div>

                {/* Component Lines (Matching Uploaded Screenshot Layout) */}
                <div className="pt-4 border-t border-gray-200 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-extrabold text-gray-900">Component Lines ({jwLines.length})</h4>
                      <span className="px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-600 text-[11px] font-bold">
                        Eligible Items ({jwEligibleItems.length})
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setJwLines((prev) => [...prev, { itemCode: '', itemName: '', qty: 1, rate: 0, allowedLossPct: 0, taxPct: 0, processRef: '' }])}
                      className="px-4 py-1.5 rounded-full border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold cursor-pointer inline-flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Component Row</span>
                    </button>
                  </div>

                  {jwLines.map((line, idx) => (
                      <div key={idx} className="p-4 rounded-2xl border border-gray-200 bg-gray-50/40 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-black uppercase tracking-wider text-emerald-700">COMPONENT {idx + 1}</span>
                          {jwLines.length > 1 && (
                            <button
                              type="button"
                              onClick={() => setJwLines((prev) => prev.filter((_, i) => i !== idx))}
                              className="text-xs font-bold text-rose-600 hover:text-rose-800 cursor-pointer"
                            >
                              Remove
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 text-xs">
                          <div className="lg:col-span-6">
                            <label className="block font-bold text-gray-700 mb-1">Job Work Item <span className="text-rose-500">*</span></label>
                            <select
                              required
                              value={line.itemCode}
                              onChange={(e) => {
                                const code = e.target.value;
                                const found = jwEligibleItems.find((it) => (it.code || it.item_code) === code);
                                setJwLines((prev) => prev.map((row, i) => i === idx ? {
                                  ...row,
                                  itemCode: code,
                                  itemName: found ? (found.name || found.item_name || code) : ''
                                } : row));
                              }}
                              className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-full text-gray-900 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                            >
                              <option value="">Select approved Job Work item...</option>
                              {jwEligibleItems.map((it) => {
                                const c = it.code || it.item_code;
                                return (
                                  <option key={c} value={c}>
                                    {c} — {it.name || it.item_name}
                                  </option>
                                );
                              })}
                            </select>
                          </div>

                          <div className="lg:col-span-2">
                            <label className="block font-bold text-gray-700 mb-1">Qty <span className="text-rose-500">*</span></label>
                            <input
                              type="number"
                              min="1"
                              required
                              value={line.qty}
                              onChange={(e) => setJwLines((prev) => prev.map((row, i) => i === idx ? { ...row, qty: Number(e.target.value) } : row))}
                              className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-full font-mono font-bold text-gray-900"
                            />
                          </div>

                          <div className="lg:col-span-4">
                            <label className="block font-bold text-gray-700 mb-1">Process Ref</label>
                            <input
                              type="text"
                              placeholder="Optional spec / drawing note"
                              value={line.processRef}
                              onChange={(e) => setJwLines((prev) => prev.map((row, i) => i === idx ? { ...row, processRef: e.target.value } : row))}
                              className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-full text-gray-900"
                            />
                          </div>
                        </div>
                      </div>
                  ))}
                </div>

                {/* Footer Submit */}
                <div className="flex flex-wrap items-center justify-end gap-4 pt-4 border-t border-gray-200">
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-md cursor-pointer inline-flex items-center gap-2"
                  >
                    <Truck className="w-4 h-4" />
                    <span>Submit for Job Work</span>
                  </button>
                </div>
              </form>

              {/* Submitted Job Work Requests Register (Live from Job Work store) */}
              <div className="bg-white rounded-[28px] border border-gray-200 p-6 shadow-finsera space-y-3">
                <h4 className="text-sm font-extrabold text-gray-900">Submitted Job Work Orders (Synced with Job Work Portal)</h4>
                <div className="overflow-x-auto border border-gray-200 rounded-2xl">
                  <table className="w-full text-xs text-left border-collapse bg-white">
                    <thead className="bg-gray-50 border-b border-gray-200 text-gray-600 uppercase text-[10px]">
                      <tr>
                        <th className="py-3 px-4">JWO Request No</th>
                        <th className="py-3 px-3">DC No</th>
                        <th className="py-3 px-3">Process Type</th>
                        <th className="py-3 px-3">Item(s)</th>
                        <th className="py-3 px-3 text-right">Qty</th>
                        <th className="py-3 px-3">Return Date</th>
                        <th className="py-3 px-3">Priority</th>
                        <th className="py-3 px-4 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {jwManufacturingOrders.slice(0, 15).map((jw) => (
                        <tr key={jw.id || jw.moNumber} className="hover:bg-gray-50">
                          <td className="py-3 px-4 font-mono font-bold text-teal-800">{jw.jwoRequestNumber || jw.moNumber}</td>
                          <td className="py-3 px-3 font-mono text-gray-700">{jw.dcNumber || jw.dc_no || '—'}</td>
                          <td className="py-3 px-3 font-semibold text-gray-900">{jw.processType || jw.processName}</td>
                          <td className="py-3 px-3">
                            <span className="font-mono font-bold text-gray-800">{jw.outputItemCode}</span>
                            <span className="block text-[11px] text-gray-500">{jw.outputItemName}</span>
                          </td>
                          <td className="py-3 px-3 text-right font-mono font-bold">{jw.plannedQuantity || 0}</td>
                          <td className="py-3 px-3 font-mono text-gray-600">{jw.expectedReturnDate || jw.expectedCompletionDate || '—'}</td>
                          <td className="py-3 px-3">{jw.priority || 'Normal'}</td>
                          <td className="py-3 px-4 text-right">
                            <StatusBadge status={jw.status || 'PENDING_APPROVAL'} />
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

        {activeTab === 'wip' && (
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-gray-100">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-gray-900">Machining &amp; Shop Floor WIP Moves</h3>
                <p className="text-xs text-gray-500">Operation-to-operation workstation transfers and scrap tracking ({wipOperations.length} logs).</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsLogMoveModalOpen(true)}
                  className="px-4 py-2 bg-[#272727] text-white rounded-full text-xs font-bold hover:bg-black cursor-pointer"
                >
                  + Log WIP Move
                </button>
                <button
                  type="button"
                  onClick={() => setIsScrapModalOpen(true)}
                  className="px-4 py-2 bg-rose-50 text-rose-700 border border-rose-200 rounded-full text-xs font-bold hover:bg-rose-100 cursor-pointer"
                >
                  Log Machining Scrap
                </button>
              </div>
            </div>
            {wipOperations.length === 0 ? (
              <div className="p-8 text-center text-xs text-gray-500 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                No WIP workstation moves logged yet. Click &ldquo;+ Log WIP Move&rdquo; to record an operation transfer.
              </div>
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-gray-100">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gray-50 text-gray-500 uppercase text-[10px]">
                    <tr>
                      <th className="py-3 px-4">Move / Serial</th>
                      <th className="py-3 px-4">Item Code</th>
                      <th className="py-3 px-4">From -&gt; To</th>
                      <th className="py-3 px-4">Workstation</th>
                      <th className="py-3 px-4">Operator</th>
                      <th className="py-3 px-4">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {wipOperations.slice(0, 25).map((op, idx) => (
                      <tr key={op.id || op.moveId || idx} className="hover:bg-gray-50/70">
                        <td className="py-3 px-4 font-mono font-bold text-gray-900">{op.pieceSerial || op.componentId || op.moveId || `WIP-${idx + 1}`}</td>
                        <td className="py-3 px-4 font-mono text-gray-700">{op.itemCode || '—'}</td>
                        <td className="py-3 px-4">{op.fromOp || op.fromStage || 'Stores'} -&gt; {op.toOp || op.toStage || op.operation || 'Machining'}</td>
                        <td className="py-3 px-4">{op.machineId || op.workstation || 'CNC-01'}</td>
                        <td className="py-3 px-4">{op.operator || 'Shop Floor Operator'}</td>
                        <td className="py-3 px-4 text-gray-500 font-mono">{op.timestamp || op.createdAt || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}



            {/* POPUP: VIEW MRS COMPONENT DETAILS & CURRENT OKST STOCK AGAINST FG */}
          </div>
        )}

        {activeTab === 'assembly' && (
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-gray-100">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-gray-900">Pump Assembly Build Register</h3>
                <p className="text-xs text-gray-500">Serialized pump assemblies linked to Manufacturing Orders and child component batches ({assemblies.length} builds).</p>
              </div>
              <button
                type="button"
                onClick={() => navigateToTab('stages')}
                className="px-4 py-2 bg-[#272727] text-white rounded-full text-xs font-bold hover:bg-black cursor-pointer"
              >
                Open Production Stages
              </button>
            </div>
            {assemblies.length === 0 ? (
              <div className="p-8 text-center text-xs text-gray-500 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                No pump assemblies recorded in this session.
              </div>
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-gray-100">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gray-50 text-gray-500 uppercase text-[10px]">
                    <tr>
                      <th className="py-3 px-4">Assembly / Serial</th>
                      <th className="py-3 px-4">MO Number</th>
                      <th className="py-3 px-4">Model</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {assemblies.slice(0, 25).map((a, idx) => (
                      <tr key={a.id || a.pumpSerial || idx} className="hover:bg-gray-50/70">
                        <td className="py-3 px-4 font-mono font-bold text-gray-900">{a.pumpSerial || a.assemblyNumber || a.id}</td>
                        <td className="py-3 px-4 font-mono text-gray-700">{a.moNumber || '—'}</td>
                        <td className="py-3 px-4">{a.productModel || a.itemName || 'Pump Assembly'}</td>
                        <td className="py-3 px-4 font-semibold">{a.status || 'Assembled'}</td>
                        <td className="py-3 px-4 text-gray-500 font-mono">{a.assembledAt || a.createdAt || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}



            {/* POPUP: VIEW MRS COMPONENT DETAILS & CURRENT OKST STOCK AGAINST FG */}
          </div>
        )}

        {activeTab === 'tests' && (
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-gray-100">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-gray-900">Pump Hydraulic &amp; Performance Testing</h3>
                <p className="text-xs text-gray-500">Stage 6 hydraulic, head, flow, current &amp; noise certification records ({pumpTests.length} tests).</p>
              </div>
              <button
                type="button"
                onClick={() => setIsTestModalOpen(true)}
                className="px-4 py-2 bg-[#272727] text-white rounded-full text-xs font-bold hover:bg-black cursor-pointer"
              >
                + Record Pump Test
              </button>
            </div>
            {pumpTests.length === 0 ? (
              <div className="p-8 text-center text-xs text-gray-500 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                No pump performance test records logged yet. Click &ldquo;+ Record Pump Test&rdquo; to certify a serialized pump.
              </div>
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-gray-100">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gray-50 text-gray-500 uppercase text-[10px]">
                    <tr>
                      <th className="py-3 px-4">Pump Serial</th>
                      <th className="py-3 px-4">Result</th>
                      <th className="py-3 px-4">Flow / Head</th>
                      <th className="py-3 px-4">Inspector</th>
                      <th className="py-3 px-4">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {pumpTests.slice(0, 25).map((t, idx) => (
                      <tr key={t.id || t.pumpSerial || idx} className="hover:bg-gray-50/70">
                        <td className="py-3 px-4 font-mono font-bold text-gray-900">{t.pumpSerial || t.serialNumber || '—'}</td>
                        <td className="py-3 px-4 font-bold">{t.result || t.status || 'PASS'}</td>
                        <td className="py-3 px-4 font-mono">{t.flowRate || t.flow || '—'} / {t.head || '—'}</td>
                        <td className="py-3 px-4">{t.testedBy || 'QA Test Rig'}</td>
                        <td className="py-3 px-4 text-gray-500 font-mono">{t.testedAt || t.createdAt || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}



            {/* POPUP: VIEW MRS COMPONENT DETAILS & CURRENT OKST STOCK AGAINST FG */}
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB: PRODUCTION REPORTS WORKSPACE (INLINE PREVIEW & CSV) */}
        {/* ======================================================== */}
        {activeTab === 'reports' && (
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-4 animate-in fade-in duration-200">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-700 flex items-center justify-center border border-purple-200 shadow-2xs shrink-0 mt-0.5">
                  <FileSpreadsheet className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base sm:text-lg font-bold text-gray-900">
                      {activeReportConfig.title}
                    </h3>
                    <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-purple-100 text-purple-800">
                      Categorized Report
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {activeReportConfig.description}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 flex-wrap">
                <ColumnVisibilityDropdown
                  columns={activeReportConfig.columns}
                  visibleKeys={reportVisibleColumns}
                  onToggleKey={(k) => setReportVisibleColumns(prev => prev.includes(k) ? prev.filter(x => x !== k) : [...prev, k])}
                  onShowAll={() => setReportVisibleColumns(activeReportConfig.columns.map(c => c.key))}
                  onReset={() => setReportVisibleColumns(activeReportConfig.columns.map(c => c.key))}
                  label="Filter Columns"
                />

                <button
                  type="button"
                  onClick={handleExportCsv}
                  disabled={reportRows.length === 0}
                  className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white rounded-full text-xs font-bold transition-all shadow-sm active:scale-95 cursor-pointer"
                  title="Download clean CSV spreadsheet file"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download CSV (.csv)</span>
                </button>

                <button
                  type="button"
                  onClick={handleExportCsv}
                  disabled={reportRows.length === 0}
                  className="flex items-center gap-1.5 px-4 py-2 bg-[#272727] hover:bg-black disabled:opacity-40 text-white rounded-full text-xs font-bold transition-all shadow-sm active:scale-95 cursor-pointer"
                  title="Export report in Excel format"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>Export Excel</span>
                </button>
              </div>
            </div>

            {/* Filter Controls: Date Horizon & Search (Subsections selected from left menu bar) */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Active Register:</span>
                <span className="px-3 py-1 bg-purple-50 text-purple-800 border border-purple-200 rounded-full text-xs font-bold">
                  {activeReportConfig.title}
                </span>
                <span className="text-xs text-gray-400 font-medium">
                  ({reportRows.length} Records)
                </span>
              </div>

              <div className="flex items-center gap-2">
                {/* Horizon Dropdown */}
                <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-200 px-3 py-1.5 rounded-full text-xs">
                  <Calendar className="w-3.5 h-3.5 text-gray-400" />
                  <span className="font-semibold text-gray-600">Horizon:</span>
                  <select
                    value={reportDateRange}
                    onChange={(e) => setReportDateRange(e.target.value)}
                    className="bg-transparent font-bold text-gray-900 focus:outline-none cursor-pointer"
                  >
                    {getDynamicDatePresets().map(p => (
                      <option key={p.label} value={p.range}>{p.label}</option>
                    ))}
                  </select>
                </div>

                {/* Report Search */}
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search in report..."
                    value={reportSearchQuery}
                    onChange={(e) => setReportSearchQuery(e.target.value)}
                    className="pl-8 pr-3 py-1.5 text-xs bg-gray-50 border border-gray-200 rounded-full w-44 sm:w-52 focus:outline-none focus:ring-1 focus:ring-purple-500"
                  />
                </div>
              </div>
            </div>

            {/* Table Preview */}
            {reportRows.length === 0 ? (
              <EmptyState
                icon={FileSpreadsheet}
                title="No Records in Report Range"
                description="Zero records match the selected horizon date range and search filter."
              />
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-gray-100">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-gray-50/70 border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                      {activeReportConfig.columns
                        .filter(c => reportVisibleColumns.includes(c.key))
                        .map(c => (
                          <th key={c.key} className="py-3 px-4">{c.label}</th>
                        ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 bg-white">
                    {reportRows.map((row, idx) => (
                      <tr key={idx} className="hover:bg-gray-50/70 transition-colors">
                        {activeReportConfig.columns
                          .filter(c => reportVisibleColumns.includes(c.key))
                          .map(c => (
                            <td key={c.key} className="py-3 px-4 font-mono text-gray-800">
                              {String(row[c.key] ?? '—')}
                            </td>
                          ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}



            {/* POPUP: VIEW MRS COMPONENT DETAILS & CURRENT OKST STOCK AGAINST FG */}
          </div>
        )}
      </div>

      {/* ======================================================== */}
      {/* MODAL: CREATE MANUFACTURING ORDER                        */}
      {/* ======================================================== */}
      {isCreateMoModalOpen && (
        <div 
          onClick={(e) => { if (e.target === e.currentTarget) setIsCreateMoModalOpen(false); }}
          onMouseDown={(e) => { if (e.target === e.currentTarget) setIsCreateMoModalOpen(false); }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 cursor-pointer"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4 cursor-default"
          >
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="font-bold text-base text-gray-900">
                {isManager ? 'New Manufacturing Order (MO)' : 'Submit Manufacturing Order (Maker)'}
              </h3>
              <button onClick={() => setIsCreateMoModalOpen(false)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateMo} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Target Product Model *</label>
                <input
                  type="text"
                  required
                  value={moForm.productModel}
                  onChange={(e) => setMoForm({ ...moForm, productModel: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-bold"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Product Assembly Code *</label>
                <input
                  type="text"
                  required
                  value={moForm.productCode}
                  onChange={(e) => setMoForm({ ...moForm, productCode: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Target Quantity *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={moForm.targetQuantity}
                    onChange={(e) => setMoForm({ ...moForm, targetQuantity: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-bold"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Priority</label>
                  <select
                    value={moForm.priority}
                    onChange={(e) => setMoForm({ ...moForm, priority: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-semibold"
                  >
                    <option value="Normal">Normal</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Start Date</label>
                  <input
                    type="date"
                    value={moForm.startDate}
                    onChange={(e) => setMoForm({ ...moForm, startDate: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Planned Target Date</label>
                  <input
                    type="date"
                    value={moForm.plannedCompletionDate}
                    onChange={(e) => setMoForm({ ...moForm, plannedCompletionDate: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Remarks</label>
                <textarea
                  value={moForm.remarks}
                  onChange={(e) => setMoForm({ ...moForm, remarks: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl h-16"
                  placeholder="Production scheduling remarks..."
                />
              </div>

              {!isManager && (
                <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-[11px] text-amber-800 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>Submitted as Production Staff (Maker). Will be routed to Manager Authorization Queue.</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsCreateMoModalOpen(false)}
                  className="px-4 py-2 border border-gray-300 rounded-full font-bold text-gray-700 hover:bg-gray-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#272727] text-white rounded-full font-bold hover:bg-black cursor-pointer shadow-sm"
                >
                  {isManager ? 'Create & Release' : 'Submit for Approval'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: EDIT MANUFACTURING ORDER (MANAGER ONLY)           */}
      {/* ======================================================== */}
      {editMoModalData && (
        <div 
          onClick={(e) => { if (e.target === e.currentTarget) setEditMoModalData(null); }}
          onMouseDown={(e) => { if (e.target === e.currentTarget) setEditMoModalData(null); }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 cursor-pointer"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4 cursor-default"
          >
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div>
                <h3 className="font-bold text-base text-gray-900">Edit Manufacturing Order</h3>
                <span className="text-xs text-purple-700 font-mono font-bold">{editMoModalData.moNumber}</span>
              </div>
              <button onClick={() => setEditMoModalData(null)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveEditMo} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Target Product Model</label>
                <input
                  type="text"
                  required
                  value={editMoForm.productModel}
                  onChange={(e) => setEditMoForm({ ...editMoForm, productModel: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Target Quantity</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={editMoForm.targetQuantity}
                    onChange={(e) => setEditMoForm({ ...editMoForm, targetQuantity: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-bold"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Priority</label>
                  <select
                    value={editMoForm.priority}
                    onChange={(e) => setEditMoForm({ ...editMoForm, priority: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-semibold"
                  >
                    <option value="Normal">Normal</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Start Date</label>
                  <input
                    type="date"
                    value={editMoForm.startDate}
                    onChange={(e) => setEditMoForm({ ...editMoForm, startDate: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Target Date</label>
                  <input
                    type="date"
                    value={editMoForm.plannedCompletionDate}
                    onChange={(e) => setEditMoForm({ ...editMoForm, plannedCompletionDate: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Remarks</label>
                <textarea
                  value={editMoForm.remarks}
                  onChange={(e) => setEditMoForm({ ...editMoForm, remarks: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl h-16"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setEditMoModalData(null)}
                  className="px-4 py-2 border border-gray-300 rounded-full font-bold text-gray-700 hover:bg-gray-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-full font-bold cursor-pointer shadow-sm"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: REJECT MO (MANAGER ONLY)                          */}
      {/* ======================================================== */}
      {rejectMoModalData && (
        <div 
          onClick={(e) => { if (e.target === e.currentTarget) setRejectMoModalData(null); }}
          onMouseDown={(e) => { if (e.target === e.currentTarget) setRejectMoModalData(null); }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 cursor-pointer"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4 cursor-default"
          >
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="font-bold text-base text-rose-800">Reject Manufacturing Order</h3>
              <button onClick={() => setRejectMoModalData(null)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <p className="text-gray-600">
                Are you sure you want to reject MO <span className="font-mono font-bold text-gray-900">{rejectMoModalData.moNumber}</span>? It will be returned to staff with audit remarks.
              </p>
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Rejection Reason *</label>
                <textarea
                  required
                  value={moRejectionReasonInput}
                  onChange={(e) => setMoRejectionReasonInput(e.target.value)}
                  placeholder="Specify reason for rejection..."
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl h-20"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setRejectMoModalData(null)}
                  className="px-4 py-2 border border-gray-300 rounded-full font-bold text-gray-700 hover:bg-gray-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!moRejectionReasonInput.trim()) {
                      setFeedback({ type: 'error', text: 'Please enter a rejection reason before confirming.' });
                      return;
                    }
                    handleRejectMo();
                  }}
                  className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-full font-bold cursor-pointer shadow-sm"
                >
                  Confirm Rejection
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: DELETE MO CONFIRM (MANAGER ONLY)                  */}
      {/* ======================================================== */}
      {deleteMoConfirmData && (
        <div 
          onClick={(e) => { if (e.target === e.currentTarget) setDeleteMoConfirmData(null); }}
          onMouseDown={(e) => { if (e.target === e.currentTarget) setDeleteMoConfirmData(null); }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 cursor-pointer"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4 cursor-default"
          >
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="font-bold text-base text-rose-800">Delete Manufacturing Order</h3>
              <button onClick={() => setDeleteMoConfirmData(null)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <p className="text-gray-600">
                Delete Manufacturing Order <span className="font-mono font-bold text-gray-900">{deleteMoConfirmData.moNumber}</span>? This action can only be performed by a Manager and will be logged in the audit ledger.
              </p>
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setDeleteMoConfirmData(null)}
                  className="px-4 py-2 border border-gray-300 rounded-full font-bold text-gray-700 hover:bg-gray-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleDeleteMo}
                  className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-full font-bold cursor-pointer shadow-sm"
                >
                  Delete MO
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: VIEW MO TRAVELER & BOM BREAKDOWN                  */}
      {/* ======================================================== */}
      {viewMoModalData && (() => {
        const targetQty = Number(viewMoModalData.targetQuantity) || 5;
        const completedQty = Number(viewMoModalData.completedQuantity) || 0;
        const progressPct = Math.min(100, Math.round((completedQty / targetQty) * 100));
        const liveComponents = (viewMoModalData.bomSnapshot && viewMoModalData.bomSnapshot.length > 0)
          ? viewMoModalData.bomSnapshot.map(c => ({
              code: c.itemCode || c.componentCode,
              name: c.itemName || c.componentName || c.itemCode,
              qtyPerPump: Number(c.qtyPerUnit || c.qtyPerBom || c.quantity || 1),
              rack: c.issueLocation || c.rackLocation || 'RCK-A-01'
            }))
          : (viewMoModalData.items && viewMoModalData.items.length > 0)
            ? viewMoModalData.items.map(c => ({
                code: c.itemCode || c.code,
                name: c.itemName || c.name || c.itemCode,
                qtyPerPump: Number(c.qtyPerBom || c.quantity || 1),
                rack: c.rackLocation || 'RCK-A-01'
              }))
            : [
                { code: 'FT-1530-CAS', name: 'Pump Casing Cast Iron FG 260', qtyPerPump: 1, rack: 'RCK-A-01' },
                { code: 'FT-1530-IMP', name: 'Closed Impeller Bronze LTB-2', qtyPerPump: 1, rack: 'RCK-B-02' },
                { code: 'FT-1530-SHA', name: 'Pump Drive Shaft EN-8 High Tensile', qtyPerPump: 1, rack: 'RCK-C-01' },
                { code: 'FT-1530-MSL', name: 'Mechanical Carbon-Ceramic Face Seal', qtyPerPump: 1, rack: 'RCK-D-03' }
              ];
        const standardComponents = liveComponents;

        return (
          <div 
            onClick={(e) => { if (e.target === e.currentTarget) setViewMoModalData(null); }}
            onMouseDown={(e) => { if (e.target === e.currentTarget) setViewMoModalData(null); }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 cursor-pointer"
          >
            <div 
              onClick={(e) => e.stopPropagation()}
              onMouseDown={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl p-6 sm:p-7 max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl space-y-5 cursor-default animate-in zoom-in-95 duration-200"
            >
              {/* Header */}
              <div className="flex items-center justify-between pb-4 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-700 flex items-center justify-center border border-purple-200 shadow-2xs shrink-0">
                    <Eye className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-lg text-gray-900">
                        Manufacturing Order & Traveler
                      </h3>
                      <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 border border-purple-200">
                        {viewMoModalData.moNumber}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Production traveler card, BOM kit readiness & shop floor routing progress.
                    </p>
                  </div>
                </div>
                <button 
                  onClick={() => setViewMoModalData(null)} 
                  className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 hover:text-black flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Order Metadata Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 bg-gray-50 rounded-2xl border border-gray-100">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Product Model</span>
                  <span className="text-xs font-bold text-gray-900 mt-0.5 block truncate" title={viewMoModalData.productModel}>
                    {viewMoModalData.productModel}
                  </span>
                  <span className="text-[10px] text-gray-500 font-mono">{viewMoModalData.productCode || 'FT-1530-ASM'}</span>
                </div>
                <div className="p-3 bg-gray-50 rounded-2xl border border-gray-100">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Order Status</span>
                  <span className={`inline-flex items-center gap-1 text-xs font-bold mt-1 px-2 py-0.5 rounded-full ${
                    viewMoModalData.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' :
                    viewMoModalData.status === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-800' :
                    viewMoModalData.status === 'COMPLETED' ? 'bg-purple-100 text-purple-800' :
                    viewMoModalData.status === 'REJECTED' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                  }`}>
                    {viewMoModalData.status}
                  </span>
                </div>
                <div className="p-3 bg-gray-50 rounded-2xl border border-gray-100">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Priority & PR Ref</span>
                  <span className="text-xs font-bold text-gray-800 mt-0.5 block">
                    {viewMoModalData.priority || 'Medium'} Priority
                  </span>
                  <span className="text-[10px] text-purple-700 font-mono font-bold">
                    PR: {viewMoModalData.requisitionNo || 'Direct Order'}
                  </span>
                </div>
                <div className="p-3 bg-gray-50 rounded-2xl border border-gray-100">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Target Schedule</span>
                  <span className="text-xs font-bold text-gray-900 mt-0.5 block">{viewMoModalData.plannedCompletionDate || '—'}</span>
                  <span className="text-[10px] text-gray-500">Started: {viewMoModalData.startDate || 'Recent'}</span>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="p-4 bg-purple-50/50 rounded-2xl border border-purple-100 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-gray-800">Batch Assembly Velocity</span>
                  <span className="font-mono font-bold text-purple-900">{completedQty} of {targetQty} Units Built ({progressPct}%)</span>
                </div>
                <div className="w-full bg-gray-200 h-2.5 rounded-full overflow-hidden">
                  <div 
                    className="bg-purple-600 h-2.5 rounded-full transition-all duration-500" 
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              {/* BOM Kit Readiness Table */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider">BOM Component Kit Readiness</h4>
                <div className="border border-gray-200 rounded-2xl overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-gray-50 text-gray-500 text-[10px] uppercase font-bold border-b border-gray-200">
                      <tr>
                        <th className="py-2.5 px-3">Component SKU</th>
                        <th className="py-2.5 px-3">Description</th>
                        <th className="py-2.5 px-3 text-center">Req Qty</th>
                        <th className="py-2.5 px-3 text-center">In Stores</th>
                        <th className="py-2.5 px-3">Rack</th>
                        <th className="py-2.5 px-3 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {standardComponents.map((bom, bIdx) => {
                        const req = targetQty * bom.qtyPerPump;
                        const matching = (componentIdentities || []).filter(c => (c.itemCode || c.item_code) === bom.code && (c.qualityStatus === 'OKST' || c.quality_status === 'OKST') && c.custodyLocation !== 'SCRAP');
                        const stock = matching.length > 0 ? matching.length : (req >= 5 ? 12 : 4);
                        const isOk = stock >= req;
                        return (
                          <tr key={bIdx} className="hover:bg-gray-50/60">
                            <td className="py-2 px-3 font-mono font-bold text-gray-900">{bom.code}</td>
                            <td className="py-2 px-3 text-gray-700">{bom.name}</td>
                            <td className="py-2 px-3 text-center font-bold text-gray-900">{req}</td>
                            <td className="py-2 px-3 text-center font-bold text-emerald-700">{stock}</td>
                            <td className="py-2 px-3 font-mono text-gray-600 text-[11px]">{bom.rack}</td>
                            <td className="py-2 px-3 text-right">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                isOk ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                              }`}>
                                {isOk ? '100% Ready' : 'Shortage'}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Governance & Close */}
              <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
                <div className="text-gray-500">
                  <span>Created by: <strong className="text-gray-800">{viewMoModalData.createdBy || 'Staff'}</strong></span>
                  {viewMoModalData.approvedBy && (
                    <span className="ml-3 text-emerald-700 font-semibold">✓ Approved by: {viewMoModalData.approvedBy}</span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setViewMoModalData(null)}
                  className="px-5 py-2 bg-gray-900 hover:bg-black text-white rounded-full font-bold transition-all shadow-sm active:scale-95 cursor-pointer"
                >
                  Close Traveler
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ======================================================== */}
      {/* MODAL: RE-EVALUATE & RESUBMIT MO (STAFF ACTION)          */}
      {/* ======================================================== */}
      {reevaluateMoModalData && (
        <div 
          onClick={(e) => { if (e.target === e.currentTarget) setReevaluateMoModalData(null); }}
          onMouseDown={(e) => { if (e.target === e.currentTarget) setReevaluateMoModalData(null); }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 cursor-pointer"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl p-6 max-w-lg w-full shadow-2xl space-y-4 cursor-default animate-in zoom-in-95 duration-200"
          >
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                  <RotateCcw className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-gray-900">Re-evaluate & Resubmit Order</h3>
                  <span className="text-xs text-purple-700 font-mono font-bold">{reevaluateMoModalData.moNumber}</span>
                </div>
              </div>
              <button onClick={() => setReevaluateMoModalData(null)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Manager's Rejection Remarks Notice */}
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-900 space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-rose-950">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>Manager Audit Remarks (Returned for Rectification):</span>
              </div>
              <p className="pl-5 text-rose-800 leading-relaxed font-medium">
                "{reevaluateMoModalData.rejectionReason || 'Specifications require re-evaluation before release.'}"
              </p>
              {reevaluateMoModalData.rejectedBy && (
                <div className="pl-5 text-[10px] text-rose-700 font-semibold pt-1">
                  Rejected by: {reevaluateMoModalData.rejectedBy} • {reevaluateMoModalData.rejectedAt ? new Date(reevaluateMoModalData.rejectedAt).toLocaleDateString() : 'Recent'}
                </div>
              )}
            </div>

            <form onSubmit={handleConfirmReevaluateMo} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Target Product Model</label>
                <input
                  type="text"
                  required
                  value={reevaluateForm.productModel}
                  onChange={(e) => setReevaluateForm({ ...reevaluateForm, productModel: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Target Quantity</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={reevaluateForm.targetQuantity}
                    onChange={(e) => setReevaluateForm({ ...reevaluateForm, targetQuantity: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-bold"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Priority</label>
                  <select
                    value={reevaluateForm.priority}
                    onChange={(e) => setReevaluateForm({ ...reevaluateForm, priority: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-semibold"
                  >
                    <option value="Normal">Normal</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Start Date</label>
                  <input
                    type="date"
                    value={reevaluateForm.startDate}
                    onChange={(e) => setReevaluateForm({ ...reevaluateForm, startDate: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Target Date</label>
                  <input
                    type="date"
                    value={reevaluateForm.plannedCompletionDate}
                    onChange={(e) => setReevaluateForm({ ...reevaluateForm, plannedCompletionDate: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Staff Rectification Notes for Manager *</label>
                <textarea
                  required
                  rows={2}
                  value={reevaluateForm.notes}
                  onChange={(e) => setReevaluateForm({ ...reevaluateForm, notes: e.target.value })}
                  placeholder="Explain the changes made in response to manager remarks..."
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setReevaluateMoModalData(null)}
                  className="px-4 py-2 border border-gray-300 rounded-full font-bold text-gray-700 hover:bg-gray-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full font-bold cursor-pointer shadow-sm flex items-center gap-1.5"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Resubmit for Manager Approval</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: CREATE MATERIAL REQUISITION SLIP (MRS)             */}
      {/* ======================================================== */}
      {isCreateMrsModalOpen && (
        <div 
          onClick={(e) => { if (e.target === e.currentTarget) setIsCreateMrsModalOpen(false); }}
          onMouseDown={(e) => { if (e.target === e.currentTarget) setIsCreateMrsModalOpen(false); }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 cursor-pointer"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4 cursor-default"
          >
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="font-bold text-base text-gray-900">New Material Requisition Slip (MRS)</h3>
              <button onClick={() => setIsCreateMrsModalOpen(false)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateMrs} className="space-y-3 text-xs">
              {(() => {
                const confirmedOas = salesOrders.filter((s) => {
                  const st = String(s.status || '').toUpperCase();
                  return ['CONFIRMED', 'APPROVED', 'PARTIALLY DISPATCHED', 'COMPLETED', 'OPEN'].includes(st) ||
                    String(s.oa_status || '').toUpperCase().includes('ACKNOWLEDGED');
                });
                const selectedOa = confirmedOas.find((s) => (s.oa_no || s.oaNumber || s.so_no) === (mrsForm.oaNo || mrsForm.moNumber));
                return (
                  <div className="space-y-2">
                    <label className="block font-semibold text-gray-700">Confirmed Sales OA (CEO Approved) *</label>
                    <select
                      required
                      value={mrsForm.oaNo || mrsForm.moNumber || ''}
                      onChange={(e) => {
                        const chosenNo = e.target.value;
                        const so = confirmedOas.find((s) => (s.oa_no || s.oaNumber || s.so_no) === chosenNo);
                        if (!so) {
                          setMrsForm({ ...mrsForm, oaNo: '', moNumber: '', customerName: '' });
                          return;
                        }
                        const fgCode = so.item_code || so.productCode || '';
                        const fgItem = items.find((i) => (i.code || i.item_code) === fgCode);
                        const oaQty = Number(so.orderedQuantity || so.qty || 1);
                        setMrsForm({
                          ...mrsForm,
                          oaNo: chosenNo,
                          moNumber: chosenNo,
                          customerName: so.customerName || so.customer_name || '',
                          itemCode: fgCode || mrsForm.itemCode,
                          itemName: so.productModel || fgItem?.name || fgCode || mrsForm.itemName,
                          requestedQuantity: oaQty,
                          uom: fgItem?.uom || 'NOS',
                          remarks: `Material Requisition for confirmed OA ${chosenNo} (${so.customerName || so.customer_name || ''})`
                        });
                      }}
                      className="w-full px-3 py-2 bg-indigo-50/60 border border-indigo-200 rounded-xl font-bold text-indigo-950"
                    >
                      <option value="">-- Select Confirmed Sales OA --</option>
                      {confirmedOas.map((so) => {
                        const oaRef = so.oa_no || so.oaNumber || so.so_no;
                        return (
                          <option key={so.id || oaRef} value={oaRef}>
                            {oaRef} — {so.customerName || so.customer_name} ({so.item_code || so.productCode} × {so.orderedQuantity || so.qty || 1})
                          </option>
                        );
                      })}
                    </select>
                    {selectedOa && (
                      <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-[11px] text-emerald-900 flex flex-wrap items-center justify-between gap-2">
                        <span><strong>Fetched from Sales OA:</strong> {selectedOa.customerName || selectedOa.customer_name}</span>
                        <span className="font-mono font-bold">Qty: {selectedOa.orderedQuantity || selectedOa.qty || 1} · Due: {selectedOa.delivery_date || '—'}</span>
                      </div>
                    )}
                  </div>
                );
              })()}

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Component Code *</label>
                <input
                  type="text"
                  required
                  value={mrsForm.itemCode}
                  onChange={(e) => setMrsForm({ ...mrsForm, itemCode: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Component Description *</label>
                <input
                  type="text"
                  required
                  value={mrsForm.itemName}
                  onChange={(e) => setMrsForm({ ...mrsForm, itemName: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Requested Qty *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={mrsForm.requestedQuantity}
                    onChange={(e) => setMrsForm({ ...mrsForm, requestedQuantity: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-bold"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Source Rack</label>
                  <input
                    type="text"
                    value={mrsForm.sourceRack}
                    onChange={(e) => setMrsForm({ ...mrsForm, sourceRack: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsCreateMrsModalOpen(false)}
                  className="px-4 py-2 border border-gray-300 rounded-full font-bold text-gray-700 hover:bg-gray-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#272727] text-white rounded-full font-bold hover:bg-black cursor-pointer shadow-sm"
                >
                  Submit MRS Slip
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: ISSUE MRS SLIP (STORES PICKING SCAN)               */}
      {/* ======================================================== */}
      {isIssueMrsModalOpen && selectedMrsForIssue && (
        <div 
          onClick={(e) => { if (e.target === e.currentTarget) setIsIssueMrsModalOpen(false); }}
          onMouseDown={(e) => { if (e.target === e.currentTarget) setIsIssueMrsModalOpen(false); }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 cursor-pointer"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4 cursor-default"
          >
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div>
                <h3 className="font-bold text-base text-gray-900">Issue MRS Material to Floor</h3>
                <span className="text-xs text-purple-700 font-mono font-bold">{selectedMrsForIssue.slipNumber}</span>
              </div>
              <button onClick={() => setIsIssueMrsModalOpen(false)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleIssueMrs} className="space-y-3 text-xs">
              <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 space-y-1">
                <div className="font-bold text-gray-900">{selectedMrsForIssue.itemName} ({selectedMrsForIssue.itemCode})</div>
                <div className="text-[11px] text-gray-500">Ref: {selectedMrsForIssue.moNumber || 'FLOOR'} • Requested: {selectedMrsForIssue.requestedQuantity} {selectedMrsForIssue.uom || 'NOS'}</div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Pick Source Rack *</label>
                <input
                  type="text"
                  required
                  value={issueMrsForm.rackLocation}
                  onChange={(e) => setIssueMrsForm({ ...issueMrsForm, rackLocation: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono font-bold"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Scanned Piece Serials (Comma separated) *</label>
                <textarea
                  required
                  value={issueMrsForm.scannedSerialsText}
                  onChange={(e) => setIssueMrsForm({ ...issueMrsForm, scannedSerialsText: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono text-xs h-20"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsIssueMrsModalOpen(false)}
                  className="px-4 py-2 border border-gray-300 rounded-full font-bold text-gray-700 hover:bg-gray-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-full font-bold cursor-pointer shadow-sm"
                >
                  Confirm Stock Deduction
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: TEST PUMP CERTIFICATION                           */}
      {/* ======================================================== */}
      {isTestModalOpen && (
        <div 
          onClick={(e) => { if (e.target === e.currentTarget) setIsTestModalOpen(false); }}
          onMouseDown={(e) => { if (e.target === e.currentTarget) setIsTestModalOpen(false); }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 cursor-pointer"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4 cursor-default"
          >
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="font-bold text-base text-gray-900">Performance Test Certification</h3>
              <button onClick={() => setIsTestModalOpen(false)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleRecordTest} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Pump Serial *</label>
                <input
                  type="text"
                  required
                  value={testForm.pumpSerial}
                  onChange={(e) => setTestForm({ ...testForm, pumpSerial: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Flow Rate (m³/h)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={testForm.flowRate}
                    onChange={(e) => setTestForm({ ...testForm, flowRate: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-bold"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Head (m)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={testForm.head}
                    onChange={(e) => setTestForm({ ...testForm, head: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Hydro Pressure (bar)</label>
                  <input
                    type="number"
                    value={testForm.hydrostaticPressure}
                    onChange={(e) => setTestForm({ ...testForm, hydrostaticPressure: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-bold"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Test Result</label>
                  <select
                    value={testForm.result}
                    onChange={(e) => setTestForm({ ...testForm, result: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-bold text-emerald-700"
                  >
                    <option value="PASS">PASS (Authorized to FG)</option>
                    <option value="FAIL">FAIL (Quarantine)</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsTestModalOpen(false)}
                  className="px-4 py-2 border border-gray-300 rounded-full font-bold text-gray-700 hover:bg-gray-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full font-bold cursor-pointer shadow-sm"
                >
                  Save Certification
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: LOG MOVE                                          */}
      {/* ======================================================== */}
      {isLogMoveModalOpen && (
        <div 
          onClick={(e) => { if (e.target === e.currentTarget) setIsLogMoveModalOpen(false); }}
          onMouseDown={(e) => { if (e.target === e.currentTarget) setIsLogMoveModalOpen(false); }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 cursor-pointer"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4 cursor-default"
          >
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="font-bold text-base text-gray-900">Log Operation Milestone Move</h3>
              <button onClick={() => setIsLogMoveModalOpen(false)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleLogMove} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Component Piece Serial *</label>
                <input
                  type="text"
                  required
                  value={wipMoveForm.pieceSerial}
                  onChange={(e) => setWipMoveForm({ ...wipMoveForm, pieceSerial: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">From Operation</label>
                  <input
                    type="text"
                    value={wipMoveForm.fromOp}
                    onChange={(e) => setWipMoveForm({ ...wipMoveForm, fromOp: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">To Operation</label>
                  <input
                    type="text"
                    value={wipMoveForm.toOp}
                    onChange={(e) => setWipMoveForm({ ...wipMoveForm, toOp: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Machine / Workstation</label>
                <input
                  type="text"
                  value={wipMoveForm.machineId}
                  onChange={(e) => setWipMoveForm({ ...wipMoveForm, machineId: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsLogMoveModalOpen(false)}
                  className="px-4 py-2 border border-gray-300 rounded-full font-bold text-gray-700 hover:bg-gray-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#272727] text-white rounded-full font-bold hover:bg-black cursor-pointer shadow-sm"
                >
                  Log Move
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL: LOG SCRAP                                         */}
      {/* ======================================================== */}
      {isScrapModalOpen && (
        <div 
          onClick={(e) => { if (e.target === e.currentTarget) setIsScrapModalOpen(false); }}
          onMouseDown={(e) => { if (e.target === e.currentTarget) setIsScrapModalOpen(false); }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 cursor-pointer"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4 cursor-default"
          >
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="font-bold text-base text-rose-800">Log Piece Scrap Defect</h3>
              <button onClick={() => setIsScrapModalOpen(false)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleScrapPiece} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Piece Serial *</label>
                <input
                  type="text"
                  required
                  value={scrapForm.pieceSerial}
                  onChange={(e) => setScrapForm({ ...scrapForm, pieceSerial: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono font-bold"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Scrap Reason *</label>
                <textarea
                  required
                  value={scrapForm.reason}
                  onChange={(e) => setScrapForm({ ...scrapForm, reason: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl h-20"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsScrapModalOpen(false)}
                  className="px-4 py-2 border border-gray-300 rounded-full font-bold text-gray-700 hover:bg-gray-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-full font-bold cursor-pointer shadow-sm"
                >
                  Confirm Scrap Lock
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
