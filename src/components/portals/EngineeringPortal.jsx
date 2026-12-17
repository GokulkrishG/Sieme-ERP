import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  RotateCw,
  Download,
  History,
  Boxes, 
  Layers, 
  Plus, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  FileText, 
  AlertCircle,
  AlertTriangle,
  Eye,
  Filter,
  Check,
  Search,
  Trash2,
  Edit3,
  X,
  Settings,
  ShoppingCart,
  Package,
  ShieldCheck,
  ShieldAlert,
  Coins,
  Send,
  Barcode,
  QrCode,
  ChevronDown,
  Info,
  Calendar,
  Building,
  Tag,
  ArrowRight,
  ArrowLeft,
  Factory,
  ChevronRight,
  RotateCcw,
  Archive,
  LayoutGrid,
  FileSpreadsheet,
  BarChart3
} from 'lucide-react';
import SearchableSelect from '../common/SearchableSelect';
import MrpSectionsFields, { MRP_ITEM_DEFAULTS, validateMrpSectionFields } from '../common/MrpSectionsFields';
import { DateRangePicker } from '../common/DateRangePicker';
import { ColumnVisibilityDropdown } from '../common/ColumnVisibilityDropdown';
import { exportTableToExcel } from '../../services/excelExportService';
import { getAvailableReports, generateReportDataset } from '../../services/reportGenerationService';
import { useErpStore } from '../../store/useErpStore';
import { StatusBadge } from '../common/StatusBadge';
import { EmptyState } from '../common/EmptyState';
import { FinseraBreadcrumb } from '../layout/FinseraBreadcrumb';
import { PumpTraceabilityModal } from '../common/PumpTraceabilityModal';

const DEFAULT_PUMP_MODELS = ['1530', '1575', '1515', 'CP-100', '1143L', '1115T', 'CA105', 'CA102', 'WRA', 'FSCMP-M', 'FSCMP-S', 'FIPP', 'FAPP'];
const UOM_SUGGESTIONS = ['Nos', 'NOS', 'Sets', 'Pcs', 'Kg', 'Mtr', 'Ltr', 'Box', 'Pair', 'Roll'];
const ALT_INDICATOR_SUGGESTIONS = ['Primary', 'Alternative', 'Backup'];

const getItemsForModel = (model, itemList = []) => {
  const modelKey = String(model || '').trim().toUpperCase();
  const list = Array.isArray(itemList) ? itemList : [];
  if (!modelKey) return list;
  return list.filter((item) => {
    const itemModel = String(item?.productModel || item?.product_model || '').trim().toUpperCase();
    if (itemModel) return itemModel === modelKey;
    const itemCode = String(item?.code || item?.item_code || '').trim().toUpperCase();
    return itemCode === modelKey || itemCode.includes(`-${modelKey}-`) || itemCode.endsWith(`-${modelKey}`);
  });
};

