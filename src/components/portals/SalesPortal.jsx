import React, { useState, useMemo } from 'react';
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
  User,
  Boxes,
  ArrowRight,
  Activity,
  Layers,
  MapPin,
  Calendar,
  AlertTriangle,
  FileSpreadsheet,
  Download
} from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { StatusBadge } from '../common/StatusBadge';
import { EmptyState } from '../common/EmptyState';
import { exportTableToExcel } from '../../services/excelExportService';

export const SalesPortal = ({ 
  onOpenScanner, 
  onOpenRoleModal, 
  onOpenBackupModal, 
  onOpenTestGuide,
  isEmbedded = false,
  externalTab = 'orders'
}) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(externalTab || 'orders');
  const [feedback, setFeedback] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  React.useEffect(() => {
    if (externalTab) {
      setActiveTab(externalTab);
      setStatusFilter('ALL');
      setSearchQuery('');
    }
  }, [externalTab]);

  // Store data
  const customers = useErpStore((s) => s.customers) || [];
  const salesOrders = useErpStore((s) => s.salesOrders) || [];
  const salesDispatches = useErpStore((s) => s.salesDispatches) || [];
  const salesInvoices = useErpStore((s) => s.salesInvoices) || [];
  const warrantyClaims = useErpStore((s) => s.warrantyClaims) || [];
  const salesAllocations = useErpStore((s) => s.salesAllocations) || [];
  const finishedGoods = useErpStore((s) => s.finishedGoods) || [];
  const activeRole = useErpStore((s) => s.activeRole);
  const currentEmployee = useErpStore((s) => s.currentEmployee);

  // Store actions
  const createCustomer = useErpStore((s) => s.createCustomer);
  const approveCustomer = useErpStore((s) => s.approveCustomer);
  const blockCustomer = useErpStore((s) => s.blockCustomer);
  const createSalesOrder = useErpStore((s) => s.createSalesOrder);
  const approveSalesOrder = useErpStore((s) => s.approveSalesOrder);
  const dispatchSales = useErpStore((s) => s.dispatchSales);
  const createWarrantyClaim = useErpStore((s) => s.createWarrantyClaim);

  // Modal / Detail States
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [modalType, setModalType] = useState(null); // 'customer-form', 'so-form', 'dispatch-pack', 'claim-form', 'detail-view'

  // Role permissions
  const isSuperAdmin = activeRole === 'SUPER_ADMIN';
  const isCEO = activeRole === 'CEO';
  const isSalesStaff = activeRole === 'SALES_STAFF';
  const isSalesManager = activeRole === 'SALES_MANAGER' || isSuperAdmin;
  const isDispatchStaff = activeRole === 'DISPATCH_STAFF' || isSuperAdmin;
  const isDispatchManager = activeRole === 'DISPATCH_MANAGER' || isSuperAdmin;
  const canSeeRupees = isCEO || isSuperAdmin || isSalesManager;

  // Forms State
  const [customerForm, setCustomerForm] = useState({
    name: '',
    contact_person: '',
    phone: '',
    email: '',
    gstin: '',
    billing_address: '',
    shipping_address: '',
    city: '',
    state: 'Karnataka',
    credit_limit: 500000,
    credit_days: 30,
    remarks: ''
  });

  const [soForm, setSoForm] = useState({
    customer_code: customers[0]?.customer_code || 'CUST-001',
    customer_po_no: 'PO/2026/01',
    customer_po_date: new Date().toISOString().slice(0, 10),
    delivery_date: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
    payment_terms: '30 days',
    delivery_terms: 'Delivered to site',
    productModel: 'Transformer Oil Pump Assembly',
    productCode: 'FT-1530-ASM',
    orderedQuantity: 10,
    pricePerUnit: 18000,
    remarks: 'Standard factory order'
  });

  const [packScanInput, setPackScanInput] = useState('');
  const [packError, setPackError] = useState('');
  const [packForm, setPackForm] = useState({
    so_no: '',
    pumpSerialNumber: '',
    transporter: 'VRL Logistics',
    vehicle_no: 'KA-05-AB-1234',
    eway_bill_no: 'EWB-2938472910',
    remarks: 'Dispatched in verified export crate'
  });

  const [claimForm, setClaimForm] = useState({
    pump_serial: 'PUMP-26-00125',
    issue: 'Pressure fluctuation during field commissioning'
  });

  // Filtered datasets
  const filteredCustomers = useMemo(() => {
    return customers.filter(c => {
      const matchSearch = searchQuery ? (
        c.customer_code?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.city?.toLowerCase().includes(searchQuery.toLowerCase())
      ) : true;
      const matchStatus = statusFilter === 'ALL' || c.status?.toUpperCase() === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [customers, searchQuery, statusFilter]);

  const filteredSalesOrders = useMemo(() => {
    return salesOrders.filter(so => {
      const matchSearch = searchQuery ? (
        (so.so_no || so.soNumber)?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        so.customerName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        so.customer_po_no?.toLowerCase().includes(searchQuery.toLowerCase())
      ) : true;
      const matchStatus = statusFilter === 'ALL' || so.status?.toUpperCase() === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [salesOrders, searchQuery, statusFilter]);

  const filteredDispatches = useMemo(() => {
    return salesDispatches.filter(d => {
      const matchSearch = searchQuery ? (
        (d.dispatch_no || d.dcNumber)?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (d.pump_serial || d.pumpSerialNumber)?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.customerName?.toLowerCase().includes(searchQuery.toLowerCase())
      ) : true;
      const matchStatus = statusFilter === 'ALL' || d.status?.toUpperCase() === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [salesDispatches, searchQuery, statusFilter]);

  const filteredInvoices = useMemo(() => {
    return salesInvoices.filter(inv => {
      const matchSearch = searchQuery ? (
        inv.invoice_no?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inv.customer_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inv.dispatch_no?.toLowerCase().includes(searchQuery.toLowerCase())
      ) : true;
      const matchStatus = statusFilter === 'ALL' || inv.payment_status?.toUpperCase() === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [salesInvoices, searchQuery, statusFilter]);

  const filteredClaims = useMemo(() => {
    return warrantyClaims.filter(cl => {
      const matchSearch = searchQuery ? (
        cl.claim_no?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cl.pump_serial?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cl.customer_name?.toLowerCase().includes(searchQuery.toLowerCase())
      ) : true;
      const matchStatus = statusFilter === 'ALL' || cl.status?.toUpperCase() === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [warrantyClaims, searchQuery, statusFilter]);

  const currentRecords = useMemo(() => {
    switch (activeTab) {
      case 'customers': return filteredCustomers;
      case 'orders': return filteredSalesOrders;
      case 'dispatches': return filteredDispatches;
      case 'invoices': return filteredInvoices;
      case 'warranty': return filteredClaims;
      default: return [];
    }
  }, [activeTab, filteredCustomers, filteredSalesOrders, filteredDispatches, filteredInvoices, filteredClaims]);

  const handleExportExcel = () => {
    if (!currentRecords.length) {
      setFeedback({ type: 'error', text: 'No records to export.' });
      return;
    }
    let cols = [];
    if (activeTab === 'customers') {
      cols = [
        { key: 'customer_code', label: 'Customer Code' },
        { key: 'name', label: 'Company Name' },
        { key: 'contact_person', label: 'Contact Person' },
        { key: 'phone', label: 'Phone' },
        { key: 'email', label: 'Email' },
        { key: 'city', label: 'City' },
        { key: 'status', label: 'Status' }
      ];
    } else if (activeTab === 'orders') {
      cols = [
        { key: 'so_no', label: 'SO Number' },
        { key: 'customerName', label: 'Customer' },
        { key: 'customer_po_no', label: 'Customer PO' },
        { key: 'delivery_date', label: 'Delivery Date' },
        { key: 'grand_total', label: 'Total Amount' },
        { key: 'status', label: 'Status' }
      ];
    } else if (activeTab === 'dispatches') {
      cols = [
        { key: 'dispatch_no', label: 'DC Number' },
        { key: 'so_no', label: 'SO Reference' },
        { key: 'pump_serial', label: 'Pump Serial' },
        { key: 'customerName', label: 'Customer' },
        { key: 'dispatch_date', label: 'Dispatch Date' },
        { key: 'status', label: 'Status' }
      ];
    } else if (activeTab === 'invoices') {
      cols = [
        { key: 'invoice_no', label: 'Invoice No' },
        { key: 'invoice_date', label: 'Invoice Date' },
        { key: 'dispatch_no', label: 'Dispatch No' },
        { key: 'so_no', label: 'SO No' },
        { key: 'customer_name', label: 'Customer' },
        { key: 'total_amount', label: 'Total' },
        { key: 'due_date', label: 'Due Date' },
        { key: 'payment_status', label: 'Payment Status' }
      ];
    } else {
      cols = [
        { key: 'claim_no', label: 'Claim No' },
        { key: 'pump_serial', label: 'Pump Serial' },
        { key: 'customer_name', label: 'Customer' },
        { key: 'claim_date', label: 'Claim Date' },
        { key: 'status', label: 'Status' }
      ];
    }

    exportTableToExcel(
      `sales_${activeTab}`,
      cols,
      currentRecords,
      {
        title: `Sales & Dispatch - ${activeTab.toUpperCase()}`,
        department: 'Sales & Dispatch',
        generatedBy: currentEmployee?.name || 'Sales Staff'
      }
    );
    setFeedback({ type: 'success', text: `Exported ${currentRecords.length} records to Excel spreadsheet.` });
  };

  // Handlers
  const handleSaveCustomer = (e) => {
    e.preventDefault();
    try {
      const c = createCustomer(customerForm);
      setFeedback({ type: 'success', text: `Customer ${c.customer_code} (${c.name}) registered successfully!` });
      setModalType(null);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleSaveSO = (e) => {
    e.preventDefault();
    try {
      const cust = customers.find(c => c.customer_code === soForm.customer_code);
      if (cust && (cust.status === 'Blocked' || cust.status === 'On hold')) {
        throw new Error(`Customer ${cust.name} is ${cust.status.toUpperCase()}! Reason: ${cust.blocked_reason || 'Commercial lock'}. New orders cannot be booked.`);
      }
      const so = createSalesOrder({
        ...soForm,
        customerName: cust ? cust.name : 'Corporate Customer'
      });
      setFeedback({ type: 'success', text: `Sales Order ${so.so_no} saved in Draft for review!` });
      setModalType(null);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleScanPumpSerial = (serial) => {
    setPackError('');
    const pump = finishedGoods.find(f => f.serialNumber === serial);
    if (!pump) {
      setPackError(`Pump serial "${serial}" does not exist in master registry.`);
      return false;
    }
    if (pump.testStatus !== 'PASSED' && pump.qualityStatus !== 'OKST') {
      setPackError(`Refused: Pump ${serial} has NOT passed QC testing! Status: ${pump.qualityStatus || pump.testStatus}`);
      return false;
    }
    if (pump.lifecycleStatus === 'DISPATCHED' || pump.lifecycleStatus === 'SOLD') {
      setPackError(`Refused: Pump ${serial} has already been dispatched to customer.`);
      return false;
    }
    setPackForm(prev => ({ ...prev, pumpSerialNumber: serial }));
    return true;
  };

  const handleConfirmDispatch = (e) => {
    e.preventDefault();
    try {
      if (!handleScanPumpSerial(packForm.pumpSerialNumber)) return;
      const d = dispatchSales(packForm);
      setFeedback({ type: 'success', text: `Dispatch ${d.dcNumber || d.dispatch_no} created and pump ${d.pumpSerialNumber} packed!` });
      setModalType(null);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  const handleSaveClaim = (e) => {
    e.preventDefault();
    try {
      const claim = createWarrantyClaim(claimForm);
      setFeedback({ type: 'success', text: `Warranty Claim ${claim.claim_no} logged! Linked to digital backward trace ${claim.trace_id}.` });
      setModalType(null);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  return (
    <div className="space-y-6">
      {/* Feedback Alert */}
      {feedback && (
        <div className={`p-4 rounded-2xl text-xs font-semibold flex items-center justify-between shadow-sm animate-fadeIn ${
          feedback.type === 'error' ? 'bg-rose-50 text-rose-800 border border-rose-200' : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
        }`}>
          <div className="flex items-center gap-2">
            {feedback.type === 'error' ? <AlertCircle className="w-4 h-4 flex-shrink-0" /> : <CheckCircle2 className="w-4 h-4 flex-shrink-0" />}
            <span>{feedback.text}</span>
          </div>
          <button onClick={() => setFeedback(null)} className="text-gray-400 hover:text-black">✕</button>
        </div>
      )}

      {/* Main Card with Engineering Layout Pattern */}
      <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-6">
        
        {/* Header with Title, Count, Search, Export & Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-100">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h3 className="text-lg font-bold text-[#1F1F1F]">
                {activeTab === 'customers' && 'Customer Accounts Directory'}
                {activeTab === 'orders' && 'Sales Orders (SO) Register'}
                {activeTab === 'dispatches' && 'Customer Dispatches & Delivery Challans'}
                {activeTab === 'invoices' && 'Sales Invoices & Receivables'}
                {activeTab === 'warranty' && 'Warranty Register & RMA Claims'}
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 text-xs font-bold border border-purple-200">
                {currentRecords.length} {currentRecords.length === 1 ? 'record' : 'records'}
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-0.5">
              Showing <strong className="text-purple-700 capitalize">{statusFilter.toLowerCase()}</strong> records
            </p>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap sm:flex-nowrap">
            <div className="relative flex-1 sm:w-72">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search code, customer, serial..."
                className="w-full pl-9 pr-4 py-2 bg-gray-50/80 border border-gray-200 rounded-full text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>

            <button
              onClick={() => { setSearchQuery(''); setStatusFilter('ALL'); }}
              className="p-2 rounded-full border border-gray-200 hover:bg-gray-50 text-gray-600 transition-colors shrink-0"
              title="Refresh register"
            >
              <RotateCw className="w-4 h-4" />
            </button>

            {/* Export Excel Button inside Card Header */}
            <button
              onClick={handleExportExcel}
              className="flex items-center gap-1.5 px-3 py-2 rounded-full border border-gray-200 bg-white hover:bg-emerald-50 hover:text-emerald-800 hover:border-emerald-200 text-gray-700 text-xs font-bold transition-all shadow-2xs active:scale-95 shrink-0"
              title="Export register to Excel CSV"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
              <span className="hidden sm:inline">Export</span>
            </button>

            {/* Action Buttons for Allowed Roles */}
            {activeTab === 'customers' && (isSalesStaff || isSalesManager || isSuperAdmin) && (
              <button
                onClick={() => {
                  setCustomerForm({
                    name: '',
                    contact_person: '',
                    phone: '',
                    email: '',
                    gstin: '',
                    billing_address: '',
                    shipping_address: '',
                    city: '',
                    state: 'Karnataka',
                    credit_limit: 500000,
                    credit_days: 30,
                    remarks: ''
                  });
                  setModalType('customer-form');
                }}
                className="px-4 py-2 bg-[#272727] text-white rounded-full text-xs font-bold hover:bg-black transition-all flex items-center gap-1.5 shadow-sm active:scale-95 shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Customer</span>
              </button>
            )}

            {activeTab === 'orders' && (isSalesStaff || isSalesManager || isSuperAdmin) && (
              <button
                onClick={() => setModalType('so-form')}
                className="px-4 py-2 bg-[#F4442E] text-white rounded-full text-xs font-bold hover:bg-[#E03A25] transition-all flex items-center gap-1.5 shadow-sm active:scale-95 shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Book Sales Order</span>
              </button>
            )}

            {activeTab === 'dispatches' && (isDispatchStaff || isDispatchManager || isSuperAdmin) && (
              <button
                onClick={() => {
                  setPackError('');
                  setModalType('dispatch-pack');
                }}
                className="px-4 py-2 bg-[#272727] text-white rounded-full text-xs font-bold hover:bg-black transition-all flex items-center gap-1.5 shadow-sm active:scale-95 shrink-0"
              >
                <Truck className="w-3.5 h-3.5" />
                <span>Scan to Pack</span>
              </button>
            )}

            {activeTab === 'warranty' && (
              <button
                onClick={() => setModalType('claim-form')}
                className="px-4 py-2 bg-[#272727] text-white rounded-full text-xs font-bold hover:bg-black transition-all flex items-center gap-1.5 shadow-sm active:scale-95 shrink-0"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Log Warranty Claim</span>
              </button>
            )}
          </div>
        </div>

        {/* Filter Chips by Status with Accurate Counts */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {activeTab === 'customers' && [
            { id: 'ALL', label: `All (${customers.length})` },
            { id: 'ACTIVE', label: `Active (${customers.filter(c => (c.status || '').toUpperCase() === 'ACTIVE').length})` },
            { id: 'BLOCKED', label: `Blocked (${customers.filter(c => (c.status || '').toUpperCase() === 'BLOCKED').length})` },
            { id: 'DRAFT', label: `Draft (${customers.filter(c => (c.status || '').toUpperCase() === 'DRAFT').length})` }
          ].map(st => (
            <button
              key={st.id}
              onClick={() => setStatusFilter(st.id)}
              className={`px-3.5 py-1 rounded-full text-xs font-bold transition-all ${
                statusFilter === st.id ? 'bg-purple-100 text-purple-900 border border-purple-300' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {st.label}
            </button>
          ))}

          {activeTab === 'orders' && [
            { id: 'ALL', label: `All (${salesOrders.length})` },
            { id: 'DRAFT', label: `Draft (${salesOrders.filter(o => (o.status || '').toUpperCase() === 'DRAFT').length})` },
            { id: 'PENDING_APPROVAL', label: `Pending Approval (${salesOrders.filter(o => (o.status || '').toUpperCase() === 'PENDING_APPROVAL').length})` },
            { id: 'APPROVED', label: `Approved (${salesOrders.filter(o => (o.status || '').toUpperCase() === 'APPROVED').length})` },
            { id: 'CLOSED', label: `Closed (${salesOrders.filter(o => (o.status || '').toUpperCase() === 'CLOSED').length})` }
          ].map(st => (
            <button
              key={st.id}
              onClick={() => setStatusFilter(st.id)}
              className={`px-3.5 py-1 rounded-full text-xs font-bold transition-all ${
                statusFilter === st.id ? 'bg-purple-100 text-purple-900 border border-purple-300' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {st.label}
            </button>
          ))}

          {activeTab === 'dispatches' && [
            { id: 'ALL', label: `All (${salesDispatches.length})` },
            { id: 'DELIVERED', label: `Delivered (${salesDispatches.filter(d => (d.status || '').toUpperCase() === 'DELIVERED').length})` },
            { id: 'DISPATCHED', label: `Dispatched (${salesDispatches.filter(d => (d.status || '').toUpperCase() === 'DISPATCHED').length})` },
            { id: 'IN_TRANSIT', label: `In Transit (${salesDispatches.filter(d => (d.status || '').toUpperCase() === 'IN_TRANSIT' || (d.status || '').toUpperCase() === 'IN TRANSIT').length})` }
          ].map(st => (
            <button
              key={st.id}
              onClick={() => setStatusFilter(st.id)}
              className={`px-3.5 py-1 rounded-full text-xs font-bold transition-all ${
                statusFilter === st.id ? 'bg-purple-100 text-purple-900 border border-purple-300' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {st.label}
            </button>
          ))}

          {activeTab === 'invoices' && [
            { id: 'ALL', label: `All (${salesInvoices.length})` },
            { id: 'OPEN', label: `Open (${salesInvoices.filter(i => (i.payment_status || 'Open').toUpperCase() === 'OPEN').length})` },
            { id: 'PAID', label: `Paid (${salesInvoices.filter(i => (i.payment_status || '').toUpperCase() === 'PAID').length})` },
            { id: 'OVERDUE', label: `Overdue (${salesInvoices.filter(i => (i.payment_status || '').toUpperCase() === 'OVERDUE').length})` }
          ].map(st => (
            <button
              key={st.id}
              onClick={() => setStatusFilter(st.id)}
              className={`px-3.5 py-1 rounded-full text-xs font-bold transition-all ${
                statusFilter === st.id ? 'bg-purple-100 text-purple-900 border border-purple-300' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {st.label}
            </button>
          ))}

          {activeTab === 'warranty' && [
            { id: 'ALL', label: `All (${warrantyClaims.length})` },
            { id: 'OPEN', label: `Open (${warrantyClaims.filter(w => (w.status || '').toUpperCase() === 'OPEN').length})` },
            { id: 'UNDER TRACE', label: `Under Trace (${warrantyClaims.filter(w => (w.status || '').toUpperCase() === 'UNDER TRACE').length})` },
            { id: 'CLOSED', label: `Closed (${warrantyClaims.filter(w => (w.status || '').toUpperCase() === 'CLOSED').length})` }
          ].map(st => (
            <button
              key={st.id}
              onClick={() => setStatusFilter(st.id)}
              className={`px-3.5 py-1 rounded-full text-xs font-bold transition-all ${
                statusFilter === st.id ? 'bg-purple-100 text-purple-900 border border-purple-300' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>

        {/* 1. CUSTOMERS TABLE */}
        {activeTab === 'customers' && (
          <div className="overflow-x-auto max-h-[600px]">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-gray-50/95 backdrop-blur-xs z-10 border-b border-gray-200">
                <tr className="text-gray-500 uppercase tracking-wider text-[10px]">
                  <th className="py-3.5 px-4 font-bold">Customer Code</th>
                  <th className="py-3.5 px-4 font-bold">Organization / Name</th>
                  <th className="py-3.5 px-4 font-bold">Contact Person</th>
                  <th className="py-3.5 px-4 font-bold">GSTIN</th>
                  <th className="py-3.5 px-4 font-bold">Location</th>
                  {canSeeRupees && <th className="py-3.5 px-4 text-right font-bold">Credit Limit</th>}
                  <th className="py-3.5 px-4 text-center font-bold">Credit Terms</th>
                  <th className="py-3.5 px-4 font-bold">Status</th>
                  <th className="py-3.5 px-4 text-right font-bold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredCustomers.length === 0 ? (
                  <tr>
                    <td colSpan="9" className="py-8 text-center text-gray-400">No customers found matching search and filter.</td>
                  </tr>
                ) : (
                  filteredCustomers.map(c => {
                    const isBlocked = c.status === 'Blocked' || c.status === 'On hold';
                    return (
                      <tr 
                        key={c.customer_code} 
                        onClick={() => { setSelectedRecord({ type: 'customer', data: c }); setModalType('detail-view'); }}
                        className={`h-[52px] border-b border-gray-100 hover:bg-purple-50/40 transition-colors cursor-pointer ${isBlocked ? 'bg-rose-50/30' : ''}`}
                      >
                        <td className="py-3.5 px-4 font-mono font-bold text-[#272727]">{c.customer_code}</td>
                        <td className="py-3.5 px-4 font-semibold text-gray-900">{c.name}</td>
                        <td className="py-3.5 px-4 text-gray-600">{c.contact_person}</td>
                        <td className="py-3.5 px-4 font-mono text-gray-500">{c.gstin || 'N/A'}</td>
                        <td className="py-3.5 px-4 text-gray-600">{c.city}, {c.state}</td>
                        {canSeeRupees && (
                          <td className="py-3.5 px-4 text-right font-mono font-bold text-gray-900">
                            ₹{Number(c.credit_limit || 0).toLocaleString()}
                          </td>
                        )}
                        <td className="py-3.5 px-4 text-center font-bold text-gray-700">{c.credit_days || 30} Days</td>
                        <td className="py-3.5 px-4">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            c.status === 'Active' ? 'bg-emerald-100 text-emerald-800' : (
                              c.status === 'Blocked' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                            )
                          }`}>
                            {c.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                          {isSalesManager && c.status === 'Draft' && (
                            <button
                              onClick={() => {
                                try {
                                  approveCustomer(c.customer_code, true);
                                  setFeedback({ type: 'success', text: `Customer ${c.customer_code} Approved!` });
                                } catch (err) {
                                  setFeedback({ type: 'error', text: err.message });
                                }
                              }}
                              className="px-2.5 py-1 bg-emerald-700 text-white rounded-full text-[10px] font-bold hover:bg-emerald-800"
                            >
                              Approve
                            </button>
                          )}
                          {isSalesManager && c.status === 'Active' && (
                            <button
                              onClick={() => {
                                const reason = window.prompt(`Enter reason to block ${c.name}:`);
                                if (reason) {
                                  try {
                                    blockCustomer(c.customer_code, reason);
                                    setFeedback({ type: 'info', text: `Customer ${c.customer_code} placed on Blocked status.` });
                                  } catch (err) {
                                    setFeedback({ type: 'error', text: err.message });
                                  }
                                }
                              }}
                              className="px-2.5 py-1 bg-rose-50 text-rose-700 border border-rose-200 rounded-full text-[10px] font-bold hover:bg-rose-100"
                            >
                              Block
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* 2. SALES ORDERS TABLE */}
        {activeTab === 'orders' && (
          <div className="overflow-x-auto max-h-[600px]">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-gray-50/95 backdrop-blur-xs z-10 border-b border-gray-200">
                <tr className="text-gray-500 uppercase tracking-wider text-[10px]">
                  <th className="py-3.5 px-4 font-bold">SO Number</th>
                  <th className="py-3.5 px-4 font-bold">Customer Name</th>
                  <th className="py-3.5 px-4 font-bold">Customer PO</th>
                  <th className="py-3.5 px-4 font-bold">Delivery Date</th>
                  {canSeeRupees && <th className="py-3.5 px-4 text-right font-bold">Grand Total</th>}
                  <th className="py-3.5 px-4 text-center font-bold">Credit Check</th>
                  <th className="py-3.5 px-4 text-center font-bold">Allocation</th>
                  <th className="py-3.5 px-4 font-bold">Status</th>
                  <th className="py-3.5 px-4 text-right font-bold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredSalesOrders.length === 0 ? (
                  <tr>
                    <td colSpan="9" className="py-8 text-center text-gray-400">No sales orders found matching criteria.</td>
                  </tr>
                ) : (
                  filteredSalesOrders.map(so => {
                    const soNo = so.so_no || so.soNumber;
                    return (
                      <tr 
                        key={soNo} 
                        onClick={() => { setSelectedRecord({ type: 'so', data: so }); setModalType('detail-view'); }}
                        className="h-[52px] border-b border-gray-100 hover:bg-purple-50/40 transition-colors cursor-pointer"
                      >
                        <td className="py-3.5 px-4 font-mono font-bold text-[#272727]">{soNo}</td>
                        <td className="py-3.5 px-4 font-semibold text-gray-900">{so.customerName}</td>
                        <td className="py-3.5 px-4 font-mono text-gray-600">{so.customer_po_no}</td>
                        <td className="py-3.5 px-4 font-mono text-gray-500">{so.delivery_date}</td>
                        {canSeeRupees && (
                          <td className="py-3.5 px-4 text-right font-mono font-bold text-gray-900">
                            ₹{Number(so.grand_total || so.total_amount || 0).toLocaleString()}
                          </td>
                        )}
                        <td className="py-3.5 px-4 text-center">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            so.credit_check === 'OK' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'
                          }`}>
                            {so.credit_check || 'OK'}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            so.allocation_status === 'Allocated' ? 'bg-emerald-100 text-emerald-800' : (
                              so.allocation_status === 'Partly allocated' ? 'bg-blue-100 text-blue-800' : 'bg-amber-100 text-amber-800'
                            )
                          }`}>
                            {so.allocation_status || 'Unallocated'}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-800 text-[10px] font-bold">
                            {so.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                          {isSalesManager && so.status === 'Draft' && (
                            <button
                              onClick={() => {
                                try {
                                  approveSalesOrder(soNo, true);
                                  setFeedback({ type: 'success', text: `Sales Order ${soNo} approved & finished stock reserved!` });
                                } catch (err) {
                                  setFeedback({ type: 'error', text: err.message });
                                }
                              }}
                              className="px-2.5 py-1 bg-emerald-700 text-white rounded-full text-[10px] font-bold hover:bg-emerald-800"
                            >
                              Approve & Reserve
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* 3. DISPATCHES TABLE */}
        {activeTab === 'dispatches' && (
          <div className="overflow-x-auto max-h-[600px]">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-gray-50/95 backdrop-blur-xs z-10 border-b border-gray-200">
                <tr className="text-gray-500 uppercase tracking-wider text-[10px]">
                  <th className="py-3.5 px-4 font-bold">Dispatch DC #</th>
                  <th className="py-3.5 px-4 font-bold">SO Reference</th>
                  <th className="py-3.5 px-4 font-bold">Pump Serial</th>
                  <th className="py-3.5 px-4 font-bold">Customer Name</th>
                  <th className="py-3.5 px-4 font-bold">Transporter & Vehicle</th>
                  <th className="py-3.5 px-4 font-bold">Dispatch Date</th>
                  <th className="py-3.5 px-4 font-bold">Status</th>
                  <th className="py-3.5 px-4 text-right font-bold">Timeline</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredDispatches.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="py-8 text-center text-gray-400">No dispatches found.</td>
                  </tr>
                ) : (
                  filteredDispatches.map(d => {
                    const dcNo = d.dispatch_no || d.dcNumber;
                    return (
                      <tr 
                        key={dcNo}
                        onClick={() => { setSelectedRecord({ type: 'dispatch', data: d }); setModalType('detail-view'); }}
                        className="h-[52px] border-b border-gray-100 hover:bg-purple-50/40 transition-colors cursor-pointer"
                      >
                        <td className="py-3.5 px-4 font-mono font-bold text-[#272727]">{dcNo}</td>
                        <td className="py-3.5 px-4 font-mono text-gray-600">{d.so_no || d.soId}</td>
                        <td className="py-3.5 px-4 font-mono font-bold text-blue-700">{d.pump_serial || d.pumpSerialNumber}</td>
                        <td className="py-3.5 px-4 font-semibold text-gray-900">{d.customerName}</td>
                        <td className="py-3.5 px-4 text-gray-600">
                          {d.transporter || d.courierOrDriver} • {d.vehicle_no || d.vehicleNumber}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-gray-500">{d.dispatch_date || d.dispatchDate}</td>
                        <td className="py-3.5 px-4">
                          <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                            {d.status || 'Delivered'}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedRecord({ type: 'dispatch', data: d });
                              setModalType('detail-view');
                            }}
                            className="text-xs font-bold text-purple-700 hover:text-purple-900 inline-flex items-center gap-1"
                          >
                            <span>Milestones</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* 4. INVOICES TABLE */}
        {activeTab === 'invoices' && (
          <div className="overflow-x-auto max-h-[600px]">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-gray-50/95 backdrop-blur-xs z-10 border-b border-gray-200">
                <tr className="text-gray-500 uppercase tracking-wider text-[10px]">
                  <th className="py-3.5 px-4 font-bold">Invoice #</th>
                  <th className="py-3.5 px-4 font-bold">Invoice Date</th>
                  <th className="py-3.5 px-4 font-bold">Dispatch DC #</th>
                  <th className="py-3.5 px-4 font-bold">SO #</th>
                  <th className="py-3.5 px-4 font-bold">Customer Name</th>
                  {canSeeRupees && <th className="py-3.5 px-4 text-right font-bold">Taxable</th>}
                  {canSeeRupees && <th className="py-3.5 px-4 text-right font-bold">Tax (GST)</th>}
                  {canSeeRupees && <th className="py-3.5 px-4 text-right font-bold">Invoice Total</th>}
                  <th className="py-3.5 px-4 text-center font-bold">Due Date</th>
                  <th className="py-3.5 px-4 font-bold">Payment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredInvoices.length === 0 ? (
                  <tr>
                    <td colSpan="10" className="py-8 text-center text-gray-400">No invoices recorded.</td>
                  </tr>
                ) : (
                  filteredInvoices.map(inv => (
                    <tr 
                      key={inv.invoice_no}
                      onClick={() => { setSelectedRecord({ type: 'invoice', data: inv }); setModalType('detail-view'); }}
                      className="h-[52px] border-b border-gray-100 hover:bg-purple-50/40 transition-colors cursor-pointer"
                    >
                      <td className="py-3.5 px-4 font-mono font-bold text-[#272727]">{inv.invoice_no}</td>
                      <td className="py-3.5 px-4 font-mono text-gray-500">{inv.invoice_date}</td>
                      <td className="py-3.5 px-4 font-mono text-blue-700">{inv.dispatch_no}</td>
                      <td className="py-3.5 px-4 font-mono text-gray-600">{inv.so_no}</td>
                      <td className="py-3.5 px-4 font-semibold text-gray-900">{inv.customer_name}</td>
                      {canSeeRupees && <td className="py-3.5 px-4 text-right font-mono">₹{Number(inv.taxable_value || 0).toLocaleString()}</td>}
                      {canSeeRupees && <td className="py-3.5 px-4 text-right font-mono text-gray-500">₹{Number(inv.tax || 0).toLocaleString()}</td>}
                      {canSeeRupees && <td className="py-3.5 px-4 text-right font-mono font-bold text-gray-900">₹{Number(inv.total_amount || 0).toLocaleString()}</td>}
                      <td className="py-3.5 px-4 text-center font-mono text-gray-600">{inv.due_date}</td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          inv.payment_status === 'Paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {inv.payment_status || 'Open'}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* 5. WARRANTY AND CLAIMS TABLE */}
        {activeTab === 'warranty' && (
          <div className="overflow-x-auto max-h-[600px]">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-gray-50/95 backdrop-blur-xs z-10 border-b border-gray-200">
                <tr className="text-gray-500 uppercase tracking-wider text-[10px]">
                  <th className="py-3.5 px-4 font-bold">Claim #</th>
                  <th className="py-3.5 px-4 font-bold">Pump Serial</th>
                  <th className="py-3.5 px-4 font-bold">Customer Name</th>
                  <th className="py-3.5 px-4 font-bold">Warranty Start</th>
                  <th className="py-3.5 px-4 font-bold">Warranty End</th>
                  <th className="py-3.5 px-4 font-bold">Reported Issue</th>
                  <th className="py-3.5 px-4 font-bold">Status</th>
                  <th className="py-3.5 px-4 text-right font-bold">Backward Trace</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredClaims.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="py-8 text-center text-gray-400">No warranty claims open.</td>
                  </tr>
                ) : (
                  filteredClaims.map(cl => (
                    <tr key={cl.claim_no} className="h-[52px] border-b border-gray-100 hover:bg-purple-50/40 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-[#272727]">{cl.claim_no}</td>
                      <td className="py-3.5 px-4 font-mono font-bold text-blue-700">{cl.pump_serial}</td>
                      <td className="py-3.5 px-4 font-semibold text-gray-900">{cl.customer_name}</td>
                      <td className="py-3.5 px-4 font-mono text-gray-500">{cl.warranty_start}</td>
                      <td className="py-3.5 px-4 font-mono font-bold text-emerald-700">{cl.warranty_end}</td>
                      <td className="py-3.5 px-4 text-gray-700 max-w-xs truncate" title={cl.issue}>{cl.issue}</td>
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[10px] font-bold">
                          {cl.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => navigate(`/traceability?serial=${cl.pump_serial}`)}
                          className="px-3 py-1 bg-purple-50 text-purple-700 hover:bg-purple-100 rounded-full font-bold text-[10px] inline-flex items-center gap-1 border border-purple-200"
                        >
                          <Activity className="w-3 h-3" />
                          <span>View Trace</span>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Table Footer with Pagination Controls inside Card */}
        <div className="pt-4 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-500">
          <div className="flex items-center gap-2">
            <span>Rows per page:</span>
            <select className="border border-gray-200 rounded-lg px-2 py-1 text-xs font-semibold bg-white text-gray-700 focus:outline-none focus:ring-1 focus:ring-purple-500">
              <option value="10">10</option>
              <option value="25">25</option>
              <option value="50">50</option>
            </select>
          </div>
          <span className="font-medium text-gray-600">
            Showing 1 to {currentRecords.length} of {currentRecords.length} records
          </span>
          <div className="flex items-center gap-1.5">
            <button disabled className="px-3 py-1.5 rounded-lg border border-gray-200 bg-gray-50 text-gray-400 font-semibold text-xs cursor-not-allowed">
              Previous
            </button>
            <span className="px-2.5 py-1 rounded-lg bg-purple-50 text-purple-700 font-bold text-xs border border-purple-200">
              1
            </span>
            <button disabled className="px-3 py-1.5 rounded-lg border border-gray-200 bg-gray-50 text-gray-400 font-semibold text-xs cursor-not-allowed">
              Next
            </button>
          </div>
        </div>

      </div>

      {/* --- MODALS & FORMS --- */}

      {/* MODAL 1: ADD CUSTOMER */}
      {modalType === 'customer-form' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-7 max-w-xl w-full shadow-2xl border border-gray-100 animate-scaleIn max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-4">
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <Building className="w-5 h-5 text-purple-700" />
                <span>Register Corporate Buyer Account</span>
              </h3>
              <button onClick={() => setModalType(null)} className="text-gray-400 hover:text-black">✕</button>
            </div>

            <form onSubmit={handleSaveCustomer} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Company / Customer Name *</label>
                <input
                  type="text"
                  required
                  value={customerForm.name}
                  onChange={(e) => setCustomerForm({ ...customerForm, name: e.target.value })}
                  placeholder="e.g. Mandya Agri Tech Pvt Ltd"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Contact Person</label>
                  <input
                    type="text"
                    value={customerForm.contact_person}
                    onChange={(e) => setCustomerForm({ ...customerForm, contact_person: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Work Phone</label>
                  <input
                    type="text"
                    value={customerForm.phone}
                    onChange={(e) => setCustomerForm({ ...customerForm, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">GSTIN Number</label>
                  <input
                    type="text"
                    value={customerForm.gstin}
                    onChange={(e) => setCustomerForm({ ...customerForm, gstin: e.target.value })}
                    placeholder="29ABCDE1234F1Z5"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">City / State</label>
                  <input
                    type="text"
                    value={customerForm.city}
                    onChange={(e) => setCustomerForm({ ...customerForm, city: e.target.value })}
                    placeholder="Mandya, Karnataka"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Credit Limit (₹)</label>
                  <input
                    type="number"
                    value={customerForm.credit_limit}
                    onChange={(e) => setCustomerForm({ ...customerForm, credit_limit: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Credit Days</label>
                  <input
                    type="number"
                    value={customerForm.credit_days}
                    onChange={(e) => setCustomerForm({ ...customerForm, credit_days: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-bold"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setModalType(null)}
                  className="px-4 py-2 rounded-full text-xs font-bold text-gray-600 hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-full text-xs font-bold bg-[#272727] text-white hover:bg-black transition-all shadow-md active:scale-95"
                >
                  Register Customer (Draft)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: BOOK SALES ORDER */}
      {modalType === 'so-form' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-7 max-w-2xl w-full shadow-2xl border border-gray-100 animate-scaleIn max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-4">
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#F4442E]" />
                <span>Book Commercial Sales Order (SO)</span>
              </h3>
              <button onClick={() => setModalType(null)} className="text-gray-400 hover:text-black">✕</button>
            </div>

            <form onSubmit={handleSaveSO} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Select Customer Account *</label>
                  <select
                    value={soForm.customer_code}
                    onChange={(e) => setSoForm({ ...soForm, customer_code: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-bold"
                  >
                    {customers.map(c => (
                      <option key={c.customer_code} value={c.customer_code}>
                        {c.customer_code} • {c.name} ({c.status})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Customer PO Number *</label>
                  <input
                    type="text"
                    required
                    value={soForm.customer_po_no}
                    onChange={(e) => setSoForm({ ...soForm, customer_po_no: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-mono font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Pump Model *</label>
                  <input
                    type="text"
                    required
                    value={soForm.productModel}
                    onChange={(e) => setSoForm({ ...soForm, productModel: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Ordered Qty (Nos) *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={soForm.orderedQuantity}
                    onChange={(e) => setSoForm({ ...soForm, orderedQuantity: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Price per Unit (₹) *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={soForm.pricePerUnit}
                    onChange={(e) => setSoForm({ ...soForm, pricePerUnit: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-mono font-bold"
                  />
                </div>
              </div>

              <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Total Commitment</span>
                  <span className="text-xs text-gray-600">Base: ₹{(soForm.orderedQuantity * soForm.pricePerUnit).toLocaleString()} + GST @ 18%</span>
                </div>
                <div className="text-right font-mono font-bold text-base text-gray-900">
                  ₹{Math.round(soForm.orderedQuantity * soForm.pricePerUnit * 1.18).toLocaleString()}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setModalType(null)}
                  className="px-4 py-2 rounded-full text-xs font-bold text-gray-600 hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-full text-xs font-bold bg-[#F4442E] text-white hover:bg-[#E03A25] transition-all shadow-md active:scale-95"
                >
                  Submit Order for Approval
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: SCAN TO PACK (DISPATCH) */}
      {modalType === 'dispatch-pack' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-7 max-w-xl w-full shadow-2xl border border-gray-100 animate-scaleIn">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-4">
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <Truck className="w-5 h-5 text-purple-700" />
                <span>Scan-to-Pack Dispatch Gate Pass</span>
              </h3>
              <button onClick={() => setModalType(null)} className="text-gray-400 hover:text-black">✕</button>
            </div>

            <form onSubmit={handleConfirmDispatch} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Scan / Enter Finished Pump Serial *</label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={packForm.pumpSerialNumber}
                    onChange={(e) => {
                      setPackForm({ ...packForm, pumpSerialNumber: e.target.value.trim() });
                      setPackError('');
                    }}
                    onBlur={(e) => handleScanPumpSerial(e.target.value.trim())}
                    placeholder="e.g. PUMP-26-00125 or SP5-1042"
                    className={`w-full px-4 py-2.5 rounded-xl border font-mono font-bold text-xs focus:outline-none ${
                      packError ? 'border-rose-500 bg-rose-50/50 text-rose-900' : 'border-gray-200 bg-gray-50'
                    }`}
                  />
                </div>
                {packError && (
                  <p className="text-[11px] font-bold text-rose-600 mt-1 flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>{packError}</span>
                  </p>
                )}
                <p className="text-[10px] text-gray-400 mt-1">
                  Enforces PASS & Ready finished-stock verification. Non-PASS or unreserved serials are strictly refused.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Transporter</label>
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

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setModalType(null)}
                  className="px-4 py-2 rounded-full text-xs font-bold text-gray-600 hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={Boolean(packError)}
                  className="px-6 py-2 rounded-full text-xs font-bold bg-[#272727] text-white hover:bg-black transition-all shadow-md active:scale-95 disabled:opacity-50"
                >
                  Confirm Pack & Issue DC
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: LOG WARRANTY CLAIM */}
      {modalType === 'claim-form' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-7 max-w-xl w-full shadow-2xl border border-gray-100 animate-scaleIn">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-4">
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-700" />
                <span>Log Pump Warranty RMA Claim</span>
              </h3>
              <button onClick={() => setModalType(null)} className="text-gray-400 hover:text-black">✕</button>
            </div>

            <form onSubmit={handleSaveClaim} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Dispatched Pump Serial *</label>
                <input
                  type="text"
                  required
                  value={claimForm.pump_serial}
                  onChange={(e) => setClaimForm({ ...claimForm, pump_serial: e.target.value })}
                  placeholder="e.g. PUMP-26-00125"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-mono font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Reported Customer Issue *</label>
                <textarea
                  rows="3"
                  required
                  value={claimForm.issue}
                  onChange={(e) => setClaimForm({ ...claimForm, issue: e.target.value })}
                  placeholder="Describe field observation..."
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setModalType(null)}
                  className="px-4 py-2 rounded-full text-xs font-bold text-gray-600 hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-full text-xs font-bold bg-[#272727] text-white hover:bg-black transition-all shadow-md active:scale-95"
                >
                  Validate Warranty & Register Claim
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 5: RECORD DETAIL INSPECTION DRAWER */}
      {modalType === 'detail-view' && selectedRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-7 max-w-xl w-full shadow-2xl border border-gray-100 animate-scaleIn max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-4">
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <span>Record Specification & Audit Trail</span>
              </h3>
              <button onClick={() => setModalType(null)} className="text-gray-400 hover:text-black">✕</button>
            </div>

            <div className="space-y-3">
              <pre className="p-4 bg-gray-50 rounded-2xl text-[11px] font-mono overflow-x-auto text-gray-800 border border-gray-200">
                {JSON.stringify(selectedRecord.data, null, 2)}
              </pre>
            </div>

            <div className="flex justify-end pt-4 border-t border-gray-100 mt-4">
              <button
                onClick={() => setModalType(null)}
                className="px-5 py-2 rounded-full text-xs font-bold bg-gray-100 text-gray-800 hover:bg-gray-200"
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
