import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate, useLocation } from 'react-router-dom';
import {
  ArrowLeft,
  ShoppingCart,
  Plus,
  CheckCircle2,
  XCircle,
  Building2,
  FileText,
  Link2,
  AlertCircle,
  Truck,
  DollarSign,
  RotateCw,
  Filter,
  Search,
  Eye,
  Trash2,
  Edit3,
  X,
  Check,
  Clock,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Layers,
  ShieldCheck,
  Undo2,
  Save,
  Sparkles,
  AlertTriangle,
  Package,
  Calendar,
  Building,
  History,
  ShieldAlert,
  SlidersHorizontal
} from 'lucide-react';
import {
  LayoutGrid,
  Boxes,
  ArrowRight,
  FileSpreadsheet,
  Download,
  BarChart3,
  TrendingUp,
  User,
  Tag
} from 'lucide-react';
import { StatusBadge } from '../common/StatusBadge';
import { DateRangePicker } from '../common/DateRangePicker';
import { exportTableToExcel } from '../../services/excelExportService';
import { getCurrentDateFormatted, getTimeBasedGreeting, formatTimestamp } from '../../utils/dateUtils';
import { EmptyState } from '../common/EmptyState';
import SearchableSelect from '../common/SearchableSelect';
import { FinseraBreadcrumb } from '../layout/FinseraBreadcrumb';
import { useErpStore } from '../../store/useErpStore';
import { INITIAL_PARTNERS } from '../../store/initialPartners';


