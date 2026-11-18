import React, { useState, useMemo, useEffect } from 'react';
import { 
  ShoppingCart, 
  Plus, 
  CheckCircle2, 
  XCircle, 
  Building2, 
  FileText, 
  Link2, 
  AlertCircle,
  Truck,
  DollarSign
} from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import {
  RotateCw,
  Filter,
  Search,
  Eye,
  Trash2,
  Edit3,
  X,
  Check,
  Clock,
  ChevronRight,
  Layers,
  ShieldCheck,
  Undo2,
  Save,
  Sparkles,
  AlertTriangle,
  Package,
  Calendar,
  Building
} from 'lucide-react';
import { StatusBadge } from '../common/StatusBadge';
import { EmptyState } from '../common/EmptyState';
import { FinseraBreadcrumb } from '../layout/FinseraBreadcrumb';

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

export const PurchasePortal = ({ 
  onOpenScanner, 
  onOpenRoleModal, 
  onOpenBackupModal, 
  onOpenTestGuide,
  isEmbedded = false,
  externalTab = 'orders'
}) => {
  const normalizeTab = (tab) => {
    const t = String(tab || '').toLowerCase().trim();
    if (t === 'pr' || t === 'prs' || t === 'requisitions' || t === 'purchase-requisitions') return 'requisitions';
    if (t === 'po' || t === 'pos' || t === 'orders' || t === 'purchase-orders') return 'pos';
    if (t === 'vendors' || t === 'suppliers' || t === 'partners' || t === 'vendor') return 'vendors';
    if (t === 'mapping' || t === 'mappings') return 'mapping';
    if (t === 'create-po') return 'create-po';
    if (t === 'create-vendor') return 'create-vendor';
    return t || 'requisitions';
  };

  const [activeTab, setActiveTab] = useState(() => normalizeTab(externalTab));
  const [feedback, setFeedback] = useState(null);

  // Sync with externalTab when updated by parent SectionShell
  React.useEffect(() => {
    if (externalTab) {
      setActiveTab(normalizeTab(externalTab));
    }
  }, [externalTab]);

  const purchaseOrders = useErpStore((s) => s.purchaseOrders);
  const vendors = useErpStore((s) => s.vendors);
  const items = useErpStore((s) => s.items);
  const vendorItemMappings = useErpStore((s) => s.vendorItemMappings);
  const grns = useErpStore((s) => s.grns);
  const currentEmployee = useErpStore((s) => s.currentEmployee);
  const activeRole = useErpStore((s) => s.activeRole);

  const createVendor = useErpStore((s) => s.createVendor);
  const approveVendor = useErpStore((s) => s.approveVendor);
  const createVendorItemMapping = useErpStore((s) => s.createVendorItemMapping);
  const createPurchaseOrder = useErpStore((s) => s.createPurchaseOrder);
  const approvePO = useErpStore((s) => s.approvePO);

  // Purchase Requisitions Maker-Checker Store Hooks
  const purchaseRequisitions = useErpStore((s) => s.purchaseRequisitions || []);
  const deletedPurchaseRequisitions = useErpStore((s) => s.deletedPurchaseRequisitions || []);
  const createPurchaseRequisition = useErpStore((s) => s.createPurchaseRequisition);
  const updatePurchaseRequisition = useErpStore((s) => s.updatePurchaseRequisition);
  const approvePurchaseRequisition = useErpStore((s) => s.approvePurchaseRequisition);
  const rejectPurchaseRequisition = useErpStore((s) => s.rejectPurchaseRequisition);
  const deletePurchaseRequisition = useErpStore((s) => s.deletePurchaseRequisition);
  const restorePurchaseRequisition = useErpStore((s) => s.restorePurchaseRequisition);

  const approvedItems = items.filter(i => i.status === 'APPROVED');
  const approvedVendors = vendors.filter(v => v.status === 'APPROVED');

  // Effective Role (supports active session and direct login)
  const effectiveRole = activeRole || currentEmployee?.role || 'PURCHASE_CREATOR';
  const isAdmin = effectiveRole === 'SUPER_ADMIN' || effectiveRole === 'ADMIN' || effectiveRole === 'CEO';
  const isViewer = effectiveRole === 'MANAGEMENT_VIEWER';
  
  // Separation of Duties: Admin has Executive Read-Only Telemetry across operational purchase flows.
  // Purchase Creator creates & drafts; Purchase Manager reviews, approves or rejects.
  const isPurchaseManager = !isViewer && !isAdmin && (effectiveRole === 'PURCHASE_MANAGER' || effectiveRole === 'PURCHASE_HEAD');
  const isPurchaseCreator = !isViewer && !isAdmin && (effectiveRole === 'PURCHASE_CREATOR');
  const canCreate = isPurchaseCreator;
  const canApprove = isPurchaseManager;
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

  const demoVendors = vendors.length > 0 ? vendors : [
    { id: 'v1', code: 'VND-LAKSHMI-01', name: 'Lakshmi CNC Works', category: 'Subcontractor / Job Work', contactPerson: 'R. Sundaram', phone: '98401 23456', gstin: '33AABCL1234F1Z5', status: 'APPROVED' },
    { id: 'v2', code: 'VND-SHAKTI-02', name: 'Shakti Steel Traders', category: 'Raw Materials', contactPerson: 'K. Patel', phone: '98402 34567', gstin: '33AAECS5678G2Z4', status: 'APPROVED' },
    { id: 'v3', code: 'VND-AMBA-03', name: 'Amba Seals & Gaskets', category: 'Hardware', contactPerson: 'M. Mehta', phone: '98403 45678', gstin: '33AABCA9012H3Z3', status: 'APPROVED' },
    { id: 'v4', code: 'VND-PREC-04', name: 'Precision Castings Pvt Ltd', category: 'Raw Materials', contactPerson: 'A. Sharma', phone: '98404 56789', gstin: '33AABCP3456J4Z2', status: 'PENDING_APPROVAL' }
  ];

  const demoGRNs = grns.length > 0 ? grns : [
    { id: 'g1', grnNumber: 'GRN-308', poNumber: 'PO-2026-115', vendorName: 'Lakshmi CNC Works', receivedDate: '08 Sept 2026', quantityReceived: 45, status: 'INSPECTED', rackLocation: 'STORES-BAY-01' },
    { id: 'g2', grnNumber: 'GRN-309', poNumber: 'PO-2026-0894', vendorName: 'Shakti Steel Traders', receivedDate: '18 Sept 2026', quantityReceived: 120, status: 'INSPECTED', rackLocation: 'RACK-B-02' },
    { id: 'g3', grnNumber: 'GRN-310', poNumber: 'PO-2026-0902', vendorName: 'Amba Seals & Gaskets', receivedDate: '16 Nov 2026', quantityReceived: 80, status: 'QUARANTINE_PENDING_QC', rackLocation: 'RECEIVING-BAY-01' }
  ];

  // -------------------------------------------------------------
  // PURCHASE REQUISITION (PR) MAKER-CHECKER & CUSTOMIZATION STATE
  // -------------------------------------------------------------
  const [prFilter, setPrFilter] = useState('ALL'); // ALL | DRAFT | PENDING_APPROVAL | APPROVED | ORDERED | CLOSED | REJECTED | DELETED
  const [prSearchQuery, setPrSearchQuery] = useState('');
  const [isRefreshingPr, setIsRefreshingPr] = useState(false);

  // Modals state
  const [isCreatePrModalOpen, setIsCreatePrModalOpen] = useState(false);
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
    setTimeout(() => {
      setIsRefreshingPo(false);
      setFeedback({ type: 'success', text: 'Purchase Orders refreshed successfully.' });
    }, 400);
  };

  const poCounts = useMemo(() => {
    const list = purchaseOrders.length > 0 ? purchaseOrders : [];
    return {
      all: list.length,
      sent: list.filter(p => (p.status || '').toUpperCase() === 'SENT_TO_SUPPLIER').length,
      partial: list.filter(p => (p.status || '').toUpperCase() === 'PARTIALLY_RECEIVED').length,
      closed: list.filter(p => (p.status || '').toUpperCase() === 'CLOSED').length,
      approved: list.filter(p => (p.status || '').toUpperCase() === 'APPROVED').length
    };
  }, [purchaseOrders]);

  const filteredPOs = useMemo(() => {
    const list = purchaseOrders.length > 0 ? purchaseOrders : [];
    let res = list;
    if (poFilter !== 'ALL') {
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
  }, [purchaseOrders, poFilter, poSearchQuery]);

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

  const handleParentPumpChange = (selectedCode) => {
    const opt = PUMP_ASSEMBLY_OPTIONS.find(p => p.code === selectedCode) || PUMP_ASSEMBLY_OPTIONS[0];
    setPrForm(prev => ({
      ...prev,
      parentItemCode: opt.code,
      parentItemName: opt.name,
      bomId: opt.bomId
    }));
  };

  const currentPrLines = useMemo(() => {
    const baseLines = DEFAULT_PUMP_LINES[prForm.parentItemCode] || DEFAULT_PUMP_LINES['FT-1530-ASM'] || [];
    const prodQty = Math.max(1, Number(prForm.productionQty) || 1);
    return baseLines.map((line, idx) => {
      const requestedQty = prodQty * (Number(line.qtyPerBom) || 1);
      const estLineValue = requestedQty * (Number(line.unitCostEstimate) || 0);
      return {
        lineId: `L${idx + 1}`,
        itemId: line.itemId,
        itemCode: line.itemCode,
        itemName: line.itemName,
        productionQty: prodQty,
        qtyPerBom: line.qtyPerBom,
        requestedQty,
        uom: line.uom,
        unitCostEstimate: line.unitCostEstimate,
        estimatedLineValue: estLineValue,
        lineStatus: 'Pending Approval'
      };
    });
  }, [prForm.parentItemCode, prForm.productionQty]);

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
    } catch (e) {}

    if (existingDraft) {
      setPrForm({
        ...existingDraft,
        id: existingDraft.id,
        requisitionNo: existingDraft.requisitionNo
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
    setTimeout(() => {
      setIsRefreshingPr(false);
      setFeedback({ type: 'success', text: 'Table data refreshed successfully.' });
    }, 400);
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
      alert('Please specify a rejection reason.');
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

  const filteredPRs = useMemo(() => {
    let list = prFilter === 'DELETED' ? deletedPurchaseRequisitions : purchaseRequisitions;
    
    if (prFilter !== 'ALL' && prFilter !== 'DELETED') {
      list = list.filter(pr => (pr.status || '').toUpperCase() === prFilter);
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
    supportingDocRef: ''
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

  const handleCreatePO = (e) => {
    e.preventDefault();
    try {
      const vendor = vendors.find(v => v.id === poForm.vendorId);
      const item = items.find(i => i.id === poForm.itemId);

      if (!vendor) throw new Error('Please select an approved vendor.');
      if (!item) throw new Error('Please select an approved engineering item.');
      if (item.status !== 'APPROVED') throw new Error('Cannot issue PO for unapproved item.');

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
        supportingDocRef: poForm.supportingDocRef
      });

      setFeedback({ type: 'success', text: `Purchase Order ${po.poNumber} created and submitted for Head approval!` });
      setActiveTab('pos');
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleApprovePO = (poId) => {
    try {
      approvePO(poId, currentEmployee);
      setFeedback({ type: 'success', text: 'PO approved! Stores department notified for goods receipt.' });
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

  const displayPOs = purchaseOrders.length > 0 ? purchaseOrders : demoPOs;
  const displayVendors = vendors.length > 0 ? vendors : demoVendors;
  const displayGRNs = grns.length > 0 ? grns : demoGRNs;

  return (
    <div className={isEmbedded ? "space-y-6" : "min-h-screen bg-[#F4F4F4] pb-24"}>
      {/* Finsera Breadcrumb Header (Only when not embedded in SectionShell) */}
      {!isEmbedded && (
        <FinseraBreadcrumb
          department="Purchase"
          title="Procurement & Vendor Master"
          actionLabel={canCreate ? '+ Create PO' : null}
          onAction={() => setActiveTab('create-po')}
          onOpenScanner={onOpenScanner}
          onOpenTestGuide={onOpenTestGuide}
          onOpenBackupModal={onOpenBackupModal}
        />
      )}

      <div className={isEmbedded ? "space-y-6" : "max-w-[1720px] mx-auto px-4 sm:px-8 space-y-6"}>
        
        {/* Navigation Tabs (Only shown in standalone mode; SectionShell manages tabs when embedded) */}
        {!isEmbedded && (
          <div className="flex items-center justify-between border-b border-gray-200 pb-3">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveTab('requisitions')}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                  activeTab === 'requisitions'
                    ? 'bg-[#272727] text-white shadow-sm'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                Purchase Requisitions ({purchaseRequisitions.length})
              </button>
              <button
                onClick={() => setActiveTab('pos')}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                  activeTab === 'pos'
                    ? 'bg-[#272727] text-white shadow-sm'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                Purchase Orders ({displayPOs.length})
              </button>
              <button
                onClick={() => setActiveTab('vendors')}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                  activeTab === 'vendors'
                    ? 'bg-[#272727] text-white shadow-sm'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                Vendor Master ({displayVendors.length})
              </button>
              <button
                onClick={() => setActiveTab('mapping')}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                  activeTab === 'mapping'
                    ? 'bg-[#272727] text-white shadow-sm'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                Vendor-Item Mappings ({vendorItemMappings.length})
              </button>
              {canCreate && (
                <>
                  <button
                    onClick={() => setActiveTab('create-po')}
                    className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                      activeTab === 'create-po'
                        ? 'bg-[#F4442E] text-white shadow-sm'
                        : 'bg-white text-[#F4442E] border border-[#F4442E]/30 hover:bg-red-50'
                    }`}
                  >
                    + New PO
                  </button>
                  <button
                    onClick={() => setActiveTab('create-vendor')}
                    className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                      activeTab === 'create-vendor'
                        ? 'bg-[#272727] text-white shadow-sm'
                        : 'bg-white text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    + Register Vendor
                  </button>
                </>
              )}
            </div>

            <div className="flex items-center gap-2 text-xs text-gray-500">
              <span>Role:</span>
              <span className="font-bold text-[#272727]">{activeRole || 'Not Selected'}</span>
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

        {/* TAB: PURCHASE REQUISITIONS (PR) REGISTER */}
        {(activeTab === 'requisitions' || activeTab === 'pr') && (
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-4 sm:p-6 shadow-finsera space-y-4">
            {/* Header with Title, Role Badge and Create Button */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-gray-100">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-[#1F1F1F]">Purchase Requisitions (PR) Register</h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 text-[11px] font-bold">
                    {purchaseRequisitions.length}
                  </span>
                </div>
                <p className="text-xs text-[#888888] mt-0.5">
                  Departmental material requirements derived from released BOMs, budget allocations & maker-checker sign-offs.
                </p>
              </div>

              <div className="flex items-center gap-2.5 flex-wrap">
                {/* Active Role Indicator */}
                {isAdmin ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                    <span className="w-2 h-2 rounded-full bg-emerald-600" />
                    Administrator (Executive Read-Only View)
                  </span>
                ) : isPurchaseManager ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                    <span className="w-2 h-2 rounded-full bg-blue-600" />
                    Purchase Manager (Checker)
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200">
                    <span className="w-2 h-2 rounded-full bg-purple-600" />
                    Purchase Creator (Maker)
                  </span>
                )}

                {canCreate && (
                  <button
                    onClick={handleOpenCreatePR}
                    className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-[#7C3AED] to-[#9333EA] text-white rounded-full text-xs font-bold shadow-md hover:opacity-95 transition-all active:scale-95"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Create Purchase Requisition</span>
                  </button>
                )}
              </div>
            </div>

            {/* Filter Chips and Search / Refresh Bar */}
            <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 pt-1">
              {/* Filter Chips */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                <span className="text-xs text-gray-400 font-semibold flex items-center gap-1 mr-1">
                  <Filter className="w-3.5 h-3.5" /> Filter:
                </span>
                
                <button
                  onClick={() => setPrFilter('ALL')}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap ${
                    prFilter === 'ALL'
                      ? 'bg-purple-600 text-white shadow-2xs'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  All Records <span className="ml-1 opacity-80">{prCounts.all}</span>
                </button>

                <button
                  onClick={() => setPrFilter('DRAFT')}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap ${
                    prFilter === 'DRAFT'
                      ? 'bg-purple-600 text-white shadow-2xs'
                      : 'bg-purple-50 text-purple-700 hover:bg-purple-100'
                  }`}
                >
                  Draft <span className="ml-1 opacity-80">{prCounts.draft}</span>
                </button>

                <button
                  onClick={() => setPrFilter('PENDING_APPROVAL')}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap ${
                    prFilter === 'PENDING_APPROVAL'
                      ? 'bg-purple-600 text-white shadow-2xs'
                      : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                  }`}
                >
                  Pending Approval <span className="ml-1 opacity-80">{prCounts.pending}</span>
                </button>

                <button
                  onClick={() => setPrFilter('APPROVED')}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap ${
                    prFilter === 'APPROVED'
                      ? 'bg-purple-600 text-white shadow-2xs'
                      : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                  }`}
                >
                  Approved <span className="ml-1 opacity-80">{prCounts.approved}</span>
                </button>

                <button
                  onClick={() => setPrFilter('ORDERED')}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap ${
                    prFilter === 'ORDERED'
                      ? 'bg-purple-600 text-white shadow-2xs'
                      : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                  }`}
                >
                  Ordered <span className="ml-1 opacity-80">{prCounts.ordered}</span>
                </button>

                <button
                  onClick={() => setPrFilter('CLOSED')}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap ${
                    prFilter === 'CLOSED'
                      ? 'bg-purple-600 text-white shadow-2xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  Closed <span className="ml-1 opacity-80">{prCounts.closed}</span>
                </button>

                <button
                  onClick={() => setPrFilter('REJECTED')}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap ${
                    prFilter === 'REJECTED'
                      ? 'bg-purple-600 text-white shadow-2xs'
                      : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                  }`}
                >
                  Rejected <span className="ml-1 opacity-80">{prCounts.rejected}</span>
                </button>

                {(isPurchaseManager || prCounts.deleted > 0) && (
                  <button
                    onClick={() => setPrFilter('DELETED')}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap ${
                      prFilter === 'DELETED'
                        ? 'bg-rose-600 text-white shadow-2xs'
                        : 'bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200'
                    }`}
                  >
                    Deleted Tracking <span className="ml-1 opacity-80">{prCounts.deleted}</span>
                  </button>
                )}
              </div>

              {/* Search & Refresh Button */}
              <div className="flex items-center gap-2">
                <div className="relative flex-1 sm:w-72">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    value={prSearchQuery}
                    onChange={(e) => setPrSearchQuery(e.target.value)}
                    placeholder="Search PR No, pump model, department, requester..."
                    className="w-full pl-9 pr-7 py-1.5 bg-gray-50 border border-gray-200 rounded-full text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:border-purple-500 focus:bg-white transition-all"
                  />
                  {prSearchQuery && (
                    <button
                      onClick={() => setPrSearchQuery('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>

                <button
                  onClick={handleRefreshPrTable}
                  title="Refresh PR Table"
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-200 hover:border-gray-300 text-gray-700 rounded-full text-xs font-semibold hover:bg-gray-50 transition-all shadow-2xs active:scale-95"
                >
                  <RotateCw className={`w-3.5 h-3.5 text-gray-500 ${isRefreshingPr ? 'animate-spin text-purple-600' : ''}`} />
                  <span className="hidden sm:inline">Refresh</span>
                </button>
              </div>
            </div>

            {/* Table or Empty State */}
            {filteredPRs.length === 0 ? (
              <EmptyState
                icon={FileText}
                title="No Purchase Requisitions Found"
                description={
                  prFilter === 'DELETED'
                    ? "No purchase requisitions have been deleted."
                    : prSearchQuery
                    ? `No requisitions match "${prSearchQuery}". Try clearing your search.`
                    : "No purchase requisitions registered under this filter status."
                }
                actionLabel={canCreate ? '+ Create Purchase Requisition' : null}
                onAction={canCreate ? handleOpenCreatePR : null}
              />
            ) : (
              <>
                <div className="overflow-x-auto rounded-2xl border border-gray-100">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-gray-50/80 border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                      <th className="py-3 px-4 font-bold">PR Number & Date</th>
                      <th className="py-3 px-4 font-bold">Parent Assembly & BOM</th>
                      <th className="py-3 px-4 font-bold">Department & Plant</th>
                      <th className="py-3 px-4 font-bold">Priority</th>
                      <th className="py-3 px-4 font-bold">Lines & Est. Value</th>
                      <th className="py-3 px-4 font-bold">Status</th>
                      <th className="py-3 px-4 font-bold">Requested By</th>
                      <th className="py-3 px-4 font-bold text-right">Actions</th>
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
                          {/* PR Number & Date */}
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span className="font-mono font-bold text-gray-900 block">{pr.requisitionNo || pr.id}</span>
                            <div className="text-[11px] text-gray-400 flex items-center gap-1 mt-0.5">
                              <Calendar className="w-3 h-3" />
                              <span>{pr.requisitionDate || '2026-01-05'}</span>
                            </div>
                          </td>

                          {/* Parent Assembly & BOM */}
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

                          {/* Department & Plant */}
                          <td className="py-3.5 px-4">
                            <div className="font-medium text-gray-800">{pr.department || 'Production'}</div>
                            <div className="text-[11px] text-gray-500 flex items-center gap-1 mt-0.5">
                              <Building className="w-3 h-3 text-gray-400" />
                              <span>{pr.plant || 'Bangalore Plant'}</span>
                            </div>
                          </td>

                          {/* Priority */}
                          <td className="py-3.5 px-4">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${priorityColor}`}>
                              {pr.priority || 'Normal'}
                            </span>
                          </td>

                          {/* Lines & Est. Value */}
                          <td className="py-3.5 px-4">
                            <div className="font-mono font-bold text-gray-900">₹{totalVal.toLocaleString('en-IN')}</div>
                            <div className="text-[11px] text-gray-500 mt-0.5 flex items-center gap-1">
                              <Package className="w-3 h-3 text-gray-400" />
                              <span>{linesCount} Component Lines</span>
                            </div>
                          </td>

                          {/* Status */}
                          <td className="py-3.5 px-4">
                            <StatusBadge status={pr.status} />
                            {(pr.status === 'REJECTED' || (pr.status || '').toUpperCase() === 'REJECTED') && pr.rejectionReason && (
                              <p className="text-[10px] text-rose-600 mt-1 max-w-[140px] truncate" title={pr.rejectionReason}>
                                {pr.rejectionReason}
                              </p>
                            )}
                          </td>

                          {/* Requested By */}
                          <td className="py-3.5 px-4">
                            <div className="font-medium text-gray-800">{pr.requestedBy || 'Rajesh Sharma'}</div>
                            <div className="text-[10px] text-gray-400">Due: {pr.requiredDate || '2026-02-15'}</div>
                          </td>

                          {/* Actions */}
                          <td className="py-3.5 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {/* View Details / Line Items */}
                              <button
                                onClick={() => setSelectedPrDetails(pr)}
                                title="View Specifications & Line Items"
                                className="p-1.5 text-gray-500 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-all"
                              >
                                <Eye className="w-4 h-4" />
                              </button>

                              {/* If Deleted Tracking view */}
                              {prFilter === 'DELETED' ? (
                                <button
                                  onClick={() => handleRestorePrAction(pr)}
                                  className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all"
                                >
                                  <Undo2 className="w-3.5 h-3.5" />
                                  <span>Restore</span>
                                </button>
                              ) : (
                                <>
                                  {/* Maker Actions: Draft Edit & Submit */}
                                  {pr.status === 'DRAFT' && canCreate && (
                                    <>
                                      <button
                                        onClick={() => handleOpenCreatePR(pr)}
                                        title="Edit Draft Requisition"
                                        className="px-2.5 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all"
                                      >
                                        <Edit3 className="w-3.5 h-3.5" />
                                        <span>Edit</span>
                                      </button>
                                      <button
                                        onClick={() => {
                                          updatePurchaseRequisition(pr.id || pr.requisitionNo, { status: 'PENDING_APPROVAL' });
                                          setFeedback({ type: 'success', text: `PR ${pr.requisitionNo} submitted for approval!` });
                                        }}
                                        className="px-2.5 py-1 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1 shadow-2xs transition-all"
                                      >
                                        <span>Submit</span>
                                      </button>
                                    </>
                                  )}

                                  {/* Checker Actions: Approve / Reject */}
                                  {pr.status === 'PENDING_APPROVAL' && (
                                    isPurchaseManager ? (
                                      <>
                                        <button
                                          onClick={() => handleApprovePrAction(pr)}
                                          title="Approve Requisition"
                                          className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1 shadow-2xs transition-all"
                                        >
                                          <Check className="w-3.5 h-3.5" />
                                          <span>Approve</span>
                                        </button>
                                        <button
                                          onClick={() => {
                                            setRejectPrModalData(pr);
                                            setRejectionReasonInput('');
                                          }}
                                          title="Reject Requisition"
                                          className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all"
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

                                  {/* Delete Action (Manager or Creator on Draft) */}
                                  {((isPurchaseManager && pr.status !== 'DELETED') || (canCreate && pr.status === 'DRAFT')) && (
                                    <button
                                      onClick={() => {
                                        setDeletePrConfirmData(pr);
                                        setDeleteReasonInput('');
                                      }}
                                      title="Delete PR"
                                      className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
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
              </div>

              {/* 10-Row Pagination for PRs */}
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
                        className={`w-8 h-8 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                          prPage === pageNum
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
            {/* Header with Title and Create Button */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-gray-100">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-[#1F1F1F]">Purchase Orders (PO) Register</h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[11px] font-bold">
                    {purchaseOrders.length}
                  </span>
                </div>
                <p className="text-xs text-[#888888] mt-0.5">
                  Strategic vendor contracts, material commitments derived from approved requisitions & inward delivery schedules.
                </p>
              </div>

              <div className="flex items-center gap-2.5 flex-wrap">
                {/* Active Role Indicator */}
                {isAdmin ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                    <span className="w-2 h-2 rounded-full bg-emerald-600" />
                    Administrator (Executive Read-Only View)
                  </span>
                ) : isPurchaseManager ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                    <span className="w-2 h-2 rounded-full bg-blue-600" />
                    Purchase Manager (Checker)
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200">
                    <span className="w-2 h-2 rounded-full bg-purple-600" />
                    Purchase Creator (Maker)
                  </span>
                )}

                {canCreate && (
                  <button
                    onClick={() => setActiveTab('create-po')}
                    className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] text-white rounded-full text-xs font-bold shadow-md hover:opacity-95 transition-all active:scale-95"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Create Purchase Order</span>
                  </button>
                )}
              </div>
            </div>

            {/* Filter Chips and Search / Refresh Bar */}
            <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 pt-1">
              {/* Filter Chips */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                <span className="text-xs text-gray-400 font-semibold flex items-center gap-1 mr-1">
                  <Filter className="w-3.5 h-3.5" /> Filter:
                </span>
                
                <button
                  onClick={() => setPoFilter('ALL')}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap ${
                    poFilter === 'ALL'
                      ? 'bg-blue-600 text-white shadow-2xs'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  All Orders <span className="ml-1 opacity-80">{poCounts.all}</span>
                </button>

                <button
                  onClick={() => setPoFilter('SENT_TO_SUPPLIER')}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap ${
                    poFilter === 'SENT_TO_SUPPLIER'
                      ? 'bg-blue-600 text-white shadow-2xs'
                      : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                  }`}
                >
                  Sent to Supplier <span className="ml-1 opacity-80">{poCounts.sent}</span>
                </button>

                <button
                  onClick={() => setPoFilter('PARTIALLY_RECEIVED')}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap ${
                    poFilter === 'PARTIALLY_RECEIVED'
                      ? 'bg-blue-600 text-white shadow-2xs'
                      : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                  }`}
                >
                  Partially Received <span className="ml-1 opacity-80">{poCounts.partial}</span>
                </button>

                <button
                  onClick={() => setPoFilter('CLOSED')}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap ${
                    poFilter === 'CLOSED'
                      ? 'bg-blue-600 text-white shadow-2xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  Closed <span className="ml-1 opacity-80">{poCounts.closed}</span>
                </button>

                <button
                  onClick={() => setPoFilter('APPROVED')}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap ${
                    poFilter === 'APPROVED'
                      ? 'bg-blue-600 text-white shadow-2xs'
                      : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                  }`}
                >
                  Approved <span className="ml-1 opacity-80">{poCounts.approved}</span>
                </button>
              </div>

              {/* Search & Refresh Button */}
              <div className="flex items-center gap-2">
                <div className="relative flex-1 sm:w-72">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    value={poSearchQuery}
                    onChange={(e) => setPoSearchQuery(e.target.value)}
                    placeholder="Search PO No, PR ref, vendor, item, buyer..."
                    className="w-full pl-9 pr-7 py-1.5 bg-gray-50 border border-gray-200 rounded-full text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
                  />
                  {poSearchQuery && (
                    <button
                      onClick={() => setPoSearchQuery('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>

                <button
                  onClick={handleRefreshPoTable}
                  title="Refresh PO Table"
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-200 hover:border-gray-300 text-gray-700 rounded-full text-xs font-semibold hover:bg-gray-50 transition-all shadow-2xs active:scale-95"
                >
                  <RotateCw className={`w-3.5 h-3.5 text-gray-500 ${isRefreshingPo ? 'animate-spin text-blue-600' : ''}`} />
                  <span className="hidden sm:inline">Refresh</span>
                </button>
              </div>
            </div>

            {/* Table or Empty State */}
            {filteredPOs.length === 0 ? (
              <EmptyState
                icon={ShoppingCart}
                title="No Purchase Orders Found"
                description={
                  poSearchQuery
                    ? `No orders match "${poSearchQuery}". Try clearing your search.`
                    : "No purchase orders registered under this filter status."
                }
                actionLabel={canCreate ? '+ Create Purchase Order' : null}
                onAction={canCreate ? () => setActiveTab('create-po') : null}
              />
            ) : (
              <>
                <div className="overflow-x-auto rounded-2xl border border-gray-100">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-gray-50/80 border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px]">
                      <th className="py-3 px-4 font-bold">PO Number & Date</th>
                      <th className="py-3 px-4 font-bold">Linked Requisition</th>
                      <th className="py-3 px-4 font-bold">Vendor / Supplier</th>
                      <th className="py-3 px-4 font-bold">Lines & Total Qty</th>
                      <th className="py-3 px-4 font-bold">Total Amount (INR)</th>
                      <th className="py-3 px-4 font-bold">Delivery Due</th>
                      <th className="py-3 px-4 font-bold">Buyer</th>
                      <th className="py-3 px-4 font-bold">Status</th>
                      <th className="py-3 px-4 font-bold text-right">Actions</th>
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
                          {/* PO Number & Date */}
                          <td className="py-3.5 px-4">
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

                          {/* Linked Requisition */}
                          <td className="py-3.5 px-4">
                            <span className="px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 font-mono font-bold text-[11px] border border-purple-200">
                              {po.requisitionId || 'PR0001'}
                            </span>
                            <div className="text-[11px] text-gray-400 mt-0.5 font-mono">
                              {po.requisitionNo || `PR-2026-${String(po.requisitionId || '0001').replace('PR', '')}`}
                            </div>
                          </td>

                          {/* Vendor */}
                          <td className="py-3.5 px-4">
                            <div className="font-semibold text-gray-900">{po.vendorName || 'Lakshmi Precision Castings'}</div>
                            <div className="text-[11px] text-gray-500 font-mono mt-0.5 flex items-center gap-1">
                              <Building2 className="w-3 h-3 text-gray-400" />
                              <span>{po.partnerId || po.vendorCode || 'VEN002'} • {po.shipTo || 'Bangalore Plant'}</span>
                            </div>
                          </td>

                          {/* Lines & Total Qty */}
                          <td className="py-3.5 px-4">
                            <div className="font-bold text-gray-900">{linesCount} Line Items</div>
                            <div className="text-[11px] text-gray-500 font-mono mt-0.5">
                              {totalQty} NOS Total
                            </div>
                          </td>

                          {/* Total Amount */}
                          <td className="py-3.5 px-4">
                            <div className="font-mono font-bold text-gray-900">
                              ₹{totalVal.toLocaleString('en-IN')}
                            </div>
                            <div className="text-[10px] text-gray-400 mt-0.5 font-mono">
                              Sub: ₹{Math.round(subtotalVal).toLocaleString('en-IN')} + 18% GST
                            </div>
                          </td>

                          {/* Delivery Due */}
                          <td className="py-3.5 px-4">
                            <div className="text-gray-800 font-medium">{po.expectedDeliveryDate || '2026-02-19'}</div>
                            <div className="text-[10px] text-gray-400 font-mono">{po.paymentTerms || 'Net 30'}</div>
                          </td>

                          {/* Buyer */}
                          <td className="py-3.5 px-4">
                            <span className="px-2 py-0.5 rounded bg-gray-100 text-gray-700 font-mono text-[11px] font-semibold">
                              {po.buyer || 'BUYER01'}
                            </span>
                          </td>

                          {/* Status */}
                          <td className="py-3.5 px-4">
                            <StatusBadge status={po.status || 'SENT_TO_SUPPLIER'} />
                          </td>

                          {/* Actions */}
                          <td className="py-3.5 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => setSelectedPoDetails(po)}
                                title="View PO Breakdown & Lines"
                                className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                              >
                                <Eye className="w-4 h-4" />
                              </button>

                              {po.status === 'PENDING_APPROVAL' && canApprove && (
                                <button
                                  onClick={() => handleApprovePO(po.id)}
                                  className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1 shadow-2xs transition-all"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  <span>Approve</span>
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* 10-Row Pagination for POs */}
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
                        className={`w-8 h-8 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                          poPage === pageNum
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
            {/* Header with Title, Role Indicator and Create Action */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-gray-100">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-[#1F1F1F]">Suppliers & Partners Directory</h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[11px] font-bold">
                    {displayVendors.length} Partners
                  </span>
                </div>
                <p className="text-xs text-[#888888] mt-0.5">
                  Official supplier register, subcontractor partners, quality compliance ratings & commercial terms.
                </p>
              </div>

              <div className="flex items-center gap-2.5 flex-wrap">
                {/* Active Role Indicator */}
                {isAdmin ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                    <span className="w-2 h-2 rounded-full bg-emerald-600" />
                    Administrator (Executive Read-Only View)
                  </span>
                ) : isPurchaseManager ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                    <span className="w-2 h-2 rounded-full bg-blue-600" />
                    Purchase Manager (Checker)
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200">
                    <span className="w-2 h-2 rounded-full bg-purple-600" />
                    Purchase Creator (Maker)
                  </span>
                )}

                {canCreate && (
                  <button
                    onClick={() => setActiveTab('create-vendor')}
                    className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-full text-xs font-bold shadow-md hover:opacity-95 transition-all active:scale-95 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Register Partner</span>
                  </button>
                )}
              </div>
            </div>

            {/* Filter Chips & Search Bar */}
            <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                <span className="text-xs text-gray-400 font-semibold flex items-center gap-1 mr-1">
                  <Filter className="w-3.5 h-3.5" /> Filter:
                </span>
                
                <button
                  onClick={() => { setPartnerFilter('ALL'); setPartnerPage(1); }}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                    partnerFilter === 'ALL'
                      ? 'bg-[#272727] text-white shadow-xs'
                      : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                  }`}
                >
                  All Partners ({partnerCounts.all})
                </button>

                <button
                  onClick={() => { setPartnerFilter('SUPPLIER'); setPartnerPage(1); }}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                    partnerFilter === 'SUPPLIER'
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200/60'
                  }`}
                >
                  Suppliers ({partnerCounts.suppliers})
                </button>

                <button
                  onClick={() => { setPartnerFilter('SUBCONTRACTOR'); setPartnerPage(1); }}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                    partnerFilter === 'SUBCONTRACTOR'
                      ? 'bg-purple-600 text-white shadow-xs'
                      : 'bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-200/60'
                  }`}
                >
                  Subcontractors ({partnerCounts.subcontractors})
                </button>

                <button
                  onClick={() => { setPartnerFilter('APPROVED'); setPartnerPage(1); }}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                    partnerFilter === 'APPROVED'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200/60'
                  }`}
                >
                  Approved ({partnerCounts.approved})
                </button>

                {partnerCounts.pending > 0 && (
                  <button
                    onClick={() => { setPartnerFilter('PENDING_APPROVAL'); setPartnerPage(1); }}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                      partnerFilter === 'PENDING_APPROVAL'
                        ? 'bg-amber-600 text-white shadow-xs'
                        : 'bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200/60'
                    }`}
                  >
                    Pending Approval ({partnerCounts.pending})
                  </button>
                )}
              </div>

              <div className="relative w-full sm:w-72">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={partnerSearchQuery}
                  onChange={(e) => { setPartnerSearchQuery(e.target.value); setPartnerPage(1); }}
                  placeholder="Search code, name, city, GSTIN..."
                  className="w-full pl-9 pr-3 py-1.5 bg-gray-50 border border-gray-200 rounded-full text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#272727] focus:bg-white"
                />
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
                      <th className="py-3 px-4">Partner Code</th>
                      <th className="py-3 px-4">Company Name</th>
                      <th className="py-3 px-4">Partner Type</th>
                      <th className="py-3 px-4">Capabilities / Category</th>
                      <th className="py-3 px-4">Contact Person & Email</th>
                      <th className="py-3 px-4">Location</th>
                      <th className="py-3 px-4">Terms</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 bg-white">
                    {paginatedPartners.map((v) => {
                      const isSub = (v.partner_type || '').toLowerCase() === 'subcontractor' || (v.code || '').startsWith('SUB');
                      const isApproved = (v.status || '').toUpperCase() === 'APPROVED' || (v.partner_status || '').toLowerCase() === 'active';
                      return (
                        <tr key={v.id || v.code} className="hover:bg-gray-50/70 transition-colors">
                          <td className="py-3.5 px-4 font-mono font-bold text-[#272727] whitespace-nowrap">
                            <span className="px-2 py-0.5 rounded-md bg-gray-100 border border-gray-200">
                              {v.code || v.partner_code || v.id}
                            </span>
                          </td>

                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <div className="font-bold text-gray-900">{v.name || v.partner_name}</div>
                            <div className="text-[10px] text-gray-400 font-mono">GST: {v.gstin || '29ABCDE1234F1Z1'}</div>
                          </td>

                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              isSub 
                                ? 'bg-purple-50 text-purple-700 border border-purple-200' 
                                : 'bg-blue-50 text-blue-700 border border-blue-200'
                            }`}>
                              {isSub ? 'Subcontractor' : 'Supplier'}
                            </span>
                          </td>

                          <td className="py-3.5 px-4 text-gray-700 max-w-xs truncate">
                            {v.category || (isSub ? 'Outside Processing & Machining' : 'Raw Materials & Components')}
                          </td>

                          <td className="py-3.5 px-4 whitespace-nowrap text-gray-600">
                            <div>{v.contactPerson || v.contact_person || 'Purchase Desk'}</div>
                            <div className="text-[11px] text-blue-600 font-mono">{v.email || 'purchase@example.com'}</div>
                          </td>

                          <td className="py-3.5 px-4 whitespace-nowrap text-gray-600">
                            <div className="font-semibold text-gray-800">{v.city || 'Bengaluru'}</div>
                            <div className="text-[10px] text-gray-400">{v.state || 'Karnataka'}, {v.country || 'India'}</div>
                          </td>

                          <td className="py-3.5 px-4 whitespace-nowrap font-mono text-[11px] text-gray-700">
                            {v.paymentTerms || v.payment_terms || 'Net 30'} • {v.currency || 'INR'}
                          </td>

                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                              isApproved 
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                                : 'bg-amber-50 text-amber-700 border-amber-200'
                            }`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${isApproved ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'}`} />
                              <span>{isApproved ? 'Approved' : 'Pending Approval'}</span>
                            </span>
                          </td>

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

        {/* TAB 3: CREATE PURCHASE ORDER */}
        {activeTab === 'create-po' && (
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-7 shadow-finsera max-w-4xl mx-auto">
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-gray-100">
              <div>
                <h3 className="text-lg font-bold text-[#1F1F1F]">Issue New Purchase Order</h3>
                <p className="text-xs text-[#888888]">Procure raw materials or contract job-work processes.</p>
              </div>
              <button onClick={() => setActiveTab('pos')} className="text-xs text-gray-500 hover:text-black">Cancel</button>
            </div>

            {approvedVendors.length === 0 || approvedItems.length === 0 ? (
              <div className="p-6 bg-amber-50 rounded-2xl border border-amber-200 text-amber-900 text-xs space-y-2">
                <div className="font-bold text-sm">Prerequisites Required:</div>
                <p>1. At least one <strong>Approved Vendor</strong> in Purchase Master (Currently: {approvedVendors.length})</p>
                <p>2. At least one <strong>Approved Item</strong> in Engineering Master (Currently: {approvedItems.length})</p>
                <div className="pt-2 flex items-center gap-3">
                  <button onClick={() => setActiveTab('create-vendor')} className="px-3 py-1.5 bg-amber-800 text-white rounded-full font-bold">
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
                    <select
                      required
                      value={poForm.vendorId}
                      onChange={(e) => setPoForm({ ...poForm, vendorId: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-bold focus:outline-none focus:border-[#272727]"
                    >
                      <option value="">-- Choose Vendor --</option>
                      {approvedVendors.map(v => (
                        <option key={v.id} value={v.id}>
                          {v.code} - {v.name} ({v.category})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Select Approved Item Master *
                    </label>
                    <select
                      required
                      value={poForm.itemId}
                      onChange={(e) => setPoForm({ ...poForm, itemId: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-bold focus:outline-none focus:border-[#272727]"
                    >
                      <option value="">-- Choose Item Master --</option>
                      {approvedItems.map(i => (
                        <option key={i.id} value={i.id}>
                          {i.code} - {i.name} ({i.trackingType})
                        </option>
                      ))}
                    </select>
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
                      className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-bold focus:outline-none focus:border-[#272727]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Rate Per Unit (₹) *
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      required
                      value={poForm.rate}
                      onChange={(e) => setPoForm({ ...poForm, rate: Number(e.target.value) })}
                      className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs font-bold focus:outline-none focus:border-[#272727]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Total Calculated Amount
                    </label>
                    <div className="w-full px-3.5 py-2.5 bg-gray-100 border border-gray-200 rounded-xl text-xs font-mono font-bold text-gray-800">
                      ₹{(poForm.quantity * poForm.rate).toLocaleString()}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      Expected Delivery Date
                    </label>
                    <input
                      type="date"
                      value={poForm.expectedDeliveryDate}
                      onChange={(e) => setPoForm({ ...poForm, expectedDeliveryDate: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs focus:outline-none focus:border-[#272727]"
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
                      className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-xl text-xs focus:outline-none focus:border-[#272727]"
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
                    className="w-full px-3.5 py-2 bg-gray-50 border border-gray-300 rounded-xl text-xs focus:outline-none focus:border-[#272727]"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => setActiveTab('pos')}
                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-full text-xs font-semibold hover:bg-gray-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-[#F4442E] text-white rounded-full text-xs font-bold hover:bg-[#E03A25] transition-all shadow-md active:scale-95"
                  >
                    Submit PO for Approval
                  </button>
                </div>
              </form>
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

      </div>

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
                    <select
                      value={prForm.parentItemCode}
                      onChange={(e) => handleParentPumpChange(e.target.value)}
                      className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold focus:outline-none focus:border-purple-500 focus:bg-white"
                    >
                      {PUMP_ASSEMBLY_OPTIONS.map((pump) => (
                        <option key={pump.code} value={pump.code}>
                          {pump.code} — {pump.name} ({pump.bomId})
                        </option>
                      ))}
                    </select>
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
                            className={`flex items-center justify-between p-2.5 rounded-xl border cursor-pointer transition-all ${
                              isChecked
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
                        const lineName = line.itemName || line.item_name;
                        const prodQ = line.productionQty || line.production_qty || 5;
                        const qPerB = line.qtyPerBom || line.qty_per_bom || 1;
                        const reqQ = line.requestedQty || line.requested_qty || 6;
                        const uomVal = line.uom || 'NOS';
                        const unitCost = Number(line.unitCostEstimate) || Number(line.unit_cost_estimate_inr) || 0;
                        const lineVal = Number(line.estimatedLineValue) || Number(line.estimated_line_value_inr) || 0;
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
                  <span className="font-bold text-gray-900">Procurement Notes: </span>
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
            </div>

            {/* Modal Footer */}
            <div className="p-4 sm:p-5 border-t border-gray-100 bg-gray-50/50 flex flex-col sm:flex-row items-center justify-between gap-3">
              <span className="text-xs text-gray-500">
                Purchase Order contracts bind vendor commitments and automatically feed Inward Stores GRN reconciliation.
              </span>
              <button
                type="button"
                onClick={() => setSelectedPoDetails(null)}
                className="px-5 py-2 border border-gray-300 rounded-full text-xs font-bold text-gray-700 hover:bg-gray-100 transition-all"
              >
                Close
              </button>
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
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      (selectedPartnerDetails.partner_type || '').toLowerCase() === 'subcontractor' || (selectedPartnerDetails.code || '').startsWith('SUB')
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

