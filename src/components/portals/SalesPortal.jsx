import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Building, 
  FileText, 
  Truck, 
  CreditCard, 
  ShieldCheck, 
  Search, 
  RotateCw, 
  Plus, 
  CheckCircle2, 
  AlertCircle, 
  X, 
  Eye, 
  Check, 
  Clock, 
  Ban, 
  ExternalLink,
  ChevronRight,
  ChevronDown,
  SlidersHorizontal,
  User,
  Boxes,
  ArrowRight,
  ArrowLeft,
  Activity,
  Layers,
  MapPin,
  Calendar,
  AlertTriangle,
  FileSpreadsheet,
  Download,
  Edit3,
  Trash2,
  Package,
  Send,
  XCircle,
  Hash,
  DollarSign,
  Phone,
  Mail,
  FileCheck,
  RefreshCw,
  ShoppingBag,
  ShoppingCart
} from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { exportTableToExcel } from '../../services/excelExportService';

// =========================================================================
// COLUMN VISIBILITY DROPDOWN COMPONENT (Filter Columns / Show All Columns)
// Identical to PurchasePortal standard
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

// Column Definitions

// =========================================================================
// TABLE PAGINATION BAR (10 rows per page with Prev / Next)
// =========================================================================
const PaginationBar = ({ currentPage, totalItems, pageSize = 10, onPageChange }) => {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  if (totalItems <= 0) return null;

  const startRecord = (currentPage - 1) * pageSize + 1;
  const endRecord = Math.min(currentPage * pageSize, totalItems);

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-gray-100 text-xs mt-3">
      <div className="text-gray-500 font-medium">
        Showing <span className="font-bold text-gray-900">{startRecord}</span> to{' '}
        <span className="font-bold text-gray-900">{endRecord}</span> of{' '}
        <span className="font-bold text-gray-900">{totalItems}</span> records
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          disabled={currentPage === 1}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-gray-200 text-gray-700 font-bold hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer shadow-2xs"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Previous</span>
        </button>
        <span className="px-3 py-1 text-xs font-bold text-purple-700 bg-purple-50 border border-purple-200 rounded-xl">
          Page {currentPage} of {totalPages}
        </span>
        <button
          type="button"
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage >= totalPages}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-gray-200 text-gray-700 font-bold hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer shadow-2xs"
        >
          <span>Next</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

const CUSTOMER_COLUMNS = [
  { key: 'customer_code', label: 'Customer Code' },
  { key: 'name', label: 'Company / Name' },
  { key: 'contact', label: 'Contact Person' },
  { key: 'gstin', label: 'GSTIN / PAN' },
  { key: 'location', label: 'City & State' },
  { key: 'credit_limit', label: 'Credit Limit (₹)' },
  { key: 'credit_days', label: 'Credit Terms' },
  { key: 'status', label: 'Status' },
  { key: 'actions', label: 'Actions' }
];

const SO_COLUMNS = [
  { key: 'so_no', label: 'SO Number' },
  { key: 'customer', label: 'Customer Name' },
  { key: 'customer_po', label: 'Customer PO' },
  { key: 'delivery_date', label: 'Delivery Date' },
  { key: 'product', label: 'Product / Model' },
  { key: 'quantity', label: 'Quantity' },
  { key: 'amount', label: 'Grand Total (₹)' },
  { key: 'credit_check', label: 'Credit Check' },
  { key: 'status', label: 'Status' },
  { key: 'actions', label: 'Actions' }
];

const DISPATCH_COLUMNS = [
  { key: 'dispatch_no', label: 'DC Number' },
  { key: 'so_no', label: 'SO Reference' },
  { key: 'customer', label: 'Customer Name' },
  { key: 'pump_serial', label: 'Pump Serial Number' },
  { key: 'transporter', label: 'Transporter & Vehicle' },
  { key: 'dispatch_date', label: 'Dispatch Date' },
  { key: 'status', label: 'Delivery Status' },
  { key: 'actions', label: 'Actions' }
];

const INVOICE_COLUMNS = [
  { key: 'invoice_no', label: 'Invoice No' },
  { key: 'invoice_date', label: 'Invoice Date' },
  { key: 'dispatch_no', label: 'Dispatch DC #' },
  { key: 'so_no', label: 'SO #' },
  { key: 'customer', label: 'Customer Name' },
  { key: 'taxable', label: 'Taxable (₹)' },
  { key: 'tax', label: 'GST Tax (₹)' },
  { key: 'total', label: 'Total (₹)' },
  { key: 'due_date', label: 'Due Date' },
  { key: 'status', label: 'Payment Status' },
  { key: 'actions', label: 'Actions' }
];

const WARRANTY_COLUMNS = [
  { key: 'claim_no', label: 'Claim No' },
  { key: 'pump_serial', label: 'Pump Serial' },
  { key: 'customer', label: 'Customer Name' },
  { key: 'issue', label: 'Reported Issue' },
  { key: 'date', label: 'Registered Date' },
  { key: 'status', label: 'Status' },
  { key: 'actions', label: 'Actions' }
];

const APPROVAL_COLUMNS = [
  { key: 'type', label: 'Record Type' },
  { key: 'refNo', label: 'Reference / ID' },
  { key: 'client', label: 'Customer / Buyer' },
  { key: 'details', label: 'Details / Commercials' },
  { key: 'date', label: 'Requested Date' },
  { key: 'status', label: 'Current Status' },
  { key: 'actions', label: 'Actions' }
];


