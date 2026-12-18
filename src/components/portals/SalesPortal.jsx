import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Search,
  RotateCw,
  Plus,
  CheckCircle2,
  AlertCircle,
  X,
  Eye,
  Clock,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  SlidersHorizontal,
  ArrowRight,
  ArrowLeft,
  Calendar,
  Download,
  Edit3,
  Trash2,
  Package,
  FileCheck,
  Check
} from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { exportTableToExcel } from '../../services/excelExportService';

// =========================================================================
// COLUMN VISIBILITY DROPDOWN
// =========================================================================
const ColumnVisibilityDropdown = ({
  columns = [],
  visibleKeys = [],
  onToggleKey,
  onShowAll,
  onReset,
  label = 'Filter Columns'
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) document.addEventListener('mousedown', handleOutside);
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
            {columns.map((col) => {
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

// =========================================================================
// PAGINATION BAR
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

// =========================================================================
// CALENDAR HELPERS
// =========================================================================
const MONTH_NAMES_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WEEKDAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const buildMonthRange = (startYm, count = 6) => {
  const [yStr, mStr] = String(startYm || '').split('-');
  const baseYear = Number(yStr) || new Date().getFullYear();
  const baseMonth = Number(mStr) ? Number(mStr) - 1 : new Date().getMonth();
  const months = [];
  for (let i = 0; i < count; i++) {
    const d = new Date(baseYear, baseMonth + i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    months.push({
      key,
      label: `${MONTH_NAMES_SHORT[d.getMonth()]} ${d.getFullYear()}`,
      shortLabel: MONTH_NAMES_SHORT[d.getMonth()],
      year: d.getFullYear(),
      monthIndex: d.getMonth()
    });
  }
  return months;
};

const shiftMonthKey = (ym, delta) => {
  const [yStr, mStr] = String(ym || '').split('-');
  const d = new Date(Number(yStr) || new Date().getFullYear(), (Number(mStr) || 1) - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};

const getCalendarCellsForMonth = (ym) => {
  const [yStr, mStr] = String(ym || '').split('-');
  const year = Number(yStr) || new Date().getFullYear();
  const monthIdx = (Number(mStr) || 1) - 1;
  const firstDay = new Date(year, monthIdx, 1);
  const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();
  // Convert Sunday=0..Saturday=6 into Monday=0..Sunday=6
  const startOffset = (firstDay.getDay() + 6) % 7;
  const cells = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let day = 1; day <= daysInMonth; day++) {
    const iso = `${year}-${String(monthIdx + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    cells.push({ day, iso });
  }
  return cells;
};

const OA_COLUMNS = [
  { key: 'oa_no', label: 'OA Number' },
  { key: 'oa_date', label: 'OA Date' },
  { key: 'customer', label: 'Customer & PO' },
  { key: 'product', label: 'FG Item & Model' },
  { key: 'quantity', label: 'OA Qty (Nos)' },
  { key: 'delivery_date', label: 'Delivery Due' },
  { key: 'amount', label: 'Grand Total (₹)' },
  { key: 'oa_status', label: 'OA Status' },
  { key: 'approved_by', label: 'CEO Approval' },
  { key: 'actions', label: 'Actions' }
];

// =========================================================================
// MAIN SALES PORTAL: ORDER ACKNOWLEDGEMENTS (OA) & CALENDAR FORECAST
// =========================================================================
export const SalesPortal = ({
  externalTab = 'oa',
  externalFilter = 'ALL',
  onNavigateTab
}) => {
  // Strictly 2 tabs in Sales Portal: 'oa' & 'forecast'
  const normalizeSalesTab = (t) => (t === 'forecast' ? 'forecast' : 'oa');
  const [activeTab, setActiveTab] = useState(() => normalizeSalesTab(externalTab));
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [feedback, setFeedback] = useState(null);

  // Store State & Actions
  const customers = useErpStore((s) => s.customers) || [];
  const salesOrders = useErpStore((s) => s.salesOrders) || [];
  const oaForecasts = useErpStore((s) => s.oaForecasts) || [];
  const items = useErpStore((s) => s.items) || [];
  const finishedGoods = useErpStore((s) => s.finishedGoods) || [];
  const batchBuckets = useErpStore((s) => s.batchBuckets) || [];
  const activeRole = useErpStore((s) => s.activeRole);
  const currentEmployee = useErpStore((s) => s.currentEmployee);

  const createSalesOrder = useErpStore((s) => s.createSalesOrder);
  const updateSalesOrder = useErpStore((s) => s.updateSalesOrder);
  const approveSalesOrder = useErpStore((s) => s.approveSalesOrder);
  const deleteSalesOrder = useErpStore((s) => s.deleteSalesOrder);
  const saveOaForecastEntry = useErpStore((s) => s.saveOaForecastEntry);
  const deleteOaForecastEntry = useErpStore((s) => s.deleteOaForecastEntry);

  const isCEO = activeRole === 'CEO';
  const isManager = isCEO;

  // Pagination & Columns
  const [oaVisibleCols, setOaVisibleCols] = useState(() => OA_COLUMNS.map((c) => c.key));
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, statusFilter, searchQuery]);

  // Modals
  const [modalType, setModalType] = useState(null); // 'oa-form' | 'edit-oa' | 'delete-confirm' | 'detail-view' | null
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [editFormData, setEditFormData] = useState(null);

  // Finished Good Pump Items catalog
  const fgPumpItems = useMemo(() => {
    const list = items.filter((it) => {
      const tp = String(it.type || it.category || '').toUpperCase();
      const code = String(it.code || it.item_code || '').toUpperCase();
      return tp.includes('FINISHED') || tp.includes('PUMP') || code.endsWith('-ASM') || code.startsWith('FG-');
    });
    if (list.length > 0) return list;
    return [
      { code: 'FT-1530-ASM', name: 'Transformer Oil Pump Assembly 1530', productModel: '1530', currentStock: 40, standardCost: 18000, uom: 'NOS' },
      { code: 'FT-1575-ASM', name: 'Transformer Oil Pump Assembly 1575', productModel: '1575', currentStock: 18, standardCost: 22000, uom: 'NOS' }
    ];
  }, [items]);

  // Live FG Stock Lookup Helper
  const getFgStockQty = useMemo(() => {
    const stockMap = new Map();
    items.forEach((it) => {
      const code = String(it.code || it.item_code || '').toUpperCase();
      if (code) stockMap.set(code, Number(it.currentStock ?? it.stock ?? 0));
    });
    const bucketFgByCode = new Map();
    batchBuckets.forEach((b) => {
      const code = String(b.itemCode || '').toUpperCase();
      const fgCount = Number(b.buckets?.FG_STOCK || 0);
      if (code && fgCount > 0) {
        bucketFgByCode.set(code, (bucketFgByCode.get(code) || 0) + fgCount);
      }
    });
    return (itemCode) => {
      const key = String(itemCode || '').toUpperCase();
      if (!key) return 0;
      const fromItem = stockMap.get(key) || 0;
      const fromBuckets = bucketFgByCode.get(key) || 0;
      const fromFgUnits = finishedGoods.filter((f) => String(f.itemCode || f.model || '').toUpperCase() === key).length;
      return Math.max(fromItem, fromBuckets, fromFgUnits);
    };
  }, [items, batchBuckets, finishedGoods]);

  // Create OA Form State
  const [oaForm, setOaForm] = useState({
    customer_code: 'CU-SMP-0001',
    customCustomerName: '',
    customer_po_no: 'PO/2026/01',
    customer_po_date: new Date().toISOString().slice(0, 10),
    oa_date: new Date().toISOString().slice(0, 10),
    delivery_date: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
    payment_terms: 'Net 30',
    productCode: 'FT-1530-ASM',
    productModel: 'Transformer Oil Pump Assembly',
    orderedQuantity: 12,
    pricePerUnit: 18000,
    acknowledgement_terms: 'Order Acknowledgement issued subject to approved engineering drawings, 18% GST, and payment terms. Dispatch follows QC & hydraulic testing.',
    remarks: ''
  });

  // Forecast & Interactive Calendar State
  const currentYm = useMemo(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  }, []);
  const [calendarStartYm, setCalendarStartYm] = useState(() => currentYm);
  const [activeCalendarYm, setActiveCalendarYm] = useState(() => shiftMonthKey(currentYm, 1)); // Default next month for forward planning
  const [selectedDateIso, setSelectedDateIso] = useState(() => `${shiftMonthKey(currentYm, 1)}-20`);
  const [selectedOaNo, setSelectedOaNo] = useState('');
  const [forecastQtyInput, setForecastQtyInput] = useState(4);
  const [forecastNoteInput, setForecastNoteInput] = useState('');

  // Ensure a valid OA is selected in Forecast tab
  const oaListNormalized = useMemo(() => {
    return salesOrders.map((so) => {
      const soNo = so.so_no || so.soNumber || so.id;
      const oaNo = so.oa_no || so.oaNumber || (soNo ? String(soNo).replace(/^SO-/, 'OA-') : 'OA-2026-0001');
      const itemCode = String(so.item_code || so.productCode || so.items?.[0]?.item_code || 'FT-1530-ASM').toUpperCase();
      const firstItem = so.items?.[0] || {};
      const productModel = so.productModel || firstItem.item_description || itemCode;
      const qty = Number(so.orderedQuantity || firstItem.ordered_quantity || so.qty || 1);
      const stNorm = String(so.status || 'Pending Approval').toUpperCase();
      const oaStatus =
        so.oa_status ||
        (stNorm === 'CONFIRMED' || stNorm === 'APPROVED'
          ? 'Acknowledged (CEO Approved)'
          : stNorm === 'REJECTED'
          ? 'Rejected by CEO'
          : 'Pending CEO Approval');
      return {
        ...so,
        soNo,
        oaNo,
        itemCode,
        productModel,
        qty,
        stNorm,
        oaStatus,
        customerDisplay: so.customerName || so.customer_name || 'Corporate Customer'
      };
    });
  }, [salesOrders]);

  useEffect(() => {
    if (!selectedOaNo && oaListNormalized.length > 0) {
      setSelectedOaNo(oaListNormalized[0].oaNo);
    }
  }, [oaListNormalized, selectedOaNo]);

  // Sync external props from SectionShell sidebar
  useEffect(() => {
    if (externalTab) {
      setActiveTab(normalizeSalesTab(externalTab));
    }
  }, [externalTab]);

  useEffect(() => {
    if (!externalFilter) {
      setStatusFilter('ALL');
      return;
    }
    if (externalFilter === 'CREATE_OA' || externalFilter === 'CREATE_SO') {
      setActiveTab('oa');
      setModalType('oa-form');
      setStatusFilter('ALL');
    } else if (externalFilter === 'ADD_FORECAST') {
      setActiveTab('forecast');
      setStatusFilter('ALL');
    } else {
      setStatusFilter(externalFilter);
    }
  }, [externalFilter]);

  const handleNav = (tab, filter = 'ALL') => {
    const cleanTab = normalizeSalesTab(tab);
    setActiveTab(cleanTab);
    setStatusFilter(filter);
    setSearchQuery('');
    if (onNavigateTab) onNavigateTab(cleanTab, filter);
  };

  // Filtered OAs
  const filteredOas = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return oaListNormalized.filter((oa) => {
      const matchSearch = !q || (
        oa.oaNo.toLowerCase().includes(q) ||
        oa.soNo.toLowerCase().includes(q) ||
        oa.customerDisplay.toLowerCase().includes(q) ||
        String(oa.customer_po_no || '').toLowerCase().includes(q) ||
        oa.itemCode.toLowerCase().includes(q) ||
        oa.productModel.toLowerCase().includes(q)
      );

      let matchStatus = true;
      if (statusFilter === 'DRAFT' || statusFilter === 'PENDING_APPROVAL' || statusFilter === 'PENDING') {
        matchStatus = ['DRAFT', 'PENDING_APPROVAL', 'PENDING APPROVAL'].includes(oa.stNorm);
      } else if (statusFilter === 'CONFIRMED') {
        matchStatus = oa.stNorm === 'CONFIRMED' || oa.stNorm === 'APPROVED' || oa.stNorm === 'COMPLETED';
      } else if (statusFilter === 'REJECTED') {
        matchStatus = oa.stNorm === 'REJECTED';
      }

      return matchSearch && matchStatus;
    });
  }, [oaListNormalized, searchQuery, statusFilter]);

  const paginatedOas = useMemo(
    () => filteredOas.slice((currentPage - 1) * pageSize, currentPage * pageSize),
    [filteredOas, currentPage, pageSize]
  );

  // Rolling 6 calendar months for Forecast strip & Matrix Table
  const visibleCalendarMonths = useMemo(() => buildMonthRange(calendarStartYm, 6), [calendarStartYm]);
  const activeMonthCells = useMemo(() => getCalendarCellsForMonth(activeCalendarYm), [activeCalendarYm]);

  // Selected OA record for the Interactive Calendar Builder
  const activeOaObj = useMemo(
    () => oaListNormalized.find((o) => o.oaNo === selectedOaNo) || oaListNormalized[0] || null,
    [oaListNormalized, selectedOaNo]
  );

  const selectedOaSchedules = useMemo(() => {
    if (!activeOaObj) return [];
    return oaForecasts
      .filter((e) => e.oaNo === activeOaObj.oaNo)
      .sort((a, b) => String(a.date).localeCompare(String(b.date)));
  }, [oaForecasts, activeOaObj]);

  const selectedOaScheduledTotal = useMemo(
    () => selectedOaSchedules.reduce((sum, e) => sum + Number(e.qty || 0), 0),
    [selectedOaSchedules]
  );

  // Group forecast schedules by OA No + Month
  const forecastByOaAndMonth = useMemo(() => {
    const map = new Map();
    oaForecasts.forEach((entry) => {
      const k = `${entry.oaNo}|${entry.period}`;
      if (!map.has(k)) map.set(k, []);
      map.get(k).push(entry);
    });
    map.forEach((arr) => arr.sort((a, b) => String(a.date).localeCompare(String(b.date))));
    return map;
  }, [oaForecasts]);

  const handleSaveOA = (e) => {
    e.preventDefault();
    try {
      const isCustom = oaForm.customer_code === '__CUSTOM__';
      const cust = !isCustom ? customers.find((c) => c.customer_code === oaForm.customer_code) : null;
      if (cust && ['BLOCKED', 'ON HOLD', 'REJECTED'].includes(String(cust.status || '').toUpperCase())) {
        throw new Error(`Customer ${cust.name} is ${cust.status.toUpperCase()}. Cannot create OA.`);
      }
      const customerName = isCustom
        ? (oaForm.customCustomerName.trim() || 'Corporate Customer')
        : (cust ? cust.name : 'Corporate Customer');

      const created = createSalesOrder({
        ...oaForm,
        customer_code: isCustom ? 'CU-WALKIN' : oaForm.customer_code,
        customerName,
        item_code: oaForm.productCode,
        productCode: oaForm.productCode
      });
      setSelectedOaNo(created.oa_no);
      setFeedback({
        type: 'success',
        text: `Order Acknowledgement ${created.oa_no} created and submitted for CEO Approval!`
      });
      setModalType(null);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Unable to create Order Acknowledgement.' });
    }
  };

  const handleUpdateOA = (e) => {
    e.preventDefault();
    try {
      const id = editFormData.so_no || editFormData.soNumber || editFormData.id;
      const resubmit = !isManager;
      updateSalesOrder(id, {
        ...editFormData,
        resubmitForCeoApproval: resubmit
      });
      setFeedback({
        type: 'success',
        text: resubmit
          ? `Order Acknowledgement ${editFormData.oaNo || id} updated and resubmitted for CEO Approval!`
          : `Order Acknowledgement ${editFormData.oaNo || id} updated.`
      });
      setModalType(null);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Unable to update OA.' });
    }
  };

  const handleAddDateForecast = (e) => {
    e.preventDefault();
    if (!activeOaObj) {
      setFeedback({ type: 'error', text: 'Create or select an Order Acknowledgement (OA) first.' });
      return;
    }
    const qty = Number(forecastQtyInput);
    if (!selectedDateIso || Number.isNaN(qty) || qty < 0) {
      setFeedback({ type: 'error', text: 'Pick a calendar date and enter a valid quantity.' });
      return;
    }
    try {
      saveOaForecastEntry({
        oaNo: activeOaObj.oaNo,
        soNo: activeOaObj.soNo,
        customerName: activeOaObj.customerDisplay,
        itemCode: activeOaObj.itemCode,
        itemName: activeOaObj.productModel,
        date: selectedDateIso,
        qty,
        remarks: forecastNoteInput.trim()
      });
      setFeedback({
        type: 'success',
        text: qty === 0
          ? `Removed forecast schedule on ${selectedDateIso} for ${activeOaObj.oaNo}.`
          : `Scheduled ${qty} Nos of ${activeOaObj.itemCode} for ${activeOaObj.oaNo} on ${selectedDateIso}.`
      });
      setForecastNoteInput('');
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Failed to save forecast schedule.' });
    }
  };

  const handleJumpToCalendarCell = (oaNo, monthKey) => {
    setSelectedOaNo(oaNo);
    setActiveCalendarYm(monthKey);
    // Keep month strip centered on monthKey if outside visible window
    if (!visibleCalendarMonths.some((m) => m.key === monthKey)) {
      setCalendarStartYm(monthKey);
    }
    setSelectedDateIso(`${monthKey}-15`);
    const existing = forecastByOaAndMonth.get(`${oaNo}|${monthKey}`)?.[0];
    if (existing) {
      setSelectedDateIso(existing.date);
      setForecastQtyInput(existing.qty);
      setForecastNoteInput(existing.remarks || '');
    } else {
      const oa = oaListNormalized.find((o) => o.oaNo === oaNo);
      const scheduled = oaForecasts.filter((f) => f.oaNo === oaNo).reduce((s, f) => s + Number(f.qty || 0), 0);
      const rem = oa ? Math.max(1, oa.qty - scheduled) : 1;
      setForecastQtyInput(rem);
      setForecastNoteInput('');
    }
  };

  const handleExportExcel = () => {
    if (activeTab === 'oa') {
      exportTableToExcel(
        filteredOas.map((o) => ({
          'OA Number': o.oaNo,
          'OA Date': o.oa_date || o.order_date || '',
          'Customer Name': o.customerDisplay,
          'Customer PO': o.customer_po_no || '',
          'FG Item Code': o.itemCode,
          'Product Model': o.productModel,
          'OA Qty (Nos)': o.qty,
          'Delivery Due Date': o.delivery_date || '',
          'Grand Total (INR)': Number(o.grand_total || o.total_amount || 0),
          'OA Status': o.oaStatus,
          'CEO Sign-Off': o.approved_by || 'Pending'
        })),
        `Order_Acknowledgements_${new Date().toISOString().slice(0, 10)}`
      );
      return;
    }

    const rows = filteredOas.map((oa) => {
      const fgStock = getFgStockQty(oa.itemCode);
      const totalScheduled = oaForecasts
        .filter((f) => f.oaNo === oa.oaNo)
        .reduce((s, f) => s + Number(f.qty || 0), 0);
      const base = {
        'OA Reference': oa.oaNo,
        'Customer Name': oa.customerDisplay,
        'FG Item Code': oa.itemCode,
        'Product Model': oa.productModel,
        'FG Stock (Nos)': fgStock,
        'OA Total Qty (Nos)': oa.qty,
        'Forecast Scheduled (Nos)': totalScheduled
      };
      visibleCalendarMonths.forEach((m) => {
        const list = forecastByOaAndMonth.get(`${oa.oaNo}|${m.key}`) || [];
        base[m.label] = list.length
          ? list.map((x) => `${Number(x.date.slice(8, 10))} ${m.shortLabel}: ${x.qty}`).join(', ')
          : '0';
      });
      return base;
    });
    exportTableToExcel(rows, `OA_Delivery_Forecast_Calendar_${new Date().toISOString().slice(0, 10)}`);
  };

  return (
    <div className="space-y-6">
      {/* Feedback Toast */}
      {feedback && (
        <div
          className={`p-4 rounded-2xl text-xs font-semibold flex items-center justify-between shadow-sm animate-fadeIn ${
            feedback.type === 'error'
              ? 'bg-rose-50 text-rose-800 border border-rose-200'
              : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'error' ? (
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
          <button type="button" onClick={() => setFeedback(null)} className="text-gray-400 hover:text-black cursor-pointer">
            ✕
          </button>
        </div>
      )}

      {/* MAIN CONTAINER CARD */}
      <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-6">
        {/* Top Header Bar */}
        <div className="flex flex-col gap-4 pb-4 border-b border-gray-100">
          {statusFilter !== 'ALL' && (
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => handleNav(activeTab, 'ALL')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-purple-200 bg-purple-50 hover:bg-purple-100 text-purple-900 text-xs font-bold transition-all shadow-2xs active:scale-95 cursor-pointer"
              >
                <RotateCw className="w-3.5 h-3.5 text-purple-700" />
                <span>Filter: {statusFilter} (Reset)</span>
              </button>
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h3 className="text-lg font-bold text-[#1F1F1F]">
                  {activeTab === 'oa'
                    ? 'Order Acknowledgements (OA) Register'
                    : 'Delivery Forecast & Calendar Schedule'}
                </h3>
                <span className="px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-xs font-bold border border-indigo-200">
                  {activeTab === 'oa' ? `${filteredOas.length} OAs` : `${oaForecasts.length} Date Entries`}
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-0.5">
                {activeTab === 'oa'
                  ? 'Create customer Order Acknowledgements (OA) and submit directly for CEO approval.'
                  : 'Break down Order Acknowledgements across exact calendar delivery dates alongside live FG stock levels.'}
              </p>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap sm:flex-nowrap">
              {/* Search */}
              <div className="relative flex-1 sm:w-64">
                <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search OA #, customer, FG item..."
                  className="w-full pl-9 pr-4 py-2 bg-gray-50/80 border border-gray-200 rounded-full text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-black cursor-pointer text-xs"
                  >
                    ✕
                  </button>
                )}
              </div>

              {activeTab === 'oa' && (
                <ColumnVisibilityDropdown
                  columns={OA_COLUMNS}
                  visibleKeys={oaVisibleCols}
                  onToggleKey={(k) =>
                    setOaVisibleCols((prev) =>
                      prev.includes(k) ? (prev.length > 1 ? prev.filter((x) => x !== k) : prev) : [...prev, k]
                    )
                  }
                  onShowAll={() => setOaVisibleCols(OA_COLUMNS.map((c) => c.key))}
                  onReset={() => setOaVisibleCols(OA_COLUMNS.map((c) => c.key))}
                />
              )}

              <button
                type="button"
                onClick={handleExportExcel}
                className="px-3 py-1.5 border border-gray-200 rounded-full text-xs font-bold text-gray-700 hover:bg-gray-50 flex items-center gap-1.5 transition-all shadow-2xs active:scale-95 shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-gray-600" />
                <span className="hidden sm:inline">Export Excel</span>
              </button>

              <button
                type="button"
                onClick={() => setModalType('oa-form')}
                className="px-4 py-2 bg-gradient-to-r from-[#7C3AED] to-[#9333EA] text-white rounded-full text-xs font-bold hover:opacity-95 transition-all flex items-center gap-1.5 shadow-md active:scale-95 shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create Order Acknowledgement (OA)</span>
              </button>
            </div>
          </div>

          {/* 2-Tab Switcher Bar inside Card */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => handleNav('oa', 'ALL')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'oa'
                  ? 'bg-[#272727] text-white shadow-sm'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <FileCheck className="w-3.5 h-3.5" />
              <span>Order Acknowledgements (OA)</span>
            </button>
            <button
              type="button"
              onClick={() => handleNav('forecast', 'ALL')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'forecast'
                  ? 'bg-[#272727] text-white shadow-sm'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Forecast &amp; Delivery Calendar</span>
            </button>
          </div>
        </div>

        {/* =============================================================== */}
        {/* TAB 1: ORDER ACKNOWLEDGEMENTS (OA) REGISTER                     */}
        {/* =============================================================== */}
        {activeTab === 'oa' && (
          <div className="space-y-3">
            <div className="overflow-x-auto max-h-[600px] border border-gray-100 rounded-2xl">
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 bg-indigo-50/95 backdrop-blur-xs z-10 border-b border-indigo-200">
                  <tr className="text-gray-600 uppercase tracking-wider text-[10px]">
                    {oaVisibleCols.includes('oa_no') && <th className="py-3 px-4 font-bold">OA Number</th>}
                    {oaVisibleCols.includes('oa_date') && <th className="py-3 px-4 font-bold">OA Date</th>}
                    {oaVisibleCols.includes('customer') && <th className="py-3 px-4 font-bold">Customer &amp; PO</th>}
                    {oaVisibleCols.includes('product') && <th className="py-3 px-4 font-bold">FG Item &amp; Model</th>}
                    {oaVisibleCols.includes('quantity') && <th className="py-3 px-4 text-center font-bold">OA Qty</th>}
                    {oaVisibleCols.includes('delivery_date') && <th className="py-3 px-4 font-bold">Delivery Due</th>}
                    {oaVisibleCols.includes('amount') && <th className="py-3 px-4 text-right font-bold">Grand Total (₹)</th>}
                    {oaVisibleCols.includes('oa_status') && <th className="py-3 px-4 font-bold">OA Status</th>}
                    {oaVisibleCols.includes('approved_by') && <th className="py-3 px-4 font-bold">CEO Sign-Off</th>}
                    {oaVisibleCols.includes('actions') && <th className="py-3 px-4 text-right font-bold">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {paginatedOas.length === 0 ? (
                    <tr>
                      <td colSpan="10" className="py-12 text-center text-gray-400">
                        No Order Acknowledgements found matching criteria.
                      </td>
                    </tr>
                  ) : (
                    paginatedOas.map((oa) => (
                      <tr
                        key={oa.oaNo + oa.soNo}
                        onClick={() => {
                          setSelectedRecord({ type: 'oa', data: oa });
                          setModalType('detail-view');
                        }}
                        className="h-[54px] hover:bg-indigo-50/40 transition-colors cursor-pointer"
                      >
                        {oaVisibleCols.includes('oa_no') && (
                          <td className="py-3 px-4 font-mono font-bold text-indigo-700">{oa.oaNo}</td>
                        )}
                        {oaVisibleCols.includes('oa_date') && (
                          <td className="py-3 px-4 font-mono text-gray-600">{oa.oa_date || oa.order_date || '—'}</td>
                        )}
                        {oaVisibleCols.includes('customer') && (
                          <td className="py-3 px-4">
                            <div className="font-semibold text-gray-900">{oa.customerDisplay}</div>
                            <div className="text-[10px] font-mono text-gray-500">PO: {oa.customer_po_no || 'N/A'}</div>
                          </td>
                        )}
                        {oaVisibleCols.includes('product') && (
                          <td className="py-3 px-4">
                            <div className="font-mono font-bold text-purple-800">{oa.itemCode}</div>
                            <div className="text-[11px] text-gray-600 truncate max-w-xs">{oa.productModel}</div>
                          </td>
                        )}
                        {oaVisibleCols.includes('quantity') && (
                          <td className="py-3 px-4 text-center font-mono font-bold text-gray-900">{oa.qty} Nos</td>
                        )}
                        {oaVisibleCols.includes('delivery_date') && (
                          <td className="py-3 px-4 font-mono text-gray-600">{oa.delivery_date || '—'}</td>
                        )}
                        {oaVisibleCols.includes('amount') && (
                          <td className="py-3 px-4 text-right font-mono font-bold text-gray-900">
                            ₹{Number(oa.grand_total || oa.total_amount || 0).toLocaleString()}
                          </td>
                        )}
                        {oaVisibleCols.includes('oa_status') && (
                          <td className="py-3 px-4">
                            <span
                              className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                                oa.oaStatus.includes('Acknowledged')
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  : oa.oaStatus.includes('Rejected')
                                  ? 'bg-rose-50 text-rose-700 border-rose-200'
                                  : 'bg-amber-50 text-amber-800 border-amber-200'
                              }`}
                            >
                              {oa.oaStatus}
                            </span>
                          </td>
                        )}
                        {oaVisibleCols.includes('approved_by') && (
                          <td className="py-3 px-4 text-xs text-gray-600">
                            {oa.approved_by || (oa.oaStatus.includes('Acknowledged') ? 'CEO Approved' : 'Awaiting CEO')}
                          </td>
                        )}
                        {oaVisibleCols.includes('actions') && (
                          <td className="py-3 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedOaNo(oa.oaNo);
                                  handleNav('forecast', 'ALL');
                                }}
                                title="Schedule Delivery Dates in Forecast Calendar"
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-purple-50 hover:bg-purple-100 text-purple-800 text-[10px] font-bold border border-purple-200 cursor-pointer"
                              >
                                <Calendar className="w-3 h-3" />
                                <span>Forecast</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedRecord({ type: 'oa', data: oa });
                                  setModalType('detail-view');
                                }}
                                title="View / Print OA Certificate"
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-indigo-50 hover:bg-indigo-100 text-indigo-800 text-[10px] font-bold border border-indigo-200 cursor-pointer"
                              >
                                <Eye className="w-3 h-3" />
                                <span>View OA</span>
                              </button>
                              {isManager && ['DRAFT', 'PENDING_APPROVAL', 'PENDING APPROVAL'].includes(oa.stNorm) && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    approveSalesOrder(oa.soNo, true);
                                    setFeedback({ type: 'success', text: `OA ${oa.oaNo} approved by CEO!` });
                                  }}
                                  className="px-2.5 py-1 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold cursor-pointer inline-flex items-center gap-1"
                                >
                                  <Check className="w-3 h-3" />
                                  <span>Approve</span>
                                </button>
                              )}
                              {(isManager || !oa.oaStatus.includes('Acknowledged')) && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditFormData({
                                      ...oa,
                                      pricePerUnit: Number(oa.pricePerUnit || oa.rate || oa.items?.[0]?.unit_price || 18000)
                                    });
                                    setModalType('edit-oa');
                                  }}
                                  title={isManager ? 'Edit OA (CEO)' : 'Edit & Resubmit OA to CEO'}
                                  className="p-1.5 rounded-lg text-gray-500 hover:text-blue-700 hover:bg-blue-50 cursor-pointer"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                              )}
                              {isManager && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setDeleteTarget({ id: oa.soNo, title: `${oa.oaNo} (${oa.customerDisplay})` });
                                    setModalType('delete-confirm');
                                  }}
                                  title="Archive OA (CEO)"
                                  className="p-1.5 rounded-lg text-gray-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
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
              totalItems={filteredOas.length}
              pageSize={pageSize}
              onPageChange={setCurrentPage}
            />
          </div>
        )}

        {/* =============================================================== */}
        {/* TAB 2: OA DELIVERY FORECAST & INTERACTIVE CALENDAR              */}
        {/* =============================================================== */}
        {activeTab === 'forecast' && (
          <div className="space-y-6">
            {/* TOP: INTERACTIVE CALENDAR PICKER & DATE FORECAST ENTRY */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 bg-gradient-to-br from-indigo-50/50 via-white to-purple-50/40 border border-indigo-100 rounded-3xl p-5">
              {/* Left 7 Cols: Interactive Monthly Calendar */}
              <div className="xl:col-span-7 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-700 block">
                      Interactive Delivery Date Calendar
                    </span>
                    <h4 className="text-sm font-bold text-gray-900">
                      Click any month &amp; date to assign pump quantities for an OA
                    </h4>
                  </div>

                  {/* Select OA to schedule */}
                  <select
                    value={activeOaObj?.oaNo || ''}
                    onChange={(e) => setSelectedOaNo(e.target.value)}
                    className="px-3.5 py-2 rounded-xl border border-indigo-200 bg-white text-xs font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 max-w-xs"
                  >
                    {oaListNormalized.map((oa) => (
                      <option key={oa.oaNo + oa.soNo} value={oa.oaNo}>
                        {oa.oaNo} — {oa.customerDisplay} ({oa.qty} Nos · {oa.itemCode})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Month Window Navigator */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  <button
                    type="button"
                    onClick={() => setCalendarStartYm((prev) => shiftMonthKey(prev, -1))}
                    className="p-1.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 cursor-pointer shrink-0"
                    title="Previous Month Window"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  {visibleCalendarMonths.map((m) => {
                    const mCount = selectedOaSchedules
                      .filter((s) => s.period === m.key)
                      .reduce((sum, s) => sum + Number(s.qty || 0), 0);
                    const isActiveM = activeCalendarYm === m.key;
                    return (
                      <button
                        key={m.key}
                        type="button"
                        onClick={() => {
                          setActiveCalendarYm(m.key);
                          setSelectedDateIso(`${m.key}-${selectedDateIso.slice(8, 10) || '15'}`);
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shrink-0 border ${
                          isActiveM
                            ? 'bg-indigo-700 text-white border-indigo-700 shadow-xs'
                            : 'bg-white text-gray-700 border-gray-200 hover:border-indigo-300'
                        }`}
                      >
                        <span>{m.label}</span>
                        {mCount > 0 && (
                          <span
                            className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
                              isActiveM ? 'bg-white text-indigo-800' : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            {mCount}
                          </span>
                        )}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => setCalendarStartYm((prev) => shiftMonthKey(prev, 1))}
                    className="p-1.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 cursor-pointer shrink-0"
                    title="Next Month Window"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Day Grid for Active Calendar Month */}
                <div className="bg-white rounded-2xl border border-gray-200 p-3.5 shadow-2xs">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-extrabold text-gray-800">
                      {(() => {
                        const [y, m] = activeCalendarYm.split('-');
                        return `${MONTH_NAMES_SHORT[Number(m) - 1] || m} ${y}`;
                      })()}
                    </span>
                    <span className="text-[11px] font-semibold text-gray-500">
                      Click a calendar day (e.g., 20) to set exact delivery quantity
                    </span>
                  </div>
                  <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-gray-400 uppercase mb-1">
                    {WEEKDAY_LABELS.map((w) => (
                      <div key={w} className="py-1">{w}</div>
                    ))}
                  </div>
                  <div className="grid grid-cols-7 gap-1">
                    {activeMonthCells.map((cell, idx) => {
                      if (!cell) return <div key={`empty-${idx}`} className="h-11 rounded-xl bg-gray-50/40" />;
                      const entryOnDay = selectedOaSchedules.find((s) => s.date === cell.iso);
                      const isSelected = selectedDateIso === cell.iso;
                      return (
                        <button
                          key={cell.iso}
                          type="button"
                          onClick={() => {
                            setSelectedDateIso(cell.iso);
                            if (entryOnDay) {
                              setForecastQtyInput(entryOnDay.qty);
                              setForecastNoteInput(entryOnDay.remarks || '');
                            }
                          }}
                          className={`h-11 rounded-xl border p-1 flex flex-col items-center justify-between text-xs transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-indigo-700 text-white border-indigo-700 shadow-sm font-bold'
                              : entryOnDay
                              ? 'bg-emerald-50 border-emerald-300 text-emerald-950 font-bold hover:bg-emerald-100'
                              : 'bg-white border-gray-100 text-gray-700 hover:border-indigo-300 hover:bg-indigo-50/40'
                          }`}
                        >
                          <span className="leading-none">{cell.day}</span>
                          {entryOnDay ? (
                            <span
                              className={`text-[9px] font-mono px-1.5 rounded-full leading-tight ${
                                isSelected ? 'bg-white text-indigo-800' : 'bg-emerald-600 text-white'
                              }`}
                            >
                              {entryOnDay.qty} Nos
                            </span>
                          ) : (
                            <span className={`text-[9px] ${isSelected ? 'text-indigo-200' : 'text-transparent'}`}>·</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right 5 Cols: Selected Date Entry Form + Selected OA Phased List */}
              <div className="xl:col-span-5 flex flex-col justify-between gap-4 bg-white rounded-2xl border border-gray-200 p-4 shadow-2xs">
                {activeOaObj ? (
                  <>
                    <div className="space-y-3">
                      {/* OA & FG Stock KPI Strip */}
                      <div className="p-3 rounded-2xl bg-gray-50 border border-gray-100 space-y-2 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-mono font-extrabold text-indigo-800">{activeOaObj.oaNo}</span>
                          <span className="font-mono font-bold text-purple-700">{activeOaObj.itemCode}</span>
                        </div>
                        <div className="text-[11px] text-gray-600 truncate">
                          {activeOaObj.customerDisplay} · {activeOaObj.productModel}
                        </div>
                        <div className="grid grid-cols-3 gap-2 pt-1">
                          <div className="p-2 rounded-xl bg-white border border-gray-200/80 text-center">
                            <span className="block text-[9px] font-bold text-gray-400 uppercase">OA Qty</span>
                            <span className="font-mono font-black text-gray-900">{activeOaObj.qty} Nos</span>
                          </div>
                          <div className="p-2 rounded-xl bg-white border border-gray-200/80 text-center">
                            <span className="block text-[9px] font-bold text-gray-400 uppercase">FG Stock</span>
                            <span className="font-mono font-black text-emerald-700">
                              {getFgStockQty(activeOaObj.itemCode)} Nos
                            </span>
                          </div>
                          <div className="p-2 rounded-xl bg-white border border-gray-200/80 text-center">
                            <span className="block text-[9px] font-bold text-gray-400 uppercase">Scheduled</span>
                            <span
                              className={`font-mono font-black ${
                                selectedOaScheduledTotal === activeOaObj.qty
                                  ? 'text-emerald-700'
                                  : selectedOaScheduledTotal > activeOaObj.qty
                                  ? 'text-amber-700'
                                  : 'text-indigo-700'
                              }`}
                            >
                              {selectedOaScheduledTotal} / {activeOaObj.qty}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Exact Date Entry Inputs */}
                      <form onSubmit={handleAddDateForecast} className="space-y-3 text-xs">
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[11px] font-bold text-gray-700 mb-1">
                              Exact Calendar Date *
                            </label>
                            <input
                              type="date"
                              required
                              value={selectedDateIso}
                              onChange={(e) => {
                                const v = e.target.value;
                                setSelectedDateIso(v);
                                if (v && v.length >= 7) setActiveCalendarYm(v.slice(0, 7));
                              }}
                              className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 font-mono font-bold focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold text-gray-700 mb-1">
                              Pump Qty for Date (Nos) *
                            </label>
                            <input
                              type="number"
                              required
                              min="0"
                              value={forecastQtyInput}
                              onChange={(e) => setForecastQtyInput(e.target.value)}
                              className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 font-mono font-bold focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-gray-700 mb-1">
                            Schedule Remark (Optional)
                          </label>
                          <input
                            type="text"
                            value={forecastNoteInput}
                            onChange={(e) => setForecastNoteInput(e.target.value)}
                            placeholder="e.g. Jan lot 1 dispatch batch..."
                            className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          />
                        </div>
                        <button
                          type="submit"
                          className="w-full py-2.5 rounded-full bg-indigo-700 hover:bg-indigo-800 text-white font-bold text-xs shadow-sm cursor-pointer transition-all active:scale-99"
                        >
                          Save Date Forecast ({selectedDateIso}: {forecastQtyInput || 0} Nos)
                        </button>
                      </form>
                    </div>

                    {/* Phased Schedule Breakdown for Active OA */}
                    <div className="pt-3 border-t border-gray-100 space-y-2">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-gray-500 block">
                        Scheduled Dates for {activeOaObj.oaNo} ({selectedOaSchedules.length})
                      </span>
                      {selectedOaSchedules.length === 0 ? (
                        <p className="text-[11px] text-gray-400 italic">
                          No calendar dates scheduled yet. Click any date on the calendar to add.
                        </p>
                      ) : (
                        <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1">
                          {selectedOaSchedules.map((entry) => (
                            <div
                              key={entry.id}
                              onClick={() => {
                                setSelectedDateIso(entry.date);
                                setActiveCalendarYm(entry.period);
                                setForecastQtyInput(entry.qty);
                                setForecastNoteInput(entry.remarks || '');
                              }}
                              className="flex items-center justify-between px-3 py-1.5 rounded-xl bg-emerald-50/70 border border-emerald-200 text-xs cursor-pointer hover:bg-emerald-100/70"
                            >
                              <div>
                                <span className="font-mono font-bold text-emerald-950">{entry.date}</span>
                                {entry.remarks && (
                                  <span className="text-[10px] text-gray-600 ml-2">· {entry.remarks}</span>
                                )}
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="font-mono font-extrabold text-emerald-800">{entry.qty} Nos</span>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    deleteOaForecastEntry(entry.id);
                                    setFeedback({ type: 'info', text: `Deleted forecast entry on ${entry.date}.` });
                                  }}
                                  className="p-1 rounded hover:bg-rose-100 text-rose-600 cursor-pointer"
                                  title="Delete date schedule"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="py-10 text-center text-xs text-gray-400">
                    No Order Acknowledgements available. Create an OA first to plan calendar forecasts.
                  </div>
                )}
              </div>
            </div>

            {/* BOTTOM: CALENDAR-BASED FORECAST MATRIX TABLE (Column 1: OA, Column 2: Item & FG Stock, Next Columns: Calendar Months) */}
            <div className="space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <h4 className="text-sm font-extrabold text-gray-900">
                    OA Calendar Forecast &amp; FG Stock Matrix
                  </h4>
                  <p className="text-[11px] text-gray-500">
                    Column 1: OA Reference · Column 2: FG Item &amp; Live Stock · Next Columns: Monthly &amp; Exact Date Schedules (click any month cell to edit dates)
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto border border-gray-200 rounded-2xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gray-50 border-b border-gray-200 text-[10px] uppercase tracking-wider text-gray-600">
                    <tr>
                      <th className="py-3 px-4 font-bold sticky left-0 bg-gray-50 z-10 min-w-[180px] border-r border-gray-200">
                        OA Reference
                      </th>
                      <th className="py-3 px-4 font-bold min-w-[210px] border-r border-gray-200">
                        Item &amp; FG Stock Details
                      </th>
                      {visibleCalendarMonths.map((m) => (
                        <th key={m.key} className="py-3 px-3 font-bold text-center min-w-[125px]">
                          {m.label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredOas.length === 0 ? (
                      <tr>
                        <td colSpan={2 + visibleCalendarMonths.length} className="py-12 text-center text-gray-400">
                          No Order Acknowledgements found. Create an OA to enter calendar forecasts.
                        </td>
                      </tr>
                    ) : (
                      filteredOas.map((oa) => {
                        const fgStock = getFgStockQty(oa.itemCode);
                        const oaAllEntries = oaForecasts.filter((f) => f.oaNo === oa.oaNo);
                        const totalScheduled = oaAllEntries.reduce((sum, x) => sum + Number(x.qty || 0), 0);
                        const shortfallVsStock = Math.max(0, oa.qty - fgStock);
                        const isSelectedRow = activeOaObj?.oaNo === oa.oaNo;

                        return (
                          <tr
                            key={`fc-row-${oa.oaNo}`}
                            className={`transition-colors ${isSelectedRow ? 'bg-indigo-50/40' : 'hover:bg-gray-50/80'}`}
                          >
                            {/* Col 1: OA Reference */}
                            <td className="py-3 px-4 sticky left-0 bg-white border-r border-gray-200 align-top">
                              <button
                                type="button"
                                onClick={() => setSelectedOaNo(oa.oaNo)}
                                className="text-left group cursor-pointer"
                              >
                                <div className="font-mono font-extrabold text-indigo-800 group-hover:underline">
                                  {oa.oaNo}
                                </div>
                                <div className="font-semibold text-gray-900 truncate max-w-[165px]">
                                  {oa.customerDisplay}
                                </div>
                                <div className="text-[10px] font-mono text-gray-500 mt-0.5">
                                  OA Qty: <strong>{oa.qty} Nos</strong> · Due {oa.delivery_date || '—'}
                                </div>
                                <span
                                  className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                                    oa.oaStatus.includes('Acknowledged')
                                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                      : oa.oaStatus.includes('Rejected')
                                      ? 'bg-rose-50 text-rose-700 border-rose-200'
                                      : 'bg-amber-50 text-amber-800 border-amber-200'
                                  }`}
                                >
                                  {oa.oaStatus}
                                </span>
                              </button>
                            </td>

                            {/* Col 2: Item & FG Stock Details */}
                            <td className="py-3 px-4 border-r border-gray-200 align-top">
                              <div className="font-mono font-bold text-purple-800 flex items-center gap-1">
                                <Package className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                                <span>{oa.itemCode}</span>
                              </div>
                              <div className="text-[11px] text-gray-600 truncate max-w-[200px] mb-1.5">
                                {oa.productModel}
                              </div>
                              <div className="flex flex-wrap gap-1">
                                <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-mono font-bold">
                                  FG Stock: {fgStock}
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold border ${
                                    shortfallVsStock > 0
                                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                                      : 'bg-gray-100 text-gray-700 border-gray-200'
                                  }`}
                                >
                                  {shortfallVsStock > 0 ? `Need: ${shortfallVsStock}` : 'Stock OK'}
                                </span>
                                <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-800 border border-indigo-200 text-[10px] font-mono font-bold">
                                  Plan: {totalScheduled}/{oa.qty}
                                </span>
                              </div>
                            </td>

                            {/* Calendar Month Columns */}
                            {visibleCalendarMonths.map((m) => {
                              const entries = forecastByOaAndMonth.get(`${oa.oaNo}|${m.key}`) || [];
                              const monthQty = entries.reduce((sum, x) => sum + Number(x.qty || 0), 0);
                              return (
                                <td
                                  key={`${oa.oaNo}-${m.key}`}
                                  onClick={() => handleJumpToCalendarCell(oa.oaNo, m.key)}
                                  className="py-2.5 px-2.5 text-center align-top cursor-pointer hover:bg-indigo-50/70 transition-colors"
                                  title={`Click to pick exact date in ${m.label} for ${oa.oaNo}`}
                                >
                                  {entries.length > 0 ? (
                                    <div className="space-y-1">
                                      <div className="text-[11px] font-mono font-black text-indigo-900">
                                        {monthQty} Nos
                                      </div>
                                      {entries.map((ent) => (
                                        <div
                                          key={ent.id}
                                          className="px-1.5 py-0.5 rounded-lg bg-emerald-100/90 text-emerald-950 border border-emerald-200 text-[10px] font-mono font-bold"
                                        >
                                          {Number(ent.date.slice(8, 10))} {m.shortLabel}: {ent.qty}
                                        </div>
                                      ))}
                                    </div>
                                  ) : (
                                    <span className="inline-block px-2 py-1 rounded-lg border border-dashed border-gray-200 text-[10px] font-semibold text-gray-400 hover:border-indigo-300 hover:text-indigo-700">
                                      + Date
                                    </span>
                                  )}
                                </td>
                              );
                            })}
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* =================================================================== */}
      {/* MODAL 1: CREATE ORDER ACKNOWLEDGEMENT (OA)                          */}
      {/* =================================================================== */}
      {modalType === 'oa-form' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4"
          onClick={() => setModalType(null)}
        >
          <div
            className="bg-white rounded-3xl p-6 sm:p-7 max-w-2xl w-full shadow-2xl border border-gray-100 animate-scaleIn max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-4">
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-indigo-700" />
                <span>Create Order Acknowledgement (OA)</span>
              </h3>
              <button type="button" onClick={() => setModalType(null)} className="text-gray-400 hover:text-black cursor-pointer">
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveOA} className="space-y-4">
              {/* Auto-Generated OA Banner */}
              <div className="p-3.5 rounded-2xl bg-indigo-50/70 border border-indigo-200 grid grid-cols-1 sm:grid-cols-3 gap-3 items-center text-xs">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 block">
                    OA Number
                  </span>
                  <span className="font-mono font-extrabold text-indigo-950">
                    OA-{new Date().getFullYear()}-{String(salesOrders.length + 1).padStart(4, '0')}
                  </span>
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-indigo-700 mb-1">
                    OA Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={oaForm.oa_date}
                    onChange={(e) => setOaForm({ ...oaForm, oa_date: e.target.value })}
                    className="w-full px-2.5 py-1.5 rounded-xl border border-indigo-200 bg-white text-xs font-mono"
                  />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 block">
                    Approval Routing
                  </span>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-bold mt-0.5">
                    Pending CEO Approval
                  </span>
                </div>
              </div>

              {/* Customer Dropdown or Custom Customer */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className={oaForm.customer_code === '__CUSTOM__' ? '' : 'sm:col-span-2'}>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Customer Account *</label>
                  <select
                    required
                    value={oaForm.customer_code}
                    onChange={(e) => setOaForm({ ...oaForm, customer_code: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {customers.map((c) => (
                      <option key={c.customer_code} value={c.customer_code}>
                        {c.customer_code} — {c.name || c.customer_name} ({c.status})
                      </option>
                    ))}
                    <option value="__CUSTOM__">+ Enter Custom / New Customer Name</option>
                  </select>
                </div>

                {oaForm.customer_code === '__CUSTOM__' && (
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Custom Customer Name *</label>
                    <input
                      type="text"
                      required
                      value={oaForm.customCustomerName}
                      onChange={(e) => setOaForm({ ...oaForm, customCustomerName: e.target.value })}
                      placeholder="e.g. Greenfield Irrigation Pvt Ltd"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-semibold"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Customer PO Reference *</label>
                  <input
                    type="text"
                    required
                    value={oaForm.customer_po_no}
                    onChange={(e) => setOaForm({ ...oaForm, customer_po_no: e.target.value })}
                    placeholder="PO/2026/01"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Final OA Delivery Due Date *</label>
                  <input
                    type="date"
                    required
                    value={oaForm.delivery_date}
                    onChange={(e) => setOaForm({ ...oaForm, delivery_date: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-mono"
                  />
                </div>
              </div>

              {/* Finished Good Pump Selection with Live Stock */}
              <div className="pt-2 border-t border-gray-100 space-y-3">
                <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700 block">
                  Finished Good Item &amp; Commercials
                </span>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Select Pump / FG Item (Shows Live FG Stock) *
                  </label>
                  <select
                    value={oaForm.productCode}
                    onChange={(e) => {
                      const code = e.target.value;
                      const match = fgPumpItems.find((i) => (i.code || i.item_code) === code);
                      setOaForm({
                        ...oaForm,
                        productCode: code,
                        productModel: match ? match.name : oaForm.productModel,
                        pricePerUnit: Number(match?.standardCost || oaForm.pricePerUnit || 18000)
                      });
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-semibold"
                  >
                    {fgPumpItems.map((it) => {
                      const code = it.code || it.item_code;
                      const fg = getFgStockQty(code);
                      return (
                        <option key={code} value={code}>
                          {code} — {it.name} (FG Stock: {fg} {it.uom || 'Nos'})
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Total OA Qty (Nos) *</label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={oaForm.orderedQuantity}
                      onChange={(e) => setOaForm({ ...oaForm, orderedQuantity: Number(e.target.value) })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Unit Price (₹) *</label>
                    <input
                      type="number"
                      required
                      min="100"
                      value={oaForm.pricePerUnit}
                      onChange={(e) => setOaForm({ ...oaForm, pricePerUnit: Number(e.target.value) })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Grand Total incl. 18% GST</label>
                    <div className="px-3.5 py-2 rounded-xl border border-gray-200 bg-gray-100 text-xs font-mono font-bold text-purple-900">
                      ₹{Math.round(oaForm.orderedQuantity * oaForm.pricePerUnit * 1.18).toLocaleString()}
                      <span className="block text-[10px] font-normal text-gray-500">
                        Base ₹{(oaForm.orderedQuantity * oaForm.pricePerUnit).toLocaleString()} + 18% GST
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Order Acknowledgement (OA) Terms
                </label>
                <textarea
                  rows={2}
                  value={oaForm.acknowledgement_terms}
                  onChange={(e) => setOaForm({ ...oaForm, acknowledgement_terms: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-gray-200 bg-gray-50 text-xs"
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
                  Submit OA for CEO Approval
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL 2: CEO EDIT OA                                                */}
      {/* =================================================================== */}
      {modalType === 'edit-oa' && editFormData && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4"
          onClick={() => setModalType(null)}
        >
          <div
            className="bg-white rounded-3xl p-6 sm:p-7 max-w-lg w-full shadow-2xl border border-gray-100 animate-scaleIn"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-4">
              <h3 className="text-base font-bold text-gray-900">
                Edit Order Acknowledgement: {editFormData.oaNo}
              </h3>
              <button type="button" onClick={() => setModalType(null)} className="text-gray-400 hover:text-black cursor-pointer">
                ✕
              </button>
            </div>
            <form onSubmit={handleUpdateOA} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">OA Date</label>
                  <input
                    type="date"
                    value={editFormData.oa_date || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, oa_date: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Delivery Due Date</label>
                  <input
                    type="date"
                    value={editFormData.delivery_date || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, delivery_date: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Customer PO</label>
                  <input
                    type="text"
                    value={editFormData.customer_po_no || ''}
                    onChange={(e) => setEditFormData({ ...editFormData, customer_po_no: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Unit Price (₹)</label>
                  <input
                    type="number"
                    min="100"
                    value={editFormData.pricePerUnit || 18000}
                    onChange={(e) => {
                      const rate = Number(e.target.value || 0);
                      const q = Number(editFormData.orderedQuantity || editFormData.qty || 1);
                      setEditFormData({ ...editFormData, pricePerUnit: rate, grand_total: Math.round(q * rate * 1.18) });
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">OA Qty (Nos)</label>
                  <input
                    type="number"
                    min="1"
                    value={editFormData.orderedQuantity || editFormData.qty || 1}
                    onChange={(e) => {
                      const q = Number(e.target.value || 1);
                      const rate = Number(editFormData.pricePerUnit || 18000);
                      setEditFormData({ ...editFormData, orderedQuantity: q, grand_total: Math.round(q * rate * 1.18) });
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Grand Total incl. 18% GST (₹)</label>
                  <input
                    type="number"
                    value={editFormData.grand_total || 0}
                    onChange={(e) => setEditFormData({ ...editFormData, grand_total: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 font-mono font-bold"
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold text-gray-700 mb-1">OA Acknowledgement Terms</label>
                <textarea
                  rows={2}
                  value={editFormData.acknowledgement_terms || ''}
                  onChange={(e) => setEditFormData({ ...editFormData, acknowledgement_terms: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                <button type="button" onClick={() => setModalType(null)} className="px-4 py-2 rounded-full border border-gray-200 font-bold text-gray-700 cursor-pointer">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 rounded-full bg-[#7C3AED] text-white font-bold cursor-pointer">
                  {isManager ? 'Save Changes' : 'Save & Resubmit to CEO'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL 3: DELETE CONFIRMATION                                        */}
      {/* =================================================================== */}
      {modalType === 'delete-confirm' && deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4"
          onClick={() => setModalType(null)}
        >
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-gray-100 space-y-4" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-base font-bold text-rose-800">Archive Order Acknowledgement</h3>
            <p className="text-xs text-gray-600">
              Move <strong>{deleteTarget.title}</strong> to CEO Deleted Archive?
            </p>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setModalType(null)} className="px-4 py-2 rounded-full border border-gray-200 text-xs font-bold cursor-pointer">
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteSalesOrder(deleteTarget.id, 'Archived by CEO');
                  setFeedback({ type: 'info', message: `${deleteTarget.title} moved to archive.` });
                  setModalType(null);
                }}
                className="px-4 py-2 rounded-full bg-rose-600 text-white text-xs font-bold cursor-pointer"
              >
                Archive OA
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL 4: VIEW / PRINT OA CERTIFICATE                                */}
      {/* =================================================================== */}
      {modalType === 'detail-view' && selectedRecord && (() => {
        const oaDoc = selectedRecord.data;
        const oaNo = oaDoc.oaNo || oaDoc.oa_no || 'OA';
        const oaStatus = oaDoc.oaStatus || oaDoc.oa_status || 'Pending CEO Approval';
        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
            onClick={() => setModalType(null)}
          >
            <div
              className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-gray-100 overflow-hidden max-h-[88vh] flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono font-bold text-sm text-indigo-800">{oaNo}</span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                      oaStatus.includes('Acknowledged')
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : oaStatus.includes('Rejected')
                        ? 'bg-rose-50 text-rose-700 border-rose-200'
                        : 'bg-amber-50 text-amber-800 border-amber-200'
                    }`}
                  >
                    {oaStatus}
                  </span>
                </div>
                <button type="button" onClick={() => setModalType(null)} className="text-gray-400 hover:text-black cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-6 overflow-y-auto space-y-4 text-xs">
                <div className="bg-indigo-50/80 p-4 rounded-2xl border border-indigo-200 space-y-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 block">
                        Order Acknowledgement (OA) Certificate
                      </span>
                      <span className="font-mono text-sm font-black text-indigo-950">{oaNo}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="px-3 py-1 rounded-full bg-white border border-indigo-200 text-indigo-800 text-[11px] font-bold hover:bg-indigo-100 cursor-pointer"
                    >
                      Print OA
                    </button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <div>
                      <span className="text-indigo-500 block text-[10px]">OA Issue Date</span>
                      <span className="font-mono font-bold text-gray-900">{oaDoc.oa_date || oaDoc.order_date || '—'}</span>
                    </div>
                    <div>
                      <span className="text-indigo-500 block text-[10px]">Customer</span>
                      <span className="font-semibold text-gray-900">{oaDoc.customerDisplay || oaDoc.customerName}</span>
                    </div>
                    <div>
                      <span className="text-indigo-500 block text-[10px]">Customer PO</span>
                      <span className="font-mono font-bold text-gray-900">{oaDoc.customer_po_no || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-indigo-500 block text-[10px]">FG Item &amp; Model</span>
                      <span className="font-mono font-bold text-purple-800">{oaDoc.itemCode || oaDoc.item_code}</span>
                    </div>
                    <div>
                      <span className="text-indigo-500 block text-[10px]">OA Quantity</span>
                      <span className="font-mono font-bold text-gray-900">{oaDoc.qty || oaDoc.orderedQuantity} Nos</span>
                    </div>
                    <div>
                      <span className="text-indigo-500 block text-[10px]">Grand Total</span>
                      <span className="font-mono font-bold text-purple-900">
                        ₹{Number(oaDoc.grand_total || oaDoc.total_amount || 0).toLocaleString()}
                      </span>
                    </div>
                    <div>
                      <span className="text-indigo-500 block text-[10px]">Delivery Due</span>
                      <span className="font-mono text-gray-900">{oaDoc.delivery_date || '—'}</span>
                    </div>
                    <div>
                      <span className="text-indigo-500 block text-[10px]">CEO Sign-Off</span>
                      <span className="font-semibold text-gray-900">{oaDoc.approved_by || 'Pending CEO Authorization'}</span>
                    </div>
                  </div>
                  {oaDoc.acknowledgement_terms && (
                    <div className="text-[11px] text-indigo-950 bg-white/80 p-2.5 rounded-xl border border-indigo-100">
                      <span className="font-bold block text-[10px] text-indigo-600 uppercase">Acknowledgement Terms</span>
                      {oaDoc.acknowledgement_terms}
                    </div>
                  )}
                  {oaDoc.rejection_reason && (
                    <div className="text-[11px] text-rose-800 bg-rose-50 p-2.5 rounded-xl border border-rose-200">
                      <span className="font-bold block text-[10px] uppercase">CEO Rejection Remarks</span>
                      {oaDoc.rejection_reason}
                    </div>
                  )}
                </div>
              </div>
              <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-end gap-2 bg-gray-50/70">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedOaNo(oaNo);
                    setModalType(null);
                    handleNav('forecast', 'ALL');
                  }}
                  className="px-4 py-2 rounded-full bg-purple-50 border border-purple-200 text-purple-800 text-xs font-bold hover:bg-purple-100 cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Open Forecast Calendar</span>
                </button>
                <button
                  type="button"
                  onClick={() => setModalType(null)}
                  className="px-5 py-2 rounded-full bg-[#272727] text-white text-xs font-bold cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
