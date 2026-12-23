import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  LayoutGrid,
  ShieldCheck,
  Boxes,
  Layers,
  Check,
  X,
  Eye,
  Clock,
  CheckCircle2,
  XCircle,
  Search,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Factory,
  ShoppingCart,
  Package,
  Truck,
  FileText,
  QrCode,
  Info,
  AlertTriangle,
  BarChart3,
  Edit3,
  Trash2,
  RotateCcw,
  FileCheck,
  Calendar
} from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { StatusBadge } from '../common/StatusBadge';
import PaginationBar from '../common/PaginationBar';

const ITEM_OPTIONAL_LABELS = {
  drawingNumber: 'Drawing No',
  drawingRevision: 'Drawing Revision',
  technicalSpecification: 'Specification',
  materialGroup: 'Material Group',
  revisionDate: 'Revision Date',
  purchaseUom: 'Purchase UOM',
  leadTimeDays: 'Lead Time (Days)',
  preferredSupplier: 'Preferred Supplier',
  supplierTransitDays: 'Supplier Transit (Days)',
  receivingInspectionDays: 'GR + IQC Processing (Days)',
  moq: 'Minimum Order Qty (MOQ)',
  orderMultiple: 'Order Multiple / Rounding',
  maxOrderQty: 'Max Order Qty (0 = Unlimited)',
  purchasePrice: 'Purchase Price (₹)',
  priceUnit: 'Price Unit',
  purchasingGroup: 'Purchasing Group',
  paymentTerms: 'Payment Terms',
  incoterms: 'Incoterms',
  minimumStock: 'Minimum Stock',
  maximumStock: 'Maximum Stock',
  reorderLevel: 'Reorder Level',
  defaultRack: 'Default Rack',
  defaultBin: 'Default Bin / Location',
  expiryHandling: 'Expiry / Issue Policy',
  markingRequired: 'Marking Required',
  barcodeFormat: 'Barcode / QR Format',
  lotBatchRequired: 'Lot / Batch Required',
  incomingQcRequired: 'Incoming QC Required',
  criticalPart: 'Critical Part (Yes/No)',
  standardCost: 'Standard Cost (₹)',
  shelfLifeDays: 'Shelf Life (Days)',
  warrantyMonths: 'Warranty (Months)',
  additionalRemarks: 'Additional Remarks'
};