// =========================================================================
// MAIN SALES & DISPATCH PORTAL
// =========================================================================
export const SalesPortal = ({ 
  onOpenScanner, 
  onOpenRoleModal, 
  onOpenBackupModal, 
  onOpenTestGuide,
  isEmbedded = false,
  externalTab = 'orders',
  externalFilter = 'ALL',
  onNavigateTab
}) => {
  const navigate = useNavigate();

  // Active Tab & Subfilter states
  const [activeTab, setActiveTab] = useState(() => (externalTab === 'dashboard' ? 'overview' : (externalTab || 'overview')));
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [feedback, setFeedback] = useState(null);

  // Sync external props from SectionShell sidebar
  useEffect(() => {
    if (externalTab) {
      setActiveTab(externalTab === 'dashboard' ? 'overview' : externalTab);
    }
  }, [externalTab]);

  useEffect(() => {
    if (!externalFilter) {
      setStatusFilter('ALL');
      return;
    }
    if (externalFilter === 'ADD_CUSTOMER') {
      setModalType('customer-form');
      setStatusFilter('ALL');
    } else if (externalFilter === 'CREATE_SO') {
      setModalType('so-form');
      setStatusFilter('ALL');
    } else if (externalFilter === 'NEW_DISPATCH') {
      setPackError('');
      setModalType('dispatch-pack');
      setStatusFilter('ALL');
    } else if (externalFilter === 'GENERATE_INVOICE') {
      setModalType('invoice-form');
      setStatusFilter('ALL');
    } else if (externalFilter === 'NEW_CLAIM') {
      setModalType('claim-form');
      setStatusFilter('ALL');
    } else {
      setStatusFilter(externalFilter);
    }
  }, [externalFilter]);

  // Store data
  const customers = useErpStore((s) => s.customers) || [];
  const salesOrders = useErpStore((s) => s.salesOrders) || [];
  const salesDispatches = useErpStore((s) => s.salesDispatches) || [];
  const salesInvoices = useErpStore((s) => s.salesInvoices) || [];
  const warrantyClaims = useErpStore((s) => s.warrantyClaims) || [];
  const finishedGoods = useErpStore((s) => s.finishedGoods) || [];
  const auditLogs = useErpStore((s) => s.auditLogs) || [];
  const activeRole = useErpStore((s) => s.activeRole);
  const currentEmployee = useErpStore((s) => s.currentEmployee);

  // Store actions
  const createCustomer = useErpStore((s) => s.createCustomer);
  const updateCustomer = useErpStore((s) => s.updateCustomer);
  const approveCustomer = useErpStore((s) => s.approveCustomer);
  const rejectCustomer = useErpStore((s) => s.rejectCustomer);
  const blockCustomer = useErpStore((s) => s.blockCustomer);
  const unblockCustomer = useErpStore((s) => s.unblockCustomer);
  const deleteCustomer = useErpStore((s) => s.deleteCustomer);

  const createSalesOrder = useErpStore((s) => s.createSalesOrder);
  const updateSalesOrder = useErpStore((s) => s.updateSalesOrder);
  const approveSalesOrder = useErpStore((s) => s.approveSalesOrder);
  const rejectSalesOrder = useErpStore((s) => s.rejectSalesOrder);
  const deleteSalesOrder = useErpStore((s) => s.deleteSalesOrder);

  const createDispatch = useErpStore((s) => s.createDispatch);
  const updateDispatch = useErpStore((s) => s.updateDispatch);
  const approveDispatch = useErpStore((s) => s.approveDispatch);
  const deleteDispatch = useErpStore((s) => s.deleteDispatch);
  const dispatchSales = useErpStore((s) => s.dispatchSales);

  const createSalesInvoice = useErpStore((s) => s.createSalesInvoice);
  const approveSalesInvoice = useErpStore((s) => s.approveSalesInvoice);
  const deleteSalesInvoice = useErpStore((s) => s.deleteSalesInvoice);

  const createWarrantyClaim = useErpStore((s) => s.createWarrantyClaim);
  const resolveWarrantyClaim = useErpStore((s) => s.resolveWarrantyClaim);

  // Roles & Permissions
  const isSuperAdmin = activeRole === 'SUPER_ADMIN';
  const isCEO = activeRole === 'CEO';
  const isAdmin = activeRole === 'ADMIN' || isSuperAdmin;
  const isSalesStaff = activeRole === 'SALES_STAFF' || isAdmin;
  const isSalesManager = activeRole === 'SALES_MANAGER' || isCEO || isAdmin;
  const isDispatchStaff = activeRole === 'DISPATCH_STAFF' || isAdmin;
  const isDispatchManager = activeRole === 'DISPATCH_MANAGER' || isCEO || isAdmin;
  const isManager = isSalesManager || isDispatchManager || isCEO || isAdmin;

  // Column visibility states
  const [customerVisibleCols, setCustomerVisibleCols] = useState(() => CUSTOMER_COLUMNS.map(c => c.key));
  const [soVisibleCols, setSoVisibleCols] = useState(() => SO_COLUMNS.map(c => c.key));
  const [dispatchVisibleCols, setDispatchVisibleCols] = useState(() => DISPATCH_COLUMNS.map(c => c.key));
  const [invoiceVisibleCols, setInvoiceVisibleCols] = useState(() => INVOICE_COLUMNS.map(c => c.key));
  const [warrantyVisibleCols, setWarrantyVisibleCols] = useState(() => WARRANTY_COLUMNS.map(c => c.key));
  const [approvalVisibleCols, setApprovalVisibleCols] = useState(() => APPROVAL_COLUMNS.map(c => c.key));

  // Pagination state (10 records per page)
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Reset pagination when tab, filter or search query changes
  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, statusFilter, searchQuery]);

  // Modal states
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [modalType, setModalType] = useState(null); // 'customer-form', 'edit-customer', 'so-form', 'edit-so', 'dispatch-pack', 'edit-dispatch', 'invoice-form', 'claim-form', 'detail-view', 'delete-confirm'
  const [deleteTarget, setDeleteTarget] = useState(null); // { type, id, title }
  const [deleteReason, setDeleteReason] = useState('');
  const [blockModalTarget, setBlockModalTarget] = useState(null); // { id, name, reason }

  // Forms
  const [customerForm, setCustomerForm] = useState({
    name: '',
    contact_person: '',
    phone: '',
    email: '',
    gstin: '',
    pan: '',
    billing_address: '',
    shipping_address: '',
    city: 'Chennai',
    state: 'Tamil Nadu',
    postal_code: '600001',
    credit_limit: 500000,
    credit_days: 30,
    payment_terms: 'Net 30',
    remarks: ''
  });

  const [soForm, setSoForm] = useState({
    customer_code: 'CU-SMP-0001',
    customer_po_no: 'PO/2026/01',
    customer_po_date: new Date().toISOString().slice(0, 10),
    delivery_date: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
    payment_terms: 'Net 30',
    delivery_terms: 'Delivered to site',
    productModel: 'Transformer Oil Pump Assembly',
    productCode: 'FT-1530-ASM',
    orderedQuantity: 5,
    pricePerUnit: 18000,
    remarks: 'Standard customer order'
  });

  const [packScanInput, setPackScanInput] = useState('');
  const [packError, setPackError] = useState('');
  const [packForm, setPackForm] = useState({
    so_no: 'SO-2026-SMP-0001',
    pumpSerialNumber: '',
    transporter: 'VRL Logistics',
    vehicle_no: 'KA-05-AB-1234',
    eway_bill_no: 'EWB-2938472910',
    remarks: 'Dispatched in verified export crate'
  });

  const [invoiceForm, setInvoiceForm] = useState({
    dispatch_no: 'DC-2026-SMP-0001',
    so_no: 'SO-2026-SMP-0001',
    customer_name: 'Southern Grid Utilities',
    customer_code: 'CU-SMP-0001',
    taxable_value: 300000,
    tax: 54000,
    total_amount: 354000,
    due_date: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10)
  });

  const [claimForm, setClaimForm] = useState({
    pump_serial: 'PUMP-2026-SMP-0001',
    customer_name: 'Southern Grid Utilities',
    issue: 'Pressure fluctuation during initial testing'
  });

  // Edit Forms
  const [editFormData, setEditFormData] = useState({});

  // Navigation helpers
  const handleNav = (tab, filter = 'ALL') => {
    setActiveTab(tab);
    setStatusFilter(filter);
    setSearchQuery('');
    if (onNavigateTab) {
      onNavigateTab(tab, filter);
    }
  };

  // Filtered Datasets
  const filteredCustomers = useMemo(() => {
    return customers.filter(c => {
      const matchSearch = searchQuery ? (
        (c.customer_code || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (c.name || c.customer_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (c.city || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (c.gstin || '').toLowerCase().includes(searchQuery.toLowerCase())
      ) : true;

      const normStatus = (c.status || 'Active').toUpperCase();
      let matchStatus = true;
      if (statusFilter === 'ACTIVE') matchStatus = normStatus === 'ACTIVE';
      else if (statusFilter === 'DRAFT' || statusFilter === 'PENDING_APPROVAL' || statusFilter === 'PENDING') matchStatus = normStatus === 'DRAFT' || normStatus === 'PENDING_APPROVAL' || normStatus === 'PENDING APPROVAL';
      else if (statusFilter === 'BLOCKED') matchStatus = normStatus === 'BLOCKED' || normStatus === 'ON HOLD';
      else if (statusFilter === 'REJECTED') matchStatus = normStatus === 'REJECTED';

      return matchSearch && matchStatus;
    });
  }, [customers, searchQuery, statusFilter]);

  const filteredSalesOrders = useMemo(() => {
    return salesOrders.filter(so => {
      const soNo = so.so_no || so.soNumber || '';
      const custName = so.customerName || so.customer_name || '';
      const poNo = so.customer_po_no || '';

      const matchSearch = searchQuery ? (
        soNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
        custName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        poNo.toLowerCase().includes(searchQuery.toLowerCase())
      ) : true;

      const normStatus = (so.status || 'Draft').toUpperCase();
      let matchStatus = true;
      if (statusFilter === 'DRAFT' || statusFilter === 'PENDING_APPROVAL' || statusFilter === 'PENDING') matchStatus = normStatus === 'DRAFT' || normStatus === 'PENDING_APPROVAL' || normStatus === 'PENDING APPROVAL';
      else if (statusFilter === 'CONFIRMED') matchStatus = normStatus === 'CONFIRMED' || normStatus === 'APPROVED';
      else if (statusFilter === 'PARTIAL') matchStatus = normStatus.includes('PARTIAL');
      else if (statusFilter === 'COMPLETED') matchStatus = normStatus === 'COMPLETED' || normStatus === 'FULFILLED' || normStatus === 'CLOSED';
      else if (statusFilter === 'REJECTED') matchStatus = normStatus === 'REJECTED';

      return matchSearch && matchStatus;
    });
  }, [salesOrders, searchQuery, statusFilter]);

  const filteredDispatches = useMemo(() => {
    return salesDispatches.filter(d => {
      const dcNo = d.dispatch_no || d.dcNumber || '';
      const serial = d.pump_serial || d.pumpSerialNumber || '';
      const custName = d.customerName || d.customer_name || '';
      const soNo = d.so_no || d.soNumber || '';

      const matchSearch = searchQuery ? (
        dcNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
        serial.toLowerCase().includes(searchQuery.toLowerCase()) ||
        custName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        soNo.toLowerCase().includes(searchQuery.toLowerCase())
      ) : true;

      const normStatus = (d.status || d.delivery_status || 'Delivered').toUpperCase();
      let matchStatus = true;
      if (statusFilter === 'PREPARED') matchStatus = normStatus === 'PREPARED';
      else if (statusFilter === 'SHIPPED') matchStatus = normStatus === 'SHIPPED' || normStatus === 'DISPATCHED';
      else if (statusFilter === 'IN_TRANSIT') matchStatus = normStatus.includes('TRANSIT');
      else if (statusFilter === 'DELIVERED') matchStatus = normStatus === 'DELIVERED';

      return matchSearch && matchStatus;
    });
  }, [salesDispatches, searchQuery, statusFilter]);

  const filteredInvoices = useMemo(() => {
    return salesInvoices.filter(inv => {
      const invNo = inv.invoice_no || '';
      const custName = inv.customer_name || '';
      const dcNo = inv.dispatch_no || '';
      const soNo = inv.so_no || '';

      const matchSearch = searchQuery ? (
        invNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
        custName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        dcNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
        soNo.toLowerCase().includes(searchQuery.toLowerCase())
      ) : true;

      const normStatus = (inv.payment_status || 'Open').toUpperCase();
      let matchStatus = true;
      if (statusFilter === 'PAID') matchStatus = normStatus === 'PAID';
      else if (statusFilter === 'OPEN') matchStatus = normStatus === 'OPEN' || normStatus === 'DUE';

      return matchSearch && matchStatus;
    });
  }, [salesInvoices, searchQuery, statusFilter]);

  const filteredClaims = useMemo(() => {
    return warrantyClaims.filter(cl => {
      const claimNo = cl.claim_no || '';
      const serial = cl.pump_serial || '';
      const custName = cl.customer_name || '';

      const matchSearch = searchQuery ? (
        claimNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
        serial.toLowerCase().includes(searchQuery.toLowerCase()) ||
        custName.toLowerCase().includes(searchQuery.toLowerCase())
      ) : true;

      const normStatus = (cl.status || 'Open').toUpperCase();
      let matchStatus = true;
      if (statusFilter === 'OPEN') matchStatus = normStatus === 'OPEN';
      else if (statusFilter === 'UNDER_REVIEW') matchStatus = normStatus.includes('REVIEW') || normStatus.includes('TRACE');

      return matchSearch && matchStatus;
    });
  }, [warrantyClaims, searchQuery, statusFilter]);

  // Approval Queue Datasets
  const pendingCustomers = useMemo(() => {
    return customers.filter(c => {
      const st = (c.status || '').toUpperCase();
      return st === 'DRAFT' || st === 'PENDING_APPROVAL' || st === 'PENDING APPROVAL';
    });
  }, [customers]);

  const pendingSalesOrders = useMemo(() => {
    return salesOrders.filter(so => {
      const st = (so.status || '').toUpperCase();
      return st === 'DRAFT' || st === 'PENDING_APPROVAL' || st === 'PENDING APPROVAL';
    });
  }, [salesOrders]);

  const preparedDispatches = useMemo(() => {
    return salesDispatches.filter(d => {
      const st = (d.status || d.delivery_status || '').toUpperCase();
      return st === 'PREPARED' || st === 'PACKED';
    });
  }, [salesDispatches]);

  // Combined Approval Queue items
  const approvalItems = useMemo(() => {
    const list = [];
    const filter = (statusFilter || 'all').toLowerCase();

    // 1. Pending Customers
    if (filter === 'all' || filter === 'customers') {
      pendingCustomers.forEach(c => {
        list.push({
          queueType: 'customer',
          typeLabel: 'Customer Registration',
          id: c.customer_code,
          refNo: c.customer_code,
          client: c.name || c.customer_name || 'Customer',
          details: `Credit: ₹${Number(c.credit_limit || 0).toLocaleString()} | Terms: ${c.payment_terms || 'Net 30'} | GST: ${c.gstin || 'Pending'}`,
          date: c.created_at || 'Recently',
          status: 'Pending Approval',
          rawRecord: c
        });
      });
    }

    // 2. Pending Sales Orders
    if (filter === 'all' || filter === 'orders') {
      pendingSalesOrders.forEach(so => {
        list.push({
          queueType: 'so',
          typeLabel: 'Sales Order (SO)',
          id: so.so_no || so.soNumber,
          refNo: so.so_no || so.soNumber,
          client: so.customerName || so.customer_name || 'Customer',
          details: `${so.productModel || 'Pump Assembly'} (Qty: ${so.orderedQuantity || so.quantity || 1}) | Total: ₹${Number(so.totalAmount || (so.orderedQuantity * (so.pricePerUnit || 18000)) || 0).toLocaleString()}`,
          date: so.customer_po_date || so.created_at || 'Recently',
          status: 'Pending Approval',
          rawRecord: so
        });
      });
    }

    // 3. Prepared Dispatches
    if (filter === 'all' || filter === 'dispatches') {
      preparedDispatches.forEach(d => {
        list.push({
          queueType: 'dispatch',
          typeLabel: 'Delivery Challan (DC)',
          id: d.dispatch_no || d.dcNumber,
          refNo: d.dispatch_no || d.dcNumber,
          client: d.customerName || d.customer_name || 'Customer',
          details: `Serial: ${d.pump_serial || d.pumpSerialNumber || 'N/A'} | Carrier: ${d.transporter || 'N/A'} | Vehicle: ${d.vehicle_no || 'N/A'}`,
          date: d.dispatch_date || d.created_at || 'Recently',
          status: 'Prepared',
          rawRecord: d
        });
      });
    }

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return list.filter(item => 
        (item.refNo || '').toLowerCase().includes(q) ||
        (item.client || '').toLowerCase().includes(q) ||
        (item.details || '').toLowerCase().includes(q) ||
        (item.typeLabel || '').toLowerCase().includes(q)
      );
    }

    return list;
  }, [pendingCustomers, pendingSalesOrders, preparedDispatches, statusFilter, searchQuery]);

  // Paginated Datasets (10 rows per page)
  const paginatedCustomers = useMemo(() => {
    return filteredCustomers.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  }, [filteredCustomers, currentPage, pageSize]);

  const paginatedSalesOrders = useMemo(() => {
    return filteredSalesOrders.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  }, [filteredSalesOrders, currentPage, pageSize]);

  const paginatedDispatches = useMemo(() => {
    return filteredDispatches.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  }, [filteredDispatches, currentPage, pageSize]);

  const paginatedInvoices = useMemo(() => {
    return filteredInvoices.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  }, [filteredInvoices, currentPage, pageSize]);

  const paginatedClaims = useMemo(() => {
    return filteredClaims.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  }, [filteredClaims, currentPage, pageSize]);

  const paginatedApprovals = useMemo(() => {
    return approvalItems.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  }, [approvalItems, currentPage, pageSize]);


  // Export to Excel handler
  const handleExportExcel = () => {
    let cols = [];
    let data = [];
    let title = '';

    if (activeTab === 'customers') {
      data = filteredCustomers;
      title = 'Customers & Accounts Directory';
      cols = [
        { key: 'customer_code', label: 'Customer Code' },
        { key: 'name', label: 'Company / Name' },
        { key: 'contact_person', label: 'Contact Person' },
        { key: 'phone', label: 'Phone' },
        { key: 'email', label: 'Email' },
        { key: 'gstin', label: 'GSTIN' },
        { key: 'city', label: 'City' },
        { key: 'state', label: 'State' },
        { key: 'credit_limit', label: 'Credit Limit' },
        { key: 'payment_terms', label: 'Terms' },
        { key: 'status', label: 'Status' }
      ];
    } else if (activeTab === 'orders') {
      data = filteredSalesOrders;
      title = 'Sales Orders (SO) Register';
      cols = [
        { key: 'so_no', label: 'SO Number' },
        { key: 'customerName', label: 'Customer Name' },
        { key: 'customer_po_no', label: 'Customer PO' },
        { key: 'order_date', label: 'Order Date' },
        { key: 'delivery_date', label: 'Delivery Date' },
        { key: 'grand_total', label: 'Grand Total' },
        { key: 'status', label: 'Status' }
      ];
    } else if (activeTab === 'dispatches') {
      data = filteredDispatches;
      title = 'Customer Dispatches & Delivery Challans';
      cols = [
        { key: 'dispatch_no', label: 'DC Number' },
        { key: 'so_no', label: 'SO Reference' },
        { key: 'pump_serial', label: 'Pump Serial' },
        { key: 'customerName', label: 'Customer' },
        { key: 'transporter', label: 'Transporter' },
        { key: 'vehicle_no', label: 'Vehicle Number' },
        { key: 'dispatch_date', label: 'Dispatch Date' },
        { key: 'delivery_status', label: 'Status' }
      ];
    } else if (activeTab === 'invoices') {
      data = filteredInvoices;
      title = 'Tax Invoices & Receivables';
      cols = [
        { key: 'invoice_no', label: 'Invoice No' },
        { key: 'invoice_date', label: 'Invoice Date' },
        { key: 'dispatch_no', label: 'DC Number' },
        { key: 'so_no', label: 'SO Number' },
        { key: 'customer_name', label: 'Customer Name' },
        { key: 'taxable_value', label: 'Taxable Value' },
        { key: 'tax', label: 'GST' },
        { key: 'total_amount', label: 'Total Amount' },
        { key: 'payment_status', label: 'Payment Status' }
      ];
    } else {
      data = filteredClaims;
      title = 'Warranty Claims Register';
      cols = [
        { key: 'claim_no', label: 'Claim No' },
        { key: 'pump_serial', label: 'Pump Serial' },
        { key: 'customer_name', label: 'Customer Name' },
        { key: 'issue', label: 'Issue' },
        { key: 'status', label: 'Status' }
      ];
    }

    if (!data.length) {
      setFeedback({ type: 'error', text: 'No records to export.' });
      return;
    }

    exportTableToExcel(`sales_${activeTab}`, cols, data, {
      title: `Flowtech Sales - ${title}`,
      department: 'Sales & Dispatch',
      generatedBy: currentEmployee?.name || 'Sales Staff'
    });
    setFeedback({ type: 'success', text: `Exported ${data.length} records to Excel spreadsheet.` });
  };

  // Creation & Edit Handlers
  const handleSaveCustomer = (e) => {
    e.preventDefault();
    try {
      const c = createCustomer(customerForm);
      setFeedback({ type: 'success', text: `Customer ${c.customer_code} (${c.name}) registered and submitted for Pending Approval!` });
      setModalType(null);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleUpdateCustomer = (e) => {
    e.preventDefault();
    try {
      updateCustomer(editFormData.customer_code, editFormData);
      setFeedback({ type: 'success', text: `Customer ${editFormData.customer_code} updated successfully!` });
      setModalType(null);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleSaveSO = (e) => {
    e.preventDefault();
    try {
      const cust = customers.find(c => c.customer_code === soForm.customer_code);
      if (cust && (cust.status === 'Blocked' || cust.status === 'On hold' || cust.status === 'Pending Approval' || cust.status === 'Rejected')) {
        throw new Error(`Customer ${cust.name} is ${cust.status.toUpperCase()}! Only Active/Approved customers can book Sales Orders.`);
      }
      const so = createSalesOrder({
        ...soForm,
        customerName: cust ? cust.name : 'Corporate Customer'
      });
      setFeedback({ type: 'success', text: `Sales Order ${so.so_no} booked and submitted for Pending Approval!` });
      setModalType(null);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleUpdateSO = (e) => {
    e.preventDefault();
    try {
      updateSalesOrder(editFormData.so_no || editFormData.soNumber, editFormData);
      setFeedback({ type: 'success', text: `Sales Order ${editFormData.so_no || editFormData.soNumber} updated!` });
      setModalType(null);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleScanPumpSerial = (serial) => {
    setPackError('');
    if (!serial) return false;
    const pump = finishedGoods.find(f => f.serialNumber === serial);
    if (!pump) {
      setPackError(`Pump serial "${serial}" does not exist in master registry.`);
      return false;
    }
    if (pump.lifecycleStatus === 'DISPATCHED' || pump.lifecycleStatus === 'SOLD') {
      setPackError(`Refused: Pump ${serial} has already been dispatched to a customer.`);
      return false;
    }
    setPackForm(prev => ({ ...prev, pumpSerialNumber: serial }));
    return true;
  };

  const handleConfirmDispatch = (e) => {
    e.preventDefault();
    try {
      if (packForm.pumpSerialNumber) {
        const isSerialValid = handleScanPumpSerial(packForm.pumpSerialNumber);
        if (!isSerialValid) {
          throw new Error(`Pump serial "${packForm.pumpSerialNumber}" is invalid or already dispatched.`);
        }
      }
      const d = dispatchSales(packForm);
      setFeedback({ type: 'success', text: `Delivery Challan ${d.dcNumber || d.dispatch_no} created & pump packed!` });
      setModalType(null);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleUpdateDispatch = (e) => {
    e.preventDefault();
    try {
      const targetDc = editFormData.dispatch_no || editFormData.dcNumber;
      const newStatus = editFormData.delivery_status || editFormData.status || 'Dispatched';
      const payload = {
        ...editFormData,
        status: newStatus,
        delivery_status: newStatus
      };
      updateDispatch(targetDc, payload);
      setFeedback({ type: 'success', text: `DC ${targetDc} updated to status: ${newStatus}!` });
      setModalType(null);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleSaveInvoice = (e) => {
    e.preventDefault();
    try {
      const inv = createSalesInvoice(invoiceForm);
      setFeedback({ type: 'success', text: `Tax Invoice ${inv.invoice_no} generated successfully!` });
      setModalType(null);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleSaveClaim = (e) => {
    e.preventDefault();
    try {
      const claim = createWarrantyClaim(claimForm);
      setFeedback({ type: 'success', text: `Warranty Claim ${claim.claim_no} registered!` });
      setModalType(null);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  // Delete Confirmation Handler
  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    if (!deleteReason.trim()) {
      setFeedback({ type: 'error', text: 'Please enter a reason for deletion.' });
      return;
    }
    try {
      if (deleteTarget.type === 'customer') {
        deleteCustomer(deleteTarget.id, deleteReason);
        setFeedback({ type: 'success', text: `Customer ${deleteTarget.id} deleted successfully.` });
      } else if (deleteTarget.type === 'so') {
        deleteSalesOrder(deleteTarget.id, deleteReason);
        setFeedback({ type: 'success', text: `Sales Order ${deleteTarget.id} deleted successfully.` });
      } else if (deleteTarget.type === 'dispatch') {
        deleteDispatch(deleteTarget.id, deleteReason);
        setFeedback({ type: 'success', text: `Dispatch ${deleteTarget.id} deleted successfully.` });
      } else if (deleteTarget.type === 'invoice') {
        deleteSalesInvoice(deleteTarget.id);
        setFeedback({ type: 'success', text: `Invoice ${deleteTarget.id} removed.` });
      }
      setModalType(null);
      setDeleteTarget(null);
      setDeleteReason('');
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  // Helper for status badge styling
  const getStatusBadge = (status) => {
    const s = (status || '').toUpperCase();
    if (s === 'ACTIVE' || s === 'CONFIRMED' || s === 'DELIVERED' || s === 'PAID' || s === 'APPROVED' || s === 'COMPLETED' || s === 'FULFILLED') {
      return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    }
    if (s === 'BLOCKED' || s === 'REJECTED' || s === 'OVERDUE' || s === 'CANCELLED') {
      return 'bg-rose-100 text-rose-800 border-rose-200';
    }
    if (s === 'DRAFT' || s === 'PENDING_APPROVAL' || s === 'PENDING APPROVAL' || s === 'PENDING') {
      return 'bg-amber-100 text-amber-800 border-amber-200';
    }
    if (s === 'PREPARED' || s === 'OPEN') {
      return 'bg-blue-100 text-blue-800 border-blue-200';
    }
    return 'bg-amber-100 text-amber-800 border-amber-200';
  };

  const displayStatus = (st) => {
    const s = (st || '').toUpperCase();
    if (s === 'DRAFT' || s === 'PENDING_APPROVAL' || s === 'PENDING APPROVAL') return 'Pending Approval';
    return st || 'Pending Approval';
  };

  return (
    <div className="space-y-6">
      {/* Feedback Toast Alert */}
      {feedback && (
        <div className={`p-4 rounded-2xl text-xs font-semibold flex items-center justify-between shadow-sm animate-fadeIn ${
          feedback.type === 'error' ? 'bg-rose-50 text-rose-800 border border-rose-200' : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
        }`}>
          <div className="flex items-center gap-2">
            {feedback.type === 'error' ? <AlertCircle className="w-4 h-4 flex-shrink-0" /> : <CheckCircle2 className="w-4 h-4 flex-shrink-0" />}
            <span>{feedback.text}</span>
          </div>
          <button onClick={() => setFeedback(null)} className="text-gray-400 hover:text-black cursor-pointer">✕</button>
        </div>
      )}

      {/* OVERVIEW VIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6 animate-fadeIn">
          {/* Executive KPI Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div 
              onClick={() => handleNav('customers', 'ALL')}
              className="p-5 rounded-3xl bg-white border border-gray-200/80 shadow-finsera cursor-pointer hover:border-purple-300 transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Registered Buyers</span>
                <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Building className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-black text-gray-900 mt-2 font-mono">{customers.length}</div>
              <div className="text-xs text-purple-700 font-semibold mt-1 flex items-center gap-1">
                <span>{customers.filter(c => (c.status || '').toUpperCase() === 'ACTIVE').length} Active Verified</span>
                <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </div>

            <div 
              onClick={() => handleNav('orders', 'ALL')}
              className="p-5 rounded-3xl bg-white border border-gray-200/80 shadow-finsera cursor-pointer hover:border-purple-300 transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Sales Orders (SO)</span>
                <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <ShoppingCart className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-black text-gray-900 mt-2 font-mono">{salesOrders.length}</div>
              <div className="text-xs text-blue-700 font-semibold mt-1 flex items-center gap-1">
                <span>{salesOrders.filter(o => (o.status || '').toUpperCase() === 'CONFIRMED').length} Confirmed Active</span>
                <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </div>

            <div 
              onClick={() => handleNav('dispatches', 'ALL')}
              className="p-5 rounded-3xl bg-white border border-gray-200/80 shadow-finsera cursor-pointer hover:border-purple-300 transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Customer Dispatches</span>
                <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Truck className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-black text-gray-900 mt-2 font-mono">{salesDispatches.length}</div>
              <div className="text-xs text-emerald-700 font-semibold mt-1 flex items-center gap-1">
                <span>{salesDispatches.filter(d => (d.status || d.delivery_status || '').toUpperCase() === 'DELIVERED').length} Delivered Safe</span>
                <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </div>

            <div 
              onClick={() => handleNav('invoices', 'ALL')}
              className="p-5 rounded-3xl bg-white border border-gray-200/80 shadow-finsera cursor-pointer hover:border-purple-300 transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Tax Invoices</span>
                <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <CreditCard className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-black text-gray-900 mt-2 font-mono">{salesInvoices.length}</div>
              <div className="text-xs text-amber-700 font-semibold mt-1 flex items-center gap-1">
                <span>{salesInvoices.filter(i => (i.payment_status || '').toUpperCase() === 'PAID').length} Settled & Paid</span>
                <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </div>
          </div>

          {/* Quick Action Operations */}
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-4">
            <h3 className="text-base font-bold text-gray-900">Sales & Dispatch Quick Operations</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <button
                type="button"
                onClick={() => {
                  setModalType('customer-form');
                }}
                className="p-4 rounded-2xl bg-purple-50/50 hover:bg-purple-50 border border-purple-200/70 text-left transition-all cursor-pointer group"
              >
                <div className="w-9 h-9 rounded-xl bg-purple-600 text-white flex items-center justify-center shadow-xs mb-3 group-hover:scale-105 transition-transform">
                  <Plus className="w-4 h-4" />
                </div>
                <div className="font-bold text-gray-900 text-sm">Add New Customer</div>
                <p className="text-xs text-gray-500 mt-1">Register buyer KYC & credit terms</p>
              </button>

              <button
                type="button"
                onClick={() => {
                  setModalType('so-form');
                }}
                className="p-4 rounded-2xl bg-blue-50/50 hover:bg-blue-50 border border-blue-200/70 text-left transition-all cursor-pointer group"
              >
                <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs mb-3 group-hover:scale-105 transition-transform">
                  <ShoppingCart className="w-4 h-4" />
                </div>
                <div className="font-bold text-gray-900 text-sm">Book Sales Order</div>
                <p className="text-xs text-gray-500 mt-1">Draft customer order against finished stock</p>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPackError('');
                  setModalType('dispatch-pack');
                }}
                className="p-4 rounded-2xl bg-emerald-50/50 hover:bg-emerald-50 border border-emerald-200/70 text-left transition-all cursor-pointer group"
              >
                <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-xs mb-3 group-hover:scale-105 transition-transform">
                  <Truck className="w-4 h-4" />
                </div>
                <div className="font-bold text-gray-900 text-sm">Scan & Issue Dispatch DC</div>
                <p className="text-xs text-gray-500 mt-1">Pack serialized pumps & generate gate-pass</p>
              </button>

              <button
                type="button"
                onClick={() => {
                  setModalType('invoice-form');
                }}
                className="p-4 rounded-2xl bg-amber-50/50 hover:bg-amber-50 border border-amber-200/70 text-left transition-all cursor-pointer group"
              >
                <div className="w-9 h-9 rounded-xl bg-amber-600 text-white flex items-center justify-center shadow-xs mb-3 group-hover:scale-105 transition-transform">
                  <FileSpreadsheet className="w-4 h-4" />
                </div>
                <div className="font-bold text-gray-900 text-sm">Generate Tax Invoice</div>
                <p className="text-xs text-gray-500 mt-1">GST invoice linked to dispatch DC</p>
              </button>
            </div>
          </div>

          {/* Recent Orders & Dispatches Preview */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-gray-900 flex items-center gap-2 text-sm">
                  <ShoppingCart className="w-4 h-4 text-purple-700" />
                  <span>Recent Sales Orders</span>
                </h4>
                <button
                  type="button"
                  onClick={() => handleNav('orders', 'ALL')}
                  className="text-xs font-bold text-purple-700 hover:text-purple-900 cursor-pointer"
                >
                  View All ({salesOrders.length})
                </button>
              </div>
              <div className="divide-y divide-gray-100">
                {salesOrders.slice(0, 5).map(so => (
                  <div 
                    key={so.so_no || so.soNumber} 
                    onClick={() => { setSelectedRecord({ type: 'so', data: so }); setModalType('detail-view'); }}
                    className="py-3 flex items-center justify-between hover:bg-purple-50/30 px-2 rounded-xl transition-colors cursor-pointer"
                  >
                    <div>
                      <div className="font-mono font-bold text-xs text-gray-900">{so.so_no || so.soNumber}</div>
                      <div className="text-xs text-gray-600">{so.customerName || so.customer_name}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono font-bold text-xs text-gray-900">₹{Number(so.grand_total || so.total_amount || 0).toLocaleString()}</div>
                      <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${getStatusBadge(so.status)}`}>
                        {displayStatus(so.status)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-gray-900 flex items-center gap-2 text-sm">
                  <Truck className="w-4 h-4 text-emerald-700" />
                  <span>Recent Customer Dispatches</span>
                </h4>
                <button
                  type="button"
                  onClick={() => handleNav('dispatches', 'ALL')}
                  className="text-xs font-bold text-purple-700 hover:text-purple-900 cursor-pointer"
                >
                  View All ({salesDispatches.length})
                </button>
              </div>
              <div className="divide-y divide-gray-100">
                {salesDispatches.slice(0, 5).map(d => (
                  <div 
                    key={d.dispatch_no || d.dcNumber} 
                    onClick={() => { setSelectedRecord({ type: 'dispatch', data: d }); setModalType('detail-view'); }}
                    className="py-3 flex items-center justify-between hover:bg-purple-50/30 px-2 rounded-xl transition-colors cursor-pointer"
                  >
                    <div>
                      <div className="font-mono font-bold text-xs text-gray-900">{d.dispatch_no || d.dcNumber}</div>
                      <div className="text-xs text-gray-600">{d.customerName || d.customer_name} • <span className="font-mono font-bold text-blue-700">{d.pump_serial || d.pumpSerialNumber}</span></div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-gray-500 font-mono">{d.dispatch_date || d.dispatchDate}</div>
                      <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${getStatusBadge(d.status || d.delivery_status)}`}>
                        {d.status || d.delivery_status || 'Delivered'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TABLE VIEWS (Customers, Orders, Dispatches, Invoices, Warranty) */}
      {activeTab !== 'overview' && (
        <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-6">
          
          {/* Header Controls: Back Button, Title, Subtitle, Filter Columns, Export, Action Button */}
          <div className="flex flex-col gap-4 pb-4 border-b border-gray-100">
            {/* Top Navigation Row: Back Buttons */}
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => handleNav('overview')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 text-xs font-bold transition-all shadow-2xs active:scale-95 cursor-pointer group"
                title="Back to Overview Dashboard"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-gray-500 group-hover:-translate-x-1 transition-transform group-hover:text-purple-600" />
                <span>Back to Overview</span>
              </button>

              {statusFilter !== 'ALL' && (
                <button
                  type="button"
                  onClick={() => handleNav(activeTab, 'ALL')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-purple-200 bg-purple-50 hover:bg-purple-100 text-purple-900 text-xs font-bold transition-all shadow-2xs active:scale-95 cursor-pointer"
                  title="Show all records"
                >
                  <RotateCw className="w-3.5 h-3.5 text-purple-700" />
                  <span>Showing Filter: {statusFilter} (Click to Reset)</span>
                </button>
              )}
            </div>

            {/* Title & Actions Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h3 className="text-lg font-bold text-[#1F1F1F]">
                    {activeTab === 'customers' && 'Customers & Accounts Directory'}
                    {activeTab === 'orders' && 'Sales Orders (SO) Register'}
                    {activeTab === 'dispatches' && 'Customer Dispatches & Delivery Challans (DC)'}
                    {activeTab === 'invoices' && 'Tax Invoices & Receivables'}
                    {activeTab === 'warranty' && 'Warranty Claims & RMA Register'}
                    {activeTab === 'approvals' && 'Sales Approval & Authorization Queue'}
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 text-xs font-bold border border-purple-200">
                    {activeTab === 'customers' && filteredCustomers.length}
                    {activeTab === 'orders' && filteredSalesOrders.length}
                    {activeTab === 'dispatches' && filteredDispatches.length}
                    {activeTab === 'invoices' && filteredInvoices.length}
                    {activeTab === 'warranty' && filteredClaims.length}
                    {activeTab === 'approvals' && approvalItems.length} records
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-0.5">
                  {activeTab === 'customers' && 'Verified buyer accounts, credit limits, GST numbers and commercial profiles'}
                  {activeTab === 'orders' && 'Booked customer orders, delivery schedules and finished stock reservations'}
                  {activeTab === 'dispatches' && 'Serialized pump gate-passes, transport details and e-way bill records'}
                  {activeTab === 'invoices' && 'GST-compliant tax invoices, payment receivables and ageing tracking'}
                  {activeTab === 'warranty' && 'Post-dispatch field service, test certificates and RMA warranty claims'}
                  {activeTab === 'approvals' && 'Pending buyer accounts, draft sales orders and prepared dispatch challans awaiting sign-off'}
                </p>
              </div>

              {/* Action Controls */}
              <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap sm:flex-nowrap">
                {/* Search Bar */}
                <div className="relative flex-1 sm:w-64">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search records..."
                    className="w-full pl-9 pr-4 py-2 bg-gray-50/80 border border-gray-200 rounded-full text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                  {searchQuery && (
                    <button 
                      onClick={() => setSearchQuery('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-black cursor-pointer text-xs"
                    >
                      ✕
                    </button>
                  )}
                </div>

                {/* Column Visibility Dropdown */}
                {activeTab === 'customers' && (
                  <ColumnVisibilityDropdown
                    columns={CUSTOMER_COLUMNS}
                    visibleKeys={customerVisibleCols}
                    onToggleKey={(k) => setCustomerVisibleCols(prev => prev.includes(k) ? (prev.length > 1 ? prev.filter(x => x !== k) : prev) : [...prev, k])}
                    onShowAll={() => setCustomerVisibleCols(CUSTOMER_COLUMNS.map(c => c.key))}
                    onReset={() => setCustomerVisibleCols(CUSTOMER_COLUMNS.map(c => c.key))}
                  />
                )}
                {activeTab === 'orders' && (
                  <ColumnVisibilityDropdown
                    columns={SO_COLUMNS}
                    visibleKeys={soVisibleCols}
                    onToggleKey={(k) => setSoVisibleCols(prev => prev.includes(k) ? (prev.length > 1 ? prev.filter(x => x !== k) : prev) : [...prev, k])}
                    onShowAll={() => setSoVisibleCols(SO_COLUMNS.map(c => c.key))}
                    onReset={() => setSoVisibleCols(SO_COLUMNS.map(c => c.key))}
                  />
                )}
                {activeTab === 'dispatches' && (
                  <ColumnVisibilityDropdown
                    columns={DISPATCH_COLUMNS}
                    visibleKeys={dispatchVisibleCols}
                    onToggleKey={(k) => setDispatchVisibleCols(prev => prev.includes(k) ? (prev.length > 1 ? prev.filter(x => x !== k) : prev) : [...prev, k])}
                    onShowAll={() => setDispatchVisibleCols(DISPATCH_COLUMNS.map(c => c.key))}
                    onReset={() => setDispatchVisibleCols(DISPATCH_COLUMNS.map(c => c.key))}
                  />
                )}
                {activeTab === 'invoices' && (
                  <ColumnVisibilityDropdown
                    columns={INVOICE_COLUMNS}
                    visibleKeys={invoiceVisibleCols}
                    onToggleKey={(k) => setInvoiceVisibleCols(prev => prev.includes(k) ? (prev.length > 1 ? prev.filter(x => x !== k) : prev) : [...prev, k])}
                    onShowAll={() => setInvoiceVisibleCols(INVOICE_COLUMNS.map(c => c.key))}
                    onReset={() => setInvoiceVisibleCols(INVOICE_COLUMNS.map(c => c.key))}
                  />
                )}
                {activeTab === 'warranty' && (
                  <ColumnVisibilityDropdown
                    columns={WARRANTY_COLUMNS}
                    visibleKeys={warrantyVisibleCols}
                    onToggleKey={(k) => setWarrantyVisibleCols(prev => prev.includes(k) ? (prev.length > 1 ? prev.filter(x => x !== k) : prev) : [...prev, k])}
                    onShowAll={() => setWarrantyVisibleCols(WARRANTY_COLUMNS.map(c => c.key))}
                    onReset={() => setWarrantyVisibleCols(WARRANTY_COLUMNS.map(c => c.key))}
                  />
                )}
                {activeTab === 'approvals' && (
                  <ColumnVisibilityDropdown
                    columns={APPROVAL_COLUMNS}
                    visibleKeys={approvalVisibleCols}
                    onToggleKey={(k) => setApprovalVisibleCols(prev => prev.includes(k) ? (prev.length > 1 ? prev.filter(x => x !== k) : prev) : [...prev, k])}
                    onShowAll={() => setApprovalVisibleCols(APPROVAL_COLUMNS.map(c => c.key))}
                    onReset={() => setApprovalVisibleCols(APPROVAL_COLUMNS.map(c => c.key))}
                  />
                )}

                {/* Export Excel Button */}
                <button
                  type="button"
                  onClick={handleExportExcel}
                  className="px-3 py-1.5 border border-gray-200 rounded-full text-xs font-bold text-gray-700 hover:bg-gray-50 flex items-center gap-1.5 transition-all shadow-2xs active:scale-95 shrink-0 cursor-pointer"
                  title="Export records to Excel"
                >
                  <Download className="w-3.5 h-3.5 text-gray-600" />
                  <span className="hidden sm:inline">Export Excel</span>
                </button>

                {/* Create Record Action Buttons */}
                {activeTab === 'customers' && (
                  <button
                    type="button"
                    onClick={() => setModalType('customer-form')}
                    className="px-4 py-2 bg-gradient-to-r from-[#7C3AED] to-[#9333EA] text-white rounded-full text-xs font-bold hover:opacity-95 transition-all flex items-center gap-1.5 shadow-md active:scale-95 shrink-0 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Customer</span>
                  </button>
                )}

                {activeTab === 'orders' && (
                  <button
                    type="button"
                    onClick={() => setModalType('so-form')}
                    className="px-4 py-2 bg-gradient-to-r from-[#7C3AED] to-[#9333EA] text-white rounded-full text-xs font-bold hover:opacity-95 transition-all flex items-center gap-1.5 shadow-md active:scale-95 shrink-0 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Book Sales Order</span>
                  </button>
                )}

                {activeTab === 'dispatches' && (
                  <button
                    type="button"
                    onClick={() => {
                      setPackError('');
                      setModalType('dispatch-pack');
                    }}
                    className="px-4 py-2 bg-gradient-to-r from-[#7C3AED] to-[#9333EA] text-white rounded-full text-xs font-bold hover:opacity-95 transition-all flex items-center gap-1.5 shadow-md active:scale-95 shrink-0 cursor-pointer"
                  >
                    <Truck className="w-3.5 h-3.5" />
                    <span>New Dispatch DC</span>
                  </button>
                )}

                {activeTab === 'invoices' && (
                  <button
                    type="button"
                    onClick={() => setModalType('invoice-form')}
                    className="px-4 py-2 bg-gradient-to-r from-[#7C3AED] to-[#9333EA] text-white rounded-full text-xs font-bold hover:opacity-95 transition-all flex items-center gap-1.5 shadow-md active:scale-95 shrink-0 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Generate Invoice</span>
                  </button>
                )}

                {activeTab === 'warranty' && (
                  <button
                    type="button"
                    onClick={() => setModalType('claim-form')}
                    className="px-4 py-2 bg-gradient-to-r from-[#7C3AED] to-[#9333EA] text-white rounded-full text-xs font-bold hover:opacity-95 transition-all flex items-center gap-1.5 shadow-md active:scale-95 shrink-0 cursor-pointer"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Log Claim</span>
                  </button>
                )}
                {activeTab === 'approvals' && (
                  <button
                    type="button"
                    onClick={() => {
                      useErpStore.getState().reloadFromStorage?.();
                      setFeedback({ type: 'success', text: 'Approval queue refreshed from live store.' });
                    }}
                    className="flex items-center gap-1.5 px-4 py-2 bg-amber-50 text-amber-800 border border-amber-200 rounded-full text-xs font-bold hover:bg-amber-100 transition-all shadow-2xs active:scale-95 shrink-0 cursor-pointer"
                    title="Refresh Queue"
                  >
                    <RotateCw className="w-3.5 h-3.5 text-amber-700" />
                    <span>Refresh Queue</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          
          {/* Subfilter Tabs for Approvals Queue */}
          {activeTab === 'approvals' && (
            <div className="flex items-center gap-2 flex-wrap pb-2 border-b border-gray-100">
              <button
                type="button"
                onClick={() => { setStatusFilter('all'); setCurrentPage(1); }}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  statusFilter === 'all' || statusFilter === 'ALL'
                    ? 'bg-purple-700 text-white shadow-2xs'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <FileCheck className="w-3.5 h-3.5" />
                <span>All Pending ({pendingCustomers.length + pendingSalesOrders.length + preparedDispatches.length})</span>
              </button>
              <button
                type="button"
                onClick={() => { setStatusFilter('customers'); setCurrentPage(1); }}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  statusFilter === 'customers'
                    ? 'bg-purple-700 text-white shadow-2xs'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <Building className="w-3.5 h-3.5" />
                <span>Pending Customers ({pendingCustomers.length})</span>
              </button>
              <button
                type="button"
                onClick={() => { setStatusFilter('orders'); setCurrentPage(1); }}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  statusFilter === 'orders'
                    ? 'bg-purple-700 text-white shadow-2xs'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <ShoppingCart className="w-3.5 h-3.5" />
                <span>Pending Orders ({pendingSalesOrders.length})</span>
              </button>
              <button
                type="button"
                onClick={() => { setStatusFilter('dispatches'); setCurrentPage(1); }}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  statusFilter === 'dispatches'
                    ? 'bg-purple-700 text-white shadow-2xs'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <Truck className="w-3.5 h-3.5" />
                <span>Prepared DCs ({preparedDispatches.length})</span>
              </button>
            </div>
          )}

          {/* 1. CUSTOMERS TABLE */}
          {activeTab === 'customers' && (
            <div className="space-y-3">
              <div className="overflow-x-auto max-h-[600px] border border-gray-100 rounded-2xl">
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 bg-gray-50/95 backdrop-blur-xs z-10 border-b border-gray-200">
                  <tr className="text-gray-500 uppercase tracking-wider text-[10px]">
                    {customerVisibleCols.includes('customer_code') && <th className="py-3 px-4 font-bold">Code</th>}
                    {customerVisibleCols.includes('name') && <th className="py-3 px-4 font-bold">Organization / Customer</th>}
                    {customerVisibleCols.includes('contact') && <th className="py-3 px-4 font-bold">Contact Person</th>}
                    {customerVisibleCols.includes('gstin') && <th className="py-3 px-4 font-bold">GSTIN / PAN</th>}
                    {customerVisibleCols.includes('location') && <th className="py-3 px-4 font-bold">Location</th>}
                    {customerVisibleCols.includes('credit_limit') && <th className="py-3 px-4 text-right font-bold">Credit Limit</th>}
                    {customerVisibleCols.includes('credit_days') && <th className="py-3 px-4 text-center font-bold">Terms</th>}
                    {customerVisibleCols.includes('status') && <th className="py-3 px-4 font-bold">Status</th>}
                    {customerVisibleCols.includes('actions') && <th className="py-3 px-4 text-right font-bold">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {paginatedCustomers.length === 0 ? (
                    <tr>
                      <td colSpan="9" className="py-12 text-center text-gray-400">
                        No customers found matching search and filter.
                      </td>
                    </tr>
                  ) : (
                    paginatedCustomers.map(c => {
                      const isBlocked = (c.status || '').toUpperCase() === 'BLOCKED';
                      return (
                        <tr 
                          key={c.customer_code} 
                          onClick={() => { setSelectedRecord({ type: 'customer', data: c }); setModalType('detail-view'); }}
                          className={`h-[52px] hover:bg-purple-50/40 transition-colors cursor-pointer ${isBlocked ? 'bg-rose-50/30' : ''}`}
                        >
                          {customerVisibleCols.includes('customer_code') && (
                            <td className="py-3 px-4 font-mono font-bold text-purple-700">{c.customer_code}</td>
                          )}
                          {customerVisibleCols.includes('name') && (
                            <td className="py-3 px-4 font-semibold text-gray-900">{c.name || c.customer_name}</td>
                          )}
                          {customerVisibleCols.includes('contact') && (
                            <td className="py-3 px-4 text-gray-600">
                              <div>{c.contact_person}</div>
                              <div className="text-[10px] text-gray-400">{c.phone || c.email}</div>
                            </td>
                          )}
                          {customerVisibleCols.includes('gstin') && (
                            <td className="py-3 px-4 font-mono text-gray-500">
                              <div>{c.gstin || 'N/A'}</div>
                              {c.pan && <div className="text-[10px] text-gray-400">PAN: {c.pan}</div>}
                            </td>
                          )}
                          {customerVisibleCols.includes('location') && (
                            <td className="py-3 px-4 text-gray-600">{c.city}, {c.state}</td>
                          )}
                          {customerVisibleCols.includes('credit_limit') && (
                            <td className="py-3 px-4 text-right font-mono font-bold text-gray-900">
                              ₹{Number(c.credit_limit || 0).toLocaleString()}
                            </td>
                          )}
                          {customerVisibleCols.includes('credit_days') && (
                            <td className="py-3 px-4 text-center font-bold text-gray-700">
                              {c.payment_terms || `${c.credit_days || 30} Days`}
                            </td>
                          )}
                          {customerVisibleCols.includes('status') && (
                            <td className="py-3 px-4">
                              <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${getStatusBadge(c.status)}`}>
                                {displayStatus(c.status)}
                              </span>
                            </td>
                          )}
                          {customerVisibleCols.includes('actions') && (
                            <td className="py-3 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                              <div className="flex items-center justify-end gap-1.5">
                                {/* Eye Icon */}
                                <button
                                  type="button"
                                  onClick={() => { setSelectedRecord({ type: 'customer', data: c }); setModalType('detail-view'); }}
                                  title="View Specifications & Audit"
                                  className="p-1.5 rounded-lg text-gray-500 hover:text-purple-700 hover:bg-purple-50 transition-colors cursor-pointer"
                                >
                                  <Eye className="w-4 h-4" />
                                </button>

                                {/* Manager Maker-Checker Actions */}
                                {isManager && ((c.status || '').toUpperCase() === 'DRAFT' || (c.status || '').toUpperCase() === 'PENDING_APPROVAL' || (c.status || '').toUpperCase() === 'PENDING APPROVAL') && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      try {
                                        approveCustomer(c.customer_code);
                                        setFeedback({ type: 'success', text: `Customer ${c.customer_code} Approved!` });
                                      } catch (err) {
                                        setFeedback({ type: 'error', text: err.message });
                                      }
                                    }}
                                    className="px-2.5 py-1 bg-emerald-700 text-white rounded-full text-[10px] font-bold hover:bg-emerald-800 transition-all cursor-pointer shadow-2xs"
                                  >
                                    Approve
                                  </button>
                                )}

                                {isManager && (c.status || '').toUpperCase() === 'ACTIVE' && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setBlockModalTarget({
                                        id: c.customer_code,
                                        name: c.name || c.customer_name,
                                        reason: 'Commercial credit hold placed by Sales Manager'
                                      });
                                    }}
                                    className="px-2 py-1 bg-rose-50 text-rose-700 border border-rose-200 rounded-full text-[10px] font-bold hover:bg-rose-100 transition-all cursor-pointer"
                                  >
                                    Block
                                  </button>
                                )}

                                {isManager && (c.status || '').toUpperCase() === 'BLOCKED' && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      try {
                                        unblockCustomer(c.customer_code);
                                        setFeedback({ type: 'success', text: `Customer ${c.customer_code} unblocked & restored to Active.` });
                                      } catch (err) {
                                        setFeedback({ type: 'error', text: err.message });
                                      }
                                    }}
                                    className="px-2 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-[10px] font-bold hover:bg-emerald-100 transition-all cursor-pointer"
                                  >
                                    Unblock
                                  </button>
                                )}

                                {/* Edit Button for Manager */}
                                {isManager && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditFormData(c);
                                      setModalType('edit-customer');
                                    }}
                                    title="Edit Customer"
                                    className="p-1.5 rounded-lg text-gray-500 hover:text-blue-700 hover:bg-blue-50 transition-colors cursor-pointer"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                  </button>
                                )}

                                {/* Delete Button for Manager */}
                                {isManager && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setDeleteTarget({ type: 'customer', id: c.customer_code, title: c.name });
                                      setModalType('delete-confirm');
                                    }}
                                    title="Delete Customer"
                                    className="p-1.5 rounded-lg text-gray-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </td>
                          )}
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
              <PaginationBar 
                currentPage={currentPage} 
                totalItems={filteredCustomers.length} 
                pageSize={pageSize} 
                onPageChange={setCurrentPage} 
              />
            </div>
          )}

          {/* 2. SALES ORDERS TABLE */}
          {activeTab === 'orders' && (
            <div className="space-y-3">
              <div className="overflow-x-auto max-h-[600px] border border-gray-100 rounded-2xl">
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 bg-gray-50/95 backdrop-blur-xs z-10 border-b border-gray-200">
                  <tr className="text-gray-500 uppercase tracking-wider text-[10px]">
                    {soVisibleCols.includes('so_no') && <th className="py-3 px-4 font-bold">SO Number</th>}
                    {soVisibleCols.includes('customer') && <th className="py-3 px-4 font-bold">Customer Name</th>}
                    {soVisibleCols.includes('customer_po') && <th className="py-3 px-4 font-bold">Customer PO</th>}
                    {soVisibleCols.includes('delivery_date') && <th className="py-3 px-4 font-bold">Delivery Date</th>}
                    {soVisibleCols.includes('product') && <th className="py-3 px-4 font-bold">Product / Model</th>}
                    {soVisibleCols.includes('quantity') && <th className="py-3 px-4 text-center font-bold">Qty</th>}
                    {soVisibleCols.includes('amount') && <th className="py-3 px-4 text-right font-bold">Grand Total</th>}
                    {soVisibleCols.includes('credit_check') && <th className="py-3 px-4 text-center font-bold">Credit Check</th>}
                    {soVisibleCols.includes('status') && <th className="py-3 px-4 font-bold">Status</th>}
                    {soVisibleCols.includes('actions') && <th className="py-3 px-4 text-right font-bold">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {paginatedSalesOrders.length === 0 ? (
                    <tr>
                      <td colSpan="10" className="py-12 text-center text-gray-400">
                        No sales orders found matching criteria.
                      </td>
                    </tr>
                  ) : (
                    paginatedSalesOrders.map(so => {
                      const soNo = so.so_no || so.soNumber;
                      const firstItem = so.items?.[0] || {};
                      return (
                        <tr 
                          key={soNo} 
                          onClick={() => { setSelectedRecord({ type: 'so', data: so }); setModalType('detail-view'); }}
                          className="h-[52px] hover:bg-purple-50/40 transition-colors cursor-pointer"
                        >
                          {soVisibleCols.includes('so_no') && (
                            <td className="py-3 px-4 font-mono font-bold text-purple-700">{soNo}</td>
                          )}
                          {soVisibleCols.includes('customer') && (
                            <td className="py-3 px-4 font-semibold text-gray-900">{so.customerName || so.customer_name}</td>
                          )}
                          {soVisibleCols.includes('customer_po') && (
                            <td className="py-3 px-4 font-mono text-gray-600">
                              <div>{so.customer_po_no || 'N/A'}</div>
                              {so.customer_po_date && <div className="text-[10px] text-gray-400">{so.customer_po_date}</div>}
                            </td>
                          )}
                          {soVisibleCols.includes('delivery_date') && (
                            <td className="py-3 px-4 font-mono text-gray-500">{so.delivery_date}</td>
                          )}
                          {soVisibleCols.includes('product') && (
                            <td className="py-3 px-4 text-gray-700 truncate max-w-xs">
                              {so.productModel || firstItem.item_description || firstItem.item_code || 'Industrial Process Pump'}
                            </td>
                          )}
                          {soVisibleCols.includes('quantity') && (
                            <td className="py-3 px-4 text-center font-bold font-mono">
                              {so.orderedQuantity || firstItem.ordered_quantity || 1}
                            </td>
                          )}
                          {soVisibleCols.includes('amount') && (
                            <td className="py-3 px-4 text-right font-mono font-bold text-gray-900">
                              ₹{Number(so.grand_total || so.total_amount || 0).toLocaleString()}
                            </td>
                          )}
                          {soVisibleCols.includes('credit_check') && (
                            <td className="py-3 px-4 text-center">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                (so.credit_check || 'OK') === 'OK' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'
                              }`}>
                                {so.credit_check || 'OK'}
                              </span>
                            </td>
                          )}
                          {soVisibleCols.includes('status') && (
                            <td className="py-3 px-4">
                              <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${getStatusBadge(so.status)}`}>
                                {displayStatus(so.status)}
                              </span>
                            </td>
                          )}
                          {soVisibleCols.includes('actions') && (
                            <td className="py-3 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                              <div className="flex items-center justify-end gap-1.5">
                                {/* Eye Icon */}
                                <button
                                  type="button"
                                  onClick={() => { setSelectedRecord({ type: 'so', data: so }); setModalType('detail-view'); }}
                                  title="View Specifications & Audit"
                                  className="p-1.5 rounded-lg text-gray-500 hover:text-purple-700 hover:bg-purple-50 transition-colors cursor-pointer"
                                >
                                  <Eye className="w-4 h-4" />
                                </button>

                                {/* Manager Approve */}
                                {isManager && ((so.status || '').toUpperCase() === 'DRAFT' || (so.status || '').toUpperCase() === 'PENDING_APPROVAL' || (so.status || '').toUpperCase() === 'PENDING APPROVAL') && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      try {
                                        approveSalesOrder(soNo);
                                        setFeedback({ type: 'success', text: `Sales Order ${soNo} Confirmed & Released!` });
                                      } catch (err) {
                                        setFeedback({ type: 'error', text: err.message });
                                      }
                                    }}
                                    className="px-2.5 py-1 bg-emerald-700 text-white rounded-full text-[10px] font-bold hover:bg-emerald-800 transition-all cursor-pointer shadow-2xs"
                                  >
                                    Approve
                                  </button>
                                )}

                                {/* Edit Button for Manager */}
                                {isManager && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditFormData(so);
                                      setModalType('edit-so');
                                    }}
                                    title="Edit Sales Order"
                                    className="p-1.5 rounded-lg text-gray-500 hover:text-blue-700 hover:bg-blue-50 transition-colors cursor-pointer"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                  </button>
                                )}

                                {/* Delete Button for Manager */}
                                {isManager && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setDeleteTarget({ type: 'so', id: soNo, title: `SO ${soNo} (${so.customerName || so.customer_name})` });
                                      setModalType('delete-confirm');
                                    }}
                                    title="Delete Sales Order"
                                    className="p-1.5 rounded-lg text-gray-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </td>
                          )}
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
              <PaginationBar 
                currentPage={currentPage} 
                totalItems={filteredSalesOrders.length} 
                pageSize={pageSize} 
                onPageChange={setCurrentPage} 
              />
            </div>
          )}

          {/* 3. DISPATCHES TABLE */}
          {activeTab === 'dispatches' && (
            <div className="space-y-3">
              <div className="overflow-x-auto max-h-[600px] border border-gray-100 rounded-2xl">
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 bg-gray-50/95 backdrop-blur-xs z-10 border-b border-gray-200">
                  <tr className="text-gray-500 uppercase tracking-wider text-[10px]">
                    {dispatchVisibleCols.includes('dispatch_no') && <th className="py-3 px-4 font-bold">DC Number</th>}
                    {dispatchVisibleCols.includes('so_no') && <th className="py-3 px-4 font-bold">SO Reference</th>}
                    {dispatchVisibleCols.includes('customer') && <th className="py-3 px-4 font-bold">Customer Name</th>}
                    {dispatchVisibleCols.includes('pump_serial') && <th className="py-3 px-4 font-bold">Pump Serial Number</th>}
                    {dispatchVisibleCols.includes('transporter') && <th className="py-3 px-4 font-bold">Transporter & Vehicle</th>}
                    {dispatchVisibleCols.includes('dispatch_date') && <th className="py-3 px-4 font-bold">Dispatch Date</th>}
                    {dispatchVisibleCols.includes('status') && <th className="py-3 px-4 font-bold">Delivery Status</th>}
                    {dispatchVisibleCols.includes('actions') && <th className="py-3 px-4 text-right font-bold">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {paginatedDispatches.length === 0 ? (
                    <tr>
                      <td colSpan="8" className="py-12 text-center text-gray-400">
                        No dispatches found matching criteria.
                      </td>
                    </tr>
                  ) : (
                    paginatedDispatches.map(d => {
                      const dcNo = d.dispatch_no || d.dcNumber;
                      return (
                        <tr 
                          key={dcNo}
                          onClick={() => { setSelectedRecord({ type: 'dispatch', data: d }); setModalType('detail-view'); }}
                          className="h-[52px] hover:bg-purple-50/40 transition-colors cursor-pointer"
                        >
                          {dispatchVisibleCols.includes('dispatch_no') && (
                            <td className="py-3 px-4 font-mono font-bold text-purple-700">{dcNo}</td>
                          )}
                          {dispatchVisibleCols.includes('so_no') && (
                            <td className="py-3 px-4 font-mono text-gray-600">{d.so_no || d.soNumber}</td>
                          )}
                          {dispatchVisibleCols.includes('customer') && (
                            <td className="py-3 px-4 font-semibold text-gray-900">{d.customerName || d.customer_name}</td>
                          )}
                          {dispatchVisibleCols.includes('pump_serial') && (
                            <td className="py-3 px-4 font-mono font-bold text-blue-700">{d.pump_serial || d.pumpSerialNumber}</td>
                          )}
                          {dispatchVisibleCols.includes('transporter') && (
                            <td className="py-3 px-4 text-gray-600">
                              <div>{d.transporter || d.courierOrDriver || 'Dedicated Carrier'}</div>
                              <div className="font-mono text-[10px] text-gray-400">{d.vehicle_no || d.vehicleNumber || 'KA-05-AB-1234'}</div>
                            </td>
                          )}
                          {dispatchVisibleCols.includes('dispatch_date') && (
                            <td className="py-3 px-4 font-mono text-gray-500">{d.dispatch_date || d.dispatchDate}</td>
                          )}
                          {dispatchVisibleCols.includes('status') && (
                            <td className="py-3 px-4">
                              <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${getStatusBadge(d.status || d.delivery_status)}`}>
                                {d.status || d.delivery_status || 'Delivered'}
                              </span>
                            </td>
                          )}
                          {dispatchVisibleCols.includes('actions') && (
                            <td className="py-3 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                              <div className="flex items-center justify-end gap-1.5">
                                {/* Eye Icon */}
                                <button
                                  type="button"
                                  onClick={() => { setSelectedRecord({ type: 'dispatch', data: d }); setModalType('detail-view'); }}
                                  title="View Specifications & Audit"
                                  className="p-1.5 rounded-lg text-gray-500 hover:text-purple-700 hover:bg-purple-50 transition-colors cursor-pointer"
                                >
                                  <Eye className="w-4 h-4" />
                                </button>

                                {/* Manager Approve / Dispatched */}
                                {isManager && ((d.status || d.delivery_status || '').toUpperCase() === 'PREPARED') && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      try {
                                        approveDispatch(dcNo);
                                        setFeedback({ type: 'success', text: `Dispatch ${dcNo} signed off & shipped!` });
                                      } catch (err) {
                                        setFeedback({ type: 'error', text: err.message });
                                      }
                                    }}
                                    className="px-2.5 py-1 bg-emerald-700 text-white rounded-full text-[10px] font-bold hover:bg-emerald-800 transition-all cursor-pointer shadow-2xs"
                                  >
                                    Ship DC
                                  </button>
                                )}

                                {/* Update Status / Edit Button */}
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditFormData({ ...d });
                                    setModalType('edit-dispatch');
                                  }}
                                  title="Update Transit / Delivery Status"
                                  className="flex items-center gap-1 px-2.5 py-1 bg-purple-50 text-purple-700 border border-purple-200 rounded-full text-[10px] font-bold hover:bg-purple-100 transition-all cursor-pointer shadow-2xs"
                                >
                                  <Truck className="w-3 h-3" />
                                  <span>Update Status</span>
                                </button>

                                {/* Delete Button for Manager */}
                                {isManager && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setDeleteTarget({ type: 'dispatch', id: dcNo, title: `DC ${dcNo}` });
                                      setModalType('delete-confirm');
                                    }}
                                    title="Delete Dispatch"
                                    className="p-1.5 rounded-lg text-gray-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </td>
                          )}
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
              <PaginationBar 
                currentPage={currentPage} 
                totalItems={filteredDispatches.length} 
                pageSize={pageSize} 
                onPageChange={setCurrentPage} 
              />
            </div>
          )}

          {/* 4. INVOICES TABLE */}
          {activeTab === 'invoices' && (
            <div className="space-y-3">
              <div className="overflow-x-auto max-h-[600px] border border-gray-100 rounded-2xl">
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 bg-gray-50/95 backdrop-blur-xs z-10 border-b border-gray-200">
                  <tr className="text-gray-500 uppercase tracking-wider text-[10px]">
                    {invoiceVisibleCols.includes('invoice_no') && <th className="py-3 px-4 font-bold">Invoice #</th>}
                    {invoiceVisibleCols.includes('invoice_date') && <th className="py-3 px-4 font-bold">Invoice Date</th>}
                    {invoiceVisibleCols.includes('dispatch_no') && <th className="py-3 px-4 font-bold">DC Number</th>}
                    {invoiceVisibleCols.includes('so_no') && <th className="py-3 px-4 font-bold">SO Number</th>}
                    {invoiceVisibleCols.includes('customer') && <th className="py-3 px-4 font-bold">Customer Name</th>}
                    {invoiceVisibleCols.includes('taxable') && <th className="py-3 px-4 text-right font-bold">Taxable Value</th>}
                    {invoiceVisibleCols.includes('tax') && <th className="py-3 px-4 text-right font-bold">GST Tax</th>}
                    {invoiceVisibleCols.includes('total') && <th className="py-3 px-4 text-right font-bold">Total Amount</th>}
                    {invoiceVisibleCols.includes('due_date') && <th className="py-3 px-4 text-center font-bold">Due Date</th>}
                    {invoiceVisibleCols.includes('status') && <th className="py-3 px-4 font-bold">Payment Status</th>}
                    {invoiceVisibleCols.includes('actions') && <th className="py-3 px-4 text-right font-bold">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {paginatedInvoices.length === 0 ? (
                    <tr>
                      <td colSpan="11" className="py-12 text-center text-gray-400">
                        No invoices recorded.
                      </td>
                    </tr>
                  ) : (
                    paginatedInvoices.map(inv => (
                      <tr 
                        key={inv.invoice_no}
                        onClick={() => { setSelectedRecord({ type: 'invoice', data: inv }); setModalType('detail-view'); }}
                        className="h-[52px] hover:bg-purple-50/40 transition-colors cursor-pointer"
                      >
                        {invoiceVisibleCols.includes('invoice_no') && (
                          <td className="py-3 px-4 font-mono font-bold text-purple-700">{inv.invoice_no}</td>
                        )}
                        {invoiceVisibleCols.includes('invoice_date') && (
                          <td className="py-3 px-4 font-mono text-gray-500">{inv.invoice_date}</td>
                        )}
                        {invoiceVisibleCols.includes('dispatch_no') && (
                          <td className="py-3 px-4 font-mono text-blue-700">{inv.dispatch_no}</td>
                        )}
                        {invoiceVisibleCols.includes('so_no') && (
                          <td className="py-3 px-4 font-mono text-gray-600">{inv.so_no}</td>
                        )}
                        {invoiceVisibleCols.includes('customer') && (
                          <td className="py-3 px-4 font-semibold text-gray-900">{inv.customer_name}</td>
                        )}
                        {invoiceVisibleCols.includes('taxable') && (
                          <td className="py-3 px-4 text-right font-mono text-gray-700">₹{Number(inv.taxable_value || 0).toLocaleString()}</td>
                        )}
                        {invoiceVisibleCols.includes('tax') && (
                          <td className="py-3 px-4 text-right font-mono text-gray-500">₹{Number(inv.tax || 0).toLocaleString()}</td>
                        )}
                        {invoiceVisibleCols.includes('total') && (
                          <td className="py-3 px-4 text-right font-mono font-bold text-gray-900">₹{Number(inv.total_amount || 0).toLocaleString()}</td>
                        )}
                        {invoiceVisibleCols.includes('due_date') && (
                          <td className="py-3 px-4 text-center font-mono text-gray-500">{inv.due_date}</td>
                        )}
                        {invoiceVisibleCols.includes('status') && (
                          <td className="py-3 px-4">
                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${getStatusBadge(inv.payment_status)}`}>
                              {inv.payment_status || 'Open'}
                            </span>
                          </td>
                        )}
                        {invoiceVisibleCols.includes('actions') && (
                          <td className="py-3 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-end gap-1.5">
                              {/* Eye Icon */}
                              <button
                                type="button"
                                onClick={() => { setSelectedRecord({ type: 'invoice', data: inv }); setModalType('detail-view'); }}
                                title="View Specifications & Audit"
                                className="p-1.5 rounded-lg text-gray-500 hover:text-purple-700 hover:bg-purple-50 transition-colors cursor-pointer"
                              >
                                <Eye className="w-4 h-4" />
                              </button>

                              {/* Manager Settle Payment */}
                              {isManager && (inv.payment_status || '').toUpperCase() === 'OPEN' && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    try {
                                      approveSalesInvoice(inv.invoice_no);
                                      setFeedback({ type: 'success', text: `Invoice ${inv.invoice_no} marked as Paid!` });
                                    } catch (err) {
                                      setFeedback({ type: 'error', text: err.message });
                                    }
                                  }}
                                  className="px-2.5 py-1 bg-emerald-700 text-white rounded-full text-[10px] font-bold hover:bg-emerald-800 transition-all cursor-pointer shadow-2xs"
                                >
                                  Mark Paid
                                </button>
                              )}

                              {/* Delete for Manager */}
                              {isManager && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setDeleteTarget({ type: 'invoice', id: inv.invoice_no, title: `Invoice ${inv.invoice_no}` });
                                    setModalType('delete-confirm');
                                  }}
                                  title="Delete Invoice"
                                  className="p-1.5 rounded-lg text-gray-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </td>
                        )}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <PaginationBar 
              currentPage={currentPage} 
              totalItems={filteredInvoices.length} 
              pageSize={pageSize} 
              onPageChange={setCurrentPage} 
            />
          </div>
        )}

        {/* 5. WARRANTY TABLE */}
        {activeTab === 'warranty' && (
          <div className="space-y-3">
            <div className="overflow-x-auto max-h-[600px] border border-gray-100 rounded-2xl">
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 bg-gray-50/95 backdrop-blur-xs z-10 border-b border-gray-200">
                  <tr className="text-gray-500 uppercase tracking-wider text-[10px]">
                    {warrantyVisibleCols.includes('claim_no') && <th className="py-3 px-4 font-bold">Claim #</th>}
                    {warrantyVisibleCols.includes('pump_serial') && <th className="py-3 px-4 font-bold">Pump Serial</th>}
                    {warrantyVisibleCols.includes('customer') && <th className="py-3 px-4 font-bold">Customer Name</th>}
                    {warrantyVisibleCols.includes('issue') && <th className="py-3 px-4 font-bold">Reported Field Issue</th>}
                    {warrantyVisibleCols.includes('date') && <th className="py-3 px-4 font-bold">Registered Date</th>}
                    {warrantyVisibleCols.includes('status') && <th className="py-3 px-4 font-bold">Status</th>}
                    {warrantyVisibleCols.includes('actions') && <th className="py-3 px-4 text-right font-bold">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {paginatedClaims.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="py-12 text-center text-gray-400">
                        No warranty claims registered.
                      </td>
                    </tr>
                  ) : (
                    paginatedClaims.map(cl => (
                      <tr 
                        key={cl.claim_no}
                        onClick={() => { setSelectedRecord({ type: 'claim', data: cl }); setModalType('detail-view'); }}
                        className="h-[52px] hover:bg-purple-50/40 transition-colors cursor-pointer"
                      >
                        {warrantyVisibleCols.includes('claim_no') && (
                          <td className="py-3 px-4 font-mono font-bold text-purple-700">{cl.claim_no}</td>
                        )}
                        {warrantyVisibleCols.includes('pump_serial') && (
                          <td className="py-3 px-4 font-mono font-bold text-blue-700">{cl.pump_serial}</td>
                        )}
                        {warrantyVisibleCols.includes('customer') && (
                          <td className="py-3 px-4 font-semibold text-gray-900">{cl.customer_name}</td>
                        )}
                        {warrantyVisibleCols.includes('issue') && (
                          <td className="py-3 px-4 text-gray-700 max-w-sm truncate">{cl.issue}</td>
                        )}
                        {warrantyVisibleCols.includes('date') && (
                          <td className="py-3 px-4 font-mono text-gray-500">{cl.created_date || cl.warranty_start}</td>
                        )}
                        {warrantyVisibleCols.includes('status') && (
                          <td className="py-3 px-4">
                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${getStatusBadge(cl.status)}`}>
                              {cl.status || 'Open'}
                            </span>
                          </td>
                        )}
                        {warrantyVisibleCols.includes('actions') && (
                          <td className="py-3 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-end gap-1.5">
                              {/* Eye Icon */}
                              <button
                                type="button"
                                onClick={() => { setSelectedRecord({ type: 'claim', data: cl }); setModalType('detail-view'); }}
                                title="View Specifications & Audit"
                                className="p-1.5 rounded-lg text-gray-500 hover:text-purple-700 hover:bg-purple-50 transition-colors cursor-pointer"
                              >
                                <Eye className="w-4 h-4" />
                              </button>

                              {/* Manager Resolve */}
                              {isManager && (cl.status || '').toUpperCase() === 'OPEN' && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    const notes = window.prompt('Enter resolution notes:');
                                    if (notes) {
                                      resolveWarrantyClaim(cl.claim_no, notes);
                                      setFeedback({ type: 'success', text: `Claim ${cl.claim_no} resolved!` });
                                    }
                                  }}
                                  className="px-2.5 py-1 bg-emerald-700 text-white rounded-full text-[10px] font-bold hover:bg-emerald-800 transition-all cursor-pointer shadow-2xs"
                                >
                                  Resolve
                                </button>
                              )}
                            </div>
                          </td>
                        )}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <PaginationBar 
              currentPage={currentPage} 
              totalItems={filteredClaims.length} 
              pageSize={pageSize} 
              onPageChange={setCurrentPage} 
            />
          </div>
        )}

        {/* 7. DELETED RECORDS AUDIT ARCHIVE */}
        {activeTab === 'deleted' && (
          <div className="space-y-3 animate-fadeIn">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-gray-800">Deleted Sales &amp; Dispatch Archive</h4>
              <span className="text-xs text-gray-500">Audit-logged deletions across Customers, Orders, Dispatches &amp; Invoices</span>
            </div>
            <div className="overflow-x-auto max-h-[600px] border border-gray-100 rounded-2xl">
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 bg-gray-50/95 backdrop-blur-xs z-10 border-b border-gray-200 text-gray-500 uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="py-3 px-4 font-bold">Timestamp</th>
                    <th className="py-3 px-4 font-bold">Action</th>
                    <th className="py-3 px-4 font-bold">Target / Details</th>
                    <th className="py-3 px-4 font-bold">Deleted By</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {(() => {
                    const deletedLogs = auditLogs.filter(l =>
                      String(l.action || '').toUpperCase().includes('DELETE') &&
                      (String(l.module || '').toUpperCase().includes('SALES') ||
                       String(l.action || '').toUpperCase().includes('CUSTOMER') ||
                       String(l.action || '').toUpperCase().includes('DISPATCH') ||
                       String(l.action || '').toUpperCase().includes('INVOICE'))
                    );
                    if (deletedLogs.length === 0) {
                      return (
                        <tr>
                          <td colSpan="4" className="py-12 text-center text-gray-400">
                            No deleted sales records logged.
                          </td>
                        </tr>
                      );
                    }
                    return deletedLogs.slice(0, 50).map((log, i) => (
                      <tr key={log.id || i} className="hover:bg-rose-50/30">
                        <td className="py-3 px-4 font-mono text-gray-500 whitespace-nowrap">{log.timestamp || '—'}</td>
                        <td className="py-3 px-4 font-mono font-bold text-rose-700 whitespace-nowrap">{log.action}</td>
                        <td className="py-3 px-4 text-gray-800">{log.details || log.entityId || '—'}</td>
                        <td className="py-3 px-4 text-gray-600 whitespace-nowrap">{log.performedBy || 'System'}</td>
                      </tr>
                    ));
                  })()}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 6. APPROVALS QUEUE TABLE */}
        {activeTab === 'approvals' && (
          <div className="space-y-3 animate-fadeIn">
            <div className="overflow-x-auto max-h-[600px] border border-gray-100 rounded-2xl">
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 bg-gray-50/95 backdrop-blur-xs z-10 border-b border-gray-200">
                  <tr className="text-gray-500 uppercase tracking-wider text-[10px]">
                    {approvalVisibleCols.includes('type') && <th className="py-3 px-4 font-bold">Record Type</th>}
                    {approvalVisibleCols.includes('refNo') && <th className="py-3 px-4 font-bold">Reference #</th>}
                    {approvalVisibleCols.includes('client') && <th className="py-3 px-4 font-bold">Customer / Buyer</th>}
                    {approvalVisibleCols.includes('details') && <th className="py-3 px-4 font-bold">Commercial Details</th>}
                    {approvalVisibleCols.includes('date') && <th className="py-3 px-4 font-bold">Date</th>}
                    {approvalVisibleCols.includes('status') && <th className="py-3 px-4 font-bold">Status</th>}
                    {approvalVisibleCols.includes('actions') && <th className="py-3 px-4 text-right font-bold">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {paginatedApprovals.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="py-12 text-center text-gray-400">
                        <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2 opacity-60" />
                        <p className="font-bold text-gray-700">No records pending authorization</p>
                        <p className="text-xs text-gray-400 mt-0.5">All customer registrations, sales orders, and dispatches are approved.</p>
                      </td>
                    </tr>
                  ) : (
                    paginatedApprovals.map(item => (
                      <tr 
                        key={`${item.queueType}-${item.id}`}
                        onClick={() => { setSelectedRecord({ type: item.queueType, data: item.rawRecord }); setModalType('detail-view'); }}
                        className="h-[52px] hover:bg-purple-50/40 transition-colors cursor-pointer"
                      >
                        {approvalVisibleCols.includes('type') && (
                          <td className="py-3 px-4">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                              item.queueType === 'customer'
                                ? 'bg-blue-50 text-blue-800 border-blue-200'
                                : item.queueType === 'so'
                                ? 'bg-purple-50 text-purple-800 border-purple-200'
                                : 'bg-amber-50 text-amber-800 border-amber-200'
                            }`}>
                              {item.queueType === 'customer' && <Building className="w-3 h-3" />}
                              {item.queueType === 'so' && <ShoppingCart className="w-3 h-3" />}
                              {item.queueType === 'dispatch' && <Truck className="w-3 h-3" />}
                              <span>{item.typeLabel}</span>
                            </span>
                          </td>
                        )}
                        {approvalVisibleCols.includes('refNo') && (
                          <td className="py-3 px-4 font-mono font-bold text-purple-900">{item.refNo}</td>
                        )}
                        {approvalVisibleCols.includes('client') && (
                          <td className="py-3 px-4 font-semibold text-gray-900">{item.client}</td>
                        )}
                        {approvalVisibleCols.includes('details') && (
                          <td className="py-3 px-4 text-gray-600 max-w-xs truncate">{item.details}</td>
                        )}
                        {approvalVisibleCols.includes('date') && (
                          <td className="py-3 px-4 font-mono text-gray-500">{item.date}</td>
                        )}
                        {approvalVisibleCols.includes('status') && (
                          <td className="py-3 px-4">
                            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                              {item.status}
                            </span>
                          </td>
                        )}
                        {approvalVisibleCols.includes('actions') && (
                          <td className="py-3 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => { setSelectedRecord({ type: item.queueType, data: item.rawRecord }); setModalType('detail-view'); }}
                                title="View Specifications & Audit"
                                className="p-1.5 rounded-lg text-gray-500 hover:text-purple-700 hover:bg-purple-50 transition-colors cursor-pointer"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              {isManager && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    try {
                                      if (item.queueType === 'customer') {
                                        approveCustomer(item.refNo);
                                        setFeedback({ type: 'success', text: `Customer ${item.refNo} Approved!` });
                                      } else if (item.queueType === 'so') {
                                        approveSalesOrder(item.refNo);
                                        setFeedback({ type: 'success', text: `Sales Order ${item.refNo} Confirmed & Released!` });
                                      } else if (item.queueType === 'dispatch') {
                                        approveDispatch(item.refNo);
                                        setFeedback({ type: 'success', text: `DC ${item.refNo} Signed Off & Shipped!` });
                                      }
                                    } catch (err) {
                                      setFeedback({ type: 'error', text: err.message });
                                    }
                                  }}
                                  className="px-2.5 py-1 bg-emerald-700 text-white rounded-full text-[10px] font-bold hover:bg-emerald-800 transition-all cursor-pointer shadow-2xs flex items-center gap-1"
                                >
                                  <Check className="w-3 h-3" />
                                  <span>Approve</span>
                                </button>
                              )}
                              {isManager && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    try {
                                      if (item.queueType === 'customer') {
                                        rejectCustomer(item.refNo, 'Account KYC returned by Sales Manager');
                                        setFeedback({ type: 'success', text: `Customer ${item.refNo} returned for review.` });
                                      } else if (item.queueType === 'so') {
                                        rejectSalesOrder(item.refNo, 'SO returned by Manager for price/credit revision');
                                        setFeedback({ type: 'success', text: `Sales Order ${item.refNo} returned for revision.` });
                                      } else if (item.queueType === 'dispatch') {
                                        updateDispatch(item.refNo, { status: 'On Hold', delivery_status: 'On Hold' });
                                        setFeedback({ type: 'success', text: `DC ${item.refNo} placed On Hold.` });
                                      }
                                    } catch (err) {
                                      setFeedback({ type: 'error', text: err.message });
                                    }
                                  }}
                                  className="px-2 py-1 bg-rose-50 text-rose-700 border border-rose-200 rounded-full text-[10px] font-bold hover:bg-rose-100 transition-all cursor-pointer"
                                >
                                  Reject
                                </button>
                              )}
                            </div>
                          </td>
                        )}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <PaginationBar 
              currentPage={currentPage} 
              totalItems={approvalItems.length} 
              pageSize={pageSize} 
              onPageChange={setCurrentPage} 
            />
          </div>
        )}

      </div>
    )}

      {/* =========================================================================
          MODALS SECTION (Create, Edit, Delete, and Formatted Detail Drawer)
      ========================================================================= */}

      {/* MODAL 1: ADD CUSTOMER */}
      {modalType === 'customer-form' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4" onClick={() => { setModalType(null); setBlockModalTarget(null); setDeleteTarget(null); }}>
          <div className="bg-white rounded-3xl p-6 sm:p-7 max-w-xl w-full shadow-2xl border border-gray-100 animate-scaleIn max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-4">
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <Building className="w-5 h-5 text-purple-700" />
                <span>Register New Corporate Customer</span>
              </h3>
              <button onClick={() => setModalType(null)} className="text-gray-400 hover:text-black cursor-pointer">✕</button>
            </div>

            <form onSubmit={handleSaveCustomer} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-gray-700 mb-1">Company / Organization Name *</label>
                  <input
                    type="text"
                    required
                    value={customerForm.name}
                    onChange={(e) => setCustomerForm({ ...customerForm, name: e.target.value })}
                    placeholder="e.g. Southern Grid Utilities"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Contact Person *</label>
                  <input
                    type="text"
                    required
                    value={customerForm.contact_person}
                    onChange={(e) => setCustomerForm({ ...customerForm, contact_person: e.target.value })}
                    placeholder="e.g. S. Gowda"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Phone *</label>
                  <input
                    type="text"
                    required
                    value={customerForm.phone}
                    onChange={(e) => setCustomerForm({ ...customerForm, phone: e.target.value })}
                    placeholder="+91 98450 10001"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Email *</label>
                  <input
                    type="email"
                    required
                    value={customerForm.email}
                    onChange={(e) => setCustomerForm({ ...customerForm, email: e.target.value })}
                    placeholder="procurement@example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">GSTIN</label>
                  <input
                    type="text"
                    value={customerForm.gstin}
                    onChange={(e) => setCustomerForm({ ...customerForm, gstin: e.target.value.toUpperCase() })}
                    placeholder="29SAMP00001X1Z2"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-mono uppercase"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">PAN</label>
                  <input
                    type="text"
                    value={customerForm.pan}
                    onChange={(e) => setCustomerForm({ ...customerForm, pan: e.target.value.toUpperCase() })}
                    placeholder="SAMPX0001A"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-mono uppercase"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">City *</label>
                  <input
                    type="text"
                    required
                    value={customerForm.city}
                    onChange={(e) => setCustomerForm({ ...customerForm, city: e.target.value })}
                    placeholder="Chennai"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">State *</label>
                  <input
                    type="text"
                    required
                    value={customerForm.state}
                    onChange={(e) => setCustomerForm({ ...customerForm, state: e.target.value })}
                    placeholder="Tamil Nadu"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Credit Limit (₹) *</label>
                  <input
                    type="number"
                    required
                    value={customerForm.credit_limit}
                    onChange={(e) => setCustomerForm({ ...customerForm, credit_limit: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Payment Terms</label>
                  <select
                    value={customerForm.payment_terms}
                    onChange={(e) => setCustomerForm({ ...customerForm, payment_terms: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-medium"
                  >
                    <option value="Net 15">Net 15 Days</option>
                    <option value="Net 30">Net 30 Days</option>
                    <option value="Net 45">Net 45 Days</option>
                    <option value="Net 60">Net 60 Days</option>
                    <option value="Immediate">Immediate / Advance</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-gray-700 mb-1">Billing Address</label>
                  <textarea
                    rows="2"
                    value={customerForm.billing_address}
                    onChange={(e) => setCustomerForm({ ...customerForm, billing_address: e.target.value })}
                    placeholder="Plot 42, Industrial Corridor..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setModalType(null)}
                  className="px-4 py-2 rounded-full text-xs font-bold text-gray-600 hover:bg-gray-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-full text-xs font-bold bg-[#7C3AED] text-white hover:bg-[#6D28D9] transition-all shadow-md active:scale-95 cursor-pointer"
                >
                  Submit Customer for Approval
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 1B: EDIT CUSTOMER (MANAGER ONLY) */}
      {modalType === 'edit-customer' && editFormData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4" onClick={() => { setModalType(null); setBlockModalTarget(null); setDeleteTarget(null); }}>
          <div className="bg-white rounded-3xl p-6 sm:p-7 max-w-xl w-full shadow-2xl border border-gray-100 animate-scaleIn max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-4">
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-purple-700" />
                <span>Edit Customer: {editFormData.customer_code}</span>
              </h3>
              <button onClick={() => setModalType(null)} className="text-gray-400 hover:text-black cursor-pointer">✕</button>
            </div>

            <form onSubmit={handleUpdateCustomer} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-gray-700 mb-1">Company / Organization Name *</label>
                  <input
                    type="text"
                    required
                    value={editFormData.name || editFormData.customer_name || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value, customer_name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Contact Person</label>
                  <input
                    type="text"
                    value={editFormData.contact_person || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, contact_person: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Phone</label>
                  <input
                    type="text"
                    value={editFormData.phone || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">City</label>
                  <input
                    type="text"
                    value={editFormData.city || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, city: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">State</label>
                  <input
                    type="text"
                    value={editFormData.state || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, state: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Credit Limit (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={editFormData.credit_limit || 0}
                    onChange={(e) => setEditFormData({ ...editFormData, credit_limit: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Payment Terms</label>
                  <input
                    type="text"
                    value={editFormData.payment_terms || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, payment_terms: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Account Status</label>
                  <select
                    value={editFormData.status || 'Active'}
                    onChange={(e) => setEditFormData({ ...editFormData, status: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-semibold"
                  >
                    <option value="Active">Active (Approved for Sales)</option>
                    <option value="Blocked">Blocked (Hold on Orders)</option>
                    <option value="Pending Approval">Pending Approval (Maker-Checker)</option>
                    <option value="On hold">On hold</option>
                  </select>
                </div>

                {editFormData.status === 'Blocked' && (
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-rose-700 mb-1">Reason for Blocking *</label>
                    <input
                      type="text"
                      required
                      value={editFormData.blocked_reason || ''}
                      onChange={(e) => setEditFormData({ ...editFormData, blocked_reason: e.target.value })}
                      placeholder="Enter commercial hold / overdue payment reason"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-rose-200 bg-rose-50/50 text-xs font-medium text-rose-900"
                    />
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setModalType(null)}
                  className="px-4 py-2 rounded-full text-xs font-bold text-gray-600 hover:bg-gray-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-full text-xs font-bold bg-[#7C3AED] text-white hover:bg-[#6D28D9] transition-all shadow-md active:scale-95 cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: BOOK SALES ORDER */}
      {modalType === 'so-form' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4" onClick={() => { setModalType(null); setBlockModalTarget(null); setDeleteTarget(null); }}>
          <div className="bg-white rounded-3xl p-6 sm:p-7 max-w-xl w-full shadow-2xl border border-gray-100 animate-scaleIn max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-4">
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-purple-700" />
                <span>Book Customer Sales Order (SO)</span>
              </h3>
              <button onClick={() => setModalType(null)} className="text-gray-400 hover:text-black cursor-pointer">✕</button>
            </div>

            <form onSubmit={handleSaveSO} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Select Customer Account *</label>
                <select
                  required
                  value={soForm.customer_code}
                  onChange={(e) => setSoForm({ ...soForm, customer_code: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  {customers.map(c => (
                    <option key={c.customer_code} value={c.customer_code}>
                      {c.customer_code} — {c.name || c.customer_name} ({c.status})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Customer PO Number *</label>
                  <input
                    type="text"
                    required
                    value={soForm.customer_po_no}
                    onChange={(e) => setSoForm({ ...soForm, customer_po_no: e.target.value })}
                    placeholder="PO/2026/01"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Customer PO Date</label>
                  <input
                    type="date"
                    value={soForm.customer_po_date}
                    onChange={(e) => setSoForm({ ...soForm, customer_po_date: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Committed Delivery Date *</label>
                  <input
                    type="date"
                    required
                    value={soForm.delivery_date}
                    onChange={(e) => setSoForm({ ...soForm, delivery_date: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Payment Terms</label>
                  <input
                    type="text"
                    value={soForm.payment_terms}
                    onChange={(e) => setSoForm({ ...soForm, payment_terms: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-gray-100">
                <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700 block mb-2">Line Item Details</span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-3">
                    <label className="block text-xs font-bold text-gray-700 mb-1">Product Model / Assembly</label>
                    <input
                      type="text"
                      value={soForm.productModel}
                      onChange={(e) => setSoForm({ ...soForm, productModel: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Quantity *</label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={soForm.orderedQuantity}
                      onChange={(e) => setSoForm({ ...soForm, orderedQuantity: Number(e.target.value) })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Unit Price (₹) *</label>
                    <input
                      type="number"
                      required
                      min="100"
                      value={soForm.pricePerUnit}
                      onChange={(e) => setSoForm({ ...soForm, pricePerUnit: Number(e.target.value) })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Est. Total (₹)</label>
                    <div className="px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-100 text-xs font-mono font-bold text-purple-900">
                      ₹{(soForm.orderedQuantity * soForm.pricePerUnit).toLocaleString()}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setModalType(null)}
                  className="px-4 py-2 rounded-full text-xs font-bold text-gray-600 hover:bg-gray-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-full text-xs font-bold bg-[#7C3AED] text-white hover:bg-[#6D28D9] transition-all shadow-md active:scale-95 cursor-pointer"
                >
                  Submit Order for Approval
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2B: EDIT SO (MANAGER ONLY) */}
      {modalType === 'edit-so' && editFormData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4" onClick={() => { setModalType(null); setBlockModalTarget(null); setDeleteTarget(null); }}>
          <div className="bg-white rounded-3xl p-6 sm:p-7 max-w-xl w-full shadow-2xl border border-gray-100 animate-scaleIn max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-4">
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-purple-700" />
                <span>Edit SO: {editFormData.so_no || editFormData.soNumber}</span>
              </h3>
              <button onClick={() => setModalType(null)} className="text-gray-400 hover:text-black cursor-pointer">✕</button>
            </div>

            <form onSubmit={handleUpdateSO} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Customer PO</label>
                  <input
                    type="text"
                    value={editFormData.customer_po_no || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, customer_po_no: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Delivery Date</label>
                  <input
                    type="date"
                    value={editFormData.delivery_date || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, delivery_date: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Grand Total (₹)</label>
                  <input
                    type="number"
                    value={editFormData.grand_total || editFormData.total_amount || 0}
                    onChange={(e) => setEditFormData({ ...editFormData, grand_total: Number(e.target.value), total_amount: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Payment Terms</label>
                  <input
                    type="text"
                    value={editFormData.payment_terms || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, payment_terms: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Order Status</label>
                  <select
                    value={editFormData.status || 'Draft'}
                    onChange={(e) => setEditFormData({ ...editFormData, status: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-semibold"
                  >
                    <option value="Pending Approval">Pending Approval</option>
                    <option value="Confirmed">Confirmed (Approved)</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setModalType(null)}
                  className="px-4 py-2 rounded-full text-xs font-bold text-gray-600 hover:bg-gray-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-full text-xs font-bold bg-[#7C3AED] text-white hover:bg-[#6D28D9] transition-all shadow-md active:scale-95 cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: SCAN TO PACK (NEW DISPATCH) */}
      {modalType === 'dispatch-pack' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4" onClick={() => { setModalType(null); setBlockModalTarget(null); setDeleteTarget(null); }}>
          <div className="bg-white rounded-3xl p-6 sm:p-7 max-w-xl w-full shadow-2xl border border-gray-100 animate-scaleIn max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-4">
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <Truck className="w-5 h-5 text-purple-700" />
                <span>New Dispatch & Delivery Challan (DC)</span>
              </h3>
              <button onClick={() => setModalType(null)} className="text-gray-400 hover:text-black cursor-pointer">✕</button>
            </div>

            <form onSubmit={handleConfirmDispatch} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Link to Sales Order (SO) *</label>
                <select
                  required
                  value={packForm.so_no}
                  onChange={(e) => setPackForm({ ...packForm, so_no: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-semibold"
                >
                  {salesOrders.map(so => (
                    <option key={so.so_no || so.soNumber} value={so.so_no || so.soNumber}>
                      {so.so_no || so.soNumber} — {so.customerName || so.customer_name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Scan / Enter Finished Pump Serial</label>
                <input
                  type="text"
                  value={packForm.pumpSerialNumber}
                  onChange={(e) => {
                    setPackForm({ ...packForm, pumpSerialNumber: e.target.value.trim() });
                    setPackError('');
                  }}
                  onBlur={(e) => handleScanPumpSerial(e.target.value.trim())}
                  placeholder="e.g. PUMP-2026-SMP-0001 or SP5-1042"
                  className={`w-full px-4 py-2.5 rounded-xl border font-mono font-bold text-xs focus:outline-none ${
                    packError ? 'border-rose-500 bg-rose-50/50 text-rose-900' : 'border-gray-200 bg-gray-50'
                  }`}
                />
                {packError && (
                  <p className="text-[11px] font-bold text-rose-600 mt-1 flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>{packError}</span>
                  </p>
                )}
                <p className="text-[10px] text-gray-400 mt-1">
                  Enforces PASS & Ready finished-stock verification.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Transporter / Logistics</label>
                  <input
                    type="text"
                    value={packForm.transporter}
                    onChange={(e) => setPackForm({ ...packForm, transporter: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Vehicle Number</label>
                  <input
                    type="text"
                    value={packForm.vehicle_no}
                    onChange={(e) => setPackForm({ ...packForm, vehicle_no: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-mono font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">E-Way Bill Number</label>
                <input
                  type="text"
                  value={packForm.eway_bill_no}
                  onChange={(e) => setPackForm({ ...packForm, eway_bill_no: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-mono"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setModalType(null)}
                  className="px-4 py-2 rounded-full text-xs font-bold text-gray-600 hover:bg-gray-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={Boolean(packError)}
                  className="px-6 py-2 rounded-full text-xs font-bold bg-[#7C3AED] text-white hover:bg-[#6D28D9] transition-all shadow-md active:scale-95 disabled:opacity-50 cursor-pointer"
                >
                  Confirm Pack & Issue DC
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3B: EDIT DISPATCH (MANAGER ONLY) */}
      {modalType === 'edit-dispatch' && editFormData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4" onClick={() => { setModalType(null); setBlockModalTarget(null); setDeleteTarget(null); }}>
          <div className="bg-white rounded-3xl p-6 sm:p-7 max-w-xl w-full shadow-2xl border border-gray-100 animate-scaleIn max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-4">
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-purple-700" />
                <span>Edit DC: {editFormData.dispatch_no || editFormData.dcNumber}</span>
              </h3>
              <button onClick={() => setModalType(null)} className="text-gray-400 hover:text-black cursor-pointer">✕</button>
            </div>

            <form onSubmit={handleUpdateDispatch} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Transporter</label>
                  <input
                    type="text"
                    value={editFormData.transporter || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, transporter: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Vehicle Number</label>
                  <input
                    type="text"
                    value={editFormData.vehicle_no || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, vehicle_no: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Delivery / Transit Status *</label>
                  <select
                    value={editFormData.delivery_status || editFormData.status || 'Prepared'}
                    onChange={(e) => setEditFormData({ ...editFormData, delivery_status: e.target.value, status: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-purple-50/40 text-xs font-bold text-purple-950 focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="Prepared">Prepared (Gate-Pass Issued)</option>
                    <option value="Dispatched">Dispatched (Left Facility)</option>
                    <option value="In Transit">In Transit (On Highway / En Route)</option>
                    <option value="Delivered">Delivered (Client Site Handover)</option>
                    <option value="On Hold">On Hold (Verification Hold)</option>
                    <option value="Returned">Returned / RTO (Customer Rejection)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">E-Way Bill Number</label>
                  <input
                    type="text"
                    value={editFormData.eway_bill_no || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, eway_bill_no: e.target.value })}
                    placeholder="e.g. EWB-2938472910"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-mono"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-gray-700 mb-1">Transit / Handover Remarks</label>
                  <input
                    type="text"
                    value={editFormData.remarks || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, remarks: e.target.value })}
                    placeholder="e.g. Signed LR copy uploaded, driver contact verified"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setModalType(null)}
                  className="px-4 py-2 rounded-full text-xs font-bold text-gray-600 hover:bg-gray-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-full text-xs font-bold bg-[#7C3AED] text-white hover:bg-[#6D28D9] transition-all shadow-md active:scale-95 cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: GENERATE TAX INVOICE */}
      {modalType === 'invoice-form' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4" onClick={() => { setModalType(null); setBlockModalTarget(null); setDeleteTarget(null); }}>
          <div className="bg-white rounded-3xl p-6 sm:p-7 max-w-xl w-full shadow-2xl border border-gray-100 animate-scaleIn max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-4">
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-purple-700" />
                <span>Generate GST Tax Invoice</span>
              </h3>
              <button onClick={() => setModalType(null)} className="text-gray-400 hover:text-black cursor-pointer">✕</button>
            </div>

            <form onSubmit={handleSaveInvoice} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Select Delivery Challan (DC) *</label>
                <select
                  required
                  value={invoiceForm.dispatch_no}
                  onChange={(e) => {
                    const dc = salesDispatches.find(d => (d.dispatch_no || d.dcNumber) === e.target.value);
                    setInvoiceForm({
                      ...invoiceForm,
                      dispatch_no: e.target.value,
                      so_no: dc?.so_no || 'SO-2026-SMP-0001',
                      customer_name: dc?.customerName || 'Customer Client',
                      customer_code: dc?.customer_code || 'CU-SMP-0001'
                    });
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-semibold"
                >
                  {salesDispatches.map(d => (
                    <option key={d.dispatch_no || d.dcNumber} value={d.dispatch_no || d.dcNumber}>
                      {d.dispatch_no || d.dcNumber} — {d.customerName || d.customer_name} ({d.pump_serial || d.pumpSerialNumber})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Taxable Value (₹) *</label>
                  <input
                    type="number"
                    required
                    value={invoiceForm.taxable_value}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      const tax = Math.round(val * 0.18);
                      setInvoiceForm({ ...invoiceForm, taxable_value: val, tax: tax, total_amount: val + tax });
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">GST Tax 18% (₹)</label>
                  <input
                    type="number"
                    readOnly
                    value={invoiceForm.tax}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-100 text-xs font-mono text-gray-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Invoice Total (₹)</label>
                  <input
                    type="number"
                    readOnly
                    value={invoiceForm.total_amount}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-purple-50 text-xs font-mono font-bold text-purple-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Due Date *</label>
                  <input
                    type="date"
                    required
                    value={invoiceForm.due_date}
                    onChange={(e) => setInvoiceForm({ ...invoiceForm, due_date: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-mono"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setModalType(null)}
                  className="px-4 py-2 rounded-full text-xs font-bold text-gray-600 hover:bg-gray-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-full text-xs font-bold bg-[#7C3AED] text-white hover:bg-[#6D28D9] transition-all shadow-md active:scale-95 cursor-pointer"
                >
                  Issue Tax Invoice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 5: LOG WARRANTY CLAIM */}
      {modalType === 'claim-form' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4" onClick={() => { setModalType(null); setBlockModalTarget(null); setDeleteTarget(null); }}>
          <div className="bg-white rounded-3xl p-6 sm:p-7 max-w-xl w-full shadow-2xl border border-gray-100 animate-scaleIn max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-4">
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-700" />
                <span>Register Pump Warranty RMA Claim</span>
              </h3>
              <button onClick={() => setModalType(null)} className="text-gray-400 hover:text-black cursor-pointer">✕</button>
            </div>

            <form onSubmit={handleSaveClaim} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Dispatched Pump Serial *</label>
                <input
                  type="text"
                  required
                  value={claimForm.pump_serial}
                  onChange={(e) => setClaimForm({ ...claimForm, pump_serial: e.target.value })}
                  placeholder="e.g. PUMP-2026-SMP-0001"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-mono font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Customer Name</label>
                <input
                  type="text"
                  value={claimForm.customer_name}
                  onChange={(e) => setClaimForm({ ...claimForm, customer_name: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Reported Customer Issue *</label>
                <textarea
                  rows="3"
                  required
                  value={claimForm.issue}
                  onChange={(e) => setClaimForm({ ...claimForm, issue: e.target.value })}
                  placeholder="Describe field failure, vibration, or leakage observation..."
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setModalType(null)}
                  className="px-4 py-2 rounded-full text-xs font-bold text-gray-600 hover:bg-gray-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-full text-xs font-bold bg-[#7C3AED] text-white hover:bg-[#6D28D9] transition-all shadow-md active:scale-95 cursor-pointer"
                >
                  Register Claim
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 6: DELETE CONFIRMATION DIALOG */}
      {modalType === 'delete-confirm' && deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4" onClick={() => { setModalType(null); setBlockModalTarget(null); setDeleteTarget(null); }}>
          <div className="bg-white rounded-3xl p-6 sm:p-7 max-w-md w-full shadow-2xl border border-gray-100 animate-scaleIn" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3 text-rose-600 mb-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-50 flex items-center justify-center border border-rose-200">
                <Trash2 className="w-5 h-5 text-rose-600" />
              </div>
              <div>
                <h3 className="text-base font-bold text-gray-900">Confirm Deletion</h3>
                <p className="text-xs text-rose-700 font-medium">Manager authorization required</p>
              </div>
            </div>

            <p className="text-xs text-gray-600 leading-relaxed">
              Are you sure you want to permanently delete <strong className="text-gray-900">{deleteTarget.title || deleteTarget.id}</strong>? 
              This action will be audited in the deletion registry.
            </p>

            <div className="mt-4">
              <label className="block text-xs font-bold text-gray-700 mb-1">Reason for Deletion *</label>
              <input
                type="text"
                required
                value={deleteReason}
                onChange={(e) => setDeleteReason(e.target.value)}
                placeholder="e.g. Duplicate order / Customer cancelled / Audit removal"
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-5 mt-4 border-t border-gray-100">
              <button
                type="button"
                onClick={() => { setModalType(null); setDeleteTarget(null); setDeleteReason(''); }}
                className="px-4 py-2 rounded-full text-xs font-bold text-gray-600 hover:bg-gray-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-6 py-2 rounded-full text-xs font-bold bg-rose-600 text-white hover:bg-rose-700 transition-all shadow-md active:scale-95 cursor-pointer"
              >
                Delete Record
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 7: BLOCK CUSTOMER CONFIRMATION DIALOG */}
      {blockModalTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4" onClick={() => { setModalType(null); setBlockModalTarget(null); setDeleteTarget(null); }}>
          <div className="bg-white rounded-3xl p-6 sm:p-7 max-w-md w-full shadow-2xl border border-gray-100 animate-scaleIn" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3 text-rose-600 mb-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-50 flex items-center justify-center border border-rose-200">
                <Ban className="w-5 h-5 text-rose-600" />
              </div>
              <div>
                <h3 className="text-base font-bold text-gray-900">Block Customer Account</h3>
                <p className="text-xs text-rose-700 font-medium">Commercial hold & order booking restriction</p>
              </div>
            </div>

            <p className="text-xs text-gray-600 leading-relaxed mb-4">
              Are you sure you want to block <strong className="text-gray-900">{blockModalTarget.name}</strong> ({blockModalTarget.id})? New sales orders and dispatches will be held until unblocked.
            </p>

            <div className="mb-4">
              <label className="block text-xs font-bold text-gray-700 mb-1">Reason for Blocking *</label>
              <textarea
                rows={3}
                value={blockModalTarget.reason || ''}
                onChange={(e) => setBlockModalTarget({ ...blockModalTarget, reason: e.target.value })}
                placeholder="e.g. Overdue payment past credit terms, credit limit breached, commercial dispute..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-rose-500 font-medium"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setBlockModalTarget(null)}
                className="px-4 py-2 rounded-full text-xs font-bold text-gray-600 hover:bg-gray-100 transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  try {
                    blockCustomer(blockModalTarget.id, blockModalTarget.reason || 'Commercial credit hold placed by Sales Manager');
                    setFeedback({ type: 'info', text: `Customer ${blockModalTarget.id} successfully blocked.` });
                    setBlockModalTarget(null);
                    if (modalType === 'detail-view') setModalType(null);
                  } catch (err) {
                    setFeedback({ type: 'error', text: err.message });
                  }
                }}
                className="px-5 py-2 rounded-full text-xs font-bold bg-rose-600 text-white hover:bg-rose-700 transition-all shadow-md active:scale-95 cursor-pointer flex items-center gap-1.5"
              >
                <Ban className="w-3.5 h-3.5" />
                <span>Confirm Block</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 7: BEAUTIFULLY FORMATTED 2-COLUMN SPECIFICATION & AUDIT MODAL (Eye Icon Click) */}
      {modalType === 'detail-view' && selectedRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4" onClick={() => { setModalType(null); setBlockModalTarget(null); setDeleteTarget(null); }}>
          <div className="bg-white rounded-3xl p-6 sm:p-7 max-w-2xl w-full shadow-2xl border border-gray-100 animate-scaleIn max-h-[90vh] overflow-y-auto space-y-6" onClick={(e) => e.stopPropagation()}>
            
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center border border-purple-200">
                  {selectedRecord.type === 'customer' && <Building className="w-5 h-5" />}
                  {selectedRecord.type === 'so' && <ShoppingCart className="w-5 h-5" />}
                  {selectedRecord.type === 'dispatch' && <Truck className="w-5 h-5" />}
                  {selectedRecord.type === 'invoice' && <CreditCard className="w-5 h-5" />}
                  {selectedRecord.type === 'claim' && <ShieldCheck className="w-5 h-5" />}
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-900">
                    {selectedRecord.type === 'customer' && `Customer Specification: ${selectedRecord.data.customer_code}`}
                    {selectedRecord.type === 'so' && `Sales Order: ${selectedRecord.data.so_no || selectedRecord.data.soNumber}`}
                    {selectedRecord.type === 'dispatch' && `Delivery Challan: ${selectedRecord.data.dispatch_no || selectedRecord.data.dcNumber}`}
                    {selectedRecord.type === 'invoice' && `Tax Invoice: ${selectedRecord.data.invoice_no}`}
                    {selectedRecord.type === 'claim' && `Warranty Claim: ${selectedRecord.data.claim_no}`}
                  </h3>
                  <p className="text-xs text-gray-500">Structured Specification & Maker-Checker Audit Trail</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${getStatusBadge(selectedRecord.data.status || selectedRecord.data.delivery_status || selectedRecord.data.payment_status)}`}>
                  {displayStatus(selectedRecord.data.status || selectedRecord.data.delivery_status || selectedRecord.data.payment_status)}
                </span>
                <button onClick={() => setModalType(null)} className="text-gray-400 hover:text-black p-1 cursor-pointer">✕</button>
              </div>
            </div>

            {/* Structured 2-Column Content */}
            <div className="space-y-5">
              
              {/* CUSTOMER DETAILS */}
              {selectedRecord.type === 'customer' && (
                <>
                  <div className="bg-gray-50/80 p-4 rounded-2xl border border-gray-100">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700 block mb-3">Organization Profile</span>
                    <div className="grid grid-cols-2 gap-4 text-xs">
                      <div>
                        <span className="text-gray-400 block text-[11px]">Company Name</span>
                        <span className="font-semibold text-gray-900">{selectedRecord.data.name || selectedRecord.data.customer_name}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block text-[11px]">Customer Code</span>
                        <span className="font-mono font-bold text-purple-700">{selectedRecord.data.customer_code}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block text-[11px]">Contact Person</span>
                        <span className="font-semibold text-gray-800">{selectedRecord.data.contact_person}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block text-[11px]">Phone & Email</span>
                        <span className="text-gray-800">{selectedRecord.data.phone} • {selectedRecord.data.email}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block text-[11px]">GSTIN</span>
                        <span className="font-mono text-gray-800">{selectedRecord.data.gstin || 'N/A'}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block text-[11px]">PAN</span>
                        <span className="font-mono text-gray-800">{selectedRecord.data.pan || 'N/A'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gray-50/80 p-4 rounded-2xl border border-gray-100">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700 block mb-3">Commercial Terms & Address</span>
                    <div className="grid grid-cols-2 gap-4 text-xs">
                      <div>
                        <span className="text-gray-400 block text-[11px]">Credit Limit</span>
                        <span className="font-mono font-bold text-gray-900 text-sm">₹{Number(selectedRecord.data.credit_limit || 0).toLocaleString()}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block text-[11px]">Payment Terms</span>
                        <span className="font-bold text-gray-800">{selectedRecord.data.payment_terms || `${selectedRecord.data.credit_days || 30} Days`}</span>
                      </div>
                      <div className="col-span-2">
                        <span className="text-gray-400 block text-[11px]">Billing Address</span>
                        <span className="text-gray-800">{selectedRecord.data.billing_address || `${selectedRecord.data.city}, ${selectedRecord.data.state}`}</span>
                      </div>
                      <div className="col-span-2">
                        <span className="text-gray-400 block text-[11px]">Shipping Address</span>
                        <span className="text-gray-800">{selectedRecord.data.shipping_address || `${selectedRecord.data.city}, ${selectedRecord.data.state} - ${selectedRecord.data.postal_code || '600001'}`}</span>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* SALES ORDER DETAILS */}
              {selectedRecord.type === 'so' && (
                <>
                  <div className="bg-gray-50/80 p-4 rounded-2xl border border-gray-100">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700 block mb-3">Order & Customer Information</span>
                    <div className="grid grid-cols-2 gap-4 text-xs">
                      <div>
                        <span className="text-gray-400 block text-[11px]">SO Number</span>
                        <span className="font-mono font-bold text-purple-700">{selectedRecord.data.so_no || selectedRecord.data.soNumber}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block text-[11px]">Customer</span>
                        <span className="font-semibold text-gray-900">{selectedRecord.data.customerName || selectedRecord.data.customer_name}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block text-[11px]">Customer PO Number</span>
                        <span className="font-mono font-bold text-gray-800">{selectedRecord.data.customer_po_no || 'N/A'}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block text-[11px]">Committed Delivery Date</span>
                        <span className="font-mono text-gray-800">{selectedRecord.data.delivery_date}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block text-[11px]">Credit Check</span>
                        <span className="font-bold text-emerald-700">{selectedRecord.data.credit_check || 'OK'}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block text-[11px]">Grand Total</span>
                        <span className="font-mono font-bold text-purple-900 text-sm">₹{Number(selectedRecord.data.grand_total || selectedRecord.data.total_amount || 0).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  {/* Line Items Table */}
                  {selectedRecord.data.items && selectedRecord.data.items.length > 0 && (
                    <div className="border border-gray-200 rounded-2xl overflow-hidden">
                      <div className="bg-gray-100/80 px-4 py-2 font-bold text-xs text-gray-800">
                        Ordered Line Items ({selectedRecord.data.items.length})
                      </div>
                      <table className="w-full text-left text-xs">
                        <thead className="bg-gray-50 border-b border-gray-200 text-[10px] text-gray-500 uppercase">
                          <tr>
                            <th className="py-2.5 px-4 font-bold">Item Code</th>
                            <th className="py-2.5 px-4 font-bold">Description</th>
                            <th className="py-2.5 px-4 text-center font-bold">Qty</th>
                            <th className="py-2.5 px-4 text-right font-bold">Unit Price</th>
                            <th className="py-2.5 px-4 text-right font-bold">Total</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {selectedRecord.data.items.map((it, idx) => (
                            <tr key={idx} className="hover:bg-gray-50">
                              <td className="py-2 px-4 font-mono font-bold text-purple-700">{it.item_code}</td>
                              <td className="py-2 px-4 text-gray-800">{it.item_description || it.item_code}</td>
                              <td className="py-2 px-4 text-center font-mono font-bold">{it.ordered_quantity}</td>
                              <td className="py-2 px-4 text-right font-mono">₹{Number(it.unit_price || 0).toLocaleString()}</td>
                              <td className="py-2 px-4 text-right font-mono font-bold text-gray-900">₹{Number(it.line_total || (it.ordered_quantity * it.unit_price) || 0).toLocaleString()}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </>
              )}

              {/* DISPATCH DETAILS */}
              {selectedRecord.type === 'dispatch' && (
                <>
                  <div className="bg-gray-50/80 p-4 rounded-2xl border border-gray-100">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700 block mb-3">Delivery Challan & Dispatch Logistics</span>
                    <div className="grid grid-cols-2 gap-4 text-xs">
                      <div>
                        <span className="text-gray-400 block text-[11px]">DC Number</span>
                        <span className="font-mono font-bold text-purple-700">{selectedRecord.data.dispatch_no || selectedRecord.data.dcNumber}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block text-[11px]">Linked SO Reference</span>
                        <span className="font-mono text-gray-800">{selectedRecord.data.so_no || selectedRecord.data.soNumber}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block text-[11px]">Customer</span>
                        <span className="font-semibold text-gray-900">{selectedRecord.data.customerName || selectedRecord.data.customer_name}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block text-[11px]">Packed Pump Serial</span>
                        <span className="font-mono font-bold text-blue-700 text-sm">{selectedRecord.data.pump_serial || selectedRecord.data.pumpSerialNumber}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block text-[11px]">Transporter</span>
                        <span className="text-gray-800 font-medium">{selectedRecord.data.transporter || 'VRL Logistics'}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block text-[11px]">Vehicle Number</span>
                        <span className="font-mono font-bold text-gray-800">{selectedRecord.data.vehicle_no || 'KA-05-AB-1234'}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block text-[11px]">Dispatch Date</span>
                        <span className="font-mono text-gray-800">{selectedRecord.data.dispatch_date || selectedRecord.data.dispatchDate}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block text-[11px]">E-Way Bill Number</span>
                        <span className="font-mono text-gray-800">{selectedRecord.data.eway_bill_no || 'EWB-2938472910'}</span>
                      </div>
                    </div>
                  </div>

                  {selectedRecord.data.items && selectedRecord.data.items.length > 0 && (
                    <div className="border border-gray-200 rounded-2xl overflow-hidden">
                      <div className="bg-gray-100/80 px-4 py-2 font-bold text-xs text-gray-800">
                        Dispatched Assemblies ({selectedRecord.data.items.length})
                      </div>
                      <table className="w-full text-left text-xs">
                        <thead className="bg-gray-50 border-b border-gray-200 text-[10px] text-gray-500 uppercase">
                          <tr>
                            <th className="py-2.5 px-4 font-bold">Item Code</th>
                            <th className="py-2.5 px-4 font-bold">Description</th>
                            <th className="py-2.5 px-4 text-center font-bold">Qty</th>
                            <th className="py-2.5 px-4 font-bold">Serial Number</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {selectedRecord.data.items.map((it, idx) => (
                            <tr key={idx} className="hover:bg-gray-50">
                              <td className="py-2 px-4 font-mono font-bold text-purple-700">{it.item_code}</td>
                              <td className="py-2 px-4 text-gray-800">{it.item_description || it.item_code}</td>
                              <td className="py-2 px-4 text-center font-mono font-bold">{it.quantity || 1}</td>
                              <td className="py-2 px-4 font-mono font-bold text-blue-700">{it.serial_number || selectedRecord.data.pump_serial}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </>
              )}

              {/* INVOICE DETAILS */}
              {selectedRecord.type === 'invoice' && (
                <div className="bg-gray-50/80 p-4 rounded-2xl border border-gray-100">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700 block mb-3">Tax Invoice Specifications</span>
                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div>
                      <span className="text-gray-400 block text-[11px]">Invoice Number</span>
                      <span className="font-mono font-bold text-purple-700">{selectedRecord.data.invoice_no}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block text-[11px]">Invoice Date</span>
                      <span className="font-mono text-gray-800">{selectedRecord.data.invoice_date}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block text-[11px]">Customer</span>
                      <span className="font-semibold text-gray-900">{selectedRecord.data.customer_name}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block text-[11px]">Delivery DC Ref</span>
                      <span className="font-mono text-blue-700">{selectedRecord.data.dispatch_no}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block text-[11px]">Taxable Value</span>
                      <span className="font-mono font-semibold text-gray-900">₹{Number(selectedRecord.data.taxable_value || 0).toLocaleString()}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block text-[11px]">GST 18%</span>
                      <span className="font-mono text-gray-700">₹{Number(selectedRecord.data.tax || 0).toLocaleString()}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block text-[11px]">Total Net Payable</span>
                      <span className="font-mono font-bold text-purple-900 text-sm">₹{Number(selectedRecord.data.total_amount || 0).toLocaleString()}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block text-[11px]">Payment Due Date</span>
                      <span className="font-mono font-bold text-gray-800">{selectedRecord.data.due_date}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* WARRANTY DETAILS */}
              {selectedRecord.type === 'claim' && (
                <div className="bg-gray-50/80 p-4 rounded-2xl border border-gray-100">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700 block mb-3">Warranty & RMA Claim Details</span>
                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div>
                      <span className="text-gray-400 block text-[11px]">Claim Number</span>
                      <span className="font-mono font-bold text-purple-700">{selectedRecord.data.claim_no}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block text-[11px]">Pump Serial</span>
                      <span className="font-mono font-bold text-blue-700 text-sm">{selectedRecord.data.pump_serial}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block text-[11px]">Customer</span>
                      <span className="font-semibold text-gray-900">{selectedRecord.data.customer_name}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block text-[11px]">Registration Date</span>
                      <span className="font-mono text-gray-800">{selectedRecord.data.created_date || selectedRecord.data.warranty_start}</span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-gray-400 block text-[11px]">Reported Field Issue</span>
                      <span className="text-gray-800 font-medium">{selectedRecord.data.issue}</span>
                    </div>
                    {selectedRecord.data.resolution && (
                      <div className="col-span-2">
                        <span className="text-gray-400 block text-[11px]">Resolution & Actions Taken</span>
                        <span className="text-emerald-800 font-semibold">{selectedRecord.data.resolution}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Maker-Checker Audit Footer */}
              <div className="bg-purple-50/50 p-4 rounded-2xl border border-purple-100">
                <span className="text-[10px] font-bold uppercase tracking-wider text-purple-800 block mb-2">Maker-Checker Audit Trail</span>
                <div className="grid grid-cols-2 gap-3 text-xs text-gray-700">
                  <div>
                    <span className="text-gray-400 block text-[10px]">Created By</span>
                    <span className="font-semibold text-gray-900">{selectedRecord.data.created_by || 'Sales Staff'}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 block text-[10px]">Approved / Verified By</span>
                    <span className="font-semibold text-gray-900">{selectedRecord.data.approved_by || (selectedRecord.data.status === 'Active' || selectedRecord.data.status === 'Confirmed' || selectedRecord.data.status === 'Delivered' ? 'Sales / Dispatch Manager' : 'Pending Authorization')}</span>
                  </div>
                </div>
              </div>

            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-between pt-4 border-t border-gray-100 flex-wrap gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                {selectedRecord.type === 'customer' && isManager && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditFormData({ ...selectedRecord.data });
                      setModalType('edit-customer');
                    }}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 bg-purple-50 text-purple-700 border border-purple-200 rounded-full text-xs font-bold hover:bg-purple-100 transition-all cursor-pointer shadow-2xs"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit Customer</span>
                  </button>
                )}
                {isManager && selectedRecord.type === 'customer' && ((selectedRecord.data.status || '').toUpperCase() === 'DRAFT' || (selectedRecord.data.status || '').toUpperCase() === 'PENDING_APPROVAL' || (selectedRecord.data.status || '').toUpperCase() === 'PENDING APPROVAL') && (
                  <button
                    type="button"
                    onClick={() => {
                      approveCustomer(selectedRecord.data.customer_code);
                      setFeedback({ type: 'success', text: `Customer ${selectedRecord.data.customer_code} Approved!` });
                      setModalType(null);
                    }}
                    className="px-4 py-1.5 bg-emerald-700 text-white rounded-full text-xs font-bold hover:bg-emerald-800 transition-all cursor-pointer shadow-2xs"
                  >
                    Approve Customer
                  </button>
                )}
                {isManager && selectedRecord.type === 'customer' && (selectedRecord.data.status === 'Active' || (selectedRecord.data.status || '').toUpperCase() === 'APPROVED') && (
                  <button
                    type="button"
                    onClick={() => {
                      setBlockModalTarget({
                        id: selectedRecord.data.customer_code,
                        name: selectedRecord.data.name || selectedRecord.data.customer_name,
                        reason: 'Commercial credit hold placed by Sales Manager'
                      });
                    }}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 bg-rose-50 text-rose-700 border border-rose-200 rounded-full text-xs font-bold hover:bg-rose-100 transition-all cursor-pointer"
                  >
                    <Ban className="w-3.5 h-3.5" />
                    <span>Block Customer</span>
                  </button>
                )}
                {isManager && selectedRecord.type === 'customer' && (selectedRecord.data.status || '').toUpperCase() === 'BLOCKED' && (
                  <button
                    type="button"
                    onClick={() => {
                      try {
                        unblockCustomer(selectedRecord.data.customer_code);
                        setFeedback({ type: 'success', text: `Customer ${selectedRecord.data.customer_code} unblocked & restored to Active.` });
                        setModalType(null);
                      } catch (err) {
                        setFeedback({ type: 'error', text: err.message });
                      }
                    }}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-xs font-bold hover:bg-emerald-100 transition-all cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Unblock Customer</span>
                  </button>
                )}
                {isManager && selectedRecord.type === 'so' && ((selectedRecord.data.status || '').toUpperCase() === 'DRAFT' || (selectedRecord.data.status || '').toUpperCase() === 'PENDING_APPROVAL' || (selectedRecord.data.status || '').toUpperCase() === 'PENDING APPROVAL') && (
                  <button
                    type="button"
                    onClick={() => {
                      approveSalesOrder(selectedRecord.data.so_no || selectedRecord.data.soNumber);
                      setFeedback({ type: 'success', text: `Sales Order Confirmed & Released!` });
                      setModalType(null);
                    }}
                    className="px-4 py-1.5 bg-emerald-700 text-white rounded-full text-xs font-bold hover:bg-emerald-800 transition-all cursor-pointer shadow-2xs"
                  >
                    Approve Order
                  </button>
                )}
                {selectedRecord.type === 'dispatch' && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditFormData({ ...selectedRecord.data });
                      setModalType('edit-dispatch');
                    }}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 bg-purple-50 text-purple-700 border border-purple-200 rounded-full text-xs font-bold hover:bg-purple-100 transition-all cursor-pointer shadow-2xs"
                  >
                    <Truck className="w-3.5 h-3.5" />
                    <span>Update Status & Transit</span>
                  </button>
                )}
                {selectedRecord.type === 'dispatch' && ((selectedRecord.data.status || selectedRecord.data.delivery_status || '').toUpperCase() === 'PREPARED') && (
                  <button
                    type="button"
                    onClick={() => {
                      const dcNo = selectedRecord.data.dispatch_no || selectedRecord.data.dcNumber;
                      updateDispatch(dcNo, { status: 'Dispatched', delivery_status: 'Dispatched' });
                      setFeedback({ type: 'success', text: `DC ${dcNo} marked as Dispatched!` });
                      setModalType(null);
                    }}
                    className="px-3.5 py-1.5 bg-blue-600 text-white rounded-full text-xs font-bold hover:bg-blue-700 transition-all cursor-pointer shadow-2xs"
                  >
                    Mark Dispatched
                  </button>
                )}
                {selectedRecord.type === 'dispatch' && ((selectedRecord.data.status || selectedRecord.data.delivery_status || '').toUpperCase() === 'DISPATCHED') && (
                  <button
                    type="button"
                    onClick={() => {
                      const dcNo = selectedRecord.data.dispatch_no || selectedRecord.data.dcNumber;
                      updateDispatch(dcNo, { status: 'In Transit', delivery_status: 'In Transit' });
                      setFeedback({ type: 'success', text: `DC ${dcNo} marked as In Transit!` });
                      setModalType(null);
                    }}
                    className="px-3.5 py-1.5 bg-amber-600 text-white rounded-full text-xs font-bold hover:bg-amber-700 transition-all cursor-pointer shadow-2xs"
                  >
                    Mark In Transit
                  </button>
                )}
                {selectedRecord.type === 'dispatch' && (((selectedRecord.data.status || selectedRecord.data.delivery_status || '').toUpperCase() === 'IN TRANSIT') || ((selectedRecord.data.status || selectedRecord.data.delivery_status || '').toUpperCase() === 'DISPATCHED')) && (
                  <button
                    type="button"
                    onClick={() => {
                      const dcNo = selectedRecord.data.dispatch_no || selectedRecord.data.dcNumber;
                      updateDispatch(dcNo, { status: 'Delivered', delivery_status: 'Delivered' });
                      setFeedback({ type: 'success', text: `DC ${dcNo} marked as Delivered!` });
                      setModalType(null);
                    }}
                    className="px-3.5 py-1.5 bg-emerald-600 text-white rounded-full text-xs font-bold hover:bg-emerald-700 transition-all cursor-pointer shadow-2xs"
                  >
                    Mark Delivered
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setModalType(null)}
                className="px-6 py-2 rounded-full text-xs font-bold bg-gray-100 text-gray-800 hover:bg-gray-200 transition-all cursor-pointer"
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
