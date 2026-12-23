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
  Check,
  Truck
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
  // 3 tabs in Sales Portal: 'oa', 'forecast' & 'dispatch'
  const normalizeSalesTab = (t) => (t === 'forecast' ? 'forecast' : t === 'dispatch' ? 'dispatch' : 'oa');
  const [activeTab, setActiveTab] = useState(() => normalizeSalesTab(externalTab));
  const [dispatchFilter, setDispatchFilter] = useState('ALL'); // 'ALL' | 'READY' | 'PREPARED' | 'DISPATCHED'
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [feedback, setFeedback] = useState(null);

  // Store State & Actions
  const customers = useErpStore((s) => s.customers) || [];
  const salesOrders = useErpStore((s) => s.salesOrders) || [];
  const salesDispatches = useErpStore((s) => s.salesDispatches) || [];
  const materialRequisitions = useErpStore((s) => s.materialRequisitions) || [];
  const assemblies = useErpStore((s) => s.assemblies) || [];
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
  const createDispatch = useErpStore((s) => s.createDispatch);
  const approveDispatch = useErpStore((s) => s.approveDispatch);
  const saveOaForecastEntry = useErpStore((s) => s.saveOaForecastEntry);
  const deleteOaForecastEntry = useErpStore((s) => s.deleteOaForecastEntry);
  const setOaForecastHorizon = useErpStore((s) => s.setOaForecastHorizon);
  const submitOaForecastForCeo = useErpStore((s) => s.submitOaForecastForCeo);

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
  const [isCreateDispatchModalOpen, setIsCreateDispatchModalOpen] = useState(false);
  const [dispatchForm, setDispatchForm] = useState({
    selectedKey: '',
    oaNo: '',
    soNo: '',
    customerName: '',
    itemCode: '',
    itemName: '',
    qty: 1,
    dispatchDate: new Date().toISOString().slice(0, 10),
    transporter: '',
    vehicleNo: '',
    lrNo: '',
    packingType: 'Wooden Crate',
    remarks: ''
  });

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
      const fromFgUnits = finishedGoods.filter((f) => {
        const fgCode = String(f.itemCode || f.productCode || f.fgCode || f.model || '').toUpperCase();
        const st = String(f.status || '').toUpperCase();
        return fgCode === key && !['DISPATCHED', 'SCRAPPED', 'HELD', 'REJECTED'].includes(st);
      }).length;
      return fromFgUnits > 0 ? fromFgUnits : (fromBuckets > 0 ? fromBuckets : fromItem);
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
    thirdPartyInspection: false,
    thirdPartyInspectionAgency: '',
    acknowledgement_terms: 'Order Acknowledgement issued subject to approved engineering drawings, 18% GST, and payment terms. Dispatch follows QC & hydraulic testing.',
    remarks: ''
  });

  // Forecast & Interactive Calendar State
  const currentYm = useMemo(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  }, []);
  const [calendarStartYm, setCalendarStartYm] = useState(() => currentYm); // Include current month (e.g. Dec 2026) + N forecast months
  const [activeCalendarYm, setActiveCalendarYm] = useState(() => shiftMonthKey(currentYm, 1));
  const [selectedDateIso, setSelectedDateIso] = useState(() => `${shiftMonthKey(currentYm, 1)}-20`);
  const [selectedOaNo, setSelectedOaNo] = useState('');
  const [projectionMode, setProjectionMode] = useState('OA'); // 'OA' | 'FORECAST'
  const [selectedFcItemCode, setSelectedFcItemCode] = useState('ALL');
  const [standaloneFcHorizon, setStandaloneFcHorizon] = useState(3);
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

  // Standalone Forecast groups (No OA yet — e.g. FC-2027-1515)
  const standaloneForecastRows = useMemo(() => {
    const groups = new Map();
    oaForecasts.forEach((fc) => {
      const isStandalone = fc.entryType === 'FORECAST' || String(fc.oaNo || '').startsWith('FC-');
      if (!isStandalone) return;
      const key = fc.oaNo;
      if (!groups.has(key)) {
        groups.set(key, {
          isStandaloneForecast: true,
          oaNo: key,
          soNo: key,
          itemCode: String(fc.itemCode || 'FT-1515-ASM').toUpperCase(),
          productModel: fc.itemName || fc.itemCode || 'Pump Model',
          customerDisplay: 'Advance Demand Forecast (No OA)',
          qty: 0,
          forecastHorizonMonths: Number(fc.horizonMonths || 3),
          forecastStatus: String(fc.approvalStatus || fc.status || 'DRAFT').toUpperCase(),
          oaStatus: 'Forecast (No OA)',
          delivery_date: '',
          entries: []
        });
      }
      const g = groups.get(key);
      g.entries.push(fc);
      g.qty += Number(fc.qty || 0);
      if (fc.approvalStatus === 'APPROVED') g.forecastStatus = 'APPROVED';
      else if (fc.approvalStatus === 'PENDING_CEO_APPROVAL' && g.forecastStatus !== 'APPROVED') g.forecastStatus = 'PENDING_CEO_APPROVAL';
      else if (fc.approvalStatus === 'REJECTED' && g.forecastStatus !== 'APPROVED') g.forecastStatus = 'REJECTED';
      if (fc.horizonMonths) g.forecastHorizonMonths = Math.max(g.forecastHorizonMonths, Number(fc.horizonMonths));
    });
    return [...groups.values()];
  }, [oaForecasts]);

  // Active target for Calendar Builder (either Confirmed OA or Standalone Item Forecast)
  const activeOaObj = useMemo(() => {
    if (projectionMode === 'FORECAST') {
      const code = selectedFcItemCode !== 'ALL'
        ? selectedFcItemCode
        : (fgPumpItems[0]?.code || fgPumpItems[0]?.item_code || 'FT-1515-ASM');
      const shortCode = String(code).replace(/^FT-/, '').replace(/-ASM$/, '');
      const fcRef = `FC-${new Date().getFullYear() + 1}-${shortCode}`;
      const existing = standaloneForecastRows.find((r) => r.oaNo === fcRef || r.itemCode === code);
      const matchItem = fgPumpItems.find((i) => String(i.code || i.item_code).toUpperCase() === String(code).toUpperCase());
      return {
        isStandaloneForecast: true,
        oaNo: existing?.oaNo || fcRef,
        soNo: existing?.oaNo || fcRef,
        itemCode: String(code).toUpperCase(),
        productModel: matchItem?.name || existing?.productModel || code,
        customerDisplay: 'Advance Demand Forecast (No OA)',
        qty: existing?.qty || 0,
        forecastHorizonMonths: existing?.forecastHorizonMonths || standaloneFcHorizon || 3,
        forecastStatus: existing?.forecastStatus || 'DRAFT',
        forecastRejectionReason: existing?.entries?.[0]?.rejectionReason || null,
        oaStatus: 'Forecast (No OA)'
      };
    }
    const matchingOas = selectedFcItemCode !== 'ALL'
      ? oaListNormalized.filter((o) => o.itemCode === selectedFcItemCode)
      : oaListNormalized;
    return matchingOas.find((o) => o.oaNo === selectedOaNo) || matchingOas[0] || oaListNormalized[0] || null;
  }, [projectionMode, selectedFcItemCode, fgPumpItems, standaloneForecastRows, standaloneFcHorizon, oaListNormalized, selectedOaNo]);

  // Dynamic Forecast Months: INCLUDE current month (e.g. Dec 2026) + next N forecast months (e.g. 4 Mo = Dec, Jan, Feb, Mar, Apr)
  const activeHorizonMonths = useMemo(
    () => Math.min(12, Math.max(1, Number(activeOaObj?.forecastHorizonMonths || 3))),
    [activeOaObj]
  );
  const visibleCalendarMonths = useMemo(
    () => buildMonthRange(calendarStartYm, 1 + activeHorizonMonths),
    [calendarStartYm, activeHorizonMonths]
  );
  const matrixRowsCombined = useMemo(() => {
    const oaRows = selectedFcItemCode !== 'ALL'
      ? filteredOas.filter((o) => o.itemCode === selectedFcItemCode)
      : filteredOas;
    const fcRows = selectedFcItemCode !== 'ALL'
      ? standaloneForecastRows.filter((f) => f.itemCode === selectedFcItemCode)
      : standaloneForecastRows;
    return [...oaRows, ...fcRows];
  }, [filteredOas, standaloneForecastRows, selectedFcItemCode]);
  const matrixCalendarMonths = useMemo(() => {
    const maxMonths = Math.max(
      activeHorizonMonths,
      ...matrixRowsCombined.map((o) => Math.min(12, Math.max(1, Number(o.forecastHorizonMonths || 3))))
    );
    return buildMonthRange(currentYm, 1 + maxMonths);
  }, [activeHorizonMonths, matrixRowsCombined, currentYm]);
  const activeMonthCells = useMemo(() => getCalendarCellsForMonth(activeCalendarYm), [activeCalendarYm]);

  // Keep activeCalendarYm inside the visible window when switching OA horizon
  useEffect(() => {
    if (visibleCalendarMonths.length > 0 && !visibleCalendarMonths.some((m) => m.key === activeCalendarYm)) {
      const firstKey = visibleCalendarMonths[0].key;
      setActiveCalendarYm(firstKey);
      setSelectedDateIso(`${firstKey}-${selectedDateIso.slice(8, 10) || '15'}`);
    }
  }, [visibleCalendarMonths, activeCalendarYm]);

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
    const existingEntry = selectedOaSchedules.find((s) => s.date === selectedDateIso);
    const otherScheduled = selectedOaSchedules.reduce(
      (sum, s) => sum + (s.id === existingEntry?.id ? 0 : Number(s.qty || 0)),
      0
    );
    const isStandalone = Boolean(activeOaObj.isStandaloneForecast);
    const maxAllowed = isStandalone ? 999999 : Math.max(0, activeOaObj.qty - otherScheduled);
    if (!isStandalone && qty > maxAllowed) {
      setFeedback({
        type: 'error',
        text: `Cannot schedule ${qty} Nos — only ${maxAllowed} Nos balance remaining out of ${activeOaObj.qty} Nos for ${activeOaObj.oaNo}.`
      });
      return;
    }
    try {
      saveOaForecastEntry({
        entryType: isStandalone ? 'FORECAST' : 'OA',
        horizonMonths: activeHorizonMonths,
        oaNo: activeOaObj.oaNo,
        soNo: activeOaObj.soNo,
        customerName: activeOaObj.customerDisplay,
        itemCode: activeOaObj.itemCode,
        itemName: activeOaObj.productModel,
        date: selectedDateIso,
        qty,
        remarks: forecastNoteInput.trim()
      });
      const newBalance = isStandalone ? null : Math.max(0, activeOaObj.qty - (otherScheduled + qty));
      setFeedback({
        type: 'success',
        text: qty === 0
          ? `Removed projection on ${selectedDateIso} for ${activeOaObj.oaNo}.`
          : isStandalone
          ? `Saved 3-Month Forecast: ${qty} Nos of ${activeOaObj.itemCode} on ${selectedDateIso} (${activeOaObj.oaNo}). Submit to CEO when ready.`
          : `Projected ${qty} Nos on ${selectedDateIso} for ${activeOaObj.oaNo} (Remaining balance: ${newBalance} Nos). Submit to CEO when ready.`
      });
      setForecastNoteInput('');
      if (!isStandalone && newBalance !== null) setForecastQtyInput(newBalance);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Failed to save forecast projection.' });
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
    if (activeTab === 'dispatch') {
      exportTableToExcel(
        salesDispatches.map((d) => ({
          'Dispatch No': d.dispatch_no || d.dcNumber || d.id,
          'Source': d.sourceType === 'PRODUCTION_STAGE_8' ? `Production Stage 8 (${d.sourceMrsNumber})` : (d.so_no || d.sales_order_id || 'Manual'),
          'Customer': d.customerName || 'Sales Dispatch Queue',
          'Item Code': d.item_code || '',
          'Item Name': d.item_name || '',
          'Qty': Number(d.total_qty || d.dispatch_qty || 1),
          'UOM': d.uom || 'NOS',
          'Status': d.status || d.dispatch_status || 'Prepared',
          'Date': d.dispatch_date || d.dispatchDate || '',
          'Remarks': d.remarks || ''
        })),
        `Sales_Dispatch_Register_${new Date().toISOString().slice(0, 10)}`
      );
      return;
    }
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
        'Current FG Stock (Nos)': fgStock,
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
                    : activeTab === 'dispatch'
                    ? 'Sales Dispatch Register'
                    : 'Sale Order Forecast Projection'}
                </h3>
                <span className="px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-xs font-bold border border-indigo-200">
                  {activeTab === 'oa'
                    ? `${filteredOas.length} OAs`
                    : activeTab === 'dispatch'
                    ? `${salesDispatches.length} Dispatches`
                    : `${oaForecasts.length} Date Entries`}
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-0.5">
                {activeTab === 'oa'
                  ? 'Create customer Order Acknowledgements (OA) and submit directly for CEO approval.'
                  : activeTab === 'dispatch'
                  ? 'Pumps completing all 8 Production Stages automatically appear here ready for customer dispatch.'
                  : 'Plan Sale Order Forecast Projection across exact dates with live Current FG Stock and auto-deducted balance.'}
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

              {activeTab === 'dispatch' ? (
                <button
                  type="button"
                  onClick={() => setIsCreateDispatchModalOpen(true)}
                  className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white rounded-full text-xs font-bold hover:opacity-95 transition-all flex items-center gap-1.5 shadow-md active:scale-95 shrink-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Create Dispatch</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setModalType('oa-form')}
                  className="px-4 py-2 bg-gradient-to-r from-[#7C3AED] to-[#9333EA] text-white rounded-full text-xs font-bold hover:opacity-95 transition-all flex items-center gap-1.5 shadow-md active:scale-95 shrink-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Create Order Acknowledgement (OA)</span>
                </button>
              )}
            </div>
          </div>

          {/* 3-Tab Switcher Bar inside Card */}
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
              <span>Sale Order Forecast Projection</span>
            </button>
            <button
              type="button"
              onClick={() => handleNav('dispatch', 'ALL')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'dispatch'
                  ? 'bg-emerald-700 text-white shadow-sm'
                  : 'bg-emerald-50 text-emerald-900 border border-emerald-200 hover:bg-emerald-100'
              }`}
            >
              <Truck className="w-3.5 h-3.5" />
              <span>Dispatch</span>
              {salesDispatches.filter((d) => String(d.status || d.dispatch_status || '').toUpperCase() === 'READY FOR DISPATCH').length > 0 && (
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
                  activeTab === 'dispatch' ? 'bg-white text-emerald-800' : 'bg-emerald-600 text-white'
                }`}>
                  {salesDispatches.filter((d) => String(d.status || d.dispatch_status || '').toUpperCase() === 'READY FOR DISPATCH').length} Ready
                </span>
              )}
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
                            {(oa.thirdPartyInspection || oa.third_party_inspection) && (
                              <span className="inline-block mt-0.5 px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-200 text-[9px] font-bold">
                                Third Party Inspection ✓
                              </span>
                            )}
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
                                title="Open Sale Order Forecast Projection"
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
        {/* TAB 2: SALE ORDER FORECAST PROJECTION                           */}
        {/* =============================================================== */}
        {activeTab === 'forecast' && (
          <div className="space-y-6">
            {/* TOP: INTERACTIVE CALENDAR PICKER & DATE FORECAST ENTRY */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 bg-gradient-to-br from-indigo-50/50 via-white to-purple-50/40 border border-indigo-100 rounded-3xl p-5">
              {/* Left 7 Cols: Interactive Monthly Calendar */}
              <div className="xl:col-span-7 space-y-4">
                <div className="space-y-3">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-700 block">
                      Sale Order Forecast Projection (Item-First Flow)
                    </span>
                    <h4 className="text-sm font-bold text-gray-900">
                      1. Select FG Item → 2. Pick Confirmed Order (OA) or 3-Month Forecast → 3. Allocate Dates (Current Month + Forecast Months)
                    </h4>
                  </div>

                  {/* Step 1 & 2 Controls: Item Selector + Confirmed OA / Standalone Forecast Mode + Horizon */}
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={selectedFcItemCode}
                      onChange={(e) => {
                        setSelectedFcItemCode(e.target.value);
                      }}
                      className="px-3 py-2 rounded-xl border border-indigo-200 bg-white text-xs font-bold text-purple-900 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                      <option value="ALL">All FG Pump Models ({fgPumpItems.length})</option>
                      {fgPumpItems.map((it) => {
                        const c = String(it.code || it.item_code).toUpperCase();
                        return (
                          <option key={c} value={c}>
                            {c} — {it.name} (Stock: {getFgStockQty(c)})
                          </option>
                        );
                      })}
                    </select>

                    <div className="inline-flex rounded-xl border border-gray-200 bg-gray-100 p-0.5 text-[11px] font-bold">
                      <button
                        type="button"
                        onClick={() => setProjectionMode('OA')}
                        className={`px-3 py-1.5 rounded-lg cursor-pointer transition-colors ${
                          projectionMode === 'OA' ? 'bg-indigo-700 text-white shadow-2xs' : 'text-gray-700 hover:bg-white'
                        }`}
                      >
                        Confirmed Order (OA)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setProjectionMode('FORECAST');
                          if (selectedFcItemCode === 'ALL' && fgPumpItems.length > 0) {
                            setSelectedFcItemCode(String(fgPumpItems[0].code || fgPumpItems[0].item_code).toUpperCase());
                          }
                        }}
                        className={`px-3 py-1.5 rounded-lg cursor-pointer transition-colors ${
                          projectionMode === 'FORECAST' ? 'bg-purple-700 text-white shadow-2xs' : 'text-gray-700 hover:bg-white'
                        }`}
                      >
                        Forecast (No OA)
                      </button>
                    </div>

                    {projectionMode === 'OA' && (
                      <select
                        value={activeOaObj?.oaNo || ''}
                        onChange={(e) => setSelectedOaNo(e.target.value)}
                        className="px-3 py-2 rounded-xl border border-indigo-200 bg-white text-xs font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 max-w-xs"
                      >
                        {(selectedFcItemCode !== 'ALL'
                          ? oaListNormalized.filter((o) => o.itemCode === selectedFcItemCode)
                          : oaListNormalized
                        ).map((oa) => (
                          <option key={oa.oaNo + oa.soNo} value={oa.oaNo}>
                            {oa.oaNo} — {oa.customerDisplay} ({oa.qty} Nos · {oa.forecastHorizonMonths || 3} Mo)
                          </option>
                        ))}
                      </select>
                    )}

                    <label className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-purple-200 bg-white text-xs font-bold text-purple-900">
                      <span className="text-[10px] uppercase tracking-wider text-purple-700 whitespace-nowrap">Forecast Months</span>
                      <select
                        value={activeHorizonMonths}
                        onChange={(e) => {
                          const mCount = Number(e.target.value);
                          if (projectionMode === 'FORECAST') setStandaloneFcHorizon(mCount);
                          if (activeOaObj) {
                            setOaForecastHorizon(activeOaObj.oaNo, mCount);
                            setCalendarStartYm(currentYm); // Always include current month + N forecast months
                            setFeedback({
                              type: 'info',
                              text: `${activeOaObj.oaNo} showing current month + next ${mCount} forecast month(s).`
                            });
                          }
                        }}
                        className="font-mono font-black text-purple-900 bg-purple-50 px-2 py-0.5 rounded-lg border border-purple-200 cursor-pointer"
                      >
                        {[1, 2, 3, 4, 5, 6, 9, 12].map((m) => (
                          <option key={m} value={m}>{m} Mo</option>
                        ))}
                      </select>
                    </label>
                  </div>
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

              {/* Right 5 Cols: Selected Date Entry Form + Live Balance Deduction + Phased List */}
              <div className="xl:col-span-5 flex flex-col justify-between gap-4 bg-white rounded-2xl border border-gray-200 p-4 shadow-2xs">
                {activeOaObj ? (() => {
                  const existingOnDate = selectedOaSchedules.find((s) => s.date === selectedDateIso);
                  const otherScheduled = selectedOaSchedules.reduce(
                    (sum, s) => sum + (s.id === existingOnDate?.id ? 0 : Number(s.qty || 0)),
                    0
                  );
                  const maxAllowedForDate = Math.max(0, activeOaObj.qty - otherScheduled);
                  const enteredQtyNum = Number(forecastQtyInput || 0);
                  const projectedTotalLive = otherScheduled + enteredQtyNum;
                  const balanceAfterLive = activeOaObj.qty - projectedTotalLive;
                  const isOverAllocated = balanceAfterLive < 0;

                  return (
                  <>
                    <div className="space-y-3">
                      {/* OA, FG Stock & Live Balance Deduction KPI Strip */}
                      <div className="p-3 rounded-2xl bg-gray-50 border border-gray-100 space-y-2 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-mono font-extrabold text-indigo-800">{activeOaObj.oaNo}</span>
                          <span className="font-mono font-bold text-purple-700">{activeOaObj.itemCode}</span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <div className="text-[11px] text-gray-600 truncate">
                            {activeOaObj.customerDisplay} · {activeOaObj.productModel}
                          </div>
                          {(activeOaObj.thirdPartyInspection || activeOaObj.third_party_inspection) && (
                            <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 text-[9px] font-bold shrink-0">
                              TPI ✓
                            </span>
                          )}
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                          <div className="p-2 rounded-xl bg-white border border-gray-200/80 text-center">
                            <span className="block text-[9px] font-bold text-gray-400 uppercase">OA Qty</span>
                            <span className="font-mono font-black text-gray-900">{activeOaObj.qty}</span>
                          </div>
                          <div className="p-2 rounded-xl bg-white border border-gray-200/80 text-center">
                            <span className="block text-[9px] font-bold text-gray-400 uppercase">Current FG Stock</span>
                            <span className="font-mono font-black text-emerald-700">
                              {getFgStockQty(activeOaObj.itemCode)}
                            </span>
                          </div>
                          <div className="p-2 rounded-xl bg-white border border-indigo-200 text-center">
                            <span className="block text-[9px] font-bold text-indigo-500 uppercase">Projected</span>
                            <span className="font-mono font-black text-indigo-800">
                              {projectedTotalLive} / {activeOaObj.qty}
                            </span>
                          </div>
                          <div className={`p-2 rounded-xl border text-center ${
                            isOverAllocated
                              ? 'bg-rose-50 border-rose-300'
                              : balanceAfterLive === 0
                              ? 'bg-emerald-50 border-emerald-300'
                              : 'bg-amber-50 border-amber-300'
                          }`}>
                            <span className={`block text-[9px] font-bold uppercase ${
                              isOverAllocated ? 'text-rose-700' : balanceAfterLive === 0 ? 'text-emerald-700' : 'text-amber-700'
                            }`}>
                              Balance
                            </span>
                            <span className={`font-mono font-black ${
                              isOverAllocated ? 'text-rose-800' : balanceAfterLive === 0 ? 'text-emerald-800' : 'text-amber-900'
                            }`}>
                              {balanceAfterLive}
                            </span>
                          </div>
                        </div>
                        <div className="text-[10px] font-semibold flex items-center justify-between px-1 pt-0.5 text-gray-600">
                          <span>Available to assign on {selectedDateIso}:</span>
                          <button
                            type="button"
                            onClick={() => setForecastQtyInput(maxAllowedForDate)}
                            className="font-mono font-bold text-indigo-700 hover:underline cursor-pointer"
                          >
                            Use Balance ({maxAllowedForDate} Nos)
                          </button>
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
                              max={maxAllowedForDate}
                              value={forecastQtyInput}
                              onChange={(e) => setForecastQtyInput(e.target.value)}
                              className={`w-full px-3 py-2 rounded-xl border font-mono font-bold focus:bg-white focus:outline-none focus:ring-2 ${
                                isOverAllocated
                                  ? 'border-rose-400 bg-rose-50 text-rose-800 focus:ring-rose-500'
                                  : 'border-gray-200 bg-gray-50 focus:ring-indigo-500'
                              }`}
                            />
                          </div>
                        </div>
                        {isOverAllocated && (
                          <p className="text-[11px] font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-1.5">
                            Exceeds OA Qty ({activeOaObj.qty} Nos). Max allowed for {selectedDateIso} is {maxAllowedForDate} Nos.
                          </p>
                        )}
                        <div>
                          <label className="block text-[11px] font-bold text-gray-700 mb-1">
                            Projection Remark (Optional)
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
                          disabled={isOverAllocated}
                          className="w-full py-2.5 rounded-full bg-indigo-700 hover:bg-indigo-800 disabled:opacity-40 text-white font-bold text-xs shadow-sm cursor-pointer transition-all active:scale-99"
                        >
                          Save Projection ({selectedDateIso}: {forecastQtyInput || 0} Nos · Balance: {Math.max(0, balanceAfterLive)} Nos)
                        </button>
                      </form>
                    </div>

                    {/* Phased Schedule Breakdown + CEO Approval Submission */}
                    <div className="pt-3 border-t border-gray-100 space-y-2.5">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-gray-500">
                          Projected Dates for {activeOaObj.oaNo} ({selectedOaSchedules.length})
                        </span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                          activeOaObj.forecastStatus === 'APPROVED'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : activeOaObj.forecastStatus === 'PENDING_CEO_APPROVAL'
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : activeOaObj.forecastStatus === 'REJECTED'
                            ? 'bg-rose-50 text-rose-800 border-rose-200'
                            : 'bg-gray-100 text-gray-700 border-gray-200'
                        }`}>
                          {activeOaObj.forecastStatus === 'APPROVED'
                            ? 'Approved by CEO → Released to Production'
                            : activeOaObj.forecastStatus === 'PENDING_CEO_APPROVAL'
                            ? 'Pending CEO Approval'
                            : activeOaObj.forecastStatus === 'REJECTED'
                            ? 'Rejected by CEO'
                            : 'Draft (Not yet sent to CEO)'}
                        </span>
                      </div>

                      {activeOaObj.forecastRejectionReason && activeOaObj.forecastStatus === 'REJECTED' && (
                        <div className="px-3 py-2 rounded-xl bg-rose-50 border border-rose-200 text-[11px] text-rose-800">
                          <strong>CEO Remarks:</strong> {activeOaObj.forecastRejectionReason}
                        </div>
                      )}

                      {selectedOaSchedules.length === 0 ? (
                        <p className="text-[11px] text-gray-400 italic">
                          No projection dates added yet. Click any date on the calendar to allocate from {activeOaObj.qty} Nos balance.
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
                                    setFeedback({ type: 'info', text: `Deleted projection entry on ${entry.date}. Balance updated.` });
                                  }}
                                  className="p-1 rounded hover:bg-rose-100 text-rose-600 cursor-pointer"
                                  title="Delete projection date"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {selectedOaSchedules.length > 0 && activeOaObj.forecastStatus !== 'APPROVED' && (
                        <button
                          type="button"
                          onClick={() => {
                            const res = submitOaForecastForCeo(activeOaObj.oaNo);
                            setFeedback({
                              type: 'success',
                              text: `Forecast projection for ${res.oaNo} (${res.totalQty} Nos across ${res.totalEntries} date(s)) submitted to CEO for approval. Once approved, it releases to Production Planner & MRP.`
                            });
                          }}
                          className="w-full py-2.5 rounded-full bg-purple-700 hover:bg-purple-800 text-white font-bold text-xs shadow-sm cursor-pointer transition-all"
                        >
                          {activeOaObj.forecastStatus === 'PENDING_CEO_APPROVAL'
                            ? 'Resubmit Forecast Projection to CEO'
                            : activeOaObj.forecastStatus === 'REJECTED'
                            ? 'Revise & Resubmit Forecast to CEO'
                            : 'Submit Forecast Projection for CEO Approval'}
                        </button>
                      )}
                    </div>
                  </>
                  );
                })() : (
                  <div className="py-10 text-center text-xs text-gray-400">
                    No Order Acknowledgements available. Create an OA first to plan Sale Order Forecast Projection.
                  </div>
                )}
              </div>
            </div>

            {/* BOTTOM: CALENDAR-BASED FORECAST MATRIX TABLE (Column 1: OA, Column 2: Item & FG Stock, Next Columns: Calendar Months) */}
            <div className="space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <h4 className="text-sm font-extrabold text-gray-900">
                    Sale Order Forecast Projection Matrix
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
                        Item &amp; Current FG Stock
                      </th>
                      {matrixCalendarMonths.map((m) => (
                        <th
                          key={m.key}
                          className={`py-3 px-3 font-bold text-center min-w-[125px] ${
                            m.key === currentYm ? 'bg-indigo-100/70 text-indigo-950' : ''
                          }`}
                        >
                          <div>{m.label}</div>
                          {m.key === currentYm && (
                            <span className="inline-block mt-0.5 px-1.5 py-0.2 rounded-full bg-indigo-700 text-white text-[8px] font-extrabold uppercase">
                              Current
                            </span>
                          )}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {matrixRowsCombined.length === 0 ? (
                      <tr>
                        <td colSpan={2 + matrixCalendarMonths.length} className="py-12 text-center text-gray-400">
                          No Confirmed OAs or Forecast Projections found for this filter.
                        </td>
                      </tr>
                    ) : (
                      matrixRowsCombined.map((oa) => {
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
                                <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                                  oa.isStandaloneForecast
                                    ? 'bg-purple-50 text-purple-800 border-purple-200'
                                    : oa.oaStatus.includes('Acknowledged')
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                    : oa.oaStatus.includes('Rejected')
                                    ? 'bg-rose-50 text-rose-700 border-rose-200'
                                    : 'bg-amber-50 text-amber-800 border-amber-200'
                                }`}>
                                  {oa.isStandaloneForecast ? 'Forecast (No OA)' : oa.oaStatus}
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
                                  Current FG Stock: {fgStock}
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
                                <span className={`px-2 py-0.5 rounded-md border text-[10px] font-mono font-bold ${
                                  Math.max(0, oa.qty - totalScheduled) === 0
                                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                    : 'bg-rose-50 text-rose-700 border-rose-200'
                                }`}>
                                  Bal: {Math.max(0, oa.qty - totalScheduled)}
                                </span>
                                <span className="px-2 py-0.5 rounded-md bg-purple-50 text-purple-800 border border-purple-200 text-[10px] font-mono font-bold">
                                  {oa.forecastHorizonMonths || 3} Mo
                                </span>
                                <span className={`px-2 py-0.5 rounded-md border text-[10px] font-bold ${
                                  oa.forecastStatus === 'APPROVED'
                                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                    : oa.forecastStatus === 'PENDING_CEO_APPROVAL'
                                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                                    : oa.forecastStatus === 'REJECTED'
                                    ? 'bg-rose-50 text-rose-800 border-rose-200'
                                    : 'bg-gray-100 text-gray-600 border-gray-200'
                                }`}>
                                  {oa.forecastStatus === 'APPROVED'
                                    ? 'CEO Approved ✓'
                                    : oa.forecastStatus === 'PENDING_CEO_APPROVAL'
                                    ? 'Pending CEO'
                                    : oa.forecastStatus === 'REJECTED'
                                    ? 'CEO Rejected'
                                    : 'Draft'}
                                </span>
                              </div>
                            </td>

                            {/* Calendar Month Columns (excluding current month) */}
                            {matrixCalendarMonths.map((m) => {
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

        {/* =============================================================== */}
        {/* TAB 3: DISPATCH (AUTO-RECEIVED FROM PRODUCTION STAGE 8)         */}
        {/* =============================================================== */}
        {activeTab === 'dispatch' && (() => {
          const isReadyStatus = (d) => String(d.status || d.dispatch_status || '').toUpperCase() === 'READY FOR DISPATCH';
          const isDispatchedStatus = (d) => {
            const st = String(d.status || d.dispatch_status || '').toUpperCase();
            return st === 'DISPATCHED' || st === 'SHIPPED' || st === 'DELIVERED';
          };
          const isPreparedStatus = (d) => !isReadyStatus(d) && !isDispatchedStatus(d);

          const readyCount = salesDispatches.filter(isReadyStatus).length;
          const preparedCount = salesDispatches.filter(isPreparedStatus).length;
          const dispatchedCount = salesDispatches.filter(isDispatchedStatus).length;

          const q = searchQuery.trim().toLowerCase();
          const filteredDispatches = salesDispatches.filter((d) => {
            if (dispatchFilter === 'READY' && !isReadyStatus(d)) return false;
            if (dispatchFilter === 'PREPARED' && !isPreparedStatus(d)) return false;
            if (dispatchFilter === 'DISPATCHED' && !isDispatchedStatus(d)) return false;
            if (!q) return true;
            return [
              d.dispatch_no,
              d.dcNumber,
              d.sourceMrsNumber,
              d.so_no,
              d.oaNo,
              d.customerName,
              d.item_code,
              d.item_name
            ].some((val) => String(val || '').toLowerCase().includes(q));
          });

          // Build OA-based dispatch tracker combining Sales OAs, Production Stages (1–8) & Assembly completion
          const confirmedOasForDispatch = salesOrders.filter((so) => {
            const st = String(so.status || '').toUpperCase();
            return ['CONFIRMED', 'APPROVED', 'PARTIALLY DISPATCHED', 'COMPLETED', 'OPEN'].includes(st) ||
              String(so.oa_status || '').toUpperCase().includes('ACKNOWLEDGED');
          });
          const oaDispatchRows = confirmedOasForDispatch
            .map((so) => {
              const oaNo = so.oa_no || so.oaNumber || so.so_no || so.id;
              const soNo = so.so_no || oaNo;
              const fgCode = so.item_code || so.productCode || 'FT-1530-ASM';
              const oaMrs = materialRequisitions.filter((m) => {
                const ref = String(m.oaNo || m.moNumber || '').toUpperCase();
                return ref === String(oaNo).toUpperCase() || ref === String(soNo).toUpperCase();
              });
              const stage8Done = oaMrs.some(
                (m) => Number(m.currentStage || 0) >= 8 || String(m.stageStatus || '').toUpperCase() === 'COMPLETED'
              );
              const maxStage = oaMrs.reduce((mx, m) => Math.max(mx, Number(m.currentStage || 1)), 0);
              const matchingAssemblies = assemblies.filter(
                (a) =>
                  String(a.oaNo || '').toUpperCase() === String(oaNo).toUpperCase() ||
                  (a.moNumber && oaMrs.some((m) => m.moNumber && m.moNumber === a.moNumber))
              );
              const assemblyDone = matchingAssemblies.length > 0 || stage8Done;
              const linkedDc = salesDispatches.find(
                (d) =>
                  String(d.oaNo || '').toUpperCase() === String(oaNo).toUpperCase() ||
                  String(d.so_no || '').toUpperCase() === String(oaNo).toUpperCase() ||
                  String(d.so_no || '').toUpperCase() === String(soNo).toUpperCase()
              );
              const isShipped =
                String(so.status || '').toUpperCase() === 'COMPLETED' ||
                (linkedDc && isDispatchedStatus(linkedDc));
              const isReadyToShip = !isShipped && (stage8Done || (linkedDc && isReadyStatus(linkedDc)) || assemblyDone);
              return {
                oaNo,
                soNo,
                so,
                fgCode,
                fgName: so.productModel || so.item_name || fgCode,
                customerName: so.customerName || so.customer_name || 'Customer',
                qty: Number(so.orderedQuantity || so.qty || 1),
                dueDate: so.delivery_date || '—',
                stageLabel: stage8Done ? 'Stage 8/8 Completed' : oaMrs.length > 0 ? `Stage ${maxStage}/8 In Progress` : 'Not Started',
                stage8Done,
                assemblyDone,
                assemblyCount: matchingAssemblies.length,
                linkedDc,
                isShipped,
                isReadyToShip
              };
            })
            .filter((row) => {
              if (!row.stage8Done) return false;
              if (!q) return true;
              return [row.oaNo, row.soNo, row.customerName, row.fgCode, row.fgName].some((v) =>
                String(v || '').toLowerCase().includes(q)
              );
            });
          const readyOaCount = oaDispatchRows.filter((r) => r.isReadyToShip).length;

          return (
            <div className="space-y-5">
              {/* Summary KPIs */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">Ready from Production Stage 8 / Assembly</div>
                  <div className="text-2xl font-black font-mono text-emerald-900 mt-1">{Math.max(readyCount, readyOaCount)}</div>
                  <div className="text-[11px] text-emerald-700 mt-0.5">OA-linked units ready to dispatch</div>
                </div>
                <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-amber-700">Prepared / Pending</div>
                  <div className="text-2xl font-black font-mono text-amber-900 mt-1">{preparedCount}</div>
                  <div className="text-[11px] text-amber-700 mt-0.5">Awaiting carrier &amp; dispatch confirmation</div>
                </div>
                <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-blue-700">Dispatched / Shipped</div>
                  <div className="text-2xl font-black font-mono text-blue-900 mt-1">{dispatchedCount}</div>
                  <div className="text-[11px] text-blue-700 mt-0.5">Handed over for customer delivery</div>
                </div>
              </div>

              {/* Single Unified Filter & Action Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 flex-wrap">
                  {[
                    { id: 'ALL', label: `All (${salesDispatches.length})` },
                    { id: 'READY', label: `Ready from Stage 8 (${readyCount})` },
                    { id: 'PREPARED', label: `Prepared (${preparedCount})` },
                    { id: 'DISPATCHED', label: `Dispatched (${dispatchedCount})` }
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setDispatchFilter(f.id)}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer border ${
                        dispatchFilter === f.id
                          ? 'bg-[#272727] text-white border-[#272727]'
                          : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setIsCreateDispatchModalOpen(true)}
                  className="px-4 py-1.5 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Create Dispatch</span>
                </button>
              </div>

              {/* Dispatch Table */}
              <div className="overflow-x-auto rounded-2xl border border-gray-200">
                <table className="w-full text-left text-xs bg-white">
                  <thead className="bg-gray-50 border-b border-gray-200 text-[10px] uppercase tracking-wider text-gray-600">
                    <tr>
                      <th className="py-3 px-4 font-bold">Dispatch / DC No</th>
                      <th className="py-3 px-3 font-bold">Source</th>
                      <th className="py-3 px-3 font-bold">Customer</th>
                      <th className="py-3 px-3 font-bold">Item &amp; Model</th>
                      <th className="py-3 px-3 text-right font-bold">Qty &amp; UOM</th>
                      <th className="py-3 px-3 font-bold">Date</th>
                      <th className="py-3 px-3 font-bold">Status</th>
                      <th className="py-3 px-4 text-right font-bold">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredDispatches.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="py-12 text-center text-gray-400">
                          No dispatch records match this filter. Complete Stage 8 in Production Stages to auto-transfer items here.
                        </td>
                      </tr>
                    ) : (
                      filteredDispatches.map((d, idx) => {
                        const ready = isReadyStatus(d);
                        const done = isDispatchedStatus(d);
                        const dcNo = d.dispatch_no || d.dcNumber || d.id;
                        return (
                          <tr key={`${dcNo}-${idx}`} className="hover:bg-emerald-50/30 transition-colors">
                            <td className="py-3 px-4 font-mono font-bold text-gray-900">{dcNo}</td>
                            <td className="py-3 px-3">
                              {d.sourceType === 'PRODUCTION_STAGE_8' ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-purple-50 text-purple-800 border border-purple-200 text-[10px] font-bold">
                                  Stage 8 · {d.sourceMrsNumber}
                                </span>
                              ) : (
                                <span className="font-mono text-gray-600">{d.so_no || d.sales_order_id || '—'}</span>
                              )}
                            </td>
                            <td className="py-3 px-3 font-semibold text-gray-800">{d.customerName || 'Sales Dispatch Queue'}</td>
                            <td className="py-3 px-3">
                              <div className="font-mono font-bold text-purple-800">{d.item_code || '—'}</div>
                              {d.item_name && <div className="text-[11px] text-gray-500">{d.item_name}</div>}
                            </td>
                            <td className="py-3 px-3 text-right font-mono font-bold text-gray-900 whitespace-nowrap">
                              {Number(d.total_qty || d.dispatch_qty || 1)} {d.uom || 'NOS'}
                            </td>
                            <td className="py-3 px-3 font-mono text-gray-600 whitespace-nowrap">
                              {String(d.stage8CompletedAt || d.dispatch_date || d.dispatchDate || '—').slice(0, 10)}
                            </td>
                            <td className="py-3 px-3">
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                                  ready
                                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                    : done
                                    ? 'bg-blue-50 text-blue-800 border-blue-200'
                                    : 'bg-amber-50 text-amber-800 border-amber-200'
                                }`}
                              >
                                {d.status || d.dispatch_status || 'Prepared'}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right whitespace-nowrap">
                              {!done ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    approveDispatch(dcNo);
                                    setFeedback({
                                      type: 'success',
                                      text: `${dcNo} confirmed as Dispatched & Shipped!`
                                    });
                                  }}
                                  className="px-3 py-1 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold cursor-pointer inline-flex items-center gap-1"
                                >
                                  <Check className="w-3 h-3" />
                                  <span>Confirm Dispatch</span>
                                </button>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-700">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>Shipped</span>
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

              {/* =============================================================== */}
              {/* MODAL: CREATE DISPATCH (STAGE-8 COMPLETED FG ITEMS ONLY)        */}
              {/* =============================================================== */}
              {isCreateDispatchModalOpen && (() => {
                // Build strictly Stage-8 completed FG options (from OA Queue + Stage-8 auto-transferred DCs)
                const stage8Options = [];
                const seenOptKeys = new Set();

                oaDispatchRows
                  .filter((r) => r.stage8Done && !r.isShipped)
                  .forEach((r) => {
                    const key = `OA:${r.oaNo}`;
                    seenOptKeys.add(key);
                    stage8Options.push({
                      key,
                      label: `${r.fgCode} — ${r.fgName} (${r.oaNo} · ${r.qty} Nos)`,
                      oaNo: r.oaNo,
                      soNo: r.soNo,
                      customerName: r.customerName,
                      itemCode: r.fgCode,
                      itemName: r.fgName,
                      qty: r.qty,
                      dueDate: r.dueDate,
                      linkedDc: r.linkedDc || null,
                      so: r.so || null
                    });
                  });

                salesDispatches
                  .filter((d) => d.sourceType === 'PRODUCTION_STAGE_8' && !isDispatchedStatus(d))
                  .forEach((d) => {
                    const dcNo = d.dispatch_no || d.dcNumber || d.id;
                    const key = `DC:${dcNo}`;
                    if (seenOptKeys.has(key)) return;
                    if (d.oaNo && seenOptKeys.has(`OA:${d.oaNo}`)) return;
                    seenOptKeys.add(key);
                    stage8Options.push({
                      key,
                      label: `${d.item_code || 'FG'} — ${d.item_name || 'Finished Pump'} (Stage 8 · ${d.sourceMrsNumber || dcNo} · ${Number(d.total_qty || 1)} ${d.uom || 'NOS'})`,
                      oaNo: d.oaNo || d.so_no || '',
                      soNo: d.so_no || d.sales_order_id || '',
                      customerName: d.customerName || 'Sales Dispatch Queue',
                      itemCode: d.item_code || 'FT-1530-ASM',
                      itemName: d.item_name || 'Finished Pump Unit',
                      qty: Number(d.total_qty || 1),
                      dueDate: String(d.stage8CompletedAt || d.dispatch_date || '').slice(0, 10),
                      linkedDc: d,
                      so: null
                    });
                  });

                const selectedOpt = stage8Options.find((o) => o.key === dispatchForm.selectedKey) || null;

                const handleCreateDispatchSubmit = (e) => {
                  e.preventDefault();
                  if (!selectedOpt) {
                    setFeedback({ type: 'error', text: 'Please select a Stage-8 completed FG item to dispatch.' });
                    return;
                  }
                  const qtyVal = Math.max(1, Number(dispatchForm.qty || selectedOpt.qty || 1));
                  if (selectedOpt.linkedDc) {
                    const dcNo = selectedOpt.linkedDc.dispatch_no || selectedOpt.linkedDc.dcNumber || selectedOpt.linkedDc.id;
                    approveDispatch(dcNo);
                    setFeedback({
                      type: 'success',
                      text: `Dispatch ${dcNo} confirmed for ${selectedOpt.itemCode} (${qtyVal} Nos) — Status: Dispatched!`
                    });
                  } else {
                    const created = createDispatch({
                      so_no: selectedOpt.soNo || selectedOpt.oaNo,
                      oaNo: selectedOpt.oaNo,
                      customer_id: selectedOpt.so?.customer_id,
                      customer_code: selectedOpt.so?.customer_code,
                      customerName: dispatchForm.customerName || selectedOpt.customerName,
                      item_code: selectedOpt.itemCode,
                      item_name: selectedOpt.itemName,
                      total_qty: qtyVal,
                      dispatch_date: dispatchForm.dispatchDate,
                      transporter: dispatchForm.transporter || 'Standard Logistics',
                      vehicle_no: dispatchForm.vehicleNo || 'TBD',
                      lr_tracking_no: dispatchForm.lrNo || undefined,
                      packing_type: dispatchForm.packingType || 'Wooden Crate',
                      status: 'Dispatched',
                      remarks: dispatchForm.remarks || `Dispatched Stage-8 completed FG (${selectedOpt.itemCode})`
                    });
                    approveDispatch(created.dispatch_no || created.dcNumber || created.id);
                    setFeedback({
                      type: 'success',
                      text: `Dispatch ${created.dispatch_no} created & dispatched for ${selectedOpt.itemCode} (${qtyVal} Nos)!`
                    });
                  }
                  setIsCreateDispatchModalOpen(false);
                  setDispatchForm({
                    selectedKey: '',
                    oaNo: '',
                    soNo: '',
                    customerName: '',
                    itemCode: '',
                    itemName: '',
                    qty: 1,
                    dispatchDate: new Date().toISOString().slice(0, 10),
                    transporter: '',
                    vehicleNo: '',
                    lrNo: '',
                    packingType: 'Wooden Crate',
                    remarks: ''
                  });
                };

                return (
                  <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
                    onClick={() => setIsCreateDispatchModalOpen(false)}
                  >
                    <div
                      className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-gray-200 max-h-[90vh] overflow-y-auto p-6 space-y-5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex items-start justify-between border-b border-gray-100 pb-3">
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">Sales · Stage 8 Completed FG Only</span>
                          <h3 className="text-lg font-black text-gray-900">Create Dispatch</h3>
                          <p className="text-xs text-gray-500 mt-0.5">
                            Only finished goods that have completed all <strong>8 Production Stages</strong> appear in the dropdown below.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setIsCreateDispatchModalOpen(false)}
                          className="p-2 rounded-full hover:bg-gray-100 text-gray-500 cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      <form onSubmit={handleCreateDispatchSubmit} className="space-y-4 text-xs">
                        <div>
                          <label className="block font-bold text-gray-700 mb-1">
                            Stage-8 Completed FG Item / OA <span className="text-rose-500">*</span>
                          </label>
                          <select
                            required
                            value={dispatchForm.selectedKey}
                            onChange={(e) => {
                              const k = e.target.value;
                              const opt = stage8Options.find((o) => o.key === k);
                              if (!opt) {
                                setDispatchForm((prev) => ({ ...prev, selectedKey: '', oaNo: '', soNo: '', customerName: '', itemCode: '', itemName: '', qty: 1 }));
                                return;
                              }
                              setDispatchForm((prev) => ({
                                ...prev,
                                selectedKey: k,
                                oaNo: opt.oaNo,
                                soNo: opt.soNo,
                                customerName: opt.customerName,
                                itemCode: opt.itemCode,
                                itemName: opt.itemName,
                                qty: opt.qty
                              }));
                            }}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-300 bg-emerald-50/40 font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          >
                            <option value="">
                              {stage8Options.length === 0
                                ? '-- No Stage-8 Completed FG Items Available --'
                                : `-- Select Stage-8 Completed FG (${stage8Options.length} Ready) --`}
                            </option>
                            {stage8Options.map((opt) => (
                              <option key={opt.key} value={opt.key}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        {selectedOpt && (
                          <div className="p-3.5 rounded-2xl bg-emerald-50/60 border border-emerald-200 grid grid-cols-2 sm:grid-cols-4 gap-3">
                            <div>
                              <span className="text-[10px] font-bold uppercase text-emerald-700 block">OA / Ref</span>
                              <span className="font-mono font-bold text-gray-900">{selectedOpt.oaNo || '—'}</span>
                            </div>
                            <div>
                              <span className="text-[10px] font-bold uppercase text-emerald-700 block">Customer</span>
                              <span className="font-semibold text-gray-900">{selectedOpt.customerName}</span>
                            </div>
                            <div>
                              <span className="text-[10px] font-bold uppercase text-emerald-700 block">FG Item</span>
                              <span className="font-mono font-bold text-purple-900">{selectedOpt.itemCode}</span>
                            </div>
                            <div>
                              <span className="text-[10px] font-bold uppercase text-emerald-700 block">Ready Qty</span>
                              <span className="font-mono font-black text-emerald-900">{selectedOpt.qty} Nos</span>
                            </div>
                          </div>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <label className="space-y-1">
                            <span className="font-bold text-gray-700 block">Dispatch Qty *</span>
                            <input
                              type="number"
                              min="1"
                              required
                              value={dispatchForm.qty}
                              onChange={(e) => setDispatchForm({ ...dispatchForm, qty: Number(e.target.value || 1) })}
                              className="w-full px-3 py-2 rounded-xl border border-gray-300 bg-white font-mono font-bold"
                            />
                          </label>
                          <label className="space-y-1">
                            <span className="font-bold text-gray-700 block">Dispatch Date *</span>
                            <input
                              type="date"
                              required
                              value={dispatchForm.dispatchDate}
                              onChange={(e) => setDispatchForm({ ...dispatchForm, dispatchDate: e.target.value })}
                              className="w-full px-3 py-2 rounded-xl border border-gray-300 bg-white font-mono"
                            />
                          </label>
                          <label className="space-y-1">
                            <span className="font-bold text-gray-700 block">Transporter / Courier</span>
                            <input
                              type="text"
                              placeholder="e.g. VRL Logistics"
                              value={dispatchForm.transporter}
                              onChange={(e) => setDispatchForm({ ...dispatchForm, transporter: e.target.value })}
                              className="w-full px-3 py-2 rounded-xl border border-gray-300 bg-white"
                            />
                          </label>
                          <label className="space-y-1">
                            <span className="font-bold text-gray-700 block">Vehicle No</span>
                            <input
                              type="text"
                              placeholder="e.g. KA-01-AB-1234"
                              value={dispatchForm.vehicleNo}
                              onChange={(e) => setDispatchForm({ ...dispatchForm, vehicleNo: e.target.value })}
                              className="w-full px-3 py-2 rounded-xl border border-gray-300 bg-white font-mono"
                            />
                          </label>
                          <label className="space-y-1">
                            <span className="font-bold text-gray-700 block">LR / Tracking No</span>
                            <input
                              type="text"
                              placeholder="Auto-generated if blank"
                              value={dispatchForm.lrNo}
                              onChange={(e) => setDispatchForm({ ...dispatchForm, lrNo: e.target.value })}
                              className="w-full px-3 py-2 rounded-xl border border-gray-300 bg-white font-mono"
                            />
                          </label>
                          <label className="space-y-1">
                            <span className="font-bold text-gray-700 block">Packing Type</span>
                            <input
                              type="text"
                              value={dispatchForm.packingType}
                              onChange={(e) => setDispatchForm({ ...dispatchForm, packingType: e.target.value })}
                              className="w-full px-3 py-2 rounded-xl border border-gray-300 bg-white"
                            />
                          </label>
                        </div>

                        <label className="space-y-1 block">
                          <span className="font-bold text-gray-700 block">Remarks</span>
                          <textarea
                            rows={2}
                            placeholder="Delivery instructions or notes..."
                            value={dispatchForm.remarks}
                            onChange={(e) => setDispatchForm({ ...dispatchForm, remarks: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-gray-300 bg-white"
                          />
                        </label>

                        <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                          <button
                            type="button"
                            onClick={() => setIsCreateDispatchModalOpen(false)}
                            className="px-4 py-2 rounded-full border border-gray-300 text-gray-700 font-bold hover:bg-gray-50 cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            disabled={!selectedOpt}
                            className="px-5 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold cursor-pointer inline-flex items-center gap-1.5"
                          >
                            <Truck className="w-3.5 h-3.5" />
                            <span>Confirm &amp; Dispatch</span>
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                );
              })()}
            </div>
          );
        })()}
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
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-indigo-700">
                      OA Date *
                    </label>
                    <span className="text-[9px] font-bold text-indigo-700 bg-white px-1.5 py-0.5 rounded border border-indigo-200">
                      Fixed
                    </span>
                  </div>
                  <input
                    type="date"
                    readOnly
                    disabled
                    value={oaForm.oa_date}
                    className="w-full px-2.5 py-1.5 rounded-xl border border-indigo-200 bg-gray-100 text-gray-700 text-xs font-mono font-bold cursor-not-allowed select-none"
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
                    Select Pump / FG Item (Shows Current FG Stock) *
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
                          {code} — {it.name} (Current FG Stock: {fg} {it.uom || 'Nos'})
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

              {/* Third Party Inspection Verification Option */}
              <div className={`p-3.5 rounded-2xl border transition-colors ${
                oaForm.thirdPartyInspection
                  ? 'bg-amber-50/80 border-amber-300'
                  : 'bg-gray-50 border-gray-200'
              }`}>
                <label className="flex items-start gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={Boolean(oaForm.thirdPartyInspection)}
                    onChange={(e) => setOaForm({ ...oaForm, thirdPartyInspection: e.target.checked })}
                    className="mt-0.5 w-4 h-4 accent-amber-600 rounded cursor-pointer"
                  />
                  <div className="text-xs">
                    <span className="font-bold text-gray-900 block">
                      Third Party Inspection (TPI) Required
                    </span>
                    <span className="text-[11px] text-gray-600">
                      {oaForm.thirdPartyInspection
                        ? 'Verified: Third party witness inspection is required before dispatch & CEO sign-off.'
                        : 'Not needed (leave unchecked if standard internal QC only).'}
                    </span>
                  </div>
                </label>
                {oaForm.thirdPartyInspection && (
                  <div className="mt-2.5 pl-6">
                    <input
                      type="text"
                      value={oaForm.thirdPartyInspectionAgency || ''}
                      onChange={(e) => setOaForm({ ...oaForm, thirdPartyInspectionAgency: e.target.value })}
                      placeholder="Optional inspection agency / witness name (e.g. TUV, SGS, Customer QA)..."
                      className="w-full px-3 py-1.5 rounded-xl border border-amber-300 bg-white text-xs"
                    />
                  </div>
                )}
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
                  <div className="flex items-center justify-between mb-1">
                    <label className="block font-bold text-gray-700">OA Date</label>
                    <span className="text-[9px] font-bold text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded">Fixed</span>
                  </div>
                  <input
                    type="date"
                    readOnly
                    disabled
                    value={editFormData.oa_date || ''}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-100 text-gray-600 font-mono cursor-not-allowed"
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
              <label className="flex items-center gap-2 p-2.5 rounded-xl border border-amber-200 bg-amber-50/50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(editFormData.thirdPartyInspection ?? editFormData.third_party_inspection)}
                  onChange={(e) => setEditFormData({ ...editFormData, thirdPartyInspection: e.target.checked, third_party_inspection: e.target.checked })}
                  className="w-4 h-4 accent-amber-600 cursor-pointer"
                />
                <span className="font-bold text-gray-800">Third Party Inspection (TPI) Required</span>
              </label>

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
                    <div>
                      <span className="text-indigo-500 block text-[10px]">Third Party Inspection</span>
                      <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        (oaDoc.thirdPartyInspection || oaDoc.third_party_inspection)
                          ? 'bg-amber-100 text-amber-900 border border-amber-300'
                          : 'bg-gray-100 text-gray-600'
                      }`}>
                        {(oaDoc.thirdPartyInspection || oaDoc.third_party_inspection)
                          ? `Required${oaDoc.thirdPartyInspectionAgency ? ` (${oaDoc.thirdPartyInspectionAgency})` : ''}`
                          : 'Not Needed'}
                      </span>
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
                  <span>Open Sale Order Forecast Projection</span>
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