export const CeoPortal = (sharedProps) => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || 'item-approvals';

  const [activeNav, setActiveNav] = useState(initialTab === 'overview' ? 'item-approvals' : initialTab);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [openGroups, setOpenGroups] = useState({
    approvals: true,
    registers: true,
    departments: false
  });

  // Filters & Pagination
  const [itemStatusFilter, setItemStatusFilter] = useState('PENDING_APPROVAL');
  const [bomStatusFilter, setBomStatusFilter] = useState('PENDING_APPROVAL');
  const [salesStatusFilter, setSalesStatusFilter] = useState('PENDING_APPROVAL');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Modals & Feedback
  const [feedback, setFeedback] = useState(null);
  const [viewItem, setViewItem] = useState(null);
  const [viewBom, setViewBom] = useState(null);
  const [viewSo, setViewSo] = useState(null);
  const [editItemModal, setEditItemModal] = useState(null);
  const [editBomModal, setEditBomModal] = useState(null);
  const [editSoModal, setEditSoModal] = useState(null);
  const [rejectModal, setRejectModal] = useState(null); // { type: 'item' | 'bom' | 'so', id, code }
  const [rejectReason, setRejectReason] = useState('');

  useEffect(() => {
    const t = searchParams.get('tab');
    if (t && t !== 'overview') {
      setActiveNav(t);
      if (t === 'items-approved') setItemStatusFilter('APPROVED');
      else if (t === 'item-approvals') setItemStatusFilter('PENDING_APPROVAL');
      if (t === 'boms-approved') setBomStatusFilter('APPROVED');
      else if (t === 'bom-approvals') setBomStatusFilter('PENDING_APPROVAL');
      if (t === 'sales-all') setSalesStatusFilter('ALL');
      else if (t === 'sales-approvals') setSalesStatusFilter('PENDING_APPROVAL');
    }
  }, [searchParams]);

  // Store state & actions
  const activeRole = useErpStore((s) => s.activeRole);
  const currentEmployee = useErpStore((s) => s.currentEmployee);
  const items = useErpStore((s) => s.items) || [];
  const deletedItems = useErpStore((s) => s.deletedItems) || [];
  const boms = useErpStore((s) => s.boms) || [];
  const deletedBoms = useErpStore((s) => s.deletedBoms) || [];
  const vendors = useErpStore((s) => s.vendors) || [];
  const purchaseRequisitions = useErpStore((s) => s.purchaseRequisitions) || [];
  const purchaseOrders = useErpStore((s) => s.purchaseOrders) || [];
  const deletedPurchaseOrders = useErpStore((s) => s.deletedPurchaseOrders) || [];
  const manufacturingOrders = useErpStore((s) => s.manufacturingOrders) || [];
  const salesOrders = useErpStore((s) => s.salesOrders) || [];
  const oaForecasts = useErpStore((s) => s.oaForecasts) || [];
  const finishedGoods = useErpStore((s) => s.finishedGoods) || [];
  const batchBuckets = useErpStore((s) => s.batchBuckets) || [];
  const grns = useErpStore((s) => s.grns) || [];
  const okstReleases = useErpStore((s) => s.okstReleases) || [];
  const rjstRecords = useErpStore((s) => s.rjstRecords) || [];
  const jobWorkDispatches = useErpStore((s) => s.jobWorkDispatches) || [];
  const deletedSalesOrders = useErpStore((s) => s.deletedSalesOrders) || [];

  const approveItem = useErpStore((s) => s.approveItem);
  const rejectItem = useErpStore((s) => s.rejectItem);
  const updateItem = useErpStore((s) => s.updateItem);
  const deleteItem = useErpStore((s) => s.deleteItem);
  const restoreItem = useErpStore((s) => s.restoreItem);
  const approveBOM = useErpStore((s) => s.approveBOM);
  const rejectBOM = useErpStore((s) => s.rejectBOM);
  const updateBOM = useErpStore((s) => s.updateBOM);
  const deleteBOM = useErpStore((s) => s.deleteBOM);
  const restoreBOM = useErpStore((s) => s.restoreBOM);
  const approveVendor = useErpStore((s) => s.approveVendor);
  const rejectVendor = useErpStore((s) => s.rejectVendor);
  const [vendorStatusFilter, setVendorStatusFilter] = useState('PENDING_APPROVAL');
  const approvePO = useErpStore((s) => s.approvePO);
  const rejectPO = useErpStore((s) => s.rejectPO);
  const updatePO = useErpStore((s) => s.updatePO);
  const deletePO = useErpStore((s) => s.deletePO);
  const restorePO = useErpStore((s) => s.restorePO);
  const [poStatusFilter, setPoStatusFilter] = useState('PENDING_APPROVAL');
  const [viewPo, setViewPo] = useState(null);
  const [editPoModal, setEditPoModal] = useState(null);
  const approveManufacturingOrder = useErpStore((s) => s.approveManufacturingOrder);
  const approveSalesOrder = useErpStore((s) => s.approveSalesOrder);
  const rejectSalesOrder = useErpStore((s) => s.rejectSalesOrder);
  const updateSalesOrder = useErpStore((s) => s.updateSalesOrder);
  const deleteSalesOrder = useErpStore((s) => s.deleteSalesOrder);
  const restoreSalesOrder = useErpStore((s) => s.restoreSalesOrder);
  const approveOaForecast = useErpStore((s) => s.approveOaForecast);
  const rejectOaForecast = useErpStore((s) => s.rejectOaForecast);
  const ceoSaveOaForecastDate = useErpStore((s) => s.ceoSaveOaForecastDate);
  const [forecastFilter, setForecastFilter] = useState('PENDING_CEO_APPROVAL');
  const [editFcDateModal, setEditFcDateModal] = useState(null);

  const canApprove = activeRole === 'CEO' || activeRole === 'MANAGEMENT';

  const selectNav = (tabId) => {
    setActiveNav(tabId);
    setCurrentPage(1);
    setSearchQuery('');
    if (tabId === 'item-approvals') setItemStatusFilter('PENDING_APPROVAL');
    if (tabId === 'items-approved') setItemStatusFilter('APPROVED');
    if (tabId === 'bom-approvals') setBomStatusFilter('PENDING_APPROVAL');
    if (tabId === 'boms-approved') setBomStatusFilter('APPROVED');
    if (tabId === 'sales-approvals') setSalesStatusFilter('PENDING_APPROVAL');
    if (tabId === 'sales-all') setSalesStatusFilter('ALL');
    if (tabId === 'po-approvals') setPoStatusFilter('PENDING_APPROVAL');
    if (tabId === 'pos-all') setPoStatusFilter('ALL');
    if (tabId === 'vendor-approvals') setVendorStatusFilter('PENDING_APPROVAL');
    setSearchParams({ tab: tabId });
  };

  // Pending counters
  const pendingItems = useMemo(
    () => items.filter((i) => String(i.status || '').toUpperCase() === 'PENDING_APPROVAL'),
    [items]
  );
  const pendingBoms = useMemo(
    () => boms.filter((b) => String(b.status || '').toUpperCase() === 'PENDING_APPROVAL'),
    [boms]
  );
  const pendingVendors = useMemo(
    () => vendors.filter((v) => String(v.status || '').toUpperCase() === 'PENDING_APPROVAL'),
    [vendors]
  );
  const pendingPRs = useMemo(
    () => purchaseRequisitions.filter((p) => String(p.status || '').toUpperCase() === 'PENDING_APPROVAL'),
    [purchaseRequisitions]
  );
  const pendingPOs = useMemo(
    () => purchaseOrders.filter((p) => String(p.status || '').toUpperCase() === 'PENDING_APPROVAL'),
    [purchaseOrders]
  );
  const pendingMOs = useMemo(
    () => manufacturingOrders.filter((m) => String(m.status || '').toUpperCase() === 'PENDING_APPROVAL'),
    [manufacturingOrders]
  );
  const pendingSOs = useMemo(
    () => salesOrders.filter((s) => ['DRAFT', 'PENDING_APPROVAL', 'PENDING APPROVAL'].includes(String(s.status || '').toUpperCase())),
    [salesOrders]
  );
  const pendingForecastOas = useMemo(() => {
    const oaPending = salesOrders
      .filter((s) => String(s.forecastStatus || '').toUpperCase() === 'PENDING_CEO_APPROVAL')
      .map((s) => s.oa_no || s.oaNumber || s.so_no);
    const fcPending = [...new Set(
      oaForecasts
        .filter((f) => (f.entryType === 'FORECAST' || String(f.oaNo || '').startsWith('FC-')) && String(f.approvalStatus || f.status || '').toUpperCase() === 'PENDING_CEO_APPROVAL')
        .map((f) => f.oaNo)
    )];
    return [...new Set([...oaPending, ...fcPending])];
  }, [salesOrders, oaForecasts]);

  const totalDeptPending = pendingVendors.length + pendingPOs.length + pendingMOs.length + pendingSOs.length + pendingForecastOas.length;

  // Filtered Item list
  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const st = String(item.status || 'APPROVED').toUpperCase();
      if (itemStatusFilter !== 'ALL' && st !== itemStatusFilter) return false;
      if (!q) return true;
      return (
        String(item.code || item.item_code || '').toLowerCase().includes(q) ||
        String(item.name || item.item_name || '').toLowerCase().includes(q) ||
        String(item.category || '').toLowerCase().includes(q) ||
        String(item.type || '').toLowerCase().includes(q)
      );
    });
  }, [items, itemStatusFilter, searchQuery]);

  // Filtered BOM list
  const filteredBoms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return boms.filter((bom) => {
      const st = String(bom.status || 'APPROVED').toUpperCase();
      if (bomStatusFilter !== 'ALL' && st !== bomStatusFilter) return false;
      if (!q) return true;
      return (
        String(bom.bomNumber || bom.id || '').toLowerCase().includes(q) ||
        String(bom.parentItemCode || bom.productModel || '').toLowerCase().includes(q) ||
        String(bom.description || '').toLowerCase().includes(q)
      );
    });
  }, [boms, bomStatusFilter, searchQuery]);

  // Filtered Sales Orders & OA list
  const filteredSalesOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return salesOrders.filter((so) => {
      const st = String(so.status || 'Draft').toUpperCase();
      if (salesStatusFilter === 'PENDING_APPROVAL') {
        if (!['DRAFT', 'PENDING_APPROVAL', 'PENDING APPROVAL'].includes(st)) return false;
      } else if (salesStatusFilter === 'APPROVED') {
        if (!['CONFIRMED', 'APPROVED', 'COMPLETED', 'FULFILLED'].includes(st)) return false;
      } else if (salesStatusFilter === 'REJECTED') {
        if (st !== 'REJECTED') return false;
      }
      if (!q) return true;
      return (
        String(so.so_no || so.soNumber || '').toLowerCase().includes(q) ||
        String(so.oa_no || so.oaNumber || '').toLowerCase().includes(q) ||
        String(so.customerName || so.customer_name || '').toLowerCase().includes(q) ||
        String(so.customer_po_no || '').toLowerCase().includes(q) ||
        String(so.productModel || '').toLowerCase().includes(q)
      );
    });
  }, [salesOrders, salesStatusFilter, searchQuery]);

  // Handlers
  const handleApproveSo = (so) => {
    if (!canApprove) {
      setFeedback({ type: 'error', message: 'Only CEO / Management Approver can approve Sales Orders & Issue OAs.' });
      return;
    }
    try {
      const soNo = so.so_no || so.soNumber || so.id;
      approveSalesOrder(soNo, true);
      const oaNo = so.oa_no || so.oaNumber || (soNo ? String(soNo).replace(/^SO-/, 'OA-') : 'OA');
      setFeedback({ type: 'success', message: `Sales Order ${soNo} approved and Order Acknowledgement ${oaNo} issued by CEO!` });
      if (viewSo && (viewSo.so_no === so.so_no || viewSo.id === so.id)) {
        setViewSo({
          ...viewSo,
          status: 'Confirmed',
          oa_status: 'Acknowledged (CEO Approved)',
          approved_by: currentEmployee?.name || 'Executive Management (CEO)'
        });
      }
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Unable to approve Sales Order & OA.' });
    }
  };
  const handleApproveItem = (item) => {
    if (!canApprove) {
      setFeedback({ type: 'error', message: 'Only CEO / Management Approver can approve Items.' });
      return;
    }
    try {
      approveItem(item.id || item.code, currentEmployee, 'Approved by Management / CEO');
      setFeedback({ type: 'success', message: `Item ${item.code || item.item_code} approved and released to Purchase, Stores & MRP.` });
      if (viewItem && (viewItem.id === item.id || viewItem.code === item.code)) {
        setViewItem({ ...viewItem, status: 'APPROVED', approvedBy: currentEmployee?.name || 'Executive Management (CEO)' });
      }
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Unable to approve item.' });
    }
  };

  const handleApproveBom = (bom) => {
    if (!canApprove) {
      setFeedback({ type: 'error', message: 'Only CEO / Management Approver can approve BOMs.' });
      return;
    }
    try {
      approveBOM(bom.id || bom.bomNumber, currentEmployee, 'Approved by Management / CEO');
      setFeedback({ type: 'success', message: `BOM ${bom.bomNumber} approved and released for Production & MRP explosion.` });
      if (viewBom && (viewBom.id === bom.id || viewBom.bomNumber === bom.bomNumber)) {
        setViewBom({ ...viewBom, status: 'APPROVED', approvedBy: currentEmployee?.name || 'Executive Management (CEO)' });
      }
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Unable to approve BOM.' });
    }
  };

  const handleConfirmReject = () => {
    if (!rejectModal) return;
    if (!rejectReason.trim()) {
      setFeedback({ type: 'error', message: 'Rejection reason is required.' });
      return;
    }
    try {
      if (rejectModal.type === 'item') {
        rejectItem(rejectModal.id, currentEmployee, rejectReason.trim());
        setFeedback({ type: 'info', message: `Item ${rejectModal.code} returned to Engineering Staff with CEO remarks.` });
      } else if (rejectModal.type === 'so') {
        rejectSalesOrder(rejectModal.id, rejectReason.trim());
        setFeedback({ type: 'info', message: `Sales Order & OA (${rejectModal.code}) rejected and returned to Sales Staff with CEO remarks.` });
      } else if (rejectModal.type === 'forecast') {
        rejectOaForecast(rejectModal.id, rejectReason.trim());
        setFeedback({ type: 'info', message: `Forecast Projection (${rejectModal.code}) rejected and returned to Sales Staff with CEO remarks.` });
      } else if (rejectModal.type === 'po') {
        rejectPO(rejectModal.id, currentEmployee, rejectReason.trim());
        setFeedback({ type: 'info', message: `Purchase Order ${rejectModal.code} rejected and returned to Purchase Staff with CEO remarks.` });
      } else if (rejectModal.type === 'vendor') {
        rejectVendor(rejectModal.id, currentEmployee, rejectReason.trim());
        setFeedback({ type: 'info', message: `Vendor ${rejectModal.code} rejected and returned to Purchase Staff with CEO remarks.` });
      } else {
        rejectBOM(rejectModal.id, currentEmployee, rejectReason.trim());
        setFeedback({ type: 'info', message: `BOM ${rejectModal.code} returned to Engineering Staff with CEO remarks.` });
      }
      setRejectModal(null);
      setRejectReason('');
      setViewItem(null);
      setViewBom(null);
      setViewSo(null);
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Unable to reject record.' });
    }
  };

  const isItemsView = activeNav === 'item-approvals' || activeNav === 'items-approved';
  const isBomsView = activeNav === 'bom-approvals' || activeNav === 'boms-approved';
  const isSalesView = activeNav === 'sales-approvals' || activeNav === 'sales-all';
  const paginatedItems = filteredItems.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const paginatedBoms = filteredBoms.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const paginatedSalesOrders = filteredSalesOrders.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div className="min-h-[calc(100vh-4rem)] w-full flex p-3 sm:p-5 gap-4 sm:gap-5 bg-gradient-to-br from-[#F8FAFC] via-[#F1F4F9] to-[#EAEFF8]">
      {/* ================================================================= */}
      {/* CEO PORTAL LEFT SIDEBAR NAVIGATION                                */}
      {/* ================================================================= */}
      <aside
        className={`${
          isSidebarOpen ? 'w-64' : 'w-20'
        } shrink-0 bg-white/95 backdrop-blur-md border border-[#E5E7EB] rounded-[28px] shadow-finsera flex flex-col transition-all duration-300 overflow-hidden self-start sticky top-20 max-h-[calc(100vh-6rem)]`}
      >
        {/* Sidebar Header */}
        <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-purple-50/70 to-indigo-50/50">
          <div className={`flex items-center gap-2.5 overflow-hidden ${!isSidebarOpen ? 'justify-center w-full' : ''}`}>
            <div className="w-9 h-9 rounded-2xl bg-[#272727] text-white flex items-center justify-center font-black text-xs shrink-0 shadow-xs">
              CEO
            </div>
            {isSidebarOpen && (
              <div className="truncate">
                <span className="text-xs font-black text-gray-900 block truncate">CEO Portal</span>
                <span className="text-[10px] font-semibold text-purple-700 block truncate">
                  {canApprove ? 'Full Approval & Governance' : 'Executive Access'}
                </span>
              </div>
            )}
          </div>
          {isSidebarOpen && (
            <button
              type="button"
              onClick={() => setIsSidebarOpen(false)}
              title="Collapse sidebar"
              className="p-1.5 rounded-xl text-gray-400 hover:text-gray-900 hover:bg-gray-100 cursor-pointer shrink-0"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}
        </div>

        {!isSidebarOpen && (
          <button
            type="button"
            onClick={() => setIsSidebarOpen(true)}
            title="Expand sidebar"
            className="mx-auto mt-2 p-1.5 rounded-xl text-gray-400 hover:text-gray-900 hover:bg-gray-100 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        )}

        {/* Sidebar Links */}
        <div className="p-3 flex-1 overflow-y-auto space-y-4">
          {/* 1. CEO Approvals (Item Master, BOM & Department Sign-off) */}
          <div className="space-y-1">
            {isSidebarOpen ? (
              <button
                type="button"
                onClick={() => setOpenGroups((p) => ({ ...p, approvals: !p.approvals }))}
                className="w-full flex items-center justify-between px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-700 hover:text-amber-900 cursor-pointer"
              >
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>CEO Approvals</span>
                </span>
                <div className="flex items-center gap-1">
                  {(pendingItems.length + pendingBoms.length + pendingSOs.length) > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[9px] font-black">
                      {pendingItems.length + pendingBoms.length + pendingSOs.length}
                    </span>
                  )}
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${openGroups.approvals ? 'rotate-180' : ''}`} />
                </div>
              </button>
            ) : null}

            {(openGroups.approvals || !isSidebarOpen) && (
              <div className={isSidebarOpen ? 'space-y-1 pl-2 border-l-2 border-amber-200/80 ml-3' : 'space-y-1'}>
                <button
                  type="button"
                  onClick={() => selectNav('item-approvals')}
                  title="Item Master Approvals"
                  className={`w-full flex items-center ${isSidebarOpen ? 'justify-between px-3' : 'justify-center px-2'} py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    activeNav === 'item-approvals'
                      ? 'bg-amber-100 text-amber-950 font-bold shadow-2xs'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <Boxes className="w-3.5 h-3.5 text-purple-700 shrink-0" />
                    {isSidebarOpen && <span className="truncate">Item Approvals</span>}
                  </span>
                  {isSidebarOpen && (
                    <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${pendingItems.length > 0 ? 'bg-amber-200 text-amber-900' : 'bg-gray-100 text-gray-500'}`}>
                      {pendingItems.length}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => selectNav('bom-approvals')}
                  title="BOM Approvals"
                  className={`w-full flex items-center ${isSidebarOpen ? 'justify-between px-3' : 'justify-center px-2'} py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    activeNav === 'bom-approvals'
                      ? 'bg-amber-100 text-amber-950 font-bold shadow-2xs'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <Layers className="w-3.5 h-3.5 text-indigo-700 shrink-0" />
                    {isSidebarOpen && <span className="truncate">BOM Approvals</span>}
                  </span>
                  {isSidebarOpen && (
                    <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${pendingBoms.length > 0 ? 'bg-amber-200 text-amber-900' : 'bg-gray-100 text-gray-500'}`}>
                      {pendingBoms.length}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => selectNav('sales-approvals')}
                  title="Sales Order & OA Approvals"
                  className={`w-full flex items-center ${isSidebarOpen ? 'justify-between px-3' : 'justify-center px-2'} py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    activeNav === 'sales-approvals'
                      ? 'bg-amber-100 text-amber-950 font-bold shadow-2xs'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <FileCheck className="w-3.5 h-3.5 text-violet-700 shrink-0" />
                    {isSidebarOpen && <span className="truncate">Sales Order &amp; OA</span>}
                  </span>
                  {isSidebarOpen && (
                    <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${pendingSOs.length > 0 ? 'bg-amber-200 text-amber-900' : 'bg-gray-100 text-gray-500'}`}>
                      {pendingSOs.length}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => selectNav('forecast-approvals')}
                  title="Sale Order Forecast Projections"
                  className={`w-full flex items-center ${isSidebarOpen ? 'justify-between px-3' : 'justify-center px-2'} py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    activeNav === 'forecast-approvals'
                      ? 'bg-amber-100 text-amber-950 font-bold shadow-2xs'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <Calendar className="w-3.5 h-3.5 text-purple-700 shrink-0" />
                    {isSidebarOpen && <span className="truncate">Forecast Projections</span>}
                  </span>
                  {isSidebarOpen && (
                    <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${pendingForecastOas.length > 0 ? 'bg-amber-200 text-amber-900' : 'bg-gray-100 text-gray-500'}`}>
                      {pendingForecastOas.length}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => selectNav('po-approvals')}
                  title="Purchase Order Approvals"
                  className={`w-full flex items-center ${isSidebarOpen ? 'justify-between px-3' : 'justify-center px-2'} py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    activeNav === 'po-approvals' || activeNav === 'pos-all'
                      ? 'bg-amber-100 text-amber-950 font-bold shadow-2xs'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <ShoppingCart className="w-3.5 h-3.5 text-blue-700 shrink-0" />
                    {isSidebarOpen && <span className="truncate">Purchase Orders (PO)</span>}
                  </span>
                  {isSidebarOpen && (
                    <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${pendingPOs.length > 0 ? 'bg-amber-200 text-amber-900' : 'bg-gray-100 text-gray-500'}`}>
                      {pendingPOs.length}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => selectNav('vendor-approvals')}
                  title="Vendor Master Approvals"
                  className={`w-full flex items-center ${isSidebarOpen ? 'justify-between px-3' : 'justify-center px-2'} py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    activeNav === 'vendor-approvals'
                      ? 'bg-amber-100 text-amber-950 font-bold shadow-2xs'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <Truck className="w-3.5 h-3.5 text-teal-700 shrink-0" />
                    {isSidebarOpen && <span className="truncate">Vendors / Partners</span>}
                  </span>
                  {isSidebarOpen && (
                    <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${pendingVendors.length > 0 ? 'bg-amber-200 text-amber-900' : 'bg-gray-100 text-gray-500'}`}>
                      {pendingVendors.length}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => selectNav('dept-approvals')}
                  title="Departmental Approvals"
                  className={`w-full flex items-center ${isSidebarOpen ? 'justify-between px-3' : 'justify-center px-2'} py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    activeNav === 'dept-approvals'
                      ? 'bg-amber-100 text-amber-950 font-bold shadow-2xs'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    {isSidebarOpen && <span className="truncate">All Dept Sign-offs</span>}
                  </span>
                  {isSidebarOpen && (
                    <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${totalDeptPending > 0 ? 'bg-blue-100 text-blue-900' : 'bg-gray-100 text-gray-500'}`}>
                      {totalDeptPending}
                    </span>
                  )}
                </button>
              </div>
            )}
          </div>

          {/* 3. Engineering Master Registers */}
          <div className="space-y-1">
            {isSidebarOpen && (
              <button
                type="button"
                onClick={() => setOpenGroups((p) => ({ ...p, registers: !p.registers }))}
                className="w-full flex items-center justify-between px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-500 hover:text-gray-800 cursor-pointer"
              >
                <span>Engineering Master</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${openGroups.registers ? 'rotate-180' : ''}`} />
              </button>
            )}
            {(openGroups.registers || !isSidebarOpen) && (
              <div className={isSidebarOpen ? 'space-y-1 pl-2 border-l-2 border-gray-200 ml-3' : 'space-y-1'}>
                <button
                  type="button"
                  onClick={() => selectNav('items-approved')}
                  title="Approved Item Master"
                  className={`w-full flex items-center ${isSidebarOpen ? 'justify-between px-3' : 'justify-center px-2'} py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    activeNav === 'items-approved' ? 'bg-purple-50 text-purple-900 font-bold' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <Boxes className="w-3.5 h-3.5 text-gray-500 shrink-0" />
                    {isSidebarOpen && <span>All Items ({items.length})</span>}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => selectNav('boms-approved')}
                  title="Approved BOM Register"
                  className={`w-full flex items-center ${isSidebarOpen ? 'justify-between px-3' : 'justify-center px-2'} py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    activeNav === 'boms-approved' ? 'bg-purple-50 text-purple-900 font-bold' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <Layers className="w-3.5 h-3.5 text-gray-500 shrink-0" />
                    {isSidebarOpen && <span>All BOMs ({boms.length})</span>}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => selectNav('sales-all')}
                  title="All Sales Orders & OAs"
                  className={`w-full flex items-center ${isSidebarOpen ? 'justify-between px-3' : 'justify-center px-2'} py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    activeNav === 'sales-all' ? 'bg-purple-50 text-purple-900 font-bold' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <FileCheck className="w-3.5 h-3.5 text-gray-500 shrink-0" />
                    {isSidebarOpen && <span>All SO &amp; OAs ({salesOrders.length})</span>}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => selectNav('stores-jobwork')}
                  title="Stores Receipt & Job Work Custody"
                  className={`w-full flex items-center ${isSidebarOpen ? 'justify-between px-3' : 'justify-center px-2'} py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    activeNav === 'stores-jobwork' ? 'bg-teal-50 text-teal-900 font-bold' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <Truck className="w-3.5 h-3.5 text-teal-700 shrink-0" />
                    {isSidebarOpen && <span>Stores &amp; Job Work ({jobWorkDispatches.length})</span>}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => selectNav('deleted-archive')}
                  title="Deleted Archive"
                  className={`w-full flex items-center ${isSidebarOpen ? 'justify-between px-3' : 'justify-center px-2'} py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    activeNav === 'deleted-archive' ? 'bg-rose-50 text-rose-900 font-bold' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <Trash2 className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                    {isSidebarOpen && <span>Deleted Archive ({deletedItems.length + deletedBoms.length + deletedSalesOrders.length + deletedPurchaseOrders.length})</span>}
                  </span>
                </button>
              </div>
            )}
          </div>

          {/* 4. Department Portals */}
          <div className="space-y-1">
            {isSidebarOpen && (
              <button
                type="button"
                onClick={() => setOpenGroups((p) => ({ ...p, departments: !p.departments }))}
                className="w-full flex items-center justify-between px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-500 hover:text-gray-800 cursor-pointer"
              >
                <span>Departments</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${openGroups.departments ? 'rotate-180' : ''}`} />
              </button>
            )}
            {openGroups.departments && isSidebarOpen && (
              <div className="space-y-1 pl-2 border-l-2 border-gray-200 ml-3">
                {[
                  { label: 'Management KPI Dashboard', path: '/management', icon: LayoutGrid },
                  { label: 'Engineering Staff View', path: '/engineering', icon: Boxes },
                  { label: 'Production & MRP', path: '/production?tab=mrp_dashboard', icon: Factory },
                  { label: 'Purchase & Vendors', path: '/procurement', icon: ShoppingCart },
                  { label: 'Stores & Inventory', path: '/inventory', icon: Package },
                  { label: 'Sales & OA Portal', path: '/sales?tab=orders', icon: FileCheck },
                  { label: 'Accountability & Audit', path: '/accountability', icon: BarChart3 }
                ].map((d) => {
                  const Icon = d.icon;
                  return (
                    <button
                      key={d.path}
                      type="button"
                      onClick={() => navigate(d.path)}
                      className="w-full flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900 cursor-pointer text-left"
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{d.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* ================================================================= */}
      {/* RIGHT MAIN CONTENT AREA                                           */}
      {/* ================================================================= */}
      <div className="flex-1 min-w-0 space-y-5">
        {feedback && (
          <div
            className={`p-3.5 rounded-2xl border flex items-center justify-between text-xs font-semibold shadow-2xs ${
              feedback.type === 'error'
                ? 'bg-rose-50 text-rose-800 border-rose-200'
                : feedback.type === 'info'
                  ? 'bg-blue-50 text-blue-800 border-blue-200'
                  : 'bg-emerald-50 text-emerald-800 border-emerald-200'
            }`}
          >
            <span>{feedback.message}</span>
            <button type="button" onClick={() => setFeedback(null)} className="p-1 hover:opacity-70 cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* ITEM MASTER APPROVALS & REGISTER */}
        {isItemsView && (
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-5 sm:p-6 shadow-finsera space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-gray-100">
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-gray-900">
                  {activeNav === 'item-approvals' ? 'CEO Item Master Approval Queue' : 'Engineering Item Master Register'}
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Verify specifications, traceability rules, and optional details submitted by Engineering Staff before approving for production &amp; MRP.
                </p>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {[
                  { id: 'PENDING_APPROVAL', label: `Pending CEO (${pendingItems.length})` },
                  { id: 'APPROVED', label: `Approved (${items.filter((i) => String(i.status || 'APPROVED').toUpperCase() === 'APPROVED').length})` },
                  { id: 'REJECTED', label: `Rejected (${items.filter((i) => String(i.status || '').toUpperCase() === 'REJECTED').length})` },
                  { id: 'ALL', label: `All (${items.length})` }
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => { setItemStatusFilter(f.id); setCurrentPage(1); }}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                      itemStatusFilter === f.id
                        ? 'bg-[#272727] text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative max-w-md">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                placeholder="Search item code, name, category, type..."
                className="w-full pl-9 pr-4 py-2 rounded-xl border border-gray-200 bg-gray-50 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/30"
              />
            </div>

            <div className="overflow-x-auto rounded-2xl border border-gray-100">
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-50 text-gray-500 uppercase text-[10px] border-b border-gray-200">
                  <tr>
                    <th className="py-3 px-4">Item Code &amp; Name</th>
                    <th className="py-3 px-3">Type / Category</th>
                    <th className="py-3 px-3">UOM / Route</th>
                    <th className="py-3 px-3">QC / Traceability</th>
                    <th className="py-3 px-3">Created By</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-4 text-right">CEO Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {paginatedItems.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-gray-400 text-xs">
                        No items match this filter.
                      </td>
                    </tr>
                  ) : (
                    paginatedItems.map((it) => {
                      const code = it.code || it.item_code;
                      const status = String(it.status || 'APPROVED').toUpperCase();
                      const isPending = status === 'PENDING_APPROVAL';
                      return (
                        <tr key={it.id || code} className="hover:bg-purple-50/30 transition-colors">
                          <td className="py-3 px-4">
                            <div className="font-mono font-bold text-gray-900">{code}</div>
                            <div className="text-[11px] text-gray-600">{it.name || it.item_name}</div>
                          </td>
                          <td className="py-3 px-3 text-gray-700">
                            <div>{it.type || 'Component'}</div>
                            <div className="text-[10px] text-gray-400">{it.category || 'Mechanical'}</div>
                          </td>
                          <td className="py-3 px-3 font-mono text-gray-700">
                            {it.uom || 'Nos'} · {it.makeOrBuy || it.procurementType || 'Buy'}
                          </td>
                          <td className="py-3 px-3">
                            <div className="text-[11px]">{it.qcRequired ? 'QC: Yes' : 'QC: No'}</div>
                            <div className="text-[10px] text-amber-700 font-semibold">
                              {it.isTraceable ? `Tracked (${it.traceabilityMode || it.trackingType || 'INDIVIDUAL'})` : 'Qty Only'}
                            </div>
                          </td>
                          <td className="py-3 px-3 text-gray-600">
                            <div>{it.createdBy || 'Engineering Staff'}</div>
                            <div className="text-[10px] text-gray-400 font-mono">
                              {it.createdAt ? new Date(it.createdAt).toLocaleDateString('en-IN') : '—'}
                            </div>
                          </td>
                          <td className="py-3 px-3">
                            <StatusBadge status={status} />
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setViewItem(it)}
                                className="p-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 cursor-pointer"
                                title="Inspect Full Item Details"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                              {canApprove && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => setEditItemModal({
                                      id: it.id,
                                      code,
                                      name: it.name || it.item_name || '',
                                      description: it.description || '',
                                      type: it.type || 'Component',
                                      category: it.category || 'Mechanical',
                                      uom: it.uom || 'Nos',
                                      makeOrBuy: it.makeOrBuy || it.procurementType || 'Buy',
                                      qcRequired: it.qcRequired !== undefined ? Boolean(it.qcRequired) : true,
                                      isTraceable: Boolean(it.isTraceable),
                                      traceabilityMode: it.traceabilityMode || 'INDIVIDUAL',
                                      standardCost: it.standardCost ?? 0
                                    })}
                                    className="p-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 cursor-pointer"
                                    title="Edit Item Specifications (CEO)"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (window.confirm(`Archive item ${code} (${it.name}) to Deleted Archive?`)) {
                                        deleteItem(it.id || code, 'Archived by CEO');
                                        setFeedback({ type: 'info', message: `Item ${code} moved to Deleted Archive.` });
                                      }
                                    }}
                                    className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 cursor-pointer"
                                    title="Delete / Archive Item (CEO)"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </>
                              )}
                              {isPending && canApprove && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => handleApproveItem(it)}
                                    className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold cursor-pointer inline-flex items-center gap-1"
                                  >
                                    <Check className="w-3 h-3" />
                                    <span>Approve</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setRejectModal({ type: 'item', id: it.id || code, code });
                                      setRejectReason('');
                                    }}
                                    className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-bold cursor-pointer inline-flex items-center gap-1"
                                  >
                                    <X className="w-3 h-3" />
                                    <span>Reject</span>
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            <PaginationBar
              currentPage={currentPage}
              totalItems={filteredItems.length}
              pageSize={pageSize}
              onPageChange={setCurrentPage}
            />
          </div>
        )}

        {/* BOM APPROVALS & REGISTER */}
        {isBomsView && (
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-5 sm:p-6 shadow-finsera space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-gray-100">
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-gray-900">
                  {activeNav === 'bom-approvals' ? 'CEO Bill of Materials (BOM) Approval Queue' : 'Engineering Bill of Materials Register'}
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Review BOM revisions, effective dates, scrap allowances, and multi-level components before authorizing release to MRP &amp; Production.
                </p>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {[
                  { id: 'PENDING_APPROVAL', label: `Pending CEO (${pendingBoms.length})` },
                  { id: 'APPROVED', label: `Approved (${boms.filter((b) => String(b.status || 'APPROVED').toUpperCase() === 'APPROVED').length})` },
                  { id: 'REJECTED', label: `Rejected (${boms.filter((b) => String(b.status || '').toUpperCase() === 'REJECTED').length})` },
                  { id: 'ALL', label: `All (${boms.length})` }
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => { setBomStatusFilter(f.id); setCurrentPage(1); }}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                      bomStatusFilter === f.id
                        ? 'bg-[#272727] text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative max-w-md">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                placeholder="Search BOM number, parent item, model, description..."
                className="w-full pl-9 pr-4 py-2 rounded-xl border border-gray-200 bg-gray-50 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/30"
              />
            </div>

            <div className="overflow-x-auto rounded-2xl border border-gray-100">
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-50 text-gray-500 uppercase text-[10px] border-b border-gray-200">
                  <tr>
                    <th className="py-3 px-4">BOM Number &amp; Rev</th>
                    <th className="py-3 px-3">Parent Item / Model</th>
                    <th className="py-3 px-3">Validity Window</th>
                    <th className="py-3 px-3">Components</th>
                    <th className="py-3 px-3">Created By</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-4 text-right">CEO Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {paginatedBoms.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-gray-400 text-xs">
                        No BOMs match this filter.
                      </td>
                    </tr>
                  ) : (
                    paginatedBoms.map((bom) => {
                      const status = String(bom.status || 'APPROVED').toUpperCase();
                      const isPending = status === 'PENDING_APPROVAL';
                      return (
                        <tr key={bom.id || bom.bomNumber} className="hover:bg-purple-50/30 transition-colors">
                          <td className="py-3 px-4">
                            <div className="font-mono font-bold text-gray-900">{bom.bomNumber}</div>
                            <div className="text-[10px] text-indigo-700 font-semibold">{bom.revision || bom.version || 'Rev 1.0'}</div>
                          </td>
                          <td className="py-3 px-3">
                            <div className="font-bold text-gray-800">{bom.parentItemCode || bom.productModel}</div>
                            <div className="text-[11px] text-gray-500 truncate max-w-xs">{bom.description || 'Assembly BOM'}</div>
                          </td>
                          <td className="py-3 px-3 font-mono text-[11px] text-gray-600">
                            {bom.effectiveFrom || '—'} → {bom.effectiveTo || 'Open'}
                          </td>
                          <td className="py-3 px-3 font-mono font-bold text-gray-700">
                            {(bom.components || []).length} lines · Base {bom.baseQuantity || 1} {bom.uom || 'Nos'}
                          </td>
                          <td className="py-3 px-3 text-gray-600">{bom.createdBy || 'Engineering Staff'}</td>
                          <td className="py-3 px-3">
                            <StatusBadge status={status} />
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setViewBom(bom)}
                                className="p-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 cursor-pointer"
                                title="View BOM Breakdown"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                              {canApprove && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => setEditBomModal({
                                      id: bom.id,
                                      bomNumber: bom.bomNumber,
                                      parentItemCode: bom.parentItemCode || bom.productModel || '',
                                      productModel: bom.productModel || '',
                                      description: bom.description || '',
                                      revision: bom.revision || bom.version || 'Rev 1.0',
                                      effectiveFrom: bom.effectiveFrom || '',
                                      effectiveTo: bom.effectiveTo || '',
                                      baseQuantity: bom.baseQuantity || 1,
                                      uom: bom.uom || 'Nos',
                                      components: JSON.parse(JSON.stringify(bom.components || []))
                                    })}
                                    className="p-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 cursor-pointer"
                                    title="Edit BOM (CEO)"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (window.confirm(`Archive BOM ${bom.bomNumber} to Deleted Archive?`)) {
                                        deleteBOM(bom.id || bom.bomNumber, 'Archived by CEO');
                                        setFeedback({ type: 'info', message: `BOM ${bom.bomNumber} moved to Deleted Archive.` });
                                      }
                                    }}
                                    className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 cursor-pointer"
                                    title="Delete / Archive BOM (CEO)"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </>
                              )}
                              {isPending && canApprove && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => handleApproveBom(bom)}
                                    className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold cursor-pointer inline-flex items-center gap-1"
                                  >
                                    <Check className="w-3 h-3" />
                                    <span>Approve</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setRejectModal({ type: 'bom', id: bom.id || bom.bomNumber, code: bom.bomNumber });
                                      setRejectReason('');
                                    }}
                                    className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-bold cursor-pointer inline-flex items-center gap-1"
                                  >
                                    <X className="w-3 h-3" />
                                    <span>Reject</span>
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            <PaginationBar
              currentPage={currentPage}
              totalItems={filteredBoms.length}
              pageSize={pageSize}
              onPageChange={setCurrentPage}
            />
          </div>
        )}

        {/* CROSS-DEPARTMENT CEO APPROVALS */}
        {activeNav === 'dept-approvals' && (
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-5">
            <div className="pb-3 border-b border-gray-100">
              <h2 className="text-base sm:text-lg font-extrabold text-gray-900">Cross-Department Executive Sign-off Queue</h2>
              <p className="text-xs text-gray-500 mt-0.5">All pending governance records across Engineering, Procurement, Production, and Sales.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
              {[
                { label: 'Pending Engineering Items', count: pendingItems.length, action: () => selectNav('item-approvals') },
                { label: 'Pending Engineering BOMs', count: pendingBoms.length, action: () => selectNav('bom-approvals') },
                { label: 'Pending Vendors', count: pendingVendors.length, action: () => navigate('/procurement?tab=vendors') },
                { label: 'Pending Purchase Requisitions', count: pendingPRs.length, action: () => navigate('/procurement?tab=requisitions') },
                { label: 'Pending Purchase Orders', count: pendingPOs.length, action: () => navigate('/procurement?tab=orders') },
                { label: 'Pending Manufacturing Orders', count: pendingMOs.length, action: () => navigate('/production?tab=approvals') },
                { label: 'Pending Sales Orders', count: pendingSOs.length, action: () => navigate('/sales?tab=approvals') }
              ].map((row) => (
                <button
                  key={row.label}
                  type="button"
                  onClick={row.action}
                  className="p-4 rounded-2xl border border-gray-200 bg-[#FAFAFA] hover:bg-white hover:border-[#272727] text-left transition-all cursor-pointer flex items-center justify-between"
                >
                  <div>
                    <div className="font-bold text-gray-900">{row.label}</div>
                    <div className="text-[11px] text-gray-500 mt-0.5">Review &amp; authorize</div>
                  </div>
                  <span className={`px-3 py-1 rounded-full font-mono font-bold ${row.count > 0 ? 'bg-amber-100 text-amber-800' : 'bg-emerald-50 text-emerald-700'}`}>
                    {row.count}
                  </span>
                </button>
              ))}
            </div>

            {canApprove && (pendingPOs.length > 0 || pendingPRs.length > 0 || pendingVendors.length > 0 || pendingMOs.length > 0 || pendingSOs.length > 0) && (
              <div className="space-y-2 pt-2">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-gray-600">Quick Executive Actions</h3>
                <div className="divide-y divide-gray-100 border border-gray-100 rounded-2xl">
                  {pendingPOs.slice(0, 5).map((po) => (
                    <div key={po.id || po.poNumber} className="p-3.5 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-mono font-bold text-gray-900">{po.poNumber}</span> · {po.vendorName} ({po.itemCode}, ₹{Number(po.totalAmount || 0).toLocaleString('en-IN')})
                      </div>
                      <button
                        type="button"
                        onClick={() => { approvePO(po.id || po.poNumber, currentEmployee); setFeedback({ type: 'success', message: `PO ${po.poNumber} approved by CEO.` }); }}
                        className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"
                      >
                        Approve PO
                      </button>
                    </div>
                  ))}
                  {pendingMOs.slice(0, 5).map((mo) => (
                    <div key={mo.id || mo.moNumber} className="p-3.5 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-mono font-bold text-gray-900">{mo.moNumber}</span> · {mo.productModel} (Qty {mo.targetQuantity})
                      </div>
                      <button
                        type="button"
                        onClick={() => { approveManufacturingOrder(mo.id || mo.moNumber, currentEmployee); setFeedback({ type: 'success', message: `MO ${mo.moNumber} approved by CEO.` }); }}
                        className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"
                      >
                        Approve MO
                      </button>
                    </div>
                  ))}
                  {pendingSOs.slice(0, 5).map((so) => (
                    <div key={so.so_no || so.id} className="p-3.5 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-mono font-bold text-gray-900">{so.so_no}</span> · {so.customerName || so.customer_name} (Qty {so.orderedQuantity})
                      </div>
                      <button
                        type="button"
                        onClick={() => { approveSalesOrder(so.so_no || so.id); setFeedback({ type: 'success', message: `Sales Order ${so.so_no} approved by CEO.` }); }}
                        className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"
                      >
                        Approve SO
                      </button>
                    </div>
                  ))}
                  {pendingVendors.slice(0, 5).map((v) => (
                    <div key={v.id || v.code} className="p-3.5 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-mono font-bold text-gray-900">{v.code}</span> · {v.name}
                      </div>
                      <button
                        type="button"
                        onClick={() => { approveVendor(v.id || v.code, currentEmployee); setFeedback({ type: 'success', message: `Vendor ${v.name} approved by CEO.` }); }}
                        className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"
                      >
                        Approve Vendor
                      </button>
                    </div>
                  ))}
                  {pendingPRs.slice(0, 5).map((pr) => (
                    <div key={pr.id || pr.requisitionNo} className="p-3.5 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-mono font-bold text-gray-900">{pr.requisitionNo}</span> · {pr.parentItemCode}
                      </div>
                      <button
                        type="button"
                        onClick={() => { approvePurchaseRequisition(pr.id || pr.requisitionNo, currentEmployee); setFeedback({ type: 'success', message: `PR ${pr.requisitionNo} approved by CEO.` }); }}
                        className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"
                      >
                        Approve PR
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* SALES ORDER & ORDER ACKNOWLEDGEMENT (OA) APPROVALS & REGISTER */}
        {isSalesView && (
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-5 sm:p-6 shadow-finsera space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-gray-100">
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-gray-900">
                  {activeNav === 'sales-approvals' ? 'CEO Sales Order & Order Acknowledgement (OA) Queue' : 'Master Sales Orders & Order Acknowledgements (OA)'}
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Review customer Purchase Orders, commercial terms, GST values, and issue official Order Acknowledgements (OA) as CEO.
                </p>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {[
                  { id: 'PENDING_APPROVAL', label: `Pending CEO (${pendingSOs.length})` },
                  { id: 'APPROVED', label: `Approved / OA Issued (${salesOrders.filter((s) => ['CONFIRMED', 'APPROVED', 'COMPLETED', 'FULFILLED'].includes(String(s.status || '').toUpperCase())).length})` },
                  { id: 'REJECTED', label: `Rejected (${salesOrders.filter((s) => String(s.status || '').toUpperCase() === 'REJECTED').length})` },
                  { id: 'ALL', label: `All (${salesOrders.length})` }
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => { setSalesStatusFilter(f.id); setCurrentPage(1); }}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                      salesStatusFilter === f.id
                        ? 'bg-[#272727] text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative max-w-md">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                placeholder="Search SO number, OA number, customer, PO, model..."
                className="w-full pl-9 pr-4 py-2 rounded-xl border border-gray-200 bg-gray-50 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/30"
              />
            </div>

            <div className="overflow-x-auto rounded-2xl border border-gray-100">
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-50/90 border-b border-gray-200 text-[10px] uppercase tracking-wider text-gray-500">
                  <tr>
                    <th className="py-3 px-4 font-bold">SO / OA Reference</th>
                    <th className="py-3 px-3 font-bold">Customer &amp; PO</th>
                    <th className="py-3 px-3 font-bold">Product &amp; Qty</th>
                    <th className="py-3 px-3 font-bold">Delivery Date</th>
                    <th className="py-3 px-3 text-right font-bold">Grand Total (₹)</th>
                    <th className="py-3 px-3 font-bold">OA Status</th>
                    <th className="py-3 px-3 font-bold">SO Status</th>
                    <th className="py-3 px-4 text-right font-bold">CEO Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {paginatedSalesOrders.length === 0 ? (
                    <tr>
                      <td colSpan="8" className="py-12 text-center text-gray-400">
                        No sales orders or order acknowledgements match this filter.
                      </td>
                    </tr>
                  ) : (
                    paginatedSalesOrders.map((so) => {
                      const soNo = so.so_no || so.soNumber || so.id;
                      const oaNo = so.oa_no || so.oaNumber || (soNo ? String(soNo).replace(/^SO-/, 'OA-') : '—');
                      const status = so.status || 'Draft';
                      const stNorm = String(status).toUpperCase();
                      const isPending = ['DRAFT', 'PENDING_APPROVAL', 'PENDING APPROVAL'].includes(stNorm);
                      const oaStatus = so.oa_status || (stNorm === 'CONFIRMED' ? 'Acknowledged (CEO Approved)' : stNorm === 'REJECTED' ? 'Rejected by CEO' : 'Pending CEO Approval');
                      return (
                        <tr key={soNo} className="hover:bg-purple-50/30 transition-colors">
                          <td className="py-3 px-4">
                            <div className="font-mono font-bold text-purple-800">{soNo}</div>
                            <div className="text-[11px] font-mono font-bold text-indigo-700">{oaNo}</div>
                          </td>
                          <td className="py-3 px-3">
                            <div className="font-bold text-gray-900">{so.customerName || so.customer_name}</div>
                            <div className="text-[11px] font-mono text-gray-500">PO: {so.customer_po_no || 'N/A'}</div>
                          </td>
                          <td className="py-3 px-3">
                            <div className="font-semibold text-gray-800 truncate max-w-xs">{so.productModel || 'Transformer Oil Pump Assembly'}</div>
                            <div className="text-[11px] font-mono text-gray-500">{so.orderedQuantity || so.items?.[0]?.ordered_quantity || 1} Nos</div>
                          </td>
                          <td className="py-3 px-3 font-mono text-gray-600">{so.delivery_date || '—'}</td>
                          <td className="py-3 px-3 text-right font-mono font-bold text-gray-900">
                            ₹{Number(so.grand_total || so.total_amount || 0).toLocaleString('en-IN')}
                          </td>
                          <td className="py-3 px-3">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                              oaStatus.includes('Acknowledged') ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                              oaStatus.includes('Rejected') ? 'bg-rose-50 text-rose-700 border-rose-200' :
                              'bg-amber-50 text-amber-800 border-amber-200'
                            }`}>
                              {oaStatus}
                            </span>
                          </td>
                          <td className="py-3 px-3">
                            <StatusBadge status={status} />
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setViewSo(so)}
                                className="p-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 cursor-pointer"
                                title="Inspect SO & OA Details"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                              {canApprove && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => setEditSoModal({
                                      so_no: soNo,
                                      oa_no: oaNo,
                                      oa_date: so.oa_date || so.order_date || new Date().toISOString().slice(0, 10),
                                      customerName: so.customerName || so.customer_name || '',
                                      customer_po_no: so.customer_po_no || '',
                                      delivery_date: so.delivery_date || '',
                                      payment_terms: so.payment_terms || 'Net 30',
                                      item_code: so.item_code || so.productCode || 'FT-1530-ASM',
                                      productModel: so.productModel || 'Transformer Oil Pump Assembly',
                                      orderedQuantity: Number(so.orderedQuantity || so.items?.[0]?.ordered_quantity || 1),
                                      pricePerUnit: Number(so.pricePerUnit || so.rate || so.items?.[0]?.unit_price || 18000),
                                      grand_total: Number(so.grand_total || so.total_amount || 0),
                                      thirdPartyInspection: Boolean(so.thirdPartyInspection ?? so.third_party_inspection),
                                      acknowledgement_terms: so.acknowledgement_terms || ''
                                    })}
                                    className="p-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 cursor-pointer"
                                    title="Edit SO & OA (CEO)"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (window.confirm(`Archive Sales Order ${soNo} & OA ${oaNo} to Deleted Archive?`)) {
                                        deleteSalesOrder(soNo, 'Archived by CEO');
                                        setFeedback({ type: 'info', message: `Sales Order ${soNo} moved to Deleted Archive.` });
                                      }
                                    }}
                                    className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 cursor-pointer"
                                    title="Delete / Archive SO & OA (CEO)"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </>
                              )}
                              {isPending && canApprove && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => handleApproveSo(so)}
                                    className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold cursor-pointer inline-flex items-center gap-1"
                                  >
                                    <Check className="w-3 h-3" />
                                    <span>Approve &amp; Issue OA</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setRejectModal({ type: 'so', id: soNo, code: `${soNo} / ${oaNo}` });
                                      setRejectReason('');
                                    }}
                                    className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-bold cursor-pointer inline-flex items-center gap-1"
                                  >
                                    <X className="w-3 h-3" />
                                    <span>Reject</span>
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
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

        {/* ================================================================= */}
        {/* STORES RECEIPT, IQC STATUS & JOB WORK CUSTODY (READ-ONLY)         */}
        {/* ================================================================= */}
        {activeNav === 'stores-jobwork' && (() => {
          const inReceiptGrns = grns.filter((g) => String(g.status || '').toUpperCase() === 'PENDING_STORE_APPROVAL');
          const sentToIqcGrns = grns.filter((g) => String(g.status || '').toUpperCase() === 'QC_PENDING');
          const todayIso = new Date().toISOString().slice(0, 10);
          const totalAtSubcontractor = jobWorkDispatches.reduce((s, d) => s + Math.max(0, Number(d.totalPieces || d.quantity || 0) - Number(d.returnedQuantity || 0)), 0);
          return (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
                <div className="p-4 rounded-2xl bg-white border border-amber-200 shadow-2xs">
                  <span className="text-[10px] font-bold uppercase text-amber-700 block">In Receipt (Pre-IQC)</span>
                  <span className="text-2xl font-black text-amber-900">{inReceiptGrns.length} GRNs</span>
                </div>
                <div className="p-4 rounded-2xl bg-white border border-blue-200 shadow-2xs">
                  <span className="text-[10px] font-bold uppercase text-blue-700 block">Awaiting IQC</span>
                  <span className="text-2xl font-black text-blue-900">{sentToIqcGrns.length} GRNs</span>
                </div>
                <div className="p-4 rounded-2xl bg-white border border-emerald-200 shadow-2xs">
                  <span className="text-[10px] font-bold uppercase text-emerald-700 block">OKST Releases</span>
                  <span className="text-2xl font-black text-emerald-900">{okstReleases.length} Lots</span>
                </div>
                <div className="p-4 rounded-2xl bg-white border border-rose-200 shadow-2xs">
                  <span className="text-[10px] font-bold uppercase text-rose-700 block">RJST Red Bin</span>
                  <span className="text-2xl font-black text-rose-900">{rjstRecords.length} Lots</span>
                </div>
                <div className="p-4 rounded-2xl bg-white border border-teal-200 shadow-2xs">
                  <span className="text-[10px] font-bold uppercase text-teal-700 block">At Subcontractor</span>
                  <span className="text-2xl font-black text-teal-900">{totalAtSubcontractor} Pcs</span>
                </div>
              </div>

              <div className="bg-white rounded-[24px] border border-gray-200 p-6 shadow-2xs space-y-3">
                <h3 className="text-base font-extrabold text-gray-900">Job Work Outward Custody &amp; Return Tracker ({jobWorkDispatches.length} DCs)</h3>
                <div className="overflow-x-auto border border-gray-200 rounded-2xl">
                  <table className="w-full text-xs text-left border-collapse bg-white">
                    <thead className="bg-gray-50 border-b border-gray-200 text-gray-600 uppercase text-[10px] tracking-wider">
                      <tr>
                        <th className="py-3 px-4">DC No / Date</th>
                        <th className="py-3 px-3">Subcontractor</th>
                        <th className="py-3 px-3">Items Outside</th>
                        <th className="py-3 px-3 text-right">Sent</th>
                        <th className="py-3 px-3 text-right">Returned</th>
                        <th className="py-3 px-3 text-right">At Vendor</th>
                        <th className="py-3 px-3">Expected Return</th>
                        <th className="py-3 px-4">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {jobWorkDispatches.length === 0 ? (
                        <tr><td colSpan={8} className="py-8 text-center text-gray-400">No items currently dispatched for Job Work.</td></tr>
                      ) : jobWorkDispatches.map((dc) => {
                        const sent = Number(dc.totalPieces || dc.quantity || 0);
                        const ret = Number(dc.returnedQuantity || 0);
                        const pending = Math.max(0, sent - ret);
                        const isOverdue = pending > 0 && dc.expectedReturnDate && dc.expectedReturnDate < todayIso;
                        return (
                          <tr key={dc.id || dc.dcNumber} className="hover:bg-gray-50">
                            <td className="py-2.5 px-4"><span className="font-mono font-bold text-gray-900">{dc.dcNumber}</span><span className="block text-[10px] text-gray-500">{dc.dispatchDate || '—'}</span></td>
                            <td className="py-2.5 px-3 font-semibold text-gray-800">{dc.vendorName || '—'}</td>
                            <td className="py-2.5 px-3 font-mono text-[11px]">{(dc.lines || []).map((l) => `${l.itemCode} × ${l.quantity}`).join(', ') || 'Subcontract Lot'}</td>
                            <td className="py-2.5 px-3 text-right font-mono font-bold">{sent}</td>
                            <td className="py-2.5 px-3 text-right font-mono text-emerald-700 font-bold">{ret}</td>
                            <td className="py-2.5 px-3 text-right font-mono text-teal-800 font-extrabold">{pending}</td>
                            <td className="py-2.5 px-3 font-mono">{dc.expectedReturnDate || '—'}{isOverdue && <span className="ml-1 px-1.5 py-0.5 rounded bg-rose-600 text-white text-[8px] font-bold">OVERDUE</span>}</td>
                            <td className="py-2.5 px-4"><span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${pending === 0 ? 'bg-emerald-100 text-emerald-800' : isOverdue ? 'bg-rose-100 text-rose-800' : 'bg-teal-100 text-teal-800'}`}>{pending === 0 ? 'RETURNED' : dc.status || 'AT SUBCONTRACTOR'}</span></td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="bg-white rounded-[24px] border border-gray-200 p-6 shadow-2xs space-y-3">
                <h3 className="text-base font-extrabold text-gray-900">Recent Stores Receipts &amp; IQC Status ({grns.length} GRNs)</h3>
                <div className="overflow-x-auto border border-gray-200 rounded-2xl">
                  <table className="w-full text-xs text-left border-collapse bg-white">
                    <thead className="bg-gray-50 border-b border-gray-200 text-gray-600 uppercase text-[10px] tracking-wider">
                      <tr>
                        <th className="py-3 px-4">GRN No</th>
                        <th className="py-3 px-3">Receipt Source</th>
                        <th className="py-3 px-3">PO / DC Ref</th>
                        <th className="py-3 px-3">Item</th>
                        <th className="py-3 px-3">Vendor</th>
                        <th className="py-3 px-3 text-right">Qty</th>
                        <th className="py-3 px-4">Receipt / IQC Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {grns.slice(0, 20).map((g) => {
                        const isJw = g.source === 'JOB_WORK' || g.inwardType === 'JOB_WORK' || Boolean(g.linkedDcNo);
                        const st = String(g.status || '').toUpperCase();
                        const label = st === 'PENDING_STORE_APPROVAL' ? 'In Receipt (Pre-IQC)' : st === 'QC_PENDING' ? 'Sent to IQC' : st === 'APPROVED' || st === 'OKST' ? 'OKST Released' : st === 'REJECTED' || st === 'RJST' ? 'RJST Red Bin' : st;
                        const cls = st === 'PENDING_STORE_APPROVAL' ? 'bg-amber-100 text-amber-800' : st === 'QC_PENDING' ? 'bg-blue-100 text-blue-800' : (st === 'APPROVED' || st === 'OKST') ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800';
                        return (
                          <tr key={g.id || g.grnNumber} className="hover:bg-gray-50">
                            <td className="py-2.5 px-4 font-mono font-bold text-gray-900">{g.grnNumber}</td>
                            <td className="py-2.5 px-3">
                              <span className={`px-2 py-0.5 rounded-full text-[9.5px] font-bold border ${isJw ? 'bg-purple-100 text-purple-800 border-purple-200' : 'bg-blue-100 text-blue-800 border-blue-200'}`}>
                                {isJw ? 'JOB WORK RETURN (DC)' : 'NEW MATERIAL (PO)'}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 font-mono text-gray-700">{g.poNumber || g.linkedDcNo || '—'}</td>
                            <td className="py-2.5 px-3 font-mono">{g.itemCode} — {g.itemName}</td>
                            <td className="py-2.5 px-3">{g.vendorName || '—'}</td>
                            <td className="py-2.5 px-3 text-right font-mono font-bold">{g.receivedQuantity} {g.uom || 'NOS'}</td>
                            <td className="py-2.5 px-4"><span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${cls}`}>{label}</span></td>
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

        {/* ================================================================= */}
        {/* SALE ORDER FORECAST PROJECTION APPROVALS (MATRIX TABLE VIEW)      */}
        {/* ================================================================= */}
        {activeNav === 'forecast-approvals' && (() => {
          const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
          const now = new Date();
          const currentMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

          // Confirmed OA projections
          const oaRows = salesOrders
            .filter((so) => {
              const oaNo = so.oa_no || so.oaNumber || so.so_no;
              const hasEntries = oaForecasts.some((f) => f.oaNo === oaNo || f.soNo === so.so_no);
              return hasEntries || Boolean(so.forecastStatus);
            })
            .map((so) => ({
              isStandaloneForecast: false,
              oaNo: so.oa_no || so.oaNumber || so.so_no,
              soNo: so.so_no || so.id,
              customerName: so.customerName || so.customer_name,
              itemCode: String(so.item_code || so.productCode || 'FT-1530-ASM').toUpperCase(),
              productModel: so.productModel || so.item_code || '',
              oaQty: Number(so.orderedQuantity || so.qty || so.items?.[0]?.ordered_quantity || 0),
              horizonMonths: Number(so.forecastHorizonMonths || 3),
              forecastStatus: String(so.forecastStatus || 'DRAFT').toUpperCase()
            }));

          // Standalone 3-Month Item Forecasts (No OA yet, e.g. FC-2027-1515)
          const fcGroupMap = new Map();
          oaForecasts.forEach((fc) => {
            if (fc.entryType !== 'FORECAST' && !String(fc.oaNo || '').startsWith('FC-')) return;
            if (!fcGroupMap.has(fc.oaNo)) {
              fcGroupMap.set(fc.oaNo, {
                isStandaloneForecast: true,
                oaNo: fc.oaNo,
                soNo: fc.oaNo,
                customerName: 'Advance Demand Forecast (No OA)',
                itemCode: String(fc.itemCode || 'FT-1515-ASM').toUpperCase(),
                productModel: fc.itemName || fc.itemCode || '',
                oaQty: 0,
                horizonMonths: Number(fc.horizonMonths || 3),
                forecastStatus: String(fc.approvalStatus || fc.status || 'DRAFT').toUpperCase()
              });
            }
            const grp = fcGroupMap.get(fc.oaNo);
            grp.oaQty += Number(fc.qty || 0);
            if (fc.approvalStatus === 'APPROVED') grp.forecastStatus = 'APPROVED';
            else if (fc.approvalStatus === 'PENDING_CEO_APPROVAL' && grp.forecastStatus !== 'APPROVED') grp.forecastStatus = 'PENDING_CEO_APPROVAL';
            else if (fc.approvalStatus === 'REJECTED' && grp.forecastStatus !== 'APPROVED') grp.forecastStatus = 'REJECTED';
            if (fc.horizonMonths) grp.horizonMonths = Math.max(grp.horizonMonths, Number(fc.horizonMonths));
          });

          const oasWithFc = [...oaRows, ...fcGroupMap.values()];
          const filteredFcOas = oasWithFc.filter((row) => {
            if (forecastFilter === 'ALL') return true;
            return row.forecastStatus === forecastFilter;
          });

          // Include Current Month (e.g. DEC 2026) + Next maxHorizon Forecast Months (e.g. 4 Mo = Dec, Jan, Feb, Mar, Apr)
          const maxHorizon = Math.max(
            3,
            ...oasWithFc.map((o) => Math.min(12, Math.max(1, Number(o.horizonMonths || 3))))
          );
          const dynamicMonths = Array.from({ length: 1 + maxHorizon }, (_, idx) => {
            const d = new Date(now.getFullYear(), now.getMonth() + idx, 1);
            const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
            return { key, label: `${monthNames[d.getMonth()]} ${d.getFullYear()}`, shortLabel: monthNames[d.getMonth()] };
          });
          const getFgStock = (itemCode) => {
            const key = String(itemCode || '').toUpperCase();
            const fromFg = finishedGoods.filter((f) => {
              const c = String(f.itemCode || f.productCode || f.fgCode || f.model || '').toUpperCase();
              const st = String(f.status || '').toUpperCase();
              return c === key && !['DISPATCHED', 'SCRAPPED', 'HELD', 'REJECTED'].includes(st);
            }).length;
            if (fromFg > 0) return fromFg;
            const fromBkt = batchBuckets.reduce((s, b) => (String(b.itemCode || '').toUpperCase() === key ? s + Number(b.buckets?.FG_STOCK || 0) : s), 0);
            if (fromBkt > 0) return fromBkt;
            const it = items.find((i) => String(i.code || i.item_code || '').toUpperCase() === key);
            return Number(it?.currentStock ?? it?.stock ?? 0);
          };

          const approvedCount = oasWithFc.filter((s) => String(s.forecastStatus || '').toUpperCase() === 'APPROVED').length;
          const rejectedCount = oasWithFc.filter((s) => String(s.forecastStatus || '').toUpperCase() === 'REJECTED').length;

          return (
            <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
                <div>
                  <h2 className="text-base sm:text-lg font-extrabold text-gray-900">
                    Sale Order Forecast Projection — CEO Review &amp; Approval
                  </h2>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Review date-wise pump projections submitted by Sales. Only CEO-approved projections are released to Production Planner &amp; MRP.
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: 'PENDING_CEO_APPROVAL', label: `Pending CEO (${pendingForecastOas.length})` },
                    { id: 'APPROVED', label: `Approved (${approvedCount})` },
                    { id: 'REJECTED', label: `Rejected (${rejectedCount})` },
                    { id: 'ALL', label: `All (${oasWithFc.length})` }
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setForecastFilter(f.id)}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer border transition-colors ${
                        forecastFilter === f.id
                          ? 'bg-purple-700 text-white border-purple-700'
                          : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto border border-gray-200 rounded-2xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gray-50 border-b border-gray-200 text-[10px] uppercase tracking-wider text-gray-600">
                    <tr>
                      <th className="py-3 px-4 font-bold sticky left-0 bg-gray-50 z-10 min-w-[180px] border-r border-gray-200">OA Reference</th>
                      <th className="py-3 px-4 font-bold min-w-[215px] border-r border-gray-200">Item &amp; Current FG Stock</th>
                      {dynamicMonths.map((m) => (
                        <th
                          key={m.key}
                          className={`py-3 px-3 font-bold text-center min-w-[120px] ${
                            m.key === currentMonthKey ? 'bg-indigo-100/70 text-indigo-950' : ''
                          }`}
                        >
                          <div>{m.label}</div>
                          {m.key === currentMonthKey && (
                            <span className="inline-block mt-0.5 px-1.5 py-0.2 rounded-full bg-indigo-700 text-white text-[8px] font-extrabold uppercase">
                              Current
                            </span>
                          )}
                        </th>
                      ))}
                      <th className="py-3 px-3 font-bold text-center min-w-[120px]">Status</th>
                      <th className="py-3 px-4 font-bold text-right min-w-[185px]">CEO Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredFcOas.length === 0 ? (
                      <tr>
                        <td colSpan={4 + dynamicMonths.length} className="py-12 text-center text-gray-400">
                          No Sale Order Forecast Projections in this queue.
                        </td>
                      </tr>
                    ) : (
                      filteredFcOas.map((so) => {
                        const oaNo = so.oaNo;
                        const itemCode = so.itemCode;
                        const oaQty = so.oaQty;
                        const fgStock = getFgStock(itemCode);
                        const entries = oaForecasts.filter((f) => f.oaNo === oaNo || f.soNo === so.soNo);
                        const totalProjected = entries.reduce((sum, x) => sum + Number(x.qty || 0), 0);
                        const bal = so.isStandaloneForecast ? 0 : Math.max(0, oaQty - totalProjected);
                        const fcSt = so.forecastStatus;

                        return (
                          <tr key={oaNo} className="hover:bg-purple-50/30">
                            <td className="py-3 px-4 sticky left-0 bg-white border-r border-gray-200 align-top">
                              <div className="font-mono font-extrabold text-indigo-800">{oaNo}</div>
                              <div className="font-semibold text-gray-900 truncate max-w-[165px]">{so.customerName}</div>
                              <div className="text-[10px] font-mono text-gray-500 mt-0.5">
                                {so.isStandaloneForecast ? `Total: ${totalProjected} Nos` : `OA Qty: ${oaQty} Nos`} · {so.horizonMonths} Mo
                              </div>
                              <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                                so.isStandaloneForecast
                                  ? 'bg-purple-50 text-purple-800 border-purple-200'
                                  : 'bg-indigo-50 text-indigo-800 border-indigo-200'
                              }`}>
                                {so.isStandaloneForecast ? `Forecast (${so.horizonMonths} Months)` : 'Confirm Order (OA)'}
                              </span>
                            </td>
                            <td className="py-3 px-4 border-r border-gray-200 align-top">
                              <div className="font-mono font-bold text-purple-800">{itemCode}</div>
                              <div className="text-[11px] text-gray-600 truncate max-w-[200px] mb-1.5">{so.productModel || itemCode}</div>
                              <div className="flex flex-wrap gap-1">
                                <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-mono font-bold">
                                  Current FG Stock: {fgStock}
                                </span>
                                <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-800 border border-indigo-200 text-[10px] font-mono font-bold">
                                  Plan: {totalProjected}/{oaQty}
                                </span>
                                <span className={`px-2 py-0.5 rounded border text-[10px] font-mono font-bold ${
                                  bal === 0 ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200'
                                }`}>
                                  Bal: {bal}
                                </span>
                              </div>
                            </td>
                            {dynamicMonths.map((m) => {
                              const mEntries = entries.filter((e) => e.period === m.key).sort((a, b) => String(a.date).localeCompare(String(b.date)));
                              const mQty = mEntries.reduce((s, e) => s + Number(e.qty || 0), 0);
                              return (
                                <td
                                  key={`${oaNo}-${m.key}`}
                                  className={`py-2.5 px-2.5 text-center align-top ${m.key === currentMonthKey ? 'bg-indigo-50/40' : ''}`}
                                >
                                  <div className="space-y-1">
                                    {mEntries.length > 0 && (
                                      <div className="text-[11px] font-mono font-black text-indigo-900">
                                        {mQty} {mQty === 1 ? 'Order' : 'Orders'}
                                      </div>
                                    )}
                                    {mEntries.map((ent) => (
                                      <button
                                        key={ent.id}
                                        type="button"
                                        onClick={() => setEditFcDateModal({
                                          id: ent.id,
                                          oaNo,
                                          soNo: so.soNo,
                                          itemCode,
                                          itemName: so.productModel || itemCode,
                                          customerName: so.customerName,
                                          isStandaloneForecast: so.isStandaloneForecast,
                                          horizonMonths: so.horizonMonths,
                                          approvalStatus: ent.approvalStatus || fcSt,
                                          date: ent.date,
                                          qty: ent.qty,
                                          remarks: ent.remarks || ''
                                        })}
                                        title="Click to edit date, quantity, or reject"
                                        className="w-full px-1.5 py-1 rounded-lg bg-emerald-100/90 hover:bg-emerald-200 text-emerald-950 border border-emerald-300 text-[10px] font-mono font-bold cursor-pointer transition-colors"
                                      >
                                        {Number(ent.date.slice(8, 10))} {m.shortLabel}: {ent.qty}
                                      </button>
                                    ))}
                                    {canApprove && (
                                      <button
                                        type="button"
                                        onClick={() => setEditFcDateModal({
                                          id: null,
                                          oaNo,
                                          soNo: so.soNo,
                                          itemCode,
                                          itemName: so.productModel || itemCode,
                                          customerName: so.customerName,
                                          isStandaloneForecast: so.isStandaloneForecast,
                                          horizonMonths: so.horizonMonths,
                                          approvalStatus: fcSt,
                                          date: `${m.key}-15`,
                                          qty: 1,
                                          remarks: ''
                                        })}
                                        className="w-full px-1.5 py-0.5 rounded-md border border-dashed border-gray-300 hover:border-purple-400 hover:bg-purple-50 text-[9px] font-bold text-gray-500 hover:text-purple-800 cursor-pointer"
                                      >
                                        + Date
                                      </button>
                                    )}
                                  </div>
                                </td>
                              );
                            })}
                            <td className="py-3 px-3 text-center align-top">
                              <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                                fcSt === 'APPROVED'
                                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                  : fcSt === 'PENDING_CEO_APPROVAL'
                                  ? 'bg-amber-50 text-amber-800 border-amber-200'
                                  : fcSt === 'REJECTED'
                                  ? 'bg-rose-50 text-rose-800 border-rose-200'
                                  : 'bg-gray-100 text-gray-600 border-gray-200'
                              }`}>
                                {fcSt === 'APPROVED' ? 'Approved by CEO' : fcSt === 'PENDING_CEO_APPROVAL' ? 'Pending CEO' : fcSt === 'REJECTED' ? 'Rejected' : 'Draft'}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right align-top">
                              {canApprove && fcSt !== 'APPROVED' ? (
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      approveOaForecast(oaNo);
                                      setFeedback({ type: 'success', message: `Forecast Projection for ${oaNo} approved! Reflected in Sales & released to Production Planner & MRP.` });
                                    }}
                                    className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold cursor-pointer inline-flex items-center gap-1"
                                  >
                                    <Check className="w-3 h-3" />
                                    <span>Approve</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setRejectModal({ type: 'forecast', id: oaNo, code: oaNo });
                                      setRejectReason('');
                                    }}
                                    className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-bold cursor-pointer inline-flex items-center gap-1"
                                  >
                                    <X className="w-3 h-3" />
                                    <span>Reject</span>
                                  </button>
                                </div>
                              ) : (
                                <span className="text-[10px] font-semibold text-emerald-700">
                                  {fcSt === 'APPROVED' ? 'Released to Production' : 'View Only'}
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })()}

        {/* ================================================================= */}
        {/* PURCHASE ORDER (PO) APPROVAL QUEUE & REGISTER (CEO GOVERNANCE)    */}
        {/* ================================================================= */}
        {(activeNav === 'po-approvals' || activeNav === 'pos-all') && (() => {
          const q = searchQuery.trim().toLowerCase();
          const filteredPos = purchaseOrders.filter((po) => {
            const st = String(po.status || '').toUpperCase();
            if (poStatusFilter === 'PENDING_APPROVAL' && st !== 'PENDING_APPROVAL') return false;
            if (poStatusFilter === 'APPROVED' && !['APPROVED', 'SENT_TO_SUPPLIER', 'PARTIALLY_RECEIVED', 'FULLY_RECEIVED', 'COMPLETED'].includes(st)) return false;
            if (poStatusFilter === 'REJECTED' && st !== 'REJECTED') return false;
            if (!q) return true;
            return (
              String(po.poNumber || '').toLowerCase().includes(q) ||
              String(po.vendorName || '').toLowerCase().includes(q) ||
              String(po.itemCode || '').toLowerCase().includes(q) ||
              String(po.itemName || '').toLowerCase().includes(q)
            );
          });
          const approvedPoCount = purchaseOrders.filter((p) => ['APPROVED', 'SENT_TO_SUPPLIER', 'PARTIALLY_RECEIVED', 'FULLY_RECEIVED', 'COMPLETED'].includes(String(p.status || '').toUpperCase())).length;
          const rejectedPoCount = purchaseOrders.filter((p) => String(p.status || '').toUpperCase() === 'REJECTED').length;

          return (
            <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
                <div>
                  <h2 className="text-base sm:text-lg font-extrabold text-gray-900">
                    Purchase Orders (PO) — CEO Approval Queue &amp; Register
                  </h2>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Every Purchase Order created by Purchase awaits CEO review. Inspect, edit, approve, or reject POs directly from here.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search PO #, vendor, item..."
                      className="pl-8 pr-3 py-1.5 rounded-full border border-gray-200 bg-gray-50 text-xs w-52"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'PENDING_APPROVAL', label: `Pending CEO (${pendingPOs.length})` },
                  { id: 'APPROVED', label: `Approved (${approvedPoCount})` },
                  { id: 'REJECTED', label: `Rejected (${rejectedPoCount})` },
                  { id: 'ALL', label: `All POs (${purchaseOrders.length})` }
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => { setPoStatusFilter(f.id); setCurrentPage(1); }}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer border transition-colors ${
                      poStatusFilter === f.id
                        ? 'bg-purple-700 text-white border-purple-700'
                        : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="overflow-x-auto border border-gray-200 rounded-2xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gray-50 border-b border-gray-200 text-[10px] uppercase tracking-wider text-gray-600">
                    <tr>
                      <th className="py-3 px-4 font-bold">PO Number</th>
                      <th className="py-3 px-4 font-bold">Vendor</th>
                      <th className="py-3 px-4 font-bold">Item &amp; Qty</th>
                      <th className="py-3 px-4 text-right font-bold">Total Amount (₹)</th>
                      <th className="py-3 px-4 font-bold">Delivery Due</th>
                      <th className="py-3 px-4 font-bold">Status</th>
                      <th className="py-3 px-4 text-right font-bold">CEO Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredPos.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-12 text-center text-gray-400">
                          No Purchase Orders found in this queue.
                        </td>
                      </tr>
                    ) : (
                      filteredPos.slice((currentPage - 1) * pageSize, currentPage * pageSize).map((po) => {
                        const poKey = po.poNumber || po.id;
                        const st = String(po.status || '').toUpperCase();
                        return (
                          <tr key={po.id || poKey} className="hover:bg-purple-50/30">
                            <td className="py-3 px-4 font-mono font-bold text-indigo-800">
                              {poKey}
                              <span className="block text-[10px] font-normal text-gray-500">{po.poType || 'RAW_MATERIAL'}</span>
                            </td>
                            <td className="py-3 px-4">
                              <div className="font-semibold text-gray-900">{po.vendorName || po.vendorCode || '—'}</div>
                              <div className="text-[10px] font-mono text-gray-500">By: {po.createdBy || 'Purchase Staff'}</div>
                            </td>
                            <td className="py-3 px-4">
                              <div className="font-mono font-bold text-purple-800">{po.itemCode || po.lines?.[0]?.itemCode || '—'}</div>
                              <div className="text-[11px] text-gray-600">
                                {po.quantity || 0} {po.uom || 'NOS'} @ ₹{Number(po.rate || 0).toLocaleString('en-IN')}
                              </div>
                            </td>
                            <td className="py-3 px-4 text-right font-mono font-extrabold text-gray-900">
                              ₹{Number(po.totalAmount || 0).toLocaleString('en-IN')}
                            </td>
                            <td className="py-3 px-4 font-mono text-gray-600">{po.expectedDeliveryDate || '—'}</td>
                            <td className="py-3 px-4">
                              <StatusBadge status={po.status || 'PENDING_APPROVAL'} />
                              {po.rejectionReason && st === 'REJECTED' && (
                                <span className="block text-[10px] text-rose-700 mt-0.5 max-w-[180px] truncate" title={po.rejectionReason}>
                                  {po.rejectionReason}
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-4 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setViewPo(po)}
                                  className="p-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 cursor-pointer"
                                  title="Inspect PO"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                </button>
                                {canApprove && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => setEditPoModal({
                                        id: po.id,
                                        poNumber: poKey,
                                        vendorName: po.vendorName || '',
                                        itemCode: po.itemCode || po.lines?.[0]?.itemCode || '',
                                        itemName: po.itemName || po.lines?.[0]?.itemName || '',
                                        quantity: Number(po.quantity || 1),
                                        rate: Number(po.rate || 0),
                                        totalAmount: Number(po.totalAmount || 0),
                                        expectedDeliveryDate: po.expectedDeliveryDate || '',
                                        purchaseConditions: po.purchaseConditions || ''
                                      })}
                                      className="p-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 cursor-pointer"
                                      title="Edit PO (CEO)"
                                    >
                                      <Edit3 className="w-3.5 h-3.5" />
                                    </button>
                                    {st === 'PENDING_APPROVAL' && (
                                      <>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            approvePO(po.id, currentEmployee);
                                            setFeedback({ type: 'success', message: `Purchase Order ${poKey} approved by CEO! Notified Purchase & Stores.` });
                                          }}
                                          className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold cursor-pointer inline-flex items-center gap-1"
                                        >
                                          <Check className="w-3 h-3" />
                                          <span>Approve</span>
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setRejectModal({ type: 'po', id: po.id, code: poKey });
                                            setRejectReason('');
                                          }}
                                          className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-bold cursor-pointer inline-flex items-center gap-1"
                                        >
                                          <X className="w-3 h-3" />
                                          <span>Reject</span>
                                        </button>
                                      </>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (window.confirm(`Archive Purchase Order ${poKey} to Deleted Archive?`)) {
                                          deletePO(po.id, 'Archived by CEO');
                                          setFeedback({ type: 'info', message: `Purchase Order ${poKey} moved to Deleted Archive.` });
                                        }
                                      }}
                                      className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 cursor-pointer"
                                      title="Archive PO"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              <PaginationBar
                currentPage={currentPage}
                totalItems={filteredPos.length}
                pageSize={pageSize}
                onPageChange={setCurrentPage}
              />
            </div>
          );
        })()}

        {/* VENDORS / PARTNERS APPROVAL QUEUE (CEO GOVERNANCE)                */}
        {activeNav === 'vendor-approvals' && (() => {
          const filteredVendors = vendors.filter((v) => {
            const st = String(v.status || '').toUpperCase();
            if (vendorStatusFilter === 'ALL') return true;
            return st === vendorStatusFilter;
          });
          const approvedVenCnt = vendors.filter((v) => String(v.status || '').toUpperCase() === 'APPROVED').length;
          const rejectedVenCnt = vendors.filter((v) => String(v.status || '').toUpperCase() === 'REJECTED').length;
          return (
            <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
                <div>
                  <h2 className="text-base sm:text-lg font-extrabold text-gray-900">Vendors / Partners — CEO Approval Queue</h2>
                  <p className="text-xs text-gray-500 mt-0.5">Every Vendor registered by Purchase Staff awaits CEO approval before becoming Active.</p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: 'PENDING_APPROVAL', label: `Pending CEO (${pendingVendors.length})` },
                    { id: 'APPROVED', label: `Approved (${approvedVenCnt})` },
                    { id: 'REJECTED', label: `Rejected (${rejectedVenCnt})` },
                    { id: 'ALL', label: `All (${vendors.length})` }
                  ].map((f) => (
                    <button key={f.id} type="button" onClick={() => setVendorStatusFilter(f.id)} className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer border ${vendorStatusFilter === f.id ? 'bg-purple-700 text-white border-purple-700' : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'}`}>
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="overflow-x-auto border border-gray-200 rounded-2xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gray-50 border-b border-gray-200 text-[10px] uppercase tracking-wider text-gray-600">
                    <tr>
                      <th className="py-3 px-4 font-bold">Vendor Code</th>
                      <th className="py-3 px-4 font-bold">Vendor Name</th>
                      <th className="py-3 px-4 font-bold">Type / GSTIN</th>
                      <th className="py-3 px-4 font-bold">City</th>
                      <th className="py-3 px-4 font-bold">Status</th>
                      <th className="py-3 px-4 text-right font-bold">CEO Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredVendors.length === 0 ? (
                      <tr><td colSpan={6} className="py-12 text-center text-gray-400">No Vendors in this queue.</td></tr>
                    ) : filteredVendors.map((v) => {
                      const vKey = v.code || v.id;
                      const st = String(v.status || '').toUpperCase();
                      return (
                        <tr key={v.id || vKey} className="hover:bg-purple-50/30">
                          <td className="py-3 px-4 font-mono font-bold text-indigo-800">{vKey}</td>
                          <td className="py-3 px-4 font-semibold text-gray-900">{v.name || v.partner_name}</td>
                          <td className="py-3 px-4">{v.partnerType || v.type || 'Supplier'}<span className="block text-[10px] font-mono text-gray-500">{v.gstin || '—'}</span></td>
                          <td className="py-3 px-4">{v.city || '—'}</td>
                          <td className="py-3 px-4"><StatusBadge status={v.status || 'PENDING_APPROVAL'} /></td>
                          <td className="py-3 px-4 text-right">
                            {canApprove && st === 'PENDING_APPROVAL' ? (
                              <div className="inline-flex items-center gap-1.5">
                                <button type="button" onClick={() => { approveVendor(v.id || vKey, currentEmployee); setFeedback({ type: 'success', message: `Vendor ${vKey} approved by CEO! Now Active in Purchase Portal.` }); }} className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold cursor-pointer inline-flex items-center gap-1"><Check className="w-3 h-3" /><span>Approve</span></button>
                                <button type="button" onClick={() => { setRejectModal({ type: 'vendor', id: v.id || vKey, code: vKey }); setRejectReason(''); }} className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-bold cursor-pointer inline-flex items-center gap-1"><X className="w-3 h-3" /><span>Reject</span></button>
                              </div>
                            ) : <span className="text-[10px] text-gray-500">{v.approvedBy || v.rejectedBy || '—'}</span>}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })()}

        {/* DELETED ARCHIVE (CEO RESTORE & GOVERNANCE) */}
        {activeNav === 'deleted-archive' && (
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-5">
            <div className="pb-3 border-b border-gray-100">
              <h2 className="text-base sm:text-lg font-extrabold text-gray-900">Deleted Items &amp; BOMs Archive</h2>
              <p className="text-xs text-gray-500 mt-0.5">Archived specifications managed by CEO. Restore any record to Drafts when needed.</p>
            </div>
            <div className="space-y-4">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">Archived Items ({deletedItems.length})</h3>
                {deletedItems.length === 0 ? (
                  <p className="text-xs text-gray-400 p-4 rounded-xl bg-gray-50">No deleted items in archive.</p>
                ) : (
                  <div className="divide-y divide-gray-100 border border-gray-100 rounded-2xl">
                    {deletedItems.map((it) => (
                      <div key={it.id || it.code} className="p-3.5 flex items-center justify-between text-xs">
                        <div>
                          <span className="font-mono font-bold text-gray-900">{it.code}</span> · {it.name}
                          <span className="block text-[10px] text-gray-500">{it.deleteReason || 'Archived'}</span>
                        </div>
                        {canApprove && (
                          <button
                            type="button"
                            onClick={() => { restoreItem(it.id || it.code); setFeedback({ type: 'success', message: `Restored item ${it.code} to Drafts.` }); }}
                            className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>Restore</span>
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">Archived BOMs ({deletedBoms.length})</h3>
                {deletedBoms.length === 0 ? (
                  <p className="text-xs text-gray-400 p-4 rounded-xl bg-gray-50">No deleted BOMs in archive.</p>
                ) : (
                  <div className="divide-y divide-gray-100 border border-gray-100 rounded-2xl">
                    {deletedBoms.map((b) => (
                      <div key={b.id || b.bomNumber} className="p-3.5 flex items-center justify-between text-xs">
                        <div>
                          <span className="font-mono font-bold text-gray-900">{b.bomNumber}</span> · {b.parentItemCode || b.productModel}
                          <span className="block text-[10px] text-gray-500">{b.deleteReason || 'Archived'}</span>
                        </div>
                        {canApprove && (
                          <button
                            type="button"
                            onClick={() => { restoreBOM(b.id || b.bomNumber); setFeedback({ type: 'success', message: `Restored BOM ${b.bomNumber} to Drafts.` }); }}
                            className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>Restore</span>
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">Archived Sales Orders &amp; OAs ({deletedSalesOrders.length})</h3>
                {deletedSalesOrders.length === 0 ? (
                  <p className="text-xs text-gray-400 p-4 rounded-xl bg-gray-50">No deleted Sales Orders in archive.</p>
                ) : (
                  <div className="divide-y divide-gray-100 border border-gray-100 rounded-2xl">
                    {deletedSalesOrders.map((so) => {
                      const soNo = so.so_no || so.soNumber || so.id;
                      return (
                        <div key={soNo} className="p-3.5 flex items-center justify-between text-xs">
                          <div>
                            <span className="font-mono font-bold text-gray-900">{soNo}</span> · {so.oa_no || so.oaNumber || 'OA'} · {so.customerName || so.customer_name}
                            <span className="block text-[10px] text-gray-500">{so.deleteReason || 'Archived'}</span>
                          </div>
                          {canApprove && (
                            <button
                              type="button"
                              onClick={() => { restoreSalesOrder(soNo); setFeedback({ type: 'success', message: `Restored Sales Order ${soNo} to Draft OA.` }); }}
                              className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold inline-flex items-center gap-1 cursor-pointer"
                            >
                              <RotateCcw className="w-3 h-3" />
                              <span>Restore</span>
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">Archived Purchase Orders ({deletedPurchaseOrders.length})</h3>
                {deletedPurchaseOrders.length === 0 ? (
                  <p className="text-xs text-gray-400 p-4 rounded-xl bg-gray-50">No deleted Purchase Orders in archive.</p>
                ) : (
                  <div className="divide-y divide-gray-100 border border-gray-100 rounded-2xl">
                    {deletedPurchaseOrders.map((po) => {
                      const poKey = po.poNumber || po.id;
                      return (
                        <div key={po.id || poKey} className="p-3.5 flex items-center justify-between text-xs">
                          <div>
                            <span className="font-mono font-bold text-gray-900">{poKey}</span> · {po.vendorName || 'Vendor'} · ₹{Number(po.totalAmount || 0).toLocaleString('en-IN')}
                            <span className="block text-[10px] text-gray-500">{po.deletionReason || po.deleteReason || 'Archived'}</span>
                          </div>
                          {canApprove && (
                            <button
                              type="button"
                              onClick={() => { restorePO(po.id); setFeedback({ type: 'success', message: `Restored Purchase Order ${poKey}.` }); }}
                              className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold inline-flex items-center gap-1 cursor-pointer"
                            >
                              <RotateCcw className="w-3 h-3" />
                              <span>Restore</span>
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* =================================================================== */}
      {/* MODAL: VIEW FULL ITEM SPECS & CEO APPROVAL                          */}
      {/* =================================================================== */}
      {viewItem && (
        <div onClick={() => setViewItem(null)} className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-gray-100 overflow-hidden max-h-[88vh] flex flex-col">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="font-mono font-bold text-sm text-gray-900">{viewItem.code || viewItem.item_code}</span>
                <StatusBadge status={viewItem.status || 'APPROVED'} />
              </div>
              <button type="button" onClick={() => setViewItem(null)} className="text-gray-400 hover:text-black cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-4 text-xs">
              <div>
                <h3 className="text-base font-bold text-gray-900">{viewItem.name || viewItem.item_name}</h3>
                <p className="text-gray-600 mt-1">{viewItem.description || 'No description provided.'}</p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-purple-50/40 border border-purple-100">
                <div><span className="text-gray-500 block">Item Type</span><strong>{viewItem.type || 'Component'}</strong></div>
                <div><span className="text-gray-500 block">Category</span><strong>{viewItem.category || 'Mechanical'}</strong></div>
                <div><span className="text-gray-500 block">Stock UOM</span><strong>{viewItem.uom || 'Nos'}</strong></div>
                <div><span className="text-gray-500 block">Make or Buy</span><strong>{viewItem.makeOrBuy || 'Buy'}</strong></div>
                <div><span className="text-gray-500 block">QC Required</span><strong>{viewItem.qcRequired ? 'Yes (Mandatory)' : 'No'}</strong></div>
                <div><span className="text-gray-500 block">Created By</span><strong>{viewItem.createdBy || 'Engineering Staff'}</strong></div>
              </div>
              <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200 space-y-1">
                <div className="font-bold text-amber-900 flex items-center gap-1.5">
                  <QrCode className="w-4 h-4" />
                  <span>Item Traceability: {viewItem.isTraceable ? 'Yes — Tracked' : 'No — Standard Qty'}</span>
                </div>
                {viewItem.isTraceable && (
                  <div className="grid grid-cols-2 gap-2 pt-1 text-[11px] text-amber-950">
                    <div>Mode: <strong>{viewItem.traceabilityMode || 'INDIVIDUAL'}</strong></div>
                    <div>Prefix: <strong className="font-mono">{viewItem.serialPrefix || '—'}</strong></div>
                    <div>Marking: <strong>{viewItem.markingMethod || 'Laser DPM & DataMatrix QR'}</strong></div>
                    <div>Checkpoints: <strong>{viewItem.traceabilityCheckpoint || 'ALL_STAGES'}</strong></div>
                  </div>
                )}
              </div>
              {(() => {
                const entries = Object.entries(ITEM_OPTIONAL_LABELS)
                  .map(([k, label]) => [k, label, viewItem.optionalValues?.[k] ?? viewItem[k]])
                  .filter(([, , val]) => val !== undefined && val !== null && String(val).trim() !== '');
                if (entries.length === 0) return null;
                return (
                  <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 space-y-2">
                    <span className="font-bold text-gray-800 block">Additional Information</span>
                    <div className="grid grid-cols-2 gap-2.5">
                      {entries.map(([k, label, val]) => (
                        <div key={k}>
                          <span className="text-[10px] text-gray-500 block">{label}</span>
                          <strong className="text-gray-900">{String(val)}</strong>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}
            </div>
            <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex items-center justify-end gap-2">
              {String(viewItem.status || '').toUpperCase() === 'PENDING_APPROVAL' && canApprove && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setRejectModal({ type: 'item', id: viewItem.id || viewItem.code, code: viewItem.code || viewItem.item_code });
                      setRejectReason('');
                    }}
                    className="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs cursor-pointer"
                  >
                    Reject
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApproveItem(viewItem)}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs cursor-pointer"
                  >
                    Approve Item
                  </button>
                </>
              )}
              <button type="button" onClick={() => setViewItem(null)} className="px-4 py-2 rounded-xl bg-white border border-gray-200 text-xs font-bold text-gray-700 cursor-pointer">
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL: VIEW FULL BOM & CEO APPROVAL                                 */}
      {/* =================================================================== */}
      {viewBom && (
        <div onClick={() => setViewBom(null)} className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-3xl max-w-3xl w-full shadow-2xl border border-gray-100 overflow-hidden max-h-[88vh] flex flex-col">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="font-mono font-bold text-sm text-gray-900">{viewBom.bomNumber}</span>
                <span className="text-xs font-semibold text-indigo-700">{viewBom.revision || 'Rev 1.0'}</span>
                <StatusBadge status={viewBom.status || 'APPROVED'} />
              </div>
              <button type="button" onClick={() => setViewBom(null)} className="text-gray-400 hover:text-black cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-4 text-xs">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-2xl bg-indigo-50/40 border border-indigo-100">
                <div><span className="text-gray-500 block">Parent Item</span><strong>{viewBom.parentItemCode || viewBom.productModel}</strong></div>
                <div><span className="text-gray-500 block">Base Qty</span><strong>{viewBom.baseQuantity || 1} {viewBom.uom || 'Nos'}</strong></div>
                <div><span className="text-gray-500 block">Effective From</span><strong className="font-mono">{viewBom.effectiveFrom || '—'}</strong></div>
                <div><span className="text-gray-500 block">Effective To</span><strong className="font-mono">{viewBom.effectiveTo || 'Open'}</strong></div>
              </div>
              <div className="overflow-x-auto rounded-2xl border border-gray-100">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gray-50 text-gray-500 uppercase text-[10px]">
                    <tr>
                      <th className="py-2.5 px-3">Op Seq</th>
                      <th className="py-2.5 px-3">Component</th>
                      <th className="py-2.5 px-3">Qty / UOM</th>
                      <th className="py-2.5 px-3">Scrap / Loss</th>
                      <th className="py-2.5 px-3">Issue Location</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {(viewBom.components || []).map((c, idx) => (
                      <tr key={idx}>
                        <td className="py-2 px-3 font-mono">{c.operationSequence || (idx + 1) * 10}</td>
                        <td className="py-2 px-3">
                          <span className="font-mono font-bold text-gray-900">{c.itemCode}</span>
                          <span className="block text-[11px] text-gray-500">{c.itemName}</span>
                        </td>
                        <td className="py-2 px-3 font-mono">{c.quantity} {c.uom || 'Nos'}</td>
                        <td className="py-2 px-3 font-mono">{c.scrapPercentage || 0}% / {c.processLossPct || 0}%</td>
                        <td className="py-2 px-3">{c.issueLocation || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex items-center justify-end gap-2">
              {String(viewBom.status || '').toUpperCase() === 'PENDING_APPROVAL' && canApprove && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setRejectModal({ type: 'bom', id: viewBom.id || viewBom.bomNumber, code: viewBom.bomNumber });
                      setRejectReason('');
                    }}
                    className="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs cursor-pointer"
                  >
                    Reject
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApproveBom(viewBom)}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs cursor-pointer"
                  >
                    Approve BOM
                  </button>
                </>
              )}
              <button type="button" onClick={() => setViewBom(null)} className="px-4 py-2 rounded-xl bg-white border border-gray-200 text-xs font-bold text-gray-700 cursor-pointer">
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL: CEO EDIT ITEM SPECIFICATIONS                                 */}
      {/* =================================================================== */}
      {editItemModal && (
        <div onClick={() => setEditItemModal(null)} className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="text-sm font-bold text-gray-900">Edit Item ({editItemModal.code})</h3>
              <button type="button" onClick={() => setEditItemModal(null)} className="text-gray-400 hover:text-black cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!editItemModal.name.trim()) {
                  setFeedback({ type: 'error', message: 'Item Name is required.' });
                  return;
                }
                const patch = {
                  name: editItemModal.name.trim(),
                  description: editItemModal.description,
                  type: editItemModal.type,
                  category: editItemModal.category,
                  uom: editItemModal.uom,
                  makeOrBuy: editItemModal.makeOrBuy,
                  procurementType: editItemModal.makeOrBuy,
                  qcRequired: editItemModal.qcRequired,
                  isTraceable: editItemModal.isTraceable,
                  traceabilityMode: editItemModal.traceabilityMode,
                  standardCost: Number(editItemModal.standardCost || 0)
                };
                updateItem(editItemModal.id || editItemModal.code, patch);
                if (viewItem && (viewItem.id === editItemModal.id || viewItem.code === editItemModal.code)) {
                  setViewItem({ ...viewItem, ...patch });
                }
                setFeedback({ type: 'success', message: `Item ${editItemModal.code} updated by CEO and synced across modules.` });
                setEditItemModal(null);
              }}
              className="space-y-3 text-xs"
            >
              <div>
                <label className="block font-bold text-gray-700 mb-1">Item Name *</label>
                <input type="text" required value={editItemModal.name} onChange={(e) => setEditItemModal({ ...editItemModal, name: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50" />
              </div>
              <div>
                <label className="block font-bold text-gray-700 mb-1">Description</label>
                <textarea rows={2} value={editItemModal.description} onChange={(e) => setEditItemModal({ ...editItemModal, description: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Stock UOM</label>
                  <input type="text" value={editItemModal.uom} onChange={(e) => setEditItemModal({ ...editItemModal, uom: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50" />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Make / Buy</label>
                  <select value={editItemModal.makeOrBuy} onChange={(e) => setEditItemModal({ ...editItemModal, makeOrBuy: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50">
                    <option value="Buy">Buy</option>
                    <option value="Make">Make</option>
                    <option value="Subcontract">Subcontract</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">QC Required</label>
                  <select value={editItemModal.qcRequired ? 'Yes' : 'No'} onChange={(e) => setEditItemModal({ ...editItemModal, qcRequired: e.target.value === 'Yes' })} className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50">
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Standard Cost (₹)</label>
                  <input type="text" inputMode="decimal" value={editItemModal.standardCost} onChange={(e) => setEditItemModal({ ...editItemModal, standardCost: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 font-mono" />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                <button type="button" onClick={() => setEditItemModal(null)} className="px-4 py-2 rounded-full border border-gray-200 font-bold text-gray-700 cursor-pointer">Cancel</button>
                <button type="submit" className="px-5 py-2 rounded-full bg-[#272727] text-white font-bold cursor-pointer">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL: CEO EDIT BOM MASTER                                          */}
      {/* =================================================================== */}
      {editBomModal && (
        <div onClick={() => setEditBomModal(null)} className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[88vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="text-sm font-bold text-gray-900">Edit BOM ({editBomModal.bomNumber})</h3>
              <button type="button" onClick={() => setEditBomModal(null)} className="text-gray-400 hover:text-black cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const bomPatch = {
                  description: editBomModal.description,
                  revision: editBomModal.revision,
                  effectiveFrom: editBomModal.effectiveFrom,
                  effectiveTo: editBomModal.effectiveTo,
                  baseQuantity: Number(editBomModal.baseQuantity || 1),
                  uom: editBomModal.uom,
                  components: editBomModal.components
                };
                updateBOM(editBomModal.id || editBomModal.bomNumber, bomPatch);
                if (viewBom && (viewBom.id === editBomModal.id || viewBom.bomNumber === editBomModal.bomNumber)) {
                  setViewBom({ ...viewBom, ...bomPatch });
                }
                setFeedback({ type: 'success', message: `BOM ${editBomModal.bomNumber} updated by CEO cleanly.` });
                setEditBomModal(null);
              }}
              className="space-y-3 text-xs"
            >
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Revision</label>
                  <input type="text" value={editBomModal.revision} onChange={(e) => setEditBomModal({ ...editBomModal, revision: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50" />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Effective From</label>
                  <input type="text" value={editBomModal.effectiveFrom} onChange={(e) => setEditBomModal({ ...editBomModal, effectiveFrom: e.target.value })} placeholder="YYYY-MM-DD" className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 font-mono" />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Effective To</label>
                  <input type="text" value={editBomModal.effectiveTo} onChange={(e) => setEditBomModal({ ...editBomModal, effectiveTo: e.target.value })} placeholder="YYYY-MM-DD" className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 font-mono" />
                </div>
              </div>
              <div>
                <label className="block font-bold text-gray-700 mb-1">Description</label>
                <input type="text" value={editBomModal.description} onChange={(e) => setEditBomModal({ ...editBomModal, description: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50" />
              </div>
              <div className="space-y-2">
                <label className="block font-bold text-gray-700">Components ({editBomModal.components.length})</label>
                <div className="max-h-48 overflow-y-auto divide-y divide-gray-100 border border-gray-200 rounded-xl p-2 space-y-1">
                  {editBomModal.components.map((comp, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-2 pt-1 items-center">
                      <span className="col-span-4 font-mono font-bold truncate">{comp.itemCode}</span>
                      <input
                        type="text"
                        inputMode="decimal"
                        value={comp.quantity}
                        onChange={(e) => {
                          const next = [...editBomModal.components];
                          next[idx] = { ...next[idx], quantity: e.target.value };
                          setEditBomModal({ ...editBomModal, components: next });
                        }}
                        className="col-span-3 px-2 py-1 rounded border border-gray-200 font-mono"
                      />
                      <input
                        type="text"
                        value={comp.uom || 'Nos'}
                        onChange={(e) => {
                          const next = [...editBomModal.components];
                          next[idx] = { ...next[idx], uom: e.target.value };
                          setEditBomModal({ ...editBomModal, components: next });
                        }}
                        className="col-span-2 px-2 py-1 rounded border border-gray-200"
                      />
                      <input
                        type="text"
                        value={comp.issueLocation || ''}
                        placeholder="Issue Loc"
                        onChange={(e) => {
                          const next = [...editBomModal.components];
                          next[idx] = { ...next[idx], issueLocation: e.target.value };
                          setEditBomModal({ ...editBomModal, components: next });
                        }}
                        className="col-span-3 px-2 py-1 rounded border border-gray-200"
                      />
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                <button type="button" onClick={() => setEditBomModal(null)} className="px-4 py-2 rounded-full border border-gray-200 font-bold text-gray-700 cursor-pointer">Cancel</button>
                <button type="submit" className="px-5 py-2 rounded-full bg-[#272727] text-white font-bold cursor-pointer">Save BOM</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL: VIEW SALES ORDER & ORDER ACKNOWLEDGEMENT (OA)                */}
      {/* =================================================================== */}
      {viewSo && (() => {
        const soNo = viewSo.so_no || viewSo.soNumber || viewSo.id;
        const oaNo = viewSo.oa_no || viewSo.oaNumber || (soNo ? String(soNo).replace(/^SO-/, 'OA-') : '—');
        const stNorm = String(viewSo.status || 'Draft').toUpperCase();
        const isPending = ['DRAFT', 'PENDING_APPROVAL', 'PENDING APPROVAL'].includes(stNorm);
        return (
          <div onClick={() => setViewSo(null)} className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-gray-100 overflow-hidden max-h-[88vh] flex flex-col">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono font-bold text-sm text-purple-800">{soNo}</span>
                  <span className="font-mono font-bold text-xs px-2 py-0.5 rounded bg-indigo-50 text-indigo-800 border border-indigo-200">{oaNo}</span>
                  <StatusBadge status={viewSo.status || 'Pending Approval'} />
                </div>
                <button type="button" onClick={() => setViewSo(null)} className="text-gray-400 hover:text-black cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-6 overflow-y-auto space-y-4 text-xs">
                <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-indigo-900">Order Acknowledgement (OA) Details</span>
                    <span className="font-mono font-bold text-indigo-800">{viewSo.oa_date || viewSo.order_date || '—'}</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <div><span className="text-gray-500 block">OA Status</span><strong>{viewSo.oa_status || 'Pending CEO Approval'}</strong></div>
                    <div><span className="text-gray-500 block">Customer</span><strong>{viewSo.customerName || viewSo.customer_name}</strong></div>
                    <div><span className="text-gray-500 block">Customer PO</span><strong className="font-mono">{viewSo.customer_po_no || 'N/A'}</strong></div>
                    <div><span className="text-gray-500 block">Delivery Date</span><strong className="font-mono">{viewSo.delivery_date || '—'}</strong></div>
                    <div><span className="text-gray-500 block">Payment Terms</span><strong>{viewSo.payment_terms || 'Net 30'}</strong></div>
                    <div><span className="text-gray-500 block">Grand Total</span><strong className="font-mono text-purple-900">₹{Number(viewSo.grand_total || viewSo.total_amount || 0).toLocaleString('en-IN')}</strong></div>
                    <div>
                      <span className="text-gray-500 block">Third Party Inspection</span>
                      <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        (viewSo.thirdPartyInspection || viewSo.third_party_inspection)
                          ? 'bg-amber-100 text-amber-900 border border-amber-300'
                          : 'bg-gray-100 text-gray-600'
                      }`}>
                        {(viewSo.thirdPartyInspection || viewSo.third_party_inspection)
                          ? `Required${viewSo.thirdPartyInspectionAgency ? ` (${viewSo.thirdPartyInspectionAgency})` : ''}`
                          : 'Not Needed'}
                      </span>
                    </div>
                  </div>
                  {(() => {
                    const oaRef = viewSo.oa_no || viewSo.oaNumber || viewSo.so_no || '';
                    const soQty = Number(viewSo.orderedQuantity || viewSo.qty || viewSo.items?.[0]?.ordered_quantity || 0);
                    const entries = oaForecasts
                      .filter((f) => f.oaNo === oaRef || f.soNo === viewSo.so_no)
                      .sort((a, b) => String(a.date).localeCompare(String(b.date)));
                    const scheduled = entries.reduce((sum, x) => sum + Number(x.qty || 0), 0);
                    const bal = Math.max(0, soQty - scheduled);
                    return (
                      <div className="p-3 rounded-xl bg-white border border-purple-200 space-y-2">
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <span className="font-bold text-purple-900 text-[11px] uppercase tracking-wider">
                            Sale Order Forecast Projection
                          </span>
                          <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold">
                            <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-800 border border-indigo-200">
                              Projected: {scheduled} / {soQty} Nos
                            </span>
                            <span className={`px-2 py-0.5 rounded border ${
                              bal === 0 ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-amber-50 text-amber-900 border-amber-300'
                            }`}>
                              Balance: {bal} Nos
                            </span>
                          </div>
                        </div>
                        {entries.length === 0 ? (
                          <div className="text-[11px] text-gray-400 italic">No projection dates entered by Sales yet.</div>
                        ) : (
                          <div className="flex flex-wrap gap-1.5">
                            {entries.map((ent) => (
                              <span key={ent.id} className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-950 font-mono font-bold text-[10px]">
                                {ent.date}: {ent.qty} Nos
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })()}
                  {viewSo.acknowledgement_terms && (
                    <div className="p-2.5 rounded-xl bg-white border border-indigo-100 text-gray-700">
                      <span className="font-bold text-indigo-700 block text-[10px] uppercase">OA Terms</span>
                      {viewSo.acknowledgement_terms}
                    </div>
                  )}
                </div>
                {viewSo.items && viewSo.items.length > 0 && (
                  <div className="border border-gray-200 rounded-2xl overflow-hidden">
                    <div className="bg-gray-50 px-4 py-2 font-bold text-gray-700">Ordered Items ({viewSo.items.length})</div>
                    <table className="w-full text-left">
                      <thead className="bg-gray-50 border-b border-gray-200 text-[10px] uppercase text-gray-500">
                        <tr>
                          <th className="py-2 px-3">Item Code</th>
                          <th className="py-2 px-3">Description</th>
                          <th className="py-2 px-3 text-center">Qty</th>
                          <th className="py-2 px-3 text-right">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {viewSo.items.map((it, idx) => (
                          <tr key={idx}>
                            <td className="py-2 px-3 font-mono font-bold text-purple-700">{it.item_code}</td>
                            <td className="py-2 px-3 text-gray-800">{it.item_description || it.item_code}</td>
                            <td className="py-2 px-3 text-center font-mono font-bold">{it.ordered_quantity}</td>
                            <td className="py-2 px-3 text-right font-mono font-bold">₹{Number(it.line_total || (it.ordered_quantity * it.unit_price) || 0).toLocaleString('en-IN')}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                {viewSo.rejection_reason && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800">
                    <strong>Rejection Reason:</strong> {viewSo.rejection_reason}
                  </div>
                )}
              </div>
              <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-end gap-2 bg-gray-50/70">
                <button type="button" onClick={() => setViewSo(null)} className="px-4 py-2 rounded-full border border-gray-200 text-xs font-bold text-gray-700 hover:bg-gray-100 cursor-pointer">
                  Close
                </button>
                {isPending && canApprove && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setRejectModal({ type: 'so', id: soNo, code: `${soNo} / ${oaNo}` });
                        setRejectReason('');
                      }}
                      className="px-4 py-2 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold hover:bg-rose-100 cursor-pointer"
                    >
                      Reject with Remarks
                    </button>
                    <button
                      type="button"
                      onClick={() => handleApproveSo(viewSo)}
                      className="px-5 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Approve SO &amp; Issue OA</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* =================================================================== */}
      {/* MODAL: CEO EDIT SALES ORDER & OA                                    */}
      {/* =================================================================== */}
      {editSoModal && (
        <div onClick={() => setEditSoModal(null)} className="fixed inset-0 z-[55] bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="text-sm font-bold text-gray-900">
                CEO Edit Sales Order &amp; OA ({editSoModal.so_no} / {editSoModal.oa_no})
              </h3>
              <button type="button" onClick={() => setEditSoModal(null)} className="text-gray-400 hover:text-black cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const soPatch = {
                  oa_no: editSoModal.oa_no,
                  oa_date: editSoModal.oa_date,
                  customerName: editSoModal.customerName,
                  customer_po_no: editSoModal.customer_po_no,
                  delivery_date: editSoModal.delivery_date,
                  payment_terms: editSoModal.payment_terms,
                  item_code: editSoModal.item_code,
                  productModel: editSoModal.productModel,
                  orderedQuantity: Number(editSoModal.orderedQuantity || 1),
                  pricePerUnit: Number(editSoModal.pricePerUnit || 18000),
                  grand_total: Number(editSoModal.grand_total || 0),
                  total_amount: Number(editSoModal.grand_total || 0),
                  thirdPartyInspection: Boolean(editSoModal.thirdPartyInspection),
                  third_party_inspection: Boolean(editSoModal.thirdPartyInspection),
                  acknowledgement_terms: editSoModal.acknowledgement_terms
                };
                updateSalesOrder(editSoModal.so_no, soPatch);
                if (viewSo && (viewSo.so_no === editSoModal.so_no || viewSo.id === editSoModal.so_no)) {
                  setViewSo({ ...viewSo, ...soPatch });
                }
                setFeedback({ type: 'success', message: `Order Acknowledgement ${editSoModal.oa_no} updated by CEO and synced to Sales & MRP.` });
                setEditSoModal(null);
              }}
              className="space-y-3 text-xs"
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">OA Number</label>
                  <input type="text" value={editSoModal.oa_no} onChange={(e) => setEditSoModal({ ...editSoModal, oa_no: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gray-200 font-mono" />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block font-bold text-gray-700">OA Date</label>
                    <span className="text-[9px] font-bold text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded">Fixed</span>
                  </div>
                  <input type="date" readOnly disabled value={editSoModal.oa_date} className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-100 text-gray-600 font-mono cursor-not-allowed" />
                </div>
                <div className="col-span-2">
                  <label className="flex items-center gap-2 p-2.5 rounded-xl border border-amber-200 bg-amber-50/50 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(editSoModal.thirdPartyInspection)}
                      onChange={(e) => setEditSoModal({ ...editSoModal, thirdPartyInspection: e.target.checked })}
                      className="w-4 h-4 accent-amber-600 cursor-pointer"
                    />
                    <span className="font-bold text-gray-800">Third Party Inspection (TPI) Required</span>
                  </label>
                </div>
                <div className="col-span-2">
                  <label className="block font-bold text-gray-700 mb-1">Customer Name</label>
                  <input type="text" value={editSoModal.customerName} onChange={(e) => setEditSoModal({ ...editSoModal, customerName: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gray-200 font-semibold" />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Customer PO</label>
                  <input type="text" value={editSoModal.customer_po_no} onChange={(e) => setEditSoModal({ ...editSoModal, customer_po_no: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gray-200 font-mono" />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Delivery Date</label>
                  <input type="date" value={editSoModal.delivery_date} onChange={(e) => setEditSoModal({ ...editSoModal, delivery_date: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gray-200 font-mono" />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Quantity (Nos)</label>
                  <input
                    type="number"
                    min="1"
                    value={editSoModal.orderedQuantity}
                    onChange={(e) => {
                      const q = Number(e.target.value || 1);
                      const rate = Number(editSoModal.pricePerUnit || 18000);
                      setEditSoModal({ ...editSoModal, orderedQuantity: q, grand_total: Math.round(q * rate * 1.18) });
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Unit Price (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={editSoModal.pricePerUnit}
                    onChange={(e) => {
                      const rate = Number(e.target.value || 0);
                      const q = Number(editSoModal.orderedQuantity || 1);
                      setEditSoModal({ ...editSoModal, pricePerUnit: rate, grand_total: Math.round(q * rate * 1.18) });
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Grand Total incl. 18% GST (₹)</label>
                  <input type="number" min="0" value={editSoModal.grand_total} onChange={(e) => setEditSoModal({ ...editSoModal, grand_total: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gray-200 font-mono font-bold" />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Payment Terms</label>
                  <input type="text" value={editSoModal.payment_terms} onChange={(e) => setEditSoModal({ ...editSoModal, payment_terms: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gray-200" />
                </div>
              </div>
              <div>
                <label className="block font-bold text-gray-700 mb-1">OA Acknowledgement Terms</label>
                <textarea rows={2} value={editSoModal.acknowledgement_terms} onChange={(e) => setEditSoModal({ ...editSoModal, acknowledgement_terms: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gray-200" />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                <button type="button" onClick={() => setEditSoModal(null)} className="px-4 py-2 rounded-full border border-gray-200 font-bold text-gray-700 cursor-pointer">Cancel</button>
                <button type="submit" className="px-5 py-2 rounded-full bg-[#272727] text-white font-bold cursor-pointer">Save &amp; Sync OA</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL: CEO REJECTION REMARKS                                        */}
      {/* =================================================================== */}
      {rejectModal && (
        <div onClick={() => setRejectModal(null)} className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="text-sm font-bold text-rose-800">
                Reject {rejectModal.type === 'item' ? 'Item' : rejectModal.type === 'so' ? 'Sales Order & OA' : rejectModal.type === 'forecast' ? 'Forecast Projection' : rejectModal.type === 'po' ? 'Purchase Order' : rejectModal.type === 'vendor' ? 'Vendor' : 'BOM'} ({rejectModal.code})
              </h3>
              <button type="button" onClick={() => setRejectModal(null)} className="text-gray-400 hover:text-black cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 text-xs">
              <label className="block font-bold text-gray-700">
                Rejection Remarks for {(rejectModal.type === 'so' || rejectModal.type === 'forecast') ? 'Sales Staff' : ['po', 'vendor'].includes(rejectModal.type) ? 'Purchase Staff' : 'Engineering Staff'} *
              </label>
              <textarea
                rows={3}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder={`Specify what ${(rejectModal.type === 'so' || rejectModal.type === 'forecast') ? 'Sales Staff' : ['po', 'vendor'].includes(rejectModal.type) ? 'Purchase Staff' : 'Engineering Staff'} should revise before resubmission...`}
                className="w-full px-3.5 py-2 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-500/30"
              />
            </div>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
              <button type="button" onClick={() => setRejectModal(null)} className="px-4 py-2 rounded-full border border-gray-200 text-xs font-bold text-gray-700 cursor-pointer">
                Cancel
              </button>
              <button type="button" onClick={handleConfirmReject} className="px-4 py-2 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer">
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL: CEO EDIT FORECAST PROJECTION DATE & QUANTITY                 */}
      {/* =================================================================== */}
      {editFcDateModal && (
        <div
          onClick={() => setEditFcDateModal(null)}
          className="fixed inset-0 z-[70] bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <h3 className="text-sm font-extrabold text-gray-900">
                  {editFcDateModal.id ? 'Edit Projection Date & Quantity' : 'Add Projection Date'}
                </h3>
                <p className="text-[11px] text-gray-500 font-mono">
                  {editFcDateModal.oaNo} · {editFcDateModal.itemCode} ({editFcDateModal.isStandaloneForecast ? `Forecast ${editFcDateModal.horizonMonths} Months` : 'Confirm Order (OA)'})
                </p>
              </div>
              <button type="button" onClick={() => setEditFcDateModal(null)} className="text-gray-400 hover:text-black cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                try {
                  ceoSaveOaForecastDate(editFcDateModal);
                  setFeedback({
                    type: 'success',
                    message: editFcDateModal.qty === 0
                      ? `Removed projection date ${editFcDateModal.date} for ${editFcDateModal.oaNo}.`
                      : `Updated ${editFcDateModal.oaNo}: ${editFcDateModal.date} set to ${editFcDateModal.qty} Nos.`
                  });
                  setEditFcDateModal(null);
                } catch (err) {
                  setFeedback({ type: 'error', message: err.message || 'Unable to save projection date.' });
                }
              }}
              className="space-y-3 text-xs"
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Delivery / Forecast Date *</label>
                  <input
                    type="date"
                    required
                    value={editFcDateModal.date}
                    onChange={(e) => setEditFcDateModal({ ...editFcDateModal, date: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Quantity (Nos) *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={editFcDateModal.qty}
                    onChange={(e) => setEditFcDateModal({ ...editFcDateModal, qty: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 font-mono font-bold"
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold text-gray-700 mb-1">Remarks</label>
                <input
                  type="text"
                  value={editFcDateModal.remarks}
                  onChange={(e) => setEditFcDateModal({ ...editFcDateModal, remarks: e.target.value })}
                  placeholder="Optional CEO note..."
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-gray-100">
                <div className="flex items-center gap-1.5">
                  {editFcDateModal.id && (
                    <button
                      type="button"
                      onClick={() => {
                        ceoSaveOaForecastDate({ ...editFcDateModal, qty: 0 });
                        setFeedback({ type: 'info', message: `Deleted projection entry on ${editFcDateModal.date} for ${editFcDateModal.oaNo}.` });
                        setEditFcDateModal(null);
                      }}
                      className="px-3 py-1.5 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold cursor-pointer"
                    >
                      Delete
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      const oa = editFcDateModal.oaNo;
                      setEditFcDateModal(null);
                      setRejectModal({ type: 'forecast', id: oa, code: oa });
                      setRejectReason('');
                    }}
                    className="px-3 py-1.5 rounded-full bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 font-bold cursor-pointer"
                  >
                    Reject
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => setEditFcDateModal(null)} className="px-3.5 py-1.5 rounded-full border border-gray-200 font-bold text-gray-700 cursor-pointer">
                    Cancel
                  </button>
                  <button type="submit" className="px-4 py-1.5 rounded-full bg-purple-700 hover:bg-purple-800 text-white font-bold cursor-pointer">
                    Save Changes
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* =================================================================== */}
      {/* MODAL: CEO INSPECT / VIEW PURCHASE ORDER                            */}
      {/* =================================================================== */}
      {viewPo && (
        <div onClick={() => setViewPo(null)} className="fixed inset-0 z-[70] bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[88vh] overflow-y-auto text-xs">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-extrabold font-mono text-indigo-900">{viewPo.poNumber || viewPo.id}</h3>
                <StatusBadge status={viewPo.status || 'PENDING_APPROVAL'} />
              </div>
              <button type="button" onClick={() => setViewPo(null)} className="text-gray-400 hover:text-black cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-indigo-50/60 border border-indigo-100">
              <div><span className="text-gray-500 block">Vendor</span><strong>{viewPo.vendorName || viewPo.vendorCode || '—'}</strong></div>
              <div><span className="text-gray-500 block">PO Type</span><strong>{viewPo.poType || 'RAW_MATERIAL'}</strong></div>
              <div><span className="text-gray-500 block">Expected Delivery</span><strong className="font-mono">{viewPo.expectedDeliveryDate || '—'}</strong></div>
              <div><span className="text-gray-500 block">Item Code</span><strong className="font-mono text-purple-800">{viewPo.itemCode || viewPo.lines?.[0]?.itemCode || '—'}</strong></div>
              <div><span className="text-gray-500 block">Quantity &amp; Rate</span><strong className="font-mono">{viewPo.quantity} {viewPo.uom || 'NOS'} @ ₹{Number(viewPo.rate || 0).toLocaleString('en-IN')}</strong></div>
              <div><span className="text-gray-500 block">Total Amount</span><strong className="font-mono text-purple-900">₹{Number(viewPo.totalAmount || 0).toLocaleString('en-IN')}</strong></div>
            </div>
            {Array.isArray(viewPo.lines) && viewPo.lines.length > 0 && (
              <div className="border border-gray-200 rounded-2xl overflow-hidden">
                <div className="bg-gray-50 px-4 py-2 font-bold text-gray-700">PO Line Items ({viewPo.lines.length})</div>
                <table className="w-full text-left">
                  <thead className="bg-gray-50 border-b border-gray-200 text-[10px] uppercase text-gray-500">
                    <tr>
                      <th className="py-2 px-3">Item Code</th>
                      <th className="py-2 px-3">Description</th>
                      <th className="py-2 px-3 text-center">Qty</th>
                      <th className="py-2 px-3 text-right">Rate (₹)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {viewPo.lines.map((ln, idx) => (
                      <tr key={idx}>
                        <td className="py-2 px-3 font-mono font-bold text-purple-700">{ln.itemCode}</td>
                        <td className="py-2 px-3 text-gray-800">{ln.itemName || ln.description || ln.itemCode}</td>
                        <td className="py-2 px-3 text-center font-mono font-bold">{ln.orderedQty || ln.quantity} {ln.uom || ''}</td>
                        <td className="py-2 px-3 text-right font-mono font-bold">₹{Number(ln.unitPrice || ln.rate || 0).toLocaleString('en-IN')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {viewPo.purchaseConditions && (
              <div className="p-3 rounded-xl bg-gray-50 border border-gray-200 text-gray-700">
                <span className="font-bold block text-[10px] uppercase text-gray-500 mb-0.5">Purchase Terms</span>
                {viewPo.purchaseConditions}
              </div>
            )}
            {viewPo.rejectionReason && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800">
                <strong>Rejection Reason:</strong> {viewPo.rejectionReason}
              </div>
            )}
            <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
              {canApprove && String(viewPo.status || '').toUpperCase() === 'PENDING_APPROVAL' && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      approvePO(viewPo.id, currentEmployee);
                      setFeedback({ type: 'success', message: `Purchase Order ${viewPo.poNumber} approved by CEO!` });
                      setViewPo(null);
                    }}
                    className="px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"
                  >
                    Approve PO
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const po = viewPo;
                      setViewPo(null);
                      setRejectModal({ type: 'po', id: po.id, code: po.poNumber || po.id });
                      setRejectReason('');
                    }}
                    className="px-4 py-2 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold cursor-pointer"
                  >
                    Reject PO
                  </button>
                </>
              )}
              <button type="button" onClick={() => setViewPo(null)} className="px-4 py-2 rounded-full bg-[#272727] text-white font-bold cursor-pointer">
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL: CEO EDIT PURCHASE ORDER                                      */}
      {/* =================================================================== */}
      {editPoModal && (
        <div onClick={() => setEditPoModal(null)} className="fixed inset-0 z-[70] bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="text-sm font-extrabold text-gray-900">Edit Purchase Order: {editPoModal.poNumber}</h3>
              <button type="button" onClick={() => setEditPoModal(null)} className="text-gray-400 hover:text-black cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updatePO(editPoModal.id, {
                  vendorName: editPoModal.vendorName,
                  quantity: Number(editPoModal.quantity || 1),
                  rate: Number(editPoModal.rate || 0),
                  totalAmount: Number(editPoModal.totalAmount || 0),
                  expectedDeliveryDate: editPoModal.expectedDeliveryDate,
                  purchaseConditions: editPoModal.purchaseConditions
                });
                setFeedback({ type: 'success', message: `Purchase Order ${editPoModal.poNumber} updated by CEO and synced to Purchase.` });
                setEditPoModal(null);
              }}
              className="space-y-3"
            >
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="block font-bold text-gray-700 mb-1">Vendor Name</label>
                  <input type="text" value={editPoModal.vendorName} onChange={(e) => setEditPoModal({ ...editPoModal, vendorName: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 font-semibold" />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Quantity</label>
                  <input
                    type="number"
                    min="1"
                    value={editPoModal.quantity}
                    onChange={(e) => {
                      const q = Number(e.target.value || 1);
                      const r = Number(editPoModal.rate || 0);
                      setEditPoModal({ ...editPoModal, quantity: q, totalAmount: Math.round(q * r * 100) / 100 });
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Unit Rate (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={editPoModal.rate}
                    onChange={(e) => {
                      const r = Number(e.target.value || 0);
                      const q = Number(editPoModal.quantity || 1);
                      setEditPoModal({ ...editPoModal, rate: r, totalAmount: Math.round(q * r * 100) / 100 });
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Total Amount (₹)</label>
                  <input type="number" readOnly value={editPoModal.totalAmount} className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-100 font-mono font-bold text-purple-900" />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Expected Delivery Date</label>
                  <input type="date" value={editPoModal.expectedDeliveryDate} onChange={(e) => setEditPoModal({ ...editPoModal, expectedDeliveryDate: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 font-mono" />
                </div>
              </div>
              <div>
                <label className="block font-bold text-gray-700 mb-1">Purchase Terms</label>
                <textarea rows={2} value={editPoModal.purchaseConditions} onChange={(e) => setEditPoModal({ ...editPoModal, purchaseConditions: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50" />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                <button type="button" onClick={() => setEditPoModal(null)} className="px-4 py-2 rounded-full border border-gray-200 font-bold text-gray-700 cursor-pointer">Cancel</button>
                <button type="submit" className="px-5 py-2 rounded-full bg-purple-700 hover:bg-purple-800 text-white font-bold cursor-pointer">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