// =========================================================================
// COLUMN VISIBILITY DROPDOWN COMPONENT (Filter Columns / Show All Columns)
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
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-bold transition-all active:scale-95 cursor-pointer flex-shrink-0 ${allVisible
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
                  >
                  </input>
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

// Column definitions for Purchase Module tables
const PR_COLUMNS_DEF = [
  { key: 'prNumber', label: 'PR Number & Date' },
  { key: 'parentAssembly', label: 'Parent Assembly & BOM' },
  { key: 'department', label: 'Department & Plant' },
  { key: 'priority', label: 'Priority' },
  { key: 'linesValue', label: 'Lines & Est. Value' },
  { key: 'status', label: 'Status' },
  { key: 'requestedBy', label: 'Requested By' },
  { key: 'actions', label: 'Actions' }
];

const PO_COLUMNS_DEF = [
  { key: 'poNumber', label: 'PO Number & Date' },
  { key: 'requisitionRef', label: 'Linked Requisition' },
  { key: 'vendor', label: 'Vendor / Supplier' },
  { key: 'qtyRate', label: 'Lines & Total Qty' },
  { key: 'netAmount', label: 'Total Amount (INR)' },
  { key: 'deliveryDue', label: 'Delivery Due' },
  { key: 'buyer', label: 'Buyer' },
  { key: 'status', label: 'Status' },
  { key: 'actions', label: 'Actions' }
];


const REQUISITIONS_REPORT_COLUMNS = [
  { key: 'prNumber', label: 'PR Number' },
  { key: 'requisitionDate', label: 'Date' },
  { key: 'parentItemCode', label: 'Parent BOM Code' },
  { key: 'parentItemName', label: 'Product / Assembly' },
  { key: 'department', label: 'Department' },
  { key: 'priority', label: 'Priority' },
  { key: 'totalLines', label: 'Items Count' },
  { key: 'totalEstimatedValue', label: 'Estimated Value (INR)' },
  { key: 'status', label: 'Status' },
  { key: 'requestedBy', label: 'Requested By' },
  { key: 'approvedBy', label: 'Approved / Reviewer' }
];

const PO_REPORT_COLUMNS = [
  { key: 'poNumber', label: 'PO Number' },
  { key: 'orderDate', label: 'Order Date' },
  { key: 'requisitionNo', label: 'Linked PR' },
  { key: 'vendorName', label: 'Supplier / Vendor' },
  { key: 'vendorCode', label: 'Vendor Code' },
  { key: 'totalQuantity', label: 'Total Qty' },
  { key: 'totalAmount', label: 'Total Amount (INR)' },
  { key: 'expectedDeliveryDate', label: 'Delivery Due' },
  { key: 'buyer', label: 'Buyer' },
  { key: 'status', label: 'Status' },
  { key: 'approvedBy', label: 'Authorized By' }
];

const SUPPLIER_REPORT_COLUMNS = [
  { key: 'vendorName', label: 'Supplier Name' },
  { key: 'vendorCode', label: 'Supplier Code' },
  { key: 'category', label: 'Category' },
  { key: 'type', label: 'Type' },
  { key: 'gstin', label: 'GSTIN' },
  { key: 'paymentTerms', label: 'Payment Terms' },
  { key: 'cityState', label: 'Location' },
  { key: 'contactPerson', label: 'Contact Person' },
  { key: 'phone', label: 'Phone' },
  { key: 'status', label: 'Compliance Status' }
];

const AUDIT_REPORT_COLUMNS = [
  { key: 'docType', label: 'Doc Type' },
  { key: 'docNumber', label: 'Reference No' },
  { key: 'date', label: 'Submission Date' },
  { key: 'maker', label: 'Creator / Maker' },
  { key: 'checker', label: 'Manager / Checker' },
  { key: 'status', label: 'Sign-Off Status' },
  { key: 'auditRemarks', label: 'Audit Remarks / Reason' }
];

const PARTNER_COLUMNS_DEF = [
  { key: 'partnerName', label: 'Partner Code & Company' },
  { key: 'category', label: 'Capabilities & Type' },
  { key: 'contact', label: 'Contact Person & Phone' },
  { key: 'email', label: 'Email Address' },
  { key: 'location', label: 'Location' },
  { key: 'gstin', label: 'Terms & GSTIN' },
  { key: 'status', label: 'Status' },
  { key: 'actions', label: 'Actions' }
];

// Customizable Optional Details Config for Purchase Requisitions
const OPTIONAL_PR_FIELDS_CONFIG = {
  commercial: {
    title: 'Commercial & Budget Details',
    subtitle: 'Cost allocation and budget governance',
    color: 'emerald',
    icon: DollarSign,
    fields: [
      { id: 'costCenter', label: 'Cost Center / Budget Code', type: 'text', placeholder: 'e.g. CC-MFG-BLR-01' },
      { id: 'projectCode', label: 'Project / Customer Code', type: 'text', placeholder: 'e.g. PRJ-GETCO-TRANS' },
      { id: 'budgetCap', label: 'Budget Allocation Cap (₹)', type: 'number', placeholder: '250000' },
      { id: 'paymentTerms', label: 'Payment Terms Preference', type: 'select', options: ['30 Days Net', 'Immediate / COD', '45 Days Post-GRN', 'Advance 20%'] }
    ]
  },
  logistics: {
    title: 'Logistics & Delivery Details',
    subtitle: 'Delivery location and receiving instructions',
    color: 'blue',
    icon: Truck,
    fields: [
      { id: 'deliveryBay', label: 'Delivery Bay / Rack Location', type: 'text', placeholder: 'e.g. INWARD-BAY-02' },
      { id: 'freightTerms', label: 'Freight Terms', type: 'select', options: ['Door Delivery / Paid by Vendor', 'Ex-Works / Paid by Sieme', 'FOB Hub'] },
      { id: 'vehicleType', label: 'Vehicle Requirement', type: 'select', options: ['Standard LCV / Truck', 'Heavy Container 20ft', 'Closed Van / Express'] },
      { id: 'specialInstructions', label: 'Special Unloading Instructions', type: 'text', placeholder: 'Overhead crane required for castings' }
    ]
  },
  governance: {
    title: 'Justification & Compliance',
    subtitle: 'Audit reason and technical justification',
    color: 'purple',
    icon: FileText,
    fields: [
      { id: 'technicalJustification', label: 'Technical Justification', type: 'text', placeholder: 'Critical shortage for dispatch batch #45' },
      { id: 'quotationRef', label: 'Reference Quotation No', type: 'text', placeholder: 'e.g. QUOT-2026-88' },
      { id: 'expediteReason', label: 'Urgency / Expedite Reason', type: 'text', placeholder: 'Preventing line stoppage' },
      { id: 'purchaseType', label: 'Purchase Type', type: 'select', options: ['Production BOM Requirement', 'Emergency Stock Replenishment', 'Consumables & Spares'] }
    ]
  }
};

const PUMP_ASSEMBLY_OPTIONS = [
  { code: 'FT-1530-ASM', name: 'Transformer Oil Pump Assembly', bomId: 'BOM0001', itemId: 'ITM001' },
  { code: 'FT-1575-ASM', name: 'Transformer Oil Pump Assembly', bomId: 'BOM0007', itemId: 'ITM006' },
  { code: 'FT-1515-ASM', name: 'Transformer Oil Pump Assembly', bomId: 'BOM0013', itemId: 'ITM011' },
  { code: 'FT-1143L-ASM', name: 'Transformer Oil Pump Assembly', bomId: 'BOM0019', itemId: 'ITM016' },
  { code: 'FT-1115T-ASM', name: 'Transformer Oil Pump Assembly', bomId: 'BOM0025', itemId: 'ITM021' },
  { code: 'FT-CA105-ASM', name: 'Transformer Oil Pump Assembly', bomId: 'BOM0031', itemId: 'ITM026' },
  { code: 'FT-CA102-ASM', name: 'Transformer Oil Pump Assembly', bomId: 'BOM0037', itemId: 'ITM031' },
  { code: 'FT-WRA-ASM', name: 'Self Priming Monoblock Pump Assembly', bomId: 'BOM0043', itemId: 'ITM036' },
  { code: 'FT-FSCMPM-ASM', name: 'Canned Motor Pump Assembly', bomId: 'BOM0049', itemId: 'ITM041' },
  { code: 'FT-FSCMPS-ASM', name: 'Canned Motor Pump Assembly', bomId: 'BOM0055', itemId: 'ITM046' },
  { code: 'FT-FIPP-ASM', name: 'FIPP Process Pump Assembly', bomId: 'BOM0061', itemId: 'ITM051' },
  { code: 'FT-FAPP-ASM', name: 'FAPP Process Pump Assembly', bomId: 'BOM0066', itemId: 'ITM056' }
];

const DEFAULT_PUMP_LINES = {
  'FT-1530-ASM': [
    { itemId: 'ITM002', itemCode: 'FT-1530-CAS', itemName: 'Pump Casing', qtyPerBom: 1, uom: 'NOS', unitCostEstimate: 8500 },
    { itemId: 'ITM003', itemCode: 'FT-1530-IMP', itemName: 'Impeller', qtyPerBom: 1, uom: 'NOS', unitCostEstimate: 4200 },
    { itemId: 'ITM004', itemCode: 'FT-1530-SHA', itemName: 'Pump Shaft', qtyPerBom: 1, uom: 'NOS', unitCostEstimate: 3800 },
    { itemId: 'ITM005', itemCode: 'FT-1530-MOT', itemName: 'Motor Assembly', qtyPerBom: 1, uom: 'NOS', unitCostEstimate: 18000 }
  ],
  'FT-1575-ASM': [
    { itemId: 'ITM007', itemCode: 'FT-1575-CAS', itemName: 'Pump Casing', qtyPerBom: 1, uom: 'NOS', unitCostEstimate: 9000 },
    { itemId: 'ITM008', itemCode: 'FT-1575-IMP', itemName: 'Impeller', qtyPerBom: 1, uom: 'NOS', unitCostEstimate: 4500 },
    { itemId: 'ITM009', itemCode: 'FT-1575-SHA', itemName: 'Pump Shaft', qtyPerBom: 1, uom: 'NOS', unitCostEstimate: 4000 },
    { itemId: 'ITM010', itemCode: 'FT-1575-MOT', itemName: 'Motor Assembly', qtyPerBom: 1, uom: 'NOS', unitCostEstimate: 19000 }
  ],
  'FT-1515-ASM': [
    { itemId: 'ITM012', itemCode: 'FT-1515-CAS', itemName: 'Pump Casing', qtyPerBom: 1, uom: 'NOS', unitCostEstimate: 8200 },
    { itemId: 'ITM013', itemCode: 'FT-1515-IMP', itemName: 'Impeller', qtyPerBom: 1, uom: 'NOS', unitCostEstimate: 4100 },
    { itemId: 'ITM014', itemCode: 'FT-1515-SHA', itemName: 'Pump Shaft', qtyPerBom: 1, uom: 'NOS', unitCostEstimate: 3700 },
    { itemId: 'ITM015', itemCode: 'FT-1515-MOT', itemName: 'Motor Assembly', qtyPerBom: 1, uom: 'NOS', unitCostEstimate: 17500 }
  ],
  'FT-1143L-ASM': [
    { itemId: 'ITM017', itemCode: 'FT-1143L-CAS', itemName: 'Pump Casing', qtyPerBom: 1, uom: 'NOS', unitCostEstimate: 8700 },
    { itemId: 'ITM018', itemCode: 'FT-1143L-IMP', itemName: 'Impeller', qtyPerBom: 1, uom: 'NOS', unitCostEstimate: 4300 },
    { itemId: 'ITM019', itemCode: 'FT-1143L-SHA', itemName: 'Pump Shaft', qtyPerBom: 1, uom: 'NOS', unitCostEstimate: 3900 },
    { itemId: 'ITM020', itemCode: 'FT-1143L-MOT', itemName: 'Motor Assembly', qtyPerBom: 1, uom: 'NOS', unitCostEstimate: 18500 }
  ],
  'FT-1115T-ASM': [
    { itemId: 'ITM022', itemCode: 'FT-1115T-CAS', itemName: 'Pump Casing', qtyPerBom: 1, uom: 'NOS', unitCostEstimate: 8300 },
    { itemId: 'ITM023', itemCode: 'FT-1115T-IMP', itemName: 'Impeller', qtyPerBom: 1, uom: 'NOS', unitCostEstimate: 4150 },
    { itemId: 'ITM024', itemCode: 'FT-1115T-SHA', itemName: 'Pump Shaft', qtyPerBom: 1, uom: 'NOS', unitCostEstimate: 3750 },
    { itemId: 'ITM025', itemCode: 'FT-1115T-MOT', itemName: 'Motor Assembly', qtyPerBom: 1, uom: 'NOS', unitCostEstimate: 17800 }
  ],
  'FT-CA105-ASM': [
    { itemId: 'ITM027', itemCode: 'FT-CA105-CAS', itemName: 'Pump Casing', qtyPerBom: 1, uom: 'NOS', unitCostEstimate: 8000 },
    { itemId: 'ITM028', itemCode: 'FT-CA105-IMP', itemName: 'Impeller', qtyPerBom: 1, uom: 'NOS', unitCostEstimate: 4000 },
    { itemId: 'ITM029', itemCode: 'FT-CA105-SHA', itemName: 'Pump Shaft', qtyPerBom: 1, uom: 'NOS', unitCostEstimate: 3600 },
    { itemId: 'ITM030', itemCode: 'FT-CA105-MOT', itemName: 'Motor Assembly', qtyPerBom: 1, uom: 'NOS', unitCostEstimate: 17000 }
  ],
  'FT-CA102-ASM': [
    { itemId: 'ITM032', itemCode: 'FT-CA102-CAS', itemName: 'Pump Casing', qtyPerBom: 1, uom: 'NOS', unitCostEstimate: 7900 },
    { itemId: 'ITM033', itemCode: 'FT-CA102-IMP', itemName: 'Impeller', qtyPerBom: 1, uom: 'NOS', unitCostEstimate: 3900 },
    { itemId: 'ITM034', itemCode: 'FT-CA102-SHA', itemName: 'Pump Shaft', qtyPerBom: 1, uom: 'NOS', unitCostEstimate: 3500 },
    { itemId: 'ITM035', itemCode: 'FT-CA102-MOT', itemName: 'Motor Assembly', qtyPerBom: 1, uom: 'NOS', unitCostEstimate: 16500 }
  ],
  'FT-WRA-ASM': [
    { itemId: 'ITM037', itemCode: 'FT-WRA-CAS', itemName: 'Pump Casing', qtyPerBom: 1, uom: 'NOS', unitCostEstimate: 7500 },
    { itemId: 'ITM038', itemCode: 'FT-WRA-IMP', itemName: 'Impeller', qtyPerBom: 1, uom: 'NOS', unitCostEstimate: 3800 },
    { itemId: 'ITM039', itemCode: 'FT-WRA-SHA', itemName: 'Pump Shaft', qtyPerBom: 1, uom: 'NOS', unitCostEstimate: 3400 },
    { itemId: 'ITM040', itemCode: 'FT-WRA-MOT', itemName: 'Motor Assembly', qtyPerBom: 1, uom: 'NOS', unitCostEstimate: 15500 }
  ],
  'FT-FSCMPM-ASM': [
    { itemId: 'ITM042', itemCode: 'FT-FSCMPM-CAS', itemName: 'Pump Casing', qtyPerBom: 1, uom: 'NOS', unitCostEstimate: 12000 },
    { itemId: 'ITM043', itemCode: 'FT-FSCMPM-ROT', itemName: 'Rotor Assembly', qtyPerBom: 1, uom: 'NOS', unitCostEstimate: 9500 },
    { itemId: 'ITM044', itemCode: 'FT-FSCMPM-SLV', itemName: 'Sleeve Bearing', qtyPerBom: 1, uom: 'NOS', unitCostEstimate: 3200 },
    { itemId: 'ITM045', itemCode: 'FT-FSCMPM-STA', itemName: 'Stator Assembly', qtyPerBom: 1, uom: 'NOS', unitCostEstimate: 18000 }
  ],
  'FT-FSCMPS-ASM': [
    { itemId: 'ITM047', itemCode: 'FT-FSCMPS-CAS', itemName: 'Pump Casing', qtyPerBom: 1, uom: 'NOS', unitCostEstimate: 11500 },
    { itemId: 'ITM048', itemCode: 'FT-FSCMPS-ROT', itemName: 'Rotor Assembly', qtyPerBom: 1, uom: 'NOS', unitCostEstimate: 9000 },
    { itemId: 'ITM049', itemCode: 'FT-FSCMPS-SLV', itemName: 'Sleeve Bearing', qtyPerBom: 1, uom: 'NOS', unitCostEstimate: 3000 },
    { itemId: 'ITM050', itemCode: 'FT-FSCMPS-STA', itemName: 'Stator Assembly', qtyPerBom: 1, uom: 'NOS', unitCostEstimate: 17500 }
  ],
  'FT-FIPP-ASM': [
    { itemId: 'ITM052', itemCode: 'FT-FIPP-CAS', itemName: 'Process Pump Casing', qtyPerBom: 1, uom: 'NOS', unitCostEstimate: 14000 },
    { itemId: 'ITM053', itemCode: 'FT-FIPP-IMP', itemName: 'Process Pump Impeller', qtyPerBom: 1, uom: 'NOS', unitCostEstimate: 8500 },
    { itemId: 'ITM054', itemCode: 'FT-FIPP-SHA', itemName: 'Process Pump Shaft', qtyPerBom: 1, uom: 'NOS', unitCostEstimate: 6200 },
    { itemId: 'ITM055', itemCode: 'FT-FIPP-SEAL', itemName: 'Mechanical Seal Assembly', qtyPerBom: 1, uom: 'NOS', unitCostEstimate: 7500 }
  ],
  'FT-FAPP-ASM': [
    { itemId: 'ITM057', itemCode: 'FT-FAPP-CAS', itemName: 'Process Pump Casing', qtyPerBom: 1, uom: 'NOS', unitCostEstimate: 14500 },
    { itemId: 'ITM058', itemCode: 'FT-FAPP-IMP', itemName: 'Process Pump Impeller', qtyPerBom: 1, uom: 'NOS', unitCostEstimate: 8800 },
    { itemId: 'ITM059', itemCode: 'FT-FAPP-SHA', itemName: 'Process Pump Shaft', qtyPerBom: 1, uom: 'NOS', unitCostEstimate: 6500 },
    { itemId: 'ITM060', itemCode: 'FT-FAPP-SEAL', itemName: 'Mechanical Seal Assembly', qtyPerBom: 1, uom: 'NOS', unitCostEstimate: 7800 }
  ]
};

export const REPORT_ROUTE_MAP = {
  'requisitions-summary': '/purchase/reports/requisitions',
  'po-commitments': '/purchase/reports/commitments',
  'supplier-spend': '/purchase/reports/supplier-spend',
  'audit-authorization': '/purchase/reports/audit'
};

export const PATH_TO_REPORT = {
  '/purchase/reports/requisitions': 'requisitions-summary',
  '/purchase/reports/commitments': 'po-commitments',
  '/purchase/reports/supplier-spend': 'supplier-spend',
  '/purchase/reports/audit': 'audit-authorization',
  '/procurement/reports/requisitions': 'requisitions-summary',
  '/procurement/reports/commitments': 'po-commitments',
  '/procurement/reports/supplier-spend': 'supplier-spend',
  '/procurement/reports/audit': 'audit-authorization'
};

export const PurchasePortal = ({
  onOpenScanner,
  onOpenRoleModal,
  onOpenBackupModal,
  onOpenTestGuide,
  isEmbedded = false,
  externalTab = 'orders',
  initialReport = null
}) => {
  const normalizeTab = (tab) => {
    const t = String(tab || '').toLowerCase().trim();
    if (t === 'pr' || t === 'prs' || t === 'requisitions' || t === 'purchase-requisitions') return 'requisitions';
    if (t === 'po' || t === 'pos' || t === 'orders' || t === 'purchase-orders') return 'pos';
    if (t === 'vendors' || t === 'suppliers' || t === 'partners' || t === 'vendor') return 'vendors';
    if (t === 'mapping' || t === 'mappings') return 'mapping';
    if (t === 'create-po') return 'pos';
    if (t === 'create-vendor') return 'create-vendor';
    return t || 'pos';
  };

  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(() => normalizeTab(externalTab));
  const [feedback, setFeedback] = useState(null);

  // Sync with externalTab when updated by parent SectionShell
  React.useEffect(() => {
    if (externalTab) {
      const norm = normalizeTab(externalTab);
      setActiveTab(norm);
      if (norm === 'requisitions') setCreatorNavSection('requisitions');
      else if (norm === 'pos') setCreatorNavSection('orders');
      else if (norm === 'vendors' || norm === 'create-vendor') setCreatorNavSection('vendors');
      else if (norm === 'mapping') setCreatorNavSection('mapping');
      if (String(externalTab).toLowerCase().trim() === 'create-po') {
        setPoForm(prev => ({ ...prev, linkedPrId: '', linkedPrNumber: '' }));
        setIsCreatePoModalOpen(true);
      }
    }
  }, [externalTab]);

  const purchaseOrders = useErpStore((s) => s.purchaseOrders) || [];
  const vendors = useErpStore((s) => s.vendors) || [];
  const items = useErpStore((s) => s.items) || [];
  const boms = useErpStore((s) => s.boms) || [];
  const vendorItemMappings = useErpStore((s) => s.vendorItemMappings);
  const grns = useErpStore((s) => s.grns);
  const currentEmployee = useErpStore((s) => s.currentEmployee);
  const activeRole = useErpStore((s) => s.activeRole);

  const createVendor = useErpStore((s) => s.createVendor);
  const approveVendor = useErpStore((s) => s.approveVendor);
  const createVendorItemMapping = useErpStore((s) => s.createVendorItemMapping);
  const createPurchaseOrder = useErpStore((s) => s.createPurchaseOrder);
  const approvePO = useErpStore((s) => s.approvePO);
  const rejectPO = useErpStore((s) => s.rejectPO);
  const deletePO = useErpStore((s) => s.deletePO);
  const restorePO = useErpStore((s) => s.restorePO);
  const deletedPurchaseOrders = useErpStore((s) => s.deletedPurchaseOrders || []);
  const receiveGoods = useErpStore((s) => s.receiveGoods);

  // Purchase Requisitions Maker-Checker Store Hooks
  const purchaseRequisitions = useErpStore((s) => s.purchaseRequisitions || []);
  const mrpProposals = useErpStore((s) => s.mrpProposals || []);
  const pendingMrpBuyCount = mrpProposals.filter(p => p.proposalType === 'PURCHASE' && !p.converted).length;
  const deletedPurchaseRequisitions = useErpStore((s) => s.deletedPurchaseRequisitions || []);
  const createPurchaseRequisition = useErpStore((s) => s.createPurchaseRequisition);
  const updatePurchaseRequisition = useErpStore((s) => s.updatePurchaseRequisition);
  const approvePurchaseRequisition = useErpStore((s) => s.approvePurchaseRequisition);
  const rejectPurchaseRequisition = useErpStore((s) => s.rejectPurchaseRequisition);
  const deletePurchaseRequisition = useErpStore((s) => s.deletePurchaseRequisition);
  const restorePurchaseRequisition = useErpStore((s) => s.restorePurchaseRequisition);
  const resubmitPurchaseRequisition = useErpStore((s) => s.resubmitPurchaseRequisition);
  const resubmitPO = useErpStore((s) => s.resubmitPO);

  const approvedItems = items.filter(i => i.status === 'APPROVED');
  const approvedVendors = vendors.filter(v => v.status === 'APPROVED');

  // Effective Role (supports active session and direct login)
  const effectiveRole = (activeRole || currentEmployee?.role || 'PURCHASE_STAFF').replace(/_CREATOR/g, '_STAFF');

  // Real-time clock for dynamic greeting & timestamp display
  const [currentTime, setCurrentTime] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const greeting = getTimeBasedGreeting(currentTime);
  const formattedTime = formatTimestamp(currentTime);

  const navigate = useNavigate();
  const location = useLocation();
  const currentRouteReport = PATH_TO_REPORT[location.pathname] || initialReport;

  // Dedicated Creator / Manager Sidebar Navigation state
  // section: 'overview' | 'requisitions' | 'orders' | 'partners' | 'approvals' | 'reports'
  const [creatorNavSection, setCreatorNavSection] = useState(() => currentRouteReport ? 'reports' : 'overview');
  // subSection: 'all' | 'create' | 'draft' | 'pending' | 'approved' | 'ordered' | 'pending-prs' | 'pending-pos' | 'mapping'
  const [creatorSubSection, setCreatorSubSection] = useState('all');

  // Accordion state for dropdown sub-sections in sidebar
  const [openSidebarMenus, setOpenSidebarMenus] = useState({
    approvals: true,
    requisitions: true,
    orders: false,
    partners: false,
    reports: Boolean(currentRouteReport)
  });

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  // Column Visibility States for all Purchase Module tables
  const [prVisibleColumns, setPrVisibleColumns] = useState(() => PR_COLUMNS_DEF.map(c => c.key));
  const [poVisibleColumns, setPoVisibleColumns] = useState(() => PO_COLUMNS_DEF.map(c => c.key));
  const [partnerVisibleColumns, setPartnerVisibleColumns] = useState(() => PARTNER_COLUMNS_DEF.map(c => c.key));
  const [deletePoConfirmData, setDeletePoConfirmData] = useState(null);
  const [deletePoReasonInput, setDeletePoReasonInput] = useState('');

  const handleConfirmDeletePo = () => {
    if (!deletePoConfirmData) return;
    try {
      deletePO(deletePoConfirmData.id || deletePoConfirmData.poNumber, deletePoReasonInput.trim() || 'Voided / Cancelled Purchase Order');
      setFeedback({ type: 'success', text: `Purchase Order ${deletePoConfirmData.poNumber} moved to Deleted Tracking.` });
      setDeletePoConfirmData(null);
      setDeletePoReasonInput('');
      if (selectedPoDetails && (selectedPoDetails.id === deletePoConfirmData.id || selectedPoDetails.poNumber === deletePoConfirmData.poNumber)) {
        setSelectedPoDetails(null);
      }
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };


  // Inline Reports Workspace State (replaces floating popup modal)
  const [activeReportType, setActiveReportType] = useState(() => currentRouteReport || 'po-commitments');
  const [reportDateRange, setReportDateRange] = useState('ALL');
  const [reportSupplierFilter, setReportSupplierFilter] = useState('ALL');
  const [reportSearchQuery, setReportSearchQuery] = useState('');
  const [reportPage, setReportPage] = useState(1);
  const [reportVisibleColumns, setReportVisibleColumns] = useState(() => {
    if (currentRouteReport === 'po-commitments') return PO_REPORT_COLUMNS.map(c => c.key);
    if (currentRouteReport === 'supplier-spend') return SUPPLIER_REPORT_COLUMNS.map(c => c.key);
    if (currentRouteReport === 'audit-authorization') return AUDIT_REPORT_COLUMNS.map(c => c.key);
    return PO_REPORT_COLUMNS.map(c => c.key);
  });

  // Sync route changes with report view
  useEffect(() => {
    const reportFromPath = PATH_TO_REPORT[location.pathname] || initialReport;
    if (reportFromPath) {
      setCreatorNavSection('reports');
      setActiveReportType(reportFromPath);
      setOpenSidebarMenus(prev => ({ ...prev, reports: true }));
      if (reportFromPath === 'po-commitments') setReportVisibleColumns(PO_REPORT_COLUMNS.map(c => c.key));
      else if (reportFromPath === 'supplier-spend') setReportVisibleColumns(SUPPLIER_REPORT_COLUMNS.map(c => c.key));
      else if (reportFromPath === 'audit-authorization') setReportVisibleColumns(AUDIT_REPORT_COLUMNS.map(c => c.key));
      else setReportVisibleColumns(REQUISITIONS_REPORT_COLUMNS.map(c => c.key));
    }
  }, [location.pathname, initialReport]);

  // Clean Modals for PO Rejection & Item Resubmission
  const [rejectPoModalData, setRejectPoModalData] = useState(null);
  const [poRejectionReasonInput, setPoRejectionReasonInput] = useState('');
  const [resubmitPrModalData, setResubmitPrModalData] = useState(null);
  const [resubmitPrNote, setResubmitPrNote] = useState('');
  const [resubmitPoModalData, setResubmitPoModalData] = useState(null);
  const [resubmitPoNote, setResubmitPoNote] = useState('');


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
    } else if (section === 'requisitions') {
      setActiveTab('requisitions');
      if (subSection === 'create') {
        handleOpenCreatePR();
      } else if (subSection === 'draft') {
        setPrFilter('DRAFT');
      } else if (subSection === 'pending') {
        setPrFilter('PENDING_APPROVAL');
      } else if (subSection === 'approved') {
        setPrFilter('APPROVED');
      } else if (subSection === 'ordered') {
        setPrFilter('ORDERED');
      } else if (subSection === 'rejected') {
        setPrFilter('REJECTED');
      } else if (subSection === 'deleted') {
        setPrFilter('DELETED');
      } else {
        setPrFilter('ALL');
      }
    } else if (section === 'orders') {
      setActiveTab('pos');
      if (subSection === 'create') {
        handleOpenCreatePO();
      } else if (subSection === 'draft') {
        setPoFilter('DRAFT');
      } else if (subSection === 'pending') {
        setPoFilter('PENDING_APPROVAL');
      } else if (subSection === 'approved') {
        setPoFilter('APPROVED');
      } else if (subSection === 'rejected') {
        setPoFilter('REJECTED');
      } else if (subSection === 'deleted') {
        setPoFilter('DELETED');
      } else {
        setPoFilter('ALL');
      }
    } else if (section === 'partners') {
      setActiveTab('vendors');
      if (subSection === 'create') {
        setActiveTab('create-vendor');
      } else if (subSection === 'mapping') {
        setActiveTab('mapping');
      } else {
        setPartnerFilter('ALL');
      }
    } else if (section === 'approvals') {
      setActiveTab('approvals');
      setCreatorSubSection(subSection === 'pending-pos' ? 'pending-pos' : 'pending-prs');
    } else if (section === 'deleted') {
      setActiveTab('deleted');
      setCreatorSubSection(subSection === 'pos' ? 'pos' : 'prs');
      if (location.pathname.startsWith('/purchase/reports')) {
        navigate('/purchase');
      }
    } else if (section === 'reports') {
      setActiveTab('reports');
      setOpenSidebarMenus(prev => ({ ...prev, reports: true }));
      const targetSub = (!subSection || subSection === 'all') ? 'requisitions-summary' : subSection;
      setActiveReportType(targetSub);
      const targetRoute = REPORT_ROUTE_MAP[targetSub];
      if (targetRoute && location.pathname !== targetRoute) {
        navigate(targetRoute);
      }
      if (targetSub === 'po-commitments') setReportVisibleColumns(PO_REPORT_COLUMNS.map(c => c.key));
      else if (targetSub === 'supplier-spend') setReportVisibleColumns(SUPPLIER_REPORT_COLUMNS.map(c => c.key));
      else if (targetSub === 'audit-authorization') setReportVisibleColumns(AUDIT_REPORT_COLUMNS.map(c => c.key));
      else setReportVisibleColumns(REQUISITIONS_REPORT_COLUMNS.map(c => c.key));
      return;
    }

    if (section !== 'reports' && location.pathname.startsWith('/purchase/reports')) {
      navigate('/purchase');
    }
  };

  const isAdmin = effectiveRole === 'SUPER_ADMIN' || effectiveRole === 'ADMIN' || effectiveRole === 'CEO';
  const isViewer = effectiveRole === 'MANAGEMENT_VIEWER';

  // Governance & Role Enforcement:
  // - Purchase Staff creates, drafts, submits & revises PRs, POs, and Vendor registrations.
  // - CEO / Management reviews, approves or rejects ALL PRs, POs, and Vendors (bidirectional sync).
  const isPurchaseManager = !isViewer && (effectiveRole === 'CEO' || effectiveRole === 'MANAGEMENT');
  const isPurchaseStaff = !isViewer && (isAdmin || effectiveRole === 'PURCHASE_STAFF' || effectiveRole === 'PURCHASE_CREATOR' || effectiveRole === 'PURCHASE_MANAGER' || effectiveRole === 'PURCHASE_HEAD');
  const isPurchaseCreator = isPurchaseStaff;
  const canCreate = !isViewer && (isAdmin || effectiveRole === 'PURCHASE_STAFF' || effectiveRole === 'PURCHASE_CREATOR' || effectiveRole === 'PURCHASE_MANAGER' || effectiveRole === 'PURCHASE_HEAD');
  const canApprove = !isViewer && (effectiveRole === 'CEO' || effectiveRole === 'MANAGEMENT');
  const canApprovePo = canApprove; // All PRs, POs & Vendors approved/rejected exclusively by CEO
  const isManager = isPurchaseManager;

  // Realistic enterprise seed records for overview verification
  const demoPOs = purchaseOrders.length > 0 ? purchaseOrders : [
    {
      id: 'po-1',
      poNumber: 'PO-2026-115',
      poType: 'RAW_MATERIAL',
      vendorCode: 'VND-LAKSHMI-01',
      vendorName: 'Lakshmi CNC Works',
      itemCode: 'RM-CAST-IMP-3HP',
      itemName: 'CI Impeller Casting Blank',
      quantity: 45,
      rate: 2380,
      totalAmount: 107100,
      status: 'APPROVED',
      expectedDeliveryDate: '2026-08-15',
      createdDate: '2026-07-28'
    },
    {
      id: 'po-2',
      poNumber: 'PO-2026-0894',
      poType: 'RAW_MATERIAL',
      vendorCode: 'VND-SHAKTI-02',
      vendorName: 'Shakti Steel Traders',
      itemCode: 'BO-BRG-6205',
      itemName: 'Deep Groove Ball Bearing 6205-2RS',
      quantity: 120,
      rate: 480,
      totalAmount: 57600,
      status: 'APPROVED',
      expectedDeliveryDate: '2026-09-18',
      createdDate: '2026-09-12'
    },
    {
      id: 'po-3',
      poNumber: 'PO-2026-0902',
      poType: 'RAW_MATERIAL',
      vendorCode: 'VND-AMBA-03',
      vendorName: 'Amba Seals & Gaskets',
      itemCode: 'BO-SEAL-32',
      itemName: 'Silicon Carbide Mechanical Seal 32mm',
      quantity: 80,
      rate: 1450,
      totalAmount: 116000,
      status: 'PENDING_APPROVAL',
      expectedDeliveryDate: '2026-11-25',
      createdDate: '2026-11-14'
    }
  ];

  const demoVendors = vendors.length > 0 ? vendors : INITIAL_PARTNERS;
  const displayVendors = demoVendors;
  const displayPOs = purchaseOrders.length > 0 ? purchaseOrders : demoPOs;

  const demoGRNs = grns.length > 0 ? grns : [
    { id: 'g1', grnNumber: 'GRN-308', poNumber: 'PO-2026-115', vendorName: 'Apex Mechanical Works', receivedDate: '08 Sept 2026', quantityReceived: 45, status: 'INSPECTED', rackLocation: 'STORES-BAY-01' },
    { id: 'g2', grnNumber: 'GRN-309', poNumber: 'PO-2026-0894', vendorName: 'Precision Pump Components', receivedDate: '18 Sept 2026', quantityReceived: 120, status: 'INSPECTED', rackLocation: 'RACK-B-02' },
    { id: 'g3', grnNumber: 'GRN-310', poNumber: 'PO-2026-0902', vendorName: 'Core Foundry Solutions', receivedDate: '16 Nov 2026', quantityReceived: 80, status: 'QUARANTINE_PENDING_QC', rackLocation: 'RECEIVING-BAY-01' }
  ];
  const displayGRNs = grns.length > 0 ? grns : demoGRNs;

  // -------------------------------------------------------------
  // PURCHASE REQUISITION (PR) MAKER-CHECKER & CUSTOMIZATION STATE
  // -------------------------------------------------------------
  const [prFilter, setPrFilter] = useState('ALL'); // ALL | DRAFT | PENDING_APPROVAL | APPROVED | ORDERED | CLOSED | REJECTED | DELETED
  const [prSearchQuery, setPrSearchQuery] = useState('');
  const [isRefreshingPr, setIsRefreshingPr] = useState(false);

  // Modals state
  const [isCreatePrModalOpen, setIsCreatePrModalOpen] = useState(false);
  const [isCreatePoModalOpen, setIsCreatePoModalOpen] = useState(false);
  const [isAddPrFieldsModalOpen, setIsAddPrFieldsModalOpen] = useState(false);
  const [prFieldSearchQuery, setPrFieldSearchQuery] = useState('');
  const [selectedPrDetails, setSelectedPrDetails] = useState(null);
  const [rejectPrModalData, setRejectPrModalData] = useState(null);
  const [rejectionReasonInput, setRejectionReasonInput] = useState('');
  const [deletePrConfirmData, setDeletePrConfirmData] = useState(null);
  const [deleteReasonInput, setDeleteReasonInput] = useState('');
  const [prDraftSavedTime, setPrDraftSavedTime] = useState(null);

  // -------------------------------------------------------------
  // PURCHASE ORDER (PO) FILTERING, SEARCH & MODAL STATE
  // -------------------------------------------------------------
  const [poFilter, setPoFilter] = useState('ALL'); // ALL | SENT_TO_SUPPLIER | PARTIALLY_RECEIVED | CLOSED | APPROVED
  const [poSearchQuery, setPoSearchQuery] = useState('');
  const [isRefreshingPo, setIsRefreshingPo] = useState(false);
  const [selectedPoDetails, setSelectedPoDetails] = useState(null);

  const handleRefreshPoTable = () => {
    setIsRefreshingPo(true);
    setPoSearchQuery('');
    useErpStore.getState().reloadFromStorage();
    setTimeout(() => {
      setIsRefreshingPo(false);
      setFeedback({ type: 'success', text: 'Purchase Orders & purchase contracts refreshed from live store.' });
    }, 300);
  };

  const getPoReceiptStats = useMemo(() => {
    const grnList = Array.isArray(grns) ? grns : [];
    const rcvByPo = new Map();
    grnList.forEach((g) => {
      const ref = String(g.poNumber || g.po_no || g.poId || '').trim().toUpperCase();
      if (!ref) return;
      const gQty = Number(g.receivedQuantity ?? g.quantityReceived ?? g.qtyReceived ?? g.received_qty ?? 0);
      if (gQty > 0) rcvByPo.set(ref, (rcvByPo.get(ref) || 0) + gQty);
    });
    return (po) => {
      const orderedQty = Number(
        po.totalQuantity ||
        (po.lines || []).reduce((sum, l) => sum + Number(l.orderedQty || l.quantity || 0), 0) ||
        po.quantity ||
        0
      );
      const lineRcv = (po.lines || []).reduce((sum, l) => sum + Number(l.receivedQty || l.received_qty || 0), 0);
      const poNoU = String(po.poNumber || '').trim().toUpperCase();
      const poIdU = String(po.id || '').trim().toUpperCase();
      const grnRcv = (poNoU && rcvByPo.get(poNoU)) || (poIdU && rcvByPo.get(poIdU)) || 0;
      const explicitRcv = Number(po.receivedQuantity ?? po.receivedQty ?? 0);
      const receivedQty = Math.max(grnRcv, lineRcv, explicitRcv);
      const balanceQty = Math.max(0, orderedQty - receivedQty);
      const stUpper = String(po.status || '').toUpperCase();
      const isClosedOrFull = stUpper === 'CLOSED' || stUpper === 'FULLY_RECEIVED' || (orderedQty > 0 && receivedQty >= orderedQty);
      const isPartial = stUpper === 'PARTIALLY_RECEIVED' || (receivedQty > 0 && orderedQty > 0 && receivedQty < orderedQty);
      const receiptStage = isClosedOrFull ? 'RECEIVED' : isPartial ? 'PARTIAL' : 'OPEN';
      const pct = orderedQty > 0 ? Math.min(100, Math.round((receivedQty / orderedQty) * 100)) : 0;
      return { orderedQty, receivedQty, balanceQty, receiptStage, pct };
    };
  }, [grns]);

  const poCounts = useMemo(() => {
    const list = purchaseOrders.length > 0 ? purchaseOrders : [];
    const activeForReceipt = list.filter(p => !['REJECTED', 'CANCELLED', 'DELETED'].includes(String(p.status || '').toUpperCase()));
    return {
      all: list.length,
      openStage: activeForReceipt.filter(p => getPoReceiptStats(p).receiptStage === 'OPEN').length,
      partialStage: activeForReceipt.filter(p => getPoReceiptStats(p).receiptStage === 'PARTIAL').length,
      receivedStage: activeForReceipt.filter(p => getPoReceiptStats(p).receiptStage === 'RECEIVED').length,
      sent: list.filter(p => (p.status || '').toUpperCase() === 'SENT_TO_SUPPLIER').length,
      partial: list.filter(p => (p.status || '').toUpperCase() === 'PARTIALLY_RECEIVED').length,
      closed: list.filter(p => (p.status || '').toUpperCase() === 'CLOSED').length,
      approved: list.filter(p => (p.status || '').toUpperCase() === 'APPROVED').length,
      pending: list.filter(p => (p.status || '').toUpperCase() === 'PENDING_APPROVAL').length,
      draft: list.filter(p => (p.status || '').toUpperCase() === 'DRAFT').length,
      rejected: list.filter(p => (p.status || '').toUpperCase() === 'REJECTED').length,
      deleted: deletedPurchaseOrders.length
    };
  }, [purchaseOrders, deletedPurchaseOrders, getPoReceiptStats]);

  const filteredPOs = useMemo(() => {
    let list = poFilter === 'DELETED' ? deletedPurchaseOrders : (purchaseOrders.length > 0 ? purchaseOrders : []);
    let res = list;
    if (poFilter === 'STAGE_OPEN') {
      res = res.filter(p => !['REJECTED', 'CANCELLED'].includes(String(p.status || '').toUpperCase()) && getPoReceiptStats(p).receiptStage === 'OPEN');
    } else if (poFilter === 'STAGE_PARTIAL') {
      res = res.filter(p => !['REJECTED', 'CANCELLED'].includes(String(p.status || '').toUpperCase()) && getPoReceiptStats(p).receiptStage === 'PARTIAL');
    } else if (poFilter === 'STAGE_RECEIVED') {
      res = res.filter(p => !['REJECTED', 'CANCELLED'].includes(String(p.status || '').toUpperCase()) && getPoReceiptStats(p).receiptStage === 'RECEIVED');
    } else if (poFilter !== 'ALL' && poFilter !== 'DELETED') {
      res = res.filter(p => (p.status || '').toUpperCase() === poFilter);
    }
    if (poSearchQuery.trim()) {
      const q = poSearchQuery.toLowerCase();
      res = res.filter(p =>
        (p.poNumber || '').toLowerCase().includes(q) ||
        (p.id || '').toLowerCase().includes(q) ||
        (p.requisitionId || '').toLowerCase().includes(q) ||
        (p.requisitionNo || '').toLowerCase().includes(q) ||
        (p.vendorName || '').toLowerCase().includes(q) ||
        (p.vendorCode || '').toLowerCase().includes(q) ||
        (p.buyer || '').toLowerCase().includes(q) ||
        (p.shipTo || '').toLowerCase().includes(q) ||
        (p.lines || []).some(l =>
          (l.itemCode || '').toLowerCase().includes(q) ||
          (l.itemName || '').toLowerCase().includes(q)
        )
      );
    }
    return res;
  }, [purchaseOrders, deletedPurchaseOrders, poFilter, poSearchQuery]);

  // -------------------------------------------------------------
  // SUPPLIER & PARTNER DIRECTORY FILTERING, SEARCH & MODAL STATE
  // -------------------------------------------------------------
  const [partnerFilter, setPartnerFilter] = useState('ALL'); // ALL | SUPPLIER | SUBCONTRACTOR | APPROVED | PENDING_APPROVAL
  const [partnerSearchQuery, setPartnerSearchQuery] = useState('');
  const [selectedPartnerDetails, setSelectedPartnerDetails] = useState(null);
  const [partnerPage, setPartnerPage] = useState(1);
  const partnerPageSize = 10;

  const partnerCounts = useMemo(() => {
    const list = displayVendors || [];
    return {
      all: list.length,
      suppliers: list.filter(v => (v.partner_type || '').toLowerCase() === 'supplier' || (v.category || '').toLowerCase().includes('cast') || (v.category || '').toLowerCase().includes('machin') || (v.code || '').startsWith('VEN')).length,
      subcontractors: list.filter(v => (v.partner_type || '').toLowerCase() === 'subcontractor' || (v.code || '').startsWith('SUB')).length,
      approved: list.filter(v => (v.status || '').toUpperCase() === 'APPROVED' || (v.partner_status || '').toLowerCase() === 'active').length,
      pending: list.filter(v => (v.status || '').toUpperCase() === 'PENDING_APPROVAL').length
    };
  }, [displayVendors]);

  const filteredPartners = useMemo(() => {
    const list = displayVendors || [];
    return list.filter(v => {
      if (partnerFilter === 'SUPPLIER') {
        const isSub = (v.partner_type || '').toLowerCase() === 'subcontractor' || (v.code || '').startsWith('SUB');
        if (isSub) return false;
      } else if (partnerFilter === 'SUBCONTRACTOR') {
        const isSub = (v.partner_type || '').toLowerCase() === 'subcontractor' || (v.code || '').startsWith('SUB');
        if (!isSub) return false;
      } else if (partnerFilter === 'APPROVED') {
        if ((v.status || '').toUpperCase() !== 'APPROVED' && (v.partner_status || '').toLowerCase() !== 'active') return false;
      } else if (partnerFilter === 'PENDING_APPROVAL') {
        if ((v.status || '').toUpperCase() !== 'PENDING_APPROVAL') return false;
      }

      if (partnerSearchQuery.trim()) {
        const q = partnerSearchQuery.toLowerCase();
        const code = (v.code || v.partner_code || v.id || '').toLowerCase();
        const name = (v.name || v.partner_name || '').toLowerCase();
        const city = (v.city || '').toLowerCase();
        const state = (v.state || '').toLowerCase();
        const contact = (v.contactPerson || v.contact_person || '').toLowerCase();
        const gstin = (v.gstin || '').toLowerCase();
        const email = (v.email || '').toLowerCase();
        return code.includes(q) || name.includes(q) || city.includes(q) || state.includes(q) || contact.includes(q) || gstin.includes(q) || email.includes(q);
      }
      return true;
    });
  }, [displayVendors, partnerFilter, partnerSearchQuery]);

  const totalPartnerPages = Math.max(1, Math.ceil(filteredPartners.length / partnerPageSize));
  const paginatedPartners = useMemo(() => {
    const start = (partnerPage - 1) * partnerPageSize;
    return filteredPartners.slice(start, start + partnerPageSize);
  }, [filteredPartners, partnerPage, partnerPageSize]);

  // Customizable Optional Field IDs (persisted in localStorage)
  const [selectedPrOptionalFieldIds, setSelectedPrOptionalFieldIds] = useState(() => {
    try {
      const saved = localStorage.getItem('flowtech_customized_pr_fields');
      return saved ? JSON.parse(saved) : ['costCenter', 'projectCode', 'budgetCap', 'specialInstructions'];
    } catch {
      return ['costCenter', 'projectCode', 'budgetCap', 'specialInstructions'];
    }
  });
  const [tempSelectedPrFieldIds, setTempSelectedPrFieldIds] = useState([]);

  // Create PR Form State
  const [prForm, setPrForm] = useState({
    department: 'Production',
    plant: 'Bangalore Plant',
    parentItemCode: 'FT-1530-ASM',
    parentItemName: 'Transformer Oil Pump Assembly',
    bomId: 'BOM0001',
    requiredDate: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
    priority: 'Normal',
    remarks: 'Material requirement derived from released BOM; illustrative transaction',
    productionQty: 5,
    // Optional field values
    costCenter: 'CC-MFG-BLR-01',
    projectCode: 'PRJ-PUMP-2026',
    budgetCap: 150000,
    paymentTerms: '30 Days Net',
    deliveryBay: 'Receiving Bay A',
    freightTerms: 'Door Delivery (FOB)',
    vehicleType: 'Heavy Commercial Vehicle',
    specialInstructions: '100% Inward QC inspection required upon gate receipt.',
    technicalJustification: 'Required for scheduled Q1 production batch.',
    quotationRef: 'RFQ-2026-089',
    expediteReason: '',
    purchaseType: 'Standard Production Material'
  });

  // Dynamic Assembly Options derived from live Engineering Items & BOMs
  const dynamicAssemblyOptions = useMemo(() => {
    const fromBoms = (boms || []).map(b => {
      const code = b.itemCode || b.productModel || b.bomNumber;
      return {
        code,
        name: b.itemName || b.productModel || `BOM ${b.bomNumber}`,
        bomId: b.bomNumber || b.id,
        itemId: b.itemCode || b.id
      };
    });
    const fromItems = (items || []).filter(i =>
      (i.type || i.item_type) === 'Finished Good' ||
      (i.category || i.item_category) === 'Pump' ||
      (i.code || '').endsWith('-ASM')
    ).map(i => {
      const code = i.code || i.item_code;
      const matchedBom = (boms || []).find(b =>
        (b.productModel && i.productModel && b.productModel.toUpperCase() === i.productModel.toUpperCase()) ||
        (b.itemCode && b.itemCode.toUpperCase() === code.toUpperCase()) ||
        (b.bomNumber && b.bomNumber.includes(code.replace('-ASM', '')))
      );
      return {
        code,
        name: i.name || i.item_name || 'Pump Assembly',
        bomId: matchedBom ? (matchedBom.bomNumber || matchedBom.id) : 'BOM0001',
        itemId: i.id || code
      };
    });
    const map = new Map();
    [...fromBoms, ...fromItems].forEach(opt => {
      if (opt.code && !map.has(opt.code.toUpperCase())) {
        map.set(opt.code.toUpperCase(), opt);
      }
    });
    PUMP_ASSEMBLY_OPTIONS.forEach(opt => {
      if (!map.has(opt.code.toUpperCase())) {
        map.set(opt.code.toUpperCase(), opt);
      }
    });
    return Array.from(map.values());
  }, [items, boms]);

  const handleParentPumpChange = (selectedCode) => {
    const opt = dynamicAssemblyOptions.find(p => p.code === selectedCode) || dynamicAssemblyOptions[0] || PUMP_ASSEMBLY_OPTIONS[0];
    setPrForm(prev => ({
      ...prev,
      parentItemCode: opt.code,
      parentItemName: opt.name,
      bomId: opt.bomId
    }));
  };

  const currentPrLines = useMemo(() => {
    const matchedBom = (boms || []).find(b =>
      (b.bomNumber && prForm.bomId && b.bomNumber.toUpperCase() === prForm.bomId.toUpperCase()) ||
      (b.id && prForm.bomId && b.id.toUpperCase() === prForm.bomId.toUpperCase()) ||
      (b.itemCode && prForm.parentItemCode && b.itemCode.toUpperCase() === prForm.parentItemCode.toUpperCase()) ||
      (b.productModel && prForm.parentItemCode && b.productModel.toUpperCase() === prForm.parentItemCode.toUpperCase())
    );

    let baseLines = [];
    if (matchedBom && Array.isArray(matchedBom.components) && matchedBom.components.length > 0) {
      baseLines = matchedBom.components.map((c, i) => ({
        itemId: c.itemId || c.id || c.itemCode || `item-${i + 1}`,
        itemCode: c.itemCode || c.code || `COMP-${i + 1}`,
        itemName: c.itemName || c.name || `Component ${i + 1}`,
        qtyPerBom: Number(c.quantity || c.qtyPerBom || c.qty) || 1,
        uom: c.uom || 'NOS',
        unitCostEstimate: Number(c.unitCost || c.standardCost || c.rate) || 500
      }));
    } else if (DEFAULT_PUMP_LINES[prForm.parentItemCode]) {
      baseLines = DEFAULT_PUMP_LINES[prForm.parentItemCode];
    } else {
      baseLines = DEFAULT_PUMP_LINES['FT-1530-ASM'] || [];
    }

    const prodQty = Math.max(1, Number(prForm.productionQty) || 1);
    return baseLines.map((line, idx) => {
      // Live wiring: automatically synchronize with updated Item Master from Engineering
      const liveItem = (items || []).find(i =>
        (i.code && line.itemCode && i.code.toUpperCase() === line.itemCode.toUpperCase()) ||
        (i.id === line.itemId)
      );

      const liveName = liveItem ? (liveItem.name || liveItem.item_name) : line.itemName;
      const liveUom = liveItem ? (liveItem.uom || liveItem.stock_uom) : (line.uom || 'NOS');
      const liveRate = (liveItem && liveItem.standardCost !== undefined && liveItem.standardCost !== null && Number(liveItem.standardCost) > 0)
        ? Number(liveItem.standardCost)
        : (Number(line.unitCostEstimate) || 4500);

      const requestedQty = prodQty * (Number(line.qtyPerBom) || 1);
      const estLineValue = requestedQty * liveRate;

      return {
        lineId: `L${idx + 1}`,
        itemId: liveItem ? liveItem.id : line.itemId,
        itemCode: line.itemCode,
        itemName: liveName,
        productionQty: prodQty,
        qtyPerBom: line.qtyPerBom,
        requestedQty,
        uom: liveUom,
        unitCostEstimate: liveRate,
        estimatedLineValue: estLineValue,
        lineStatus: 'Pending Approval'
      };
    });
  }, [prForm.parentItemCode, prForm.bomId, prForm.productionQty, items, boms]);

  const currentPrTotalValue = useMemo(() => {
    return currentPrLines.reduce((sum, l) => sum + (l.estimatedLineValue || 0), 0);
  }, [currentPrLines]);

  // Real-time auto-save draft timer
  useEffect(() => {
    if (isCreatePrModalOpen && prForm.parentItemCode) {
      const timer = setTimeout(() => {
        try {
          localStorage.setItem('flowtech_draft_pr_form', JSON.stringify({
            prForm,
            selectedPrOptionalFieldIds,
            savedAt: new Date().toISOString()
          }));
          setPrDraftSavedTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        } catch (e) {
          console.error('PR Draft auto-save error:', e);
        }
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [isCreatePrModalOpen, prForm, selectedPrOptionalFieldIds]);

  const handleOpenCreatePR = (existingDraft = null) => {
    try {
      const saved = localStorage.getItem('flowtech_customized_pr_fields');
      if (saved) setSelectedPrOptionalFieldIds(JSON.parse(saved));
    } catch (e) { }

    if (existingDraft) {
      setPrForm({
        ...existingDraft,
        id: existingDraft.id,
        requisitionNo: existingDraft.requisitionNo,
        productionQty: existingDraft.productionQty || existingDraft.lines?.[0]?.productionQty || 5
      });
      if (existingDraft.customizedFieldIds) {
        setSelectedPrOptionalFieldIds(existingDraft.customizedFieldIds);
      }
    } else {
      setPrForm({
        id: null,
        requisitionNo: null,
        department: 'Production',
        plant: 'Bangalore Plant',
        parentItemCode: 'FT-1530-ASM',
        parentItemName: 'Transformer Oil Pump Assembly',
        bomId: 'BOM0001',
        requiredDate: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
        priority: 'Normal',
        remarks: 'Material requirement derived from released BOM; illustrative transaction',
        productionQty: 5,
        costCenter: 'CC-MFG-BLR-01',
        projectCode: 'PRJ-PUMP-2026',
        budgetCap: 150000,
        paymentTerms: '30 Days Net',
        deliveryBay: 'Receiving Bay A',
        freightTerms: 'Door Delivery (FOB)',
        vehicleType: 'Heavy Commercial Vehicle',
        specialInstructions: '100% Inward QC inspection required upon gate receipt.',
        technicalJustification: 'Required for scheduled Q1 production batch.',
        quotationRef: 'RFQ-2026-089',
        expediteReason: '',
        purchaseType: 'Standard Production Material'
      });
    }

    setIsCreatePrModalOpen(true);
  };

  const handleSavePr = (asStatus = 'DRAFT') => {
    try {
      // If updating an existing draft PR, update in-place without creating a duplicate record
      if (prForm.id) {
        updatePurchaseRequisition(prForm.id, {
          department: prForm.department,
          plant: prForm.plant,
          parentItemCode: prForm.parentItemCode,
          parentItemName: prForm.parentItemName,
          bomId: prForm.bomId,
          requiredDate: prForm.requiredDate,
          priority: prForm.priority,
          status: asStatus,
          remarks: prForm.remarks,
          productionQty: Number(prForm.productionQty) || 1,
          lines: currentPrLines,
          itemCount: currentPrLines.length,
          totalQuantity: currentPrLines.reduce((s, l) => s + (Number(l.requestedQty) || 0), 0),
          totalEstimatedValue: currentPrTotalValue,
          costCenter: prForm.costCenter,
          projectCode: prForm.projectCode,
          budgetCap: prForm.budgetCap,
          paymentTerms: prForm.paymentTerms,
          deliveryBay: prForm.deliveryBay,
          freightTerms: prForm.freightTerms,
          vehicleType: prForm.vehicleType,
          specialInstructions: prForm.specialInstructions,
          technicalJustification: prForm.technicalJustification,
          quotationRef: prForm.quotationRef,
          expediteReason: prForm.expediteReason,
          purchaseType: prForm.purchaseType,
          customizedFieldIds: selectedPrOptionalFieldIds
        });
        localStorage.removeItem('flowtech_draft_pr_form');
        setIsCreatePrModalOpen(false);
        setFeedback({
          type: 'success',
          text: asStatus === 'DRAFT'
            ? `Purchase Requisition ${prForm.requisitionNo} draft updated!`
            : `Purchase Requisition ${prForm.requisitionNo} submitted for Purchase Manager approval!`
        });
        return;
      }

      // Create a brand new PR
      const newPr = createPurchaseRequisition({
        requisitionDate: new Date().toISOString().split('T')[0],
        department: prForm.department,
        plant: prForm.plant,
        parentItemId: PUMP_ASSEMBLY_OPTIONS.find(p => p.code === prForm.parentItemCode)?.id || 'ITM001',
        parentItemCode: prForm.parentItemCode,
        parentItemName: prForm.parentItemName,
        bomId: prForm.bomId,
        requiredDate: prForm.requiredDate,
        priority: prForm.priority,
        status: asStatus,
        remarks: prForm.remarks,
        lines: currentPrLines,
        costCenter: prForm.costCenter,
        projectCode: prForm.projectCode,
        budgetCap: prForm.budgetCap,
        paymentTerms: prForm.paymentTerms,
        deliveryBay: prForm.deliveryBay,
        freightTerms: prForm.freightTerms,
        vehicleType: prForm.vehicleType,
        specialInstructions: prForm.specialInstructions,
        technicalJustification: prForm.technicalJustification,
        quotationRef: prForm.quotationRef,
        expediteReason: prForm.expediteReason,
        purchaseType: prForm.purchaseType,
        customizedFieldIds: selectedPrOptionalFieldIds
      });

      localStorage.removeItem('flowtech_draft_pr_form');
      setIsCreatePrModalOpen(false);
      setFeedback({
        type: 'success',
        text: asStatus === 'DRAFT'
          ? `Purchase Requisition ${newPr.requisitionNo} saved to Drafts!`
          : `Purchase Requisition ${newPr.requisitionNo} submitted for Purchase Manager approval!`
      });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleRefreshPrTable = () => {
    setIsRefreshingPr(true);
    setPrSearchQuery('');
    useErpStore.getState().reloadFromStorage();
    setTimeout(() => {
      setIsRefreshingPr(false);
      setFeedback({ type: 'success', text: 'Purchase Requisitions & approval status refreshed from live store.' });
    }, 300);
  };

  const handleApprovePrAction = (pr) => {
    try {
      approvePurchaseRequisition(pr.id || pr.requisitionNo, currentEmployee, 'Verified against technical BOM & budget');
      setFeedback({ type: 'success', text: `Purchase Requisition ${pr.requisitionNo} successfully approved!` });
      if (selectedPrDetails && (selectedPrDetails.id === pr.id || selectedPrDetails.requisitionNo === pr.requisitionNo)) {
        setSelectedPrDetails(null);
      }
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleConfirmRejectPr = () => {
    if (!rejectPrModalData) return;
    if (!rejectionReasonInput.trim()) {
      setFeedback({ type: 'error', text: 'Please specify a rejection reason.' });
      return;
    }
    try {
      rejectPurchaseRequisition(rejectPrModalData.id || rejectPrModalData.requisitionNo, currentEmployee, rejectionReasonInput.trim());
      setFeedback({ type: 'success', text: `Purchase Requisition ${rejectPrModalData.requisitionNo} returned to creator with reason logged.` });
      setRejectPrModalData(null);
      setRejectionReasonInput('');
      if (selectedPrDetails && (selectedPrDetails.id === rejectPrModalData.id || selectedPrDetails.requisitionNo === rejectPrModalData.requisitionNo)) {
        setSelectedPrDetails(null);
      }
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };


  // -------------------------------------------------------------
  // PROCUREMENT INLINE REPORTS DATASETS & EXPORT
  // -------------------------------------------------------------
  const requisitionsReportDataset = useMemo(() => {
    return purchaseRequisitions.map(pr => {
      const totalLines = (pr.lines || []).length;
      const estVal = pr.totalEstimatedValue || (pr.lines || []).reduce((acc, l) => acc + (Number(l.estimatedLineValue || l.estimatedTotal || 0) || (Number(l.requestedQty || 0) * Number(l.unitCostEstimate || 0))), 0);
      return {
        prNumber: pr.requisitionNo,
        requisitionDate: pr.requisitionDate || (pr.createdAt ? pr.createdAt.split('T')[0] : '2026-01-15'),
        parentItemCode: pr.parentItemCode || pr.bomId || 'FT-1530-ASM',
        parentItemName: pr.parentItemName || pr.productModel || 'Transformer Oil Pump Assembly',
        department: pr.department || 'Production',
        priority: pr.priority || 'NORMAL',
        totalLines,
        totalEstimatedValue: estVal,
        status: pr.status || 'DRAFT',
        requestedBy: pr.requestedBy || pr.createdBy || 'Purchase Staff',
        approvedBy: pr.approvedBy || pr.rejectedBy || '-'
      };
    });
  }, [purchaseRequisitions]);

  const poReportDataset = useMemo(() => {
    return purchaseOrders.map(po => {
      const totalAmt = Number(po.totalAmount) || (Number(po.quantity || 0) * Number(po.rate || 0)) || 120000;
      const totalQty = po.totalQuantity || (po.lines || []).reduce((sum, l) => sum + (l.orderedQty || 0), 0) || po.quantity || 10;
      return {
        poNumber: po.poNumber,
        orderDate: po.orderDate || (po.createdAt ? po.createdAt.split('T')[0] : '2026-02-01'),
        requisitionNo: po.requisitionNo || po.requisitionId || '-',
        vendorName: po.vendorName || 'Vendor Partner',
        vendorCode: po.vendorCode || 'VEN001',
        totalQuantity: totalQty,
        totalAmount: totalAmt,
        expectedDeliveryDate: po.expectedDeliveryDate || '2026-02-28',
        buyer: po.buyer || po.createdBy || 'Purchase Staff',
        status: po.status || 'DRAFT',
        approvedBy: po.approvedBy || po.rejectedBy || '-'
      };
    });
  }, [purchaseOrders]);

  const supplierReportDataset = useMemo(() => {
    return vendors.map(v => {
      return {
        vendorName: v.name,
        vendorCode: v.code,
        category: v.category || 'Raw Materials',
        type: v.type || 'Manufacturer',
        gstin: v.gstin || '29AABCS1429B1Z2',
        paymentTerms: v.paymentTerms || '30 Days Net',
        cityState: v.cityState || (v.address ? v.address.split(',')[1]?.trim() : 'Bangalore, KA') || 'Bangalore, KA',
        contactPerson: v.contactPerson || 'Vendor Representative',
        phone: v.phone || '+91 98450 12345',
        status: v.status || 'APPROVED'
      };
    });
  }, [vendors]);

  const auditReportDataset = useMemo(() => {
    const prLogs = purchaseRequisitions.map(pr => ({
      docType: 'Requisition (PR)',
      docNumber: pr.requisitionNo,
      date: pr.requisitionDate || (pr.createdAt ? pr.createdAt.split('T')[0] : '2026-01-15'),
      maker: pr.requestedBy || pr.createdBy || 'Purchase Staff',
      checker: pr.approvedBy || pr.rejectedBy || (pr.status === 'PENDING_APPROVAL' ? 'Awaiting Sign-Off' : 'Self/Draft'),
      status: pr.status || 'DRAFT',
      auditRemarks: pr.rejectionReason || pr.approvalRemarks || pr.remarks || 'Standard requisition workflow'
    }));
    const poLogs = purchaseOrders.map(po => ({
      docType: 'Purchase Order (PO)',
      docNumber: po.poNumber,
      date: po.orderDate || (po.createdAt ? po.createdAt.split('T')[0] : '2026-02-01'),
      maker: po.buyer || po.createdBy || 'Purchase Staff',
      checker: po.approvedBy || po.rejectedBy || (po.status === 'PENDING_APPROVAL' ? 'Awaiting Sign-Off' : 'Self/Draft'),
      status: po.status || 'DRAFT',
      auditRemarks: po.rejectionReason || po.remarks || 'Commercial order transaction'
    }));
    return [...prLogs, ...poLogs];
  }, [purchaseRequisitions, purchaseOrders]);

  const activeReportConfig = useMemo(() => {
    switch (activeReportType) {
      case 'po-commitments':
        return {
          id: 'po-commitments',
          title: 'PO Commitments',
          description: 'Active commercial commitments, delivery schedules, vendor allocations, and goods inward pipeline.',
          columns: PO_REPORT_COLUMNS,
          rows: poReportDataset
        };
      case 'supplier-spend':
        return {
          id: 'supplier-spend',
          title: 'Supplier Spend Matrix',
          description: 'Vendor master spend, category classifications, tax compliance, and purchase contact directory.',
          columns: SUPPLIER_REPORT_COLUMNS,
          rows: supplierReportDataset
        };
      case 'audit-authorization':
        return {
          id: 'audit-authorization',
          title: 'Audit & Sign-offs',
          description: 'Comprehensive audit log of requisition sign-offs, manager approvals, rejections, and commercial audit remarks.',
          columns: AUDIT_REPORT_COLUMNS,
          rows: auditReportDataset
        };
      case 'requisitions-summary':
      default:
        return {
          id: 'requisitions-summary',
          title: 'Requisitions Summary',
          description: 'Departmental material demand, BOM requirements, budget authorizations, and approval velocity.',
          columns: REQUISITIONS_REPORT_COLUMNS,
          rows: requisitionsReportDataset
        };
    }
  }, [activeReportType, requisitionsReportDataset, poReportDataset, supplierReportDataset, auditReportDataset]);

  const reportSupplierOptions = useMemo(() => {
    const set = new Set();
    (activeReportConfig.rows || []).forEach(r => {
      const s = r.vendorName || r.supplierName || r.supplier || r.vendor || r.supplier_name;
      if (s && String(s).trim() && String(s).trim() !== '-') set.add(String(s).trim());
    });
    return Array.from(set).sort();
  }, [activeReportConfig.rows]);

  const filteredReportRows = useMemo(() => {
    let list = activeReportConfig.rows;
    if (reportSupplierFilter && reportSupplierFilter !== 'ALL') {
      list = list.filter(row => {
        const s = row.vendorName || row.supplierName || row.supplier || row.vendor || row.supplier_name;
        return String(s || '').trim() === reportSupplierFilter;
      });
    }
    if (reportDateRange && reportDateRange !== 'ALL' && reportDateRange !== 'All Time') {
      const now = new Date();
      let startBound = null;
      let endBound = null;
      if (reportDateRange === 'THIS_MONTH' || reportDateRange === 'This Month') {
        startBound = new Date(now.getFullYear(), now.getMonth(), 1);
        endBound = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
      } else if (reportDateRange === 'LAST_30' || reportDateRange === 'Last 30 Days') {
        startBound = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        endBound = now;
      } else if (reportDateRange === 'LAST_90' || reportDateRange === 'Last 90 Days') {
        startBound = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        endBound = now;
      } else if (reportDateRange === 'Last 7 Days') {
        startBound = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        endBound = now;
      } else if (String(reportDateRange).includes(' to ')) {
        const [s, e] = String(reportDateRange).split(' to ').map(x => new Date(x.trim()));
        if (!isNaN(s.getTime())) startBound = s;
        if (!isNaN(e.getTime())) {
          e.setHours(23, 59, 59, 999);
          endBound = e;
        }
      }
      if (startBound || endBound) {
        list = list.filter(row => {
          const dStr = row.date || row.orderDate || row.requisitionDate;
          if (!dStr) return true;
          const d = new Date(dStr);
          if (isNaN(d.getTime())) return true;
          if (startBound && d < startBound) return false;
          if (endBound && d > endBound) return false;
          return true;
        });
      }
    }
    if (reportSearchQuery.trim()) {
      const q = reportSearchQuery.toLowerCase();
      list = list.filter(row =>
        Object.values(row).some(v => String(v || '').toLowerCase().includes(q))
      );
    }
    return list;
  }, [activeReportConfig.rows, reportSupplierFilter, reportDateRange, reportSearchQuery]);

  const reportPageSize = 10;
  const reportTotalPages = Math.ceil(filteredReportRows.length / reportPageSize) || 1;
  const paginatedReportRows = useMemo(() => {
    const start = (reportPage - 1) * reportPageSize;
    return filteredReportRows.slice(start, start + reportPageSize);
  }, [filteredReportRows, reportPage]);

  useEffect(() => {
    setReportPage(1);
  }, [activeReportType, reportSupplierFilter, reportDateRange, reportSearchQuery]);

  useEffect(() => {
    setReportSupplierFilter('ALL');
  }, [activeReportType]);

  const handleExportPurchaseReport = () => {
    if (filteredReportRows.length === 0) {
      setFeedback({ type: 'error', text: 'No records available to export for this report.' });
      return;
    }
    const metadata = {
      title: activeReportConfig.title,
      department: 'PURCHASE',
      dateRange: reportDateRange || 'Current Operational Horizon',
      generatedBy: `${currentEmployee?.name || 'Authorized Buyer'} (${effectiveRole || 'PURCHASE_STAFF'})`
    };
    const columnsToExport = activeReportConfig.columns.filter(c =>
      reportVisibleColumns.length === 0 || reportVisibleColumns.includes(c.key)
    );
    exportTableToExcel(
      activeReportConfig.id,
      columnsToExport,
      filteredReportRows,
      metadata
    );
    setFeedback({ type: 'success', text: `Exported ${filteredReportRows.length} report rows to Excel.` });
  };

  const handleConfirmRejectPo = () => {
    if (!rejectPoModalData) return;
    if (!poRejectionReasonInput.trim()) {
      setFeedback({ type: 'error', text: 'Please specify a rejection reason.' });
      return;
    }
    try {
      rejectPO(rejectPoModalData.id || rejectPoModalData.poNumber, currentEmployee, poRejectionReasonInput.trim());
      setFeedback({ type: 'success', text: `Purchase Order ${rejectPoModalData.poNumber} rejected and returned to Purchase Staff.` });
      setRejectPoModalData(null);
      setPoRejectionReasonInput('');
      if (selectedPoDetails && (selectedPoDetails.id === rejectPoModalData.id || selectedPoDetails.poNumber === rejectPoModalData.poNumber)) {
        setSelectedPoDetails(null);
      }
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleConfirmResubmitPr = () => {
    if (!resubmitPrModalData) return;
    try {
      resubmitPurchaseRequisition(resubmitPrModalData.id || resubmitPrModalData.requisitionNo, currentEmployee, resubmitPrNote.trim());
      setFeedback({ type: 'success', text: `Purchase Requisition ${resubmitPrModalData.requisitionNo} rectified and resubmitted for Manager sign-off!` });
      setResubmitPrModalData(null);
      setResubmitPrNote('');
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleConfirmResubmitPo = () => {
    if (!resubmitPoModalData) return;
    try {
      resubmitPO(resubmitPoModalData.id || resubmitPoModalData.poNumber, currentEmployee, resubmitPoNote.trim());
      setFeedback({ type: 'success', text: `Purchase Order ${resubmitPoModalData.poNumber} rectified and resubmitted for Manager approval!` });
      setResubmitPoModalData(null);
      setResubmitPoNote('');
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleConfirmDeletePr = () => {
    if (!deletePrConfirmData) return;
    try {
      deletePurchaseRequisition(deletePrConfirmData.id || deletePrConfirmData.requisitionNo, deleteReasonInput.trim() || 'Obsolete / superseded material requisition');
      setFeedback({ type: 'success', text: `Purchase Requisition ${deletePrConfirmData.requisitionNo} moved to Deleted Tracking.` });
      setDeletePrConfirmData(null);
      setDeleteReasonInput('');
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleRestorePrAction = (pr) => {
    try {
      restorePurchaseRequisition(pr.id || pr.requisitionNo);
      setFeedback({ type: 'success', text: `Purchase Requisition ${pr.requisitionNo} restored successfully!` });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const prCounts = useMemo(() => {
    return {
      all: purchaseRequisitions.length,
      draft: purchaseRequisitions.filter(pr => (pr.status || '').toUpperCase() === 'DRAFT').length,
      pending: purchaseRequisitions.filter(pr => (pr.status || '').toUpperCase() === 'PENDING_APPROVAL').length,
      approved: purchaseRequisitions.filter(pr => (pr.status || '').toUpperCase() === 'APPROVED').length,
      ordered: purchaseRequisitions.filter(pr => (pr.status || '').toUpperCase() === 'ORDERED').length,
      closed: purchaseRequisitions.filter(pr => (pr.status || '').toUpperCase() === 'CLOSED').length,
      rejected: purchaseRequisitions.filter(pr => (pr.status || '').toUpperCase() === 'REJECTED').length,
      deleted: deletedPurchaseRequisitions.length
    };
  }, [purchaseRequisitions, deletedPurchaseRequisitions]);

  // Dedicated Pending Approval lists (Strictly PENDING_APPROVAL only)
  const pendingPrs = useMemo(() => {
    return purchaseRequisitions.filter(pr => (pr.status || '').toUpperCase() === 'PENDING_APPROVAL');
  }, [purchaseRequisitions]);

  const pendingPos = useMemo(() => {
    return purchaseOrders.filter(po => (po.status || '').toUpperCase() === 'PENDING_APPROVAL');
  }, [purchaseOrders]);

  const filteredPRs = useMemo(() => {
    let list = prFilter === 'DELETED' ? deletedPurchaseRequisitions : purchaseRequisitions;

    if (prFilter !== 'ALL' && prFilter !== 'DELETED') {
      list = list.filter(pr => (pr.status || '').toUpperCase() === prFilter);
    } else if (prFilter === 'ALL') {
      // Clean PR flow: Converted PRs transition to the PO section and are removed from the active PR queue
      list = list.filter(pr => (pr.status || '').toUpperCase() !== 'ORDERED');
    }

    if (prSearchQuery.trim()) {
      const q = prSearchQuery.toLowerCase();
      list = list.filter(pr =>
        (pr.requisitionNo || '').toLowerCase().includes(q) ||
        (pr.parentItemCode || '').toLowerCase().includes(q) ||
        (pr.parentItemName || '').toLowerCase().includes(q) ||
        (pr.department || '').toLowerCase().includes(q) ||
        (pr.plant || '').toLowerCase().includes(q) ||
        (pr.requestedBy || '').toLowerCase().includes(q) ||
        (pr.priority || '').toLowerCase().includes(q) ||
        (pr.bomId || '').toLowerCase().includes(q)
      );
    }

    return list;
  }, [purchaseRequisitions, deletedPurchaseRequisitions, prFilter, prSearchQuery]);

  // 10-Row Pagination for PRs
  const [prPage, setPrPage] = useState(1);
  const prPageSize = 10;
  const prTotalPages = Math.ceil(filteredPRs.length / prPageSize) || 1;
  const paginatedPRs = useMemo(() => {
    const start = (prPage - 1) * prPageSize;
    return filteredPRs.slice(start, start + prPageSize);
  }, [filteredPRs, prPage]);

  useEffect(() => {
    setPrPage(1);
  }, [prFilter, prSearchQuery]);

  // Top 5 Rejected Items (Returned to Staff) for Manager Audit & Exception Tracking
  const topRejectedPurchaseItems = useMemo(() => {
    const rejectedPRs = purchaseRequisitions
      .filter(pr => (pr.status || '').toUpperCase() === 'REJECTED')
      .map(pr => ({
        type: 'PR',
        id: pr.id || pr.requisitionNo,
        code: pr.requisitionNo || pr.id || 'PR-REF',
        title: pr.parentItemName || pr.parentItemCode || 'Purchase Requisition',
        subtitle: pr.department || 'Stores / Sourcing',
        requestedBy: pr.requestedBy || 'Purchase Staff',
        remarks: pr.rejectionRemarks || pr.remarks || 'Returned by manager for specification/price correction',
        date: pr.rejectionDate || pr.updatedAt || pr.createdAt || 'Recent',
        targetNav: () => handleCreatorNav('requisitions', 'rejected')
      }));

    const rejectedPOs = purchaseOrders
      .filter(po => (po.status || '').toUpperCase() === 'REJECTED')
      .map(po => ({
        type: 'PO',
        id: po.id || po.poNumber,
        code: po.poNumber || po.id || 'PO-REF',
        title: po.vendorName || 'Purchase Order',
        subtitle: `₹${Number(po.totalAmount || 0).toLocaleString('en-IN')}`,
        requestedBy: po.createdBy || 'Purchase Staff',
        remarks: po.rejectionRemarks || po.remarks || 'Returned by manager for quotation review',
        date: po.rejectionDate || po.updatedAt || po.createdAt || 'Recent',
        targetNav: () => handleCreatorNav('orders', 'rejected')
      }));

    return [...rejectedPRs, ...rejectedPOs].slice(0, 5);
  }, [purchaseRequisitions, purchaseOrders]);

  // 10-Row Pagination for POs
  const [poPage, setPoPage] = useState(1);
  const poPageSize = 10;
  const poTotalPages = Math.ceil(filteredPOs.length / poPageSize) || 1;
  const paginatedPOs = useMemo(() => {
    const start = (poPage - 1) * poPageSize;
    return filteredPOs.slice(start, start + poPageSize);
  }, [filteredPOs, poPage]);

  useEffect(() => {
    setPoPage(1);
  }, [poFilter, poSearchQuery]);

  // Form states for Vendor Creation
  const [vendorForm, setVendorForm] = useState({
    code: '',
    name: '',
    category: 'Raw Materials', // Raw Materials | Subcontractor / Job Work | Hardware | Packaging
    type: 'Manufacturer',
    contactPerson: '',
    phone: '',
    email: '',
    address: '',
    gstin: '',
    paymentTerms: '30 Days Net',
    deliveryTerms: 'Door Delivery / Ex-Works'
  });

  // Form states for PO Creation
  const [poForm, setPoForm] = useState({
    poType: 'RAW_MATERIAL',
    vendorId: '',
    itemId: '',
    quantity: 100,
    rate: 450,
    expectedDeliveryDate: '',
    purchaseConditions: 'Standard Flowtech Quality Acceptance Terms apply. 100% Inward QC inspection.',
    supportingDocRef: '',
    linkedPrId: '',
    linkedPrNumber: ''
  });

  // Form states for Vendor-Item mapping
  const [mapForm, setMapForm] = useState({
    vendorId: '',
    itemId: '',
    standardRate: 450,
    leadTimeDays: 7
  });

  const handleCreateVendor = (e) => {
    e.preventDefault();
    try {
      const v = createVendor(vendorForm);
      setFeedback({ type: 'success', text: `Vendor ${v.name} (${v.code}) submitted for Purchase Head approval!` });
      setVendorForm({
        code: '',
        name: '',
        category: 'Raw Materials',
        type: 'Manufacturer',
        contactPerson: '',
        phone: '',
        email: '',
        address: '',
        gstin: '',
        paymentTerms: '30 Days Net',
        deliveryTerms: 'Door Delivery / Ex-Works'
      });
      setActiveTab('vendors');
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleApproveVendor = (vId) => {
    try {
      approveVendor(vId, currentEmployee);
      setFeedback({ type: 'success', text: 'Vendor approved! Now available for Purchase Orders.' });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleOpenCreatePO = (initialPoData = null) => {
    if (initialPoData) {
      setPoForm(prev => ({
        ...prev,
        ...initialPoData
      }));
    } else {
      setPoForm(prev => ({
        ...prev,
        linkedPrId: '',
        linkedPrNumber: '',
        supportingDocRef: '',
        expectedDeliveryDate: prev.expectedDeliveryDate || new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10)
      }));
    }
    setIsCreatePoModalOpen(true);
  };

  const handleSelectPrForPo = (selectedPr) => {
    if (!selectedPr) {
      setPoForm(prev => ({ ...prev, linkedPrId: '', linkedPrNumber: '' }));
      return;
    }
    const firstLine = selectedPr.lines?.[0];
    const totalQty = selectedPr.lines?.reduce((s, l) => s + (Number(l.requestedQty) || 0), 0) || Number(firstLine?.requestedQty) || 10;
    const estRate = firstLine?.unitCostEstimate ? Number(firstLine.unitCostEstimate) : 450;

    // Auto-match item
    const itemCode = firstLine?.itemCode || selectedPr.parentItemCode || '';
    const matchedItem = items.find(i =>
      (i.code && itemCode && i.code.toUpperCase() === itemCode.toUpperCase()) ||
      (i.id === firstLine?.itemId)
    ) || approvedItems[0];

    // Auto-match vendor
    const matchedMapping = (vendorItemMappings || []).find(m =>
      (m.itemCode && itemCode && m.itemCode.toUpperCase() === itemCode.toUpperCase()) ||
      (m.itemId === matchedItem?.id)
    );
    const defaultVendor = approvedVendors.find(v => v.id === matchedMapping?.vendorId) || approvedVendors[0];

    setPoForm(prev => ({
      ...prev,
      linkedPrId: selectedPr.id || selectedPr.requisitionNo,
      linkedPrNumber: selectedPr.requisitionNo,
      vendorId: defaultVendor?.id || prev.vendorId,
      itemId: matchedItem?.id || prev.itemId,
      quantity: totalQty,
      rate: matchedMapping?.standardRate || estRate,
      expectedDeliveryDate: selectedPr.requiredDate || prev.expectedDeliveryDate || new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
      supportingDocRef: selectedPr.requisitionNo,
      purchaseConditions: selectedPr.specialInstructions || `Generated from Approved Requisition ${selectedPr.requisitionNo}. Standard QC verification required.`
    }));
    setFeedback({
      type: 'info',
      text: `Loaded lines and details from Requisition ${selectedPr.requisitionNo}. Verify terms and submit for approval.`
    });
  };

  const handleConvertPrToPo = (pr) => {
    try {
      const firstLine = pr.lines?.[0];
      const totalQty = pr.lines?.reduce((s, l) => s + (Number(l.requestedQty) || 0), 0) || 10;
      const estRate = firstLine?.unitCostEstimate ? Number(firstLine.unitCostEstimate) : 450;

      // Auto-match item
      const itemCode = firstLine?.itemCode || pr.parentItemCode || '';
      const matchedItem = items.find(i =>
        (i.code && itemCode && i.code.toUpperCase() === itemCode.toUpperCase()) ||
        (i.id === firstLine?.itemId)
      ) || approvedItems[0];

      // Auto-match vendor
      const matchedMapping = (vendorItemMappings || []).find(m =>
        (m.itemCode && itemCode && m.itemCode.toUpperCase() === itemCode.toUpperCase()) ||
        (m.itemId === matchedItem?.id)
      );
      const defaultVendor = approvedVendors.find(v => v.id === matchedMapping?.vendorId) || approvedVendors[0];

      const po = createPurchaseOrder({
        poType: 'RAW_MATERIAL',
        vendorId: defaultVendor?.id,
        vendorCode: defaultVendor?.code,
        vendorName: defaultVendor?.name,
        itemId: matchedItem?.id,
        itemCode: matchedItem?.code,
        itemName: matchedItem?.name,
        description: matchedItem?.technicalSpecification || matchedItem?.description || pr.description,
        quantity: totalQty,
        rate: matchedMapping?.standardRate || estRate,
        uom: matchedItem?.uom || 'Nos',
        expectedDeliveryDate: pr.requiredDate || new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
        purchaseConditions: pr.specialInstructions || `Generated from Approved Requisition ${pr.requisitionNo}. Standard QC verification required.`,
        supportingDocRef: pr.requisitionNo,
        prId: pr.id || pr.requisitionNo,
        prNumber: pr.requisitionNo,
        lines: (pr.lines || []).map((l, idx) => ({
          lineNo: idx + 1,
          itemId: l.itemId || matchedItem?.id,
          itemCode: l.itemCode || matchedItem?.code,
          itemName: l.itemName || matchedItem?.name,
          quantity: Number(l.requestedQty) || 1,
          uom: l.uom || matchedItem?.uom || 'Nos',
          rate: Number(l.unitCostEstimate) || matchedMapping?.standardRate || estRate
        })),
        status: 'PENDING_APPROVAL'
      });

      // Synchronize linked PR status to ORDERED so it is removed from active PR queue
      updatePurchaseRequisition(pr.id || pr.requisitionNo, {
        status: 'ORDERED',
        linkedPoNumber: po.poNumber
      });

      // Navigate immediately to the POs tab
      setCreatorNavSection('orders');
      setCreatorSubSection('all');
      setActiveTab('pos');
      setPoFilter('ALL');
      try {
        setSearchParams({ tab: 'orders' });
      } catch { }
      setFeedback({
        type: 'success',
        text: `Purchase Order ${po.poNumber} created and routed to Purchase Manager for sign-off! Requisition ${pr.requisitionNo} moved to Ordered archive.`
      });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Error generating Purchase Order.' });
    }
  };

  const handleCreatePO = (e) => {
    e.preventDefault();
    try {
      const vendor = vendors.find(v => v.id === poForm.vendorId);
      const item = items.find(i => i.id === poForm.itemId);

      if (!vendor) throw new Error('Please select an approved vendor.');
      if (!item) throw new Error('Please select an approved engineering item.');
      if (item.status !== 'APPROVED') throw new Error('Cannot issue PO for unapproved item.');
      if (!poForm.quantity || Number(poForm.quantity) <= 0) throw new Error('Order quantity must be greater than 0.');
      if (poForm.rate === '' || Number(poForm.rate) <= 0) throw new Error('Unit rate must be greater than 0.');
      if (!poForm.expectedDeliveryDate) throw new Error('Expected delivery date is required.');
      const todayIso = new Date().toISOString().split('T')[0];
      if (poForm.expectedDeliveryDate < todayIso) throw new Error('Expected delivery date cannot be in the past.');

      const po = createPurchaseOrder({
        poType: poForm.poType,
        vendorId: vendor.id,
        vendorCode: vendor.code,
        vendorName: vendor.name,
        itemId: item.id,
        itemCode: item.code,
        itemName: item.name,
        description: item.technicalSpecification || item.description,
        quantity: poForm.quantity,
        rate: poForm.rate,
        uom: item.uom,
        expectedDeliveryDate: poForm.expectedDeliveryDate,
        purchaseConditions: poForm.purchaseConditions,
        supportingDocRef: poForm.supportingDocRef,
        prId: poForm.linkedPrId || null,
        prNumber: poForm.linkedPrNumber || null
      });

      // Synchronize linked PR status to ORDERED
      if (poForm.linkedPrId) {
        updatePurchaseRequisition(poForm.linkedPrId, {
          status: 'ORDERED',
          linkedPoNumber: po.poNumber
        });
      }

      setFeedback({ type: 'success', text: `Purchase Order ${po.poNumber} created and submitted for Purchase Manager approval!` });
      setIsCreatePoModalOpen(false);
      setActiveTab('pos');
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleApprovePO = (poId) => {
    try {
      approvePO(poId, currentEmployee);
      setFeedback({ type: 'success', text: 'Purchase Order approved! Stores department notified for goods receipt.' });
      if (selectedPoDetails && (selectedPoDetails.id === poId || selectedPoDetails.poNumber === poId)) {
        setSelectedPoDetails(prev => prev ? { ...prev, status: 'APPROVED', approvedBy: currentEmployee?.name || 'Executive Management (CEO)' } : null);
      }
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleRejectPO = (poId, reason) => {
    try {
      const r = reason || window.prompt('Enter audit reason for returning / rejecting Purchase Order:') || 'PO pricing or terms require renegotiation.';
      rejectPO(poId, currentEmployee, r);
      setFeedback({ type: 'success', text: 'Purchase Order rejected and returned to Purchase Staff.' });
      if (selectedPoDetails && (selectedPoDetails.id === poId || selectedPoDetails.poNumber === poId)) {
        setSelectedPoDetails(null);
      }
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleMapSubmit = (e) => {
    e.preventDefault();
    try {
      const v = vendors.find(x => x.id === mapForm.vendorId);
      const it = items.find(x => x.id === mapForm.itemId);
      if (!v || !it) throw new Error('Select both vendor and item.');

      createVendorItemMapping({
        vendorId: v.id,
        vendorCode: v.code,
        vendorName: v.name,
        itemId: it.id,
        itemCode: it.code,
        itemName: it.name,
        standardRate: mapForm.standardRate,
        leadTimeDays: mapForm.leadTimeDays
      });
      setFeedback({ type: 'success', text: `Mapped ${v.name} to ${it.code} successfully.` });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F4F4] flex flex-col font-sans p-4 sm:p-6 pb-24">
      {/* Main Container: Full-Height Sidebar + Flex-1 Content Area */}
      <div className="flex-1 min-h-0 flex gap-5 items-stretch relative">

        {/* =================================================================== */}
        {/* LEFT SIDEBAR (Matching Engineering Layout & Design Tokens Exactly) */}
        {/* =================================================================== */}
        <aside className={`${isSidebarOpen ? 'w-64 sm:w-72 min-w-[256px]' : 'w-16 min-w-[64px]'
          } bg-white rounded-3xl border border-gray-200/80 shadow-xs flex flex-col transition-all duration-300 relative z-20 shrink-0 h-full overflow-hidden`}>

          {/* Sidebar Header with Workspace Brand + Collapse Arrow */}
          <div className="p-3.5 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-purple-50/50 via-white to-white shrink-0">
            {isSidebarOpen ? (
              <div className="flex items-center justify-between w-full min-w-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-purple-700 via-indigo-600 to-purple-500 text-white flex items-center justify-center shrink-0 shadow-sm shadow-purple-500/20">
                    <ShoppingCart className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-black text-gray-900 tracking-tight leading-none truncate">
                        SIEME Purchase
                      </span>
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" title="Active Module"></span>
                    </div>
                    <span className="text-[10px] text-purple-700 font-semibold leading-none mt-1 block">
                      {isPurchaseManager ? 'Purchase Manager' : 'Purchase Staff'}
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
                  <ShoppingCart className="w-4 h-4" />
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
          <div className="p-4 flex-1 space-y-4 overflow-y-auto">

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
                className={`w-full flex items-center ${isSidebarOpen ? 'gap-3 px-3.5' : 'justify-center px-2'} py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer text-left ${creatorNavSection === 'overview'
                  ? 'bg-purple-100/70 text-purple-900 shadow-2xs font-extrabold'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
              >
                <LayoutGrid className="w-4 h-4 text-purple-700 shrink-0" />
                {isSidebarOpen && <span>Overview</span>}
              </button>
            </div>

            {/* Section 2: APPROVAL QUEUE (Manager / Admin Exclusive) */}
            {isPurchaseManager && (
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
                        {prCounts.pending + poCounts.pending}
                      </span>
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openSidebarMenus.approvals ? 'rotate-180 text-amber-600' : 'text-gray-400'}`} />
                    </div>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleCreatorNav('approvals', 'pending-prs')}
                    title="Approval Queue"
                    className={`w-full flex justify-center p-2.5 rounded-2xl text-xs transition-all cursor-pointer relative ${creatorNavSection === 'approvals' ? 'bg-amber-100 text-amber-900' : 'text-gray-600 hover:bg-gray-100'
                      }`}
                  >
                    <ShieldCheck className="w-4 h-4 text-amber-600" />
                    {(prCounts.pending + poCounts.pending) > 0 && (
                      <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
                    )}
                  </button>
                )}

                {isSidebarOpen && openSidebarMenus.approvals && (
                  <div className="space-y-0.5 pl-2 border-l-2 border-amber-200/60 ml-3">
                    <button
                      type="button"
                      onClick={() => handleCreatorNav('approvals', 'pending-prs')}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${creatorNavSection === 'approvals' && creatorSubSection === 'pending-prs'
                        ? 'bg-amber-100/80 text-amber-900 font-bold'
                        : 'text-gray-700 hover:bg-gray-50'
                        }`}
                    >
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-amber-600" />
                        <span>Pending PRs</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-amber-200/70 text-amber-900">
                        {prCounts.pending}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCreatorNav('approvals', 'pending-pos')}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${creatorNavSection === 'approvals' && creatorSubSection === 'pending-pos'
                        ? 'bg-amber-100/80 text-amber-900 font-bold'
                        : 'text-gray-700 hover:bg-gray-50'
                        }`}
                    >
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-amber-600" />
                        <span>Pending POs</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-amber-200/70 text-amber-900">
                        {poCounts.pending}
                      </span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Section 3: PURCHASE REQUISITIONS (Removed — Direct PO only) */}
            {false && (
              <div className="space-y-1">
                {isSidebarOpen ? (
                  <button
                    type="button"
                    onClick={() => toggleSidebarMenu('requisitions')}
                    className="w-full flex items-center justify-between px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-400 hover:text-gray-600 transition-colors cursor-pointer text-left"
                  >
                    <span>Purchase Requisitions</span>
                    <div className="flex items-center gap-1">
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-gray-100 text-gray-600">
                        {purchaseRequisitions.length}
                      </span>
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openSidebarMenus.requisitions ? 'rotate-180 text-purple-600' : 'text-gray-400'}`} />
                    </div>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleCreatorNav('requisitions', 'all')}
                    title="Purchase Requisitions"
                    className={`w-full flex justify-center p-2.5 rounded-2xl text-xs transition-all cursor-pointer ${creatorNavSection === 'requisitions' ? 'bg-purple-100 text-purple-900' : 'text-gray-600 hover:bg-gray-100'
                      }`}
                  >
                    <FileText className="w-4 h-4 text-purple-600" />
                  </button>
                )}

                {isSidebarOpen && openSidebarMenus.requisitions && (
                  <div className="space-y-0.5 pl-2 border-l-2 border-purple-100 ml-3">
                    {canCreate && (
                      <button
                        type="button"
                        onClick={() => handleCreatorNav('requisitions', 'create')}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-purple-700 hover:bg-purple-50 transition-all cursor-pointer text-left"
                      >
                        <Plus className="w-3.5 h-3.5 text-purple-600" />
                        <span>Create PR</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleCreatorNav('requisitions', 'all')}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${creatorNavSection === 'requisitions' && creatorSubSection === 'all'
                        ? 'bg-purple-100/70 text-purple-900 font-bold'
                        : 'text-gray-700 hover:bg-gray-50'
                        }`}
                    >
                      <div className="flex items-center gap-2">
                        <ShoppingCart className="w-3.5 h-3.5 text-purple-600" />
                        <span>PR List</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-gray-100 text-gray-700">
                        {purchaseRequisitions.length}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCreatorNav('requisitions', 'draft')}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${creatorNavSection === 'requisitions' && creatorSubSection === 'draft'
                        ? 'bg-purple-100/70 text-purple-900 font-bold'
                        : 'text-gray-700 hover:bg-gray-50'
                        }`}
                    >
                      <div className="flex items-center gap-2">
                        <Edit3 className="w-3.5 h-3.5 text-indigo-600" />
                        <span>Drafts</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-indigo-50 text-indigo-700">
                        {prCounts.draft}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCreatorNav('requisitions', 'pending')}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${creatorNavSection === 'requisitions' && creatorSubSection === 'pending'
                        ? 'bg-purple-100/70 text-purple-900 font-bold'
                        : 'text-gray-700 hover:bg-gray-50'
                        }`}
                    >
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-amber-600" />
                        <span>Pending Approval</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-amber-50 text-amber-700">
                        {prCounts.pending}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCreatorNav('requisitions', 'approved')}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${creatorNavSection === 'requisitions' && creatorSubSection === 'approved'
                        ? 'bg-purple-100/70 text-purple-900 font-bold'
                        : 'text-gray-700 hover:bg-gray-50'
                        }`}
                    >
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Approved</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-emerald-50 text-emerald-700">
                        {prCounts.approved}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCreatorNav('requisitions', 'ordered')}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${creatorNavSection === 'requisitions' && creatorSubSection === 'ordered'
                        ? 'bg-purple-100/70 text-purple-900 font-bold'
                        : 'text-gray-700 hover:bg-gray-50'
                        }`}
                    >
                      <div className="flex items-center gap-2">
                        <Package className="w-3.5 h-3.5 text-blue-600" />
                        <span>Ordered</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-blue-50 text-blue-700">
                        {prCounts.ordered}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCreatorNav('requisitions', 'rejected')}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${creatorNavSection === 'requisitions' && creatorSubSection === 'rejected'
                        ? 'bg-rose-100/80 text-rose-900 font-bold'
                        : 'text-gray-700 hover:bg-gray-50'
                        }`}
                    >
                      <div className="flex items-center gap-2">
                        <XCircle className="w-3.5 h-3.5 text-rose-500" />
                        <span>Rejected</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-rose-50 text-rose-700">
                        {prCounts.rejected}
                      </span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Section 4: PURCHASE ORDERS (Accordion) */}
            <div className="space-y-1">
              {isSidebarOpen ? (
                <button
                  type="button"
                  onClick={() => toggleSidebarMenu('orders')}
                  className="w-full flex items-center justify-between px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-400 hover:text-gray-600 transition-colors cursor-pointer text-left"
                >
                  <span>Purchase Orders</span>
                  <div className="flex items-center gap-1">
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-gray-100 text-gray-600">
                      {displayPOs.length}
                    </span>
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openSidebarMenus.orders ? 'rotate-180 text-purple-600' : 'text-gray-400'}`} />
                  </div>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleCreatorNav('orders', 'all')}
                  title="Purchase Orders"
                  className={`w-full flex justify-center p-2.5 rounded-2xl text-xs transition-all cursor-pointer ${creatorNavSection === 'orders' ? 'bg-purple-100 text-purple-900' : 'text-gray-600 hover:bg-gray-100'
                    }`}
                >
                  <Package className="w-4 h-4 text-purple-600" />
                </button>
              )}

              {isSidebarOpen && openSidebarMenus.orders && (
                <div className="space-y-0.5 pl-2 border-l-2 border-purple-100 ml-3">
                  {canCreate && (
                    <button
                      type="button"
                      onClick={() => handleCreatorNav('orders', 'create')}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-purple-700 hover:bg-purple-50 transition-all cursor-pointer text-left"
                    >
                      <Plus className="w-3.5 h-3.5 text-purple-600" />
                      <span>Create PO</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleCreatorNav('orders', 'all')}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${creatorNavSection === 'orders' && creatorSubSection === 'all'
                      ? 'bg-purple-100/70 text-purple-900 font-bold'
                      : 'text-gray-700 hover:bg-gray-50'
                      }`}
                  >
                    <div className="flex items-center gap-2">
                      <FileText className="w-3.5 h-3.5 text-purple-600" />
                      <span>PO List</span>
                    </div>
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-gray-100 text-gray-700">
                      {displayPOs.length}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCreatorNav('orders', 'pending')}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${creatorNavSection === 'orders' && creatorSubSection === 'pending'
                      ? 'bg-purple-100/70 text-purple-900 font-bold'
                      : 'text-gray-700 hover:bg-gray-50'
                      }`}
                  >
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-amber-600" />
                      <span>Pending Approval</span>
                    </div>
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-amber-50 text-amber-700">
                      {poCounts.pending}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCreatorNav('orders', 'approved')}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${creatorNavSection === 'orders' && creatorSubSection === 'approved'
                      ? 'bg-purple-100/70 text-purple-900 font-bold'
                      : 'text-gray-700 hover:bg-gray-50'
                      }`}
                  >
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Approved / Issued</span>
                    </div>
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-emerald-50 text-emerald-700">
                      {poCounts.approved}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCreatorNav('orders', 'rejected')}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${creatorNavSection === 'orders' && creatorSubSection === 'rejected'
                      ? 'bg-rose-100/80 text-rose-900 font-bold'
                      : 'text-gray-700 hover:bg-gray-50'
                      }`}
                  >
                    <div className="flex items-center gap-2">
                      <XCircle className="w-3.5 h-3.5 text-rose-500" />
                      <span>Rejected</span>
                    </div>
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-rose-50 text-rose-700">
                      {poCounts.rejected}
                    </span>
                  </button>
                </div>
              )}
            </div>

            {/* Section 5: PARTNERS & SUPPLIERS (Accordion) */}
            <div className="space-y-1">
              {isSidebarOpen ? (
                <button
                  type="button"
                  onClick={() => toggleSidebarMenu('partners')}
                  className="w-full flex items-center justify-between px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-400 hover:text-gray-600 transition-colors cursor-pointer text-left"
                >
                  <span>Partners & Suppliers</span>
                  <div className="flex items-center gap-1">
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-gray-100 text-gray-600">
                      {displayVendors.length}
                    </span>
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openSidebarMenus.partners ? 'rotate-180 text-purple-600' : 'text-gray-400'}`} />
                  </div>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleCreatorNav('partners', 'all')}
                  title="Partners & Suppliers"
                  className={`w-full flex justify-center p-2.5 rounded-2xl text-xs transition-all cursor-pointer ${creatorNavSection === 'partners' ? 'bg-purple-100 text-purple-900' : 'text-gray-600 hover:bg-gray-100'
                    }`}
                >
                  <Building2 className="w-4 h-4 text-purple-600" />
                </button>
              )}

              {isSidebarOpen && openSidebarMenus.partners && (
                <div className="space-y-0.5 pl-2 border-l-2 border-purple-100 ml-3">
                  {canCreate && (
                    <button
                      type="button"
                      onClick={() => handleCreatorNav('partners', 'create')}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-purple-700 hover:bg-purple-50 transition-all cursor-pointer text-left"
                    >
                      <Plus className="w-3.5 h-3.5 text-purple-600" />
                      <span>Add Partner</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleCreatorNav('partners', 'all')}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${creatorNavSection === 'partners' && creatorSubSection === 'all'
                      ? 'bg-purple-100/70 text-purple-900 font-bold'
                      : 'text-gray-700 hover:bg-gray-50'
                      }`}
                  >
                    <div className="flex items-center gap-2">
                      <Building2 className="w-3.5 h-3.5 text-purple-600" />
                      <span>Partner Directory</span>
                    </div>
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-gray-100 text-gray-700">
                      {displayVendors.length}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCreatorNav('partners', 'mapping')}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${creatorNavSection === 'partners' && creatorSubSection === 'mapping'
                      ? 'bg-purple-100/70 text-purple-900 font-bold'
                      : 'text-gray-700 hover:bg-gray-50'
                      }`}
                  >
                    <div className="flex items-center gap-2">
                      <Link2 className="w-3.5 h-3.5 text-purple-600" />
                      <span>Item Mappings</span>
                    </div>
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-purple-50 text-purple-700">
                      {vendorItemMappings.length}
                    </span>
                  </button>
                </div>
              )}
            </div>


            {/* Section 6: DELETED ITEMS & AUDIT TRACKING (Manager Exclusive) */}
            {isPurchaseManager && (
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
                        {deletedPurchaseRequisitions.length + deletedPurchaseOrders.length}
                      </span>
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openSidebarMenus.deleted ? 'rotate-180 text-rose-600' : 'text-gray-400'}`} />
                    </div>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleCreatorNav('deleted', 'prs')}
                    title="Deleted Items"
                    className={`w-full flex justify-center p-2.5 rounded-2xl text-xs transition-all cursor-pointer ${creatorNavSection === 'deleted' ? 'bg-rose-100 text-rose-900' : 'text-gray-600 hover:bg-gray-100'
                      }`}
                  >
                    <Trash2 className="w-4 h-4 text-rose-600" />
                  </button>
                )}

                {isSidebarOpen && openSidebarMenus.deleted && (
                  <div className="space-y-0.5 pl-2 border-l-2 border-rose-200 ml-3">
                    <button
                      type="button"
                      onClick={() => handleCreatorNav('deleted', 'prs')}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${creatorNavSection === 'deleted' && creatorSubSection === 'prs'
                        ? 'bg-rose-100/80 text-rose-900 font-bold'
                        : 'text-gray-700 hover:bg-gray-50'
                        }`}
                    >
                      <div className="flex items-center gap-2">
                        <ShoppingCart className="w-3.5 h-3.5 text-rose-500" />
                        <span>Deleted PRs</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-rose-100 text-rose-800">
                        {deletedPurchaseRequisitions.length}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCreatorNav('deleted', 'pos')}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${creatorNavSection === 'deleted' && creatorSubSection === 'pos'
                        ? 'bg-rose-100/80 text-rose-900 font-bold'
                        : 'text-gray-700 hover:bg-gray-50'
                        }`}
                    >
                      <div className="flex items-center gap-2">
                        <Package className="w-3.5 h-3.5 text-rose-500" />
                        <span>Deleted POs</span>
                      </div>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-rose-100 text-rose-800">
                        {deletedPurchaseOrders.length}
                      </span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Section 7: REPORTS (Accordion) */}
            <div className="space-y-1">
              {isSidebarOpen ? (
                <button
                  type="button"
                  onClick={() => {
                    toggleSidebarMenu('reports');
                    handleCreatorNav('reports', 'requisitions-summary');
                  }}
                  className={`w-full flex items-center justify-between px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer text-left ${creatorNavSection === 'reports' ? 'text-purple-700 font-extrabold' : 'text-gray-400 hover:text-gray-600'
                    }`}
                >
                  <div className="flex items-center gap-1.5">
                    <FileSpreadsheet className={`w-3.5 h-3.5 ${creatorNavSection === 'reports' ? 'text-purple-600' : 'text-gray-400'}`} />
                    <span>Reports</span>
                  </div>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${openSidebarMenus.reports ? 'rotate-180 text-purple-600' : 'text-gray-400'}`} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleCreatorNav('reports', 'requisitions-summary')}
                  title="Reports"
                  className={`w-full flex justify-center p-2.5 rounded-2xl text-xs transition-all cursor-pointer ${creatorNavSection === 'reports' ? 'bg-purple-100 text-purple-900' : 'text-gray-600 hover:bg-gray-100'
                    }`}
                >
                  <FileSpreadsheet className="w-4 h-4 text-purple-600" />
                </button>
              )}

              {isSidebarOpen && openSidebarMenus.reports && (
                <div className="space-y-0.5 pl-2 border-l-2 border-purple-100 ml-3">
                  <button
                    type="button"
                    onClick={() => handleCreatorNav('reports', 'requisitions-summary')}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${creatorNavSection === 'reports' && activeReportType === 'requisitions-summary'
                      ? 'bg-purple-100/70 text-purple-900 font-bold'
                      : 'text-gray-700 hover:bg-purple-50 hover:text-purple-800'
                      }`}
                  >
                    <div className="flex items-center gap-2">
                      <FileSpreadsheet className="w-3.5 h-3.5 text-purple-600" />
                      <span>Requisitions Summary</span>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCreatorNav('reports', 'po-commitments')}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${creatorNavSection === 'reports' && activeReportType === 'po-commitments'
                      ? 'bg-purple-100/70 text-purple-900 font-bold'
                      : 'text-gray-700 hover:bg-purple-50 hover:text-purple-800'
                      }`}
                  >
                    <div className="flex items-center gap-2">
                      <Package className="w-3.5 h-3.5 text-blue-600" />
                      <span>PO Commitments</span>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCreatorNav('reports', 'supplier-spend')}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${creatorNavSection === 'reports' && activeReportType === 'supplier-spend'
                      ? 'bg-purple-100/70 text-purple-900 font-bold'
                      : 'text-gray-700 hover:bg-purple-50 hover:text-purple-800'
                      }`}
                  >
                    <div className="flex items-center gap-2">
                      <Building2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Supplier Spend Matrix</span>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCreatorNav('reports', 'audit-authorization')}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${creatorNavSection === 'reports' && activeReportType === 'audit-authorization'
                      ? 'bg-purple-100/70 text-purple-900 font-bold'
                      : 'text-gray-700 hover:bg-purple-50 hover:text-purple-800'
                      }`}
                  >
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
                      <span>Audit & Sign-offs</span>
                    </div>
                  </button>
                </div>
              )}
            </div>

          </div>

          {/* Bottom Footer: SIEME Workspace */}
          <div className="p-3 border-t border-gray-100 flex items-center justify-between bg-gray-50/50 rounded-b-3xl shrink-0">
            {isSidebarOpen ? (
              <div className="leading-tight">
                <span className="text-[10px] font-bold text-gray-800 block">SIEME Workspace</span>
                <span className="text-[9px] text-gray-400">
                  {isPurchaseManager ? 'Purchase Manager' : 'Purchase Staff'}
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
        {/* RIGHT MAIN CONTENT AREA                                            */}
        {/* =================================================================== */}
        <main className="flex-1 min-w-0 flex flex-col overflow-y-auto">
          {creatorNavSection === 'overview' ? (
            /* OVERVIEW DASHBOARD */
            <div className="space-y-6 animate-in fade-in duration-200">

              {/* Modern SaaS Greeting Banner */}
              {/* Purchase Manager: Pending Approvals Alert Banner */}
              {isPurchaseManager && (prCounts.pending > 0 || poCounts.pending > 0) && (
                <div className="p-4 rounded-3xl bg-amber-50/90 border border-amber-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 border border-amber-200">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-black text-amber-900">
                        Action Required: {prCounts.pending + poCounts.pending} Item(s) Awaiting Manager Authorization
                      </p>
                      <p className="text-[11px] text-amber-700 font-medium mt-0.5">
                        Purchase Staff submitted material requisitions & purchase orders. Review in Approval Queue to authorize or return.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {prCounts.pending > 0 && (
                      <button
                        type="button"
                        onClick={() => handleCreatorNav('approvals', 'pending-prs')}
                        className="px-3.5 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold shadow-2xs transition-all cursor-pointer whitespace-nowrap"
                      >
                        Review PRs ({prCounts.pending})
                      </button>
                    )}
                    {poCounts.pending > 0 && (
                      <button
                        type="button"
                        onClick={() => handleCreatorNav('approvals', 'pending-pos')}
                        className="px-3.5 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold shadow-2xs transition-all cursor-pointer whitespace-nowrap"
                      >
                        Review POs ({poCounts.pending})
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Purchase Staff: Attention Alert for Rejected Items requiring Staff Rectification */}
              {!isPurchaseManager && (prCounts.rejected > 0 || poCounts.rejected > 0) && (
                <div className="p-4 rounded-3xl bg-rose-50/90 border border-rose-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0 border border-rose-200">
                      <AlertTriangle className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-black text-rose-900">
                        Action Required: {prCounts.rejected} Rejected Requisition(s) & {poCounts.rejected} Rejected Order(s)
                      </p>
                      <p className="text-[11px] text-rose-700 font-medium mt-0.5">
                        Manager returned items with audit remarks. Open the rejected sections to review remarks, rectify, and resubmit for approval.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {prCounts.rejected > 0 && (
                      <button
                        type="button"
                        onClick={() => handleCreatorNav('requisitions', 'rejected')}
                        className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-2xs transition-all cursor-pointer"
                      >
                        Review PRs ({prCounts.rejected})
                      </button>
                    )}
                    {poCounts.rejected > 0 && (
                      <button
                        type="button"
                        onClick={() => handleCreatorNav('orders', 'rejected')}
                        className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-2xs transition-all cursor-pointer"
                      >
                        Review POs ({poCounts.rejected})
                      </button>
                    )}
                  </div>
                </div>
              )}

              <div className="bg-white rounded-3xl p-6 border border-gray-200/80 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-700 flex items-center justify-center shrink-0 border border-purple-100">
                    <LayoutGrid className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h1 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
                        {greeting}, {currentEmployee?.name || 'Authorized Buyer'}!
                      </h1>
                      <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-900 border border-purple-200">
                        {isPurchaseManager ? 'Purchase Manager' : 'Purchase Staff'}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1 max-w-2xl leading-relaxed">
                      Purchase Dashboard summary — Manage material requisitions, purchase contracts, and supplier commitments.
                    </p>
                    <div className="flex items-center gap-2 mt-2 text-[11px] font-mono text-gray-400">
                      <Clock className="w-3.5 h-3.5 text-purple-500" />
                      <span>Current Time: {formattedTime}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {canCreate && (
                    <button
                      type="button"
                      onClick={() => handleOpenCreatePO()}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-purple-700 text-white text-xs font-bold hover:bg-purple-800 transition-all shadow-sm active:scale-95 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Create PO</span>
                    </button>
                  )}
                </div>
              </div>

              {/* 4 TOP KPI CARDS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <div
                  onClick={() => handleCreatorNav('requisitions', 'all')}
                  className="bg-white rounded-3xl p-5 border border-gray-200/80 shadow-2xs hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-gray-500">
                      Total Requisitions
                    </span>
                    <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                      <ShoppingCart className="w-4 h-4" />
                    </div>
                  </div>
                  <div>
                    <div className="text-3xl font-extrabold text-gray-900 tracking-tight">
                      {purchaseRequisitions.length}
                    </div>
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-100 text-xs">
                      <span className="text-gray-500">Material Requirements</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-800">
                        {prCounts.approved} Approved
                      </span>
                    </div>
                  </div>
                </div>

                <div
                  onClick={() => handleCreatorNav('requisitions', 'draft')}
                  className="bg-white rounded-3xl p-5 border border-gray-200/80 shadow-2xs hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-gray-500">
                      In-Flight Drafts
                    </span>
                    <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                      <Edit3 className="w-4 h-4" />
                    </div>
                  </div>
                  <div>
                    <div className="text-3xl font-extrabold text-gray-900 tracking-tight">
                      {prCounts.draft}
                    </div>
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-100 text-xs">
                      <span className="text-gray-500">Unsubmitted specs</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                        Editable Drafts
                      </span>
                    </div>
                  </div>
                </div>

                <div
                  onClick={() => handleCreatorNav(isPurchaseManager ? 'approvals' : 'requisitions', isPurchaseManager ? 'pending-prs' : 'pending')}
                  className="bg-white rounded-3xl p-5 border border-gray-200/80 shadow-2xs hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-gray-500">
                      Under Review
                    </span>
                    <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                      <Clock className="w-4 h-4" />
                    </div>
                  </div>
                  <div>
                    <div className="text-3xl font-extrabold text-gray-900 tracking-tight">
                      {prCounts.pending}
                    </div>
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-100 text-xs">
                      <span className="text-gray-500">Pending sign-off</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                        {prCounts.pending} PRs - {poCounts.pending} POs
                      </span>
                    </div>
                  </div>
                </div>

                <div
                  onClick={() => handleCreatorNav('orders', 'all')}
                  className="bg-white rounded-3xl p-5 border border-gray-200/80 shadow-2xs hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-gray-500">
                      Released POs
                    </span>
                    <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                      <Package className="w-4 h-4" />
                    </div>
                  </div>
                  <div>
                    <div className="text-3xl font-extrabold text-gray-900 tracking-tight">
                      {displayPOs.length}
                    </div>
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-100 text-xs">
                      <span className="text-gray-500">Vendor Commitments</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                        {poCounts.approved} Issued
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Manager Governance: Rejected & Deleted Audit Telemetry */}
              {isPurchaseManager && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-black uppercase tracking-wider text-gray-600 flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-purple-700" />
                      <span>Manager Audit & Exception Tracking</span>
                    </h3>
                    <span className="text-[11px] font-mono font-bold text-gray-500">
                      {prCounts.rejected + poCounts.rejected + deletedPurchaseRequisitions.length + deletedPurchaseOrders.length} Exception Records
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Rejected PRs & POs Card */}
                    <div
                      onClick={() => handleCreatorNav('requisitions', 'rejected')}
                      className="bg-white rounded-3xl border border-rose-200/90 p-5 shadow-xs hover:border-rose-400 hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <span className="text-[11px] font-extrabold uppercase tracking-wider text-rose-700">
                            Returned to Staff
                          </span>
                          <h4 className="text-sm font-bold text-gray-900 mt-0.5">Rejected PRs & POs</h4>
                        </div>
                        <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0 border border-rose-100 group-hover:scale-105 transition-transform">
                          <X className="w-5 h-5" />
                        </div>
                      </div>

                      <div className="mt-3">
                        <div className="text-3xl font-black text-rose-700 tracking-tight">
                          {prCounts.rejected + poCounts.rejected}
                        </div>
                        <div className="text-xs text-gray-500 font-medium mt-0.5">
                          Returned with audit remarks for staff rectification
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-rose-100/80 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 font-bold text-[10px]">
                            {prCounts.rejected} Rejected PRs
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 font-bold text-[10px]">
                            {poCounts.rejected} Rejected POs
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
                      onClick={() => handleCreatorNav('deleted', 'prs')}
                      className="bg-white rounded-3xl border border-gray-200/90 p-5 shadow-xs hover:border-gray-400 hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <span className="text-[11px] font-extrabold uppercase tracking-wider text-gray-500">
                            Preserved Audit Tracker
                          </span>
                          <h4 className="text-sm font-bold text-gray-900 mt-0.5">Deleted PRs & POs</h4>
                        </div>
                        <div className="w-10 h-10 rounded-2xl bg-gray-100 text-gray-700 flex items-center justify-center shrink-0 border border-gray-200 group-hover:scale-105 transition-transform">
                          <Trash2 className="w-5 h-5" />
                        </div>
                      </div>

                      <div className="mt-3">
                        <div className="text-3xl font-black text-gray-900 tracking-tight">
                          {deletedPurchaseRequisitions.length + deletedPurchaseOrders.length}
                        </div>
                        <div className="text-xs text-gray-500 font-medium mt-0.5">
                          Preserved with actor justification & timestamps
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-800 font-bold text-[10px]">
                            {deletedPurchaseRequisitions.length} Deleted PRs
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-800 font-bold text-[10px]">
                            {deletedPurchaseOrders.length} Deleted POs
                          </span>
                        </div>
                        <span className="text-gray-700 font-bold flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                          <span>Audit Trail</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Top 5 Rejected Items Table / List for Manager */}
                  <div className="bg-white rounded-3xl border border-rose-200/80 p-5 shadow-2xs space-y-3">
                    <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center font-bold text-xs shrink-0 border border-rose-200">
                          5
                        </div>
                        <div>
                          <h4 className="text-xs font-black uppercase tracking-wider text-gray-900">
                            Top Rejected Records Returned to Staff
                          </h4>
                          <p className="text-[11px] text-gray-500 font-medium">
                            Latest items returned with audit rectification remarks for staff revision
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleCreatorNav('requisitions', 'rejected')}
                          className="px-2.5 py-1 text-[11px] font-bold text-rose-700 hover:text-rose-900 bg-rose-50 hover:bg-rose-100 rounded-lg transition-colors cursor-pointer"
                        >
                          All Rejected PRs ({prCounts.rejected})
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCreatorNav('orders', 'rejected')}
                          className="px-2.5 py-1 text-[11px] font-bold text-rose-700 hover:text-rose-900 bg-rose-50 hover:bg-rose-100 rounded-lg transition-colors cursor-pointer"
                        >
                          All Rejected POs ({poCounts.rejected})
                        </button>
                      </div>
                    </div>

                    {topRejectedPurchaseItems.length === 0 ? (
                      <div className="py-6 text-center text-xs text-gray-400 font-medium">
                        No active rejected items. All purchase submissions are approved or under review.
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="border-b border-gray-100 text-[10px] font-black uppercase tracking-wider text-gray-400">
                              <th className="py-2 px-3">Type</th>
                              <th className="py-2 px-3">Document Reference</th>
                              <th className="py-2 px-3">Title / Vendor</th>
                              <th className="py-2 px-3">Submitted By</th>
                              <th className="py-2 px-3">Manager Rejection Remark</th>
                              <th className="py-2 px-3 text-right">Action</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100 text-xs">
                            {topRejectedPurchaseItems.map((item, idx) => (
                              <tr key={idx} className="hover:bg-rose-50/30 transition-colors">
                                <td className="py-2.5 px-3">
                                  <span className={`px-2 py-0.5 rounded-full font-black text-[10px] ${item.type === 'PR' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'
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

              {/* OVERVIEW BREAKDOWN PANELS */}
              <div className="bg-white rounded-3xl p-6 border border-gray-200/80 shadow-2xs space-y-6">
                <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                  <div>
                    <h3 className="text-base font-extrabold text-gray-900">Overview</h3>
                    <p className="text-xs text-gray-500">Your purchase workspace and sourcing activities</p>
                  </div>
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-purple-100 text-purple-900 border border-purple-200">
                    {isPurchaseManager ? 'Purchase Manager' : 'Purchase Staff'}
                  </span>
                </div>

                {/* 4 Panels Across */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* Panel 1: Component Sourcing Classification */}
                  <div className="p-4 rounded-2xl bg-gray-50/80 border border-gray-200/70 flex flex-col justify-between">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-bold text-gray-800 uppercase tracking-wider flex items-center gap-1.5">
                        <Tag className="w-3.5 h-3.5 text-purple-600" />
                        Component Sourcing
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-800">
                        {purchaseRequisitions.length} PRs
                      </span>
                    </div>
                    <div className="space-y-2 text-xs">
                      {[
                        { label: 'Raw Castings & Casings', count: Math.round(purchaseRequisitions.length * 0.4), color: 'bg-purple-500' },
                        { label: 'Precision Shafts & Rotors', count: Math.round(purchaseRequisitions.length * 0.25), color: 'bg-blue-500' },
                        { label: 'Electrical & Motors', count: Math.round(purchaseRequisitions.length * 0.2), color: 'bg-emerald-500' },
                        { label: 'Fasteners & Hardware', count: Math.round(purchaseRequisitions.length * 0.15), color: 'bg-amber-500' }
                      ].map((cat, cIdx) => (
                        <div key={cIdx} className="space-y-1">
                          <div className="flex justify-between text-[11px] font-medium text-gray-700">
                            <span className="truncate max-w-[190px]">{cat.label}</span>
                            <span className="font-mono text-gray-900 font-bold">{cat.count}</span>
                          </div>
                          <div className="w-full bg-gray-200/70 rounded-full h-1.5 overflow-hidden">
                            <div className={`${cat.color} h-1.5 rounded-full`} style={{ width: `${Math.max(10, (cat.count / (purchaseRequisitions.length || 1)) * 100)}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Panel 2: Supplier Directory & Compliance */}
                  <div className="p-4 rounded-2xl bg-gray-50/80 border border-gray-200/70 flex flex-col justify-between">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-bold text-gray-800 uppercase tracking-wider flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-blue-600" />
                        Partner Network
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                        {displayVendors.length} Vendors
                      </span>
                    </div>
                    <div className="space-y-2.5 text-xs">
                      <div className="p-2.5 rounded-xl bg-white border border-gray-200/60 flex items-center justify-between">
                        <div>
                          <p className="font-bold text-gray-900 text-xs">Approved Suppliers</p>
                          <p className="text-[10px] text-gray-500">ISO 9001 & Tier-1 Rated</p>
                        </div>
                        <span className="font-mono font-extrabold text-sm text-emerald-700">
                          {partnerCounts.approved}
                        </span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-white border border-gray-200/60 flex items-center justify-between">
                        <div>
                          <p className="font-bold text-gray-900 text-xs">Average Lead Time</p>
                          <p className="text-[10px] text-gray-500">Component delivery SLA</p>
                        </div>
                        <span className="font-mono font-extrabold text-sm text-purple-700">
                          14 Days
                        </span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-white border border-gray-200/60 flex items-center justify-between">
                        <div>
                          <p className="font-bold text-gray-900 text-xs">On-Time Delivery</p>
                          <p className="text-[10px] text-gray-500">Vendor fulfillment rate</p>
                        </div>
                        <span className="font-mono font-extrabold text-sm text-blue-700">
                          96.4%
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Panel 3: Staff vs Manager distinction */}
                  {isPurchaseManager ? (
                    /* MANAGER VIEW: Budget & Commitment Exposure */
                    <div className="p-4 rounded-2xl bg-gradient-to-br from-purple-50/70 via-white to-white border border-purple-200/80 shadow-2xs flex flex-col justify-between">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-bold text-gray-800 uppercase tracking-wider flex items-center gap-1.5">
                          <DollarSign className="w-3.5 h-3.5 text-purple-700" />
                          Commitment Exposure
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-800">
                          Manager Sourcing
                        </span>
                      </div>
                      <div className="space-y-2 text-xs">
                        <div className="p-2 rounded-xl bg-white border border-purple-100 flex items-center justify-between">
                          <span className="font-medium text-gray-700">Committed PO Value</span>
                          <span className="font-mono font-bold text-purple-900">₹48.60 Lakhs</span>
                        </div>
                        <div className="p-2 rounded-xl bg-white border border-purple-100 flex items-center justify-between">
                          <span className="font-medium text-gray-700">Open PR Requisitions</span>
                          <span className="font-mono font-bold text-amber-700">
                            ₹{(purchaseRequisitions.reduce((s, r) => s + Number(r.total_value || r.estimatedLineValue || 15000), 0) / 100000).toFixed(2)} Lakhs
                          </span>
                        </div>
                        <div className="p-2 rounded-xl bg-white border border-purple-100 flex items-center justify-between">
                          <span className="font-medium text-gray-700">Price Variance (PPV)</span>
                          <span className="font-mono font-bold text-emerald-700">-1.2% (Savings)</span>
                        </div>
                      </div>
                      <div className="mt-3 pt-2 border-t border-purple-100 flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => handleCreatorNav('approvals', 'pending-prs')}
                          className="text-xs font-bold text-purple-700 hover:text-purple-900 flex items-center gap-1 cursor-pointer"
                        >
                          <span>Review Sign-Off Queue</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    /* STAFF VIEW: My Requisitions & Activity (No cross-department rupee variances) */
                    <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-50/70 via-white to-white border border-blue-200/80 shadow-2xs flex flex-col justify-between">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-bold text-gray-800 uppercase tracking-wider flex items-center gap-1.5">
                          <ShoppingCart className="w-3.5 h-3.5 text-blue-600" />
                          My PR Activity
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                          Staff Workspace
                        </span>
                      </div>
                      <div className="space-y-2 text-xs">
                        <div
                          onClick={() => handleCreatorNav('requisitions', 'draft')}
                          className="p-2 rounded-xl bg-white border border-blue-100 hover:border-blue-300 transition-all flex items-center justify-between cursor-pointer"
                        >
                          <span className="font-medium text-gray-700">My Unsubmitted Drafts</span>
                          <span className="font-mono font-bold text-indigo-700">{prCounts.draft} Drafts</span>
                        </div>
                        <div
                          onClick={() => handleCreatorNav('requisitions', 'pending')}
                          className="p-2 rounded-xl bg-white border border-blue-100 hover:border-amber-300 transition-all flex items-center justify-between cursor-pointer"
                        >
                          <span className="font-medium text-gray-700">Submitted For Approval</span>
                          <span className="font-mono font-bold text-amber-700">{prCounts.pending} Under Review</span>
                        </div>
                        <div
                          onClick={() => handleCreatorNav('requisitions', 'approved')}
                          className="p-2 rounded-xl bg-white border border-blue-100 hover:border-emerald-300 transition-all flex items-center justify-between cursor-pointer"
                        >
                          <span className="font-medium text-gray-700">Approved & Released</span>
                          <span className="font-mono font-bold text-emerald-700">{prCounts.approved} Active</span>
                        </div>
                      </div>
                      <div className="mt-3 pt-2 border-t border-blue-100 flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => handleOpenCreatePO()}
                          className="text-xs font-bold text-blue-700 hover:text-blue-900 flex items-center gap-1 cursor-pointer"
                        >
                          <span>+ Create Purchase Order</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Panel 4: Maker-Checker Workflow Pipeline */}
                  <div className="p-4 rounded-2xl bg-gray-50/80 border border-gray-200/70 flex flex-col justify-between">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-bold text-gray-800 uppercase tracking-wider flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-amber-600" />
                        Maker-Checker Pipeline
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                        {prCounts.pending + poCounts.pending} Pending
                      </span>
                    </div>
                    <div className="space-y-2 text-xs">
                      <div
                        onClick={() => handleCreatorNav('requisitions', 'approved')}
                        className="p-2 rounded-xl bg-white border border-gray-200/60 hover:border-emerald-300 hover:bg-emerald-50/30 transition-all flex items-center justify-between cursor-pointer"
                      >
                        <span className="font-medium text-gray-700">Released to PO (Approved)</span>
                        <span className="font-mono font-bold text-emerald-700">{prCounts.approved}</span>
                      </div>
                      <div
                        onClick={() => handleCreatorNav(isPurchaseManager ? 'approvals' : 'requisitions', 'pending')}
                        className="p-2 rounded-xl bg-white border border-amber-200/80 hover:bg-amber-50/50 transition-all flex items-center justify-between cursor-pointer"
                      >
                        <span className="font-bold text-amber-900">Awaiting Manager Sign-Off</span>
                        <span className="font-mono font-extrabold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full text-[11px] animate-pulse">
                          {prCounts.pending}
                        </span>
                      </div>
                      <div
                        onClick={() => handleCreatorNav('requisitions', 'draft')}
                        className="p-2 rounded-xl bg-white border border-gray-200/60 hover:border-indigo-300 hover:bg-indigo-50/30 transition-all flex items-center justify-between cursor-pointer"
                      >
                        <span className="font-medium text-gray-700">In-Flight Requisitions (Draft)</span>
                        <span className="font-mono font-bold text-indigo-700">{prCounts.draft}</span>
                      </div>
                      <div
                        onClick={() => handleCreatorNav('orders', 'approved')}
                        className="p-2 rounded-xl bg-white border border-gray-200/60 hover:border-blue-300 hover:bg-blue-50/30 transition-all flex items-center justify-between cursor-pointer"
                      >
                        <span className="font-medium text-gray-700">Active Vendor Orders (PO)</span>
                        <span className="font-mono font-bold text-blue-700">{poCounts.approved}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Quick Actions Grid */}
                <div className="pt-4 border-t border-gray-100">
                  <h3 className="text-sm font-bold text-gray-900 mb-3">Quick Actions</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div
                      onClick={() => handleCreatorNav('requisitions', 'create')}
                      className="p-4 rounded-2xl border border-gray-200/80 hover:border-purple-300 hover:shadow-sm transition-all cursor-pointer flex items-center justify-between group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                          <Plus className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-gray-900">Create PR</h4>
                          <p className="text-xs text-gray-500">Material requisition</p>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-purple-600 group-hover:translate-x-1 transition-all" />
                    </div>

                    <div
                      onClick={() => handleCreatorNav('requisitions', 'all')}
                      className="p-4 rounded-2xl border border-gray-200/80 hover:border-purple-300 hover:shadow-sm transition-all cursor-pointer flex items-center justify-between group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                          <ShoppingCart className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-gray-900">Requisitions</h4>
                          <p className="text-xs text-gray-500">Review PR register</p>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-purple-600 group-hover:translate-x-1 transition-all" />
                    </div>

                    <div
                      onClick={() => handleCreatorNav('orders', 'all')}
                      className="p-4 rounded-2xl border border-gray-200/80 hover:border-purple-300 hover:shadow-sm transition-all cursor-pointer flex items-center justify-between group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                          <Package className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-gray-900">Purchase Orders</h4>
                          <p className="text-xs text-gray-500">Active vendor contracts</p>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-purple-600 group-hover:translate-x-1 transition-all" />
                    </div>

                    <div
                      onClick={() => handleCreatorNav('partners', 'all')}
                      className="p-4 rounded-2xl border border-gray-200/80 hover:border-purple-300 hover:shadow-sm transition-all cursor-pointer flex items-center justify-between group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                          <Building2 className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-gray-900">Supplier Directory</h4>
                          <p className="text-xs text-gray-500">Approved vendor matrix</p>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-purple-600 group-hover:translate-x-1 transition-all" />
                    </div>

                    <div
                      onClick={() => handleCreatorNav('reports', 'requisitions-summary')}
                      className="p-4 rounded-2xl border border-gray-200/80 hover:border-purple-300 hover:shadow-sm transition-all cursor-pointer flex items-center justify-between group bg-purple-50/20"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
                          <FileSpreadsheet className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-gray-900">Reports</h4>
                          <p className="text-xs text-gray-500">Analytics & export</p>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-purple-600 group-hover:translate-x-1 transition-all" />
                    </div>
                  </div>
                </div>

              </div>

            </div>
          ) : (
            /* TABLE VIEWS (Pure White Card, Simple, Clean, No Back to Overview button!) */
            <div className="space-y-6 animate-in fade-in duration-200">

              {/* Feedback Alert */}
              {feedback && (
                <div className={`p-4 rounded-2xl text-xs font-semibold flex items-center justify-between shadow-sm animate-fadeIn ${feedback.type === 'error' ? 'bg-rose-50 text-rose-800 border border-rose-200' : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  }`}>
                  <div className="flex items-center gap-2">
                    {feedback.type === 'error' ? <AlertCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
                    <span>{feedback.text}</span>
                  </div>
                  <button onClick={() => setFeedback(null)} className="text-gray-400 hover:text-black">✕</button>
                </div>
              )}

              {/* =================================================================== */}
              {/* DEDICATED APPROVAL QUEUE: ONLY PENDING APPROVALS                    */}
              {/* =================================================================== */}
              {creatorNavSection === 'approvals' ? (
                <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-4 sm:p-6 shadow-finsera space-y-4 animate-in fade-in duration-200">
                  {/* Row 1: Back Navigation */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCreatorNav('overview')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold transition-all shadow-2xs active:scale-95 cursor-pointer shrink-0"
                      title="Back to Overview Dashboard"
                    >
                      <ArrowLeft className="w-3.5 h-3.5 text-gray-600" />
                      <span>Back to Overview</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCreatorNav('requisitions', 'all')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-purple-50 hover:bg-purple-100 text-purple-900 border border-purple-200 text-xs font-bold transition-all shadow-2xs active:scale-95 cursor-pointer shrink-0"
                      title="Back to Purchase Requisitions"
                    >
                      <FileText className="w-3.5 h-3.5 text-purple-700" />
                      <span>Back to PRs</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCreatorNav('orders', 'all')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border border-indigo-200 text-xs font-bold transition-all shadow-2xs active:scale-95 cursor-pointer shrink-0"
                      title="Back to Purchase Orders"
                    >
                      <ShoppingCart className="w-3.5 h-3.5 text-indigo-700" />
                      <span>Back to POs</span>
                    </button>
                  </div>

                  {/* Row 2: Header with Title, Badge, Subtitle & Subtab Controls */}
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-gray-100">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-200 shadow-2xs shrink-0 mt-0.5">
                        <ShieldCheck className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-base sm:text-lg font-bold text-gray-900">
                            Manager Authorization & Approval Queue
                          </h3>
                          <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[11px] font-black border border-amber-200">
                            {prCounts.pending + poCounts.pending} Pending Total
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5">
                          Maker-Checker authorization. Approving authorizes records; rejected records are returned to staff with audit remarks.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      {/* Subtab Toggle Buttons */}
                      <div className="flex items-center gap-1.5 bg-gray-100 p-1 rounded-xl">
                        <button
                          type="button"
                          onClick={() => setCreatorSubSection('pending-prs')}
                          className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${creatorSubSection !== 'pending-pos'
                            ? 'bg-white text-amber-900 shadow-2xs'
                            : 'text-gray-600 hover:text-gray-900'
                            }`}
                        >
                          <Clock className="w-3.5 h-3.5 text-amber-600" />
                          <span>Pending PRs ({prCounts.pending})</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setCreatorSubSection('pending-pos')}
                          className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${creatorSubSection === 'pending-pos'
                            ? 'bg-white text-amber-900 shadow-2xs'
                            : 'text-gray-600 hover:text-gray-900'
                            }`}
                        >
                          <Clock className="w-3.5 h-3.5 text-amber-600" />
                          <span>Pending POs ({poCounts.pending})</span>
                        </button>
                      </div>
                      <ColumnVisibilityDropdown
                        columns={creatorSubSection === 'pending-pos' ? PO_COLUMNS_DEF : PR_COLUMNS_DEF}
                        visibleKeys={creatorSubSection === 'pending-pos' ? poVisibleColumns : prVisibleColumns}
                        onToggleKey={(key) => {
                          if (creatorSubSection === 'pending-pos') {
                            setPoVisibleColumns(prev => prev.includes(key) ? (prev.length > 1 ? prev.filter(k => k !== key) : prev) : [...prev, key]);
                          } else {
                            setPrVisibleColumns(prev => prev.includes(key) ? (prev.length > 1 ? prev.filter(k => k !== key) : prev) : [...prev, key]);
                          }
                        }}
                        onShowAll={() => {
                          if (creatorSubSection === 'pending-pos') setPoVisibleColumns(PO_COLUMNS_DEF.map(c => c.key));
                          else setPrVisibleColumns(PR_COLUMNS_DEF.map(c => c.key));
                        }}
                        onReset={() => {
                          if (creatorSubSection === 'pending-pos') setPoVisibleColumns(PO_COLUMNS_DEF.map(c => c.key));
                          else setPrVisibleColumns(PR_COLUMNS_DEF.map(c => c.key));
                        }}
                        label="Filter Columns"
                      />

                      <button
                        type="button"
                        onClick={() => {
                          useErpStore.getState().reloadFromStorage();
                          setFeedback({ type: 'success', text: 'Approval queue refreshed from live store.' });
                        }}
                        className="p-2 border border-gray-200 rounded-xl hover:bg-gray-50 text-gray-600 transition-all cursor-pointer shadow-2xs"
                        title="Refresh Queue"
                      >
                        <RotateCw className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* TAB: PENDING PURCHASE ORDERS TABLE */}
                  {creatorSubSection === 'pending-pos' ? (
                    <div className="space-y-4">
                      {pendingPos.length === 0 ? (
                        <EmptyState
                          title="No Pending Purchase Orders"
                          description="All purchase orders have been authorized and dispatched to supplier pipelines."
                          icon={ShieldCheck}
                        />
                      ) : (
                        <div className="overflow-x-auto rounded-2xl border border-gray-200/80">
                          <table className="w-full text-left text-xs">
                            <thead className="bg-gray-50/80 text-gray-600 font-bold uppercase text-[10px] tracking-wider border-b border-gray-200/80">
                              <tr>
                                {poVisibleColumns.includes('poNumber') && <th className="py-3 px-4">PO Number & Date</th>}
                                {poVisibleColumns.includes('requisitionRef') && <th className="py-3 px-4">Linked Requisition</th>}
                                {poVisibleColumns.includes('vendor') && <th className="py-3 px-4">Vendor / Supplier</th>}
                                {poVisibleColumns.includes('qtyRate') && <th className="py-3 px-4">Lines & Total Qty</th>}
                                {poVisibleColumns.includes('netAmount') && <th className="py-3 px-4">Total Amount (INR)</th>}
                                {poVisibleColumns.includes('deliveryDue') && <th className="py-3 px-4">Delivery Due</th>}
                                {poVisibleColumns.includes('buyer') && <th className="py-3 px-4">Buyer</th>}
                                {poVisibleColumns.includes('status') && <th className="py-3 px-4">Status</th>}
                                {poVisibleColumns.includes('actions') && <th className="py-3 px-4 text-right">Actions</th>}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 text-gray-700 font-medium">
                              {pendingPos.map((po) => {
                                const totalAmt = Number(po.totalAmount) || (Number(po.quantity || 0) * Number(po.rate || 0));
                                const linesCount = po.lines?.length || 4;
                                const totalQty = po.totalQuantity || po.lines?.reduce((sum, l) => sum + (l.orderedQty || 0), 0) || po.quantity || 24;
                                return (
                                  <tr key={po.id || po.poNumber} className="hover:bg-amber-50/40 transition-colors">
                                    {poVisibleColumns.includes('poNumber') && (
                                      <td className="py-3 px-4">
                                        <div className="font-bold text-blue-900">{po.poNumber}</div>
                                        <div className="text-[10px] text-gray-400 mt-0.5">{po.orderDate ? new Date(po.orderDate).toLocaleDateString('en-IN') : 'Recent'}</div>
                                      </td>
                                    )}
                                    {poVisibleColumns.includes('requisitionRef') && (
                                      <td className="py-3 px-4 font-mono font-bold text-purple-700 text-[11px]">
                                        {po.requisitionNo || po.requisitionId || po.prNumber || 'Direct Requirement'}
                                      </td>
                                    )}
                                    {poVisibleColumns.includes('vendor') && (
                                      <td className="py-3 px-4">
                                        <div className="font-bold text-gray-900">{po.vendorName || 'Apex Mechanical Works'}</div>
                                        <div className="text-[10px] font-mono text-gray-400">{po.vendorCode || 'VEN002'}</div>
                                      </td>
                                    )}
                                    {poVisibleColumns.includes('qtyRate') && (
                                      <td className="py-3 px-4">
                                        <div className="font-bold text-gray-900">{linesCount} Line Items</div>
                                        <div className="text-[10px] text-gray-500 font-mono mt-0.5">{totalQty} NOS Total</div>
                                      </td>
                                    )}
                                    {poVisibleColumns.includes('netAmount') && (
                                      <td className="py-3 px-4 font-bold text-blue-900">
                                        ₹{totalAmt.toLocaleString('en-IN')}
                                      </td>
                                    )}
                                    {poVisibleColumns.includes('deliveryDue') && (
                                      <td className="py-3 px-4 text-gray-600 font-mono text-[11px]">
                                        {po.expectedDeliveryDate || '2026-02-19'}
                                      </td>
                                    )}
                                    {poVisibleColumns.includes('buyer') && (
                                      <td className="py-3 px-4 font-medium text-gray-800">
                                        {po.createdBy || po.buyer || 'Purchase Staff'}
                                      </td>
                                    )}
                                    {poVisibleColumns.includes('status') && (
                                      <td className="py-3 px-4">
                                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                                          <Clock className="w-3 h-3" />
                                          Pending Approval
                                        </span>
                                      </td>
                                    )}
                                    {poVisibleColumns.includes('actions') && (
                                      <td className="py-3 px-4 text-right">
                                        <div className="flex items-center justify-end gap-1.5">
                                          <button
                                            type="button"
                                            onClick={() => setSelectedPoDetails(po)}
                                            title="View Full PO Breakdown"
                                            className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all cursor-pointer"
                                          >
                                            <Eye className="w-4 h-4" />
                                          </button>
                                          {canApprovePo ? (
                                            <>
                                              <button
                                                type="button"
                                                onClick={() => handleApprovePO(po.id || po.poNumber)}
                                                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center gap-1 shadow-2xs transition-all cursor-pointer"
                                              >
                                                <Check className="w-3.5 h-3.5" />
                                                <span>Approve</span>
                                              </button>
                                              <button
                                                type="button"
                                                onClick={() => { setRejectPoModalData(po); setPoRejectionReasonInput(''); }}
                                                className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer"
                                              >
                                                <X className="w-3.5 h-3.5" />
                                                <span>Reject</span>
                                              </button>
                                            </>
                                          ) : (
                                            <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-bold whitespace-nowrap">
                                              Pending CEO Approval
                                            </span>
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
                    </div>
                  ) : (
                    /* TAB: PENDING REQUISITIONS TABLE */
                    <div className="space-y-4">
                      {pendingPrs.length === 0 ? (
                        <EmptyState
                          title="No Pending Requisitions"
                          description="All material requisitions have been reviewed and authorized by the Purchase Manager."
                          icon={ShieldCheck}
                        />
                      ) : (
                        <div className="overflow-x-auto rounded-2xl border border-gray-200/80">
                          <table className="w-full text-left text-xs">
                            <thead className="bg-gray-50/80 text-gray-600 font-bold uppercase text-[10px] tracking-wider border-b border-gray-200/80">
                              <tr>
                                {prVisibleColumns.includes('prNumber') && <th className="py-3 px-4">PR Number & Date</th>}
                                {prVisibleColumns.includes('parentAssembly') && <th className="py-3 px-4">Parent Assembly & BOM</th>}
                                {prVisibleColumns.includes('department') && <th className="py-3 px-4">Department & Plant</th>}
                                {prVisibleColumns.includes('priority') && <th className="py-3 px-4">Priority</th>}
                                {prVisibleColumns.includes('linesValue') && <th className="py-3 px-4">Lines & Est. Value</th>}
                                {prVisibleColumns.includes('status') && <th className="py-3 px-4">Status</th>}
                                {prVisibleColumns.includes('requestedBy') && <th className="py-3 px-4">Requested By</th>}
                                {prVisibleColumns.includes('actions') && <th className="py-3 px-4 text-right">Actions</th>}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 text-gray-700 font-medium">
                              {pendingPrs.map((pr) => {
                                const totalAmt = (pr.lines || []).reduce((acc, l) => acc + (Number(l.totalAmountEstimate || l.estimatedTotal || 0) || (Number(l.requestedQty || 0) * Number(l.unitCostEstimate || 0))), 0);
                                const totalQty = (pr.lines || []).reduce((acc, l) => acc + (Number(l.requestedQty) || 0), 0);
                                return (
                                  <tr key={pr.id || pr.requisitionNo} className="hover:bg-amber-50/40 transition-colors">
                                    {prVisibleColumns.includes('prNumber') && (
                                      <td className="py-3 px-4">
                                        <div className="font-bold text-gray-900">{pr.requisitionNo}</div>
                                        <div className="text-[10px] text-gray-400 mt-0.5">Need: {pr.requiredDate || 'Immediate'}</div>
                                      </td>
                                    )}
                                    {prVisibleColumns.includes('parentAssembly') && (
                                      <td className="py-3 px-4">
                                        <div className="font-bold text-purple-900">{pr.parentBomCode || 'BOM-PUMP-1530'}</div>
                                        <div className="text-[10px] text-gray-500 truncate max-w-xs">{pr.productModel || pr.purpose || 'Production Assembly'}</div>
                                      </td>
                                    )}
                                    {prVisibleColumns.includes('department') && (
                                      <td className="py-3 px-4">
                                        <span className="font-semibold text-gray-800">{pr.department || 'Production'}</span>
                                        <div className="mt-0.5">
                                          <span className="text-[10px] text-gray-400">{pr.plant || 'Bangalore Plant'}</span>
                                        </div>
                                      </td>
                                    )}
                                    {prVisibleColumns.includes('priority') && (
                                      <td className="py-3 px-4">
                                        <span className={`text-[9px] font-black px-1.5 py-0.2 rounded-full uppercase ${(pr.priority || '').toUpperCase() === 'HIGH' || (pr.priority || '').toUpperCase() === 'URGENT'
                                          ? 'bg-rose-100 text-rose-800'
                                          : 'bg-blue-100 text-blue-800'
                                          }`}>
                                          {pr.priority || 'NORMAL'}
                                        </span>
                                      </td>
                                    )}
                                    {prVisibleColumns.includes('linesValue') && (
                                      <td className="py-3 px-4">
                                        <div className="font-mono font-bold text-gray-900">₹{totalAmt.toLocaleString('en-IN')}</div>
                                        <div className="text-[10px] text-gray-400">{(pr.lines || []).length} items • {totalQty} units</div>
                                      </td>
                                    )}
                                    {prVisibleColumns.includes('status') && (
                                      <td className="py-3 px-4">
                                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                                          <Clock className="w-3 h-3" />
                                          Pending Approval
                                        </span>
                                      </td>
                                    )}
                                    {prVisibleColumns.includes('requestedBy') && (
                                      <td className="py-3 px-4">
                                        <div className="font-semibold text-gray-900">{pr.createdBy || 'Purchase Staff'}</div>
                                        <div className="text-[10px] text-gray-400">{pr.createdAt ? new Date(pr.createdAt).toLocaleDateString('en-IN') : 'Recent'}</div>
                                      </td>
                                    )}
                                    {prVisibleColumns.includes('actions') && (
                                      <td className="py-3 px-4 text-right">
                                        <div className="flex items-center justify-end gap-1.5">
                                          <button
                                            type="button"
                                            onClick={() => setSelectedPrDetails(pr)}
                                            title="View Full Requisition Specs"
                                            className="p-1.5 text-gray-500 hover:text-purple-700 hover:bg-purple-50 rounded-lg transition-all cursor-pointer"
                                          >
                                            <Eye className="w-4 h-4" />
                                          </button>
                                          {canApprove && (
                                            <>
                                              <button
                                                type="button"
                                                onClick={() => handleApprovePrAction(pr)}
                                                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center gap-1 shadow-2xs transition-all cursor-pointer"
                                              >
                                                <Check className="w-3.5 h-3.5" />
                                                <span>Approve</span>
                                              </button>
                                              <button
                                                type="button"
                                                onClick={() => setRejectPrModalData(pr)}
                                                className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer"
                                              >
                                                <X className="w-3.5 h-3.5" />
                                                <span>Reject</span>
                                              </button>
                                            </>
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
                    </div>
                  )}
                </div>
              ) : creatorNavSection === 'deleted' ? (
                /* =================================================================== */
                /* DEDICATED DELETED ITEMS AUDIT TRACKING WORKSPACE (MANAGER ONLY)     */
                /* =================================================================== */
                <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-4 sm:p-6 shadow-finsera space-y-4 animate-in fade-in duration-200">
                  {/* Row 1: Back Navigation */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCreatorNav('overview')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold transition-all shadow-2xs active:scale-95 cursor-pointer shrink-0"
                      title="Back to Overview Dashboard"
                    >
                      <ArrowLeft className="w-3.5 h-3.5 text-gray-600" />
                      <span>Back to Overview</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCreatorNav('requisitions', 'all')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-purple-50 hover:bg-purple-100 text-purple-900 border border-purple-200 text-xs font-bold transition-all shadow-2xs active:scale-95 cursor-pointer shrink-0"
                      title="Back to Purchase Requisitions"
                    >
                      <FileText className="w-3.5 h-3.5 text-purple-700" />
                      <span>Back to PRs</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCreatorNav('orders', 'all')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border border-indigo-200 text-xs font-bold transition-all shadow-2xs active:scale-95 cursor-pointer shrink-0"
                      title="Back to Purchase Orders"
                    >
                      <ShoppingCart className="w-3.5 h-3.5 text-indigo-700" />
                      <span>Back to POs</span>
                    </button>
                  </div>

                  {/* Row 2: Header with Title, Badge, Subtitle & Subtab Controls */}
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-gray-100">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-200 shadow-2xs shrink-0 mt-0.5">
                        <Trash2 className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-base sm:text-lg font-bold text-gray-900">
                            Deleted Items & Requisitions Audit Tracking
                          </h3>
                          <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-900 text-[11px] font-black border border-rose-200">
                            {deletedPurchaseRequisitions.length + deletedPurchaseOrders.length} Preserved
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5">
                          Immutable deletion audit trail. Preserves reason, actor, and timestamp. Managers can restore any deleted record to active pipelines.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      {/* Subtab Toggle Buttons */}
                      <div className="flex items-center gap-1.5 bg-gray-100 p-1 rounded-xl">
                        <button
                          type="button"
                          onClick={() => setCreatorSubSection('prs')}
                          className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${creatorSubSection !== 'pos'
                            ? 'bg-white text-rose-900 shadow-2xs'
                            : 'text-gray-600 hover:text-gray-900'
                            }`}
                        >
                          <ShoppingCart className="w-3.5 h-3.5 text-rose-600" />
                          <span>Deleted PRs ({deletedPurchaseRequisitions.length})</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setCreatorSubSection('pos')}
                          className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${creatorSubSection === 'pos'
                            ? 'bg-white text-rose-900 shadow-2xs'
                            : 'text-gray-600 hover:text-gray-900'
                            }`}
                        >
                          <Package className="w-3.5 h-3.5 text-rose-600" />
                          <span>Deleted POs ({deletedPurchaseOrders.length})</span>
                        </button>
                      </div>

                      <ColumnVisibilityDropdown
                        columns={creatorSubSection === 'pos' ? PO_COLUMNS_DEF : PR_COLUMNS_DEF}
                        visibleKeys={creatorSubSection === 'pos' ? poVisibleColumns : prVisibleColumns}
                        onToggleKey={(key) => {
                          if (creatorSubSection === 'pos') {
                            setPoVisibleColumns(prev => prev.includes(key) ? (prev.length > 1 ? prev.filter(k => k !== key) : prev) : [...prev, key]);
                          } else {
                            setPrVisibleColumns(prev => prev.includes(key) ? (prev.length > 1 ? prev.filter(k => k !== key) : prev) : [...prev, key]);
                          }
                        }}
                        onShowAll={() => {
                          if (creatorSubSection === 'pos') setPoVisibleColumns(PO_COLUMNS_DEF.map(c => c.key));
                          else setPrVisibleColumns(PR_COLUMNS_DEF.map(c => c.key));
                        }}
                        onReset={() => {
                          if (creatorSubSection === 'pos') setPoVisibleColumns(PO_COLUMNS_DEF.map(c => c.key));
                          else setPrVisibleColumns(PR_COLUMNS_DEF.map(c => c.key));
                        }}
                        label="Filter Columns"
                      />
                    </div>
                  </div>

                  {/* DELETED RECORDS TABLE */}
                  {creatorSubSection === 'pos' ? (
                    /* DELETED PURCHASE ORDERS */
                    <div>
                      {deletedPurchaseOrders.length === 0 ? (
                        <EmptyState
                          title="No Deleted Purchase Orders"
                          description="No purchase orders have been voided or deleted in this purchase period."
                          icon={Trash2}
                        />
                      ) : (
                        <div className="overflow-x-auto rounded-2xl border border-gray-200/80">
                          <table className="w-full text-left text-xs">
                            <thead className="bg-gray-50/80 text-gray-600 font-bold uppercase text-[10px] tracking-wider border-b border-gray-200/80">
                              <tr>
                                {poVisibleColumns.includes('poNumber') && <th className="py-3 px-4">PO Number & Date</th>}
                                {poVisibleColumns.includes('requisitionRef') && <th className="py-3 px-4">Linked PR</th>}
                                {poVisibleColumns.includes('vendor') && <th className="py-3 px-4">Vendor / Supplier</th>}
                                {poVisibleColumns.includes('netAmount') && <th className="py-3 px-4">PO Amount (INR)</th>}
                                <th className="py-3 px-4 text-rose-700">Deletion Audit (Actor & Reason)</th>
                                {poVisibleColumns.includes('status') && <th className="py-3 px-4">Status</th>}
                                <th className="py-3 px-4 text-right">Restore Action</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 text-gray-700 font-medium">
                              {deletedPurchaseOrders.map((po) => {
                                const totalAmt = Number(po.totalAmount) || (Number(po.quantity || 0) * Number(po.rate || 0)) || 180000;
                                return (
                                  <tr key={po.id || po.poNumber} className="hover:bg-rose-50/30 transition-colors">
                                    {poVisibleColumns.includes('poNumber') && (
                                      <td className="py-3 px-4">
                                        <div className="font-bold text-gray-900">{po.poNumber}</div>
                                        <div className="text-[10px] text-gray-400 mt-0.5">{po.orderDate || 'Past Order'}</div>
                                      </td>
                                    )}
                                    {poVisibleColumns.includes('requisitionRef') && (
                                      <td className="py-3 px-4 font-mono font-bold text-purple-700 text-[11px]">
                                        {po.requisitionNo || po.requisitionId || '-'}
                                      </td>
                                    )}
                                    {poVisibleColumns.includes('vendor') && (
                                      <td className="py-3 px-4">
                                        <div className="font-bold text-gray-900">{po.vendorName || 'Apex Mechanical'}</div>
                                        <div className="text-[10px] font-mono text-gray-400">{po.vendorCode || 'VEN002'}</div>
                                      </td>
                                    )}
                                    {poVisibleColumns.includes('netAmount') && (
                                      <td className="py-3 px-4 font-bold text-gray-900">
                                        ₹{totalAmt.toLocaleString('en-IN')}
                                      </td>
                                    )}
                                    <td className="py-3 px-4">
                                      <div className="text-rose-900 font-bold text-[11px]">Deleted by {po.deletedBy || 'Purchase Manager'}</div>
                                      <div className="text-rose-600 text-[10px] italic mt-0.5">Reason: {po.deletionReason || 'Cancelled / Voided'}</div>
                                      <div className="text-[9px] text-gray-400 mt-0.5">{po.deletedAt ? new Date(po.deletedAt).toLocaleString('en-IN') : 'Recent'}</div>
                                    </td>
                                    {poVisibleColumns.includes('status') && (
                                      <td className="py-3 px-4">
                                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-200">
                                          <Trash2 className="w-3 h-3 text-rose-600" />
                                          DELETED
                                        </span>
                                      </td>
                                    )}
                                    <td className="py-3 px-4 text-right">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          restorePO(po.id || po.poNumber);
                                          setFeedback({ type: 'success', text: `Purchase Order ${po.poNumber} restored to active pipeline.` });
                                        }}
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-2xs transition-all active:scale-95 cursor-pointer"
                                        title="Restore Purchase Order to Active Queue"
                                      >
                                        <Undo2 className="w-3.5 h-3.5" />
                                        <span>Restore PO</span>
                                      </button>
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  ) : (
                    /* DELETED PURCHASE REQUISITIONS */
                    <div>
                      {deletedPurchaseRequisitions.length === 0 ? (
                        <EmptyState
                          title="No Deleted Requisitions"
                          description="No material requisitions have been deleted in this purchase period."
                          icon={Trash2}
                        />
                      ) : (
                        <div className="overflow-x-auto rounded-2xl border border-gray-200/80">
                          <table className="w-full text-left text-xs">
                            <thead className="bg-gray-50/80 text-gray-600 font-bold uppercase text-[10px] tracking-wider border-b border-gray-200/80">
                              <tr>
                                {prVisibleColumns.includes('prNumber') && <th className="py-3 px-4">PR Number & Date</th>}
                                {prVisibleColumns.includes('parentAssembly') && <th className="py-3 px-4">Parent BOM / Assembly</th>}
                                {prVisibleColumns.includes('department') && <th className="py-3 px-4">Department</th>}
                                {prVisibleColumns.includes('linesValue') && <th className="py-3 px-4">Est. Value</th>}
                                <th className="py-3 px-4 text-rose-700">Deletion Audit (Actor & Reason)</th>
                                {prVisibleColumns.includes('status') && <th className="py-3 px-4">Status</th>}
                                <th className="py-3 px-4 text-right">Restore Action</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 text-gray-700 font-medium">
                              {deletedPurchaseRequisitions.map((pr) => {
                                const estVal = pr.totalEstimatedValue || (pr.lines || []).reduce((acc, l) => acc + (Number(l.estimatedLineValue || l.estimatedTotal || 0) || (Number(l.requestedQty || 0) * Number(l.unitCostEstimate || 0))), 0) || 120000;
                                return (
                                  <tr key={pr.id || pr.requisitionNo} className="hover:bg-rose-50/30 transition-colors">
                                    {prVisibleColumns.includes('prNumber') && (
                                      <td className="py-3 px-4">
                                        <div className="font-bold text-gray-900">{pr.requisitionNo}</div>
                                        <div className="text-[10px] text-gray-400 mt-0.5">{pr.requisitionDate || 'Recent'}</div>
                                      </td>
                                    )}
                                    {prVisibleColumns.includes('parentAssembly') && (
                                      <td className="py-3 px-4">
                                        <div className="font-bold text-purple-900">{pr.parentItemCode || pr.bomId || 'FT-1530-CAS'}</div>
                                        <div className="text-[10px] text-gray-500 truncate max-w-xs">{pr.parentItemName || 'Pump Casing Casting'}</div>
                                      </td>
                                    )}
                                    {prVisibleColumns.includes('department') && (
                                      <td className="py-3 px-4">
                                        <span className="font-semibold text-gray-800">{pr.department || 'Production'}</span>
                                        <div className="text-[10px] text-gray-400">{pr.plant || 'Bangalore Plant'}</div>
                                      </td>
                                    )}
                                    {prVisibleColumns.includes('linesValue') && (
                                      <td className="py-3 px-4 font-mono font-bold text-gray-900">
                                        ₹{Number(estVal).toLocaleString('en-IN')}
                                      </td>
                                    )}
                                    <td className="py-3 px-4">
                                      <div className="text-rose-900 font-bold text-[11px]">Deleted by {pr.deletedBy || 'Purchase Manager'}</div>
                                      <div className="text-rose-600 text-[10px] italic mt-0.5">Reason: {pr.deletionReason || 'Archived / Superseded'}</div>
                                      <div className="text-[9px] text-gray-400 mt-0.5">{pr.deletedAt ? new Date(pr.deletedAt).toLocaleString('en-IN') : 'Recent'}</div>
                                    </td>
                                    {prVisibleColumns.includes('status') && (
                                      <td className="py-3 px-4">
                                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-200">
                                          <Trash2 className="w-3 h-3 text-rose-600" />
                                          DELETED
                                        </span>
                                      </td>
                                    )}
                                    <td className="py-3 px-4 text-right">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          restorePurchaseRequisition(pr.id || pr.requisitionNo);
                                          setFeedback({ type: 'success', text: `Purchase Requisition ${pr.requisitionNo} restored to active pipeline.` });
                                        }}
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-2xs transition-all active:scale-95 cursor-pointer"
                                        title="Restore Material Requisition to Active Queue"
                                      >
                                        <Undo2 className="w-3.5 h-3.5" />
                                        <span>Restore PR</span>
                                      </button>
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ) : creatorNavSection === 'reports' ? (
                /* =================================================================== */
                /* DEDICATED INLINE REPORTS WORKSPACE WITH FILTER TABLE (NO POPUP!)    */
                /* =================================================================== */
                <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-4 sm:p-6 shadow-finsera space-y-4 animate-in fade-in duration-200">
                  {/* Report Header: Back Button, Title, Selector & Horizon */}
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-gray-100">
                    <div className="flex items-center gap-3">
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
                        onClick={() => handleCreatorNav('requisitions', 'all')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-purple-100 text-purple-700 hover:text-purple-900 text-xs font-bold transition-all active:scale-95 cursor-pointer shadow-2xs border border-purple-200 group shrink-0"
                        title="Back to Purchase Requisitions"
                      >
                        <FileText className="w-3.5 h-3.5 text-purple-600" />
                        <span>Back to PRs</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCreatorNav('orders', 'all')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-indigo-100 text-indigo-700 hover:text-indigo-900 text-xs font-bold transition-all active:scale-95 cursor-pointer shadow-2xs border border-indigo-200 group shrink-0"
                        title="Back to Purchase Orders"
                      >
                        <ShoppingCart className="w-3.5 h-3.5 text-indigo-600" />
                        <span>Back to POs</span>
                      </button>
                      <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-700 flex items-center justify-center border border-purple-100 shrink-0">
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
                          value={activeReportType}
                          onChange={(e) => {
                            const newType = e.target.value;
                            handleCreatorNav('reports', newType);
                          }}
                          className="text-xs font-bold bg-white border border-gray-200 rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 shadow-2xs cursor-pointer text-gray-800"
                        >
                          <option value="requisitions-summary">Requisitions Summary</option>
                          <option value="po-commitments">PO Commitments</option>
                          <option value="supplier-spend">Supplier Spend Matrix</option>
                          <option value="audit-authorization">Audit & Sign-offs</option>
                        </select>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Horizon:</span>
                        <DateRangePicker
                          value={reportDateRange}
                          onChange={(range) => setReportDateRange(range)}
                        />
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Supplier:</span>
                        <select
                          value={reportSupplierFilter}
                          onChange={(e) => setReportSupplierFilter(e.target.value)}
                          className="text-xs font-bold bg-white border border-gray-200 rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 shadow-2xs cursor-pointer text-gray-800"
                        >
                          <option value="ALL">All Suppliers</option>
                          {reportSupplierOptions.map(s => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Sub-bar: Search in table + Records count + Filter Columns + Download Excel */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="relative flex-1 max-w-sm">
                      <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        type="text"
                        value={reportSearchQuery}
                        onChange={(e) => setReportSearchQuery(e.target.value)}
                        placeholder="Search in report table..."
                        className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-gray-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 font-medium"
                      />
                    </div>

                    <div className="flex items-center gap-2.5 flex-wrap">
                      <div className="text-xs text-gray-500 font-medium">
                        Showing <span className="font-bold text-gray-900">{filteredReportRows.length}</span> matching records
                      </div>

                      <ColumnVisibilityDropdown
                        columns={activeReportConfig.columns}
                        visibleKeys={reportVisibleColumns}
                        onToggleKey={(key) => {
                          setReportVisibleColumns(prev => prev.includes(key) ? (prev.length > 1 ? prev.filter(k => k !== key) : prev) : [...prev, key]);
                        }}
                        onShowAll={() => {
                          setReportVisibleColumns(activeReportConfig.columns.map(c => c.key));
                        }}
                        onReset={() => {
                          setReportVisibleColumns(activeReportConfig.columns.map(c => c.key));
                        }}
                        label="Filter Columns"
                      />

                      <button
                        type="button"
                        onClick={handleExportPurchaseReport}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold transition-all active:scale-95 cursor-pointer shadow-2xs"
                        title="Export currently filtered and visible columns to Excel"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Export to Excel</span>
                      </button>
                    </div>
                  </div>

                  {/* REPORT TABLE */}
                  <div className="overflow-x-auto rounded-2xl border border-gray-200/80">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-gray-50/80 text-gray-600 font-bold uppercase text-[10px] tracking-wider border-b border-gray-200/80">
                        <tr>
                          {activeReportConfig.columns.filter(c => reportVisibleColumns.includes(c.key)).map(col => (
                            <th key={col.key} className="py-3 px-4">
                              {col.label}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 text-gray-700 font-medium">
                        {paginatedReportRows.length === 0 ? (
                          <tr>
                            <td colSpan={reportVisibleColumns.length} className="py-12 text-center text-gray-400 font-medium">
                              No records for this period
                            </td>
                          </tr>
                        ) : (
                          paginatedReportRows.map((row, idx) => (
                            <tr key={idx} className="hover:bg-purple-50/20 transition-colors">
                              {activeReportConfig.columns.filter(c => reportVisibleColumns.includes(c.key)).map(col => {
                                const val = row[col.key];
                                const isAmt = col.key.includes('Amount') || col.key.includes('Value') || col.key.includes('Spend');
                                const isStatus = col.key === 'status';
                                return (
                                  <td key={col.key} className="py-3 px-4">
                                    {isStatus ? (
                                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${String(val).toUpperCase() === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' :
                                        String(val).toUpperCase() === 'REJECTED' ? 'bg-rose-100 text-rose-800' :
                                          String(val).toUpperCase() === 'PENDING_APPROVAL' ? 'bg-amber-100 text-amber-800' :
                                            String(val).toUpperCase() === 'ORDERED' ? 'bg-blue-100 text-blue-800' :
                                              'bg-gray-100 text-gray-800'
                                        }`}>
                                        {val}
                                      </span>
                                    ) : isAmt ? (
                                      <span className="font-mono font-bold text-gray-900">
                                        ₹{Number(val || 0).toLocaleString('en-IN')}
                                      </span>
                                    ) : (
                                      <span>{val !== undefined && val !== null ? String(val) : '-'}</span>
                                    )}
                                  </td>
                                );
                              })}
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Report Pagination Controls */}
                  {filteredReportRows.length > reportPageSize && (
                    <div className="flex items-center justify-between pt-2 text-xs">
                      <span className="text-gray-500">
                        Page {reportPage} of {reportTotalPages} ({filteredReportRows.length} records)
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={reportPage <= 1}
                          onClick={() => setReportPage(prev => Math.max(1, prev - 1))}
                          className="px-3 py-1.5 rounded-xl border border-gray-200 text-xs font-bold hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                        >
                          Previous
                        </button>
                        <button
                          type="button"
                          disabled={reportPage >= reportTotalPages}
                          onClick={() => setReportPage(prev => Math.min(reportTotalPages, prev + 1))}
                          className="px-3 py-1.5 rounded-xl border border-gray-200 text-xs font-bold hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                        >
                          Next
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  {/* TAB: PURCHASE REQUISITIONS (PR) REGISTER */}
                  {(activeTab === 'requisitions' || activeTab === 'pr') && (
                    <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-4 sm:p-6 shadow-finsera space-y-4">
                      {pendingMrpBuyCount > 0 && (
                        <div className="p-3.5 rounded-2xl bg-indigo-50/90 border border-indigo-200 flex flex-wrap items-center justify-between gap-3 text-xs">
                          <div className="flex items-center gap-2 text-indigo-950 font-semibold">
                            <Sparkles className="w-4 h-4 text-indigo-600 shrink-0" />
                            <span>
                              <strong>{pendingMrpBuyCount} SIEME BEE MRP Buy Proposal{pendingMrpBuyCount > 1 ? 's' : ''}</strong> awaiting Purchase Manager approval &amp; PR conversion.
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => navigate('/production?tab=mrp_proposals')}
                            className="px-3.5 py-1.5 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer flex items-center gap-1"
                          >
                            <span>Review MRP Proposals</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                      {/* Universal Back Navigation Bar */}
                      <div className="flex items-center justify-between pb-3 border-b border-gray-100 flex-wrap gap-2 animate-in fade-in">
                        <div className="flex items-center gap-2 flex-wrap">
                          {/* Back to Overview */}
                          <button
                            type="button"
                            onClick={() => handleCreatorNav('overview')}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-purple-50 text-gray-700 hover:text-purple-900 border border-gray-200 text-xs font-bold transition-all active:scale-95 cursor-pointer shadow-2xs group"
                            title="Back to Overview Dashboard"
                          >
                            <ArrowLeft className="w-3.5 h-3.5 text-gray-500 group-hover:-translate-x-1 transition-transform group-hover:text-purple-600" />
                            <span>Back to Overview</span>
                          </button>

                          {/* Back to All PRs (shown when in sub-sections like draft, pending, approved, etc.) */}
                          {creatorSubSection !== 'all' && (
                            <button
                              type="button"
                              onClick={() => handleCreatorNav('requisitions', 'all')}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-purple-50 text-purple-700 hover:text-purple-900 border border-purple-200 text-xs font-bold transition-all active:scale-95 cursor-pointer shadow-2xs group"
                              title="Back to All Purchase Requisitions"
                            >
                              <FileText className="w-3.5 h-3.5 text-purple-600" />
                              <span>Back to All PRs</span>
                            </button>
                          )}

                          {/* Quick navigation to PO Register */}
                          <button
                            type="button"
                            onClick={() => handleCreatorNav('orders', 'all')}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-indigo-50 text-indigo-700 hover:text-indigo-900 border border-indigo-200 text-xs font-bold transition-all active:scale-95 cursor-pointer shadow-2xs group"
                            title="Go to Purchase Orders Register"
                          >
                            <ShoppingCart className="w-3.5 h-3.5 text-indigo-600" />
                            <span>Go to POs</span>
                          </button>
                        </div>

                        <div className="flex items-center gap-2 text-xs text-gray-500 font-semibold">
                          <span className="font-mono text-[11px] text-gray-400 capitalize">
                            Purchase Requisitions {creatorSubSection !== 'all' ? ` › ${creatorSubSection.replace('-', ' ')}` : ''}
                          </span>
                        </div>
                      </div>

                      {/* Header with Title and Right Controls (No duplicate filter pills above table; left sidebar controls active view) */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-base sm:text-lg font-bold text-gray-900">
                              {prFilter === 'DELETED'
                                ? 'Deleted Requisitions Tracking (Audit Trail)'
                                : prFilter === 'REJECTED'
                                  ? 'Rejected Purchase Requisitions (Action Required)'
                                  : prFilter === 'DRAFT'
                                    ? 'Draft Purchase Requisitions'
                                    : prFilter === 'PENDING_APPROVAL'
                                      ? 'Requisitions Pending Manager Approval'
                                      : prFilter === 'APPROVED'
                                        ? 'Approved Requisitions (Ready for PO)'
                                        : prFilter === 'ORDERED'
                                          ? 'Ordered Requisitions Archive'
                                          : 'Purchase Requisitions (PR) Register'}
                            </h3>
                            <span className="px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 text-[11px] font-bold">
                              {filteredPRs.length}
                            </span>
                          </div>
                          <p className="text-xs text-gray-500 mt-0.5">
                            {prFilter === 'DELETED'
                              ? 'Immutable deletion audit log with justification reasons and one-click restoration.'
                              : 'Departmental material requirements derived from released BOMs, budget allocations & maker-checker sign-offs.'}
                          </p>
                        </div>

                        {/* Controls: Search, Filter Columns, Refresh & Create PR */}
                        <div className="flex items-center gap-2 flex-wrap">
                          <div className="relative w-64">
                            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                              type="text"
                              value={prSearchQuery}
                              onChange={(e) => setPrSearchQuery(e.target.value)}
                              placeholder="Search PR No, item, model..."
                              className="w-full pl-9 pr-7 py-1.5 bg-gray-50 border border-gray-200 rounded-full text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:border-purple-500 focus:bg-white transition-all"
                            />
                            {prSearchQuery && (
                              <button
                                type="button"
                                onClick={() => setPrSearchQuery('')}
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            )}
                          </div>

                          <ColumnVisibilityDropdown
                            columns={PR_COLUMNS_DEF}
                            visibleKeys={prVisibleColumns}
                            onToggleKey={(key) => {
                              setPrVisibleColumns(prev =>
                                prev.includes(key)
                                  ? (prev.length > 1 ? prev.filter(k => k !== key) : prev)
                                  : [...prev, key]
                              );
                            }}
                            onShowAll={() => setPrVisibleColumns(PR_COLUMNS_DEF.map(c => c.key))}
                            onReset={() => setPrVisibleColumns(PR_COLUMNS_DEF.map(c => c.key))}
                            label="Filter Columns"
                          />

                          <button
                            type="button"
                            onClick={handleRefreshPrTable}
                            title="Refresh PR Table"
                            className="p-2 border border-gray-200 rounded-xl hover:bg-gray-50 text-gray-600 transition-all cursor-pointer shadow-2xs"
                          >
                            <RotateCw className={`w-3.5 h-3.5 ${isRefreshingPr ? 'animate-spin text-purple-600' : ''}`} />
                          </button>

                          {canCreate && prFilter !== 'DELETED' && (
                            <button
                              type="button"
                              onClick={handleOpenCreatePR}
                              className="flex items-center gap-1.5 px-4 py-1.5 bg-gradient-to-r from-[#7C3AED] to-[#9333EA] text-white rounded-full text-xs font-bold shadow-md hover:opacity-95 transition-all active:scale-95 cursor-pointer"
                            >
                              <Plus className="w-4 h-4" />
                              <span>Create PR</span>
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Table or Empty State */}
                      {filteredPRs.length === 0 ? (
                        <EmptyState
                          icon={FileText}
                          title="No Purchase Requisitions Found"
                          description={
                            prFilter === 'DELETED'
                              ? 'No purchase requisitions have been deleted.'
                              : prSearchQuery
                                ? `No requisitions match "${prSearchQuery}". Try clearing your search.`
                                : 'No purchase requisitions registered under this filter status.'
                          }
                          actionLabel={canCreate && prFilter !== 'DELETED' ? '+ Create Purchase Requisition' : null}
                          onAction={canCreate && prFilter !== 'DELETED' ? handleOpenCreatePR : null}
                        />
                      ) : (
                        <>
                          <div className="overflow-x-auto rounded-2xl border border-gray-100">
                            <table className="w-full text-left text-xs">
                              <thead>
                                <tr className="bg-gray-50/80 border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                                  {prVisibleColumns.includes('prNumber') && <th className="py-3 px-4 font-bold">PR Number & Date</th>}
                                  {prVisibleColumns.includes('parentAssembly') && <th className="py-3 px-4 font-bold">Parent Assembly & BOM</th>}
                                  {prVisibleColumns.includes('department') && <th className="py-3 px-4 font-bold">Department & Plant</th>}
                                  {prVisibleColumns.includes('priority') && <th className="py-3 px-4 font-bold">Priority</th>}
                                  {prVisibleColumns.includes('linesValue') && <th className="py-3 px-4 font-bold">Lines & Est. Value</th>}
                                  {prVisibleColumns.includes('status') && <th className="py-3 px-4 font-bold">Status</th>}
                                  {prVisibleColumns.includes('requestedBy') && <th className="py-3 px-4 font-bold">Requested By</th>}
                                  {prVisibleColumns.includes('actions') && <th className="py-3 px-4 font-bold text-right">Actions</th>}
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-gray-100">
                                {paginatedPRs.map((pr) => {
                                  const linesCount = pr.lines?.length || 4;
                                  const totalVal = pr.totalEstimatedValue || pr.lines?.reduce((sum, l) => sum + (Number(l.estimatedLineValue) || Number(l.estimated_line_value_inr) || 0), 0) || 0;
                                  const priorityColor =
                                    (pr.priority || '').toLowerCase() === 'urgent'
                                      ? 'bg-rose-50 text-rose-700 border-rose-200'
                                      : (pr.priority || '').toLowerCase() === 'high'
                                        ? 'bg-amber-50 text-amber-700 border-amber-200'
                                        : 'bg-blue-50 text-blue-700 border-blue-200';

                                  return (
                                    <tr key={pr.id || pr.requisitionNo} className="hover:bg-gray-50/80 transition-colors">
                                      {prVisibleColumns.includes('prNumber') && (
                                        <td className="py-3.5 px-4 whitespace-nowrap">
                                          <span className="font-mono font-bold text-gray-900 block">{pr.requisitionNo || pr.id}</span>
                                          <div className="text-[11px] text-gray-400 flex items-center gap-1 mt-0.5">
                                            <Calendar className="w-3 h-3" />
                                            <span>{pr.requisitionDate || '2026-01-05'}</span>
                                          </div>
                                        </td>
                                      )}

                                      {prVisibleColumns.includes('parentAssembly') && (
                                        <td className="py-3.5 px-4">
                                          <div className="font-semibold text-gray-900">{pr.parentItemCode}</div>
                                          <div className="text-gray-500 text-[11px] truncate max-w-[200px]" title={pr.parentItemName}>
                                            {pr.parentItemName}
                                          </div>
                                          <div className="mt-0.5">
                                            <span className="px-1.5 py-0.5 rounded bg-purple-50 text-purple-700 font-mono text-[10px] font-semibold border border-purple-100">
                                              {pr.bomId || 'BOM0001'}
                                            </span>
                                          </div>
                                        </td>
                                      )}

                                      {prVisibleColumns.includes('department') && (
                                        <td className="py-3.5 px-4">
                                          <div className="font-medium text-gray-800">{pr.department || 'Production'}</div>
                                          <div className="text-[11px] text-gray-500 flex items-center gap-1 mt-0.5">
                                            <Building className="w-3 h-3 text-gray-400" />
                                            <span>{pr.plant || 'Bangalore Plant'}</span>
                                          </div>
                                        </td>
                                      )}

                                      {prVisibleColumns.includes('priority') && (
                                        <td className="py-3.5 px-4">
                                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${priorityColor}`}>
                                            {pr.priority || 'Normal'}
                                          </span>
                                        </td>
                                      )}

                                      {prVisibleColumns.includes('linesValue') && (
                                        <td className="py-3.5 px-4">
                                          <div className="font-mono font-bold text-gray-900">₹{totalVal.toLocaleString('en-IN')}</div>
                                          <div className="text-[11px] text-gray-500 mt-0.5 flex items-center gap-1">
                                            <Package className="w-3 h-3 text-gray-400" />
                                            <span>{linesCount} Component Lines</span>
                                          </div>
                                        </td>
                                      )}

                                      {prVisibleColumns.includes('status') && (
                                        <td className="py-3.5 px-4">
                                          <StatusBadge status={pr.status} />
                                          {pr.deletionReason && (
                                            <p className="text-[10px] text-rose-600 mt-1 max-w-[160px] truncate" title={pr.deletionReason}>
                                              Reason: {pr.deletionReason}
                                            </p>
                                          )}
                                          {(pr.status === 'REJECTED' || (pr.status || '').toUpperCase() === 'REJECTED') && pr.rejectionReason && (
                                            <p className="text-[10px] text-rose-600 mt-1 max-w-[140px] truncate" title={pr.rejectionReason}>
                                              {pr.rejectionReason}
                                            </p>
                                          )}
                                        </td>
                                      )}

                                      {prVisibleColumns.includes('requestedBy') && (
                                        <td className="py-3.5 px-4">
                                          <div className="font-medium text-gray-800">{pr.requestedBy || pr.createdBy || 'Rajesh Sharma'}</div>
                                          <div className="text-[10px] text-gray-400">Due: {pr.requiredDate || '2026-02-15'}</div>
                                        </td>
                                      )}

                                      {prVisibleColumns.includes('actions') && (
                                        <td className="py-3.5 px-4 text-right">
                                          <div className="flex items-center justify-end gap-1.5">
                                            <button
                                              type="button"
                                              onClick={() => setSelectedPrDetails(pr)}
                                              title="View Specifications & Line Items"
                                              className="p-1.5 text-gray-500 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-all cursor-pointer"
                                            >
                                              <Eye className="w-4 h-4" />
                                            </button>

                                            {prFilter === 'DELETED' ? (
                                              <button
                                                type="button"
                                                onClick={() => handleRestorePrAction(pr)}
                                                className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer"
                                              >
                                                <Undo2 className="w-3.5 h-3.5" />
                                                <span>Restore</span>
                                              </button>
                                            ) : (
                                              <>
                                                {pr.status === 'REJECTED' && (
                                                  <button
                                                    type="button"
                                                    onClick={() => { setResubmitPrModalData(pr); setResubmitPrNote(''); }}
                                                    className="px-2.5 py-1 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-bold flex items-center gap-1 shadow-2xs transition-all cursor-pointer"
                                                    title="Rectify and Resubmit for Manager Sign-off"
                                                  >
                                                    <RotateCw className="w-3.5 h-3.5" />
                                                    <span>Fix & Resubmit</span>
                                                  </button>
                                                )}

                                                {pr.status === 'DRAFT' && canCreate && (
                                                  <>
                                                    <button
                                                      type="button"
                                                      onClick={() => handleOpenCreatePR(pr)}
                                                      title="Edit Draft Requisition"
                                                      className="px-2.5 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer"
                                                    >
                                                      <Edit3 className="w-3.5 h-3.5" />
                                                      <span>Edit</span>
                                                    </button>
                                                    <button
                                                      type="button"
                                                      onClick={() => {
                                                        updatePurchaseRequisition(pr.id || pr.requisitionNo, { status: 'PENDING_APPROVAL' });
                                                        setFeedback({ type: 'success', text: `PR ${pr.requisitionNo} submitted for approval!` });
                                                      }}
                                                      className="px-2.5 py-1 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1 shadow-2xs transition-all cursor-pointer"
                                                    >
                                                      <span>Submit</span>
                                                    </button>
                                                  </>
                                                )}

                                                {pr.status === 'PENDING_APPROVAL' && (
                                                  isPurchaseManager ? (
                                                    <>
                                                      <button
                                                        type="button"
                                                        onClick={() => handleApprovePrAction(pr)}
                                                        title="Approve Requisition"
                                                        className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1 shadow-2xs transition-all cursor-pointer"
                                                      >
                                                        <Check className="w-3.5 h-3.5" />
                                                        <span>Approve</span>
                                                      </button>
                                                      <button
                                                        type="button"
                                                        onClick={() => {
                                                          setRejectPrModalData(pr);
                                                          setRejectionReasonInput('');
                                                        }}
                                                        title="Reject Requisition"
                                                        className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer"
                                                      >
                                                        <X className="w-3.5 h-3.5" />
                                                        <span>Reject</span>
                                                      </button>
                                                    </>
                                                  ) : (
                                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200/80">
                                                      <Clock className="w-3 h-3 text-amber-500 animate-spin" />
                                                      <span>Under Review</span>
                                                    </span>
                                                  )
                                                )}

                                                {(pr.status === 'APPROVED' || (pr.status || '').toUpperCase() === 'APPROVED') && (
                                                  <button
                                                    type="button"
                                                    onClick={() => {
                                                      handleSelectPrForPo(pr);
                                                      handleOpenCreatePO();
                                                    }}
                                                    title="Review details and create Purchase Order from this Requisition"
                                                    className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1 shadow-2xs transition-all active:scale-95 cursor-pointer"
                                                  >
                                                    <ShoppingCart className="w-3.5 h-3.5" />
                                                    <span>Create PO</span>
                                                  </button>
                                                )}

                                                {(pr.status === 'REJECTED' || (pr.status || '').toUpperCase() === 'REJECTED') && canCreate && (
                                                  <button
                                                    type="button"
                                                    onClick={() => handleOpenCreatePR(pr)}
                                                    title="Revise Specifications and Resubmit for Approval"
                                                    className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer"
                                                  >
                                                    <RotateCw className="w-3.5 h-3.5" />
                                                    <span>Revise</span>
                                                  </button>
                                                )}

                                                {(pr.status === 'ORDERED' || (pr.status || '').toUpperCase() === 'ORDERED') && (
                                                  <span className="px-2 py-0.5 rounded-md bg-blue-50 border border-blue-200 text-blue-700 font-mono text-[10px] font-bold">
                                                    {pr.linkedPoNumber ? `PO: ${pr.linkedPoNumber}` : 'PO Issued'}
                                                  </span>
                                                )}

                                                {((isPurchaseManager && pr.status !== 'DELETED') || (canCreate && pr.status === 'DRAFT')) && (
                                                  <button
                                                    type="button"
                                                    onClick={() => {
                                                      setDeletePrConfirmData(pr);
                                                      setDeleteReasonInput('');
                                                    }}
                                                    title="Delete PR"
                                                    className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all cursor-pointer"
                                                  >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                  </button>
                                                )}
                                              </>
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

                          {/* Pagination */}
                          {filteredPRs.length > 0 && (
                            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-gray-100 text-xs text-gray-500">
                              <div>
                                Showing <span className="font-bold text-gray-900">{Math.min((prPage - 1) * prPageSize + 1, filteredPRs.length)}</span> to{' '}
                                <span className="font-bold text-gray-900">{Math.min(prPage * prPageSize, filteredPRs.length)}</span> of{' '}
                                <span className="font-bold text-gray-900">{filteredPRs.length}</span> requisitions (10 per page)
                              </div>
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setPrPage(p => Math.max(p - 1, 1))}
                                  disabled={prPage === 1}
                                  className="px-3 py-1.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed font-semibold text-gray-700 shadow-2xs transition-all cursor-pointer"
                                >
                                  Previous
                                </button>
                                {Array.from({ length: prTotalPages }, (_, i) => i + 1).map((pageNum) => (
                                  <button
                                    key={pageNum}
                                    type="button"
                                    onClick={() => setPrPage(pageNum)}
                                    className={`w-8 h-8 rounded-xl font-bold text-xs transition-all cursor-pointer ${prPage === pageNum
                                      ? 'bg-[#272727] text-white shadow-xs'
                                      : 'border border-gray-200 bg-white hover:bg-gray-50 text-gray-700'
                                      }`}
                                  >
                                    {pageNum}
                                  </button>
                                ))}
                                <button
                                  type="button"
                                  onClick={() => setPrPage(p => Math.min(p + 1, prTotalPages))}
                                  disabled={prPage === prTotalPages}
                                  className="px-3 py-1.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed font-semibold text-gray-700 shadow-2xs transition-all cursor-pointer"
                                >
                                  Next
                                </button>
                              </div>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  )}

                  {/* TAB 1: PURCHASE ORDERS (PO) REGISTER */}
                  {(activeTab === 'pos' || activeTab === 'orders' || activeTab === 'po') && (
                    <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-4 sm:p-6 shadow-finsera space-y-4">
                      {/* Universal Back Navigation Bar */}
                      <div className="flex items-center justify-between pb-3 border-b border-gray-100 flex-wrap gap-2 animate-in fade-in">
                        <div className="flex items-center gap-2 flex-wrap">
                          {/* Back to Overview */}
                          <button
                            type="button"
                            onClick={() => handleCreatorNav('overview')}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-purple-50 text-gray-700 hover:text-purple-900 border border-gray-200 text-xs font-bold transition-all active:scale-95 cursor-pointer shadow-2xs group"
                            title="Back to Overview Dashboard"
                          >
                            <ArrowLeft className="w-3.5 h-3.5 text-gray-500 group-hover:-translate-x-1 transition-transform group-hover:text-purple-600" />
                            <span>Back to Overview</span>
                          </button>

                          {/* Back to All POs (shown when in sub-sections like pending, approved, rejected, etc.) */}
                          {creatorSubSection !== 'all' && (
                            <button
                              type="button"
                              onClick={() => handleCreatorNav('orders', 'all')}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-purple-50 text-purple-700 hover:text-purple-900 border border-purple-200 text-xs font-bold transition-all active:scale-95 cursor-pointer shadow-2xs group"
                              title="Back to All Purchase Orders"
                            >
                              <ShoppingCart className="w-3.5 h-3.5 text-purple-600" />
                              <span>Back to All POs</span>
                            </button>
                          )}

                          {/* Quick navigation to PR Register */}
                          <button
                            type="button"
                            onClick={() => handleCreatorNav('requisitions', 'all')}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-purple-50 text-purple-700 hover:text-purple-900 border border-purple-200 text-xs font-bold transition-all active:scale-95 cursor-pointer shadow-2xs group"
                            title="Go to Purchase Requisitions Register"
                          >
                            <FileText className="w-3.5 h-3.5 text-purple-600" />
                            <span>Go to PRs</span>
                          </button>
                        </div>

                        <div className="flex items-center gap-2 text-xs text-gray-500 font-semibold">
                          <span className="font-mono text-[11px] text-gray-400 capitalize">
                            Purchase Orders {creatorSubSection !== 'all' ? ` › ${creatorSubSection.replace('-', ' ')}` : ''}
                          </span>
                        </div>
                      </div>

                      {/* Live PO Receiving Status Tracker (Open / Partial / Received) */}
                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                        {[
                          { id: 'ALL', label: 'All POs', count: poCounts.all, sub: 'Total purchase orders', cls: 'bg-gray-50 border-gray-200 text-gray-900', activeCls: 'ring-2 ring-gray-800 bg-white' },
                          { id: 'STAGE_OPEN', label: 'Open PO (0 Received)', count: poCounts.openStage, sub: 'Ordered, not received yet', cls: 'bg-blue-50/70 border-blue-200 text-blue-950', activeCls: 'ring-2 ring-blue-600 bg-blue-50' },
                          { id: 'STAGE_PARTIAL', label: 'Partial Received', count: poCounts.partialStage, sub: 'Some qty received, balance open', cls: 'bg-amber-50/70 border-amber-200 text-amber-950', activeCls: 'ring-2 ring-amber-600 bg-amber-50' },
                          { id: 'STAGE_RECEIVED', label: 'Fully Received / Closed', count: poCounts.receivedStage, sub: 'All ordered qty received', cls: 'bg-emerald-50/70 border-emerald-200 text-emerald-950', activeCls: 'ring-2 ring-emerald-600 bg-emerald-50' }
                        ].map((card) => (
                          <button
                            key={card.id}
                            type="button"
                            onClick={() => setPoFilter(card.id)}
                            className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${card.cls} ${poFilter === card.id ? card.activeCls : 'hover:opacity-90'}`}
                          >
                            <div className="text-[10px] font-bold uppercase tracking-wider opacity-80">{card.label}</div>
                            <div className="text-2xl font-black font-mono mt-0.5">{card.count}</div>
                            <div className="text-[10px] opacity-75 mt-0.5">{card.sub}</div>
                          </button>
                        ))}
                      </div>

                      {/* Header with Title and Controls */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-base font-bold text-[#1F1F1F]">
                              {poFilter === 'DELETED'
                                ? 'Deleted Purchase Orders Tracking (Audit Trail)'
                                : poFilter === 'STAGE_OPEN'
                                  ? 'Open Purchase Orders (0 Received)'
                                  : poFilter === 'STAGE_PARTIAL'
                                    ? 'Partially Received Purchase Orders'
                                    : poFilter === 'STAGE_RECEIVED'
                                      ? 'Fully Received / Closed Purchase Orders'
                                      : poFilter === 'REJECTED'
                                        ? 'Rejected Purchase Orders (Action Required)'
                                        : poFilter === 'PENDING_APPROVAL'
                                          ? 'Purchase Orders Pending Approval'
                                          : poFilter === 'APPROVED'
                                            ? 'Approved Purchase Orders (Ready for Inward)'
                                            : poFilter === 'SENT_TO_SUPPLIER'
                                              ? 'Purchase Orders Sent to Supplier'
                                              : poFilter === 'PARTIALLY_RECEIVED'
                                                ? 'Partially Received Purchase Orders'
                                                : poFilter === 'CLOSED'
                                                  ? 'Closed Purchase Orders'
                                                  : 'Purchase Orders (PO) Register'}
                            </h3>
                            <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[11px] font-bold">
                              {filteredPOs.length}
                            </span>
                          </div>
                          <p className="text-xs text-[#888888] mt-0.5">
                            {poFilter === 'DELETED'
                              ? 'Immutable deletion audit log with cancellation reasons and one-click restoration.'
                              : 'Strategic vendor contracts, material commitments derived from approved requisitions & inward delivery schedules.'}
                          </p>
                        </div>

                        {/* Controls: Search, Filter Columns, Refresh & Create PO */}
                        <div className="flex items-center gap-2 flex-wrap">
                          <div className="relative w-64">
                            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                              type="text"
                              value={poSearchQuery}
                              onChange={(e) => setPoSearchQuery(e.target.value)}
                              placeholder="Search PO No, PR ref, vendor, item..."
                              className="w-full pl-9 pr-7 py-1.5 bg-gray-50 border border-gray-200 rounded-full text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
                            />
                            {poSearchQuery && (
                              <button
                                type="button"
                                onClick={() => setPoSearchQuery('')}
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            )}
                          </div>

                          <ColumnVisibilityDropdown
                            columns={PO_COLUMNS_DEF}
                            visibleKeys={poVisibleColumns}
                            onToggleKey={(key) => {
                              setPoVisibleColumns(prev =>
                                prev.includes(key)
                                  ? (prev.length > 1 ? prev.filter(k => k !== key) : prev)
                                  : [...prev, key]
                              );
                            }}
                            onShowAll={() => setPoVisibleColumns(PO_COLUMNS_DEF.map(c => c.key))}
                            onReset={() => setPoVisibleColumns(PO_COLUMNS_DEF.map(c => c.key))}
                            label="Filter Columns"
                          />

                          <button
                            type="button"
                            onClick={handleRefreshPoTable}
                            title="Refresh PO Table"
                            className="p-2 border border-gray-200 rounded-xl hover:bg-gray-50 text-gray-600 transition-all cursor-pointer shadow-2xs"
                          >
                            <RotateCw className={`w-3.5 h-3.5 ${isRefreshingPo ? 'animate-spin text-blue-600' : ''}`} />
                          </button>

                          {canCreate && poFilter !== 'DELETED' && (
                            <button
                              type="button"
                              onClick={() => handleOpenCreatePO()}
                              className="flex items-center gap-1.5 px-4 py-1.5 bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] text-white rounded-full text-xs font-bold shadow-md hover:opacity-95 transition-all active:scale-95 cursor-pointer"
                            >
                              <Plus className="w-4 h-4" />
                              <span>Create PO</span>
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Table or Empty State */}
                      {filteredPOs.length === 0 ? (
                        <EmptyState
                          icon={ShoppingCart}
                          title="No Purchase Orders Found"
                          description={
                            poFilter === 'DELETED'
                              ? 'No purchase orders have been deleted.'
                              : poSearchQuery
                                ? `No orders match "${poSearchQuery}". Try clearing your search.`
                                : 'No purchase orders registered under this filter status.'
                          }
                          actionLabel={canCreate && poFilter !== 'DELETED' ? '+ Create Purchase Order' : null}
                          onAction={canCreate && poFilter !== 'DELETED' ? () => handleOpenCreatePO() : null}
                        />
                      ) : (
                        <>
                          <div className="overflow-x-auto rounded-2xl border border-gray-100">
                            <table className="w-full text-left text-xs">
                              <thead>
                                <tr className="bg-gray-50/80 border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                                  {poVisibleColumns.includes('poNumber') && <th className="py-3 px-4 font-bold">PO Number & Date</th>}
                                  {poVisibleColumns.includes('requisitionRef') && <th className="py-3 px-4 font-bold">Linked Requisition</th>}
                                  {poVisibleColumns.includes('vendor') && <th className="py-3 px-4 font-bold">Vendor / Supplier</th>}
                                  {poVisibleColumns.includes('qtyRate') && <th className="py-3 px-4 font-bold">Lines & Total Qty</th>}
                                  {poVisibleColumns.includes('netAmount') && <th className="py-3 px-4 font-bold">Total Amount (INR)</th>}
                                  {poVisibleColumns.includes('deliveryDue') && <th className="py-3 px-4 font-bold">Delivery Due</th>}
                                  {poVisibleColumns.includes('buyer') && <th className="py-3 px-4 font-bold">Buyer</th>}
                                  {poVisibleColumns.includes('status') && <th className="py-3 px-4 font-bold">Status</th>}
                                  {poVisibleColumns.includes('actions') && <th className="py-3 px-4 font-bold text-right">Actions</th>}
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-gray-100">
                                {paginatedPOs.map((po) => {
                                  const linesCount = po.lines?.length || 4;
                                  const totalQty = po.totalQuantity || po.lines?.reduce((sum, l) => sum + (l.orderedQty || 0), 0) || po.quantity || 24;
                                  const totalVal = po.totalAmount || po.lines?.reduce((sum, l) => sum + (l.totalAmount || 0), 0) || 0;
                                  const subtotalVal = po.subtotal || po.lines?.reduce((sum, l) => sum + (l.subtotal || 0), 0) || (totalVal / 1.18);

                                  return (
                                    <tr key={po.id || po.poNumber} className="hover:bg-gray-50/80 transition-colors">
                                      {poVisibleColumns.includes('poNumber') && (
                                        <td className="py-3.5 px-4 whitespace-nowrap">
                                          <div className="flex items-center gap-2">
                                            <span className="font-mono font-bold text-gray-900">{po.poNumber || po.id}</span>
                                            {po.id && po.id !== po.poNumber && (
                                              <span className="px-1.5 py-0.2 rounded bg-gray-100 text-gray-600 font-mono text-[10px]">
                                                {po.id}
                                              </span>
                                            )}
                                          </div>
                                          <div className="text-[11px] text-gray-400 flex items-center gap-1 mt-0.5">
                                            <Calendar className="w-3 h-3" />
                                            <span>{po.orderDate || '2026-02-04'}</span>
                                          </div>
                                        </td>
                                      )}

                                      {poVisibleColumns.includes('requisitionRef') && (
                                        <td className="py-3.5 px-4">
                                          <span className="px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 font-mono font-bold text-[11px] border border-purple-200">
                                            {po.requisitionId || 'PR0001'}
                                          </span>
                                          <div className="text-[11px] text-gray-400 mt-0.5 font-mono">
                                            {po.requisitionNo || `PR-2026-${String(po.requisitionId || '0001').replace('PR', '')}`}
                                          </div>
                                        </td>
                                      )}

                                      {poVisibleColumns.includes('vendor') && (
                                        <td className="py-3.5 px-4">
                                          <div className="font-semibold text-gray-900">{po.vendorName || 'Lakshmi Precision Castings'}</div>
                                          <div className="text-[11px] text-gray-500 font-mono mt-0.5 flex items-center gap-1">
                                            <Building2 className="w-3 h-3 text-gray-400" />
                                            <span>{po.partnerId || po.vendorCode || 'VEN002'} • {po.shipTo || 'Bangalore Plant'}</span>
                                          </div>
                                        </td>
                                      )}

                                      {poVisibleColumns.includes('qtyRate') && (() => {
                                        const rStats = getPoReceiptStats(po);
                                        return (
                                        <td className="py-3.5 px-4 min-w-[165px]">
                                          <div className="font-bold text-gray-900">{linesCount} Line Items · {rStats.orderedQty || totalQty} Ord</div>
                                          <div className="text-[10.5px] font-mono mt-0.5 flex items-center gap-2">
                                            <span className="text-emerald-700 font-bold">Rcvd: {rStats.receivedQty}</span>
                                            <span className="text-gray-300">|</span>
                                            <span className={rStats.balanceQty > 0 ? 'text-amber-700 font-bold' : 'text-gray-400'}>Bal: {rStats.balanceQty}</span>
                                          </div>
                                          <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden mt-1">
                                            <div
                                              className={`h-full rounded-full ${rStats.receiptStage === 'RECEIVED' ? 'bg-emerald-500' : rStats.receiptStage === 'PARTIAL' ? 'bg-amber-500' : 'bg-blue-400'}`}
                                              style={{ width: `${rStats.pct}%` }}
                                            />
                                          </div>
                                        </td>
                                        );
                                      })()}

                                      {poVisibleColumns.includes('netAmount') && (
                                        <td className="py-3.5 px-4">
                                          <div className="font-mono font-bold text-gray-900">
                                            ₹{totalVal.toLocaleString('en-IN')}
                                          </div>
                                          <div className="text-[10px] text-gray-400 mt-0.5 font-mono">
                                            Sub: ₹{Math.round(subtotalVal).toLocaleString('en-IN')} + 18% GST
                                          </div>
                                        </td>
                                      )}

                                      {poVisibleColumns.includes('deliveryDue') && (
                                        <td className="py-3.5 px-4 font-mono text-gray-600 text-[11px]">
                                          {po.expectedDeliveryDate || '2026-02-19'}
                                        </td>
                                      )}

                                      {poVisibleColumns.includes('buyer') && (
                                        <td className="py-3.5 px-4">
                                          <div className="font-medium text-gray-800">{po.buyer || po.createdBy || 'Authorized Buyer'}</div>
                                          <div className="text-[10px] text-gray-400">{po.paymentTerms || 'Net 30'}</div>
                                        </td>
                                      )}

                                      {poVisibleColumns.includes('status') && (() => {
                                        const rStats = getPoReceiptStats(po);
                                        const stUpper = String(po.status || '').toUpperCase();
                                        const showReceiptBadge = !['REJECTED', 'CANCELLED', 'DELETED', 'DRAFT'].includes(stUpper);
                                        return (
                                        <td className="py-3.5 px-4 space-y-1">
                                          <StatusBadge status={po.status || 'SENT_TO_SUPPLIER'} />
                                          {showReceiptBadge && (
                                            <div>
                                              <span className={`inline-block px-2 py-0.5 rounded-full text-[9.5px] font-black uppercase tracking-wider border ${
                                                rStats.receiptStage === 'RECEIVED'
                                                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                                  : rStats.receiptStage === 'PARTIAL'
                                                  ? 'bg-amber-50 text-amber-900 border-amber-200'
                                                  : 'bg-blue-50 text-blue-800 border-blue-200'
                                              }`}>
                                                {rStats.receiptStage === 'RECEIVED'
                                                  ? 'Received (100%)'
                                                  : rStats.receiptStage === 'PARTIAL'
                                                  ? `Partial (${rStats.receivedQty}/${rStats.orderedQty})`
                                                  : 'Open PO'}
                                              </span>
                                            </div>
                                          )}
                                          {po.deletionReason && (
                                            <p className="text-[10px] text-rose-600 mt-1 max-w-[160px] truncate" title={po.deletionReason}>
                                              Reason: {po.deletionReason}
                                            </p>
                                          )}
                                          {(po.status === 'REJECTED' || stUpper === 'REJECTED') && po.rejectionReason && (
                                            <p className="text-[10px] text-rose-600 mt-1 max-w-[150px] truncate" title={po.rejectionReason}>
                                              {po.rejectionReason}
                                            </p>
                                          )}
                                        </td>
                                        );
                                      })()}

                                      {poVisibleColumns.includes('actions') && (
                                        <td className="py-3.5 px-4 text-right">
                                          <div className="flex items-center justify-end gap-1.5">
                                            <button
                                              type="button"
                                              onClick={() => setSelectedPoDetails(po)}
                                              title="View PO Breakdown & Lines"
                                              className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all cursor-pointer"
                                            >
                                              <Eye className="w-4 h-4" />
                                            </button>

                                            {poFilter === 'DELETED' ? (
                                              <button
                                                type="button"
                                                onClick={() => {
                                                  restorePO(po.id || po.poNumber);
                                                  setFeedback({ type: 'success', text: `Purchase Order ${po.poNumber} restored to active pipeline.` });
                                                }}
                                                className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer"
                                              >
                                                <Undo2 className="w-3.5 h-3.5" />
                                                <span>Restore</span>
                                              </button>
                                            ) : (
                                              <>
                                                {po.status === 'PENDING_APPROVAL' && (canApprovePo ? (
                                                  <>
                                                    <button
                                                      type="button"
                                                      onClick={() => handleApprovePO(po.id || po.poNumber)}
                                                      className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1 shadow-2xs transition-all cursor-pointer"
                                                    >
                                                      <Check className="w-3.5 h-3.5" />
                                                      <span>Approve</span>
                                                    </button>
                                                    <button
                                                      type="button"
                                                      onClick={() => { setRejectPoModalData(po); setPoRejectionReasonInput(''); }}
                                                      className="px-2 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer"
                                                    >
                                                      <X className="w-3.5 h-3.5" />
                                                      <span>Reject</span>
                                                    </button>
                                                  </>
                                                ) : (
                                                  <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-bold whitespace-nowrap">
                                                    Awaiting CEO
                                                  </span>
                                                ))}

                                                {po.status === 'REJECTED' && (
                                                  <button
                                                    type="button"
                                                    onClick={() => { setResubmitPoModalData(po); setResubmitPoNote(''); }}
                                                    className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold flex items-center gap-1 shadow-2xs transition-all cursor-pointer"
                                                    title="Rectify & Resubmit Purchase Order"
                                                  >
                                                    <RotateCw className="w-3.5 h-3.5" />
                                                    <span>Fix & Resubmit</span>
                                                  </button>
                                                )}

                                                {isPurchaseManager && po.status !== 'DELETED' && (
                                                  <button
                                                    type="button"
                                                    onClick={() => {
                                                      setDeletePoConfirmData(po);
                                                      setDeletePoReasonInput('');
                                                    }}
                                                    title="Delete PO"
                                                    className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all cursor-pointer"
                                                  >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                  </button>
                                                )}
                                              </>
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

                          {/* Pagination */}
                          {filteredPOs.length > 0 && (
                            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-gray-100 text-xs text-gray-500">
                              <div>
                                Showing <span className="font-bold text-gray-900">{Math.min((poPage - 1) * poPageSize + 1, filteredPOs.length)}</span> to{' '}
                                <span className="font-bold text-gray-900">{Math.min(poPage * poPageSize, filteredPOs.length)}</span> of{' '}
                                <span className="font-bold text-gray-900">{filteredPOs.length}</span> purchase orders (10 per page)
                              </div>
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setPoPage(p => Math.max(p - 1, 1))}
                                  disabled={poPage === 1}
                                  className="px-3 py-1.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed font-semibold text-gray-700 shadow-2xs transition-all cursor-pointer"
                                >
                                  Previous
                                </button>
                                {Array.from({ length: poTotalPages }, (_, i) => i + 1).map((pageNum) => (
                                  <button
                                    key={pageNum}
                                    type="button"
                                    onClick={() => setPoPage(pageNum)}
                                    className={`w-8 h-8 rounded-xl font-bold text-xs transition-all cursor-pointer ${poPage === pageNum
                                      ? 'bg-[#272727] text-white shadow-xs'
                                      : 'border border-gray-200 bg-white hover:bg-gray-50 text-gray-700'
                                      }`}
                                  >
                                    {pageNum}
                                  </button>
                                ))}
                                <button
                                  type="button"
                                  onClick={() => setPoPage(p => Math.min(p + 1, poTotalPages))}
                                  disabled={poPage === poTotalPages}
                                  className="px-3 py-1.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed font-semibold text-gray-700 shadow-2xs transition-all cursor-pointer"
                                >
                                  Next
                                </button>
                              </div>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  )}

                  {/* TAB 2: SUPPLIER DIRECTORY & PARTNER MASTER */}
                  {(activeTab === 'vendors' || activeTab === 'suppliers') && (
                    <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-4 sm:p-6 shadow-finsera space-y-4">
                      {/* Universal Back Navigation Bar */}
                      <div className="flex items-center justify-between pb-3 border-b border-gray-100 flex-wrap gap-2 animate-in fade-in">
                        <div className="flex items-center gap-2 flex-wrap">
                          {/* Back to Overview */}
                          <button
                            type="button"
                            onClick={() => handleCreatorNav('overview')}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-purple-50 text-gray-700 hover:text-purple-900 border border-gray-200 text-xs font-bold transition-all active:scale-95 cursor-pointer shadow-2xs group"
                            title="Back to Overview Dashboard"
                          >
                            <ArrowLeft className="w-3.5 h-3.5 text-gray-500 group-hover:-translate-x-1 transition-transform group-hover:text-purple-600" />
                            <span>Back to Overview</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleCreatorNav('requisitions', 'all')}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-purple-50 text-purple-700 hover:text-purple-900 border border-purple-200 text-xs font-bold transition-all active:scale-95 cursor-pointer shadow-2xs group"
                            title="Go to Purchase Requisitions"
                          >
                            <FileText className="w-3.5 h-3.5 text-purple-600" />
                            <span>Go to PRs</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleCreatorNav('orders', 'all')}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-indigo-50 text-indigo-700 hover:text-indigo-900 border border-indigo-200 text-xs font-bold transition-all active:scale-95 cursor-pointer shadow-2xs group"
                            title="Go to Purchase Orders"
                          >
                            <ShoppingCart className="w-3.5 h-3.5 text-indigo-600" />
                            <span>Go to POs</span>
                          </button>
                        </div>

                        <div className="flex items-center gap-2 text-xs text-gray-500 font-semibold">
                          <span className="font-mono text-[11px] text-gray-400 capitalize">
                            Suppliers & Partners Directory
                          </span>
                        </div>
                      </div>

                      {/* Header with Title and Right Controls */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-base sm:text-lg font-bold text-[#1F1F1F]">Suppliers & Partners Directory</h3>
                            <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[11px] font-bold">
                              {displayVendors.length} Partners
                            </span>
                          </div>
                          <p className="text-xs text-[#888888] mt-0.5">
                            Official supplier register, subcontractor partners, quality compliance ratings & commercial terms.
                          </p>
                        </div>

                        {/* Controls: Search, Filter Columns, Refresh & Register */}
                        <div className="flex items-center gap-2 flex-wrap">
                          <div className="relative w-64">
                            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                              type="text"
                              value={partnerSearchQuery}
                              onChange={(e) => { setPartnerSearchQuery(e.target.value); setPartnerPage(1); }}
                              placeholder="Search code, name, city, GSTIN..."
                              className="w-full pl-9 pr-3 py-1.5 bg-gray-50 border border-gray-200 rounded-full text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#272727] focus:bg-white"
                            />
                            {partnerSearchQuery && (
                              <button
                                type="button"
                                onClick={() => { setPartnerSearchQuery(''); setPartnerPage(1); }}
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            )}
                          </div>

                          <ColumnVisibilityDropdown
                            columns={PARTNER_COLUMNS_DEF}
                            visibleKeys={partnerVisibleColumns}
                            onToggleKey={(key) => {
                              setPartnerVisibleColumns(prev =>
                                prev.includes(key)
                                  ? (prev.length > 1 ? prev.filter(k => k !== key) : prev)
                                  : [...prev, key]
                              );
                            }}
                            onShowAll={() => setPartnerVisibleColumns(PARTNER_COLUMNS_DEF.map(c => c.key))}
                            onReset={() => setPartnerVisibleColumns(PARTNER_COLUMNS_DEF.map(c => c.key))}
                            label="Filter Columns"
                          />

                          <button
                            type="button"
                            onClick={() => {
                              useErpStore.getState().reloadFromStorage();
                              setFeedback({ type: 'success', text: 'Partner directory refreshed from live store.' });
                            }}
                            title="Refresh Partners"
                            className="p-2 border border-gray-200 rounded-xl hover:bg-gray-50 text-gray-600 transition-all cursor-pointer shadow-2xs"
                          >
                            <RotateCw className="w-4 h-4" />
                          </button>

                          {canCreate && (
                            <button
                              type="button"
                              onClick={() => setActiveTab('create-vendor')}
                              className="flex items-center gap-1.5 px-4 py-1.5 bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-full text-xs font-bold shadow-md hover:opacity-95 transition-all active:scale-95 cursor-pointer"
                            >
                              <Plus className="w-4 h-4" />
                              <span>Register Partner</span>
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Table */}
                      {filteredPartners.length === 0 ? (
                        <EmptyState
                          icon={Building2}
                          title="No Partners Found"
                          description={partnerSearchQuery ? "No suppliers or subcontractors matched your search." : "Zero partner records registered."}
                          actionLabel={canCreate ? 'Register First Partner' : null}
                          onAction={() => setActiveTab('create-vendor')}
                        />
                      ) : (
                        <div className="overflow-x-auto rounded-2xl border border-gray-100">
                          <table className="w-full text-left text-xs">
                            <thead>
                              <tr className="bg-gray-50/70 border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                                {partnerVisibleColumns.includes('partnerName') && <th className="py-3 px-4">Partner Code & Company</th>}
                                {partnerVisibleColumns.includes('category') && <th className="py-3 px-4">Capabilities & Type</th>}
                                {partnerVisibleColumns.includes('contact') && <th className="py-3 px-4">Contact Person & Phone</th>}
                                {partnerVisibleColumns.includes('email') && <th className="py-3 px-4">Email Address</th>}
                                {partnerVisibleColumns.includes('location') && <th className="py-3 px-4">Location</th>}
                                {partnerVisibleColumns.includes('gstin') && <th className="py-3 px-4">Terms & GSTIN</th>}
                                {partnerVisibleColumns.includes('status') && <th className="py-3 px-4">Status</th>}
                                {partnerVisibleColumns.includes('actions') && <th className="py-3 px-4 text-right">Actions</th>}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 bg-white">
                              {paginatedPartners.map((v) => {
                                const isSub = (v.partner_type || '').toLowerCase() === 'subcontractor' || (v.code || '').startsWith('SUB');
                                const rawStatus = String(v.status || v.partner_status || 'PENDING_APPROVAL').toUpperCase();
                                const isApproved = rawStatus === 'APPROVED' || rawStatus === 'ACTIVE';
                                const isRejectedOrBlocked = rawStatus === 'REJECTED' || rawStatus === 'BLOCKED' || rawStatus === 'BLACKLISTED';
                                const statusLabel = isApproved ? 'Approved' : (rawStatus === 'BLOCKED' ? 'Blocked' : rawStatus === 'REJECTED' ? 'Rejected' : 'Pending Approval');
                                return (
                                  <tr key={v.id || v.code} className="hover:bg-gray-50/70 transition-colors">
                                    {partnerVisibleColumns.includes('partnerName') && (
                                      <td className="py-3.5 px-4 whitespace-nowrap">
                                        <div className="flex items-center gap-2">
                                          <span className="px-2 py-0.5 rounded-md bg-gray-100 border border-gray-200 font-mono font-bold text-[#272727]">
                                            {v.code || v.partner_code || v.id}
                                          </span>
                                          <span className="font-bold text-gray-900">{v.name || v.partner_name}</span>
                                        </div>
                                      </td>
                                    )}

                                    {partnerVisibleColumns.includes('category') && (
                                      <td className="py-3.5 px-4 text-gray-700 max-w-xs truncate">
                                        <div className="flex items-center gap-2">
                                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${isSub
                                            ? 'bg-purple-50 text-purple-700 border border-purple-200'
                                            : 'bg-blue-50 text-blue-700 border border-blue-200'
                                            }`}>
                                            {isSub ? 'Subcontractor' : 'Supplier'}
                                          </span>
                                          <span className="truncate">{v.category || (isSub ? 'Outside Processing & Machining' : 'Raw Materials & Components')}</span>
                                        </div>
                                      </td>
                                    )}

                                    {partnerVisibleColumns.includes('contact') && (
                                      <td className="py-3.5 px-4 whitespace-nowrap text-gray-600">
                                        <div className="font-medium text-gray-800">{v.contactPerson || v.contact_person || 'Purchase Desk'}</div>
                                        <div className="text-[11px] text-gray-400 font-mono">{v.phone || v.contactPhone || '—'}</div>
                                      </td>
                                    )}

                                    {partnerVisibleColumns.includes('email') && (
                                      <td className="py-3.5 px-4 whitespace-nowrap text-[11px] text-blue-600 font-mono">
                                        {v.email || '—'}
                                      </td>
                                    )}

                                    {partnerVisibleColumns.includes('location') && (
                                      <td className="py-3.5 px-4 whitespace-nowrap text-gray-600">
                                        <div className="font-semibold text-gray-800">{v.city || 'Bengaluru'}</div>
                                        <div className="text-[10px] text-gray-400">{v.state || 'Karnataka'}, {v.country || 'India'}</div>
                                      </td>
                                    )}

                                    {partnerVisibleColumns.includes('gstin') && (
                                      <td className="py-3.5 px-4 whitespace-nowrap font-mono text-[11px] text-gray-700">
                                        <div>{v.paymentTerms || v.payment_terms || 'Net 30'} • {v.currency || 'INR'}</div>
                                        <div className="text-[10px] text-gray-400">GST: {v.gstin || '—'}</div>
                                      </td>
                                    )}

                                    {partnerVisibleColumns.includes('status') && (
                                      <td className="py-3.5 px-4 whitespace-nowrap">
                                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${isApproved
                                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                          : isRejectedOrBlocked
                                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                                            : 'bg-amber-50 text-amber-700 border-amber-200'
                                          }`}>
                                          <span className={`w-1.5 h-1.5 rounded-full ${isApproved ? 'bg-emerald-500' : isRejectedOrBlocked ? 'bg-rose-500' : 'bg-amber-500 animate-pulse'}`} />
                                          <span>{statusLabel}</span>
                                        </span>
                                      </td>
                                    )}

                                    {partnerVisibleColumns.includes('actions') && (
                                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                                        <div className="flex items-center justify-end gap-1.5">
                                          <button
                                            onClick={() => setSelectedPartnerDetails(v)}
                                            title="View Partner Details"
                                            className="p-1.5 rounded-lg bg-gray-50 hover:bg-gray-200 text-gray-700 transition-colors cursor-pointer"
                                          >
                                            <Eye className="w-3.5 h-3.5" />
                                          </button>

                                          {v.status === 'PENDING_APPROVAL' && canApprove && (
                                            <button
                                              onClick={() => handleApproveVendor(v.id)}
                                              className="px-2.5 py-1 bg-emerald-600 text-white rounded-lg text-xs font-bold hover:bg-emerald-700 shadow-2xs transition-all cursor-pointer"
                                            >
                                              Approve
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

                      {/* Pagination */}
                      {filteredPartners.length > 0 && (
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-gray-100 text-xs text-gray-500">
                          <div>
                            Showing <span className="font-bold text-gray-900">{Math.min((partnerPage - 1) * partnerPageSize + 1, filteredPartners.length)}</span> to{' '}
                            <span className="font-bold text-gray-900">{Math.min(partnerPage * partnerPageSize, filteredPartners.length)}</span> of{' '}
                            <span className="font-bold text-gray-900">{filteredPartners.length}</span> partners (10 per page)
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => setPartnerPage(p => Math.max(1, p - 1))}
                              disabled={partnerPage === 1}
                              className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed text-gray-700 transition-all cursor-pointer"
                            >
                              <ChevronLeft className="w-4 h-4" />
                            </button>
                            <span className="px-3 py-1 font-mono font-bold text-gray-800 bg-gray-50 rounded-lg border border-gray-200 text-xs">
                              {partnerPage} / {totalPartnerPages}
                            </span>
                            <button
                              onClick={() => setPartnerPage(p => Math.min(totalPartnerPages, p + 1))}
                              disabled={partnerPage === totalPartnerPages}
                              className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed text-gray-700 transition-all cursor-pointer"
                            >
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      )}

                    </div>
                  )}



                  {/* TAB 4: REGISTER VENDOR FORM */}
                  {activeTab === 'create-vendor' && (
                    <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-7 shadow-finsera max-w-4xl mx-auto">
                      <div className="flex items-center justify-between pb-4 mb-6 border-b border-gray-100">
                        <div>
                          <h3 className="text-lg font-bold text-[#1F1F1F]">Register Vendor Master</h3>
                          <p className="text-xs text-[#888888]">Vendor master belongs exclusively to Purchase department.</p>
                        </div>
                        <button onClick={() => setActiveTab('vendors')} className="text-xs text-gray-500 hover:text-black">Cancel</button>
                      </div>

                      <form onSubmit={handleCreateVendor} className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div>
                            <label className="block text-xs font-semibold text-gray-700 mb-1">
                              Vendor Code *
                            </label>
                            <input
                              type="text"
                              required
                              placeholder="e.g. VND-ST-01"
                              value={vendorForm.code}
                              onChange={(e) => setVendorForm({ ...vendorForm, code: e.target.value.toUpperCase() })}
                              className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-mono font-bold focus:outline-none focus:border-[#272727]"
                            />
                          </div>

                          <div className="sm:col-span-2">
                            <label className="block text-xs font-semibold text-gray-700 mb-1">
                              Vendor Name *
                            </label>
                            <input
                              type="text"
                              required
                              placeholder="e.g. Steel Precision Castings Pvt Ltd"
                              value={vendorForm.name}
                              onChange={(e) => setVendorForm({ ...vendorForm, name: e.target.value })}
                              className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs focus:outline-none focus:border-[#272727]"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div>
                            <label className="block text-xs font-semibold text-gray-700 mb-1">
                              Vendor Category
                            </label>
                            <select
                              value={vendorForm.category}
                              onChange={(e) => setVendorForm({ ...vendorForm, category: e.target.value })}
                              className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs focus:outline-none focus:border-[#272727]"
                            >
                              <option value="Raw Materials">Raw Materials (Castings, Forgings)</option>
                              <option value="Subcontractor / Job Work">Subcontractor / Job Work (Hardening, Grinding)</option>
                              <option value="Hardware">Fasteners & Standard Hardware</option>
                              <option value="Packaging">Packaging Materials</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-gray-700 mb-1">
                              Contact Person
                            </label>
                            <input
                              type="text"
                              placeholder="e.g. Anil Sharma"
                              value={vendorForm.contactPerson}
                              onChange={(e) => setVendorForm({ ...vendorForm, contactPerson: e.target.value })}
                              className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs focus:outline-none focus:border-[#272727]"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-gray-700 mb-1">
                              GSTIN Number
                            </label>
                            <input
                              type="text"
                              placeholder="e.g. 33AABCS1429B1Z8"
                              value={vendorForm.gstin}
                              onChange={(e) => setVendorForm({ ...vendorForm, gstin: e.target.value.toUpperCase() })}
                              className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-mono focus:outline-none focus:border-[#272727]"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-semibold text-gray-700 mb-1">
                              Payment Terms
                            </label>
                            <input
                              type="text"
                              value={vendorForm.paymentTerms}
                              onChange={(e) => setVendorForm({ ...vendorForm, paymentTerms: e.target.value })}
                              className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs focus:outline-none focus:border-[#272727]"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-gray-700 mb-1">
                              Delivery Terms
                            </label>
                            <input
                              type="text"
                              value={vendorForm.deliveryTerms}
                              onChange={(e) => setVendorForm({ ...vendorForm, deliveryTerms: e.target.value })}
                              className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs focus:outline-none focus:border-[#272727]"
                            />
                          </div>
                        </div>

                        <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                          <button
                            type="button"
                            onClick={() => setActiveTab('vendors')}
                            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-full text-xs font-semibold hover:bg-gray-200"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="px-6 py-2.5 bg-[#272727] text-white rounded-full text-xs font-bold hover:bg-black transition-all shadow-md active:scale-95"
                          >
                            Submit Vendor for Approval
                          </button>
                        </div>
                      </form>
                    </div>
                  )}

                  {/* TAB 5: VENDOR-ITEM MAPPINGS */}
                  {activeTab === 'mapping' && (
                    <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera">
                      <h3 className="text-base font-bold text-[#1F1F1F] mb-1">Vendor-Item Technical Mappings</h3>
                      <p className="text-xs text-[#888888] mb-6">Supports multiple approved suppliers for the same technical item.</p>

                      {vendorItemMappings.length === 0 ? (
                        <EmptyState
                          icon={Link2}
                          title="No Vendor Mappings Created"
                          description="Zero vendor-to-item mappings registered yet. Create mappings to link approved suppliers with items."
                        />
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {vendorItemMappings.map((m) => (
                            <div key={m.id} className="p-4 rounded-2xl border border-gray-200 bg-gray-50/50">
                              <div className="font-bold text-sm text-[#272727]">{m.vendorName} → {m.itemCode}</div>
                              <div className="text-xs text-gray-500 mt-1">{m.itemName}</div>
                              <div className="text-xs font-mono mt-2">Standard Rate: ₹{m.standardRate} • Lead time: {m.leadTimeDays} days</div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}

            </div>
          )}
        </main>
      </div>


      {/* =================================================================== */}
      {/* MODAL: REJECT PURCHASE ORDER (MANAGER)                              */}
      {/* =================================================================== */}
      {rejectPoModalData && (
        <div
          onClick={() => setRejectPoModalData(null)}
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-gray-100 p-6 space-y-4 animate-in zoom-in-95 duration-200"
          >
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-200">
                  <XCircle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-900">
                    Return / Reject Purchase Order
                  </h3>
                  <p className="text-xs text-gray-500 font-mono">
                    {rejectPoModalData.poNumber} • {rejectPoModalData.vendorName}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setRejectPoModalData(null)}
                className="p-1.5 rounded-xl hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-700 block">
                Audit Reason for Rejection / Return Remarks <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={3}
                value={poRejectionReasonInput}
                onChange={(e) => setPoRejectionReasonInput(e.target.value)}
                placeholder="Specify terms, pricing, or specifications requiring revision by purchase staff..."
                className="w-full p-3 rounded-2xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 font-medium"
              />
              <p className="text-[11px] text-gray-400">
                This remark will be bound to the order record and visible in the staff's Rejected section.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setRejectPoModalData(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-100 transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmRejectPo}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white shadow-2xs transition-all active:scale-95 cursor-pointer"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL: RECTIFY & RESUBMIT REQUISITION (STAFF)                        */}
      {/* =================================================================== */}
      {resubmitPrModalData && (
        <div
          onClick={() => setResubmitPrModalData(null)}
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-gray-100 p-6 space-y-4 animate-in zoom-in-95 duration-200"
          >
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-700 flex items-center justify-center border border-purple-200">
                  <RotateCw className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-900">
                    Rectify & Resubmit Requisition
                  </h3>
                  <p className="text-xs text-gray-500 font-mono">
                    {resubmitPrModalData.requisitionNo} • {resubmitPrModalData.parentItemCode}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setResubmitPrModalData(null)}
                className="p-1.5 rounded-xl hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {resubmitPrModalData.rejectionReason && (
              <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs">
                <p className="font-bold text-rose-900">Manager Rejection Remark:</p>
                <p className="text-rose-700 mt-0.5">{resubmitPrModalData.rejectionReason}</p>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-700 block">
                Corrections Made / Resubmission Notes
              </label>
              <textarea
                rows={3}
                value={resubmitPrNote}
                onChange={(e) => setResubmitPrNote(e.target.value)}
                placeholder="Explain the changes made (e.g., renegotiated quotes, corrected specs, adjusted quantities)..."
                className="w-full p-3 rounded-2xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 font-medium"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setResubmitPrModalData(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-100 transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmResubmitPr}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-purple-700 hover:bg-purple-800 text-white shadow-2xs transition-all active:scale-95 cursor-pointer"
              >
                Resubmit to Manager
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL: RECTIFY & RESUBMIT PURCHASE ORDER (STAFF)                    */}
      {/* =================================================================== */}
      {resubmitPoModalData && (
        <div
          onClick={() => setResubmitPoModalData(null)}
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-gray-100 p-6 space-y-4 animate-in zoom-in-95 duration-200"
          >
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center border border-blue-200">
                  <RotateCw className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-900">
                    Rectify & Resubmit Purchase Order
                  </h3>
                  <p className="text-xs text-gray-500 font-mono">
                    {resubmitPoModalData.poNumber} • {resubmitPoModalData.vendorName}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setResubmitPoModalData(null)}
                className="p-1.5 rounded-xl hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {resubmitPoModalData.rejectionReason && (
              <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs">
                <p className="font-bold text-rose-900">Manager Rejection Remark:</p>
                <p className="text-rose-700 mt-0.5">{resubmitPoModalData.rejectionReason}</p>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-700 block">
                Revised Terms / Resubmission Notes
              </label>
              <textarea
                rows={3}
                value={resubmitPoNote}
                onChange={(e) => setResubmitPoNote(e.target.value)}
                placeholder="Explain the changes made (e.g., agreed to 30 days credit, adjusted rates)..."
                className="w-full p-3 rounded-2xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-medium"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setResubmitPoModalData(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-100 transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmResubmitPo}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-blue-700 hover:bg-blue-800 text-white shadow-2xs transition-all active:scale-95 cursor-pointer"
              >
                Resubmit to Manager
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL: CREATE PURCHASE ORDER (PO) POPUP                             */}
      {/* =================================================================== */}
      {isCreatePoModalOpen && (
        <div
          onClick={() => setIsCreatePoModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden my-auto max-h-[92vh] flex flex-col animate-in zoom-in-95 duration-200"
          >
            {/* Modal Header */}
            <div className="p-5 sm:p-6 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-blue-50/50 to-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20">
                  <ShoppingCart className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-black text-gray-900 tracking-tight">
                    Issue New Purchase Order (PO)
                  </h3>
                  <p className="text-xs text-gray-500 font-medium">
                    Procure raw materials or contract job-work processes with maker-checker authorization.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCreatePoModalOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center transition-all cursor-pointer"
                title="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
              {approvedVendors.length === 0 || approvedItems.length === 0 ? (
                <div className="p-6 bg-amber-50 rounded-2xl border border-amber-200 text-amber-900 text-xs space-y-2">
                  <div className="font-bold text-sm">Prerequisites Required:</div>
                  <p>1. At least one <strong>Approved Vendor</strong> in Purchase Master (Currently: {approvedVendors.length})</p>
                  <p>2. At least one <strong>Approved Item</strong> in Engineering Master (Currently: {approvedItems.length})</p>
                  <div className="pt-2 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setIsCreatePoModalOpen(false);
                        setActiveTab('create-vendor');
                      }}
                      className="px-3 py-1.5 bg-amber-800 text-white rounded-full font-bold cursor-pointer"
                    >
                      Register Vendor
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleCreatePO} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">
                        Select Approved Vendor *
                      </label>
                      <SearchableSelect
                        value={poForm.vendorId}
                        onChange={(val) => setPoForm({ ...poForm, vendorId: val })}
                        options={approvedVendors.map(v => ({
                          value: v.id,
                          label: `${v.code} - ${v.name}`,
                          sublabel: v.contactPerson || v.email,
                          badge: v.category
                        }))}
                        placeholder="-- Choose Vendor --"
                        searchPlaceholder="Search vendors by name, code, category..."
                        required
                        className="mt-1"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">
                        Select Approved Item *
                      </label>
                      <SearchableSelect
                        value={poForm.itemId}
                        onChange={(val) => setPoForm({ ...poForm, itemId: val })}
                        options={approvedItems.map(i => ({
                          value: i.id,
                          label: `${i.code} - ${i.name}`,
                          sublabel: i.technicalSpecification || i.description,
                          badge: i.type || i.trackingType
                        }))}
                        placeholder="-- Choose Item Master --"
                        searchPlaceholder="Search items by code, name, category..."
                        required
                        className="mt-1"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">
                        Order Quantity *
                      </label>
                      <input
                        type="number"
                        min="1"
                        required
                        value={poForm.quantity}
                        onChange={(e) => setPoForm({ ...poForm, quantity: Number(e.target.value) })}
                        className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-bold focus:outline-none focus:border-blue-600"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">
                        Rate Per Unit (₹) *
                      </label>
                      <input
                        type="number"
                        min="0.01"
                        step="0.01"
                        required
                        value={poForm.rate}
                        onChange={(e) => setPoForm({ ...poForm, rate: Number(e.target.value) })}
                        className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-bold focus:outline-none focus:border-blue-600"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">
                        Total Calculated Amount
                      </label>
                      <div className="w-full px-3.5 py-2.5 bg-blue-50/60 border border-blue-200 rounded-xl text-xs font-mono font-bold text-blue-900">
                        ₹{(Number(poForm.quantity || 0) * Number(poForm.rate || 0)).toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">
                        Required Delivery Date *
                      </label>
                      <input
                        type="date"
                        required
                        min={new Date().toISOString().split('T')[0]}
                        value={poForm.expectedDeliveryDate}
                        onChange={(e) => setPoForm({ ...poForm, expectedDeliveryDate: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs focus:outline-none focus:border-blue-600 font-medium"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-1">
                        Supporting Quotation Ref
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. QUOT-2025-VND01"
                        value={poForm.supportingDocRef}
                        onChange={(e) => setPoForm({ ...poForm, supportingDocRef: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs focus:outline-none focus:border-blue-600 font-medium"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Purchase Conditions & QC Requirements
                    </label>
                    <textarea
                      rows={2}
                      value={poForm.purchaseConditions}
                      onChange={(e) => setPoForm({ ...poForm, purchaseConditions: e.target.value })}
                      className="w-full px-3.5 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                    <button
                      type="button"
                      onClick={() => setIsCreatePoModalOpen(false)}
                      className="px-4 py-2 bg-gray-100 text-gray-700 rounded-full text-xs font-semibold hover:bg-gray-200 cursor-pointer transition-all"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-2.5 bg-blue-600 text-white rounded-full text-xs font-bold hover:bg-blue-700 transition-all shadow-md active:scale-95 cursor-pointer"
                    >
                      Submit PO for Approval
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL 1: CREATE PURCHASE REQUISITION                                */}
      {/* =================================================================== */}
      {isCreatePrModalOpen && (
        <div
          onClick={() => setIsCreatePrModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden my-auto max-h-[92vh] flex flex-col animate-in zoom-in-95 duration-200"
          >
            {/* Modal Header */}
            <div className="p-5 sm:p-6 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-purple-50/50 to-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-purple-600 text-white flex items-center justify-center shadow-md">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base sm:text-lg font-bold text-gray-900">Create Purchase Requisition</h2>
                    <span className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 text-[10px] font-bold">
                      Draft
                    </span>
                  </div>
                  <p className="text-xs text-gray-500">
                    Departmental material requirement derived from engineering BOM & maker-checker sign-off
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {prDraftSavedTime && (
                  <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-semibold border border-emerald-200/80">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Auto-saved at {prDraftSavedTime}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => setIsCreatePrModalOpen(false)}
                  className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center transition-all"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
              {/* SECTION 1: Basic Requisition Header */}
              <div>
                <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <Building className="w-3.5 h-3.5 text-purple-600" />
                  1. Department & Logistics Header
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Department *
                    </label>
                    <select
                      value={prForm.department}
                      onChange={(e) => setPrForm({ ...prForm, department: e.target.value })}
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium focus:outline-none focus:border-purple-500 focus:bg-white"
                    >
                      <option value="Production">Production</option>
                      <option value="Assembly">Assembly</option>
                      <option value="Maintenance">Maintenance</option>
                      <option value="R&D">R&D</option>
                      <option value="Quality">Quality</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Target Plant *
                    </label>
                    <select
                      value={prForm.plant}
                      onChange={(e) => setPrForm({ ...prForm, plant: e.target.value })}
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium focus:outline-none focus:border-purple-500 focus:bg-white"
                    >
                      <option value="Bangalore Plant">Bangalore Plant</option>
                      <option value="Chennai Plant">Chennai Plant</option>
                      <option value="Coimbatore Plant">Coimbatore Plant</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Required By Date *
                    </label>
                    <input
                      type="date"
                      min={new Date().toISOString().split('T')[0]}
                      value={prForm.requiredDate}
                      onChange={(e) => setPrForm({ ...prForm, requiredDate: e.target.value })}
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium focus:outline-none focus:border-purple-500 focus:bg-white"
                    />
                    <span className="text-[10px] text-purple-600 mt-0.5 block">✓ Past dates disabled</span>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Requisition Priority *
                    </label>
                    <select
                      value={prForm.priority}
                      onChange={(e) => setPrForm({ ...prForm, priority: e.target.value })}
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold focus:outline-none focus:border-purple-500 focus:bg-white"
                    >
                      <option value="Normal">Normal</option>
                      <option value="High">High</option>
                      <option value="Urgent">Urgent</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* SECTION 2: Parent Pump Assembly & Linked BOM */}
              <div className="pt-2 border-t border-gray-100">
                <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <Package className="w-3.5 h-3.5 text-purple-600" />
                  2. Parent Assembly & Engineering BOM
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Select Pump Assembly *
                    </label>
                    <SearchableSelect
                      value={prForm.parentItemCode}
                      onChange={(val) => handleParentPumpChange(val)}
                      options={dynamicAssemblyOptions.map(pump => ({
                        value: pump.code,
                        label: `${pump.code} — ${pump.name}`,
                        sublabel: pump.itemId,
                        badge: pump.bomId
                      }))}
                      placeholder="Select Pump Assembly..."
                      searchPlaceholder="Search assemblies by code, model, BOM..."
                      required
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Production Assembly Qty *
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={prForm.productionQty}
                      onChange={(e) => setPrForm({ ...prForm, productionQty: Math.max(1, parseInt(e.target.value) || 1) })}
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold focus:outline-none focus:border-purple-500 focus:bg-white"
                    />
                    <span className="text-[10px] text-gray-400 mt-0.5 block">Multiplier for BOM component lines</span>
                  </div>
                </div>
              </div>

              {/* SECTION 3: BOM Component Breakdown Lines (Table) */}
              <div className="pt-2 border-t border-gray-100">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-purple-600" />
                    3. Derived Component Requisition Lines ({currentPrLines.length})
                  </h4>
                  <span className="text-xs font-mono font-bold text-purple-700">
                    Est. Total: ₹{currentPrTotalValue.toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-gray-50/30">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-gray-100/70 border-b border-gray-200 text-gray-500 text-[10px] uppercase font-bold">
                        <th className="py-2.5 px-3">Item Code & Name</th>
                        <th className="py-2.5 px-3 text-center">Batch Qty</th>
                        <th className="py-2.5 px-3 text-center">Qty/BOM</th>
                        <th className="py-2.5 px-3 text-center font-bold text-purple-900">Requested Qty</th>
                        <th className="py-2.5 px-3 text-right">Unit Est. (₹)</th>
                        <th className="py-2.5 px-3 text-right font-bold text-gray-900">Est. Line Total (₹)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200/60 bg-white">
                      {currentPrLines.map((line) => (
                        <tr key={line.itemCode} className="hover:bg-gray-50/60">
                          <td className="py-2.5 px-3">
                            <span className="font-mono font-bold text-gray-900">{line.itemCode}</span>
                            <div className="text-[11px] text-gray-500">{line.itemName}</div>
                          </td>
                          <td className="py-2.5 px-3 text-center font-mono">{line.productionQty}</td>
                          <td className="py-2.5 px-3 text-center font-mono">{line.qtyPerBom}</td>
                          <td className="py-2.5 px-3 text-center font-mono font-bold text-purple-700">
                            {line.requestedQty} {line.uom}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono text-gray-600">
                            ₹{line.unitCostEstimate.toLocaleString('en-IN')}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono font-bold text-gray-900">
                            ₹{line.estimatedLineValue.toLocaleString('en-IN')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* SECTION 4: Remarks */}
              <div className="pt-2 border-t border-gray-100">
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  General Requisition Remarks
                </label>
                <textarea
                  rows="2"
                  value={prForm.remarks}
                  onChange={(e) => setPrForm({ ...prForm, remarks: e.target.value })}
                  placeholder="Additional context, delivery instructions, or production schedule alignment..."
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:border-purple-500 focus:bg-white resize-none"
                />
              </div>

              {/* SECTION 5: Additional Information & Customizable Optional Fields */}
              <div className="pt-2 border-t border-gray-100 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                      4. Additional Information (Customizable Fields)
                    </h4>
                    <p className="text-[11px] text-gray-400">
                      Tailor purchase requisition data fields according to your day-to-day workflow.
                    </p>
                  </div>
                  <span className="text-[11px] font-bold text-purple-600 bg-purple-50 px-2.5 py-0.5 rounded-full border border-purple-100">
                    Optional
                  </span>
                </div>

                {/* Add Field Button Container (Dashed box matching screenshot) */}
                <div className="p-4 border-2 border-dashed border-purple-200/80 rounded-2xl bg-purple-50/20 text-center space-y-2">
                  <button
                    type="button"
                    onClick={() => {
                      setTempSelectedPrFieldIds([...selectedPrOptionalFieldIds]);
                      setPrFieldSearchQuery('');
                      setIsAddPrFieldsModalOpen(true);
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-gray-300 bg-white text-xs font-bold text-gray-700 hover:bg-gray-50 hover:border-purple-400 shadow-2xs transition-all active:scale-95"
                  >
                    <Plus className="w-4 h-4 text-purple-600" />
                    <span>+ Add Field</span>
                  </button>
                  <p className="text-[11px] text-gray-500">
                    Optional fields will appear here when selected. Users can customize required fields for their workflow.
                  </p>
                </div>

                {/* Dynamically Rendered Selected Optional Fields */}
                {selectedPrOptionalFieldIds.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
                    {selectedPrOptionalFieldIds.map((fieldId) => {
                      let fieldDef = null;
                      Object.values(OPTIONAL_PR_FIELDS_CONFIG).forEach(cat => {
                        const found = cat.fields.find(f => f.id === fieldId);
                        if (found) fieldDef = found;
                      });
                      if (!fieldDef) return null;

                      return (
                        <div key={fieldId} className="relative p-3.5 rounded-2xl border border-gray-200 bg-white shadow-2xs">
                          <div className="flex items-center justify-between mb-1.5">
                            <label className="text-xs font-bold text-gray-800">
                              {fieldDef.label}
                            </label>
                            <button
                              type="button"
                              onClick={() => {
                                const nextIds = selectedPrOptionalFieldIds.filter(id => id !== fieldId);
                                setSelectedPrOptionalFieldIds(nextIds);
                                localStorage.setItem('flowtech_customized_pr_fields', JSON.stringify(nextIds));
                              }}
                              className="w-5 h-5 rounded-full hover:bg-gray-100 text-gray-400 hover:text-rose-500 flex items-center justify-center transition-all"
                              title="Remove this optional field"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          {fieldDef.type === 'select' ? (
                            <select
                              value={prForm[fieldId] || ''}
                              onChange={(e) => setPrForm({ ...prForm, [fieldId]: e.target.value })}
                              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium focus:outline-none focus:border-purple-500 focus:bg-white"
                            >
                              <option value="">-- Select {fieldDef.label} --</option>
                              {fieldDef.options?.map(opt => (
                                <option key={opt} value={opt}>{opt}</option>
                              ))}
                            </select>
                          ) : fieldDef.type === 'textarea' ? (
                            <textarea
                              rows="2"
                              value={prForm[fieldId] || ''}
                              onChange={(e) => setPrForm({ ...prForm, [fieldId]: e.target.value })}
                              placeholder={fieldDef.placeholder}
                              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 focus:outline-none focus:border-purple-500 focus:bg-white resize-none"
                            />
                          ) : (
                            <input
                              type={fieldDef.type}
                              value={prForm[fieldId] || ''}
                              onChange={(e) => setPrForm({ ...prForm, [fieldId]: e.target.value })}
                              placeholder={fieldDef.placeholder}
                              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium focus:outline-none focus:border-purple-500 focus:bg-white"
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 sm:p-5 border-t border-gray-100 bg-gray-50/50 flex flex-col sm:flex-row items-center justify-between gap-3">
              <span className="text-xs text-gray-500">
                Maker-Checker Governance: Direct submit moves record into <strong>Pending Approval</strong>.
              </span>

              <div className="flex items-center gap-2.5 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setIsCreatePrModalOpen(false)}
                  className="flex-1 sm:flex-none px-4 py-2 border border-gray-300 rounded-full text-xs font-bold text-gray-700 hover:bg-gray-100 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleSavePr('DRAFT')}
                  className="flex-1 sm:flex-none px-4 py-2 border border-purple-300 bg-purple-50 rounded-full text-xs font-bold text-purple-700 hover:bg-purple-100 transition-all flex items-center justify-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Draft</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSavePr('PENDING_APPROVAL')}
                  className="flex-1 sm:flex-none px-5 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-full text-xs font-bold hover:opacity-95 shadow-md transition-all active:scale-95"
                >
                  Submit for Approval
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL 2: ADD FIELD – OPTIONAL DETAILS                               */}
      {/* =================================================================== */}
      {isAddPrFieldsModalOpen && (
        <div
          onClick={(e) => {
            e.stopPropagation();
            setIsAddPrFieldsModalOpen(false);
          }}
          style={{ zIndex: 9999 }}
          className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ zIndex: 10000 }}
            className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-gray-100 p-5 sm:p-6 space-y-4 my-auto animate-in zoom-in-95 duration-200"
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-gray-900">Add Field – Optional Details</h3>
                <p className="text-xs text-gray-500">Select the commercial & logistical fields to include in your PR form.</p>
              </div>
              <button
                type="button"
                onClick={() => setIsAddPrFieldsModalOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Field Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={prFieldSearchQuery}
                onChange={(e) => setPrFieldSearchQuery(e.target.value)}
                placeholder="Search optional fields..."
                className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:border-purple-500 focus:bg-white"
              />
            </div>

            {/* Categorized Fields List */}
            <div className="max-h-72 overflow-y-auto space-y-4 pr-1">
              {Object.entries(OPTIONAL_PR_FIELDS_CONFIG).map(([categoryKey, cat]) => {
                const matchingFields = cat.fields.filter(f =>
                  f.label.toLowerCase().includes(prFieldSearchQuery.toLowerCase()) ||
                  (f.placeholder && f.placeholder.toLowerCase().includes(prFieldSearchQuery.toLowerCase()))
                );

                if (matchingFields.length === 0) return null;

                return (
                  <div key={categoryKey} className="space-y-2">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-gray-900">
                      <cat.icon className="w-3.5 h-3.5 text-purple-600" />
                      <span>{cat.title}</span>
                    </div>

                    <div className="space-y-1.5">
                      {matchingFields.map((field) => {
                        const isChecked = tempSelectedPrFieldIds.includes(field.id);
                        return (
                          <label
                            key={field.id}
                            className={`flex items-center justify-between p-2.5 rounded-xl border cursor-pointer transition-all ${isChecked
                              ? 'bg-purple-50/60 border-purple-300 text-purple-900'
                              : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100/70'
                              }`}
                          >
                            <span className="text-xs font-medium">{field.label}</span>
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setTempSelectedPrFieldIds([...tempSelectedPrFieldIds, field.id]);
                                } else {
                                  setTempSelectedPrFieldIds(tempSelectedPrFieldIds.filter(id => id !== field.id));
                                }
                              }}
                              className="rounded text-purple-600 focus:ring-purple-500"
                            />
                          </label>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Apply Action Buttons */}
            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setIsAddPrFieldsModalOpen(false)}
                className="px-4 py-2 border border-gray-300 rounded-full text-xs font-bold text-gray-700 hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedPrOptionalFieldIds(tempSelectedPrFieldIds);
                  localStorage.setItem('flowtech_customized_pr_fields', JSON.stringify(tempSelectedPrFieldIds));
                  setIsAddPrFieldsModalOpen(false);
                }}
                className="px-5 py-2 bg-purple-600 text-white rounded-full text-xs font-bold hover:bg-purple-700 shadow-md transition-all active:scale-95"
              >
                Apply Fields ({tempSelectedPrFieldIds.length})
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL 3: PR SPECIFICATION & LINE ITEMS VIEWER                       */}
      {/* =================================================================== */}
      {selectedPrDetails && (
        <div
          onClick={() => setSelectedPrDetails(null)}
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden my-auto max-h-[92vh] flex flex-col animate-in zoom-in-95 duration-200"
          >
            {/* Modal Header */}
            <div className="p-5 sm:p-6 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-gray-50 to-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-gray-900 text-white flex items-center justify-center shadow-md">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base sm:text-lg font-bold text-gray-900">
                      {selectedPrDetails.requisitionNo || selectedPrDetails.id}
                    </h2>
                    <StatusBadge status={selectedPrDetails.status} />
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                      {selectedPrDetails.priority || 'Normal'} Priority
                    </span>
                  </div>
                  <p className="text-xs text-gray-500">
                    Requisition Date: {selectedPrDetails.requisitionDate} • Department: {selectedPrDetails.department} ({selectedPrDetails.plant})
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedPrDetails(null)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
              {/* Header Info Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-200/80">
                  <div className="text-[10px] uppercase font-bold text-gray-400">Parent Assembly</div>
                  <div className="font-bold text-xs text-gray-900 mt-0.5">{selectedPrDetails.parentItemCode}</div>
                  <div className="text-[11px] text-gray-500 truncate">{selectedPrDetails.parentItemName}</div>
                </div>

                <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-200/80">
                  <div className="text-[10px] uppercase font-bold text-gray-400">Linked Engineering BOM</div>
                  <div className="font-mono font-bold text-xs text-purple-700 mt-0.5">{selectedPrDetails.bomId}</div>
                  <div className="text-[11px] text-gray-500">Derived Components</div>
                </div>

                <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-200/80">
                  <div className="text-[10px] uppercase font-bold text-gray-400">Requested By & Due</div>
                  <div className="font-bold text-xs text-gray-900 mt-0.5">{selectedPrDetails.requestedBy || 'Rajesh Sharma'}</div>
                  <div className="text-[11px] text-gray-500">Required: {selectedPrDetails.requiredDate}</div>
                </div>

                <div className="p-3.5 rounded-2xl bg-purple-50/50 border border-purple-200/80">
                  <div className="text-[10px] uppercase font-bold text-purple-700">Total Estimated Value</div>
                  <div className="font-mono font-bold text-sm text-purple-900 mt-0.5">
                    ₹{(selectedPrDetails.totalEstimatedValue || selectedPrDetails.lines?.reduce((sum, l) => sum + (Number(l.estimatedLineValue) || Number(l.estimated_line_value_inr) || 0), 0) || 0).toLocaleString('en-IN')}
                  </div>
                  <div className="text-[11px] text-purple-600">{selectedPrDetails.lines?.length || 4} Component Lines</div>
                </div>
              </div>

              {/* Remarks */}
              {selectedPrDetails.remarks && (
                <div className="p-3.5 rounded-2xl bg-amber-50/50 border border-amber-200/70 text-xs">
                  <span className="font-bold text-amber-900">Engineering Remarks: </span>
                  <span className="text-amber-800">{selectedPrDetails.remarks}</span>
                </div>
              )}

              {/* Rejection Note if Rejected */}
              {selectedPrDetails.status === 'REJECTED' && selectedPrDetails.rejectionReason && (
                <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs">
                  <span className="font-bold text-rose-900">Rejection Audit Reason: </span>
                  <span className="text-rose-800">{selectedPrDetails.rejectionReason}</span>
                </div>
              )}

              {/* Component Lines Table */}
              <div>
                <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-purple-600" />
                  Bill of Materials Component Breakdown
                </h4>
                <div className="overflow-x-auto rounded-2xl border border-gray-200">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-gray-100/70 border-b border-gray-200 text-gray-500 text-[10px] uppercase font-bold">
                        <th className="py-2.5 px-3">Line ID</th>
                        <th className="py-2.5 px-3">Item Code & Name</th>
                        <th className="py-2.5 px-3 text-center">Batch Qty</th>
                        <th className="py-2.5 px-3 text-center">Qty / BOM</th>
                        <th className="py-2.5 px-3 text-center font-bold text-purple-900">Requested Qty</th>
                        <th className="py-2.5 px-3 text-right">Unit Est. (₹)</th>
                        <th className="py-2.5 px-3 text-right font-bold text-gray-900">Line Value (₹)</th>
                        <th className="py-2.5 px-3 text-center">Line Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200/60 bg-white">
                      {(selectedPrDetails.lines || []).map((line, idx) => {
                        const lineCode = line.itemCode || line.item_code;
                        const liveItem = (items || []).find(i => (i.code || i.item_code)?.toUpperCase() === (lineCode || '').toUpperCase());
                        const lineName = liveItem?.name || line.itemName || line.item_name;
                        const prodQ = line.productionQty || line.production_qty || 5;
                        const qPerB = line.qtyPerBom || line.qty_per_bom || 1;
                        const reqQ = line.requestedQty || line.requested_qty || 6;
                        const uomVal = liveItem?.uom || line.uom || 'NOS';
                        const unitCost = (liveItem?.standardCost !== undefined && liveItem?.standardCost !== null && Number(liveItem.standardCost) > 0)
                          ? Number(liveItem.standardCost)
                          : (Number(line.unitCostEstimate) || Number(line.unit_cost_estimate_inr) || 0);
                        const lineVal = reqQ * unitCost;
                        const lStatus = line.lineStatus || line.line_status || 'Approved';

                        return (
                          <tr key={idx} className="hover:bg-gray-50/60">
                            <td className="py-2.5 px-3 font-mono font-bold text-gray-500">
                              {line.lineId || line.requisition_line_id || `L0${idx + 1}`}
                            </td>
                            <td className="py-2.5 px-3">
                              <span className="font-mono font-bold text-gray-900">{lineCode}</span>
                              <div className="text-[11px] text-gray-500">{lineName}</div>
                            </td>
                            <td className="py-2.5 px-3 text-center font-mono">{prodQ}</td>
                            <td className="py-2.5 px-3 text-center font-mono">{qPerB}</td>
                            <td className="py-2.5 px-3 text-center font-mono font-bold text-purple-700">
                              {reqQ} {uomVal}
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono text-gray-600">
                              ₹{unitCost.toLocaleString('en-IN')}
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono font-bold text-gray-900">
                              ₹{lineVal.toLocaleString('en-IN')}
                            </td>
                            <td className="py-2.5 px-3 text-center">
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                {lStatus}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Optional Field Values If Any */}
              {(selectedPrDetails.costCenter || selectedPrDetails.projectCode || selectedPrDetails.deliveryBay || selectedPrDetails.specialInstructions) && (
                <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 space-y-2">
                  <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                    Additional Information & Commercial Attributes
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs pt-1">
                    {selectedPrDetails.costCenter && (
                      <div>
                        <span className="text-gray-400 block text-[10px] uppercase font-bold">Cost Center</span>
                        <span className="font-bold text-gray-800">{selectedPrDetails.costCenter}</span>
                      </div>
                    )}
                    {selectedPrDetails.projectCode && (
                      <div>
                        <span className="text-gray-400 block text-[10px] uppercase font-bold">Project Code</span>
                        <span className="font-bold text-gray-800">{selectedPrDetails.projectCode}</span>
                      </div>
                    )}
                    {selectedPrDetails.budgetCap && (
                      <div>
                        <span className="text-gray-400 block text-[10px] uppercase font-bold">Budget Allocation Cap</span>
                        <span className="font-mono font-bold text-gray-800">₹{Number(selectedPrDetails.budgetCap).toLocaleString('en-IN')}</span>
                      </div>
                    )}
                    {selectedPrDetails.deliveryBay && (
                      <div>
                        <span className="text-gray-400 block text-[10px] uppercase font-bold">Delivery Bay / Rack</span>
                        <span className="font-bold text-gray-800">{selectedPrDetails.deliveryBay}</span>
                      </div>
                    )}
                    {selectedPrDetails.paymentTerms && (
                      <div>
                        <span className="text-gray-400 block text-[10px] uppercase font-bold">Payment Terms</span>
                        <span className="font-bold text-gray-800">{selectedPrDetails.paymentTerms}</span>
                      </div>
                    )}
                    {selectedPrDetails.specialInstructions && (
                      <div className="sm:col-span-2">
                        <span className="text-gray-400 block text-[10px] uppercase font-bold">Special Handling Instructions</span>
                        <span className="font-medium text-gray-800">{selectedPrDetails.specialInstructions}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
              {/* Maker-Checker Governance & Attribution History */}
              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 text-xs text-gray-700 space-y-3">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-gray-200 pb-2">
                  <div className="flex items-center gap-2">
                    <History className="w-4 h-4 text-purple-600" />
                    <span className="font-bold text-gray-900">Governance & Requisition Audit Trail</span>
                    <span className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 text-[10px] font-bold font-mono">
                      Revision v{selectedPrDetails.version || 1}
                    </span>
                  </div>
                  {selectedPrDetails.approvedBy && (
                    <div className="text-right flex items-center gap-1.5 text-emerald-700 font-bold text-xs">
                      <Check className="w-3.5 h-3.5" />
                      <span>Approved by {selectedPrDetails.approvedBy} ({selectedPrDetails.approvedAt ? new Date(selectedPrDetails.approvedAt).toLocaleDateString('en-IN') : '16 Nov 2026'})</span>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px]">
                  <div>
                    <span className="text-gray-400 block font-bold uppercase text-[9.5px]">Created By (Maker)</span>
                    <span className="font-medium text-gray-800">{selectedPrDetails.createdBy || 'Purchase Staff'} ({selectedPrDetails.createdByRole || 'Staff'})</span>
                    <div className="text-gray-400 text-[10px] mt-0.5">{selectedPrDetails.createdAt ? new Date(selectedPrDetails.createdAt).toLocaleString('en-IN') : '16 Nov 2026'}</div>
                  </div>

                  {selectedPrDetails.lastModifiedBy && (
                    <div>
                      <span className="text-gray-400 block font-bold uppercase text-[9.5px]">Last Edited By</span>
                      <span className="font-medium text-blue-900">{selectedPrDetails.lastModifiedBy} ({selectedPrDetails.lastModifiedByRole || 'Manager'})</span>
                      <div className="text-gray-400 text-[10px] mt-0.5">{selectedPrDetails.lastModifiedAt ? new Date(selectedPrDetails.lastModifiedAt).toLocaleString('en-IN') : 'Just now'}</div>
                      {selectedPrDetails.lastModifiedReason && (
                        <div className="mt-1 px-2 py-1 rounded-lg bg-blue-50 border border-blue-200 text-[10px] text-blue-800 font-medium">
                          Note: "{selectedPrDetails.lastModifiedReason}"
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {selectedPrDetails.editHistory && selectedPrDetails.editHistory.length > 0 && (
                  <div className="pt-2 border-t border-gray-200/70 space-y-2">
                    <span className="text-[10px] font-bold uppercase text-gray-500 tracking-wider block">Detailed Modification Log ({selectedPrDetails.editHistory.length} edits)</span>
                    <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                      {selectedPrDetails.editHistory.map((rev, rIdx) => (
                        <div key={rIdx} className="p-2.5 rounded-xl bg-white border border-gray-200 text-[11px] space-y-1">
                          <div className="flex items-center justify-between text-gray-600">
                            <span className="font-bold text-gray-800">
                              Revision v{rev.version} by {rev.editedBy} ({rev.editedByRole})
                            </span>
                            <span className="text-[10px] text-gray-400">{new Date(rev.editedAt).toLocaleString('en-IN')}</span>
                          </div>
                          {rev.reason && (
                            <p className="text-gray-600 italic text-[10px]">Audit Reason: "{rev.reason}"</p>
                          )}
                          {rev.changedFields && rev.changedFields.length > 0 && (
                            <div className="flex flex-wrap gap-1 pt-1">
                              {rev.changedFields.map((cf, cIdx) => (
                                <span key={cIdx} className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-blue-50 border border-blue-200 text-[10px] text-blue-900">
                                  <strong>{cf.label}:</strong> <span className="line-through text-gray-400">{String(cf.oldValue || '—')}</span> → <span className="font-bold text-blue-700">{String(cf.newValue || '—')}</span>
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer with Maker-Checker Actions */}
            <div className="p-4 sm:p-5 border-t border-gray-100 bg-gray-50/50 flex flex-col sm:flex-row items-center justify-between gap-3">
              <span className="text-xs text-gray-500">
                Governance: Requisitions require Purchase Manager verification before PO generation.
              </span>

              <div className="flex items-center gap-2.5 w-full sm:w-auto">
                {selectedPrDetails.status === 'PENDING_APPROVAL' && isPurchaseManager && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setRejectPrModalData(selectedPrDetails);
                        setRejectionReasonInput('');
                      }}
                      className="flex-1 sm:flex-none px-4 py-2 border border-rose-200 bg-rose-50 hover:bg-rose-100 rounded-full text-xs font-bold text-rose-700 transition-all"
                    >
                      Reject PR
                    </button>
                    <button
                      type="button"
                      onClick={() => handleApprovePrAction(selectedPrDetails)}
                      className="flex-1 sm:flex-none px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full text-xs font-bold shadow-md transition-all active:scale-95 flex items-center justify-center gap-1.5"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Approve PR</span>
                    </button>
                  </>
                )}

                {selectedPrDetails.status === 'APPROVED' && (
                  <button
                    type="button"
                    onClick={() => {
                      const pr = selectedPrDetails;
                      setSelectedPrDetails(null);
                      handleSelectPrForPo(pr);
                      handleOpenCreatePO();
                    }}
                    className="flex-1 sm:flex-none px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full text-xs font-bold shadow-md transition-all active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <ShoppingCart className="w-3.5 h-3.5" />
                    <span>Create Purchase Order (PO) →</span>
                  </button>
                )}

                {selectedPrDetails.status === 'DRAFT' && canCreate && (
                  <button
                    type="button"
                    onClick={() => {
                      updatePurchaseRequisition(selectedPrDetails.id || selectedPrDetails.requisitionNo, { status: 'PENDING_APPROVAL' });
                      setFeedback({ type: 'success', text: `PR ${selectedPrDetails.requisitionNo} submitted for approval!` });
                      setSelectedPrDetails(null);
                    }}
                    className="flex-1 sm:flex-none px-5 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-full text-xs font-bold shadow-md transition-all active:scale-95"
                  >
                    Submit for Approval
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setSelectedPrDetails(null)}
                  className="flex-1 sm:flex-none px-4 py-2 border border-gray-300 rounded-full text-xs font-bold text-gray-700 hover:bg-gray-100"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL 4: REJECT PR MODAL WITH REASON                                */}
      {/* =================================================================== */}
      {rejectPrModalData && (
        <div
          onClick={(e) => {
            e.stopPropagation();
            setRejectPrModalData(null);
          }}
          style={{ zIndex: 9999 }}
          className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ zIndex: 10000 }}
            className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-gray-100 p-6 space-y-4 animate-in zoom-in-95 duration-200"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-gray-900">Reject Purchase Requisition</h3>
                <p className="text-xs text-gray-500">Provide an audit reason for returning this PR to the creator.</p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-gray-50 border border-gray-200 text-xs font-medium text-gray-700">
              PR: <strong>{rejectPrModalData.requisitionNo}</strong> • {rejectPrModalData.parentItemCode}
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Reason for Rejection *
              </label>
              <textarea
                rows="3"
                required
                value={rejectionReasonInput}
                onChange={(e) => setRejectionReasonInput(e.target.value)}
                placeholder="e.g. Budget ceiling exceeded / Material specification requires revision..."
                className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:border-rose-500 focus:bg-white resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setRejectPrModalData(null)}
                className="px-4 py-2 border border-gray-300 rounded-full text-xs font-bold text-gray-700 hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmRejectPr}
                className="px-5 py-2 bg-rose-600 text-white rounded-full text-xs font-bold hover:bg-rose-700 shadow-md transition-all active:scale-95"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL 5: DELETE PR CONFIRMATION MODAL                               */}
      {/* =================================================================== */}

      {/* =================================================================== */}
      {/* MODAL: DELETE PURCHASE ORDER CONFIRMATION AUDIT                      */}
      {/* =================================================================== */}
      {deletePoConfirmData && (
        <div
          onClick={() => setDeletePoConfirmData(null)}
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden my-auto p-6 space-y-4 animate-in zoom-in-95 duration-200"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-gray-900">Delete Purchase Order</h3>
                <p className="text-xs text-gray-500">Record will be moved to Deleted Tracking with audit log</p>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-gray-50 border border-gray-200 text-xs text-gray-700 space-y-1">
              <div>PO: <strong>{deletePoConfirmData.poNumber}</strong> • {deletePoConfirmData.vendorName}</div>
              <div>Item: {deletePoConfirmData.itemName || deletePoConfirmData.itemCode}</div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Reason for Cancellation / Deletion *
              </label>
              <textarea
                value={deletePoReasonInput}
                onChange={(e) => setDeletePoReasonInput(e.target.value)}
                placeholder="Enter mandatory audit reason for deleting this purchase order..."
                rows={3}
                className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:border-rose-500 focus:bg-white transition-all resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeletePoConfirmData(null)}
                className="px-4 py-2 rounded-full border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-gray-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDeletePo}
                className="px-5 py-2 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-md cursor-pointer transition-all active:scale-95"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {deletePrConfirmData && (
        <div
          onClick={(e) => {
            e.stopPropagation();
            setDeletePrConfirmData(null);
          }}
          style={{ zIndex: 9999 }}
          className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ zIndex: 10000 }}
            className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-gray-100 p-6 space-y-4 animate-in zoom-in-95 duration-200"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-gray-900">Delete Purchase Requisition</h3>
                <p className="text-xs text-gray-500">Record will be preserved in Deleted Tracking with restore capability.</p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-gray-50 border border-gray-200 text-xs font-medium text-gray-700">
              PR: <strong>{deletePrConfirmData.requisitionNo}</strong> • {deletePrConfirmData.parentItemCode}
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Reason for Deletion
              </label>
              <textarea
                rows="2"
                value={deleteReasonInput}
                onChange={(e) => setDeleteReasonInput(e.target.value)}
                placeholder="e.g. Superseded by PR-2026-0042 / Cancelled production run..."
                className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:border-rose-500 focus:bg-white resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setDeletePrConfirmData(null)}
                className="px-4 py-2 border border-gray-300 rounded-full text-xs font-bold text-gray-700 hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDeletePr}
                className="px-5 py-2 bg-rose-600 text-white rounded-full text-xs font-bold hover:bg-rose-700 shadow-md transition-all active:scale-95"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL 6: PURCHASE ORDER DETAILS & COMPONENT LINES VIEWER            */}
      {/* =================================================================== */}
      {selectedPoDetails && (
        <div
          onClick={() => setSelectedPoDetails(null)}
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden my-auto max-h-[92vh] flex flex-col animate-in zoom-in-95 duration-200"
          >
            {/* Modal Header */}
            <div className="p-5 sm:p-6 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-blue-50/50 to-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-md">
                  <ShoppingCart className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base sm:text-lg font-bold text-gray-900">
                      {selectedPoDetails.poNumber || selectedPoDetails.id}
                    </h2>
                    <StatusBadge status={selectedPoDetails.status} />
                  </div>
                  <p className="text-xs text-gray-500">
                    Order Date: {selectedPoDetails.orderDate} • Delivery Due: {selectedPoDetails.expectedDeliveryDate} • Buyer: {selectedPoDetails.buyer}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedPoDetails(null)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
              {/* Info Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-200/80">
                  <div className="text-[10px] uppercase font-bold text-gray-400">Supplier / Vendor</div>
                  <div className="font-bold text-xs text-gray-900 mt-0.5">{selectedPoDetails.vendorName}</div>
                  <div className="text-[11px] text-gray-500 font-mono">{selectedPoDetails.partnerId || selectedPoDetails.vendorCode}</div>
                </div>

                <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-200/80">
                  <div className="text-[10px] uppercase font-bold text-gray-400">Linked Requisition</div>
                  <div className="font-mono font-bold text-xs text-purple-700 mt-0.5">{selectedPoDetails.requisitionId}</div>
                  <div className="text-[11px] text-gray-500">{selectedPoDetails.requisitionNo || 'BOM Material Request'}</div>
                </div>

                <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-200/80">
                  <div className="text-[10px] uppercase font-bold text-gray-400">Ship To Bay & Terms</div>
                  <div className="font-bold text-xs text-gray-900 mt-0.5">{selectedPoDetails.shipTo || 'Bangalore Plant'}</div>
                  <div className="text-[11px] text-gray-500">{selectedPoDetails.paymentTerms || 'Net 30'} • {selectedPoDetails.currency || 'INR'}</div>
                </div>

                <div className="p-3.5 rounded-2xl bg-blue-50/50 border border-blue-200/80">
                  <div className="text-[10px] uppercase font-bold text-blue-700">Total Purchase Value</div>
                  <div className="font-mono font-bold text-sm text-blue-900 mt-0.5">
                    ₹{(selectedPoDetails.totalAmount || selectedPoDetails.lines?.reduce((sum, l) => sum + (l.totalAmount || 0), 0) || 0).toLocaleString('en-IN')}
                  </div>
                  <div className="text-[11px] text-blue-600 font-mono">
                    Incl. 18% GST (₹{(selectedPoDetails.taxAmount || selectedPoDetails.lines?.reduce((sum, l) => sum + (l.taxAmount || 0), 0) || 0).toLocaleString('en-IN')})
                  </div>
                </div>
              </div>

              {/* Remarks */}
              {selectedPoDetails.remarks && (
                <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-200/80 text-xs text-gray-700">
                  <span className="font-bold text-gray-900">Purchase Notes: </span>
                  <span>{selectedPoDetails.remarks}</span>
                </div>
              )}

              {/* Component Lines Breakdown */}
              <div>
                <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-blue-600" />
                  Order Component Lines & GST Breakdown ({selectedPoDetails.lines?.length || 4})
                </h4>
                <div className="overflow-x-auto rounded-2xl border border-gray-200">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-gray-100/70 border-b border-gray-200 text-gray-500 text-[10px] uppercase font-bold">
                        <th className="py-2.5 px-3">PO Line</th>
                        <th className="py-2.5 px-3">Item Code & Name</th>
                        <th className="py-2.5 px-3">Supplier</th>
                        <th className="py-2.5 px-3 text-center">Ordered Qty</th>
                        <th className="py-2.5 px-3 text-right">Unit Rate (₹)</th>
                        <th className="py-2.5 px-3 text-right">Subtotal (₹)</th>
                        <th className="py-2.5 px-3 text-right">GST 18% (₹)</th>
                        <th className="py-2.5 px-3 text-right font-bold text-gray-900">Line Total (₹)</th>
                        <th className="py-2.5 px-3 text-center">Delivery Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200/60 bg-white">
                      {(selectedPoDetails.lines || []).map((line, idx) => (
                        <tr key={line.lineId || idx} className="hover:bg-gray-50/60">
                          <td className="py-2.5 px-3 font-mono font-bold text-gray-500 text-[11px]">
                            {line.lineId || `L0${idx + 1}`}
                          </td>
                          <td className="py-2.5 px-3">
                            <span className="font-mono font-bold text-gray-900">{line.itemCode}</span>
                            <div className="text-[11px] text-gray-500">{line.itemName}</div>
                          </td>
                          <td className="py-2.5 px-3 font-mono text-[11px] text-gray-600">
                            {line.supplierId || selectedPoDetails.partnerId}
                          </td>
                          <td className="py-2.5 px-3 text-center font-mono font-bold text-blue-700">
                            {line.orderedQty} {line.uom || 'NOS'}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono text-gray-700">
                            ₹{(line.unitPrice || 0).toLocaleString('en-IN')}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono text-gray-700">
                            ₹{(line.subtotal || 0).toLocaleString('en-IN')}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono text-purple-700">
                            ₹{(line.taxAmount || 0).toLocaleString('en-IN')}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono font-bold text-gray-900">
                            ₹{(line.totalAmount || 0).toLocaleString('en-IN')}
                          </td>
                          <td className="py-2.5 px-3 text-center font-mono text-[11px] text-gray-500">
                            {line.expectedDeliveryDate || selectedPoDetails.expectedDeliveryDate}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Linked Inward GRNs & Live Quality Clearance Telemetry */}
              {(() => {
                const poId = selectedPoDetails.id || selectedPoDetails.poNumber;
                const poGrns = grns.filter(g => g.poId === poId || g.poNumber === selectedPoDetails.poNumber);
                if (poGrns.length === 0) return null;

                return (
                  <div className="mt-4 p-4 rounded-2xl bg-gray-50 border border-gray-200">
                    <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wider mb-2 flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <Truck className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Linked Inward GRNs & Quality Clearance ({poGrns.length})</span>
                      </div>
                      <span className="text-[10px] text-gray-500 font-normal">2D DataMatrix generated in QC</span>
                    </h4>
                    <div className="space-y-2">
                      {poGrns.map(g => {
                        const isQcPending = (g.status || '').includes('QC_PENDING') || (g.qcStatus || '').includes('QC_PENDING');
                        const isOkst = (g.status === 'OKST' || g.status === 'APPROVED' || g.qcStatus === 'OKST');
                        return (
                          <div key={g.id || g.grnNumber} className="flex flex-col sm:flex-row sm:items-center justify-between text-xs bg-white p-3 rounded-xl border border-gray-200 gap-2">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-mono font-bold text-gray-900">{g.grnNumber}</span>
                                <span className="text-[11px] text-gray-500 font-mono">DC: {g.supplierDcNo} • Inv: {g.supplierInvoiceNo}</span>
                              </div>
                              <div className="text-[11px] text-gray-500 mt-0.5">
                                Received {g.receivedQuantity} {g.uom || 'NOS'} • Staged at <span className="font-mono font-bold text-gray-700">{g.rackLocation}</span>
                              </div>
                            </div>
                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold w-fit ${isQcPending
                              ? 'bg-amber-50 text-amber-800 border border-amber-200'
                              : isOkst
                                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                : 'bg-rose-50 text-rose-800 border border-rose-200'
                              }`}>
                              {isQcPending ? '⏳ Awaiting Quality Inspection' : isOkst ? '✓ OKST Conforming (Released to Stores)' : '✗ RJST Rejected (Red Bin)'}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}
              {/* PO Governance & Attribution History */}
              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 text-xs text-gray-700 space-y-3">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-gray-200 pb-2">
                  <div className="flex items-center gap-2">
                    <History className="w-4 h-4 text-blue-600" />
                    <span className="font-bold text-gray-900">PO Contract Governance & Audit Trail</span>
                    <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[10px] font-bold font-mono">
                      Revision v{selectedPoDetails.version || 1}
                    </span>
                  </div>
                  {selectedPoDetails.approvedBy && (
                    <div className="text-right flex items-center gap-1.5 text-emerald-700 font-bold text-xs">
                      <Check className="w-3.5 h-3.5" />
                      <span>Approved by {selectedPoDetails.approvedBy} ({selectedPoDetails.approvedAt ? new Date(selectedPoDetails.approvedAt).toLocaleDateString('en-IN') : '16 Nov 2026'})</span>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px]">
                  <div>
                    <span className="text-gray-400 block font-bold uppercase text-[9.5px]">Generated By</span>
                    <span className="font-medium text-gray-800">{selectedPoDetails.createdBy || 'Purchase Officer'} ({selectedPoDetails.createdByRole || 'Purchase'})</span>
                    <div className="text-gray-400 text-[10px] mt-0.5">{selectedPoDetails.createdAt ? new Date(selectedPoDetails.createdAt).toLocaleString('en-IN') : '16 Nov 2026'}</div>
                  </div>

                  {selectedPoDetails.lastModifiedBy && (
                    <div>
                      <span className="text-gray-400 block font-bold uppercase text-[9.5px]">Last Edited By</span>
                      <span className="font-medium text-blue-900">{selectedPoDetails.lastModifiedBy} ({selectedPoDetails.lastModifiedByRole || 'Manager'})</span>
                      <div className="text-gray-400 text-[10px] mt-0.5">{selectedPoDetails.lastModifiedAt ? new Date(selectedPoDetails.lastModifiedAt).toLocaleString('en-IN') : 'Just now'}</div>
                      {selectedPoDetails.lastModifiedReason && (
                        <div className="mt-1 px-2 py-1 rounded-lg bg-blue-50 border border-blue-200 text-[10px] text-blue-800 font-medium">
                          Note: "{selectedPoDetails.lastModifiedReason}"
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {selectedPoDetails.editHistory && selectedPoDetails.editHistory.length > 0 && (
                  <div className="pt-2 border-t border-gray-200/70 space-y-2">
                    <span className="text-[10px] font-bold uppercase text-gray-500 tracking-wider block">Detailed Modification Log ({selectedPoDetails.editHistory.length} edits)</span>
                    <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                      {selectedPoDetails.editHistory.map((rev, rIdx) => (
                        <div key={rIdx} className="p-2.5 rounded-xl bg-white border border-gray-200 text-[11px] space-y-1">
                          <div className="flex items-center justify-between text-gray-600">
                            <span className="font-bold text-gray-800">
                              Revision v{rev.version} by {rev.editedBy} ({rev.editedByRole})
                            </span>
                            <span className="text-[10px] text-gray-400">{new Date(rev.editedAt).toLocaleString('en-IN')}</span>
                          </div>
                          {rev.reason && (
                            <p className="text-gray-600 italic text-[10px]">Audit Reason: "{rev.reason}"</p>
                          )}
                          {rev.changedFields && rev.changedFields.length > 0 && (
                            <div className="flex flex-wrap gap-1 pt-1">
                              {rev.changedFields.map((cf, cIdx) => (
                                <span key={cIdx} className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-blue-50 border border-blue-200 text-[10px] text-blue-900">
                                  <strong>{cf.label}:</strong> <span className="line-through text-gray-400">{String(cf.oldValue || '—')}</span> → <span className="font-bold text-blue-700">{String(cf.newValue || '—')}</span>
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 sm:p-5 border-t border-gray-100 bg-gray-50/50 flex flex-col sm:flex-row items-center justify-between gap-3">
              <span className="text-xs text-gray-500">
                Purchase Order contracts bind vendor commitments and automatically feed Inward Stores GRN reconciliation.
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedPoDetails(null)}
                  className="px-5 py-2 border border-gray-300 rounded-full text-xs font-bold text-gray-700 hover:bg-gray-100 transition-all cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL 7: PARTNER / SUPPLIER DETAILS VIEWER                           */}
      {/* =================================================================== */}
      {selectedPartnerDetails && (
        <div
          onClick={() => setSelectedPartnerDetails(null)}
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden my-auto max-h-[90vh] flex flex-col animate-in zoom-in-95 duration-200"
          >
            {/* Modal Header */}
            <div className="p-5 sm:p-6 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-blue-50/50 to-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-md">
                  <Building className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base sm:text-lg font-bold text-gray-900">
                      {selectedPartnerDetails.name || selectedPartnerDetails.partner_name}
                    </h2>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${(selectedPartnerDetails.partner_type || '').toLowerCase() === 'subcontractor' || (selectedPartnerDetails.code || '').startsWith('SUB')
                      ? 'bg-purple-50 text-purple-700 border border-purple-200'
                      : 'bg-blue-50 text-blue-700 border border-blue-200'
                      }`}>
                      {selectedPartnerDetails.partner_type || 'Supplier'}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 font-mono">
                    Code: {selectedPartnerDetails.code || selectedPartnerDetails.partner_code || selectedPartnerDetails.id} • Rating: {selectedPartnerDetails.rating || 'Grade A'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedPartnerDetails(null)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-200/80">
                  <div className="text-[10px] uppercase font-bold text-gray-400">Commercial Category</div>
                  <div className="font-bold text-xs text-gray-900 mt-0.5">{selectedPartnerDetails.category || 'Precision Machining'}</div>
                  <div className="text-[11px] text-gray-500">{selectedPartnerDetails.paymentTerms || selectedPartnerDetails.payment_terms || 'Net 30'} • {selectedPartnerDetails.currency || 'INR'}</div>
                </div>

                <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-200/80">
                  <div className="text-[10px] uppercase font-bold text-gray-400">GSTIN Registration</div>
                  <div className="font-mono font-bold text-xs text-purple-700 mt-0.5">{selectedPartnerDetails.gstin || '29ABCDE1234F1Z1'}</div>
                  <div className="text-[11px] text-emerald-700 font-semibold">Active & Tax Compliant</div>
                </div>

                <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-200/80">
                  <div className="text-[10px] uppercase font-bold text-gray-400">Contact Person</div>
                  <div className="font-bold text-xs text-gray-900 mt-0.5">{selectedPartnerDetails.contactPerson || selectedPartnerDetails.contact_person || 'Purchase Desk'}</div>
                  <div className="text-[11px] text-gray-500 font-mono">{selectedPartnerDetails.phone || '+91 98401 10000'}</div>
                  <div className="text-[11px] text-blue-600 font-mono">{selectedPartnerDetails.email || 'purchase@example.com'}</div>
                </div>

                <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-200/80">
                  <div className="text-[10px] uppercase font-bold text-gray-400">Plant / Office Address</div>
                  <div className="font-bold text-xs text-gray-900 mt-0.5">{selectedPartnerDetails.city || 'Bengaluru'}, {selectedPartnerDetails.state || 'Karnataka'}</div>
                  <div className="text-[11px] text-gray-500">{selectedPartnerDetails.address || 'Industrial Estate, India'}</div>
                  <div className="text-[10px] text-gray-400 font-mono">{selectedPartnerDetails.country || 'India'}</div>
                </div>
              </div>

              {selectedPartnerDetails.record_basis && (
                <div className="p-3.5 rounded-2xl bg-blue-50/60 border border-blue-200/70 text-xs">
                  <span className="font-bold text-blue-900">Record Basis: </span>
                  <span className="text-blue-800">{selectedPartnerDetails.record_basis}</span>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 sm:p-5 border-t border-gray-100 bg-gray-50/50 flex items-center justify-between">
              <span className="text-xs text-gray-500">
                Partner credentials authenticated for automated PO dispatch and outward Job Work DCs.
              </span>
              <button
                type="button"
                onClick={() => setSelectedPartnerDetails(null)}
                className="px-5 py-2 border border-gray-300 rounded-full text-xs font-bold text-gray-700 hover:bg-gray-100 transition-all cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