// Free-text input with searchable/clickable suggestion dropdown (every field remains 100% free text)
function FreeTextSelectInput({
  value,
  onChange,
  options = [],
  placeholder = '',
  inputClassName = '',
  emptyText = 'No matching suggestions — type any value freely',
  disabled = false,
  ariaLabel
}) {
  const [open, setOpen] = useState(false);
  const containerRef = React.useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open]);

  const normalizedOptions = (options || []).map((opt) =>
    typeof opt === 'object' && opt !== null
      ? { value: String(opt.value ?? ''), label: String(opt.label ?? opt.value ?? ''), sublabel: opt.sublabel || '' }
      : { value: String(opt), label: String(opt), sublabel: '' }
  );

  const q = String(value || '').trim().toLowerCase();
  const visibleOptions = q
    ? normalizedOptions.filter(
        (opt) =>
          opt.value.toLowerCase().includes(q) ||
          opt.label.toLowerCase().includes(q) ||
          opt.sublabel.toLowerCase().includes(q)
      )
    : normalizedOptions;

  const listToShow = visibleOptions.length > 0 ? visibleOptions : normalizedOptions;

  return (
    <div className="relative w-full" ref={containerRef}>
      <div className="relative flex items-center">
        <input
          type="text"
          aria-label={ariaLabel}
          disabled={disabled}
          value={value ?? ''}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
          }}
          placeholder={placeholder}
          className={`w-full pr-7 px-3 py-2 bg-white rounded-xl text-xs border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500 ${inputClassName}`}
        />
        <button
          type="button"
          tabIndex={-1}
          disabled={disabled}
          onClick={() => setOpen((prev) => !prev)}
          title="Show suggestions"
          className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-purple-700 cursor-pointer"
        >
          <ChevronDown className={`w-3.5 h-3.5 transition-transform ${open ? 'rotate-180 text-purple-600' : ''}`} />
        </button>
      </div>
      {open && !disabled && (
        <div className="absolute z-50 left-0 right-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-xl max-h-52 overflow-y-auto divide-y divide-gray-50 p-1">
          {listToShow.length === 0 ? (
            <div className="px-3 py-2 text-[11px] text-gray-400 text-center">{emptyText}</div>
          ) : (
            listToShow.map((opt) => {
              const selected = String(value ?? '') === opt.value;
              return (
                <button
                  key={`${opt.value}-${opt.label}`}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs flex items-center justify-between gap-2 cursor-pointer ${
                    selected ? 'bg-purple-50 text-purple-900 font-bold' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="truncate">{opt.label}</div>
                    {opt.sublabel && <div className="text-[10px] text-gray-400 truncate">{opt.sublabel}</div>}
                  </div>
                  {selected && <Check className="w-3 h-3 text-purple-600 shrink-0" />}
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

// Table Column Visibility Configurations
const ITEM_TABLE_COLUMNS = [
  { key: 'code', label: 'Item Code' },
  { key: 'name', label: 'Item Name & Description' },
  { key: 'type', label: 'Type / Category' },
  { key: 'model', label: 'Pump Model & Family' },
  { key: 'uom', label: 'UOM' },
  { key: 'cost', label: 'Std Cost' },
  { key: 'status', label: 'Status' },
  { key: 'createdBy', label: 'Created By' },
  { key: 'lifecycle', label: 'Lifecycle & Usages' }
];

const BOM_TABLE_COLUMNS = [
  { key: 'bomNumber', label: 'BOM Number' },
  { key: 'model', label: 'Pump Model & Description' },
  { key: 'revision', label: 'Revision' },
  { key: 'baseQty', label: 'Base Qty' },
  { key: 'components', label: 'Components' },
  { key: 'status', label: 'Status' },
  { key: 'createdBy', label: 'Created By' },
  { key: 'lifecycle', label: 'Lifecycle & Usages' }
];

// Available Optional Field Definitions matching the screenshot categories
const OPTIONAL_FIELDS_CONFIG = {
  engineering: {
    title: 'Engineering Details',
    subtitle: 'Technical and drawing information',
    color: 'purple',
    icon: Settings,
    fields: [
      { id: 'drawingNumber', label: 'Drawing No', type: 'text', placeholder: 'e.g. DWG-1530-01' },
      { id: 'drawingRevision', label: 'Drawing Revision', type: 'text', placeholder: 'e.g. Rev B' },
      { id: 'technicalSpecification', label: 'Specification', type: 'text', placeholder: 'e.g. Cast Iron FG260 / SS304' },
      { id: 'technicalRemarks', label: 'Technical Remarks', type: 'text', placeholder: 'Special machining notes' },
      { id: 'longDescription', label: 'Long Description', type: 'text', placeholder: 'Detailed technical item description' },
      { id: 'materialGroup', label: 'Material Group', type: 'text', placeholder: 'e.g. PUMP-COMP / FASTENERS' },
      { id: 'alternativeUom', label: 'Alternative UOM', type: 'text', placeholder: 'e.g. Box / Set' },
      { id: 'revisionDate', label: 'Revision Date', type: 'date' }
    ]
  },
  purchase: {
    title: 'Purchase Details',
    subtitle: 'Procurement and supplier information',
    color: 'blue',
    icon: ShoppingCart,
    fields: [
      { id: 'hsnCode', label: 'HSN Code', type: 'text', placeholder: 'e.g. 841370' },
      { id: 'gstRate', label: 'GST Rate (%)', type: 'select', options: ['18', '12', '5', '28', '0'] },
      { id: 'purchaseUom', label: 'Purchase UOM', type: 'text', placeholder: 'Nos / Sets' },
      { id: 'preferredSupplier', label: 'Preferred Supplier', type: 'text', placeholder: 'e.g. Lakshmi CNC Works (VEN001)' },
      { id: 'leadTimeDays', label: 'Lead Time (Days)', type: 'text', inputMode: 'decimal', placeholder: '15' },
      { id: 'supplierTransitDays', label: 'Supplier Transit (Days)', type: 'text', inputMode: 'decimal', placeholder: '2' },
      { id: 'receivingInspectionDays', label: 'GR + IQC Processing (Days)', type: 'text', inputMode: 'decimal', placeholder: '2' },
      { id: 'moq', label: 'Minimum Order Qty (MOQ)', type: 'text', inputMode: 'decimal', placeholder: '10' },
      { id: 'orderMultiple', label: 'Order Multiple / Rounding', type: 'text', inputMode: 'decimal', placeholder: '5' },
      { id: 'maxOrderQty', label: 'Max Order Qty (0 = Unlimited)', type: 'text', inputMode: 'decimal', placeholder: '500' },
      { id: 'uomConversionFactor', label: 'Purchase UOM Factor', type: 'text', inputMode: 'decimal', placeholder: '1' },
      { id: 'supplierPartNo', label: 'Supplier Part No', type: 'text', placeholder: 'e.g. LC-1530-CAS' },
      { id: 'vendorItemNo', label: 'Vendor Item Number', type: 'text', placeholder: 'Supplier SKU reference' },
      { id: 'purchasePrice', label: 'Purchase Price (₹)', type: 'text', inputMode: 'decimal', placeholder: '0' },
      { id: 'priceUnit', label: 'Price Unit', type: 'text', inputMode: 'decimal', placeholder: '1' },
      { id: 'priceValidFrom', label: 'Price Valid From', type: 'date' },
      { id: 'priceValidTo', label: 'Price Valid To', type: 'date' },
      { id: 'purchasingGroup', label: 'Purchasing Group', type: 'text', placeholder: 'e.g. PG-01 (Mechanical)' },
      { id: 'incoterms', label: 'Incoterms', type: 'select', options: ['FOR Plant', 'EXW', 'FOB', 'CIF', 'DDP'] },
      { id: 'paymentTerms', label: 'Payment Terms', type: 'select', options: ['Net 30', 'Net 45', 'Net 60', 'Advance', 'On Delivery'] },
      { id: 'grnOverTolerancePct', label: 'GRN Over Tolerance (%)', type: 'text', inputMode: 'decimal', placeholder: '5' },
      { id: 'grnUnderTolerancePct', label: 'GRN Under Tolerance (%)', type: 'text', inputMode: 'decimal', placeholder: '5' }
    ]
  },
  inventory: {
    title: 'Inventory Details',
    subtitle: 'Stock control and storage information',
    color: 'green',
    icon: Package,
    fields: [
      { id: 'minimumStock', label: 'Minimum Stock', type: 'text', inputMode: 'decimal', placeholder: '10' },
      { id: 'maximumStock', label: 'Maximum Stock', type: 'text', inputMode: 'decimal', placeholder: '100' },
      { id: 'reorderLevel', label: 'Reorder Level', type: 'text', inputMode: 'decimal', placeholder: '25' },
      { id: 'defaultRack', label: 'Default Rack', type: 'text', placeholder: 'e.g. RCK-01-A' },
      { id: 'defaultBin', label: 'Default Bin / Location', type: 'text', placeholder: 'e.g. BIN-04' },
      { id: 'inventoryAgeingDays', label: 'Inventory Ageing (Days)', type: 'text', inputMode: 'decimal', placeholder: '90' },
      { id: 'expiryHandling', label: 'Expiry / Issue Policy', type: 'select', options: ['FIFO', 'FEFO', 'NONE'] }
    ]
  },
  identification: {
    title: 'Identification Details',
    subtitle: 'Serial, lot and marking information',
    color: 'amber',
    icon: Barcode,
    fields: [
      { id: 'serialPrefix', label: 'Serial Prefix', type: 'text', placeholder: 'e.g. SN-CAS' },
      { id: 'markingRequired', label: 'Marking Required', type: 'select', options: ['Yes', 'No'] },
      { id: 'markingStage', label: 'Marking Stage', type: 'text', placeholder: 'Laser DPM Post-Machining' },
      { id: 'lotBatchRequired', label: 'Lot / Batch Required', type: 'select', options: ['Yes', 'No'] },
      { id: 'barcodeFormat', label: 'Barcode / QR Format', type: 'text', placeholder: 'DataMatrix ECC 200' }
    ]
  },
  quality: {
    title: 'Quality Details',
    subtitle: 'Inspection and quality control',
    color: 'red',
    icon: ShieldCheck,
    fields: [
      { id: 'inspectionType', label: 'Inspection Type', type: 'text', placeholder: 'Visual & CMM Dimensional' },
      { id: 'samplingPlan', label: 'Sampling Plan', type: 'text', placeholder: '100% Critical Dimensions' },
      { id: 'criticalPart', label: 'Critical Part (Yes/No)', type: 'select', options: ['No', 'Yes'] },
      { id: 'incomingQcRequired', label: 'Incoming QC Required', type: 'select', options: ['Yes', 'No'] },
      { id: 'inProcessQcRequired', label: 'In-process QC Required', type: 'select', options: ['No', 'Yes'] },
      { id: 'finalQcRequired', label: 'Final QC Required', type: 'select', options: ['Yes', 'No'] }
    ]
  },
  costing: {
    title: 'Cost & Other Details',
    subtitle: 'Costing and additional information',
    color: 'indigo',
    icon: Coins,
    fields: [
      { id: 'standardCost', label: 'Standard Cost', type: 'text', inputMode: 'decimal', placeholder: '14500' },
      { id: 'valuationMethod', label: 'Valuation Method', type: 'select', options: ['FIFO', 'Weighted Average', 'Standard Cost'] },
      { id: 'valuationClass', label: 'Valuation Class', type: 'text', placeholder: 'e.g. 3000 - Raw Materials' },
      { id: 'priceControl', label: 'Price Control', type: 'select', options: ['Standard Price (S)', 'Moving Average (V)'] },
      { id: 'shelfLifeDays', label: 'Shelf Life (Days)', type: 'text', inputMode: 'numeric', placeholder: '365' },
      { id: 'warrantyMonths', label: 'Warranty (Months)', type: 'text', inputMode: 'numeric', placeholder: '24' },
      { id: 'weightKg', label: 'Weight (Kg/Piece)', type: 'text', inputMode: 'decimal', placeholder: '18.5' },
      { id: 'additionalRemarks', label: 'Additional Remarks', type: 'text', placeholder: 'General notes...' }
    ]
  }
};


// Available Optional BOM Field Definitions matching Screenshot 5
const OPTIONAL_BOM_FIELDS_CONFIG = {
  bomDetails: {
    title: 'BOM Details',
    subtitle: 'General and version information',
    color: 'purple',
    icon: Settings,
    fields: [
      { id: 'productModel', label: 'Product Model', type: 'text', placeholder: 'e.g. FAPP / 1530' },
      { id: 'effectiveFrom', label: 'Effective From', type: 'date' },
      { id: 'effectiveTo', label: 'Effective To', type: 'date' },
      { id: 'drawingNo', label: 'Drawing No', type: 'text', placeholder: 'e.g. DWG-BOM-001' },
      { id: 'changeReason', label: 'Change Reason', type: 'text', placeholder: 'Engineering Revision / EC0' },
      { id: 'remarks', label: 'Remarks', type: 'text', placeholder: 'General assembly notes' }
    ]
  },
  componentDetails: {
    title: 'Component Details',
    subtitle: 'Additional component configurations',
    color: 'blue',
    icon: Layers,
    fields: [
      { id: 'scrapPercentage', label: 'Scrap %', type: 'text', inputMode: 'decimal', placeholder: '2' },
      { id: 'processLossPct', label: 'Process Loss %', type: 'text', inputMode: 'decimal', placeholder: '0' },
      { id: 'lineType', label: 'Line Type', type: 'select', options: ['Assembly Line 1', 'Main Line', 'Sub-Assembly Bay'] },
      { id: 'source', label: 'Source (Purchased / In-house)', type: 'select', options: ['Purchased', 'In-house', 'Subcontract'] },
      { id: 'issueMethod', label: 'Issue Method', type: 'select', options: ['Backflush', 'Manual Issue', 'Pre-issue'] },
      { id: 'identityRequired', label: 'Identity Required', type: 'select', options: ['Yes', 'No'] },
      { id: 'subBom', label: 'Sub-BOM', type: 'text', placeholder: 'BOM-SUB-01' },
      { id: 'alternateItem', label: 'Alternate Item', type: 'text', placeholder: 'e.g. ITM058-ALT' }
    ]
  },
  operationsDetails: {
    title: 'Operations Details',
    subtitle: 'Manufacturing / process steps',
    color: 'amber',
    icon: Factory,
    fields: [
      { id: 'withOperations', label: 'With Operations (Yes/No)', type: 'select', options: ['Yes', 'No'] },
      { id: 'operation', label: 'Operation', type: 'text', placeholder: 'e.g. Impeller Balancing' },
      { id: 'sequence', label: 'Sequence', type: 'text', inputMode: 'numeric', placeholder: '10' },
      { id: 'runType', label: 'Run Type', type: 'select', options: ['Standard Batch', 'Continuous', 'Rework'] },
      { id: 'subcontractor', label: 'Subcontractor', type: 'text', placeholder: 'e.g. Lakshmi CNC' },
      { id: 'operationTime', label: 'Operation Time (Min)', type: 'text', inputMode: 'decimal', placeholder: '45' },
      { id: 'qcCheckpoint', label: 'QC Checkpoint', type: 'select', options: ['Mandatory QC', 'Visual Check', 'None'] }
    ]
  },
  outputDetails: {
    title: 'Output Details',
    subtitle: 'Outputs, by-products, HSN & tax',
    color: 'green',
    icon: Package,
    fields: [
      { id: 'outputItem', label: 'Output Item', type: 'text', placeholder: 'e.g. Finished Pump Casing Assembly' },
      { id: 'outputQuantity', label: 'Output Quantity', type: 'text', inputMode: 'decimal', placeholder: '1' },
      { id: 'isScrapItem', label: 'Is Scrap Item', type: 'select', options: ['No', 'Yes'] },
      { id: 'lossTolerance', label: 'Loss Tolerance (%)', type: 'text', inputMode: 'decimal', placeholder: '1.5' },
      { id: 'ratePerUnit', label: 'Rate / Cost per Unit (₹)', type: 'text', inputMode: 'decimal', placeholder: '18500' },
      { id: 'hsnCode', label: 'HSN Code (Output)', type: 'text', placeholder: 'e.g. 841370' },
      { id: 'gstRate', label: 'GST Rate (%)', type: 'select', options: ['18', '12', '5', '28', '0'] }
    ]
  }
};

export const EngineeringPortal = ({ onOpenScanner, onOpenRoleModal, onOpenBackupModal, onOpenTestGuide }) => {
  const navigate = useNavigate();
  const todayIso = new Date().toISOString().split('T')[0];
  // Global ERP Store state
  const storeState = useErpStore();
  const items = useErpStore((s) => s.items || []);
  const boms = useErpStore((s) => s.boms || []);
  const deletedItems = useErpStore((s) => s.deletedItems || []);
  const deletedBoms = useErpStore((s) => s.deletedBoms || []);
  const currentEmployee = useErpStore((s) => s.currentEmployee);
  const activeRole = useErpStore((s) => s.activeRole);

  const reloadFromStorage = useErpStore((s) => s.reloadFromStorage);

  const createItem = useErpStore((s) => s.createItem);
  const updateItem = useErpStore((s) => s.updateItem);
  const submitItemForApproval = useErpStore((s) => s.submitItemForApproval);
  const approveItem = useErpStore((s) => s.approveItem);
  const rejectItem = useErpStore((s) => s.rejectItem);
  const deleteItem = useErpStore((s) => s.deleteItem);
  const restoreItem = useErpStore((s) => s.restoreItem);

  const createBOM = useErpStore((s) => s.createBOM);
  const updateBOM = useErpStore((s) => s.updateBOM);
  const submitBOMForApproval = useErpStore((s) => s.submitBOMForApproval);
  const approveBOM = useErpStore((s) => s.approveBOM);
  const rejectBOM = useErpStore((s) => s.rejectBOM);
  const deleteBOM = useErpStore((s) => s.deleteBOM);
  const restoreBOM = useErpStore((s) => s.restoreBOM);

  // User Permission Checks
  const effectiveRole = activeRole || currentEmployee?.role || 'ENGINEERING_CREATOR';
  const isManager = effectiveRole === 'ENGINEERING_MANAGER' || effectiveRole === 'ENGINEERING_HEAD' || effectiveRole === 'ADMIN' || effectiveRole === 'SUPER_ADMIN' || effectiveRole === 'CEO';
  const isCreator = effectiveRole === 'ENGINEERING_CREATOR' || isManager;
  const canCreate = isCreator || isManager;

  // Dedicated Creator / Manager Sidebar Navigation state
  // section: 'overview' | 'approvals' | 'item-master' | 'bom' | 'reports'
  const [creatorNavSection, setCreatorNavSection] = useState('overview');
  // subSection: 'all' | 'create' | 'draft' | 'pending' | 'approved' | 'rejected' | 'pending-items' | 'pending-boms' | 'item-report' | 'bom-report' | 'approval-report' | 'revision-report'
  const [creatorSubSection, setCreatorSubSection] = useState('all');

  // Accordion state for dropdown sub-sections in sidebar (collapsible menus)
  const [openSidebarMenus, setOpenSidebarMenus] = useState({
    approvals: true,
    itemMaster: true,
    bom: false,
    reports: false,
    deleted: true
  });

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const toggleSidebarMenu = (menuKey) => {
    setOpenSidebarMenus(prev => ({
      ...prev,
      [menuKey]: !prev[menuKey]
    }));
  };

  const handleCreatorNav = (section, subSection = 'all') => {
    setCreatorNavSection(section);
    setCreatorSubSection(subSection);

    if (section === 'overview') {
      // Stay on overview
    } else if (section === 'approvals') {
      if (subSection === 'pending-boms') {
        setActiveTab('boms');
        setStatusFilter('PENDING_APPROVAL');
      } else {
        setActiveTab('items');
        setStatusFilter('PENDING_APPROVAL');
      }
    } else if (section === 'item-master') {
      setActiveTab('items');
      if (subSection === 'create') {
        handleOpenCreateItem();
      } else if (subSection === 'draft') {
        setStatusFilter('DRAFT');
      } else if (subSection === 'pending') {
        setStatusFilter('PENDING_APPROVAL');
      } else if (subSection === 'approved') {
        setStatusFilter('APPROVED');
      } else if (subSection === 'rejected') {
        setStatusFilter('REJECTED');
      } else if (subSection === 'deleted') {
        setStatusFilter('DELETED');
      } else {
        setStatusFilter('ALL');
      }
    } else if (section === 'bom') {
      setActiveTab('boms');
      if (subSection === 'create') {
        handleOpenCreateBom();
      } else if (subSection === 'draft') {
        setStatusFilter('DRAFT');
      } else if (subSection === 'pending') {
        setStatusFilter('PENDING_APPROVAL');
      } else if (subSection === 'approved') {
        setStatusFilter('APPROVED');
      } else if (subSection === 'rejected') {
        setStatusFilter('REJECTED');
      } else if (subSection === 'deleted') {
        setStatusFilter('DELETED');
      } else {
        setStatusFilter('ALL');
      }
    } else if (section === 'reports') {
      const repId = (subSection || 'item_master_report').replace(/-/g, '_');
      setActiveReportId(repId);
      setReportSearchQuery('');
      setReportPage(1);
      setOpenSidebarMenus(prev => ({ ...prev, reports: true }));
    } else if (section === 'deleted') {
      if (subSection === 'boms') {
        setActiveTab('boms');
        setStatusFilter('DELETED');
      } else {
        setActiveTab('items');
        setStatusFilter('DELETED');
      }
    }
  };

  // Live Clock Tick & Dynamic Greeting for Overview
  const [currentTime, setCurrentTime] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const getGreeting = (date) => {
    const hour = date.getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const formattedTime = currentTime.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  }) + ', ' + currentTime.toLocaleTimeString('en-GB', {
    hour12: false
  });

  // Reports State
  const [itemVisibleColumns, setItemVisibleColumns] = useState(ITEM_TABLE_COLUMNS.map(c => c.key));
  const [bomVisibleColumns, setBomVisibleColumns] = useState(BOM_TABLE_COLUMNS.map(c => c.key));
  const [activeReportId, setActiveReportId] = useState('item_master_report');
  const [reportDateRange, setReportDateRange] = useState(null);
  const [reportSearchQuery, setReportSearchQuery] = useState('');
  const [reportVisibleColumns, setReportVisibleColumns] = useState([]);
  const [reportPage, setReportPage] = useState(1);

  const engineeringReportConfigs = useMemo(() => {
    return getAvailableReports('engineering');
  }, []);

  const activeReportConfig = useMemo(() => {
    return engineeringReportConfigs.find(c => c.id === activeReportId) || engineeringReportConfigs[0];
  }, [engineeringReportConfigs, activeReportId]);

  React.useEffect(() => {
    if (activeReportConfig?.columns) {
      setReportVisibleColumns(activeReportConfig.columns.map(c => c.key));
      setReportPage(1);
    }
  }, [activeReportId, activeReportConfig]);

  const reportDataset = useMemo(() => {
    return generateReportDataset('engineering', activeReportId, storeState, reportDateRange);
  }, [activeReportId, storeState, reportDateRange]);

  const reportRawData = reportDataset?.rows || [];

  const filteredReportRows = useMemo(() => {
    if (!reportSearchQuery.trim()) return reportRawData;
    const q = reportSearchQuery.toLowerCase();
    return reportRawData.filter(row => {
      return Object.values(row).some(val => 
        String(val || '').toLowerCase().includes(q)
      );
    });
  }, [reportRawData, reportSearchQuery]);

  const handleExportReportExcel = () => {
    if (!activeReportConfig) return;
    try {
      const metadata = {
        module: 'Engineering',
        reportName: activeReportConfig.title,
        generatedAt: new Date().toLocaleString(),
        generatedBy: `${currentEmployee?.name || 'Engineer'} (${isManager ? 'Engineering Manager' : 'Engineering Staff'})`
      };
      const columnsToExport = activeReportConfig.columns.filter(c =>
        reportVisibleColumns.length === 0 || reportVisibleColumns.includes(c.key)
      );
      exportTableToExcel(
        activeReportConfig.filename || activeReportConfig.id,
        columnsToExport,
        filteredReportRows,
        metadata
      );
      setFeedback({ type: 'success', message: `Exported ${filteredReportRows.length} report rows to Excel.` });
    } catch (e) {
      console.error('Export error:', e);
      setFeedback({ type: 'error', message: 'Failed to export report to Excel.' });
    }
  };

  // Navigation & Filter state
  const [activeTab, setActiveTab] = useState('items'); // 'items' | 'boms'
  const [statusFilter, setStatusFilter] = useState('ALL'); // 'ALL' | 'DRAFT' | 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED'
  const [bomModelFilter, setBomModelFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [isRefreshingTable, setIsRefreshingTable] = useState(false);

  const handleRefreshTable = () => {
    setIsRefreshingTable(true);
    try {
      if (typeof reloadFromStorage === 'function') {
        reloadFromStorage();
      }
      setTimeout(() => {
        setIsRefreshingTable(false);
        setFeedback({ 
          type: 'success', 
          message: 'Table data refreshed: Synced latest Maker-Checker approvals & audit records.' 
        });
      }, 450);
    } catch (err) {
      setIsRefreshingTable(false);
      setFeedback({ type: 'error', message: 'Failed to refresh table data.' });
    }
  };

  // Modals state
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [itemModalStep, setItemModalStep] = useState('basic'); // 'basic' | 'mrp1' | 'mrp2' | 'mrp3' | 'mrp4'
  const [itemMrpErrors, setItemMrpErrors] = useState({});
  const [itemModalError, setItemModalError] = useState('');
  const [isAddFieldsModalOpen, setIsAddFieldsModalOpen] = useState(false);
  const [isBomModalOpen, setIsBomModalOpen] = useState(false);
  const [viewDetailItem, setViewDetailItem] = useState(null);
  const [viewDetailBom, setViewDetailBom] = useState(null);

  // Edit Modals state
  const [editingItem, setEditingItem] = useState(null);
  const [isEditItemModalOpen, setIsEditItemModalOpen] = useState(false);
  const [editingBom, setEditingBom] = useState(null);
  const [isEditBomModalOpen, setIsEditBomModalOpen] = useState(false);

  // In-Module Traceability Modal state (stays strictly inside Engineering module)
  const [traceModalOpen, setTraceModalOpen] = useState(false);
  const [traceSerial, setTraceSerial] = useState('');

  // Delete Confirmation state
  const [deleteConfirmData, setDeleteConfirmData] = useState(null); // { type: 'item' | 'bom', id: string, code: string, name?: string }

  // Reject Modal state
  const [rejectModalData, setRejectModalData] = useState(null); // { type: 'item' | 'bom', id: string, code: string }
  const [rejectionReasonInput, setRejectionReasonInput] = useState('');

  // Item Form State
  const initialItemState = {
    ...MRP_ITEM_DEFAULTS,
    code: '',
    name: '',
    description: '',
    type: 'Component',
    category: 'Mechanical',
    uom: 'Nos',
    isTraceable: true, // Item Traceability: Yes by default
    traceabilityMode: 'INDIVIDUAL',
    serialPrefix: '',
    markingMethod: 'Laser DPM & DataMatrix QR',
    traceabilityCheckpoint: 'ALL_STAGES',
    trackingType: 'INDIVIDUAL',
    makeOrBuy: 'Buy',
    qcRequired: true,
    productFamily: 'Centrifugal Process Pump',
    productModel: 'FAPP',
    standardCost: 14500,
    // Dynamic optional fields container
    optionalValues: {}
  };
  const [itemForm, setItemForm] = useState(initialItemState);
  const [editItemForm, setEditItemForm] = useState(initialItemState);
  
  // Persistent Item Optional Fields (Remembered across item creations)
  const [selectedOptionalFieldIds, setSelectedOptionalFieldIds] = useState(() => {
    try {
      const saved = localStorage.getItem('flowtech_customized_item_fields');
      return saved ? JSON.parse(saved) : ['drawingNumber', 'technicalSpecification', 'preferredSupplier'];
    } catch {
      return ['drawingNumber', 'technicalSpecification', 'preferredSupplier'];
    }
  });
  const [tempSelectedFieldIds, setTempSelectedFieldIds] = useState([]);
  const [itemFieldSearchQuery, setItemFieldSearchQuery] = useState('');

  // BOM Form State & Persistent BOM Optional Fields
  const initialBomState = {
    bomNumber: `BOM-${String(boms.length + 1).padStart(4, '0')}`,
    parentItemCode: 'FT-1530-ASM',
    productModel: '1530',
    description: 'Transformer Oil Pump Full Assembly BOM',
    baseQuantity: 1,
    uom: 'Nos',
    revision: 'Rev 1.0',
    effectiveFrom: todayIso,
    effectiveTo: '2027-03-31',
    components: [
      { itemId: 'ITM002', itemCode: 'FT-1530-CAS', itemName: 'Pump Casing', quantity: 1, uom: 'Nos', scrapPercentage: 0, processLossPct: 0, alternativeIndicator: 'Primary', operationSequence: 10, issueLocation: 'WH-BLR-01 / RCK-A-01', remarks: 'Cast Iron' },
      { itemId: 'ITM003', itemCode: 'FT-1530-IMP', itemName: 'Pump Impeller', quantity: 1, uom: 'Nos', scrapPercentage: 0, processLossPct: 0, alternativeIndicator: 'Primary', operationSequence: 20, issueLocation: 'WH-BLR-01 / RCK-B-02', remarks: 'Bronze' }
    ],
    optionalValues: {
      effectiveFrom: todayIso,
      effectiveTo: '2027-03-31'
    }
  };
  const [bomForm, setBomForm] = useState(initialBomState);
  const [editBomForm, setEditBomForm] = useState(initialBomState);

  const [selectedBomOptionalFieldIds, setSelectedBomOptionalFieldIds] = useState(() => {
    try {
      const saved = localStorage.getItem('flowtech_customized_bom_fields');
      return saved ? JSON.parse(saved) : ['effectiveFrom', 'effectiveTo', 'scrapPercentage'];
    } catch {
      return ['effectiveFrom', 'effectiveTo', 'scrapPercentage'];
    }
  });
  const [tempSelectedBomFieldIds, setTempSelectedBomFieldIds] = useState([]);
  const [isAddBomFieldsModalOpen, setIsAddBomFieldsModalOpen] = useState(false);
  const [bomFieldSearchQuery, setBomFieldSearchQuery] = useState('');

  // Multi-level BOM component eligibility (BR-006: includes SFG, sub-assemblies, bought-out & raw materials)
  const bomEligibleItems = useMemo(() => {
    return (items || []).filter(i => String(i.status || 'APPROVED').toUpperCase() !== 'OBSOLETE');
  }, [items]);

  // Distinct Product Models dynamically merged from Items, BOMs, and default pump series
  const bomModelOptions = useMemo(() => {
    const seen = new Set();
    const result = [];
    const addModel = (m) => {
      const clean = String(m || '').trim();
      if (!clean) return;
      const key = clean.toUpperCase();
      if (!seen.has(key)) {
        seen.add(key);
        result.push(clean);
      }
    };
    DEFAULT_PUMP_MODELS.forEach(addModel);
    (items || []).forEach((i) => addModel(i.productModel || i.product_model));
    (boms || []).forEach((b) => addModel(b.productModel || b.model_number));
    return result;
  }, [items, boms]);

  // Model-scoped items for Create BOM & Edit BOM (e.g. selecting 1575 shows only 1575 items)
  const createBomParentOptions = useMemo(
    () => getItemsForModel(bomForm.productModel, items),
    [bomForm.productModel, items]
  );
  const createBomComponentOptions = useMemo(() => {
    const parentKey = String(bomForm.parentItemCode || '').trim().toUpperCase();
    return getItemsForModel(bomForm.productModel, bomEligibleItems).filter(
      (i) => String(i.code || i.item_code || '').trim().toUpperCase() !== parentKey
    );
  }, [bomForm.productModel, bomForm.parentItemCode, bomEligibleItems]);

  const editBomParentOptions = useMemo(
    () => getItemsForModel(editBomForm.productModel, items),
    [editBomForm.productModel, items]
  );
  const editBomComponentOptions = useMemo(() => {
    const parentKey = String(editBomForm.parentItemCode || '').trim().toUpperCase();
    return getItemsForModel(editBomForm.productModel, bomEligibleItems).filter(
      (i) => String(i.code || i.item_code || '').trim().toUpperCase() !== parentKey
    );
  }, [editBomForm.productModel, editBomForm.parentItemCode, bomEligibleItems]);

  const syncFormForSelectedModel = (prevForm, nextModel) => {
    const modelKey = String(nextModel || '').trim();
    const modelAllItems = getItemsForModel(modelKey, items);
    const modelEligible = getItemsForModel(modelKey, bomEligibleItems);

    if (!modelKey || modelAllItems.length === 0) {
      return {
        ...prevForm,
        productModel: nextModel,
        optionalValues: prevForm.optionalValues
          ? {
              ...prevForm.optionalValues,
              ...(prevForm.optionalValues.productModel !== undefined ? { productModel: nextModel } : {})
            }
          : prevForm.optionalValues
      };
    }

    const preferredParent =
      modelAllItems.find((i) => {
        const code = String(i.code || i.item_code || '').toUpperCase();
        const type = String(i.type || i.item_type || '').toLowerCase();
        return code.endsWith('-ASM') || type.includes('finished') || type.includes('sub-assembly');
      }) || modelAllItems[0];

    const currentParentBelongs = modelAllItems.some(
      (i) => String(i.code || i.item_code || '').toUpperCase() === String(prevForm.parentItemCode || '').toUpperCase()
    );
    const nextParentCode = currentParentBelongs
      ? prevForm.parentItemCode
      : (preferredParent?.code || preferredParent?.item_code || '');

    const eligibleChildren = modelEligible.filter(
      (i) => String(i.code || i.item_code || '').toUpperCase() !== String(nextParentCode || '').toUpperCase()
    );

    const existingMatching = (prevForm.components || []).filter((c) =>
      modelAllItems.some(
        (i) => String(i.code || i.item_code || '').toUpperCase() === String(c.itemCode || '').toUpperCase()
      )
    );

    const nextComponents =
      existingMatching.length > 0
        ? existingMatching
        : eligibleChildren.map((item, idx) => ({
            itemId: item.id || '',
            itemCode: item.code || item.item_code || '',
            itemName: item.name || item.item_name || '',
            quantity: '1',
            uom: item.uom || 'Nos',
            scrapPercentage: '0',
            processLossPct: '0',
            alternativeIndicator: 'Primary',
            operationSequence: String((idx + 1) * 10),
            issueLocation: item.issueStorageLocation || item.rackLocation || 'WH-BLR-01 / RCK-A-01',
            remarks: item.category || ''
          }));

    const nextDescription =
      !prevForm.description || !currentParentBelongs
        ? `${preferredParent?.name || `Model ${modelKey}`} (${modelKey}) BOM`
        : prevForm.description;

    return {
      ...prevForm,
      productModel: nextModel,
      parentItemCode: nextParentCode,
      description: nextDescription,
      components: nextComponents,
      optionalValues: prevForm.optionalValues
        ? {
            ...prevForm.optionalValues,
            ...(prevForm.optionalValues.productModel !== undefined ? { productModel: nextModel } : {})
          }
        : prevForm.optionalValues
    };
  };

  // Shared free-text BOM date field (supports direct text entry + optional calendar picker)
  const renderFreeTextDateField = ({ value, onChange, min, max, placeholder = 'YYYY-MM-DD', inputClassName = '' }) => (
    <div className="relative flex items-center">
      <input
        type="text"
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full pr-8 px-3 py-2 bg-white rounded-xl text-xs border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500 ${inputClassName}`}
      />
      <div className="absolute right-2 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center text-gray-400 hover:text-purple-600 pointer-events-none">
        <Calendar className="w-3.5 h-3.5" />
      </div>
      <input
        type="date"
        tabIndex={-1}
        min={min}
        max={max}
        value={/^\d{4}-\d{2}-\d{2}$/.test(String(value || '')) ? value : ''}
        onChange={(e) => onChange(e.target.value)}
        title="Pick date from calendar"
        className="absolute right-1 top-1/2 -translate-y-1/2 w-6 h-6 opacity-0 cursor-pointer"
      />
    </div>
  );

  // Shared BOM Component Rows Editor for both Create BOM & Edit BOM (model-scoped + 100% free text)
  const renderBomComponentsEditor = ({ form, setForm, componentOptions }) => {
    const modelLabel = String(form.productModel || '').trim();
    const modelItemSelectOpts = componentOptions.map((i) => ({
      value: i.code || i.item_code || '',
      label: `${i.code || i.item_code} — ${i.name || i.item_name}`,
      sublabel: `${i.uom || 'Nos'} • ${i.makeOrBuy || 'Buy'}`
    }));

    const handleRowFieldChange = (rowIdx, patch) => {
      const updated = (form.components || []).map((row, idx) =>
        idx === rowIdx ? { ...row, ...patch } : row
      );
      setForm({ ...form, components: updated });
    };

    const handlePickModelItem = (rowIdx, rawCode) => {
      const selected = componentOptions.find(
        (i) => String(i.code || i.item_code || '').toUpperCase() === String(rawCode || '').trim().toUpperCase()
      );
      if (selected) {
        handleRowFieldChange(rowIdx, {
          itemId: selected.id || '',
          itemCode: selected.code || selected.item_code || rawCode,
          itemName: selected.name || selected.item_name || '',
          uom: selected.uom || form.components?.[rowIdx]?.uom || 'Nos',
          issueLocation: selected.issueStorageLocation || selected.rackLocation || form.components?.[rowIdx]?.issueLocation || 'WH-BLR-01 / RCK-A-01'
        });
      } else {
        handleRowFieldChange(rowIdx, { itemCode: rawCode });
      }
    };

    const handleAddComponentRow = () => {
      const usedCodes = new Set((form.components || []).map((c) => String(c.itemCode || '').toUpperCase()));
      const nextItem = componentOptions.find((i) => !usedCodes.has(String(i.code || i.item_code || '').toUpperCase()))
        || componentOptions[0]
        || null;

      setForm({
        ...form,
        components: [
          ...(form.components || []),
          {
            itemId: nextItem?.id || '',
            itemCode: nextItem ? (nextItem.code || nextItem.item_code || '') : '',
            itemName: nextItem ? (nextItem.name || nextItem.item_name || '') : '',
            quantity: '1',
            uom: nextItem?.uom || 'Nos',
            scrapPercentage: '0',
            processLossPct: '0',
            alternativeIndicator: 'Primary',
            operationSequence: String(((form.components || []).length + 1) * 10),
            issueLocation: nextItem?.issueStorageLocation || nextItem?.rackLocation || 'WH-BLR-01 / RCK-A-01',
            remarks: nextItem?.category || ''
          }
        ]
      });
    };

    return (
      <div className="p-5 rounded-2xl bg-white border border-gray-200 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-gray-100">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-gray-900">
              BOM Components ({form.components?.length || 0})
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-800 border border-purple-200">
              {modelLabel ? `Model ${modelLabel} Items (${componentOptions.length})` : `All Items (${componentOptions.length})`}
            </span>
          </div>
          <button
            type="button"
            onClick={handleAddComponentRow}
            className="flex items-center gap-1 px-3 py-1 rounded-xl bg-purple-50 text-purple-700 hover:bg-purple-100 text-xs font-bold cursor-pointer transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Component Row</span>
          </button>
        </div>

        {modelLabel && componentOptions.length === 0 && (
          <div className="px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-800">
            No catalog items mapped to Model <strong>{modelLabel}</strong> yet — enter Item Code, Item Name, Quantity &amp; UOM freely below.
          </div>
        )}

        <div className="space-y-3">
          {(form.components || []).map((comp, idx) => (
            <div key={idx} className="p-3.5 rounded-xl bg-gray-50 border border-gray-200 grid grid-cols-12 gap-2.5 items-end text-xs">
              <div className="col-span-12 sm:col-span-4">
                <label className="text-[10px] text-gray-500 font-bold block mb-1">
                  Item Code {modelLabel ? `(Model ${modelLabel})` : ''}
                </label>
                <FreeTextSelectInput
                  value={comp.itemCode ?? ''}
                  onChange={(val) => handlePickModelItem(idx, val)}
                  options={modelItemSelectOpts}
                  placeholder={modelLabel ? `Select or type ${modelLabel} code...` : 'Select or type item code...'}
                  emptyText={modelLabel ? `No items mapped to Model ${modelLabel} — type code freely` : 'Type item code freely'}
                  inputClassName="py-1.5 px-2.5 rounded-lg font-mono font-bold"
                />
              </div>

              <div className="col-span-12 sm:col-span-4">
                <label className="text-[10px] text-gray-500 font-bold block mb-1">Item Name / Description</label>
                <input
                  type="text"
                  value={comp.itemName ?? ''}
                  onChange={(e) => handleRowFieldChange(idx, { itemName: e.target.value })}
                  placeholder="Enter component name"
                  className="w-full px-2.5 py-1.5 bg-white rounded-lg text-xs border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div className="col-span-5 sm:col-span-2">
                <label className="text-[10px] text-gray-500 font-bold block mb-1">Qty</label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={comp.quantity ?? ''}
                  onChange={(e) => handleRowFieldChange(idx, { quantity: e.target.value })}
                  placeholder="1"
                  className="w-full px-2.5 py-1.5 bg-white rounded-lg text-xs font-mono font-bold border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div className="col-span-5 sm:col-span-1">
                <label className="text-[10px] text-gray-500 font-bold block mb-1">UOM</label>
                <FreeTextSelectInput
                  value={comp.uom ?? ''}
                  onChange={(val) => handleRowFieldChange(idx, { uom: val })}
                  options={UOM_SUGGESTIONS}
                  placeholder="Nos"
                  inputClassName="py-1.5 px-2 rounded-lg"
                />
              </div>

              <div className="col-span-2 sm:col-span-1 flex justify-end pb-1">
                <button
                  type="button"
                  onClick={() => setForm({ ...form, components: form.components.filter((_, i) => i !== idx) })}
                  title="Remove component row"
                  className="p-1.5 rounded-lg text-gray-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="col-span-6 sm:col-span-2">
                <label className="text-[10px] text-gray-500 font-bold block mb-1">Scrap %</label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={comp.scrapPercentage ?? ''}
                  onChange={(e) => handleRowFieldChange(idx, { scrapPercentage: e.target.value })}
                  placeholder="0"
                  className="w-full px-2.5 py-1.5 bg-white rounded-lg text-xs border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div className="col-span-6 sm:col-span-2">
                <label className="text-[10px] text-gray-500 font-bold block mb-1">Process Loss %</label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={comp.processLossPct ?? ''}
                  onChange={(e) => handleRowFieldChange(idx, { processLossPct: e.target.value })}
                  placeholder="0"
                  className="w-full px-2.5 py-1.5 bg-white rounded-lg text-xs border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div className="col-span-6 sm:col-span-3">
                <label className="text-[10px] text-gray-500 font-bold block mb-1">Alternative Indicator</label>
                <FreeTextSelectInput
                  value={comp.alternativeIndicator ?? ''}
                  onChange={(val) => handleRowFieldChange(idx, { alternativeIndicator: val })}
                  options={ALT_INDICATOR_SUGGESTIONS}
                  placeholder="Primary"
                  inputClassName="py-1.5 px-2.5 rounded-lg font-semibold"
                />
              </div>

              <div className="col-span-6 sm:col-span-2">
                <label className="text-[10px] text-gray-500 font-bold block mb-1">Op. Sequence</label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={comp.operationSequence ?? ''}
                  onChange={(e) => handleRowFieldChange(idx, { operationSequence: e.target.value })}
                  placeholder={String((idx + 1) * 10)}
                  className="w-full px-2.5 py-1.5 bg-white rounded-lg text-xs border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div className="col-span-6 sm:col-span-3">
                <label className="text-[10px] text-gray-500 font-bold block mb-1">Issue Location</label>
                <input
                  type="text"
                  value={comp.issueLocation ?? ''}
                  placeholder="WH-BLR-01 / RCK-A-01"
                  onChange={(e) => handleRowFieldChange(idx, { issueLocation: e.target.value })}
                  className="w-full px-2.5 py-1.5 bg-white rounded-lg text-xs border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div className="col-span-12">
                <label className="text-[10px] text-gray-500 font-bold block mb-1">Component Remarks</label>
                <input
                  type="text"
                  value={comp.remarks ?? ''}
                  placeholder="Optional material / tolerance / assembly notes"
                  onChange={(e) => handleRowFieldChange(idx, { remarks: e.target.value })}
                  className="w-full px-2.5 py-1.5 bg-white rounded-lg text-xs border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };



  // Auto-save Item Form Draft in Real-Time
  const [itemDraftSavedTime, setItemDraftSavedTime] = useState(null);
  React.useEffect(() => {
    if (isItemModalOpen && itemForm.name?.trim()) {
      const timer = setTimeout(() => {
        try {
          localStorage.setItem('flowtech_draft_item_form', JSON.stringify({
            itemForm,
            selectedOptionalFieldIds,
            savedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }));
          setItemDraftSavedTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        } catch (e) {
          console.error('Draft auto-save error:', e);
        }
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [itemForm, selectedOptionalFieldIds, isItemModalOpen]);

  // Auto-save BOM Form Draft in Real-Time
  const [bomDraftSavedTime, setBomDraftSavedTime] = useState(null);
  React.useEffect(() => {
    if (isBomModalOpen && bomForm.productModel) {
      const timer = setTimeout(() => {
        try {
          localStorage.setItem('flowtech_draft_bom_form', JSON.stringify({
            bomForm,
            selectedBomOptionalFieldIds,
            savedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }));
          setBomDraftSavedTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        } catch (e) {
          console.error('BOM draft auto-save error:', e);
        }
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [bomForm, selectedBomOptionalFieldIds, isBomModalOpen]);

  // Helper to reliably compute the next sequence for Items & BOMs
  const generateNextItemCode = () => {
    let maxNum = 60;
    items.forEach(i => {
      const c = i.code || i.item_code || '';
      const match = c.match(/ITM-?(\d+)/i);
      if (match) {
        const n = parseInt(match[1], 10);
        if (!isNaN(n) && n > maxNum) maxNum = n;
      }
    });
    return `ITM-${String(maxNum + 1).padStart(6, '0')}`;
  };

  const generateNextBomCode = () => {
    let maxNum = 70;
    boms.forEach(b => {
      const num = b.bomNumber || b.bomCode || b.bom_no || b.id || '';
      const match = num.match(/BOM-?(\d+)/i);
      if (match) {
        const n = parseInt(match[1], 10);
        if (!isNaN(n) && n > maxNum) maxNum = n;
      }
    });
    return `BOM-${String(maxNum + 1).padStart(4, '0')}`;
  };

  // Auto-generate Next Item Code when opening modal & PRESERVE customized fields
  const handleOpenCreateItem = () => {
    const generatedCode = generateNextItemCode();
    let remembered = selectedOptionalFieldIds;
    try {
      const saved = localStorage.getItem('flowtech_customized_item_fields');
      if (saved) remembered = JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }

    // Check for auto-saved in-progress draft
    let draftData = null;
    try {
      const rawDraft = localStorage.getItem('flowtech_draft_item_form');
      if (rawDraft) draftData = JSON.parse(rawDraft);
    } catch (e) {
      console.error(e);
    }

    if (draftData?.itemForm?.name) {
      setItemForm({
        ...draftData.itemForm,
        code: generatedCode
      });
      setSelectedOptionalFieldIds(draftData.selectedOptionalFieldIds || remembered);
      setItemDraftSavedTime(draftData.savedAt || 'Just now');
    } else {
      setItemForm({
        ...initialItemState,
        code: generatedCode,
        optionalValues: {}
      });
      setSelectedOptionalFieldIds(remembered);
      setItemDraftSavedTime(null);
    }
    setItemModalStep('basic');
    setItemMrpErrors({});
    setItemModalError('');
    setIsItemModalOpen(true);
  };

  // Open Create BOM Modal & PRESERVE customized BOM fields
  const handleOpenCreateBom = () => {
    const generatedBomCode = generateNextBomCode();
    let rememberedBom = selectedBomOptionalFieldIds;
    try {
      const saved = localStorage.getItem('flowtech_customized_bom_fields');
      if (saved) rememberedBom = JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }

    let draftData = null;
    try {
      const rawDraft = localStorage.getItem('flowtech_draft_bom_form');
      if (rawDraft) draftData = JSON.parse(rawDraft);
    } catch (e) {
      console.error(e);
    }

    if (draftData?.bomForm?.productModel && bomModelFilter === 'ALL') {
      setBomForm({
        ...draftData.bomForm,
        bomNumber: generatedBomCode
      });
      setSelectedBomOptionalFieldIds(draftData.selectedBomOptionalFieldIds || rememberedBom);
      setBomDraftSavedTime(draftData.savedAt || 'Just now');
    } else {
      const targetModel = bomModelFilter !== 'ALL' ? bomModelFilter : initialBomState.productModel;
      const baseSeeded = syncFormForSelectedModel(
        {
          ...initialBomState,
          bomNumber: generatedBomCode,
          baseQuantity: String(initialBomState.baseQuantity || 1),
          uom: initialBomState.uom || 'Nos',
          optionalValues: {
            effectiveFrom: todayIso,
            effectiveTo: '2027-03-31'
          }
        },
        targetModel
      );
      setBomForm(baseSeeded);
      setSelectedBomOptionalFieldIds(rememberedBom);
      setBomDraftSavedTime(null);
    }
    setIsBomModalOpen(true);
  };

  // Open "Add Field – Optional Details" Submodal for Items
  const handleOpenAddFields = () => {
    setTempSelectedFieldIds([...selectedOptionalFieldIds]);
    setItemFieldSearchQuery('');
    setIsAddFieldsModalOpen(true);
  };

  const handleToggleOptionalField = (fieldId) => {
    setTempSelectedFieldIds((prev) => 
      prev.includes(fieldId) ? prev.filter(id => id !== fieldId) : [...prev, fieldId]
    );
  };

  const handleSelectAllOptionalFields = () => {
    const allIds = [];
    Object.values(OPTIONAL_FIELDS_CONFIG).forEach(category => {
      category.fields.forEach(f => allIds.push(f.id));
    });
    if (tempSelectedFieldIds.length === allIds.length) {
      setTempSelectedFieldIds([]);
    } else {
      setTempSelectedFieldIds(allIds);
    }
  };

  const handleApplyOptionalFields = () => {
    setSelectedOptionalFieldIds([...tempSelectedFieldIds]);
    try {
      localStorage.setItem('flowtech_customized_item_fields', JSON.stringify(tempSelectedFieldIds));
    } catch (e) {
      console.error(e);
    }
    setIsAddFieldsModalOpen(false);
  };

  const handleRemoveOptionalField = (fieldId) => {
    const updated = selectedOptionalFieldIds.filter(id => id !== fieldId);
    setSelectedOptionalFieldIds(updated);
    try {
      localStorage.setItem('flowtech_customized_item_fields', JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
    setItemForm(prev => {
      const copy = { ...prev.optionalValues };
      delete copy[fieldId];
      return { ...prev, optionalValues: copy };
    });
  };

  // BOM Optional Field Handlers
  const handleOpenAddBomFields = () => {
    setTempSelectedBomFieldIds([...selectedBomOptionalFieldIds]);
    setBomFieldSearchQuery('');
    setIsAddBomFieldsModalOpen(true);
  };

  const handleToggleBomOptionalField = (fieldId) => {
    setTempSelectedBomFieldIds((prev) => 
      prev.includes(fieldId) ? prev.filter(id => id !== fieldId) : [...prev, fieldId]
    );
  };

  const handleSelectAllBomOptionalFields = () => {
    const allIds = [];
    Object.values(OPTIONAL_BOM_FIELDS_CONFIG).forEach(category => {
      category.fields.forEach(f => allIds.push(f.id));
    });
    if (tempSelectedBomFieldIds.length === allIds.length) {
      setTempSelectedBomFieldIds([]);
    } else {
      setTempSelectedBomFieldIds(allIds);
    }
  };

  const handleApplyBomOptionalFields = () => {
    setSelectedBomOptionalFieldIds([...tempSelectedBomFieldIds]);
    try {
      localStorage.setItem('flowtech_customized_bom_fields', JSON.stringify(tempSelectedBomFieldIds));
    } catch (e) {
      console.error(e);
    }
    setIsAddBomFieldsModalOpen(false);
  };

  const handleRemoveBomOptionalField = (fieldId) => {
    const updated = selectedBomOptionalFieldIds.filter(id => id !== fieldId);
    setSelectedBomOptionalFieldIds(updated);
    try {
      localStorage.setItem('flowtech_customized_bom_fields', JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
    setBomForm(prev => {
      const copy = { ...(prev.optionalValues || {}) };
      delete copy[fieldId];
      return { ...prev, optionalValues: copy };
    });
  };

  // Save Item (as Draft or Submit for Approval)
  const handleSaveItem = (isDraft) => {
    setItemModalError('');
    if (!itemForm.name?.trim()) {
      setItemModalStep('basic');
      setItemModalError('Item Name is mandatory. Please enter an Item Name in Basic Info.');
      setFeedback({ type: 'error', message: 'Item Name is mandatory.' });
      return;
    }
    if (!isDraft) {
      const mrpErrs = validateMrpSectionFields(itemForm);
      if (Object.keys(mrpErrs).length > 0) {
        setItemMrpErrors(mrpErrs);
        const firstKey = Object.keys(mrpErrs)[0];
        if (['mrpController', 'fixedLotSize', 'periodMonths', 'safetyStock', 'safetyTimeDays', 'dampenerQty', 'dampenerDays'].includes(firstKey)) setItemModalStep('mrp1');
        else if (['manufacturingLeadTimeDays', 'jobWorkLeadTimeDays', 'schedulingMarginDays', 'openingPeriodDays', 'floatBeforeProdDays', 'floatAfterProdDays', 'internalHandlingDays', 'planningTimeFenceDays', 'reschedulingHorizonDays', 'planningCalendar'].includes(firstKey)) setItemModalStep('mrp2');
        else if (['forecastAvgMonths', 'productionBatchSize', 'yieldPct', 'scrapPct', 'preferredSubcontractor'].includes(firstKey)) setItemModalStep('mrp3');
        else setItemModalStep('mrp4');
        setItemModalError('Please fix the highlighted MRP parameter errors before submitting.');
        return;
      }
    }

    // Statutory HSN Code validation: 4, 6, or 8 digits
    const rawHsn = itemForm.optionalValues?.hsnCode;
    if (rawHsn && String(rawHsn).trim()) {
      const cleanHsn = String(rawHsn).trim();
      if (!/^\d{4}(\d{2})?(\d{2})?$/.test(cleanHsn)) {
        setFeedback({ 
          type: 'error', 
          message: 'Invalid HSN Code: Must be 4, 6, or 8 numeric digits (e.g. 8413 or 841370).' 
        });
        return;
      }
    }

    // Statutory GST Rate validation
    const rawGst = itemForm.optionalValues?.gstRate;
    if (rawGst !== undefined && rawGst !== null && rawGst !== '') {
      const validGst = [0, 5, 12, 18, 28];
      if (!validGst.includes(Number(rawGst))) {
        setFeedback({
          type: 'error',
          message: 'Invalid GST Rate: Must be a standard statutory rate (0%, 5%, 12%, 18%, or 28%).'
        });
        return;
      }
    }

    try {
      const isTraceable = Boolean(itemForm.isTraceable);
      const trackingTypeVal = isTraceable ? (itemForm.traceabilityMode || itemForm.trackingType || 'INDIVIDUAL') : 'QUANTITY';

      const payload = {
        code: itemForm.code,
        name: itemForm.name,
        description: itemForm.description,
        type: itemForm.type,
        category: itemForm.category,
        uom: itemForm.uom,
        isTraceable,
        itemTraceability: isTraceable,
        traceabilityMode: isTraceable ? (itemForm.traceabilityMode || 'INDIVIDUAL') : 'NONE',
        serialPrefix: isTraceable ? (itemForm.serialPrefix || '') : '',
        markingMethod: isTraceable ? (itemForm.markingMethod || 'Laser DPM & DataMatrix QR') : 'None',
        traceabilityCheckpoint: isTraceable ? (itemForm.traceabilityCheckpoint || 'ALL_STAGES') : 'NONE',
        trackingType: trackingTypeVal,
        trackingLevel: isTraceable ? (trackingTypeVal === 'LOT' ? 'Batch' : 'Serial') : 'Quantity',
        tracking_level: isTraceable ? (trackingTypeVal === 'LOT' ? 'Lot' : 'Serial') : 'Quantity',
        makeOrBuy: itemForm.procurementType || itemForm.makeOrBuy || 'Buy',
        procurementType: itemForm.procurementType || itemForm.makeOrBuy || 'Buy',
        planningMethod: itemForm.planningMethod || 'MRP',
        specialProcurement: itemForm.specialProcurement || '',
        mrpController: itemForm.mrpController || 'Planner 1',
        lotSizingMethod: itemForm.lotSizingMethod || 'Lot-for-Lot',
        fixedLotSize: Number(itemForm.fixedLotSize || 0),
        periodMonths: Number(itemForm.periodMonths || 2),
        safetyStock: Number(itemForm.safetyStock || 0),
        safetyTimeDays: Number(itemForm.safetyTimeDays || 0),
        dampenerQty: Number(itemForm.dampenerQty || 0),
        dampenerDays: Number(itemForm.dampenerDays || 0),
        manufacturingLeadTimeDays: Number(itemForm.manufacturingLeadTimeDays ?? 5),
        jobWorkLeadTimeDays: Number(itemForm.jobWorkLeadTimeDays ?? 10),
        schedulingMarginDays: Number(itemForm.schedulingMarginDays || 0),
        openingPeriodDays: Number(itemForm.openingPeriodDays ?? 2),
        floatBeforeProdDays: Number(itemForm.floatBeforeProdDays ?? 1),
        floatAfterProdDays: Number(itemForm.floatAfterProdDays ?? 1),
        internalHandlingDays: Number(itemForm.internalHandlingDays ?? 1),
        planningTimeFenceDays: Number(itemForm.planningTimeFenceDays ?? 10),
        reschedulingHorizonDays: Number(itemForm.reschedulingHorizonDays ?? 5),
        planningCalendar: itemForm.planningCalendar || 'PLANT-BLR-MON-SAT',
        strategyGroup: itemForm.strategyGroup || 'MTS_CONSUMPTION',
        consumptionMode: itemForm.consumptionMode || 'BACKWARD_FORWARD',
        forecastModel: itemForm.forecastModel || 'ENTERED_FORECAST',
        forecastAvgMonths: Number(itemForm.forecastAvgMonths || 3),
        productionStage: itemForm.productionStage || '0',
        productionUnit: itemForm.productionUnit || 'NOS',
        productionBatchSize: Number(itemForm.productionBatchSize || 10),
        routingRef: itemForm.routingRef || '',
        yieldPct: Number(itemForm.yieldPct ?? 100),
        scrapPct: Number(itemForm.scrapPct || 0),
        subcontractProcess: itemForm.subcontractProcess || '',
        preferredSubcontractor: itemForm.preferredSubcontractor || '',
        issueStorageLocation: itemForm.issueStorageLocation || 'WH-BLR-01',
        allocationMode: itemForm.allocationMode || 'FREE_STOCK',
        isPhantomAssembly: Boolean(itemForm.isPhantomAssembly),
        mrpConfigured: true,
        qcRequired: itemForm.qcRequired,
        productFamily: itemForm.productFamily,
        productModel: itemForm.productModel,
        standardCost: Number(itemForm.standardCost ?? itemForm.optionalValues?.standardCost ?? 0),
        status: isDraft ? 'DRAFT' : 'PENDING_APPROVAL',
        optionalValues: { ...(itemForm.optionalValues || {}) },
        ...itemForm.optionalValues
      };

      createItem(payload);
      localStorage.removeItem('flowtech_draft_item_form');
      setItemDraftSavedTime(null);
      setIsItemModalOpen(false);

      // Explicitly switch to Items tab so newly drafted/submitted item is immediately visible
      setActiveTab('items');
      if (isDraft) {
        setStatusFilter('DRAFT');
        setFeedback({ 
          type: 'success', 
          message: `Item ${itemForm.code} saved to Drafts. You can verify and submit to Manager anytime.` 
        });
      } else {
        setStatusFilter('PENDING_APPROVAL');
        setFeedback({ 
          type: 'success', 
          message: `Item ${itemForm.code} submitted directly for Engineering Manager approval.` 
        });
      }
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Error saving item.' });
    }
  };

  // Shared free-text BOM validation & component normalization
  const normalizeAndValidateBomPayload = (form) => {
    if (!String(form.bomNumber || '').trim()) {
      return { error: 'BOM Number is required.' };
    }
    if (!String(form.productModel || '').trim()) {
      return { error: 'Product Model is required.' };
    }
    const baseQtyNum = Number(String(form.baseQuantity ?? '').trim());
    if (!Number.isFinite(baseQtyNum) || baseQtyNum <= 0) {
      return { error: 'Base Quantity must be a valid number greater than 0.' };
    }
    if (!String(form.uom || '').trim()) {
      return { error: 'Base Unit (UOM) is required.' };
    }
    if (!form.components || form.components.length === 0) {
      return { error: 'Add at least one component to the BOM.' };
    }

    const effFrom = String(form.effectiveFrom || form.optionalValues?.effectiveFrom || todayIso).trim();
    const effTo = String(form.effectiveTo || form.optionalValues?.effectiveTo || '2027-03-31').trim();
    if (effTo && effFrom && effTo < effFrom) {
      return { error: `BOM Effective To date (${effTo}) cannot be earlier than Effective From date (${effFrom}).` };
    }

    const normalizedComponents = [];
    for (let i = 0; i < form.components.length; i += 1) {
      const c = form.components[i];
      const itemCode = String(c.itemCode || '').trim();
      const itemName = String(c.itemName || '').trim();
      if (!itemCode && !itemName) {
        return { error: `Row ${i + 1}: Item Code or Item Name is required.` };
      }
      const qtyNum = Number(String(c.quantity ?? '').trim());
      if (!Number.isFinite(qtyNum) || qtyNum <= 0) {
        return { error: `Row ${i + 1} (${itemCode || itemName}): Quantity must be greater than 0.` };
      }
      const scrapRaw = String(c.scrapPercentage ?? '').trim();
      const scrapNum = scrapRaw === '' ? 0 : Number(scrapRaw);
      if (!Number.isFinite(scrapNum) || scrapNum < 0 || scrapNum > 100) {
        return { error: `Row ${i + 1} (${itemCode || itemName}): Scrap % must be between 0 and 100.` };
      }
      const lossRaw = String(c.processLossPct ?? '').trim();
      const lossNum = lossRaw === '' ? 0 : Number(lossRaw);
      if (!Number.isFinite(lossNum) || lossNum < 0 || lossNum > 100) {
        return { error: `Row ${i + 1} (${itemCode || itemName}): Process Loss % must be between 0 and 100.` };
      }
      const opSeqRaw = String(c.operationSequence ?? '').trim();
      const opSeqVal = opSeqRaw === ''
        ? (i + 1) * 10
        : (Number.isFinite(Number(opSeqRaw)) ? Number(opSeqRaw) : opSeqRaw);

      normalizedComponents.push({
        ...c,
        itemCode,
        itemName,
        quantity: qtyNum,
        uom: String(c.uom || '').trim() || 'Nos',
        scrapPercentage: scrapNum,
        processLossPct: lossNum,
        alternativeIndicator: String(c.alternativeIndicator || '').trim() || 'Primary',
        operationSequence: opSeqVal,
        issueLocation: String(c.issueLocation || '').trim(),
        remarks: String(c.remarks || '').trim()
      });
    }

    return {
      effFrom,
      effTo,
      baseQuantity: baseQtyNum,
      uom: String(form.uom).trim(),
      components: normalizedComponents
    };
  };

  // Save BOM (Draft or Submit)
  const handleSaveBom = (isDraft) => {
    const validated = normalizeAndValidateBomPayload(bomForm);
    if (validated.error) {
      setFeedback({ type: 'error', message: validated.error });
      return;
    }
    const { effFrom, effTo, baseQuantity, uom, components } = validated;

    // Statutory BOM Output HSN Code validation
    const rawBomHsn = bomForm.optionalValues?.hsnCode;
    if (rawBomHsn && String(rawBomHsn).trim()) {
      const cleanHsn = String(rawBomHsn).trim();
      if (!/^\d{4}(\d{2})?(\d{2})?$/.test(cleanHsn)) {
        setFeedback({ 
          type: 'error', 
          message: 'Invalid BOM Output HSN Code: Must be 4, 6, or 8 numeric digits (e.g. 8413 or 841370).' 
        });
        return;
      }
    }

    // Statutory BOM GST Rate validation
    const rawBomGst = bomForm.optionalValues?.gstRate;
    if (rawBomGst !== undefined && rawBomGst !== null && String(rawBomGst).trim() !== '') {
      const validGst = [0, 5, 12, 18, 28];
      if (!validGst.includes(Number(rawBomGst))) {
        setFeedback({
          type: 'error',
          message: 'Invalid BOM GST Rate: Must be a standard statutory rate (0%, 5%, 12%, 18%, or 28%).'
        });
        return;
      }
    }

    try {
      const mergedOptional = {
        ...(bomForm.optionalValues || {}),
        effectiveFrom: effFrom
      };

      const payload = {
        bomNumber: String(bomForm.bomNumber).trim(),
        parentItemCode: String(bomForm.parentItemCode || bomForm.productModel).trim(),
        productModel: String(bomForm.productModel).trim(),
        description: String(bomForm.description || '').trim(),
        baseQuantity,
        uom,
        revision: String(bomForm.revision || 'Rev 1.0').trim(),
        effectiveFrom: effFrom,
        effectiveTo: effTo,
        components,
        status: isDraft ? 'DRAFT' : 'PENDING_APPROVAL',
        optionalValues: mergedOptional,
        ...mergedOptional
      };

      createBOM(payload);
      localStorage.removeItem('flowtech_draft_bom_form');
      setBomDraftSavedTime(null);
      setIsBomModalOpen(false);

      // Explicitly switch to BOMs tab so newly drafted/submitted BOM is immediately visible
      setActiveTab('boms');
      if (isDraft) {
        setStatusFilter('DRAFT');
        setFeedback({ 
          type: 'success', 
          message: `BOM ${bomForm.bomNumber} saved to Drafts. Check and submit whenever ready.` 
        });
      } else {
        setStatusFilter('PENDING_APPROVAL');
        setFeedback({ 
          type: 'success', 
          message: `BOM ${bomForm.bomNumber} submitted for Engineering Manager approval.` 
        });
      }
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Error creating BOM.' });
    }
  };

  // Edit Item Handlers
  const handleOpenEditItem = (item) => {
    const isTraceableInitial = Boolean(
      item.isTraceable !== undefined 
        ? item.isTraceable 
        : (item.itemTraceability || item.trackingType === 'INDIVIDUAL' || item.trackingType === 'LOT' || item.trackingLevel === 'Serial' || item.tracking_level === 'Serial')
    );
    const prefilledOptional = {};
    Object.values(OPTIONAL_FIELDS_CONFIG).forEach((cat) => {
      cat.fields.forEach((f) => {
        if (item[f.id] !== undefined && item[f.id] !== '') {
          prefilledOptional[f.id] = item[f.id];
        }
      });
    });

    setEditingItem(item);
    setEditItemForm({
      code: item.code || item.item_code || '',
      name: item.name || item.item_name || '',
      description: item.description || '',
      type: item.type || item.item_type || 'Component',
      category: item.category || item.item_category || 'Mechanical',
      uom: item.uom || item.stock_uom || 'Nos',
      isTraceable: isTraceableInitial,
      traceabilityMode: item.traceabilityMode || (item.trackingType === 'LOT' ? 'LOT' : 'INDIVIDUAL'),
      serialPrefix: item.serialPrefix || '',
      markingMethod: item.markingMethod || 'Laser DPM & DataMatrix QR',
      traceabilityCheckpoint: item.traceabilityCheckpoint || 'ALL_STAGES',
      trackingType: isTraceableInitial ? (item.trackingType || 'INDIVIDUAL') : 'QUANTITY',
      makeOrBuy: item.makeOrBuy || 'Buy',
      qcRequired: item.qcRequired !== undefined ? item.qcRequired : true,
      productFamily: item.productFamily || item.product_family || 'Centrifugal Process Pump',
      productModel: item.productModel || item.product_model || 'FAPP',
      standardCost: item.standardCost || item.purchase_price || 0,
      optionalValues: { ...prefilledOptional, ...(item.optionalValues || {}) }
    });
    setIsEditItemModalOpen(true);
  };

  const handleSaveEditedItem = () => {
    if (!editItemForm.name?.trim()) {
      setFeedback({ type: 'error', message: 'Item Name is mandatory.' });
      return;
    }
    try {
      const isTraceable = Boolean(editItemForm.isTraceable);
      const trackingTypeVal = isTraceable ? (editItemForm.traceabilityMode || editItemForm.trackingType || 'INDIVIDUAL') : 'QUANTITY';

      updateItem(editingItem.id, {
        name: editItemForm.name,
        item_name: editItemForm.name,
        description: editItemForm.description,
        type: editItemForm.type,
        item_type: editItemForm.type,
        category: editItemForm.category,
        item_category: editItemForm.category,
        uom: editItemForm.uom,
        stock_uom: editItemForm.uom,
        isTraceable,
        itemTraceability: isTraceable,
        traceabilityMode: isTraceable ? (editItemForm.traceabilityMode || 'INDIVIDUAL') : 'NONE',
        serialPrefix: isTraceable ? (editItemForm.serialPrefix || '') : '',
        markingMethod: isTraceable ? (editItemForm.markingMethod || 'Laser DPM & DataMatrix QR') : 'None',
        traceabilityCheckpoint: isTraceable ? (editItemForm.traceabilityCheckpoint || 'ALL_STAGES') : 'NONE',
        trackingType: trackingTypeVal,
        trackingLevel: isTraceable ? (trackingTypeVal === 'LOT' ? 'Batch' : 'Serial') : 'Quantity',
        tracking_level: isTraceable ? (trackingTypeVal === 'LOT' ? 'Lot' : 'Serial') : 'Quantity',
        ...(editItemForm.optionalValues || {}),
        makeOrBuy: editItemForm.optionalValues?.procurementType || editItemForm.makeOrBuy,
        procurementType: editItemForm.optionalValues?.procurementType || editItemForm.makeOrBuy,
        qcRequired: editItemForm.qcRequired,
        productFamily: editItemForm.productFamily,
        product_family: editItemForm.productFamily,
        productModel: editItemForm.productModel,
        product_model: editItemForm.productModel,
        standardCost: Number(editItemForm.standardCost ?? editItemForm.optionalValues?.standardCost ?? 0),
        purchase_price: Number(editItemForm.standardCost ?? editItemForm.optionalValues?.standardCost ?? 0),
        optionalValues: editItemForm.optionalValues
      });
      setIsEditItemModalOpen(false);
      setEditingItem(null);
      setFeedback({ type: 'success', message: `Item ${editItemForm.code} updated successfully.` });
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Error updating item.' });
    }
  };

  const handleDeleteItem = (item) => {
    const code = item.code || item.item_code;
    setDeleteConfirmData({
      type: 'item',
      id: item.id,
      code,
      name: item.name || item.item_name
    });
  };

  // Edit BOM Handlers
  const handleOpenEditBom = (bom) => {
    setEditingBom(bom);
    setEditBomForm({
      bomNumber: bom.bomNumber || bom.bom_no || bom.id || '',
      parentItemCode: bom.parentItemCode || bom.itemCode || bom.productModel || '',
      productModel: bom.productModel || bom.model_number || '',
      description: bom.description || bom.bom_description || '',
      revision: bom.revision || bom.version || 'Rev 1.0',
      effectiveFrom: bom.effectiveFrom || bom.optionalValues?.effectiveFrom || todayIso,
      effectiveTo: bom.effectiveTo || bom.optionalValues?.effectiveTo || '2027-03-31',
      baseQuantity: String(bom.baseQuantity ?? bom.base_qty ?? 1),
      uom: bom.uom || bom.unit || bom.base_uom || 'Nos',
      components: (bom.components || []).map((c, cIdx) => ({
        itemId: c.itemId || c.component_item_id || '',
        itemCode: c.itemCode || c.component_item_code || '',
        itemName: c.itemName || c.name || c.component_item_name || '',
        quantity: String(c.quantity ?? c.qty_per ?? 1),
        uom: c.uom || c.unit || 'Nos',
        scrapPercentage: String(c.scrapPercentage ?? c.scrapPct ?? c.scrap_percentage ?? 0),
        processLossPct: String(c.processLossPct ?? 0),
        alternativeIndicator: c.alternativeIndicator || (c.alternateItem ? 'Alternative' : 'Primary'),
        operationSequence: String(c.operationSequence ?? c.sequence ?? (cIdx + 1) * 10),
        issueLocation: c.issueLocation || 'WH-BLR-01 / RCK-A-01',
        remarks: c.remarks || ''
      }))
    });
    setIsEditBomModalOpen(true);
  };

  const handleSaveEditedBom = () => {
    const validated = normalizeAndValidateBomPayload(editBomForm);
    if (validated.error) {
      setFeedback({ type: 'error', message: validated.error });
      return;
    }
    const { effFrom, effTo, baseQuantity, uom, components } = validated;
    try {
      updateBOM(editingBom.id, {
        bomNumber: String(editBomForm.bomNumber || editingBom.bomNumber).trim(),
        parentItemCode: String(editBomForm.parentItemCode || editBomForm.productModel).trim(),
        productModel: String(editBomForm.productModel).trim(),
        description: String(editBomForm.description || '').trim(),
        revision: String(editBomForm.revision || 'Rev 1.0').trim(),
        effectiveFrom: effFrom,
        effectiveTo: effTo,
        baseQuantity,
        uom,
        components
      });
      setIsEditBomModalOpen(false);
      setEditingBom(null);
      setFeedback({ type: 'success', message: `BOM ${editBomForm.bomNumber} updated successfully.` });
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Error updating BOM.' });
    }
  };

  const handleDeleteBom = (bom) => {
    const code = bom.bomNumber || bom.bom_no || bom.id;
    setDeleteConfirmData({
      type: 'bom',
      id: bom.id,
      code,
      name: bom.description || bom.productModel
    });
  };

  const handleConfirmDelete = () => {
    if (!deleteConfirmData) return;
    try {
      if (deleteConfirmData.type === 'item') {
        deleteItem(deleteConfirmData.id, 'Archived by Engineering Manager');
        setFeedback({ type: 'info', message: `Item ${deleteConfirmData.code} archived to Deleted Tracking.` });
      } else {
        deleteBOM(deleteConfirmData.id, 'Archived by Engineering Manager');
        setFeedback({ type: 'info', message: `BOM ${deleteConfirmData.code} archived to Deleted Tracking.` });
      }
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Error during deletion.' });
    }
    setDeleteConfirmData(null);
  };

  const handleRestoreItem = (item) => {
    try {
      restoreItem(item.id || item.code);
      setFeedback({ type: 'success', message: `Item ${item.code || item.item_code} restored to Drafts.` });
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Error restoring item.' });
    }
  };

  const handleRestoreBom = (bom) => {
    try {
      restoreBOM(bom.id || bom.bomNumber);
      setFeedback({ type: 'success', message: `BOM ${bom.bomNumber || bom.bom_no || bom.id} restored to Drafts.` });
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Error restoring BOM.' });
    }
  };

  // Approval Handlers
  const handleApproveItem = (item) => {
    approveItem(item.id, currentEmployee, 'All technical specifications verified');
    setFeedback({ type: 'success', message: `Item ${item.code || item.item_code} approved and active across ERP.` });
  };

  const handleOpenRejectItem = (item) => {
    setRejectModalData({ type: 'item', id: item.id, code: item.code || item.item_code });
    setRejectionReasonInput('');
  };

  const handleApproveBOM = (bom) => {
    approveBOM(bom.id, currentEmployee);
    setFeedback({ type: 'success', message: `BOM ${bom.bomNumber || bom.bom_no || bom.id} approved and ready for production.` });
  };

  const handleOpenRejectBom = (bom) => {
    setRejectModalData({ type: 'bom', id: bom.id, code: bom.bomNumber || bom.bom_no || bom.id });
    setRejectionReasonInput('');
  };

  const handleConfirmReject = () => {
    if (!rejectModalData) return;
    const reason = rejectionReasonInput.trim() || 'Specifications require revision';

    if (rejectModalData.type === 'item') {
      rejectItem(rejectModalData.id, currentEmployee, reason);
      setFeedback({ type: 'info', message: `Item ${rejectModalData.code} returned to Creator with comments.` });
    } else {
      rejectBOM(rejectModalData.id, currentEmployee, reason);
      setFeedback({ type: 'info', message: `BOM ${rejectModalData.code} returned to Creator.` });
    }
    setRejectModalData(null);
  };

  // Counts for Badges dynamically scoped by active Search Query
  const itemCounts = useMemo(() => {
    const filterBySearch = (list) => {
      if (!searchQuery.trim()) return list;
      const q = searchQuery.toLowerCase();
      return list.filter(item => {
        const code = (item.code || item.item_code || '').toLowerCase();
        const name = (item.name || item.item_name || '').toLowerCase();
        const model = (item.productModel || item.product_model || '').toLowerCase();
        const family = (item.productFamily || item.product_family || '').toLowerCase();
        const category = (item.category || item.item_category || '').toLowerCase();
        return code.includes(q) || name.includes(q) || model.includes(q) || family.includes(q) || category.includes(q);
      });
    };
    const sItems = filterBySearch(items);
    const sDeleted = filterBySearch(deletedItems);
    return {
      all: sItems.length,
      draft: sItems.filter(i => i.status === 'DRAFT').length,
      pending: sItems.filter(i => i.status === 'PENDING_APPROVAL').length,
      approved: sItems.filter(i => i.status === 'APPROVED').length,
      rejected: sItems.filter(i => i.status === 'REJECTED').length,
      deleted: sDeleted.length
    };
  }, [items, deletedItems, searchQuery]);

  const bomCounts = useMemo(() => {
    const filterBySearch = (list) => {
      if (!searchQuery.trim()) return list;
      const q = searchQuery.toLowerCase();
      return list.filter(bom => {
        const num = (bom.bomNumber || bom.bom_no || bom.id || '').toLowerCase();
        const model = (bom.productModel || '').toLowerCase();
        const desc = (bom.description || '').toLowerCase();
        return num.includes(q) || model.includes(q) || desc.includes(q);
      });
    };
    const sBoms = filterBySearch(boms);
    const sDeleted = filterBySearch(deletedBoms);
    return {
      all: sBoms.length,
      draft: sBoms.filter(b => b.status === 'DRAFT').length,
      pending: sBoms.filter(b => b.status === 'PENDING_APPROVAL').length,
      approved: sBoms.filter(b => b.status === 'APPROVED').length,
      rejected: sBoms.filter(b => b.status === 'REJECTED').length,
      deleted: sDeleted.length
    };
  }, [boms, deletedBoms, searchQuery]);

  // Filtered Items calculation with Deleted Tracking support
  const filteredItems = useMemo(() => {
    const list = statusFilter === 'DELETED' ? deletedItems : items;
    return list.filter((item) => {
      if (statusFilter !== 'ALL' && statusFilter !== 'DELETED' && item.status !== statusFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const code = (item.code || item.item_code || '').toLowerCase();
        const name = (item.name || item.item_name || '').toLowerCase();
        const model = (item.productModel || item.product_model || '').toLowerCase();
        const family = (item.productFamily || item.product_family || '').toLowerCase();
        const category = (item.category || item.item_category || '').toLowerCase();
        return code.includes(q) || name.includes(q) || model.includes(q) || family.includes(q) || category.includes(q);
      }
      return true;
    });
  }, [items, deletedItems, statusFilter, searchQuery]);

  // Filtered BOMs calculation with Deleted Tracking & Model Filter support
  const filteredBoms = useMemo(() => {
    const list = statusFilter === 'DELETED' ? deletedBoms : boms;
    return list.filter((bom) => {
      if (statusFilter !== 'ALL' && statusFilter !== 'DELETED' && bom.status !== statusFilter) {
        return false;
      }
      if (bomModelFilter !== 'ALL') {
        const bModel = String(bom.productModel || bom.model_number || '').trim().toUpperCase();
        if (bModel !== String(bomModelFilter).trim().toUpperCase()) return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const num = (bom.bomNumber || bom.bom_no || bom.id || '').toLowerCase();
        const model = (bom.productModel || '').toLowerCase();
        const desc = (bom.description || '').toLowerCase();
        return num.includes(q) || model.includes(q) || desc.includes(q);
      }
      return true;
    });
  }, [boms, deletedBoms, statusFilter, bomModelFilter, searchQuery]);

  // Top 5 Rejected Engineering Items & BOMs (Returned to Staff) for Manager Audit & Exception Tracking
  const topRejectedEngineeringItems = useMemo(() => {
    const rejectedItms = (items || [])
      .filter(item => (item.status || '').toUpperCase() === 'REJECTED')
      .map(item => ({
        type: 'ITEM',
        id: item.id || item.code,
        code: item.code || item.item_code || 'ITEM-REF',
        title: item.name || item.item_name || 'Item Master',
        subtitle: item.productFamily || item.category || 'Engineering Spec',
        requestedBy: item.created_by || item.creatorName || 'Engineering Staff',
        remarks: item.rejectionRemarks || item.remarks || 'Returned by manager for dimension / tolerance revision',
        date: item.rejectionDate || item.updatedAt || item.createdAt || 'Recent',
        targetNav: () => handleCreatorNav('item-master', 'rejected')
      }));

    const rejectedBms = (boms || [])
      .filter(bom => (bom.status || '').toUpperCase() === 'REJECTED')
      .map(bom => ({
        type: 'BOM',
        id: bom.id || bom.bomNumber,
        code: bom.bomNumber || bom.id || 'BOM-REF',
        title: bom.productModel || bom.name || 'Bill of Materials',
        subtitle: `${(bom.components || []).length} Components Listed`,
        requestedBy: bom.created_by || bom.creatorName || 'Engineering Staff',
        remarks: bom.rejectionRemarks || bom.remarks || 'Returned by manager for assembly sequence & component review',
        date: bom.rejectionDate || bom.updatedAt || bom.createdAt || 'Recent',
        targetNav: () => handleCreatorNav('bom', 'rejected')
      }));

    return [...rejectedItms, ...rejectedBms].slice(0, 5);
  }, [items, boms]);

  return (
    <div className="min-h-screen bg-[#F4F4F4] flex flex-col font-sans p-3 sm:p-5 pb-24">
      
      {/* User Feedback Toast */}
      {feedback && (
        <div className={`p-3.5 rounded-2xl text-xs font-medium flex items-center justify-between border mb-4 shrink-0 ${
          feedback.type === 'error' ? 'bg-red-50 text-red-800 border-red-200' :
          feedback.type === 'info' ? 'bg-blue-50 text-blue-800 border-blue-200' :
          'bg-emerald-50 text-emerald-800 border-emerald-200'
        }`}>
          <div className="flex items-center gap-2">
            {feedback.type === 'error' ? <AlertCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
            <span>{feedback.message}</span>
          </div>
          <button onClick={() => setFeedback(null)} className="text-gray-400 hover:text-gray-600">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Main Container: Full-Height Sidebar + Flex-1 Content Area */}
      <div className="flex-1 min-h-0 flex gap-5 items-stretch relative">
        
        {/* =================================================================== */}
        {/* LEFT SIDEBAR (Top to Bottom, Matching Purchase Portal Pattern)      */}
        {/* =================================================================== */}
        <aside className={`${
          isSidebarOpen ? 'w-64 sm:w-72 min-w-[256px]' : 'w-16 min-w-[64px]'
        } bg-white rounded-3xl border border-gray-200/80 shadow-xs flex flex-col transition-all duration-300 relative z-20 shrink-0 h-full overflow-hidden select-none`}>
          
          {/* Sidebar Header with Workspace Brand + Collapse Arrow */}
          <div className="p-3.5 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-purple-50/50 via-white to-white shrink-0">
            {isSidebarOpen ? (
              <div className="flex items-center justify-between w-full min-w-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-purple-700 via-indigo-600 to-purple-500 text-white flex items-center justify-center shrink-0 shadow-sm shadow-purple-500/20">
                    <Boxes className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-black text-gray-900 tracking-tight leading-none truncate">
                        SIEME Engineering
                      </span>
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" title="Active Module"></span>
                    </div>
                    <span className="text-[10px] text-purple-700 font-semibold leading-none mt-1 block truncate">
                      {isManager ? 'Engineering Manager' : 'Engineering Staff'}
                    </span>
                  </div>
                </div>
                
                <button
                  type="button"
                  onClick={() => setIsSidebarOpen(false)}
                  title="Collapse sidebar"
                  className="p-1.5 rounded-xl text-gray-400 hover:text-purple-700 hover:bg-purple-100/70 transition-all cursor-pointer shrink-0 ml-1"
                >
                  <ChevronRight className="w-4 h-4 rotate-180" />
                </button>
              </div>
            ) : (
              <div className="w-full flex flex-col items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-purple-700 via-indigo-600 to-purple-500 text-white flex items-center justify-center shadow-sm">
                  <Boxes className="w-4 h-4" />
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
            
            {/* Section 1: WORKSPACE */}
            <div className="space-y-1">
              {isSidebarOpen && (
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 px-3 block mb-1">
                  Workspace
                </span>
              )}
              <button
                type="button"
                onClick={() => handleCreatorNav('overview')}
                title="Overview"
                className={`w-full flex items-center ${isSidebarOpen ? 'gap-3 px-3.5' : 'justify-center px-2'} py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer text-left ${
                  creatorNavSection === 'overview'
                    ? 'bg-purple-100/70 text-purple-900 shadow-2xs font-extrabold'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <LayoutGrid className="w-4 h-4 text-purple-700 shrink-0" />
                {isSidebarOpen && <span>Overview</span>}
              </button>
            </div>

            {/* Section 2: APPROVAL QUEUE (Manager / Admin Exclusive) */}
            {isManager && (
              <div className="space-y-1">
                {isSidebarOpen ? (
                  <button
                    type="button"
                    onClick={() => toggleSidebarMenu('approvals')}
                    className="w-full flex items-center justify-between px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-600 hover:text-amber-800 transition-colors cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
                      <span>Approval Queue</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
                        {itemCounts.pending + bomCounts.pending}
                      </span>
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openSidebarMenus.approvals ? 'rotate-180 text-amber-600' : 'text-gray-400'}`} />
                    </div>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleCreatorNav('approvals', 'pending-items')}
                    title="Approval Queue"
                    className={`w-full flex justify-center p-2.5 rounded-2xl text-xs transition-all cursor-pointer relative ${
                      creatorNavSection === 'approvals' ? 'bg-amber-100 text-amber-900' : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <ShieldCheck className="w-4 h-4 text-amber-600" />
                    {(itemCounts.pending + bomCounts.pending) > 0 && (
                      <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
                    )}
                  </button>
                )}

                {isSidebarOpen && openSidebarMenus.approvals && (
                  <div className="space-y-0.5 pl-2 border-l-2 border-amber-200/60 ml-3">
                    <button
                      type="button"
                      onClick={() => handleCreatorNav('approvals', 'pending-items')}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        creatorNavSection === 'approvals' && creatorSubSection === 'pending-items'
                          ? 'bg-amber-100/80 text-amber-900 font-bold'
                          : 'text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-amber-600" />
                        <span>Pending Items</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-amber-200/70 text-amber-900">
                        {itemCounts.pending}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCreatorNav('approvals', 'pending-boms')}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        creatorNavSection === 'approvals' && creatorSubSection === 'pending-boms'
                          ? 'bg-amber-100/80 text-amber-900 font-bold'
                          : 'text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-amber-600" />
                        <span>Pending BOMs</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-amber-200/70 text-amber-900">
                        {bomCounts.pending}
                      </span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Section 3: ITEM MASTER (Accordion - NO NUMBER on parent header) */}
            <div className="space-y-1">
              {isSidebarOpen ? (
                <button
                  type="button"
                  onClick={() => toggleSidebarMenu('itemMaster')}
                  className="w-full flex items-center justify-between px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-500 hover:text-purple-700 transition-colors cursor-pointer text-left"
                >
                  <div className="flex items-center gap-1.5">
                    <Boxes className="w-3.5 h-3.5 text-purple-700" />
                    <span>Item Master</span>
                  </div>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openSidebarMenus.itemMaster ? 'rotate-180 text-purple-700' : 'text-gray-400'}`} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleCreatorNav('item-master', 'all')}
                  title="Item Master"
                  className={`w-full flex justify-center p-2 rounded-xl text-xs transition-all cursor-pointer ${
                    creatorNavSection === 'item-master' ? 'bg-purple-100/70 text-purple-900 font-bold' : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <Boxes className="w-4 h-4 text-purple-700" />
                </button>
              )}

              {isSidebarOpen && openSidebarMenus.itemMaster && (
                <div className="space-y-0.5 pl-2 border-l-2 border-purple-200/60 ml-3">
                  <button
                    type="button"
                    onClick={() => handleCreatorNav('item-master', 'create')}
                    className="w-full flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold text-purple-700 hover:bg-purple-50 transition-all cursor-pointer text-left"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Create Item</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCreatorNav('item-master', 'all')}
                    className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                      creatorNavSection === 'item-master' && creatorSubSection === 'all'
                        ? 'bg-purple-100/80 text-purple-900 font-bold shadow-2xs'
                        : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <Boxes className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                      <span className="truncate">All Items</span>
                    </div>
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-gray-100 text-gray-600 shrink-0">
                      {itemCounts.all}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCreatorNav('item-master', 'draft')}
                    className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                      creatorNavSection === 'item-master' && creatorSubSection === 'draft'
                        ? 'bg-blue-100 text-blue-950 font-bold shadow-2xs border border-blue-300/50'
                        : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <Edit3 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span className="truncate">Drafts</span>
                    </div>
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-blue-100 text-blue-800 shrink-0">
                      {itemCounts.draft}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCreatorNav('item-master', 'pending')}
                    className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                      creatorNavSection === 'item-master' && creatorSubSection === 'pending'
                        ? 'bg-amber-100 text-amber-950 font-bold shadow-2xs border border-amber-300/50'
                        : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span className="truncate">Pending Approval</span>
                    </div>
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-800 shrink-0">
                      {itemCounts.pending}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCreatorNav('item-master', 'approved')}
                    className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                      creatorNavSection === 'item-master' && creatorSubSection === 'approved'
                        ? 'bg-emerald-100 text-emerald-950 font-bold shadow-2xs border border-emerald-300/50'
                        : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span className="truncate">Approved Items</span>
                    </div>
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800 shrink-0">
                      {itemCounts.approved}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCreatorNav('item-master', 'rejected')}
                    className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                      creatorNavSection === 'item-master' && creatorSubSection === 'rejected'
                        ? 'bg-rose-100 text-rose-950 font-bold shadow-2xs border border-rose-300/50'
                        : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <XCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                      <span className="truncate font-semibold text-rose-800">Rejected Items</span>
                    </div>
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-rose-100 text-rose-800 shrink-0">
                      {itemCounts.rejected}
                    </span>
                  </button>
                </div>
              )}
            </div>

            {/* Section 4: BILL OF MATERIALS (Accordion - NO NUMBER on parent header) */}
            <div className="space-y-1">
              {isSidebarOpen ? (
                <button
                  type="button"
                  onClick={() => toggleSidebarMenu('bom')}
                  className="w-full flex items-center justify-between px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-500 hover:text-purple-700 transition-colors cursor-pointer text-left"
                >
                  <div className="flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-purple-700" />
                    <span>Bill of Materials</span>
                  </div>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openSidebarMenus.bom ? 'rotate-180 text-purple-700' : 'text-gray-400'}`} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleCreatorNav('bom', 'all')}
                  title="Bill of Materials"
                  className={`w-full flex justify-center p-2 rounded-xl text-xs transition-all cursor-pointer ${
                    creatorNavSection === 'bom' ? 'bg-purple-100/70 text-purple-900 font-bold' : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <Layers className="w-4 h-4 text-purple-700" />
                </button>
              )}

              {isSidebarOpen && openSidebarMenus.bom && (
                <div className="space-y-0.5 pl-2 border-l-2 border-purple-200/60 ml-3">
                  <button
                    type="button"
                    onClick={() => handleCreatorNav('bom', 'create')}
                    className="w-full flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold text-purple-700 hover:bg-purple-50 transition-all cursor-pointer text-left"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Create BOM</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCreatorNav('bom', 'all')}
                    className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                      creatorNavSection === 'bom' && creatorSubSection === 'all'
                        ? 'bg-purple-100/80 text-purple-900 font-bold shadow-2xs'
                        : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <Layers className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                      <span className="truncate">All BOMs</span>
                    </div>
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-gray-100 text-gray-600 shrink-0">
                      {bomCounts.all}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCreatorNav('bom', 'draft')}
                    className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                      creatorNavSection === 'bom' && creatorSubSection === 'draft'
                        ? 'bg-blue-100 text-blue-950 font-bold shadow-2xs border border-blue-300/50'
                        : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <Edit3 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span className="truncate">Drafts</span>
                    </div>
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-blue-100 text-blue-800 shrink-0">
                      {bomCounts.draft}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCreatorNav('bom', 'pending')}
                    className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                      creatorNavSection === 'bom' && creatorSubSection === 'pending'
                        ? 'bg-amber-100 text-amber-950 font-bold shadow-2xs border border-amber-300/50'
                        : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span className="truncate">Pending Approval</span>
                    </div>
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-800 shrink-0">
                      {bomCounts.pending}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCreatorNav('bom', 'approved')}
                    className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                      creatorNavSection === 'bom' && creatorSubSection === 'approved'
                        ? 'bg-emerald-100 text-emerald-950 font-bold shadow-2xs border border-emerald-300/50'
                        : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span className="truncate">Approved BOMs</span>
                    </div>
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800 shrink-0">
                      {bomCounts.approved}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCreatorNav('bom', 'rejected')}
                    className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                      creatorNavSection === 'bom' && creatorSubSection === 'rejected'
                        ? 'bg-rose-100 text-rose-950 font-bold shadow-2xs border border-rose-300/50'
                        : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <XCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                      <span className="truncate font-semibold text-rose-800">Rejected BOMs</span>
                    </div>
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-rose-100 text-rose-800 shrink-0">
                      {bomCounts.rejected}
                    </span>
                  </button>
                </div>
              )}
            </div>

            {/* Section 5: REPORTS (Accordion) */}
            <div className="space-y-1">
              {isSidebarOpen ? (
                <button
                  type="button"
                  onClick={() => toggleSidebarMenu('reports')}
                  className="w-full flex items-center justify-between px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-500 hover:text-purple-700 transition-colors cursor-pointer text-left"
                >
                  <div className="flex items-center gap-1.5">
                    <FileSpreadsheet className="w-3.5 h-3.5 text-purple-700" />
                    <span>Engineering Reports</span>
                  </div>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openSidebarMenus.reports ? 'rotate-180 text-purple-700' : 'text-gray-400'}`} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleCreatorNav('reports', 'item_master_report')}
                  title="Engineering Reports"
                  className={`w-full flex justify-center p-2 rounded-xl text-xs transition-all cursor-pointer ${
                    creatorNavSection === 'reports' ? 'bg-purple-100/70 text-purple-900 font-bold' : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <FileSpreadsheet className="w-4 h-4 text-purple-700" />
                </button>
              )}

              {isSidebarOpen && openSidebarMenus.reports && (
                <div className="space-y-0.5 pl-2 border-l-2 border-purple-200/60 ml-3">
                  <button
                    type="button"
                    onClick={() => handleCreatorNav('reports', 'item_master_report')}
                    className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                      creatorNavSection === 'reports' && activeReportId === 'item_master_report'
                        ? 'bg-purple-100/80 text-purple-900 font-bold shadow-2xs'
                        : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <FileText className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span className="truncate">Item Master Register</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCreatorNav('reports', 'bom_summary_report')}
                    className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                      creatorNavSection === 'reports' && activeReportId === 'bom_summary_report'
                        ? 'bg-purple-100/80 text-purple-900 font-bold shadow-2xs'
                        : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <Layers className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                      <span className="truncate">BOM Specifications</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCreatorNav('reports', 'approval_status_report')}
                    className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                      creatorNavSection === 'reports' && activeReportId === 'approval_status_report'
                        ? 'bg-purple-100/80 text-purple-900 font-bold shadow-2xs'
                        : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span className="truncate">Approval Audit Trail</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCreatorNav('reports', 'revision_history_report')}
                    className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                      creatorNavSection === 'reports' && activeReportId === 'revision_history_report'
                        ? 'bg-purple-100/80 text-purple-900 font-bold shadow-2xs'
                        : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <History className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span className="truncate">ECN & Revision History</span>
                    </div>
                  </button>
                </div>
              )}
            </div>

            {/* Section 6: DELETED ITEMS & AUDIT TRACKING (Manager Exclusive - Matching Purchase Manager) */}
            {isManager && (
              <div className="space-y-1">
                {isSidebarOpen ? (
                  <button
                    type="button"
                    onClick={() => toggleSidebarMenu('deleted')}
                    className="w-full flex items-center justify-between px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-rose-600 hover:text-rose-800 transition-colors cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-1.5">
                      <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                      <span>Deleted Items</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full bg-rose-100 text-rose-800">
                        {deletedItems.length + deletedBoms.length}
                      </span>
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openSidebarMenus.deleted ? 'rotate-180 text-rose-600' : 'text-gray-400'}`} />
                    </div>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleCreatorNav('deleted', 'items')}
                    title="Deleted Items"
                    className={`w-full flex justify-center p-2.5 rounded-2xl text-xs transition-all cursor-pointer ${
                      creatorNavSection === 'deleted' ? 'bg-rose-100 text-rose-900' : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <Trash2 className="w-4 h-4 text-rose-600" />
                  </button>
                )}

                {isSidebarOpen && openSidebarMenus.deleted && (
                  <div className="space-y-0.5 pl-2 border-l-2 border-rose-200 ml-3">
                    <button
                      type="button"
                      onClick={() => handleCreatorNav('deleted', 'items')}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        creatorNavSection === 'deleted' && creatorSubSection === 'items'
                          ? 'bg-rose-100/80 text-rose-900 font-bold'
                          : 'text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Boxes className="w-3.5 h-3.5 text-rose-500" />
                        <span>Deleted Items</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-rose-100 text-rose-800">
                        {deletedItems.length}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCreatorNav('deleted', 'boms')}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                        creatorNavSection === 'deleted' && creatorSubSection === 'boms'
                          ? 'bg-rose-100/80 text-rose-900 font-bold'
                          : 'text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Layers className="w-3.5 h-3.5 text-rose-500" />
                        <span>Deleted BOMs</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-rose-100 text-rose-800">
                        {deletedBoms.length}
                      </span>
                    </button>
                  </div>
                )}
              </div>
            )}

          </div>
        </aside>

        {/* =================================================================== */}
        {/* RIGHT MAIN CONTENT AREA                                            */}
        {/* =================================================================== */}
        <div className="flex-1 min-w-0 space-y-5">
          
          {creatorNavSection === 'overview' ? (
            /* =============================================================== */
            /* 1. OVERVIEW WORKSPACE                                          */
            /* =============================================================== */
            <div className="space-y-5 animate-in fade-in duration-200">
              
              {/* Engineering Manager: Pending Approval Banner */}
              {isManager && (itemCounts.pending > 0 || bomCounts.pending > 0) && (
                <div className="p-4 rounded-3xl bg-amber-50/90 border border-amber-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 border border-amber-200">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-black text-amber-900">
                        Action Required: {itemCounts.pending + bomCounts.pending} Specification(s) Awaiting Manager Authorization
                      </p>
                      <p className="text-[11px] text-amber-700 font-medium mt-0.5">
                        Engineering Staff submitted item masters & bills of materials. Review in Approval Queue to authorize or return.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {itemCounts.pending > 0 && (
                      <button
                        type="button"
                        onClick={() => handleCreatorNav('approvals', 'pending-items')}
                        className="px-3.5 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold shadow-2xs transition-all cursor-pointer whitespace-nowrap"
                      >
                        Review Items ({itemCounts.pending})
                      </button>
                    )}
                    {bomCounts.pending > 0 && (
                      <button
                        type="button"
                        onClick={() => handleCreatorNav('approvals', 'pending-boms')}
                        className="px-3.5 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold shadow-2xs transition-all cursor-pointer whitespace-nowrap"
                      >
                        Review BOMs ({bomCounts.pending})
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Attention Alert: ONLY for Engineering Staff (not shown to Manager) */}
              {!isManager && (itemCounts.rejected > 0 || bomCounts.rejected > 0) && (
                <div className="p-4 rounded-3xl bg-rose-50/90 border border-rose-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0 border border-rose-200">
                      <AlertTriangle className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-black text-rose-900">
                        Action Required: {itemCounts.rejected > 0 ? `${itemCounts.rejected} Rejected Item(s)` : ''}
                        {itemCounts.rejected > 0 && bomCounts.rejected > 0 ? ' & ' : ''}
                        {bomCounts.rejected > 0 ? `${bomCounts.rejected} Rejected BOM(s)` : ''}
                      </p>
                      <p className="text-[11px] text-rose-700 font-medium mt-0.5">
                        Engineering Manager returned items with audit remarks. Open the rejected sections to review remarks, rectify, and resubmit for approval.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {itemCounts.rejected > 0 && (
                      <button
                        type="button"
                        onClick={() => handleCreatorNav('item-master', 'rejected')}
                        className="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-2xs transition-all cursor-pointer whitespace-nowrap"
                      >
                        Review Items ({itemCounts.rejected})
                      </button>
                    )}
                    {bomCounts.rejected > 0 && (
                      <button
                        type="button"
                        onClick={() => handleCreatorNav('bom', 'rejected')}
                        className="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-2xs transition-all cursor-pointer whitespace-nowrap"
                      >
                        Review BOMs ({bomCounts.rejected})
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Greeting Header */}
              <div className="bg-white rounded-3xl border border-gray-200/80 p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-white text-purple-700 border border-purple-200/80 shadow-xs flex items-center justify-center shrink-0">
                    <Boxes className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h1 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
                        {getGreeting(currentTime)}, {currentEmployee?.name || (isManager ? 'Vikram Malhotra' : 'Rajesh Sharma')}!
                      </h1>
                      <span className="px-3 py-1 rounded-full bg-purple-100 text-purple-800 text-xs font-bold border border-purple-200">
                        {isManager ? 'Engineering Manager' : 'Engineering Staff'}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500">
                      Engineering specifications, Bills of Material (BOM), and Maker-Checker approval governance.
                    </p>
                    <div className="flex items-center gap-2 mt-1 text-[11px] font-mono text-gray-500">
                      <Clock className="w-3.5 h-3.5 text-purple-600" />
                      <span>Current Time: {formattedTime}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 flex-wrap">
                  <button
                    type="button"
                    onClick={handleOpenCreateItem}
                    className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold shadow-md shadow-purple-500/20 active:scale-95 transition-all cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Create Item</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleOpenCreateBom}
                    className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-white hover:bg-gray-50 text-gray-800 text-xs font-bold border border-gray-200 shadow-2xs active:scale-95 transition-all cursor-pointer"
                  >
                    <Plus className="w-4 h-4 text-purple-600" />
                    <span>Create BOM</span>
                  </button>
                </div>
              </div>

              {/* 4 KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div 
                  onClick={() => handleCreatorNav('item-master', 'all')}
                  className="bg-white rounded-3xl border border-gray-200/80 p-5 shadow-xs hover:border-purple-300 hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
                >
                  <div className="flex items-start justify-between">
                    <span className="text-xs font-bold text-gray-900">Total Items</span>
                    <div className="w-9 h-9 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                      <Boxes className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="mt-3">
                    <div className="text-3xl font-black text-gray-900">{itemCounts.all}</div>
                    <div className="text-xs text-gray-500 font-medium mt-0.5">Active item definitions</div>
                  </div>
                  <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs font-bold text-purple-700">
                    <span>View items</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>

                <div 
                  onClick={() => handleCreatorNav('item-master', 'draft')}
                  className="bg-white rounded-3xl border border-gray-200/80 p-5 shadow-xs hover:border-blue-300 hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
                >
                  <div className="flex items-start justify-between">
                    <span className="text-xs font-bold text-gray-900">Draft Workflows</span>
                    <div className="w-9 h-9 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                      <Edit3 className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="mt-3">
                    <div className="text-3xl font-black text-gray-900">{itemCounts.draft + bomCounts.draft}</div>
                    <div className="text-xs text-gray-500 font-medium mt-0.5">{itemCounts.draft} Items · {bomCounts.draft} BOMs</div>
                  </div>
                  <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs font-bold text-blue-700">
                    <span>Open drafts</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>

                <div 
                  onClick={() => handleCreatorNav('item-master', 'pending')}
                  className="bg-white rounded-3xl border border-amber-200/80 p-5 shadow-xs hover:border-amber-300 hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
                >
                  <div className="flex items-start justify-between">
                    <span className="text-xs font-bold text-gray-900">Awaiting Manager Approval</span>
                    <div className="w-9 h-9 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                      <Clock className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="mt-3">
                    <div className="text-3xl font-black text-amber-700">{itemCounts.pending + bomCounts.pending}</div>
                    <div className="text-xs text-gray-500 font-medium mt-0.5">{itemCounts.pending} Items · {bomCounts.pending} BOMs</div>
                  </div>
                  <div className="mt-4 pt-3 border-t border-amber-100 flex items-center justify-between text-xs font-bold text-amber-700">
                    <span>Review queue</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>

                <div 
                  onClick={() => handleCreatorNav('item-master', 'approved')}
                  className="bg-white rounded-3xl border border-emerald-200/80 p-5 shadow-xs hover:border-emerald-300 hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
                >
                  <div className="flex items-start justify-between">
                    <span className="text-xs font-bold text-gray-900">Approved & Released</span>
                    <div className="w-9 h-9 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="mt-3">
                    <div className="text-3xl font-black text-emerald-700">{itemCounts.approved + bomCounts.approved}</div>
                    <div className="text-xs text-gray-500 font-medium mt-0.5">{itemCounts.approved} Items · {bomCounts.approved} BOMs</div>
                  </div>
                  <div className="mt-4 pt-3 border-t border-emerald-100 flex items-center justify-between text-xs font-bold text-emerald-700">
                    <span>Production ready</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </div>

              {/* Manager Governance: Rejected & Deleted Audit Telemetry */}
              {isManager && (
                <div className="mt-2 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-black uppercase tracking-wider text-gray-600 flex items-center gap-1.5">
                      <ShieldAlert className="w-4 h-4 text-purple-700" />
                      <span>Manager Audit & Exception Tracking</span>
                    </h3>
                    <span className="text-[11px] font-mono font-bold text-gray-500">
                      {itemCounts.rejected + bomCounts.rejected + deletedItems.length + deletedBoms.length} Exception Records
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Rejected Items & BOMs Card */}
                    <div
                      onClick={() => handleCreatorNav('item-master', 'rejected')}
                      className="bg-white rounded-3xl border border-rose-200/90 p-5 shadow-xs hover:border-rose-400 hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <span className="text-[11px] font-extrabold uppercase tracking-wider text-rose-700">
                            Returned to Staff
                          </span>
                          <h4 className="text-sm font-bold text-gray-900 mt-0.5">Rejected Items & BOMs</h4>
                        </div>
                        <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0 border border-rose-100 group-hover:scale-105 transition-transform">
                          <XCircle className="w-5 h-5" />
                        </div>
                      </div>

                      <div className="mt-3">
                        <div className="text-3xl font-black text-rose-700 tracking-tight">
                          {itemCounts.rejected + bomCounts.rejected}
                        </div>
                        <div className="text-xs text-gray-500 font-medium mt-0.5">
                          Returned with manager rectification remarks
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-rose-100/80 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 font-bold text-[10px]">
                            {itemCounts.rejected} Items
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 font-bold text-[10px]">
                            {bomCounts.rejected} BOMs
                          </span>
                        </div>
                        <span className="text-rose-700 font-bold flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                          <span>Review</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>

                    {/* Deleted Records Audit Log Card */}
                    <div
                      onClick={() => handleCreatorNav('deleted', 'items')}
                      className="bg-white rounded-3xl border border-gray-200/90 p-5 shadow-xs hover:border-gray-400 hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <span className="text-[11px] font-extrabold uppercase tracking-wider text-gray-500">
                            Immutable Audit Log
                          </span>
                          <h4 className="text-sm font-bold text-gray-900 mt-0.5">Deleted Items & BOMs</h4>
                        </div>
                        <div className="w-10 h-10 rounded-2xl bg-gray-100 text-gray-700 flex items-center justify-center shrink-0 border border-gray-200 group-hover:scale-105 transition-transform">
                          <Trash2 className="w-5 h-5" />
                        </div>
                      </div>

                      <div className="mt-3">
                        <div className="text-3xl font-black text-gray-900 tracking-tight">
                          {deletedItems.length + deletedBoms.length}
                        </div>
                        <div className="text-xs text-gray-500 font-medium mt-0.5">
                          Preserved with actor justification & timestamps
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-800 font-bold text-[10px]">
                            {deletedItems.length} Deleted Items
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-800 font-bold text-[10px]">
                            {deletedBoms.length} Deleted BOMs
                          </span>
                        </div>
                        <span className="text-gray-700 font-bold flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                          <span>Audit Trail</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Top 5 Rejected Items Table / List for Engineering Manager */}
                  <div className="bg-white rounded-3xl border border-rose-200/80 p-5 shadow-2xs space-y-3">
                    <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center font-bold text-xs shrink-0 border border-rose-200">
                          5
                        </div>
                        <div>
                          <h4 className="text-xs font-black uppercase tracking-wider text-gray-900">
                            Top Rejected Specifications Returned to Staff
                          </h4>
                          <p className="text-[11px] text-gray-500 font-medium">
                            Latest items and BOMs returned with manager revision remarks for engineering staff rectification
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleCreatorNav('item-master', 'rejected')}
                          className="px-2.5 py-1 text-[11px] font-bold text-rose-700 hover:text-rose-900 bg-rose-50 hover:bg-rose-100 rounded-lg transition-colors cursor-pointer"
                        >
                          All Rejected Items ({itemCounts.rejected})
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCreatorNav('bom', 'rejected')}
                          className="px-2.5 py-1 text-[11px] font-bold text-rose-700 hover:text-rose-900 bg-rose-50 hover:bg-rose-100 rounded-lg transition-colors cursor-pointer"
                        >
                          All Rejected BOMs ({bomCounts.rejected})
                        </button>
                      </div>
                    </div>

                    {topRejectedEngineeringItems.length === 0 ? (
                      <div className="py-6 text-center text-xs text-gray-400 font-medium">
                        No active rejected specifications. All items and BOMs are approved or awaiting sign-off.
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="border-b border-gray-100 text-[10px] font-black uppercase tracking-wider text-gray-400">
                              <th className="py-2 px-3">Type</th>
                              <th className="py-2 px-3">Item / BOM Code</th>
                              <th className="py-2 px-3">Description / Model</th>
                              <th className="py-2 px-3">Submitted By</th>
                              <th className="py-2 px-3">Manager Audit Remark</th>
                              <th className="py-2 px-3 text-right">Action</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100 text-xs">
                            {topRejectedEngineeringItems.map((item, idx) => (
                              <tr key={idx} className="hover:bg-rose-50/30 transition-colors">
                                <td className="py-2.5 px-3">
                                  <span className={`px-2 py-0.5 rounded-full font-black text-[10px] ${
                                    item.type === 'ITEM' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'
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
                                    onClick={item.targetNav}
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
                </div>
              )}

              {/* Quick Actions Row */}
              <div className="bg-white rounded-3xl border border-gray-200/80 p-5 sm:p-6 shadow-xs">
                <h3 className="text-sm font-bold text-gray-900 mb-3.5">Quick Actions</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div 
                    onClick={handleOpenCreateItem}
                    className="p-4 rounded-2xl border border-gray-200/80 hover:border-purple-300 hover:shadow-xs transition-all cursor-pointer flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                        <Plus className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-gray-900">Create Item</h4>
                        <p className="text-xs text-gray-500">Add new specification</p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-purple-600 group-hover:translate-x-1 transition-all" />
                  </div>

                  <div 
                    onClick={handleOpenCreateBom}
                    className="p-4 rounded-2xl border border-gray-200/80 hover:border-purple-300 hover:shadow-xs transition-all cursor-pointer flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                        <Layers className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-gray-900">Create BOM</h4>
                        <p className="text-xs text-gray-500">Define assembly tree</p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-purple-600 group-hover:translate-x-1 transition-all" />
                  </div>

                  <div 
                    onClick={() => handleCreatorNav('item-master', 'all')}
                    className="p-4 rounded-2xl border border-gray-200/80 hover:border-purple-300 hover:shadow-xs transition-all cursor-pointer flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                        <Eye className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-gray-900">Edit Items</h4>
                        <p className="text-xs text-gray-500">Edit and browse item master</p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-purple-600 group-hover:translate-x-1 transition-all" />
                  </div>

                  <div 
                    onClick={() => handleCreatorNav('reports', 'item-master-report')}
                    className="p-4 rounded-2xl border border-gray-200/80 hover:border-purple-300 hover:shadow-xs transition-all cursor-pointer flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                        <FileSpreadsheet className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-gray-900">View Reports</h4>
                        <p className="text-xs text-gray-500">Export registers & logs</p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-purple-600 group-hover:translate-x-1 transition-all" />
                  </div>
                </div>
              </div>

            </div>
          ) : creatorNavSection === 'reports' ? (
            /* =============================================================== */
            /* 2. DEDICATED INLINE ENGINEERING REPORTS WORKSPACE               */
            /* =============================================================== */
            <div className="bg-white rounded-3xl border border-gray-200/80 p-5 sm:p-6 shadow-sm space-y-4 animate-in fade-in duration-200">
              {/* Row 1: Back Navigation Bar */}
              <div className="flex items-center justify-between pb-3 border-b border-gray-100 flex-wrap gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => handleCreatorNav('overview')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-purple-100 text-gray-700 hover:text-purple-900 text-xs font-bold transition-all active:scale-95 cursor-pointer shadow-2xs border border-gray-200 group shrink-0"
                    title="Back to Overview Dashboard"
                  >
                    <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5 text-gray-600" />
                    <span>Back to Overview</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCreatorNav('item-master', 'all')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-purple-100 text-purple-700 hover:text-purple-900 text-xs font-bold transition-all active:scale-95 cursor-pointer shadow-2xs border border-purple-200 group shrink-0"
                    title="Go to Item Master"
                  >
                    <Boxes className="w-3.5 h-3.5 text-purple-600" />
                    <span>Go to Items</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCreatorNav('bom', 'all')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-indigo-100 text-indigo-700 hover:text-indigo-900 text-xs font-bold transition-all active:scale-95 cursor-pointer shadow-2xs border border-indigo-200 group shrink-0"
                    title="Go to Bill of Materials"
                  >
                    <Layers className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Go to BOMs</span>
                  </button>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 rounded-xl bg-purple-50 text-purple-700 border border-purple-200/60">
                  Engineering Reports & Registers
                </span>
              </div>

              {/* Row 2: Title, Description, Report Switcher & Horizon */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-gray-100">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-700 flex items-center justify-center border border-purple-100 shrink-0 mt-0.5">
                    <FileSpreadsheet className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-gray-900">
                      {activeReportConfig.title}
                    </h3>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {activeReportConfig.description}
                    </p>
                  </div>
                </div>

                {/* Report Switcher & Date Horizon */}
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Report:</span>
                    <select
                      value={activeReportId}
                      onChange={(e) => {
                        const newId = e.target.value;
                        setActiveReportId(newId);
                        setCreatorSubSection(newId);
                      }}
                      className="text-xs font-bold bg-white border border-gray-200 rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 shadow-2xs cursor-pointer text-gray-800"
                    >
                      {engineeringReportConfigs.map(rep => (
                        <option key={rep.id} value={rep.id}>{rep.title}</option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Horizon:</span>
                    <DateRangePicker
                      value={reportDateRange}
                      onChange={(range) => setReportDateRange(range)}
                    />
                  </div>
                </div>
              </div>

              {/* Sub-bar: Search, Count, Column Visibility, Download Excel */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="relative flex-1 max-w-sm">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    value={reportSearchQuery}
                    onChange={(e) => {
                      setReportSearchQuery(e.target.value);
                      setReportPage(1);
                    }}
                    placeholder="Search in report table..."
                    className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-gray-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 font-medium"
                  />
                </div>

                <div className="flex items-center gap-2.5 flex-wrap">
                  <div className="text-xs text-gray-500 font-medium">
                    Showing <span className="font-bold text-gray-900">{filteredReportRows.length}</span> records
                  </div>

                  <ColumnVisibilityDropdown
                    columns={activeReportConfig.columns}
                    visibleKeys={reportVisibleColumns}
                    onToggleKey={(key) => {
                      setReportVisibleColumns(prev =>
                        prev.includes(key)
                          ? (prev.length > 1 ? prev.filter(k => k !== key) : prev)
                          : [...prev, key]
                      );
                    }}
                    onShowAll={() => {
                      setReportVisibleColumns(activeReportConfig.columns.map(c => c.key));
                    }}
                    onReset={() => {
                      setReportVisibleColumns(activeReportConfig.columns.map(c => c.key));
                    }}
                    label="Columns"
                  />

                  <button
                    type="button"
                    onClick={handleExportReportExcel}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-2xs active:scale-95 cursor-pointer"
                    title="Export Current Report to Excel"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export to Excel</span>
                  </button>
                </div>
              </div>

              {/* Table Area */}
              <div className="overflow-x-auto border border-gray-100 rounded-2xl">
                {filteredReportRows.length === 0 ? (
                  <div className="p-10 text-center text-gray-400 text-xs">
                    No records match the current filters or date horizon.
                  </div>
                ) : (
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-gray-50/80 border-b border-gray-200 text-gray-600 font-bold uppercase text-[10px] tracking-wider">
                        {activeReportConfig.columns
                          .filter(col => reportVisibleColumns.includes(col.key))
                          .map(col => (
                            <th key={col.key} className="px-4 py-3 whitespace-nowrap">
                              {col.label}
                            </th>
                          ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredReportRows.slice((reportPage - 1) * 20, reportPage * 20).map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-purple-50/30 transition-colors">
                          {activeReportConfig.columns
                            .filter(col => reportVisibleColumns.includes(col.key))
                            .map(col => {
                              const val = row[col.key];
                              return (
                                <td key={col.key} className="px-4 py-3 whitespace-nowrap font-medium text-gray-700">
                                  {col.key === 'status' ? (
                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                      String(val).toUpperCase() === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' :
                                      String(val).toUpperCase().includes('PENDING') ? 'bg-amber-100 text-amber-800' :
                                      String(val).toUpperCase() === 'REJECTED' ? 'bg-rose-100 text-rose-800' :
                                      'bg-gray-100 text-gray-700'
                                    }`}>
                                      {val || '-'}
                                    </span>
                                  ) : (
                                    <span>{val !== undefined && val !== null ? String(val) : '-'}</span>
                                  )}
                                </td>
                              );
                            })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>

              {/* Pagination Controls */}
              {filteredReportRows.length > 20 && (
                <div className="flex items-center justify-between pt-2 text-xs text-gray-500">
                  <span>Page {reportPage} of {Math.ceil(filteredReportRows.length / 20)}</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      disabled={reportPage <= 1}
                      onClick={() => setReportPage(p => Math.max(1, p - 1))}
                      className="px-2.5 py-1 rounded-lg border border-gray-200 text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50 cursor-pointer"
                    >
                      Previous
                    </button>
                    <button
                      disabled={reportPage >= Math.ceil(filteredReportRows.length / 20)}
                      onClick={() => setReportPage(p => p + 1)}
                      className="px-2.5 py-1 rounded-lg border border-gray-200 text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50 cursor-pointer"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* =============================================================== */
            /* 3. SUB-SECTION WORKSPACE (Item Master / BOM / Approval Queue)    */
            /* =============================================================== */
            <div className="space-y-4 animate-in fade-in duration-200">
              
              {/* ROW 1: Back Navigation Button */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCreatorNav('overview')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white hover:bg-gray-100 text-gray-700 text-xs font-bold border border-gray-200 shadow-2xs transition-all active:scale-95 cursor-pointer"
                    title="Back to Overview"
                  >
                    <ArrowLeft className="w-3.5 h-3.5 text-gray-600" />
                    <span>Back to Overview</span>
                  </button>

                  {creatorNavSection === 'approvals' && (
                    <span className="text-xs font-extrabold text-amber-800 bg-amber-50 px-2.5 py-1 rounded-xl border border-amber-200 flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
                      Approval Queue
                    </span>
                  )}
                </div>
              </div>

              {/* ROW 2 & TABLE: Render the table container */}
              {/* Main Container Card */}
      <div className="bg-white rounded-3xl border border-gray-200/80 shadow-sm overflow-hidden flex flex-col">
        
        {/* Sub-Section Table Header (Clean Header matching Purchase & Stores modules; left sidebar controls active section) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 py-4 border-b border-gray-100">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center border border-purple-100 shrink-0">
                {activeTab === 'items' ? <Boxes className="w-4 h-4" /> : <Layers className="w-4 h-4" />}
              </div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-gray-900">
                  {activeTab === 'items'
                    ? (statusFilter === 'DELETED'
                        ? 'Deleted Item Masters (Audit Log)'
                        : statusFilter === 'REJECTED'
                        ? 'Rejected Item Masters (Action Required)'
                        : statusFilter === 'PENDING_APPROVAL'
                        ? 'Item Masters Pending Approval'
                        : statusFilter === 'APPROVED'
                        ? 'Approved Item Masters (Production Ready)'
                        : statusFilter === 'DRAFT'
                        ? 'Draft Item Specifications'
                        : 'Item Master Register')
                    : (statusFilter === 'DELETED'
                        ? 'Deleted BOMs (Audit Log)'
                        : statusFilter === 'REJECTED'
                        ? 'Rejected Bills of Materials (Action Required)'
                        : statusFilter === 'PENDING_APPROVAL'
                        ? 'Bills of Materials Pending Approval'
                        : statusFilter === 'APPROVED'
                        ? 'Approved Bills of Materials (Production Ready)'
                        : statusFilter === 'DRAFT'
                        ? 'Draft Bills of Materials'
                        : 'Bill of Materials (BOM) Master')}
                </h3>
                <span className="px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 text-[11px] font-bold">
                  {activeTab === 'items' ? `${filteredItems.length} Records` : `${filteredBoms.length} Records`}
                </span>
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-1 pl-10.5">
              {activeTab === 'items'
                ? 'Standardized part codes, descriptions, drawing revisions & material specifications.'
                : 'Assembly hierarchy structures, child part quantities, revision tracking & operational notes.'}
            </p>
          </div>

          {/* Search Box + BOM Model Filter + Refresh Button + Filter Columns */}
          <div className="flex items-center gap-2.5 flex-wrap">
            {activeTab === 'boms' && (
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-bold text-gray-500">Model:</span>
                <select
                  aria-label="Filter BOMs by Product Model"
                  value={bomModelFilter}
                  onChange={(e) => setBomModelFilter(e.target.value)}
                  className="px-3 py-1.5 bg-white rounded-full text-xs font-bold text-purple-900 border border-purple-200 focus:outline-none focus:border-purple-500 cursor-pointer"
                >
                  <option value="ALL">All Models</option>
                  {bomModelOptions.map((m) => (
                    <option key={m} value={m}>Model {m}</option>
                  ))}
                </select>
              </div>
            )}

            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={activeTab === 'items' ? "Search item code, name, model..." : "Search BOM code, model..."}
                className="w-full pl-9 pr-7 py-1.5 bg-gray-50 hover:bg-gray-100/80 focus:bg-white rounded-full text-xs text-gray-800 placeholder-gray-400 border border-gray-200 focus:outline-none focus:border-purple-500 transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={handleRefreshTable}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-gray-200 text-xs font-bold text-gray-700 hover:bg-gray-50 hover:text-purple-700 shadow-2xs transition-all active:scale-95 cursor-pointer shrink-0"
              title="Refresh Table Data"
            >
              <RotateCw className={`w-3.5 h-3.5 ${isRefreshingTable ? 'animate-spin text-purple-600' : 'text-gray-500'}`} />
              <span>Refresh</span>
            </button>

            <ColumnVisibilityDropdown
              columns={activeTab === 'items' ? ITEM_TABLE_COLUMNS : BOM_TABLE_COLUMNS}
              visibleKeys={activeTab === 'items' ? itemVisibleColumns : bomVisibleColumns}
              onToggleKey={(key) => {
                if (activeTab === 'items') {
                  setItemVisibleColumns(prev => prev.includes(key) ? (prev.length > 1 ? prev.filter(k => k !== key) : prev) : [...prev, key]);
                } else {
                  setBomVisibleColumns(prev => prev.includes(key) ? (prev.length > 1 ? prev.filter(k => k !== key) : prev) : [...prev, key]);
                }
              }}
              onShowAll={() => {
                if (activeTab === 'items') setItemVisibleColumns(ITEM_TABLE_COLUMNS.map(c => c.key));
                else setBomVisibleColumns(BOM_TABLE_COLUMNS.map(c => c.key));
              }}
              onReset={() => {
                if (activeTab === 'items') setItemVisibleColumns(ITEM_TABLE_COLUMNS.map(c => c.key));
                else setBomVisibleColumns(BOM_TABLE_COLUMNS.map(c => c.key));
              }}
              label="Filter Columns"
            />
          </div>
        </div>

        {/* ========================================================= */}
        {/* TAB 1: ITEM MASTER TABLE                                  */}
        {/* ========================================================= */}
        {activeTab === 'items' && (
          <div className="overflow-x-auto">
            {filteredItems.length === 0 ? (
              <div className="p-12 text-center">
                <EmptyState
                  title="No Item Records Found"
                  description={searchQuery ? `No items matched "${searchQuery}".` : "No items found in this filter category."}
                  actionLabel={isCreator ? "Create First Item" : undefined}
                  onAction={isCreator ? handleOpenCreateItem : undefined}
                />
              </div>
            ) : (
              <table className="w-full text-left text-xs border-collapse min-w-[950px]">
                <thead>
                  <tr className="bg-gray-50/75 border-b border-gray-200/80 text-gray-500 font-semibold tracking-wider uppercase text-[10px]">
                    {itemVisibleColumns.includes('code') && <th className="py-3 px-4 sticky left-0 bg-gray-50/95 z-10">Item Code</th>}
                    {itemVisibleColumns.includes('name') && <th className="py-3 px-4">Item Name & Description</th>}
                    {itemVisibleColumns.includes('type') && <th className="py-3 px-4">Type / Category</th>}
                    {itemVisibleColumns.includes('model') && <th className="py-3 px-4">Pump Model & Family</th>}
                    {itemVisibleColumns.includes('uom') && <th className="py-3 px-4">UOM</th>}
                    {itemVisibleColumns.includes('cost') && <th className="py-3 px-4">Std Cost</th>}
                    {itemVisibleColumns.includes('status') && <th className="py-3 px-4">Status</th>}
                    {itemVisibleColumns.includes('createdBy') && <th className="py-3 px-4">Created By</th>}
                    {isManager && itemVisibleColumns.includes('lifecycle') && (
                      <th className="py-3 px-4">Lifecycle & Usages</th>
                    )}
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-gray-700">
                  {filteredItems.map((item) => {
                    const code = item.code || item.item_code;
                    const name = item.name || item.item_name;
                    const model = item.productModel || item.product_model || '—';
                    const family = item.productFamily || item.product_family || '—';
                    const status = item.status || 'APPROVED';

                    return (
                      <tr key={item.id || code} className="hover:bg-purple-50/30 transition-colors">
                        
                        {/* Item Code */}
                        {itemVisibleColumns.includes('code') && (
                          <td className="py-3.5 px-4 font-mono font-bold text-purple-900 sticky left-0 bg-white hover:bg-purple-50/30 z-10 whitespace-nowrap">
                            <div className="flex items-center gap-1.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                              <span>{code}</span>
                            </div>
                          </td>
                        )}

                        {/* Name & Desc */}
                        {itemVisibleColumns.includes('name') && (
                          <td className="py-3.5 px-4 max-w-xs">
                            <p className="font-bold text-gray-900 truncate">{name}</p>
                            <p className="text-[11px] text-gray-500 truncate">{item.description || 'No description'}</p>
                          </td>
                        )}

                        {/* Type / Category & Traceability Status */}
                        {itemVisibleColumns.includes('type') && (
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <div className="flex flex-col gap-1 items-start">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
                                  (item.type || '').includes('Semi') || (item.category || '').includes('Semi')
                                    ? 'bg-amber-100 text-amber-800 border border-amber-200'
                                    : 'bg-gray-100 text-gray-700'
                                }`}>
                                  {item.type || item.item_type || 'Component'}
                                </span>
                                <span className="text-gray-500 text-[11px]">
                                  {item.category || item.item_category || 'Mechanical'}
                                </span>
                              </div>
                              {/* Traceability Flag: Traceable only if enabled */}
                              {(item.isTraceable !== undefined ? Boolean(item.isTraceable) : (item.itemTraceability || item.trackingLevel === 'Serial' || item.trackingType === 'INDIVIDUAL' || item.trackingType === 'LOT')) ? (
                                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold text-[10px] border border-emerald-200">
                                  <QrCode className="w-2.5 h-2.5 text-emerald-600" />
                                  <span>Traceable</span>
                                </span>
                              ) : (
                                <span className="text-[10px] text-gray-400 font-medium">
                                  Non-Traceable
                                </span>
                              )}
                            </div>
                          </td>
                        )}

                        {/* Pump Model */}
                        {itemVisibleColumns.includes('model') && (
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <div className="text-gray-900 font-semibold">{model}</div>
                            <div className="text-[10px] text-gray-400 truncate max-w-[150px]">{family}</div>
                          </td>
                        )}

                        {/* UOM */}
                        {itemVisibleColumns.includes('uom') && (
                          <td className="py-3.5 px-4 whitespace-nowrap font-medium text-gray-600">
                            {item.uom || item.stock_uom || 'Nos'}
                          </td>
                        )}

                        {/* Std Cost */}
                        {itemVisibleColumns.includes('cost') && (
                          <td className="py-3.5 px-4 whitespace-nowrap font-mono font-semibold text-gray-800">
                            ₹ {(item.standardCost || item.standard_cost || item.purchase_price || 0).toLocaleString('en-IN')}
                          </td>
                        )}

                        {/* Status */}
                        {itemVisibleColumns.includes('status') && (
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <StatusBadge status={status} />
                            {status === 'REJECTED' && item.rejectionReason && (
                              <p className="text-[10px] text-rose-600 mt-0.5 truncate max-w-[120px]" title={item.rejectionReason}>
                                {item.rejectionReason}
                              </p>
                            )}
                          </td>
                        )}

                        {/* Created By */}
                        {itemVisibleColumns.includes('createdBy') && (
                          <td className="py-3.5 px-4 whitespace-nowrap text-gray-500 text-[11px]">
                            <div>{item.createdBy || 'Engineering Creator'}</div>
                            <div className="text-[10px] text-gray-400">
                              {item.createdAt ? new Date(item.createdAt).toLocaleDateString('en-IN') : '16 Nov 2026'}
                            </div>
                          </td>
                        )}

                        {/* Lifecycle & Usages Column (Manager Audit) */}
                        {isManager && itemVisibleColumns.includes('lifecycle') && (
                          <td className="py-3.5 px-4 whitespace-nowrap text-xs">
                            {statusFilter === 'DELETED' ? (
                              <div className="space-y-0.5 text-left">
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 font-bold text-[10px] border border-rose-200">
                                  <Trash2 className="w-3 h-3" /> Deleted by {item.deletedBy || 'Manager'}
                                </span>
                                <div className="text-[10px] text-gray-500 max-w-[180px] truncate">{item.usageSummary}</div>
                              </div>
                            ) : (
                              <div className="text-left">
                                {(() => {
                                  const usages = boms.filter(b => b.components?.some(c => (c.componentId === item.id || c.itemCode === (item.code || item.item_code))));
                                  return usages.length > 0 ? (
                                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[10px] font-bold border border-blue-200/60" title={`Used in: ${usages.map(b => b.bomNumber).join(', ')}`}>
                                      <Layers className="w-3 h-3" /> In {usages.length} BOM(s)
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gray-50 text-gray-500 text-[10px] border border-gray-200/60">
                                      Standalone
                                    </span>
                                  );
                                })()}
                              </div>
                            )}
                          </td>
                        )}

                        {/* Actions (Maker-Checker Flow & Manager Full CRUD) */}
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            {statusFilter === 'DELETED' ? (
                              <button
                                onClick={() => handleRestoreItem(item)}
                                title="Restore item to Drafts"
                                className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-bold text-xs border border-emerald-200 transition-colors active:scale-95 cursor-pointer shadow-2xs"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                                <span>Restore</span>
                              </button>
                            ) : (
                              <>
                            
                            {/* MANAGER / ADMIN VIEW: Explicit Icons for View, Edit, Delete (+ Approve / Reject if Pending) */}
                            {isManager ? (
                              <>
                                {status === 'PENDING_APPROVAL' && (
                                  <>
                                    <button
                                      onClick={() => handleApproveItem(item)}
                                      className="px-2.5 py-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] transition-colors flex items-center gap-1 shadow-sm active:scale-95 cursor-pointer"
                                      title="Approve Item"
                                    >
                                      <Check className="w-3.5 h-3.5" />
                                      <span>Approve</span>
                                    </button>
                                    <button
                                      onClick={() => handleOpenRejectItem(item)}
                                      className="px-2 py-1 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-[11px] transition-colors flex items-center gap-1 active:scale-95 cursor-pointer"
                                      title="Reject Item"
                                    >
                                      <X className="w-3.5 h-3.5" />
                                      <span>Reject</span>
                                    </button>
                                  </>
                                )}

                                {/* Manager explicit View, Edit, Delete icons */}
                                <button
                                  onClick={() => setViewDetailItem(item)}
                                  title="View Full Item Details"
                                  className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-gray-900 transition-colors cursor-pointer"
                                >
                                  <Eye className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleOpenEditItem(item)}
                                  title="Edit Item Master"
                                  className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600 hover:text-blue-800 transition-colors cursor-pointer"
                                >
                                  <Edit3 className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleDeleteItem(item)}
                                  title="Delete Item Master"
                                  className="p-1.5 rounded-lg hover:bg-rose-50 text-gray-400 hover:text-rose-600 transition-colors cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </>
                            ) : (
                              /* CREATOR VIEW: Draft Safeguard -> Verify -> Submit -> View Mode */
                              <>
                                {/* Draft Status -> Creator can View, Edit, Delete, or Submit */}
                                {status === 'DRAFT' && (
                                  <>
                                    <button
                                      onClick={() => setViewDetailItem(item)}
                                      title="Verify Draft Details"
                                      className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 cursor-pointer"
                                    >
                                      <Eye className="w-4 h-4" />
                                    </button>
                                    <button
                                      onClick={() => handleOpenEditItem(item)}
                                      title="Edit Draft (Correct Mistakes)"
                                      className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600 cursor-pointer"
                                    >
                                      <Edit3 className="w-4 h-4" />
                                    </button>
                                    <button
                                      onClick={() => handleDeleteItem(item)}
                                      title="Delete Draft"
                                      className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-600 cursor-pointer"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                    <button
                                      onClick={() => {
                                        submitItemForApproval(item.id);
                                        setFeedback({ type: 'success', message: `Item ${code} submitted for Manager approval.` });
                                      }}
                                      className="px-2.5 py-1 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold text-[11px] transition-colors flex items-center gap-1 shadow-sm active:scale-95 cursor-pointer"
                                      title="Submit for Approval"
                                    >
                                      <Send className="w-3 h-3" />
                                      <span>Submit</span>
                                    </button>
                                  </>
                                )}

                                {/* Pending Approval -> Locked into View Mode */}
                                {status === 'PENDING_APPROVAL' && (
                                  <>
                                    <span className="px-2.5 py-1 rounded-xl bg-amber-50 text-amber-800 text-[11px] font-semibold flex items-center gap-1 border border-amber-200/60">
                                      <Clock className="w-3 h-3" /> Under Review
                                    </span>
                                    <button
                                      onClick={() => setViewDetailItem(item)}
                                      title="View Item Details (Read-only)"
                                      className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 cursor-pointer"
                                    >
                                      <Eye className="w-4 h-4" />
                                    </button>
                                  </>
                                )}

                                {/* Rejected -> Edit to fix, Resubmit */}
                                {status === 'REJECTED' && (
                                  <>
                                    <button
                                      onClick={() => handleOpenEditItem(item)}
                                      title="Edit & Correct Specifications"
                                      className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600 cursor-pointer"
                                    >
                                      <Edit3 className="w-4 h-4" />
                                    </button>
                                    <button
                                      onClick={() => {
                                        submitItemForApproval(item.id);
                                        setFeedback({ type: 'success', message: `Item ${code} resubmitted for approval.` });
                                      }}
                                      className="px-2.5 py-1 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-[11px] transition-colors flex items-center gap-1 cursor-pointer"
                                    >
                                      <Send className="w-3 h-3" />
                                      <span>Resubmit</span>
                                    </button>
                                    <button
                                      onClick={() => setViewDetailItem(item)}
                                      title="View Details"
                                      className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 cursor-pointer"
                                    >
                                      <Eye className="w-4 h-4" />
                                    </button>
                                  </>
                                )}

                                {/* Approved -> View Mode */}
                                {status === 'APPROVED' && (
                                  <>
                                    <button
                                      onClick={() => setViewDetailItem(item)}
                                      title="View Approved Item"
                                      className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 cursor-pointer"
                                    >
                                      <Eye className="w-4 h-4" />
                                    </button>
                                  </>
                                )}
                              </>
                            )}
                            </>
                            )}

                          </div>
                        </td>

                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 2: BILL OF MATERIALS (BOM) TABLE                      */}
        {/* ========================================================= */}
        {activeTab === 'boms' && (
          <div className="overflow-x-auto">
            {filteredBoms.length === 0 ? (
              <div className="p-12 text-center">
                <EmptyState
                  title="No Bill of Materials Found"
                  description="No BOMs match the active search or filter."
                  actionLabel={isCreator ? "Create First BOM" : undefined}
                  onAction={isCreator ? handleOpenCreateBom : undefined}
                />
              </div>
            ) : (
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-gray-50/75 border-b border-gray-200/80 text-gray-500 font-semibold tracking-wider uppercase text-[10px]">
                    {bomVisibleColumns.includes('bomNumber') && <th className="py-3 px-4 sticky left-0 bg-gray-50/95 z-10">BOM Number</th>}
                    {bomVisibleColumns.includes('model') && <th className="py-3 px-4">Pump Model & Description</th>}
                    {bomVisibleColumns.includes('revision') && <th className="py-3 px-4">Revision</th>}
                    {bomVisibleColumns.includes('baseQty') && <th className="py-3 px-4">Base Qty</th>}
                    {bomVisibleColumns.includes('components') && <th className="py-3 px-4">Components</th>}
                    {bomVisibleColumns.includes('status') && <th className="py-3 px-4">Status</th>}
                    {bomVisibleColumns.includes('createdBy') && <th className="py-3 px-4">Created By</th>}
                    {isManager && bomVisibleColumns.includes('lifecycle') && (
                      <th className="py-3 px-4">Lifecycle & Usages</th>
                    )}
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-gray-700">
                  {filteredBoms.map((bom) => {
                    const status = bom.status || 'APPROVED';
                    return (
                      <tr key={bom.id || bom.bomNumber} className="hover:bg-purple-50/30 transition-colors">
                        
                        {bomVisibleColumns.includes('bomNumber') && (
                          <td className="py-3.5 px-4 font-mono font-bold text-purple-900 sticky left-0 bg-white hover:bg-purple-50/30 z-10 whitespace-nowrap">
                            {bom.bomNumber}
                          </td>
                        )}

                        {bomVisibleColumns.includes('model') && (
                          <td className="py-3.5 px-4 max-w-xs">
                            <p className="font-bold text-gray-900">{bom.productModel}</p>
                            <p className="text-[11px] text-gray-500 truncate">{bom.description || 'Assembly specification'}</p>
                          </td>
                        )}

                        {bomVisibleColumns.includes('revision') && (
                          <td className="py-3.5 px-4 whitespace-nowrap font-medium text-gray-600">
                            {bom.revision || 'Rev 1.0'}
                          </td>
                        )}

                        {bomVisibleColumns.includes('baseQty') && (
                          <td className="py-3.5 px-4 whitespace-nowrap font-medium text-gray-800">
                            {bom.baseQuantity || 1} {bom.uom || 'Nos'}
                          </td>
                        )}

                        {bomVisibleColumns.includes('components') && (
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span className="px-2.5 py-1 rounded-full bg-purple-50 text-purple-700 font-semibold text-[11px] border border-purple-100">
                              {bom.components?.length || 0} sub-components
                            </span>
                          </td>
                        )}

                        {bomVisibleColumns.includes('status') && (
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <StatusBadge status={status} />
                            {status === 'REJECTED' && bom.rejectionReason && (
                              <p className="text-[10px] text-rose-600 mt-0.5 truncate max-w-[120px]" title={bom.rejectionReason}>
                                {bom.rejectionReason}
                              </p>
                            )}
                          </td>
                        )}

                        {bomVisibleColumns.includes('createdBy') && (
                          <td className="py-3.5 px-4 whitespace-nowrap text-gray-500 text-[11px]">
                            <div>{bom.createdBy || 'Engineering Creator'}</div>
                            <div className="text-[10px] text-gray-400">
                              {bom.createdAt ? new Date(bom.createdAt).toLocaleDateString('en-IN') : '16 Nov 2026'}
                            </div>
                          </td>
                        )}

                        {/* Lifecycle & Usages Column (Manager Audit) */}
                        {isManager && bomVisibleColumns.includes('lifecycle') && (
                          <td className="py-3.5 px-4 whitespace-nowrap text-xs">
                            {statusFilter === 'DELETED' ? (
                              <div className="space-y-0.5 text-left">
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 font-bold text-[10px] border border-rose-200">
                                  <Trash2 className="w-3 h-3" /> Deleted by {bom.deletedBy || 'Manager'}
                                </span>
                                <div className="text-[10px] text-gray-500 max-w-[180px] truncate">{bom.deletionReason || 'Archived'}</div>
                              </div>
                            ) : (
                              <div className="text-left">
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-200/60">
                                  <CheckCircle2 className="w-3 h-3" /> Active ({(bom.components || []).length} items)
                                </span>
                              </div>
                            )}
                          </td>
                        )}

                        {/* Actions (Maker-Checker Flow & Manager Full CRUD) */}
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            {statusFilter === 'DELETED' ? (
                              <button
                                onClick={() => handleRestoreBom(bom)}
                                title="Restore BOM to Drafts"
                                className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-bold text-xs border border-emerald-200 transition-colors active:scale-95 cursor-pointer shadow-2xs"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                                <span>Restore</span>
                              </button>
                            ) : (
                              <>
                            {/* MANAGER / ADMIN VIEW: Explicit Icons for View, Edit, Delete (+ Approve / Reject if Pending) */}
                            {isManager ? (
                              <>
                                {status === 'PENDING_APPROVAL' && (
                                  <>
                                    <button
                                      onClick={() => handleApproveBOM(bom)}
                                      className="px-2.5 py-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] flex items-center gap-1 shadow-sm active:scale-95 cursor-pointer"
                                      title="Approve BOM"
                                    >
                                      <Check className="w-3.5 h-3.5" />
                                      <span>Approve</span>
                                    </button>
                                    <button
                                      onClick={() => handleOpenRejectBom(bom)}
                                      className="px-2 py-1 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-[11px] active:scale-95 cursor-pointer"
                                      title="Reject BOM"
                                    >
                                      <X className="w-3.5 h-3.5" />
                                      <span>Reject</span>
                                    </button>
                                  </>
                                )}

                                {/* Manager explicit View, Edit, Delete icons */}
                                <button
                                  onClick={() => setViewDetailBom(bom)}
                                  className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-gray-900 transition-colors cursor-pointer"
                                  title="View BOM Components"
                                >
                                  <Eye className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleOpenEditBom(bom)}
                                  className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600 hover:text-blue-800 transition-colors cursor-pointer"
                                  title="Edit BOM"
                                >
                                  <Edit3 className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleDeleteBom(bom)}
                                  className="p-1.5 rounded-lg hover:bg-rose-50 text-gray-400 hover:text-rose-600 transition-colors cursor-pointer"
                                  title="Delete BOM"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </>
                            ) : (
                              /* CREATOR VIEW: Draft Safeguard -> Verify -> Submit -> View Mode */
                              <>
                                {/* Draft Status -> Creator can View, Edit, Delete, or Submit */}
                                {status === 'DRAFT' && (
                                  <>
                                    <button
                                      onClick={() => setViewDetailBom(bom)}
                                      title="Verify BOM Details"
                                      className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 cursor-pointer"
                                    >
                                      <Eye className="w-4 h-4" />
                                    </button>
                                    <button
                                      onClick={() => handleOpenEditBom(bom)}
                                      title="Edit Draft BOM (Correct Mistakes)"
                                      className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600 cursor-pointer"
                                    >
                                      <Edit3 className="w-4 h-4" />
                                    </button>
                                    <button
                                      onClick={() => handleDeleteBom(bom)}
                                      title="Delete Draft BOM"
                                      className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-600 cursor-pointer"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                    <button
                                      onClick={() => {
                                        submitBOMForApproval(bom.id);
                                        setFeedback({ type: 'success', message: `BOM ${bom.bomNumber || bom.bom_no || bom.id} submitted for approval.` });
                                      }}
                                      className="px-2.5 py-1 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold text-[11px] flex items-center gap-1 shadow-sm active:scale-95 cursor-pointer"
                                      title="Submit for Approval"
                                    >
                                      <Send className="w-3 h-3" />
                                      <span>Submit</span>
                                    </button>
                                  </>
                                )}

                                {/* Pending Approval -> Locked into View Mode */}
                                {status === 'PENDING_APPROVAL' && (
                                  <>
                                    <span className="px-2.5 py-1 rounded-xl bg-amber-50 text-amber-800 text-[11px] font-semibold flex items-center gap-1 border border-amber-200/60">
                                      <Clock className="w-3 h-3" /> Under Review
                                    </span>
                                    <button
                                      onClick={() => setViewDetailBom(bom)}
                                      title="View BOM Components (Read-only)"
                                      className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 cursor-pointer"
                                    >
                                      <Eye className="w-4 h-4" />
                                    </button>
                                  </>
                                )}

                                {/* Rejected -> Edit to fix, Resubmit */}
                                {status === 'REJECTED' && (
                                  <>
                                    <button
                                      onClick={() => handleOpenEditBom(bom)}
                                      title="Edit & Correct BOM"
                                      className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600 cursor-pointer"
                                    >
                                      <Edit3 className="w-4 h-4" />
                                    </button>
                                    <button
                                      onClick={() => {
                                        submitBOMForApproval(bom.id);
                                        setFeedback({ type: 'success', message: `BOM ${bom.bomNumber || bom.bom_no || bom.id} resubmitted for approval.` });
                                      }}
                                      className="px-2.5 py-1 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-[11px] transition-colors flex items-center gap-1 cursor-pointer"
                                    >
                                      <Send className="w-3 h-3" />
                                      <span>Resubmit</span>
                                    </button>
                                    <button
                                      onClick={() => setViewDetailBom(bom)}
                                      title="View BOM Components"
                                      className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 cursor-pointer"
                                    >
                                      <Eye className="w-4 h-4" />
                                    </button>
                                  </>
                                )}

                                {/* Approved -> View Mode */}
                                {status === 'APPROVED' && (
                                  <button
                                    onClick={() => setViewDetailBom(bom)}
                                    title="View Approved BOM"
                                    className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 cursor-pointer"
                                  >
                                    <Eye className="w-4 h-4" />
                                  </button>
                                )}
                              </>
                            )}
                            </>
                            )}

                          </div>
                        </td>

                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}

      </div>

            </div>
          )}

        </div>
      </div>

      {/* =================================================================== */}
      {/* MODAL 1: CREATE NEW ITEM MODAL (Matching User Screenshot 2)         */}
      {/* =================================================================== */}
      {isItemModalOpen && (
        <div onClick={() => setIsItemModalOpen(false)} className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto animate-backdrop">
          <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-full sm:max-w-2xl lg:max-w-3xl shadow-2xl border border-gray-100 overflow-hidden flex flex-col my-auto max-h-[92vh] sm:max-h-[88vh] animate-modal-pop">
            
            {/* Modal Header */}
            <div className="px-4 sm:px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-white shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-700 flex items-center justify-center border border-purple-100">
                  <Boxes className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-bold text-gray-900">Create New Item</h2>
                    <span className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 text-[10px] font-bold">
                      Draft
                    </span>
                    {itemDraftSavedTime && (
                      <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-200">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        Draft Auto-Saved ({itemDraftSavedTime})
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500">Engineering / Item Master</p>
                </div>
              </div>

              <button
                onClick={() => setIsItemModalOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 5-Step Wizard Tabs: Basic Info -> MRP 1 -> MRP 2 -> MRP 3 -> MRP 4 */}
            <div className="px-4 sm:px-6 py-2.5 border-b border-gray-100 bg-gray-50/70 flex items-center gap-1.5 overflow-x-auto shrink-0">
              {[
                { id: 'basic', label: '1. Basic Info' },
                { id: 'mrp1', label: '2. MRP 1 · Planning' },
                { id: 'mrp2', label: '3. MRP 2 · Lead Times' },
                { id: 'mrp3', label: '4. MRP 3 · Production' },
                { id: 'mrp4', label: '5. MRP 4 · Stock & Control' },
              ].map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => {
                    setItemModalError('');
                    setItemModalStep(st.id);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap cursor-pointer transition-colors shrink-0 ${
                    itemModalStep === st.id
                      ? 'bg-purple-700 text-white shadow-2xs'
                      : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>

            {/* Modal Body */}
            <div className="p-4 sm:p-6 space-y-5 flex-1 min-h-0 overflow-y-auto">
              {itemModalError && (
                <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{itemModalError}</span>
                </div>
              )}
              {itemModalStep !== 'basic' ? (
                <div className="p-4 sm:p-5 rounded-2xl bg-indigo-50/30 border border-indigo-100 space-y-4">
                  <div className="flex items-center justify-between border-b border-indigo-100 pb-2">
                    <span className="text-xs font-extrabold text-indigo-950 uppercase tracking-wider">
                      {itemModalStep === 'mrp1' && 'MRP 1 · Planning Method, Procurement & Lot Sizing'}
                      {itemModalStep === 'mrp2' && 'MRP 2 · Lead Times, Scheduling & Planning Fence'}
                      {itemModalStep === 'mrp3' && 'MRP 3 · Production Stage, Routing & Demand Strategy'}
                      {itemModalStep === 'mrp4' && 'MRP 4 · Stock Location, Batch & Serial Control'}
                    </span>
                    <span className="text-[11px] font-mono font-bold text-indigo-700">{itemForm.code}</span>
                  </div>
                  <MrpSectionsFields
                    section={itemModalStep}
                    form={itemForm}
                    fieldErrors={itemMrpErrors}
                    onChange={(k, v) => {
                      if (itemMrpErrors[k]) {
                        setItemMrpErrors((prev) => {
                          const copy = { ...prev };
                          delete copy[k];
                          return copy;
                        });
                      }
                      setItemForm((prev) => ({
                        ...prev,
                        [k]: v,
                        ...(k === 'procurementType' ? { makeOrBuy: v } : {}),
                      }));
                    }}
                  />
                </div>
              ) : (
                <>
              
              {/* SECTION: Basic Information */}
              <div className="p-5 rounded-2xl bg-purple-50/40 border border-purple-100/70 space-y-4">
                <div className="flex items-center gap-2 text-purple-900 font-bold text-xs pb-1 border-b border-purple-200/50">
                  <Info className="w-4 h-4 text-purple-600" />
                  <span>Basic Information</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Item Code (Non-Editable & Auto-Generated matching Image 3) */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-[11px] font-bold text-gray-700">
                        Item Code <span className="text-red-500">*</span>
                      </label>
                      <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md border border-purple-100">
                        Auto-Generated
                      </span>
                    </div>
                    <div className="relative">
                      <input
                        type="text"
                        readOnly
                        disabled
                        value={itemForm.code}
                        placeholder="Auto-generated item code"
                        className="w-full px-3.5 py-2 bg-gray-100 text-gray-800 rounded-xl text-xs border border-gray-200 font-mono font-bold cursor-not-allowed select-none shadow-inner"
                      />
                      <Barcode className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                    </div>
                  </div>

                  {/* Item Name */}
                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 mb-1">
                      Item Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={itemForm.name}
                      onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })}
                      placeholder="Enter item name (e.g. Pump Impeller)"
                      className="w-full px-3.5 py-2 bg-white rounded-xl text-xs border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">
                    Description <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    rows={2}
                    value={itemForm.description}
                    onChange={(e) => setItemForm({ ...itemForm, description: e.target.value })}
                    placeholder="Enter item description & specifications"
                    className="w-full px-3.5 py-2 bg-white rounded-xl text-xs border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Item Type */}
                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 mb-1">
                      Item Type <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={itemForm.type}
                      onChange={(e) => setItemForm({ ...itemForm, type: e.target.value })}
                      className="w-full px-3 py-2 bg-white rounded-xl text-xs border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                      <option value="Component">Component</option>
                      <option value="Raw Material">Raw Material</option>
                      <option value="Semi Finished Goods">Semi Finished Goods</option>
                      <option value="Finished Good">Finished Good</option>
                      <option value="Sub-Assembly">Sub-Assembly</option>
                      <option value="Consumable">Consumable</option>
                    </select>
                  </div>

                  {/* Category */}
                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 mb-1">
                      Category <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={itemForm.category}
                      onChange={(e) => setItemForm({ ...itemForm, category: e.target.value })}
                      className="w-full px-3 py-2 bg-white rounded-xl text-xs border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                      <option value="Mechanical">Mechanical</option>
                      <option value="Electrical">Electrical</option>
                      <option value="Hardware">Hardware</option>
                      <option value="Casting">Casting</option>
                      <option value="Machining">Machining</option>
                      <option value="Packaging">Packaging</option>
                      <option value="Semi Finished Goods">Semi Finished Goods</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* Stock UOM */}
                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 mb-1">
                      Stock UOM <span className="text-red-500">*</span>
                    </label>
                    <FreeTextSelectInput
                      value={itemForm.uom}
                      onChange={(val) => setItemForm({ ...itemForm, uom: val })}
                      options={UOM_SUGGESTIONS}
                      placeholder="e.g. Nos, Sets, Kg"
                    />
                  </div>

                  {/* Product Model */}
                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 mb-1">
                      Product Model
                    </label>
                    <FreeTextSelectInput
                      value={itemForm.productModel}
                      onChange={(val) => setItemForm({ ...itemForm, productModel: val })}
                      options={bomModelOptions.map((m) => ({ value: m, label: `Model ${m}` }))}
                      placeholder="e.g. 1575"
                    />
                  </div>

                  {/* Make or Buy */}
                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 mb-1">
                      Make or Buy <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={itemForm.makeOrBuy}
                      onChange={(e) => setItemForm({ ...itemForm, makeOrBuy: e.target.value })}
                      className="w-full px-3 py-2 bg-white rounded-xl text-xs border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                      <option value="Buy">Buy (Procured Externally)</option>
                      <option value="Make">Make (In-House Manufactured)</option>
                      <option value="Subcontract">Subcontract (Job Work)</option>
                    </select>
                  </div>

                  {/* QC Required */}
                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 mb-1">
                      QC Required <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={itemForm.qcRequired ? 'Yes' : 'No'}
                      onChange={(e) => setItemForm({ ...itemForm, qcRequired: e.target.value === 'Yes' })}
                      className="w-full px-3 py-2 bg-white rounded-xl text-xs border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                      <option value="Yes">Yes (Mandatory Quality Inspection)</option>
                      <option value="No">No (Direct Stores Release)</option>
                    </select>
                  </div>
                </div>

                {/* ITEM TRACEABILITY SECTION (Yes/No dropdown; Yes by default) */}
                <div className={`p-4 rounded-2xl border transition-all duration-200 ${itemForm.isTraceable ? 'bg-amber-50/60 border-amber-200 ring-1 ring-amber-300/40' : 'bg-gray-50/80 border-gray-200/80'}`}>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold transition-colors shrink-0 ${itemForm.isTraceable ? 'bg-amber-500 text-white shadow-xs' : 'bg-gray-200 text-gray-500'}`}>
                        <QrCode className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <label className="text-xs font-bold text-gray-900">
                            Item Traceability
                          </label>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${itemForm.isTraceable ? 'bg-amber-100 text-amber-900 border border-amber-300' : 'bg-gray-200 text-gray-600'}`}>
                            {itemForm.isTraceable ? 'Yes — Tracked' : 'No — Not Tracked'}
                          </span>
                        </div>
                        <p className="text-[11px] text-gray-500 mt-0.5">
                          {itemForm.isTraceable
                            ? 'Traceability enabled: Serial & Lot genealogy will be tracked in Sieme Traceability Engine.'
                            : 'Not needed: Only standard quantity inventory tracking will be applied.'}
                        </p>
                      </div>
                    </div>

                    <select
                      aria-label="Item Traceability"
                      value={itemForm.isTraceable ? 'YES' : 'NO'}
                      onChange={(e) => {
                        const enabled = e.target.value === 'YES';
                        setItemForm(prev => ({
                          ...prev,
                          isTraceable: enabled,
                          trackingType: enabled ? (prev.traceabilityMode || 'INDIVIDUAL') : 'QUANTITY'
                        }));
                      }}
                      className="w-full sm:w-44 px-3 py-2 bg-white rounded-xl text-xs font-bold border border-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-500 cursor-pointer"
                    >
                      <option value="YES">Yes (Track Item)</option>
                      <option value="NO">No (Standard Qty)</option>
                    </select>
                  </div>

                  {/* EXTRA TRACEABILITY FIELDS — Shown ONLY if item traceability is clicked/enabled */}
                  {itemForm.isTraceable && (
                    <div className="mt-4 pt-3 border-t border-amber-200/70 grid grid-cols-1 sm:grid-cols-2 gap-3.5 animate-in fade-in duration-200">
                      <div>
                        <label className="block text-[11px] font-bold text-gray-800 mb-1">
                          Traceability Tracking Mode <span className="text-red-500">*</span>
                        </label>
                        <select
                          value={itemForm.traceabilityMode || 'INDIVIDUAL'}
                          onChange={(e) => setItemForm({ ...itemForm, traceabilityMode: e.target.value, trackingType: e.target.value })}
                          className="w-full px-3 py-2 bg-white rounded-xl text-xs border border-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-500"
                        >
                          <option value="INDIVIDUAL">Individual Serialized (Direct Part Mark / 2D Matrix)</option>
                          <option value="LOT">Lot / Heat Batch Genealogy Tracked</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-gray-800 mb-1">
                          Serial / Trace Prefix
                        </label>
                        <input
                          type="text"
                          value={itemForm.serialPrefix || ''}
                          onChange={(e) => setItemForm({ ...itemForm, serialPrefix: e.target.value })}
                          placeholder="e.g. SN-IMP, LOT-CAS"
                          className="w-full px-3 py-2 bg-white rounded-xl text-xs border border-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-500 font-mono"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-gray-800 mb-1">
                          Marking & Identification Method
                        </label>
                        <select
                          value={itemForm.markingMethod || 'Laser DPM & DataMatrix QR'}
                          onChange={(e) => setItemForm({ ...itemForm, markingMethod: e.target.value })}
                          className="w-full px-3 py-2 bg-white rounded-xl text-xs border border-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-500"
                        >
                          <option value="Laser DPM & DataMatrix QR">Laser DPM & DataMatrix QR</option>
                          <option value="Barcode 128 Label">Barcode 128 Scannable Label</option>
                          <option value="Dot Peen Metal Stamping">Dot Peen Metal Stamping</option>
                          <option value="RFID Tag / NFC Chip">RFID Tag / NFC Chip</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-gray-800 mb-1">
                          Traceability Checkpoints
                        </label>
                        <select
                          value={itemForm.traceabilityCheckpoint || 'ALL_STAGES'}
                          onChange={(e) => setItemForm({ ...itemForm, traceabilityCheckpoint: e.target.value })}
                          className="w-full px-3 py-2 bg-white rounded-xl text-xs border border-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-500"
                        >
                          <option value="ALL_STAGES">All Stages (IQC → Machining → Assembly → Testing → Dispatch)</option>
                          <option value="IQC_AND_ASSEMBLY">Inward IQC & Assembly Genealogy Only</option>
                          <option value="DISPATCH_ONLY">Finished Testing & Customer Dispatch</option>
                        </select>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* SECTION: Additional Information (Dynamic Optional Fields) */}
              <div className="p-5 rounded-2xl bg-white border border-gray-200/80 space-y-4">
                <div className="flex items-center justify-between pb-1 border-b border-gray-100">
                  <div className="flex items-center gap-2 text-gray-800 font-bold text-xs">
                    <Plus className="w-4 h-4 text-purple-600" />
                    <span>Additional Information</span>
                  </div>
                  <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md">
                    Optional
                  </span>
                </div>

                {/* Add Field Button Container (Dashed box matching screenshot 2) */}
                <div className="p-4 border-2 border-dashed border-purple-200/80 rounded-2xl bg-purple-50/20 text-center space-y-2">
                  <button
                    type="button"
                    onClick={handleOpenAddFields}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white text-purple-700 font-bold text-xs border border-purple-200 hover:bg-purple-50 shadow-sm transition-all cursor-pointer active:scale-95"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Field</span>
                  </button>
                  <p className="text-[11px] text-gray-500">
                    Optional fields will appear here when selected. Users can remove optional fields before saving.
                  </p>
                </div>

                {/* Display rendered optional field inputs */}
                {selectedOptionalFieldIds.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    {selectedOptionalFieldIds.map(fId => {
                      let fieldMeta = null;
                      Object.values(OPTIONAL_FIELDS_CONFIG).forEach(cat => {
                        const found = cat.fields.find(f => f.id === fId);
                        if (found) fieldMeta = found;
                      });

                      if (!fieldMeta) return null;

                      return (
                        <div key={fId} className="relative p-3 rounded-xl bg-gray-50 border border-gray-200">
                          <div className="flex items-center justify-between mb-1">
                            <label className="text-[11px] font-bold text-gray-700">{fieldMeta.label}</label>
                            <button
                              type="button"
                              onClick={() => handleRemoveOptionalField(fId)}
                              title="Remove field"
                              className="text-gray-400 hover:text-red-500 p-0.5"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          {fieldMeta.type === 'select' ? (
                            <select
                              value={itemForm.optionalValues[fId] || fieldMeta.options[0]}
                              onChange={(e) => setItemForm({
                                ...itemForm,
                                optionalValues: { ...itemForm.optionalValues, [fId]: e.target.value }
                              })}
                              className="w-full px-2.5 py-1.5 bg-white rounded-lg text-xs border border-gray-200 focus:ring-1 focus:ring-purple-500"
                            >
                              {fieldMeta.options.map(opt => (
                                <option key={opt} value={opt}>{opt}</option>
                              ))}
                            </select>
                          ) : fieldMeta.id === 'revisionDate' ? (
                            <div className="space-y-1">
                              <input
                                type="date"
                                max={todayIso}
                                value={itemForm.optionalValues[fId] || ''}
                                onChange={(e) => setItemForm({
                                  ...itemForm,
                                  optionalValues: { ...itemForm.optionalValues, [fId]: e.target.value }
                                })}
                                className="w-full px-2.5 py-1.5 bg-white rounded-lg text-xs border border-gray-200 focus:outline-none focus:ring-1 focus:ring-purple-500"
                              />
                              <span className="block text-[10px] text-gray-500">Signoff date (Today or past)</span>
                            </div>
                          ) : fieldMeta.id === 'leadTimeDays' ? (
                            <div className="space-y-1">
                              <input
                                type="text"
                                inputMode="decimal"
                                value={itemForm.optionalValues[fId] ?? ''}
                                onChange={(e) => setItemForm({
                                  ...itemForm,
                                  optionalValues: { ...itemForm.optionalValues, [fId]: e.target.value }
                                })}
                                placeholder="e.g. 15"
                                className="w-full px-2.5 py-1.5 bg-white rounded-lg text-xs border border-gray-200 focus:outline-none focus:ring-1 focus:ring-purple-500"
                              />
                              <span className="block text-[10px] text-gray-500">Minimum 1 day</span>
                            </div>
                          ) : fieldMeta.id === 'hsnCode' ? (
                            <div className="space-y-1">
                              <input
                                type="text"
                                maxLength={8}
                                value={itemForm.optionalValues[fId] || ''}
                                onChange={(e) => {
                                  const numeric = e.target.value.replace(/\D/g, '').slice(0, 8);
                                  setItemForm({
                                    ...itemForm,
                                    optionalValues: { ...itemForm.optionalValues, [fId]: numeric }
                                  });
                                }}
                                placeholder="e.g. 841370"
                                className="w-full px-2.5 py-1.5 bg-white rounded-lg text-xs font-mono border border-gray-200 focus:outline-none focus:ring-1 focus:ring-purple-500"
                              />
                              <span className="block text-[10px] text-purple-700 font-medium">✓ 4, 6, or 8 numeric digits</span>
                            </div>
                          ) : fieldMeta.id === 'gstRate' ? (
                            <div className="space-y-1">
                              <select
                                value={itemForm.optionalValues[fId] || 18}
                                onChange={(e) => setItemForm({
                                  ...itemForm,
                                  optionalValues: { ...itemForm.optionalValues, [fId]: Number(e.target.value) }
                                })}
                                className="w-full px-2.5 py-1.5 bg-white rounded-lg text-xs border border-gray-200 focus:ring-1 focus:ring-purple-500"
                              >
                                {[0, 5, 12, 18, 28].map(r => (
                                  <option key={r} value={r}>{r}% GST</option>
                                ))}
                              </select>
                              <span className="block text-[10px] text-gray-500">Standard statutory rate</span>
                            </div>
                          ) : (
                            <input
                              type={fieldMeta.type === 'number' ? 'text' : fieldMeta.type}
                              inputMode={fieldMeta.inputMode}
                              value={itemForm.optionalValues[fId] ?? ''}
                              onChange={(e) => setItemForm({
                                ...itemForm,
                                optionalValues: { ...itemForm.optionalValues, [fId]: e.target.value }
                              })}
                              placeholder={fieldMeta.placeholder}
                              className="w-full px-2.5 py-1.5 bg-white rounded-lg text-xs border border-gray-200 focus:outline-none focus:ring-1 focus:ring-purple-500"
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
                </>
              )}

            </div>

            {/* Modal Footer: Next/Back across Basic -> MRP1..4, Save/Submit only on MRP 4 */}
            {(() => {
              const stepOrder = ['basic', 'mrp1', 'mrp2', 'mrp3', 'mrp4'];
              const idx = stepOrder.indexOf(itemModalStep);
              const isFirst = idx <= 0;
              const isLast = idx >= stepOrder.length - 1;
              return (
                <div className="px-4 sm:px-6 py-3.5 border-t border-gray-100 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5 bg-gray-50/80 shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsItemModalOpen(false)}
                    className="w-full sm:w-auto px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 bg-white border border-gray-200 hover:bg-gray-100 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>

                  <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-2">
                    {!isFirst && (
                      <button
                        key="item-prev-btn"
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setItemModalError('');
                          setItemModalStep(stepOrder[idx - 1]);
                        }}
                        className="w-full sm:w-auto px-4 py-2 rounded-xl text-xs font-bold text-gray-700 bg-white border border-gray-300 hover:bg-gray-100 transition-colors cursor-pointer"
                      >
                        ← Previous
                      </button>
                    )}
                    {!isLast ? (
                      <button
                        key="item-next-btn"
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          if (itemModalStep === 'basic' && !itemForm.name?.trim()) {
                            setItemModalError('Please enter Item Name before proceeding to MRP sections.');
                            return;
                          }
                          setItemModalError('');
                          setItemModalStep(stepOrder[idx + 1]);
                        }}
                        className="w-full sm:w-auto px-5 py-2 rounded-xl text-xs font-bold text-white bg-purple-700 hover:bg-purple-800 transition-all shadow-sm cursor-pointer"
                      >
                        Next Section →
                      </button>
                    ) : (
                      <>
                        <button
                          key="item-draft-btn"
                          type="button"
                          onClick={() => handleSaveItem(true)}
                          className="w-full sm:w-auto px-4 py-2 rounded-xl text-xs font-bold text-purple-700 bg-white border border-purple-300 hover:bg-purple-50 transition-colors shadow-sm cursor-pointer"
                        >
                          Save Draft
                        </button>
                        <button
                          key="item-submit-btn"
                          type="button"
                          onClick={() => handleSaveItem(false)}
                          className="w-full sm:w-auto px-5 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 transition-all shadow-md shadow-purple-500/20 active:scale-95 cursor-pointer"
                        >
                          Submit for Approval
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })()}

          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL 2: ADD FIELD – OPTIONAL DETAILS (Matching Screenshot 3)       */}
      {/* =================================================================== */}
      {isAddFieldsModalOpen && (
        <div 
          onClick={() => setIsAddFieldsModalOpen(false)} 
          className="fixed inset-0 z-[9999] bg-black/75 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto animate-backdrop"
          style={{ zIndex: 9999 }}
        >
          <div 
            onClick={(e) => e.stopPropagation()} 
            className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-full sm:max-w-2xl lg:max-w-4xl shadow-2xl border border-gray-100 overflow-hidden flex flex-col my-auto max-h-[92vh] sm:max-h-[88vh] animate-modal-pop relative"
            style={{ zIndex: 10000 }}
          >
            
            {/* Modal Header */}
            <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-700 flex items-center justify-center border border-purple-100">
                  <Plus className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-gray-900">Add Field – Optional Details</h2>
                  <p className="text-xs text-gray-500">Select the additional fields you want to include in this item.</p>
                </div>
              </div>

              <button
                onClick={() => setIsAddFieldsModalOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body: 6 Category Cards Grid */}
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-[70vh] overflow-y-auto bg-gray-50/50">
              {Object.entries(OPTIONAL_FIELDS_CONFIG).map(([catKey, cat]) => {
                const IconComponent = cat.icon;
                return (
                  <div key={catKey} className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm space-y-3">
                    
                    {/* Category Header */}
                    <div className="flex items-start gap-2.5 pb-2 border-b border-gray-100">
                      <div className="w-7 h-7 rounded-lg bg-purple-50 text-purple-700 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <IconComponent className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-gray-900">{cat.title}</h4>
                        <p className="text-[10px] text-gray-400">{cat.subtitle}</p>
                      </div>
                    </div>

                    {/* Field Checkboxes */}
                    <div className="space-y-2 pt-1">
                      {cat.fields.map(field => {
                        const isChecked = tempSelectedFieldIds.includes(field.id);
                        return (
                          <label
                            key={field.id}
                            className={`flex items-center gap-2.5 p-1.5 rounded-lg text-xs cursor-pointer transition-colors ${
                              isChecked ? 'bg-purple-50/60 text-purple-900 font-semibold' : 'text-gray-700 hover:bg-gray-50'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => handleToggleOptionalField(field.id)}
                              className="w-4 h-4 rounded text-purple-600 focus:ring-purple-500 border-gray-300 rounded-sm"
                            />
                            <span className="text-[11px] leading-tight">{field.label}</span>
                          </label>
                        );
                      })}
                    </div>

                  </div>
                );
              })}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between bg-white">
              <label className="flex items-center gap-2 text-xs font-bold text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  onChange={handleSelectAllOptionalFields}
                  checked={tempSelectedFieldIds.length > 20}
                  className="w-4 h-4 rounded text-purple-600 border-gray-300"
                />
                <span>Select All</span>
              </label>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddFieldsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-100 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleApplyOptionalFields}
                  className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 transition-all shadow-md active:scale-95 cursor-pointer"
                >
                  Add Selected Fields ({tempSelectedFieldIds.length})
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      
      {/* =================================================================== */}
      {/* MODAL 3: CREATE NEW BOM MODAL                                       */}
      {/* =================================================================== */}
      {isBomModalOpen && (
        <div onClick={() => setIsBomModalOpen(false)} className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto animate-backdrop">
          <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-full sm:max-w-2xl lg:max-w-3xl shadow-2xl border border-gray-100 overflow-hidden flex flex-col my-auto max-h-[92vh] sm:max-h-[88vh] animate-modal-pop">
            
            <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-white sticky top-0 z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-700 flex items-center justify-center border border-purple-100">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-bold text-gray-900">Create New BOM</h2>
                    <span className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 text-[10px] font-bold">
                      Draft
                    </span>
                  </div>
                  <p className="text-xs text-gray-500">Engineering / Bill of Materials</p>
                </div>
              </div>

              <button
                onClick={() => setIsBomModalOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
              
              {/* Basic BOM Header Info */}
              <div className="p-5 rounded-2xl bg-purple-50/40 border border-purple-100/70 space-y-4">
                <div className="flex items-center gap-2 text-purple-900 font-bold text-xs pb-1 border-b border-purple-200/50">
                  <Info className="w-4 h-4 text-purple-600" />
                  <span>BOM Header Information</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-[11px] font-bold text-gray-700">BOM Number *</label>
                      <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md border border-purple-100">
                        Editable
                      </span>
                    </div>
                    <input
                      type="text"
                      value={bomForm.bomNumber ?? ''}
                      onChange={(e) => setBomForm({ ...bomForm, bomNumber: e.target.value })}
                      placeholder="e.g. BOM-0071"
                      className="w-full px-3 py-2 bg-white text-gray-900 rounded-xl text-xs border border-gray-200 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 mb-1">Product Model *</label>
                    <FreeTextSelectInput
                      ariaLabel="Product Model"
                      value={bomForm.productModel ?? ''}
                      onChange={(val) => setBomForm((prev) => syncFormForSelectedModel(prev, val))}
                      options={bomModelOptions.map((m) => ({
                        value: m,
                        label: `Model ${m}`,
                        sublabel: `${getItemsForModel(m, items).length} items mapped`
                      }))}
                      placeholder="Select or type Model (e.g. 1575)"
                      emptyText="Custom model — type freely"
                      inputClassName="font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 mb-1">Revision</label>
                    <input
                      type="text"
                      value={bomForm.revision ?? ''}
                      onChange={(e) => setBomForm({ ...bomForm, revision: e.target.value })}
                      placeholder="e.g. Rev 1.0"
                      className="w-full px-3 py-2 bg-white rounded-xl text-xs border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-bold text-gray-700 mb-1">
                      Parent Item Code * {bomForm.productModel ? `(Model ${bomForm.productModel})` : ''}
                    </label>
                    <FreeTextSelectInput
                      ariaLabel="Parent Item Code"
                      value={bomForm.parentItemCode ?? ''}
                      onChange={(val) => setBomForm({ ...bomForm, parentItemCode: val })}
                      options={createBomParentOptions.map((i) => ({
                        value: i.code || i.item_code || '',
                        label: `${i.code || i.item_code} — ${i.name || i.item_name}`,
                        sublabel: i.type || i.category || ''
                      }))}
                      placeholder={bomForm.productModel ? `Select or type ${bomForm.productModel} parent item...` : 'Select or type parent item code...'}
                      emptyText={bomForm.productModel ? `No parent items mapped to ${bomForm.productModel} — type freely` : 'Type parent item freely'}
                      inputClassName="font-mono font-semibold"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 mb-1">Base Qty *</label>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={bomForm.baseQuantity ?? ''}
                      onChange={(e) => setBomForm({ ...bomForm, baseQuantity: e.target.value })}
                      placeholder="1"
                      className="w-full px-3 py-2 bg-white rounded-xl text-xs font-mono font-bold border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 mb-1">Base UOM *</label>
                    <FreeTextSelectInput
                      ariaLabel="Base UOM"
                      value={bomForm.uom ?? ''}
                      onChange={(val) => setBomForm({ ...bomForm, uom: val })}
                      options={UOM_SUGGESTIONS}
                      placeholder="Nos"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 mb-1">Effective From *</label>
                    {renderFreeTextDateField({
                      value: bomForm.effectiveFrom ?? '',
                      onChange: (val) => setBomForm({ ...bomForm, effectiveFrom: val }),
                      placeholder: 'YYYY-MM-DD'
                    })}
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 mb-1">Effective To</label>
                    {renderFreeTextDateField({
                      value: bomForm.effectiveTo ?? '',
                      onChange: (val) => setBomForm({ ...bomForm, effectiveTo: val }),
                      placeholder: 'YYYY-MM-DD'
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">BOM Description</label>
                  <input
                    type="text"
                    value={bomForm.description ?? ''}
                    onChange={(e) => setBomForm({ ...bomForm, description: e.target.value })}
                    placeholder="Enter BOM assembly description"
                    className="w-full px-3 py-2 bg-white rounded-xl text-xs border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              </div>

              {/* Components Table inside BOM (Model-filtered + Free text) */}
              {renderBomComponentsEditor({
                form: bomForm,
                setForm: setBomForm,
                componentOptions: createBomComponentOptions
              })}

              {/* SECTION: Additional Information (Dynamic Optional BOM Fields matching Screenshot 4 & 5) */}
              <div className="p-5 rounded-2xl bg-white border border-gray-200/80 space-y-4">
                <div className="flex items-center justify-between pb-1 border-b border-gray-100">
                  <div className="flex items-center gap-2 text-gray-800 font-bold text-xs">
                    <Plus className="w-4 h-4 text-purple-600" />
                    <span>Additional Information</span>
                  </div>
                  <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md">
                    Optional
                  </span>
                </div>

                {/* Add Field Button Container (Dashed box matching screenshot 4) */}
                <div className="p-4 border-2 border-dashed border-purple-200/80 rounded-2xl bg-purple-50/20 text-center space-y-2">
                  <button
                    type="button"
                    onClick={handleOpenAddBomFields}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white text-purple-700 font-bold text-xs border border-purple-200 hover:bg-purple-50 shadow-sm transition-all cursor-pointer active:scale-95"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Field</span>
                  </button>
                  <p className="text-[11px] text-gray-500">
                    Optional fields will appear here when selected. Users can remove optional fields before saving.
                  </p>
                </div>

                {/* Display rendered optional BOM field inputs */}
                {selectedBomOptionalFieldIds.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    {selectedBomOptionalFieldIds.map(fId => {
                      let fieldMeta = null;
                      Object.values(OPTIONAL_BOM_FIELDS_CONFIG).forEach(cat => {
                        const found = cat.fields.find(f => f.id === fId);
                        if (found) fieldMeta = found;
                      });

                      if (!fieldMeta) return null;

                      return (
                        <div key={fId} className="relative p-3 rounded-xl bg-gray-50 border border-gray-200">
                          <div className="flex items-center justify-between mb-1">
                            <label className="text-[11px] font-bold text-gray-700">{fieldMeta.label}</label>
                            <button
                              type="button"
                              onClick={() => handleRemoveBomOptionalField(fId)}
                              title="Remove field"
                              className="text-gray-400 hover:text-red-500 p-0.5 cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          {fieldMeta.type === 'select' ? (
                            <FreeTextSelectInput
                              value={bomForm.optionalValues?.[fId] ?? ''}
                              onChange={(val) => setBomForm({
                                ...bomForm,
                                optionalValues: { ...(bomForm.optionalValues || {}), [fId]: val }
                              })}
                              options={fieldMeta.options || []}
                              placeholder={`Type or pick ${fieldMeta.label}`}
                              inputClassName="px-2.5 py-1.5 rounded-lg"
                            />
                          ) : fieldMeta.id === 'effectiveFrom' ? (
                            <div className="space-y-1">
                              {renderFreeTextDateField({
                                value: bomForm.optionalValues?.effectiveFrom ?? todayIso,
                                min: todayIso,
                                onChange: (newFrom) => {
                                  const currentTo = bomForm.optionalValues?.effectiveTo;
                                  const updated = { ...(bomForm.optionalValues || {}), effectiveFrom: newFrom };
                                  if (currentTo && newFrom && /^\d{4}-\d{2}-\d{2}$/.test(newFrom) && currentTo < newFrom) {
                                    updated.effectiveTo = newFrom;
                                  }
                                  setBomForm({ ...bomForm, optionalValues: updated });
                                },
                                inputClassName: 'px-2.5 py-1.5 rounded-lg'
                              })}
                              <span className="block text-[10px] text-purple-700 font-medium">Free text YYYY-MM-DD or pick date</span>
                            </div>
                          ) : fieldMeta.id === 'effectiveTo' ? (
                            <div className="space-y-1">
                              {renderFreeTextDateField({
                                value: bomForm.optionalValues?.effectiveTo ?? '',
                                min: bomForm.optionalValues?.effectiveFrom || todayIso,
                                onChange: (val) => setBomForm({
                                  ...bomForm,
                                  optionalValues: { ...(bomForm.optionalValues || {}), effectiveTo: val }
                                }),
                                inputClassName: 'px-2.5 py-1.5 rounded-lg'
                              })}
                              <span className="block text-[10px] text-purple-700 font-medium">Must be on or after Effective From</span>
                            </div>
                          ) : fieldMeta.id === 'scrapPercentage' || fieldMeta.id === 'lossTolerance' ? (
                            <div className="space-y-1">
                              <input
                                type="text"
                                inputMode="decimal"
                                value={bomForm.optionalValues?.[fId] ?? ''}
                                onChange={(e) => setBomForm({
                                  ...bomForm,
                                  optionalValues: { ...(bomForm.optionalValues || {}), [fId]: e.target.value }
                                })}
                                placeholder="0 to 100%"
                                className="w-full px-2.5 py-1.5 bg-white rounded-lg text-xs border border-gray-200 focus:outline-none focus:ring-1 focus:ring-purple-500"
                              />
                              <span className="block text-[10px] text-gray-500">Allowed range: 0% – 100%</span>
                            </div>
                          ) : fieldMeta.id === 'hsnCode' ? (
                            <div className="space-y-1">
                              <input
                                type="text"
                                value={bomForm.optionalValues?.[fId] ?? ''}
                                onChange={(e) => setBomForm({
                                  ...bomForm,
                                  optionalValues: { ...(bomForm.optionalValues || {}), [fId]: e.target.value }
                                })}
                                placeholder="e.g. 841370"
                                className="w-full px-2.5 py-1.5 bg-white rounded-lg text-xs font-mono border border-gray-200 focus:outline-none focus:ring-1 focus:ring-purple-500"
                              />
                              <span className="block text-[10px] text-purple-700 font-medium">✓ 4, 6, or 8 numeric digits</span>
                            </div>
                          ) : (
                            <input
                              type={fieldMeta.type === 'number' ? 'text' : fieldMeta.type}
                              inputMode={fieldMeta.inputMode}
                              value={bomForm.optionalValues?.[fId] ?? ''}
                              onChange={(e) => setBomForm({
                                ...bomForm,
                                optionalValues: { ...(bomForm.optionalValues || {}), [fId]: e.target.value }
                              })}
                              placeholder={fieldMeta.placeholder}
                              className="w-full px-2.5 py-1.5 bg-white rounded-lg text-xs border border-gray-200 focus:outline-none focus:ring-1 focus:ring-purple-500"
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

            </div>

            <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-end gap-3 bg-gray-50/50">
              <button
                type="button"
                onClick={() => setIsBomModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-100"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() => handleSaveBom(true)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-purple-700 bg-white border border-purple-300 hover:bg-purple-50"
              >
                Save Draft
              </button>

              <button
                type="button"
                onClick={() => handleSaveBom(false)}
                className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700"
              >
                Submit for Approval
              </button>
            </div>

          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL: ADD BOM FIELD – OPTIONAL DETAILS (Matching Screenshot 5)     */}
      {/* =================================================================== */}
      {isAddBomFieldsModalOpen && (
        <div 
          onClick={() => setIsAddBomFieldsModalOpen(false)} 
          className="fixed inset-0 z-[9999] bg-black/75 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto animate-backdrop"
          style={{ zIndex: 9999 }}
        >
          <div 
            onClick={(e) => e.stopPropagation()} 
            className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-full sm:max-w-2xl lg:max-w-4xl shadow-2xl border border-gray-100 overflow-hidden flex flex-col my-auto max-h-[92vh] sm:max-h-[88vh] animate-modal-pop relative"
            style={{ zIndex: 10000 }}
          >
            
            {/* Modal Header */}
            <div className="px-4 sm:px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-white shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-700 flex items-center justify-center border border-purple-100">
                  <Plus className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-gray-900">Add Field – Optional Details</h2>
                  <p className="text-xs text-gray-500">Select the additional fields you want to include in this BOM.</p>
                </div>
              </div>

              <button
                onClick={() => setIsAddBomFieldsModalOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
              
              {/* Search Bar for BOM fields */}
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={bomFieldSearchQuery}
                  onChange={(e) => setBomFieldSearchQuery(e.target.value)}
                  placeholder="Search fields..."
                  className="w-full pl-9 pr-4 py-2 bg-gray-50 rounded-xl text-xs border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                />
              </div>

              {/* 4 Categorized Columns / Cards Grid (Matching Screenshot 5) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(OPTIONAL_BOM_FIELDS_CONFIG).map(([catKey, cat]) => {
                  const Icon = cat.icon;
                  const filteredFields = cat.fields.filter(f => 
                    !bomFieldSearchQuery || 
                    f.label.toLowerCase().includes(bomFieldSearchQuery.toLowerCase())
                  );

                  if (filteredFields.length === 0) return null;

                  return (
                    <div key={catKey} className="p-4 rounded-2xl bg-gray-50/70 border border-gray-200/70 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-2 pb-2 border-b border-gray-200/50">
                          <div className="w-7 h-7 rounded-lg bg-white shadow-2xs flex items-center justify-center text-purple-700">
                            <Icon className="w-3.5 h-3.5" />
                          </div>
                          <div>
                            <h4 className="text-xs font-bold text-gray-800">{cat.title}</h4>
                            <p className="text-[10px] text-gray-400">{cat.subtitle}</p>
                          </div>
                        </div>

                        <div className="mt-3 space-y-2">
                          {filteredFields.map(field => {
                            const isChecked = tempSelectedBomFieldIds.includes(field.id);
                            return (
                              <label
                                key={field.id}
                                className="flex items-center gap-2 text-xs text-gray-700 hover:text-gray-900 cursor-pointer select-none"
                              >
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={() => handleToggleBomOptionalField(field.id)}
                                  className="w-4 h-4 rounded text-purple-600 focus:ring-purple-500 border-gray-300 cursor-pointer"
                                />
                                <span>{field.label}</span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

            </div>

            {/* Modal Footer with Select All & Actions */}
            <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between bg-gray-50/50">
              <label className="flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  onChange={handleSelectAllBomOptionalFields}
                  checked={tempSelectedBomFieldIds.length > 15}
                  className="w-4 h-4 rounded text-purple-600 focus:ring-purple-500 border-gray-300 cursor-pointer"
                />
                <span>Select All</span>
              </label>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddBomFieldsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleApplyBomOptionalFields}
                  className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 shadow-md shadow-purple-500/20 active:scale-95 transition-all cursor-pointer"
                >
                  Add Selected Fields ({tempSelectedBomFieldIds.length})
                </button>
              </div>
            </div>

          </div>
        </div>
      )}


      {/* =================================================================== */}
      {/* MODAL 4: REJECTION REASON MODAL                                     */}
      {/* =================================================================== */}
      {rejectModalData && (
        <div onClick={() => setRejectModalData(null)} className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-backdrop">
          <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-3xl w-full max-w-md p-6 shadow-2xl border border-gray-100 space-y-4 my-auto animate-modal-pop">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-gray-900">Return for Revision</h3>
                <p className="text-xs text-gray-500">{rejectModalData.code}</p>
              </div>
            </div>

            <p className="text-xs text-gray-600">
              Provide feedback to the Engineering Creator describing what specifications or details must be corrected.
            </p>

            <textarea
              rows={3}
              value={rejectionReasonInput}
              onChange={(e) => setRejectionReasonInput(e.target.value)}
              placeholder="e.g. Drawing revision mismatch, verify HSN code or material grade..."
              className="w-full p-3 bg-gray-50 rounded-xl text-xs border border-gray-200 focus:outline-none focus:ring-2 focus:ring-rose-500"
            />

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setRejectModalData(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmReject}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700"
              >
                Reject & Send Back
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* DRAWER / MODAL: VIEW ITEM DETAILS (Form-Style Layout matching Image 2) */}
      {/* =================================================================== */}
      {viewDetailItem && (
        <div onClick={() => setViewDetailItem(null)} className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto animate-backdrop">
          <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-full sm:max-w-2xl lg:max-w-3xl shadow-2xl border border-gray-100 overflow-hidden flex flex-col my-auto max-h-[92vh] sm:max-h-[88vh] animate-modal-pop">
            
            {/* Modal Header */}
            <div className="px-4 sm:px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-white shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-700 flex items-center justify-center border border-purple-100">
                  <Boxes className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-bold text-gray-900">{viewDetailItem.code || viewDetailItem.item_code}</h2>
                    <StatusBadge status={viewDetailItem.status || 'APPROVED'} />
                  </div>
                  <p className="text-xs text-gray-500">{viewDetailItem.name || viewDetailItem.item_name}</p>
                </div>
              </div>

              <button
                onClick={() => setViewDetailItem(null)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body: Form-Style Layout */}
            <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
              
              {/* Rejection Alert if Rejected */}
              {viewDetailItem.status === 'REJECTED' && viewDetailItem.rejectionReason && (
                <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-900 flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block">Rejection Feedback from Manager:</span>
                    <p className="mt-0.5">{viewDetailItem.rejectionReason}</p>
                  </div>
                </div>
              )}

              {/* SECTION 1: Basic Information (Form Fields Layout) */}
              <div className="p-5 rounded-2xl bg-purple-50/40 border border-purple-100/70 space-y-4">
                <div className="flex items-center gap-2 text-purple-900 font-bold text-xs pb-1 border-b border-purple-200/50">
                  <Info className="w-4 h-4 text-purple-600" />
                  <span>Basic Information</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 mb-1">Item Code</label>
                    <div className="p-2.5 rounded-xl bg-white border border-gray-200 font-mono font-bold text-xs text-purple-950 flex items-center justify-between">
                      <span>{viewDetailItem.code || viewDetailItem.item_code}</span>
                      <Barcode className="w-4 h-4 text-gray-400" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 mb-1">Item Name</label>
                    <div className="p-2.5 rounded-xl bg-white border border-gray-200 font-semibold text-xs text-gray-900">
                      {viewDetailItem.name || viewDetailItem.item_name}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-500 mb-1">Description</label>
                  <div className="p-2.5 rounded-xl bg-white border border-gray-200 text-xs text-gray-700 min-h-[48px]">
                    {viewDetailItem.description || 'No description provided.'}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 mb-1">Item Type</label>
                    <div className="p-2.5 rounded-xl bg-white border border-gray-200 text-xs font-medium text-gray-800">
                      {viewDetailItem.type || viewDetailItem.item_type || 'Component'}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 mb-1">Category</label>
                    <div className="p-2.5 rounded-xl bg-white border border-gray-200 text-xs font-medium text-gray-800">
                      {viewDetailItem.category || viewDetailItem.item_category || 'Mechanical'}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 mb-1">Stock UOM</label>
                    <div className="p-2.5 rounded-xl bg-white border border-gray-200 text-xs font-medium text-gray-800">
                      {viewDetailItem.uom || viewDetailItem.stock_uom || 'Nos'}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 mb-1">Make or Buy</label>
                    <div className="p-2.5 rounded-xl bg-white border border-gray-200 text-xs font-medium text-gray-800">
                      {viewDetailItem.makeOrBuy || 'Buy'}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 mb-1">QC Required</label>
                    <div className="p-2.5 rounded-xl bg-white border border-gray-200 text-xs font-medium text-gray-800">
                      {viewDetailItem.qcRequired !== false ? 'Yes (Mandatory Quality Inspection)' : 'No'}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 mb-1">Standard Cost (₹)</label>
                    <div className="p-2.5 rounded-xl bg-white border border-gray-200 font-mono font-bold text-xs text-gray-900">
                      ₹ {(viewDetailItem.standardCost || viewDetailItem.purchase_price || 0).toLocaleString('en-IN')}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 mb-1">Product Family</label>
                    <div className="p-2.5 rounded-xl bg-white border border-gray-200 text-xs font-medium text-gray-800">
                      {viewDetailItem.productFamily || viewDetailItem.product_family || 'Process Pump'}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 mb-1">Product Model</label>
                    <div className="p-2.5 rounded-xl bg-white border border-gray-200 text-xs font-mono font-bold text-purple-900">
                      {viewDetailItem.productModel || viewDetailItem.product_model || 'FAPP'}
                    </div>
                  </div>
                </div>
              </div>

              {/* ITEM TRACEABILITY DETAILS CARD */}
              {(() => {
                const detailTraceable = viewDetailItem.isTraceable !== undefined
                  ? Boolean(viewDetailItem.isTraceable)
                  : Boolean(viewDetailItem.itemTraceability || viewDetailItem.trackingLevel === 'Serial' || viewDetailItem.trackingType === 'INDIVIDUAL' || viewDetailItem.trackingType === 'LOT');
                return (
              <div className={`p-5 rounded-2xl border ${
                detailTraceable
                  ? 'bg-amber-50/50 border-amber-200'
                  : 'bg-gray-50 border-gray-200'
              } space-y-3`}>
                <div className="flex items-center justify-between pb-1 border-b border-gray-200/60">
                  <div className="flex items-center gap-2">
                    <QrCode className={`w-4 h-4 ${
                      detailTraceable
                        ? 'text-amber-600'
                        : 'text-gray-400'
                    }`} />
                    <span className="text-xs font-bold text-gray-900">Item Traceability Governance</span>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                    detailTraceable
                      ? 'bg-amber-100 text-amber-900 border border-amber-300'
                      : 'bg-gray-200 text-gray-600'
                  }`}>
                    {detailTraceable
                      ? 'Yes — Traceability Active'
                      : 'No — Standard Inventory'}
                  </span>
                </div>

                {detailTraceable ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-xs">
                    <div>
                      <span className="text-[10px] text-gray-500 font-bold block">Tracking Mode</span>
                      <span className="font-semibold text-gray-800">{viewDetailItem.traceabilityMode || viewDetailItem.trackingType || 'INDIVIDUAL (Serialized)'}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-gray-500 font-bold block">Serial Prefix</span>
                      <span className="font-mono font-bold text-amber-900">{viewDetailItem.serialPrefix || 'Auto-assigned'}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-gray-500 font-bold block">Marking Method</span>
                      <span className="font-medium text-gray-700">{viewDetailItem.markingMethod || 'Laser DPM & QR Code'}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-gray-500 font-bold block">Checkpoints</span>
                      <span className="font-medium text-gray-700">{viewDetailItem.traceabilityCheckpoint || 'All Production Stages'}</span>
                    </div>
                    <div className="sm:col-span-2 pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          setTraceSerial(viewDetailItem.code || viewDetailItem.item_code);
                          setTraceModalOpen(true);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-xs transition-all cursor-pointer"
                      >
                        <QrCode className="w-3.5 h-3.5" />
                        <span>Trace in Traceability Explorer →</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-[11px] text-gray-500">
                    This item is configured for standard quantity stocking without serial / lot genealogy tracking.
                  </p>
                )}
              </div>
              ); })()}

              {/* SECTION 2: Configured Additional Information (Optional Form Fields) */}
              <div className="p-5 rounded-2xl bg-white border border-gray-200/80 space-y-4">
                <div className="flex items-center justify-between pb-1 border-b border-gray-100">
                  <div className="flex items-center gap-2 text-gray-800 font-bold text-xs">
                    <Layers className="w-4 h-4 text-purple-600" />
                    <span>Configured Additional Details</span>
                  </div>
                  <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md">
                    Form Specifications
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Drawing & Spec */}
                  {(viewDetailItem.drawingNumber || viewDetailItem.drawing_no || viewDetailItem.optionalValues?.drawingNumber) && (
                    <div className="p-3 rounded-xl bg-gray-50 border border-gray-200">
                      <span className="text-[10px] text-gray-500 font-bold block">Drawing Number & Revision</span>
                      <span className="font-mono font-bold text-xs text-gray-900">
                        {viewDetailItem.drawingNumber || viewDetailItem.drawing_no || viewDetailItem.optionalValues?.drawingNumber}
                        {(viewDetailItem.drawingRevision || viewDetailItem.optionalValues?.drawingRevision) && ` (${viewDetailItem.drawingRevision || viewDetailItem.optionalValues?.drawingRevision})`}
                      </span>
                    </div>
                  )}

                  {(viewDetailItem.technicalSpecification || viewDetailItem.specification || viewDetailItem.optionalValues?.technicalSpecification) && (
                    <div className="p-3 rounded-xl bg-gray-50 border border-gray-200">
                      <span className="text-[10px] text-gray-500 font-bold block">Technical Specification</span>
                      <span className="text-xs font-medium text-gray-900">
                        {viewDetailItem.technicalSpecification || viewDetailItem.specification || viewDetailItem.optionalValues?.technicalSpecification}
                      </span>
                    </div>
                  )}

                  {/* Purchase & Supplier */}
                  {(viewDetailItem.hsnCode || viewDetailItem.hsn_code || viewDetailItem.optionalValues?.hsnCode) && (
                    <div className="p-3 rounded-xl bg-gray-50 border border-gray-200">
                      <span className="text-[10px] text-gray-500 font-bold block">HSN Code</span>
                      <span className="font-mono text-xs font-bold text-gray-800">
                        {viewDetailItem.hsnCode || viewDetailItem.hsn_code || viewDetailItem.optionalValues?.hsnCode}
                      </span>
                    </div>
                  )}

                  {(viewDetailItem.preferredSupplier || viewDetailItem.preferred_supplier || viewDetailItem.optionalValues?.preferredSupplier) && (
                    <div className="p-3 rounded-xl bg-gray-50 border border-gray-200">
                      <span className="text-[10px] text-gray-500 font-bold block">Preferred Supplier</span>
                      <span className="text-xs font-bold text-gray-800">
                        {viewDetailItem.preferredSupplier || viewDetailItem.preferred_supplier || viewDetailItem.optionalValues?.preferredSupplier}
                      </span>
                    </div>
                  )}

                  {(viewDetailItem.leadTimeDays || viewDetailItem.lead_time_days || viewDetailItem.optionalValues?.leadTimeDays) && (
                    <div className="p-3 rounded-xl bg-gray-50 border border-gray-200">
                      <span className="text-[10px] text-gray-500 font-bold block">Procurement Lead Time</span>
                      <span className="text-xs font-bold text-gray-800">
                        {viewDetailItem.leadTimeDays || viewDetailItem.lead_time_days || viewDetailItem.optionalValues?.leadTimeDays} Days
                      </span>
                    </div>
                  )}

                  {/* Stock & Storage */}
                  {(viewDetailItem.minimumStock || viewDetailItem.optionalValues?.minimumStock) && (
                    <div className="p-3 rounded-xl bg-gray-50 border border-gray-200">
                      <span className="text-[10px] text-gray-500 font-bold block">Min / Max Stock Level</span>
                      <span className="text-xs font-medium text-gray-800">
                        Min: {viewDetailItem.minimumStock || viewDetailItem.optionalValues?.minimumStock} | Max: {viewDetailItem.maximumStock || viewDetailItem.optionalValues?.maximumStock || 100}
                      </span>
                    </div>
                  )}

                  {(viewDetailItem.defaultRack || viewDetailItem.optionalValues?.defaultRack) && (
                    <div className="p-3 rounded-xl bg-gray-50 border border-gray-200">
                      <span className="text-[10px] text-gray-500 font-bold block">Default Storage Location</span>
                      <span className="text-xs font-medium text-gray-800">
                        Rack: {viewDetailItem.defaultRack || viewDetailItem.optionalValues?.defaultRack} | Bin: {viewDetailItem.defaultBin || viewDetailItem.optionalValues?.defaultBin || 'BIN-01'}
                      </span>
                    </div>
                  )}

                  {/* Identification */}
                  {(viewDetailItem.serialPrefix || viewDetailItem.optionalValues?.serialPrefix) && (
                    <div className="p-3 rounded-xl bg-gray-50 border border-gray-200">
                      <span className="text-[10px] text-gray-500 font-bold block">Serial Prefix & Marking</span>
                      <span className="text-xs font-medium text-gray-800">
                        Prefix: {viewDetailItem.serialPrefix || viewDetailItem.optionalValues?.serialPrefix} | Stage: {viewDetailItem.markingStage || viewDetailItem.optionalValues?.markingStage || 'Laser DPM'}
                      </span>
                    </div>
                  )}

                  {/* Quality Inspection */}
                  {(viewDetailItem.inspectionType || viewDetailItem.optionalValues?.inspectionType) && (
                    <div className="p-3 rounded-xl bg-gray-50 border border-gray-200">
                      <span className="text-[10px] text-gray-500 font-bold block">Inspection Method & Plan</span>
                      <span className="text-xs font-medium text-gray-800">
                        {viewDetailItem.inspectionType || viewDetailItem.optionalValues?.inspectionType} ({viewDetailItem.samplingPlan || viewDetailItem.optionalValues?.samplingPlan || '100% CMM'})
                      </span>
                    </div>
                  )}

                  {/* Cost & Valuation */}
                  {(viewDetailItem.valuationMethod || viewDetailItem.optionalValues?.valuationMethod) && (
                    <div className="p-3 rounded-xl bg-gray-50 border border-gray-200">
                      <span className="text-[10px] text-gray-500 font-bold block">Valuation & Shelf Life</span>
                      <span className="text-xs font-medium text-gray-800">
                        {viewDetailItem.valuationMethod || viewDetailItem.optionalValues?.valuationMethod} | {viewDetailItem.shelfLifeDays || viewDetailItem.optionalValues?.shelfLifeDays || 365} Days
                      </span>
                    </div>
                  )}

                  {/* Additional Remarks */}
                  {(viewDetailItem.additionalRemarks || viewDetailItem.optionalValues?.additionalRemarks) && (
                    <div className="col-span-1 sm:col-span-2 p-3 rounded-xl bg-gray-50 border border-gray-200">
                      <span className="text-[10px] text-gray-500 font-bold block">Additional Technical Remarks</span>
                      <span className="text-xs font-medium text-gray-800">
                        {viewDetailItem.additionalRemarks || viewDetailItem.optionalValues?.additionalRemarks}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* SECTION 3: Maker-Checker Governance & Audit */}
              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 text-xs text-gray-600 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div>
                  <span className="font-bold text-gray-800 block">Maker-Checker Audit Trail</span>
                  <span>Created by: <strong>{viewDetailItem.createdBy || 'Engineering Creator'}</strong> on {viewDetailItem.createdAt ? new Date(viewDetailItem.createdAt).toLocaleDateString('en-IN') : '16 Nov 2026'}</span>
                </div>
                {viewDetailItem.approvedBy && (
                  <div className="text-right">
                    <span className="text-emerald-700 font-bold block">✓ Approved</span>
                    <span className="text-[11px] text-gray-500">By {viewDetailItem.approvedBy} on {viewDetailItem.approvedAt ? new Date(viewDetailItem.approvedAt).toLocaleDateString('en-IN') : '16 Nov 2026'}</span>
                  </div>
                )}
              </div>

            </div>

            {/* Modal Footer Actions */}
            <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between bg-gray-50/50">
              <div className="flex items-center gap-2">
                {/* If DRAFT and Creator -> Can submit directly from view form */}
                {viewDetailItem.status === 'DRAFT' && isCreator && (
                  <button
                    type="button"
                    onClick={() => {
                      submitItemForApproval(viewDetailItem.id);
                      setViewDetailItem({ ...viewDetailItem, status: 'PENDING_APPROVAL' });
                      setFeedback({ type: 'success', message: `Item ${viewDetailItem.code || viewDetailItem.item_code} submitted for Manager approval.` });
                    }}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm active:scale-95 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Submit for Approval</span>
                  </button>
                )}

                {/* If PENDING and Manager -> Can Approve / Reject right from view form */}
                {viewDetailItem.status === 'PENDING_APPROVAL' && isManager && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        handleApproveItem(viewDetailItem);
                        setViewDetailItem({ ...viewDetailItem, status: 'APPROVED' });
                      }}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm active:scale-95 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Approve Item</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleOpenRejectItem(viewDetailItem);
                        setViewDetailItem(null);
                      }}
                      className="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Reject Item</span>
                    </button>
                  </>
                )}

                {/* Manager Edit button */}
                {isManager && (
                  <button
                    type="button"
                    onClick={() => {
                      const itm = viewDetailItem;
                      setViewDetailItem(null);
                      handleOpenEditItem(itm);
                    }}
                    className="px-3 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit Specifications</span>
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setViewDetailItem(null)}
                className="px-5 py-2 rounded-xl bg-gray-900 text-white font-bold text-xs hover:bg-black transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* DRAWER / MODAL: VIEW BOM (Form-Style Layout matching Image 2)      */}
      {/* =================================================================== */}
      {viewDetailBom && (
        <div onClick={() => setViewDetailBom(null)} className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto animate-backdrop">
          <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-full sm:max-w-2xl lg:max-w-3xl shadow-2xl border border-gray-100 overflow-hidden flex flex-col my-auto max-h-[92vh] sm:max-h-[88vh] animate-modal-pop">
            
            {/* Header */}
            <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-white sticky top-0 z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-700 flex items-center justify-center border border-purple-100">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-bold text-gray-900">{viewDetailBom.bomNumber}</h2>
                    <StatusBadge status={viewDetailBom.status || 'APPROVED'} />
                  </div>
                  <p className="text-xs text-gray-500">{viewDetailBom.productModel} - {viewDetailBom.description}</p>
                </div>
              </div>

              <button
                onClick={() => setViewDetailBom(null)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
              
              {viewDetailBom.status === 'REJECTED' && viewDetailBom.rejectionReason && (
                <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-900 flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block">Rejection Feedback from Manager:</span>
                    <p className="mt-0.5">{viewDetailBom.rejectionReason}</p>
                  </div>
                </div>
              )}

              {/* Section 1: BOM Header Information */}
              <div className="p-5 rounded-2xl bg-purple-50/40 border border-purple-100/70 space-y-4">
                <div className="flex items-center gap-2 text-purple-900 font-bold text-xs pb-1 border-b border-purple-200/50">
                  <Info className="w-4 h-4 text-purple-600" />
                  <span>BOM Header Information</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 mb-1">BOM Number</label>
                    <div className="p-2.5 rounded-xl bg-white border border-gray-200 font-mono font-bold text-xs text-purple-900">
                      {viewDetailBom.bomNumber}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 mb-1">Product Model</label>
                    <div className="p-2.5 rounded-xl bg-white border border-gray-200 font-bold text-xs text-gray-900">
                      {viewDetailBom.productModel}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 mb-1">Revision</label>
                    <div className="p-2.5 rounded-xl bg-white border border-gray-200 text-xs text-gray-800">
                      {viewDetailBom.revision || 'Rev 1.0'}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-bold text-gray-500 mb-1">BOM Description</label>
                    <div className="p-2.5 rounded-xl bg-white border border-gray-200 text-xs text-gray-800">
                      {viewDetailBom.description || 'Full Assembly BOM'}
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-gray-500 mb-1">Base Quantity & Unit</label>
                    <div className="p-2.5 rounded-xl bg-white border border-gray-200 text-xs font-semibold text-gray-800">
                      {viewDetailBom.baseQuantity || 1} {viewDetailBom.uom || 'Nos'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Section 2: Components Table */}
              <div className="p-5 rounded-2xl bg-white border border-gray-200/80 space-y-3">
                <div className="flex items-center justify-between pb-1 border-b border-gray-100">
                  <h4 className="text-xs font-bold text-gray-800">BOM Components ({viewDetailBom.components?.length || 0})</h4>
                  <span className="text-[10px] font-semibold text-gray-500">Sub-components specification</span>
                </div>

                <div className="space-y-2 max-h-72 overflow-y-auto">
                  {viewDetailBom.components?.map((c, i) => (
                    <div key={i} className="p-3 rounded-xl bg-gray-50 border border-gray-200 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-mono font-bold text-purple-900">{c.itemCode}</span>
                        <p className="text-gray-700 font-semibold mt-0.5">{c.itemName}</p>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-gray-900">{c.quantity} {c.uom}</span>
                        {c.scrapPercentage > 0 && (
                          <p className="text-[10px] text-gray-400">+{c.scrapPercentage}% scrap</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Section 2.5: Additional BOM Specifications (Configured Optional Fields) */}
              {viewDetailBom.optionalValues && Object.keys(viewDetailBom.optionalValues).length > 0 && (
                <div className="p-5 rounded-2xl bg-white border border-gray-200/80 space-y-3">
                  <div className="flex items-center justify-between pb-1 border-b border-gray-100">
                    <h4 className="text-xs font-bold text-gray-800">Additional BOM Specifications</h4>
                    <span className="text-[10px] font-semibold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md">Configured</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {Object.entries(viewDetailBom.optionalValues).map(([key, val]) => {
                      if (!val) return null;
                      let label = key;
                      Object.values(OPTIONAL_BOM_FIELDS_CONFIG).forEach(cat => {
                        const f = cat.fields.find(field => field.id === key);
                        if (f) label = f.label;
                      });
                      return (
                        <div key={key} className="p-3 rounded-xl bg-gray-50 border border-gray-100">
                          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">{label}</label>
                          <div className="text-xs font-semibold text-gray-800 mt-0.5">{String(val)}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Section 3: Governance & Audit */}
              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 text-xs text-gray-600 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div>
                  <span className="font-bold text-gray-800 block">BOM Governance Trail</span>
                  <span>Created by: <strong>{viewDetailBom.createdBy || 'Engineering Creator'}</strong> on {viewDetailBom.createdAt ? new Date(viewDetailBom.createdAt).toLocaleDateString('en-IN') : '16 Nov 2026'}</span>
                </div>
                {viewDetailBom.approvedBy && (
                  <div className="text-right">
                    <span className="text-emerald-700 font-bold block">✓ Approved</span>
                    <span className="text-[11px] text-gray-500">By {viewDetailBom.approvedBy} on {viewDetailBom.approvedAt ? new Date(viewDetailBom.approvedAt).toLocaleDateString('en-IN') : '16 Nov 2026'}</span>
                  </div>
                )}
              </div>

            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between bg-gray-50/50">
              <div className="flex items-center gap-2">
                {viewDetailBom.status === 'DRAFT' && isCreator && (
                  <button
                    type="button"
                    onClick={() => {
                      submitBOMForApproval(viewDetailBom.id);
                      setViewDetailBom({ ...viewDetailBom, status: 'PENDING_APPROVAL' });
                      setFeedback({ type: 'success', message: `BOM ${viewDetailBom.bomNumber} submitted for Manager approval.` });
                    }}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm active:scale-95 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Submit for Approval</span>
                  </button>
                )}

                {viewDetailBom.status === 'PENDING_APPROVAL' && isManager && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        handleApproveBOM(viewDetailBom);
                        setViewDetailBom({ ...viewDetailBom, status: 'APPROVED' });
                      }}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm active:scale-95 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Approve BOM</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleOpenRejectBom(viewDetailBom);
                        setViewDetailBom(null);
                      }}
                      className="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Reject BOM</span>
                    </button>
                  </>
                )}

                {isManager && (
                  <button
                    type="button"
                    onClick={() => {
                      const b = viewDetailBom;
                      setViewDetailBom(null);
                      handleOpenEditBom(b);
                    }}
                    className="px-3 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit BOM</span>
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setViewDetailBom(null)}
                className="px-5 py-2 rounded-xl bg-gray-900 text-white font-bold text-xs hover:bg-black transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL: EDIT ITEM (Manager Full CRUD & Creator Draft Edit)          */}
      {/* =================================================================== */}
      {isEditItemModalOpen && editingItem && (
        <div onClick={() => { setIsEditItemModalOpen(false); setEditingItem(null); }} className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto animate-backdrop">
          <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-full sm:max-w-xl md:max-w-2xl shadow-2xl border border-gray-100 overflow-hidden flex flex-col my-auto max-h-[92vh] sm:max-h-[88vh] animate-modal-pop">
            <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-white sticky top-0 z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center border border-blue-100">
                  <Edit3 className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-bold text-gray-900">Edit Item Master</h2>
                    <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[10px] font-bold font-mono">
                      {editItemForm.code}
                    </span>
                    <StatusBadge status={editingItem.status || 'DRAFT'} />
                  </div>
                  <p className="text-xs text-gray-500">Modify item specifications and technical attributes</p>
                </div>
              </div>
              <button
                onClick={() => setIsEditItemModalOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
              {editingItem.status === 'REJECTED' && editingItem.rejectionReason && (
                <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200/80 flex items-start gap-2.5 text-xs text-rose-900">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block">Rejection Feedback from Manager:</span>
                    <p className="mt-0.5">{editingItem.rejectionReason}</p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">Item Code</label>
                  <input
                    type="text"
                    disabled
                    value={editItemForm.code}
                    className="w-full px-3.5 py-2 bg-gray-100 rounded-xl text-xs border border-gray-200 text-gray-500 font-mono font-bold cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">
                    Item Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={editItemForm.name}
                    onChange={(e) => setEditItemForm({ ...editItemForm, name: e.target.value })}
                    placeholder="Enter item name"
                    className="w-full px-3.5 py-2 bg-white rounded-xl text-xs border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={editItemForm.description}
                  onChange={(e) => setEditItemForm({ ...editItemForm, description: e.target.value })}
                  placeholder="Enter specifications and details"
                  className="w-full px-3.5 py-2 bg-white rounded-xl text-xs border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none font-medium"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">Item Type</label>
                  <select
                    value={editItemForm.type}
                    onChange={(e) => setEditItemForm({ ...editItemForm, type: e.target.value })}
                    className="w-full px-3 py-2 bg-white rounded-xl text-xs border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Component">Component</option>
                    <option value="Raw Material">Raw Material</option>
                    <option value="Semi Finished Goods">Semi Finished Goods</option>
                    <option value="Finished Good">Finished Good</option>
                    <option value="Sub-Assembly">Sub-Assembly</option>
                    <option value="Consumable">Consumable</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">Category</label>
                  <select
                    value={editItemForm.category}
                    onChange={(e) => setEditItemForm({ ...editItemForm, category: e.target.value })}
                    className="w-full px-3 py-2 bg-white rounded-xl text-xs border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Mechanical">Mechanical</option>
                    <option value="Electrical">Electrical</option>
                    <option value="Hardware">Hardware</option>
                    <option value="Casting">Casting</option>
                    <option value="Machining">Machining</option>
                    <option value="Packaging">Packaging</option>
                    <option value="Semi Finished Goods">Semi Finished Goods</option>
                    <option value="Sealing">Sealing</option>
                  </select>
                </div>
              </div>

              {/* ITEM TRACEABILITY SECTION IN EDIT MODAL */}
              <div className={`p-4 rounded-2xl border transition-all duration-200 ${editItemForm.isTraceable ? 'bg-amber-50/60 border-amber-200 ring-1 ring-amber-300/40' : 'bg-gray-50/80 border-gray-200/80'}`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold transition-colors shrink-0 ${editItemForm.isTraceable ? 'bg-amber-500 text-white shadow-xs' : 'bg-gray-200 text-gray-500'}`}>
                      <QrCode className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <label className="text-xs font-bold text-gray-900">
                          Item Traceability
                        </label>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${editItemForm.isTraceable ? 'bg-amber-100 text-amber-900 border border-amber-300' : 'bg-gray-200 text-gray-600'}`}>
                          {editItemForm.isTraceable ? 'Yes — Tracked' : 'No — Not Tracked'}
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-500 mt-0.5">
                        {editItemForm.isTraceable
                          ? 'Traceability active: Serial & Lot genealogy tracked in Sieme Traceability Engine.'
                          : 'Not needed: Only standard quantity inventory tracking will be applied.'}
                      </p>
                    </div>
                  </div>

                  <select
                    aria-label="Edit Item Traceability"
                    value={editItemForm.isTraceable ? 'YES' : 'NO'}
                    onChange={(e) => {
                      const enabled = e.target.value === 'YES';
                      setEditItemForm(prev => ({
                        ...prev,
                        isTraceable: enabled,
                        trackingType: enabled ? (prev.traceabilityMode || 'INDIVIDUAL') : 'QUANTITY'
                      }));
                    }}
                    className="w-full sm:w-44 px-3 py-2 bg-white rounded-xl text-xs font-bold border border-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-500 cursor-pointer"
                  >
                    <option value="YES">Yes (Track Item)</option>
                    <option value="NO">No (Standard Qty)</option>
                  </select>
                </div>

                {/* Extra fields if traceable */}
                {editItemForm.isTraceable && (
                  <div className="mt-4 pt-3 border-t border-amber-200/70 grid grid-cols-1 sm:grid-cols-2 gap-3.5 animate-in fade-in duration-200">
                    <div>
                      <label className="block text-[11px] font-bold text-gray-800 mb-1">
                        Traceability Tracking Mode <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={editItemForm.traceabilityMode || 'INDIVIDUAL'}
                        onChange={(e) => setEditItemForm({ ...editItemForm, traceabilityMode: e.target.value, trackingType: e.target.value })}
                        className="w-full px-3 py-2 bg-white rounded-xl text-xs border border-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-500"
                      >
                        <option value="INDIVIDUAL">Individual Serialized (Direct Part Mark / 2D Matrix)</option>
                        <option value="LOT">Lot / Heat Batch Genealogy Tracked</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-gray-800 mb-1">
                        Serial / Trace Prefix
                      </label>
                      <input
                        type="text"
                        value={editItemForm.serialPrefix || ''}
                        onChange={(e) => setEditItemForm({ ...editItemForm, serialPrefix: e.target.value })}
                        placeholder="e.g. SN-IMP, LOT-CAS"
                        className="w-full px-3 py-2 bg-white rounded-xl text-xs border border-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-500 font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-gray-800 mb-1">
                        Marking & Identification Method
                      </label>
                      <select
                        value={editItemForm.markingMethod || 'Laser DPM & DataMatrix QR'}
                        onChange={(e) => setEditItemForm({ ...editItemForm, markingMethod: e.target.value })}
                        className="w-full px-3 py-2 bg-white rounded-xl text-xs border border-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-500"
                      >
                        <option value="Laser DPM & DataMatrix QR">Laser DPM & DataMatrix QR</option>
                        <option value="Barcode 128 Label">Barcode 128 Scannable Label</option>
                        <option value="Dot Peen Metal Stamping">Dot Peen Metal Stamping</option>
                        <option value="RFID Tag / NFC Chip">RFID Tag / NFC Chip</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-gray-800 mb-1">
                        Traceability Checkpoints
                      </label>
                      <select
                        value={editItemForm.traceabilityCheckpoint || 'ALL_STAGES'}
                        onChange={(e) => setEditItemForm({ ...editItemForm, traceabilityCheckpoint: e.target.value })}
                        className="w-full px-3 py-2 bg-white rounded-xl text-xs border border-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-500"
                      >
                        <option value="ALL_STAGES">All Stages (IQC → Machining → Assembly → Testing → Dispatch)</option>
                        <option value="IQC_AND_ASSEMBLY">Inward IQC & Assembly Genealogy Only</option>
                        <option value="DISPATCH_ONLY">Finished Testing & Customer Dispatch</option>
                      </select>
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">Stock UOM</label>
                  <FreeTextSelectInput
                    value={editItemForm.uom ?? ''}
                    onChange={(val) => setEditItemForm({ ...editItemForm, uom: val })}
                    options={UOM_SUGGESTIONS}
                    placeholder="e.g. Nos"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">Make / Buy</label>
                  <select
                    value={editItemForm.makeOrBuy}
                    onChange={(e) => setEditItemForm({ ...editItemForm, makeOrBuy: e.target.value })}
                    className="w-full px-3 py-2 bg-white rounded-xl text-xs border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Buy">Buy</option>
                    <option value="Make">Make</option>
                    <option value="Subcontract">Subcontract</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">Standard Cost (₹)</label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={editItemForm.standardCost ?? ''}
                    onChange={(e) => setEditItemForm({ ...editItemForm, standardCost: e.target.value })}
                    className="w-full px-3 py-2 bg-white rounded-xl text-xs border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">Product Family</label>
                  <input
                    type="text"
                    value={editItemForm.productFamily}
                    onChange={(e) => setEditItemForm({ ...editItemForm, productFamily: e.target.value })}
                    className="w-full px-3.5 py-2 bg-white rounded-xl text-xs border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">Product Model</label>
                  <input
                    type="text"
                    value={editItemForm.productModel}
                    onChange={(e) => setEditItemForm({ ...editItemForm, productModel: e.target.value })}
                    className="w-full px-3.5 py-2 bg-white rounded-xl text-xs border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                  />
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-end gap-3 bg-gray-50/50">
              <button
                type="button"
                onClick={() => setIsEditItemModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveEditedItem}
                className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-500/20 active:scale-95 transition-all cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL: EDIT BOM (Manager Full CRUD & Creator Draft Edit)           */}
      {/* =================================================================== */}
      {isEditBomModalOpen && editingBom && (
        <div onClick={() => { setIsEditBomModalOpen(false); setEditingBom(null); }} className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto animate-backdrop">
          <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-full sm:max-w-2xl lg:max-w-3xl shadow-2xl border border-gray-100 overflow-hidden flex flex-col my-auto max-h-[92vh] sm:max-h-[88vh] animate-modal-pop">
            <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-white sticky top-0 z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center border border-blue-100">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-bold text-gray-900">Edit BOM Master</h2>
                    <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[10px] font-bold font-mono">
                      {editBomForm.bomNumber}
                    </span>
                    <StatusBadge status={editingBom.status || 'DRAFT'} />
                  </div>
                  <p className="text-xs text-gray-500">Edit product model, base quantity, and component lines</p>
                </div>
              </div>
              <button
                onClick={() => setIsEditBomModalOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
              {editingBom.status === 'REJECTED' && editingBom.rejectionReason && (
                <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200/80 flex items-start gap-2.5 text-xs text-rose-900">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block">Rejection Feedback from Manager:</span>
                    <p className="mt-0.5">{editingBom.rejectionReason}</p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">BOM Number *</label>
                  <input
                    type="text"
                    value={editBomForm.bomNumber ?? ''}
                    onChange={(e) => setEditBomForm({ ...editBomForm, bomNumber: e.target.value })}
                    className="w-full px-3.5 py-2 bg-white rounded-xl text-xs font-mono font-bold border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">Product Model / Assembly</label>
                  <FreeTextSelectInput
                    ariaLabel="Edit Product Model"
                    value={editBomForm.productModel ?? ''}
                    onChange={(val) => setEditBomForm((prev) => syncFormForSelectedModel(prev, val))}
                    options={bomModelOptions.map((m) => ({
                      value: m,
                      label: `Model ${m}`,
                      sublabel: `${getItemsForModel(m, items).length} items mapped`
                    }))}
                    placeholder="Select or type Model (e.g. 1575)"
                    inputClassName="font-bold"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">Revision</label>
                  <input
                    type="text"
                    value={editBomForm.revision ?? ''}
                    onChange={(e) => setEditBomForm({ ...editBomForm, revision: e.target.value })}
                    className="w-full px-3.5 py-2 bg-white rounded-xl text-xs border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">Description</label>
                <input
                  type="text"
                  value={editBomForm.description ?? ''}
                  onChange={(e) => setEditBomForm({ ...editBomForm, description: e.target.value })}
                  className="w-full px-3.5 py-2 bg-white rounded-xl text-xs border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">
                    Parent Item Code * {editBomForm.productModel ? `(Model ${editBomForm.productModel})` : ''}
                  </label>
                  <FreeTextSelectInput
                    ariaLabel="Edit Parent Item Code"
                    value={editBomForm.parentItemCode ?? ''}
                    onChange={(val) => setEditBomForm({ ...editBomForm, parentItemCode: val })}
                    options={editBomParentOptions.map((i) => ({
                      value: i.code || i.item_code || '',
                      label: `${i.code || i.item_code} — ${i.name || i.item_name}`,
                      sublabel: i.type || i.category || ''
                    }))}
                    placeholder="Select or type parent item code"
                    inputClassName="font-mono font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">Base Quantity</label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={editBomForm.baseQuantity ?? ''}
                    onChange={(e) => setEditBomForm({ ...editBomForm, baseQuantity: e.target.value })}
                    className="w-full px-3.5 py-2 bg-white rounded-xl text-xs font-mono font-bold border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">Unit (UOM)</label>
                  <FreeTextSelectInput
                    ariaLabel="Edit Base Unit"
                    value={editBomForm.uom ?? ''}
                    onChange={(val) => setEditBomForm({ ...editBomForm, uom: val })}
                    options={UOM_SUGGESTIONS}
                    placeholder="Nos"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">Effective From</label>
                  {renderFreeTextDateField({
                    value: editBomForm.effectiveFrom ?? '',
                    onChange: (val) => setEditBomForm({ ...editBomForm, effectiveFrom: val }),
                    placeholder: 'YYYY-MM-DD'
                  })}
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">Effective To</label>
                  {renderFreeTextDateField({
                    value: editBomForm.effectiveTo ?? '',
                    onChange: (val) => setEditBomForm({ ...editBomForm, effectiveTo: val }),
                    placeholder: 'YYYY-MM-DD'
                  })}
                </div>
              </div>

              {renderBomComponentsEditor({
                form: editBomForm,
                setForm: setEditBomForm,
                componentOptions: editBomComponentOptions
              })}
            </div>

            <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-end gap-3 bg-gray-50/50">
              <button
                type="button"
                onClick={() => setIsEditBomModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveEditedBom}
                className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-500/20 active:scale-95 transition-all cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL: DELETE CONFIRMATION DIALOG (Items & BOMs)                   */}
      {/* =================================================================== */}
      {deleteConfirmData && (
        <div onClick={() => setDeleteConfirmData(null)} className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-backdrop">
          <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-3xl w-full max-w-md p-6 shadow-2xl border border-gray-100 space-y-4 my-auto animate-modal-pop">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-100 shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-gray-900">
                  Delete {deleteConfirmData.type === 'item' ? 'Item Master' : 'BOM Master'}
                </h3>
                <p className="text-xs font-mono font-bold text-purple-700">{deleteConfirmData.code}</p>
              </div>
            </div>

            <p className="text-xs text-gray-600 leading-relaxed">
              Are you sure you want to permanently delete <strong className="text-gray-900">{deleteConfirmData.code}</strong> {deleteConfirmData.name && `(${deleteConfirmData.name})`}? This action will remove it from the ERP database and cannot be undone.
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeleteConfirmData(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 shadow-md shadow-rose-500/20 transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Confirm Delete</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PUMP TRACEABILITY & GENEALOGY MODAL (STAYS STRICTLY INSIDE ENGINEERING MODULE) */}
      <PumpTraceabilityModal
        isOpen={traceModalOpen}
        onClose={() => {
          setTraceModalOpen(false);
          setTraceSerial('');
        }}
        initialSerial={traceSerial}
      />

    </div>
  );
};
