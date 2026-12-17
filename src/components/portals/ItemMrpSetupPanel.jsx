import React, { useState, useMemo } from 'react';
import {
  Search,
  Sliders,
  CheckCircle2,
  AlertCircle,
  X,
  Lock,
  Layers,
  Clock,
  Factory,
  Boxes,
} from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import PaginationBar, { paginateList } from '../common/PaginationBar';

const EMPTY_MRP_DEFAULTS = {
  planningMethod: 'MRP',
  procurementType: 'Buy',
  specialProcurement: '',
  mrpController: 'Planner 1',
  lotSizingMethod: 'Lot-for-Lot',
  fixedLotSize: 0,
  periodMonths: 2,
  safetyStock: 0,
  safetyTimeDays: 0,
  dampenerQty: 0,
  dampenerDays: 0,
  manufacturingLeadTimeDays: 5,
  jobWorkLeadTimeDays: 10,
  schedulingMarginDays: 0,
  openingPeriodDays: 2,
  floatBeforeProdDays: 1,
  floatAfterProdDays: 1,
  internalHandlingDays: 1,
  planningTimeFenceDays: 10,
  reschedulingHorizonDays: 5,
  planningCalendar: 'PLANT-BLR-MON-SAT',
  strategyGroup: 'MTS_CONSUMPTION',
  consumptionMode: 'BACKWARD_FORWARD',
  forecastModel: 'ENTERED_FORECAST',
  forecastAvgMonths: 3,
  productionStage: '0',
  productionUnit: 'NOS',
  productionBatchSize: 10,
  routingRef: '',
  yieldPct: 100,
  scrapPct: 0,
  subcontractProcess: '',
  preferredSubcontractor: '',
  issueStorageLocation: 'WH-BLR-01',
  allocationMode: 'FREE_STOCK',
  batchControl: true,
  serialControl: false,
  isPhantomAssembly: false,
  changeReason: '',
};

const EDITOR_TABS = [
  { id: 'mrp1', label: 'MRP 1 · Planning & Lot', icon: Layers },
  { id: 'mrp2', label: 'MRP 2 · Lead Times', icon: Clock },
  { id: 'mrp3', label: 'MRP 3 · Production & Demand', icon: Factory },
  { id: 'mrp4', label: 'MRP 4 · Stock & Control', icon: Boxes },
];

const FIELD_TAB_MAP = {
  mrpController: 'mrp1',
  fixedLotSize: 'mrp1',
  periodMonths: 'mrp1',
  safetyStock: 'mrp1',
  safetyTimeDays: 'mrp1',
  dampenerQty: 'mrp1',
  dampenerDays: 'mrp1',
  manufacturingLeadTimeDays: 'mrp2',
  jobWorkLeadTimeDays: 'mrp2',
  schedulingMarginDays: 'mrp2',
  openingPeriodDays: 'mrp2',
  floatBeforeProdDays: 'mrp2',
  floatAfterProdDays: 'mrp2',
  internalHandlingDays: 'mrp2',
  planningTimeFenceDays: 'mrp2',
  reschedulingHorizonDays: 'mrp2',
  planningCalendar: 'mrp2',
  forecastAvgMonths: 'mrp3',
  productionBatchSize: 'mrp3',
  yieldPct: 'mrp3',
  scrapPct: 'mrp3',
  preferredSubcontractor: 'mrp3',
  issueStorageLocation: 'mrp4',
};

function validateMrpForm(form) {
  const errors = {};
  const isExcluded = form.planningMethod === 'Excluded';

  if (!isExcluded && !String(form.mrpController || '').trim()) {
    errors.mrpController = 'MRP Controller is required.';
  }
  if (form.lotSizingMethod === 'Fixed' && Number(form.fixedLotSize) <= 0) {
    errors.fixedLotSize = 'Fixed lot size must be > 0.';
  }
  if (form.lotSizingMethod === 'Multiple' && Number(form.orderMultiple || 0) <= 0) {
    errors.orderMultiple = 'Order multiple must be > 0 for Multiple lot sizing.';
  }
  if (form.lotSizingMethod === 'Period' && (Number(form.periodMonths) < 1 || Number(form.periodMonths) > 24)) {
    errors.periodMonths = 'Period lot must be between 1 and 24 months.';
  }
  if (Number(form.safetyStock) < 0) errors.safetyStock = 'Cannot be negative.';
  if (Number(form.safetyTimeDays) < 0) errors.safetyTimeDays = 'Cannot be negative.';
  if (Number(form.dampenerQty) < 0) errors.dampenerQty = 'Cannot be negative.';
  if (Number(form.dampenerDays) < 0) errors.dampenerDays = 'Cannot be negative.';

  if (!isExcluded && (form.procurementType === 'Make' || form.procurementType === 'Both') && Number(form.manufacturingLeadTimeDays) < 1) {
    errors.manufacturingLeadTimeDays = 'In-house production time must be at least 1 day.';
  } else if (Number(form.manufacturingLeadTimeDays) < 0) {
    errors.manufacturingLeadTimeDays = 'Cannot be negative.';
  }

  if (!isExcluded && form.procurementType === 'Subcontract' && Number(form.jobWorkLeadTimeDays) < 1) {
    errors.jobWorkLeadTimeDays = 'Job work lead time must be at least 1 day.';
  } else if (Number(form.jobWorkLeadTimeDays) < 0) {
    errors.jobWorkLeadTimeDays = 'Cannot be negative.';
  }

  ['schedulingMarginDays', 'openingPeriodDays', 'floatBeforeProdDays', 'floatAfterProdDays', 'internalHandlingDays', 'planningTimeFenceDays', 'reschedulingHorizonDays'].forEach((k) => {
    if (Number(form[k]) < 0) errors[k] = 'Cannot be negative.';
  });

  if (!isExcluded && !String(form.planningCalendar || '').trim()) {
    errors.planningCalendar = 'Planning Calendar ID is required.';
  }

  if (!isExcluded && form.forecastModel === 'AVG_LAST_N_MONTHS' && (Number(form.forecastAvgMonths) < 1 || Number(form.forecastAvgMonths) > 24)) {
    errors.forecastAvgMonths = 'Must be between 1 and 24 months.';
  }
  if (!isExcluded && Number(form.productionBatchSize) < 1) {
    errors.productionBatchSize = 'Batch size must be at least 1.';
  }
  if (!isExcluded && (Number(form.yieldPct) <= 0 || Number(form.yieldPct) > 100)) {
    errors.yieldPct = 'Yield must be between 1% and 100%.';
  }
  if (!isExcluded && (Number(form.scrapPct) < 0 || Number(form.scrapPct) >= 100)) {
    errors.scrapPct = 'Scrap must be between 0% and 99%.';
  }
  if (!isExcluded && form.procurementType === 'Subcontract' && !String(form.preferredSubcontractor || '').trim()) {
    errors.preferredSubcontractor = 'Preferred subcontractor is required for Subcontract route.';
  }

  if (!isExcluded && !String(form.issueStorageLocation || '').trim()) {
    errors.issueStorageLocation = 'Issue storage location is required.';
  }

  const firstErrKey = Object.keys(errors)[0];
  const firstTab = firstErrKey ? FIELD_TAB_MAP[firstErrKey] || 'mrp1' : null;
  return { errors, firstTab };
}

export default function ItemMrpSetupPanel({ canEdit = false, onNotify }) {
  const items = useErpStore((s) => s.items || []);
  const boms = useErpStore((s) => s.boms || []);
  const updateItemMrpParams = useErpStore((s) => s.updateItemMrpParams);

  const bomLinkMap = useMemo(() => {
    const map = {};
    boms.forEach((b) => {
      const pCode = String(b.parentItemCode || b.itemCode || '').toUpperCase();
      if (pCode) {
        if (!map[pCode]) map[pCode] = { parentBoms: [], usedInCount: 0 };
        map[pCode].parentBoms.push(b.bomNumber || b.id);
      }
      (b.components || []).forEach((c) => {
        const cCode = String(c.itemCode || c.code || '').toUpperCase();
        if (cCode) {
          if (!map[cCode]) map[cCode] = { parentBoms: [], usedInCount: 0 };
          map[cCode].usedInCount += 1;
        }
      });
    });
    return map;
  }, [boms]);

  const [search, setSearch] = useState('');
  const [setupFilter, setSetupFilter] = useState('PENDING'); // 'PENDING' | 'CONFIGURED' | 'ALL'
  const [procFilter, setProcFilter] = useState('ALL');
  const [methodFilter, setMethodFilter] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(1);

  const pendingCount = useMemo(() => items.filter((it) => !it.mrpConfigured).length, [items]);
  const configuredCount = useMemo(() => items.filter((it) => Boolean(it.mrpConfigured)).length, [items]);

  const [selectedItem, setSelectedItem] = useState(null);
  const [editorTab, setEditorTab] = useState('mrp1');
  const [form, setForm] = useState(EMPTY_MRP_DEFAULTS);
  const [fieldErrors, setFieldErrors] = useState({});
  const [saveError, setSaveError] = useState('');
  const [savedMsg, setSavedMsg] = useState('');

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((it) => {
      if (setupFilter === 'PENDING' && it.mrpConfigured) return false;
      if (setupFilter === 'CONFIGURED' && !it.mrpConfigured) return false;
      const pType = it.procurementType || 'Buy';
      const pMethod = it.planningMethod || 'MRP';
      if (procFilter !== 'ALL' && pType !== procFilter) return false;
      if (methodFilter !== 'ALL' && pMethod !== methodFilter) return false;
      if (!q) return true;
      return (
        (it.code || '').toLowerCase().includes(q) ||
        (it.name || '').toLowerCase().includes(q) ||
        (it.category || '').toLowerCase().includes(q)
      );
    });
  }, [items, setupFilter, search, procFilter, methodFilter]);

  const paged = paginateList(filteredItems, currentPage, 10);

  const openEditor = (item) => {
    setSelectedItem(item);
    setEditorTab('mrp1');
    setFieldErrors({});
    setSaveError('');
    setSavedMsg('');
    setForm({
      ...EMPTY_MRP_DEFAULTS,
      ...item,
      batchControl: item.batchControl !== undefined ? Boolean(item.batchControl) : true,
      serialControl: Boolean(item.serialControl),
      isPhantomAssembly: Boolean(item.isPhantomAssembly),
      changeReason: '',
    });
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!selectedItem || !canEdit) return;
    setSaveError('');
    const { errors, firstTab } = validateMrpForm(form);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      if (firstTab) setEditorTab(firstTab);
      return;
    }
    try {
      const normalized = { ...form };
      Object.keys(normalized).forEach((k) => {
        if (normalized[k] === '' && k !== 'mrpController' && k !== 'planningCalendar' && k !== 'preferredSubcontractor' && k !== 'issueStorageLocation' && k !== 'changeReason') {
          normalized[k] = 0;
        }
      });
      updateItemMrpParams(selectedItem.code, normalized);
      const msg = `Saved MRP parameters for ${selectedItem.code}`;
      setSavedMsg(msg);
      setFieldErrors({});
      if (onNotify) onNotify(msg);
      setSelectedItem(null);
    } catch (err) {
      setSaveError(err?.message || 'Unable to save MRP parameters.');
    }
  };

  const clearErr = (key) => {
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const setNum = (key, val) => {
    clearErr(key);
    setForm((prev) => ({ ...prev, [key]: val === '' ? '' : Number(val) }));
  };
  const setStr = (key, val) => {
    clearErr(key);
    setForm((prev) => ({ ...prev, [key]: val }));
  };

  const inputCls = (key) =>
    `w-full px-3 py-2 rounded-xl border text-xs focus:outline-none focus:ring-2 ${
      fieldErrors[key]
        ? 'border-rose-400 bg-rose-50/40 focus:ring-rose-200'
        : 'border-gray-300 bg-white focus:ring-indigo-500/25'
    }`;

  const errMsg = (key) =>
    fieldErrors[key] ? (
      <span className="text-[11px] font-semibold text-rose-600 block mt-0.5">{fieldErrors[key]}</span>
    ) : null;

  const tabHasError = (tabId) =>
    Object.keys(fieldErrors).some((k) => FIELD_TAB_MAP[k] === tabId);

  if (!canEdit) {
    return (
      <div className="bg-white rounded-2xl border border-rose-200 p-8 text-center space-y-2">
        <Lock className="w-8 h-8 text-rose-500 mx-auto" />
        <h3 className="text-sm font-bold text-gray-900">Restricted to Production Planner &amp; Production Manager</h3>
        <p className="text-xs text-gray-500 max-w-md mx-auto">
          Production Staff do not have access to view or modify item MRP planning parameters.
        </p>
      </div>
    );
  }

  const totalErrors = Object.keys(fieldErrors).length;

  return (
    <div className="space-y-4">
      {/* Header & Filters */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-5 space-y-4 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-base font-extrabold text-gray-900 flex items-center gap-2">
              <Sliders className="w-4 h-4 text-indigo-600 shrink-0" />
              <span>Item MRP Parameters &amp; Planning Setup</span>
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Select any item to configure MRP planning method, lot sizing, safety stock, lead times &amp; demand strategy.
            </p>
          </div>
          {savedMsg && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>{savedMsg}</span>
            </div>
          )}
        </div>

        {/* Pending vs Configured Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'PENDING', label: `Pending MRP Setup (${pendingCount})` },
            { id: 'CONFIGURED', label: `Configured (${configuredCount})` },
            { id: 'ALL', label: `All Items (${items.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => { setSetupFilter(tab.id); setCurrentPage(1); }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                setupFilter === tab.id
                  ? 'bg-indigo-600 text-white shadow-2xs'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative sm:col-span-2">
            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
              placeholder="Search by item code, name, or category..."
              className="w-full pl-8 pr-3 py-2 rounded-xl border border-gray-300 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            />
          </div>
          <select
            value={procFilter}
            onChange={(e) => { setProcFilter(e.target.value); setCurrentPage(1); }}
            className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs font-semibold bg-white"
          >
            <option value="ALL">All Procurement Types</option>
            <option value="Buy">Buy (Purchase)</option>
            <option value="Make">Make (In-House)</option>
            <option value="Subcontract">Subcontract (Job Work)</option>
            <option value="Both">Both (Make / Buy)</option>
          </select>
          <select
            value={methodFilter}
            onChange={(e) => { setMethodFilter(e.target.value); setCurrentPage(1); }}
            className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs font-semibold bg-white"
          >
            <option value="ALL">All Planning Methods</option>
            <option value="MRP">MRP</option>
            <option value="Reorder">Reorder</option>
            <option value="Manual">Manual</option>
            <option value="Excluded">Excluded</option>
          </select>
        </div>
      </div>

      {/* Item Master MRP Table (10 rows per page) */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-gray-500 uppercase text-[11px]">
                <th className="py-2.5 px-3">Item Code</th>
                <th className="py-2.5 px-3">Item Name</th>
                <th className="py-2.5 px-3 hidden md:table-cell">BOM Link</th>
                <th className="py-2.5 px-3">Method</th>
                <th className="py-2.5 px-3">Route</th>
                <th className="py-2.5 px-3 hidden sm:table-cell">Lot Sizing</th>
                <th className="py-2.5 px-3 text-right hidden sm:table-cell">Safety Stock</th>
                <th className="py-2.5 px-3 text-right hidden lg:table-cell">Lead Time</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {paged.items.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-gray-400">
                    No items match the current search or filter.
                  </td>
                </tr>
              ) : (
                paged.items.map((it) => (
                  <tr
                    key={it.code}
                    onClick={() => openEditor(it)}
                    className="hover:bg-indigo-50/40 cursor-pointer transition-colors"
                  >
                    <td className="py-2.5 px-3 font-mono font-bold text-indigo-800 whitespace-nowrap">{it.code}</td>
                    <td className="py-2.5 px-3 font-medium text-gray-900 max-w-[220px] truncate">{it.name}</td>
                    <td className="py-2.5 px-3 text-gray-600 hidden md:table-cell">
                      {(() => {
                        const info = bomLinkMap[String(it.code || it.item_code || '').toUpperCase()];
                        if (!info) return <span className="text-gray-400">No BOM</span>;
                        return (
                          <div className="flex flex-wrap gap-1">
                            {info.parentBoms.length > 0 && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-800 border border-purple-200">
                                BOM: {info.parentBoms[0]}{info.parentBoms.length > 1 ? ` +${info.parentBoms.length - 1}` : ''}
                              </span>
                            )}
                            {info.usedInCount > 0 && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-800 border border-blue-200">
                                In {info.usedInCount} BOM{info.usedInCount > 1 ? 's' : ''}
                              </span>
                            )}
                          </div>
                        );
                      })()}
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-800 border border-indigo-200">
                        {it.planningMethod || 'MRP'}
                      </span>
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-gray-100 text-gray-800">
                        {it.procurementType || 'Buy'}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-gray-700 hidden sm:table-cell">{it.lotSizingMethod || 'Lot-for-Lot'}</td>
                    <td className="py-2.5 px-3 text-right font-mono hidden sm:table-cell">{it.safetyStock ?? 0}</td>
                    <td className="py-2.5 px-3 text-right font-mono hidden lg:table-cell">
                      {it.manufacturingLeadTimeDays ?? it.leadTimeDays ?? 5}d
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); openEditor(it); }}
                        className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold whitespace-nowrap cursor-pointer"
                      >
                        Configure MRP
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <PaginationBar
          totalItems={filteredItems.length}
          currentPage={paged.currentPage}
          onPageChange={setCurrentPage}
        />
      </div>

      {/* Responsive Modal Editor for Selected Item */}
      {selectedItem && (
        <div className="fixed inset-0 z-[80] bg-black/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
          <form
            onSubmit={handleSave}
            noValidate
            className="bg-white rounded-2xl shadow-2xl border border-gray-200 w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden"
          >
            {/* Modal Header */}
            <div className="px-4 sm:px-6 py-4 border-b border-gray-200 flex items-center justify-between gap-3 bg-gray-50">
              <div className="min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 block">
                  Production MRP Parameter Setup
                </span>
                <h3 className="text-sm sm:text-base font-extrabold text-gray-900 truncate">
                  {selectedItem.code} — {selectedItem.name}
                </h3>
                {(() => {
                  const info = bomLinkMap[String(selectedItem.code || selectedItem.item_code || '').toUpperCase()];
                  if (!info) return null;
                  return (
                    <span className="text-[11px] text-gray-500 block mt-0.5">
                      {info.parentBoms.length > 0 ? `Parent BOM: ${info.parentBoms.join(', ')}` : ''}
                      {info.parentBoms.length > 0 && info.usedInCount > 0 ? ' · ' : ''}
                      {info.usedInCount > 0 ? `Used as component in ${info.usedInCount} BOM(s)` : ''}
                    </span>
                  );
                })()}
              </div>
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-200 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Section Tabs */}
            <div className="px-4 sm:px-6 py-2.5 border-b border-gray-200 flex items-center gap-2 overflow-x-auto bg-white">
              {EDITOR_TABS.map((t) => {
                const Icon = t.icon;
                const hasErr = tabHasError(t.id);
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setEditorTab(t.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                      editorTab === t.id
                        ? 'bg-indigo-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{t.label}</span>
                    {hasErr && <span className="w-2 h-2 rounded-full bg-rose-500" />}
                  </button>
                );
              })}
            </div>

            {/* Form Body */}
            <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-4 text-xs">
              {saveError && (
                <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{saveError}</span>
                </div>
              )}
              {totalErrors > 0 && (
                <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>Please fix {totalErrors} validation {totalErrors === 1 ? 'error' : 'errors'} highlighted below before saving.</span>
                </div>
              )}

              {editorTab === 'mrp1' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  <label className="space-y-1 block">
                    <span className="font-bold text-gray-700">Planning Method</span>
                    <select value={form.planningMethod} onChange={(e) => setStr('planningMethod', e.target.value)} className="w-full px-3 py-2 rounded-xl border border-gray-300 font-semibold">
                      <option value="MRP">MRP</option>
                      <option value="Reorder">Reorder</option>
                      <option value="Manual">Manual</option>
                      <option value="Excluded">Excluded</option>
                    </select>
                  </label>
                  <label className="space-y-1 block">
                    <span className="font-bold text-gray-700">Procurement Type</span>
                    <select value={form.procurementType} onChange={(e) => setStr('procurementType', e.target.value)} className="w-full px-3 py-2 rounded-xl border border-gray-300 font-semibold">
                      <option value="Buy">Buy</option>
                      <option value="Make">Make</option>
                      <option value="Subcontract">Subcontract</option>
                      <option value="Both">Both</option>
                    </select>
                  </label>
                  <label className="space-y-1 block">
                    <span className="font-bold text-gray-700">Special Procurement</span>
                    <select value={form.specialProcurement || ''} onChange={(e) => setStr('specialProcurement', e.target.value)} className="w-full px-3 py-2 rounded-xl border border-gray-300">
                      <option value="">None</option>
                      <option value="Subcontract">Subcontract</option>
                      <option value="Consignment">Consignment</option>
                      <option value="Other">Other</option>
                    </select>
                  </label>
                  <label className="space-y-1 block">
                    <span className="font-bold text-gray-700">MRP Controller *</span>
                    <input type="text" value={form.mrpController || ''} onChange={(e) => setStr('mrpController', e.target.value)} className={inputCls('mrpController')} />
                    {errMsg('mrpController')}
                  </label>
                  <label className="space-y-1 block">
                    <span className="font-bold text-gray-700">Lot Sizing Method</span>
                    <select value={form.lotSizingMethod} onChange={(e) => setStr('lotSizingMethod', e.target.value)} className="w-full px-3 py-2 rounded-xl border border-gray-300 font-semibold">
                      {['Lot-for-Lot', 'MOQ', 'Fixed', 'Multiple', 'Period', 'Monthly', 'Weekly', 'Daily'].map((m) => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                    </select>
                  </label>
                  <label className="space-y-1 block">
                    <span className="font-bold text-gray-700">Fixed Lot Size</span>
                    <input type="number" min="0" value={form.fixedLotSize ?? 0} onChange={(e) => setNum('fixedLotSize', e.target.value)} className={inputCls('fixedLotSize')} />
                    {errMsg('fixedLotSize')}
                  </label>
                  <label className="space-y-1 block">
                    <span className="font-bold text-gray-700">Period Lot (Months)</span>
                    <input type="number" min="1" max="24" value={form.periodMonths ?? 2} onChange={(e) => setNum('periodMonths', e.target.value)} className={inputCls('periodMonths')} />
                    {errMsg('periodMonths')}
                  </label>
                  <label className="space-y-1 block">
                    <span className="font-bold text-gray-700">Safety Stock</span>
                    <input type="number" min="0" value={form.safetyStock ?? 0} onChange={(e) => setNum('safetyStock', e.target.value)} className={inputCls('safetyStock')} />
                    {errMsg('safetyStock')}
                  </label>
                  <label className="space-y-1 block">
                    <span className="font-bold text-gray-700">Safety Time / Coverage (Days)</span>
                    <input type="number" min="0" value={form.safetyTimeDays ?? 0} onChange={(e) => setNum('safetyTimeDays', e.target.value)} className={inputCls('safetyTimeDays')} />
                    {errMsg('safetyTimeDays')}
                  </label>
                  <label className="space-y-1 block">
                    <span className="font-bold text-gray-700">Dampener Quantity</span>
                    <input type="number" min="0" value={form.dampenerQty ?? 0} onChange={(e) => setNum('dampenerQty', e.target.value)} className={inputCls('dampenerQty')} />
                    {errMsg('dampenerQty')}
                  </label>
                  <label className="space-y-1 block">
                    <span className="font-bold text-gray-700">Dampener Days</span>
                    <input type="number" min="0" value={form.dampenerDays ?? 0} onChange={(e) => setNum('dampenerDays', e.target.value)} className={inputCls('dampenerDays')} />
                    {errMsg('dampenerDays')}
                  </label>
                </div>
              )}

              {editorTab === 'mrp2' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  <label className="space-y-1 block">
                    <span className="font-bold text-gray-700">In-House Production Time (Days)</span>
                    <input type="number" min="0" value={form.manufacturingLeadTimeDays ?? 5} onChange={(e) => setNum('manufacturingLeadTimeDays', e.target.value)} className={inputCls('manufacturingLeadTimeDays')} />
                    {errMsg('manufacturingLeadTimeDays')}
                  </label>
                  <label className="space-y-1 block">
                    <span className="font-bold text-gray-700">Job Work Lead Time (Days)</span>
                    <input type="number" min="0" value={form.jobWorkLeadTimeDays ?? 10} onChange={(e) => setNum('jobWorkLeadTimeDays', e.target.value)} className={inputCls('jobWorkLeadTimeDays')} />
                    {errMsg('jobWorkLeadTimeDays')}
                  </label>
                  <label className="space-y-1 block">
                    <span className="font-bold text-gray-700">Scheduling Margin (Days)</span>
                    <input type="number" min="0" value={form.schedulingMarginDays ?? 0} onChange={(e) => setNum('schedulingMarginDays', e.target.value)} className={inputCls('schedulingMarginDays')} />
                    {errMsg('schedulingMarginDays')}
                  </label>
                  <label className="space-y-1 block">
                    <span className="font-bold text-gray-700">Opening Period (Days)</span>
                    <input type="number" min="0" value={form.openingPeriodDays ?? 2} onChange={(e) => setNum('openingPeriodDays', e.target.value)} className={inputCls('openingPeriodDays')} />
                    {errMsg('openingPeriodDays')}
                  </label>
                  <label className="space-y-1 block">
                    <span className="font-bold text-gray-700">Float Before Production (Days)</span>
                    <input type="number" min="0" value={form.floatBeforeProdDays ?? 1} onChange={(e) => setNum('floatBeforeProdDays', e.target.value)} className={inputCls('floatBeforeProdDays')} />
                    {errMsg('floatBeforeProdDays')}
                  </label>
                  <label className="space-y-1 block">
                    <span className="font-bold text-gray-700">Float After Production (Days)</span>
                    <input type="number" min="0" value={form.floatAfterProdDays ?? 1} onChange={(e) => setNum('floatAfterProdDays', e.target.value)} className={inputCls('floatAfterProdDays')} />
                    {errMsg('floatAfterProdDays')}
                  </label>
                  <label className="space-y-1 block">
                    <span className="font-bold text-gray-700">Internal Handling (Days)</span>
                    <input type="number" min="0" value={form.internalHandlingDays ?? 1} onChange={(e) => setNum('internalHandlingDays', e.target.value)} className={inputCls('internalHandlingDays')} />
                    {errMsg('internalHandlingDays')}
                  </label>
                  <label className="space-y-1 block">
                    <span className="font-bold text-gray-700">Planning Freeze Fence (Days)</span>
                    <input type="number" min="0" value={form.planningTimeFenceDays ?? 10} onChange={(e) => setNum('planningTimeFenceDays', e.target.value)} className={inputCls('planningTimeFenceDays')} />
                    {errMsg('planningTimeFenceDays')}
                  </label>
                  <label className="space-y-1 block">
                    <span className="font-bold text-gray-700">Rescheduling Horizon (Days)</span>
                    <input type="number" min="0" value={form.reschedulingHorizonDays ?? 5} onChange={(e) => setNum('reschedulingHorizonDays', e.target.value)} className={inputCls('reschedulingHorizonDays')} />
                    {errMsg('reschedulingHorizonDays')}
                  </label>
                  <label className="space-y-1 block sm:col-span-2 lg:col-span-3">
                    <span className="font-bold text-gray-700">Planning Calendar ID *</span>
                    <input type="text" value={form.planningCalendar || ''} onChange={(e) => setStr('planningCalendar', e.target.value)} className={inputCls('planningCalendar')} />
                    {errMsg('planningCalendar')}
                  </label>
                </div>
              )}

              {editorTab === 'mrp3' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  <label className="space-y-1 block">
                    <span className="font-bold text-gray-700">Demand Strategy</span>
                    <select value={form.strategyGroup || 'MTS_CONSUMPTION'} onChange={(e) => setStr('strategyGroup', e.target.value)} className="w-full px-3 py-2 rounded-xl border border-gray-300 font-semibold">
                      <option value="MTS_CONSUMPTION">MTS_CONSUMPTION</option>
                      <option value="GROSS_FORECAST">GROSS_FORECAST</option>
                      <option value="MTO">MTO</option>
                    </select>
                  </label>
                  <label className="space-y-1 block">
                    <span className="font-bold text-gray-700">Forecast Consumption Mode</span>
                    <select value={form.consumptionMode || 'BACKWARD_FORWARD'} onChange={(e) => setStr('consumptionMode', e.target.value)} className="w-full px-3 py-2 rounded-xl border border-gray-300 font-semibold">
                      <option value="BACKWARD_FORWARD">BACKWARD_FORWARD</option>
                      <option value="BACKWARD">BACKWARD</option>
                      <option value="FORWARD">FORWARD</option>
                      <option value="PERIOD">PERIOD</option>
                    </select>
                  </label>
                  <label className="space-y-1 block">
                    <span className="font-bold text-gray-700">Forecast Model</span>
                    <select value={form.forecastModel || 'ENTERED_FORECAST'} onChange={(e) => setStr('forecastModel', e.target.value)} className="w-full px-3 py-2 rounded-xl border border-gray-300 font-semibold">
                      <option value="ENTERED_FORECAST">ENTERED_FORECAST</option>
                      <option value="AVG_LAST_N_MONTHS">AVG_LAST_N_MONTHS</option>
                    </select>
                  </label>
                  <label className="space-y-1 block">
                    <span className="font-bold text-gray-700">Forecast Avg (Last N Months)</span>
                    <input type="number" min="1" max="24" value={form.forecastAvgMonths ?? 3} onChange={(e) => setNum('forecastAvgMonths', e.target.value)} className={inputCls('forecastAvgMonths')} />
                    {errMsg('forecastAvgMonths')}
                  </label>
                  <label className="space-y-1 block">
                    <span className="font-bold text-gray-700">Production Stage (0-8)</span>
                    <select value={String(form.productionStage ?? '0')} onChange={(e) => setStr('productionStage', e.target.value)} className="w-full px-3 py-2 rounded-xl border border-gray-300 font-semibold">
                      {['0', '1', '2', '3', '4', '5', '6', '7', '8'].map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </label>
                  <label className="space-y-1 block">
                    <span className="font-bold text-gray-700">Production Unit</span>
                    <input type="text" value={form.productionUnit || 'NOS'} onChange={(e) => setStr('productionUnit', e.target.value)} className="w-full px-3 py-2 rounded-xl border border-gray-300" />
                  </label>
                  <label className="space-y-1 block">
                    <span className="font-bold text-gray-700">Production Batch Size *</span>
                    <input type="number" min="1" value={form.productionBatchSize ?? 10} onChange={(e) => setNum('productionBatchSize', e.target.value)} className={inputCls('productionBatchSize')} />
                    {errMsg('productionBatchSize')}
                  </label>
                  <label className="space-y-1 block">
                    <span className="font-bold text-gray-700">Routing Reference</span>
                    <input type="text" value={form.routingRef || ''} onChange={(e) => setStr('routingRef', e.target.value)} className="w-full px-3 py-2 rounded-xl border border-gray-300" />
                  </label>
                  <label className="space-y-1 block">
                    <span className="font-bold text-gray-700">Yield (%) *</span>
                    <input type="number" min="1" max="100" value={form.yieldPct ?? 100} onChange={(e) => setNum('yieldPct', e.target.value)} className={inputCls('yieldPct')} />
                    {errMsg('yieldPct')}
                  </label>
                  <label className="space-y-1 block">
                    <span className="font-bold text-gray-700">Scrap (%)</span>
                    <input type="number" min="0" max="99" value={form.scrapPct ?? 0} onChange={(e) => setNum('scrapPct', e.target.value)} className={inputCls('scrapPct')} />
                    {errMsg('scrapPct')}
                  </label>
                  <label className="space-y-1 block">
                    <span className="font-bold text-gray-700">Subcontract Process</span>
                    <input type="text" value={form.subcontractProcess || ''} onChange={(e) => setStr('subcontractProcess', e.target.value)} className="w-full px-3 py-2 rounded-xl border border-gray-300" />
                  </label>
                  <label className="space-y-1 block">
                    <span className="font-bold text-gray-700">Preferred Subcontractor</span>
                    <input type="text" value={form.preferredSubcontractor || ''} onChange={(e) => setStr('preferredSubcontractor', e.target.value)} className={inputCls('preferredSubcontractor')} />
                    {errMsg('preferredSubcontractor')}
                  </label>
                </div>
              )}

              {editorTab === 'mrp4' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  <label className="space-y-1 block">
                    <span className="font-bold text-gray-700">Issue Storage Location / Bin *</span>
                    <input type="text" value={form.issueStorageLocation || ''} onChange={(e) => setStr('issueStorageLocation', e.target.value)} className={inputCls('issueStorageLocation')} />
                    {errMsg('issueStorageLocation')}
                  </label>
                  <label className="space-y-1 block">
                    <span className="font-bold text-gray-700">Allocation Mode</span>
                    <select value={form.allocationMode || 'FREE_STOCK'} onChange={(e) => setStr('allocationMode', e.target.value)} className="w-full px-3 py-2 rounded-xl border border-gray-300 font-semibold">
                      <option value="FREE_STOCK">FREE_STOCK</option>
                      <option value="DEMAND_SPECIFIC">DEMAND_SPECIFIC</option>
                    </select>
                  </label>
                  <label className="space-y-1 block">
                    <span className="font-bold text-gray-700">Batch Control</span>
                    <select value={form.batchControl ? 'true' : 'false'} onChange={(e) => setForm((p) => ({ ...p, batchControl: e.target.value === 'true' }))} className="w-full px-3 py-2 rounded-xl border border-gray-300 font-semibold">
                      <option value="true">Yes</option>
                      <option value="false">No</option>
                    </select>
                  </label>
                  <label className="space-y-1 block">
                    <span className="font-bold text-gray-700">Serial Control</span>
                    <select value={form.serialControl ? 'true' : 'false'} onChange={(e) => setForm((p) => ({ ...p, serialControl: e.target.value === 'true' }))} className="w-full px-3 py-2 rounded-xl border border-gray-300 font-semibold">
                      <option value="false">No</option>
                      <option value="true">Yes</option>
                    </select>
                  </label>
                  <label className="space-y-1 block">
                    <span className="font-bold text-gray-700">Phantom Assembly</span>
                    <select value={form.isPhantomAssembly ? 'true' : 'false'} onChange={(e) => setForm((p) => ({ ...p, isPhantomAssembly: e.target.value === 'true' }))} className="w-full px-3 py-2 rounded-xl border border-gray-300 font-semibold">
                      <option value="false">No</option>
                      <option value="true">Yes</option>
                    </select>
                  </label>
                </div>
              )}

              {editorTab === 'mrp4' && (
                <label className="space-y-1 block pt-3 border-t border-gray-200">
                  <span className="font-bold text-gray-700">Change Reason (Audit Log)</span>
                  <input
                    type="text"
                    value={form.changeReason || ''}
                    onChange={(e) => setStr('changeReason', e.target.value)}
                    placeholder="e.g. Updated safety stock and lead time per production schedule"
                    className="w-full px-3 py-2 rounded-xl border border-gray-300"
                  />
                </label>
              )}
            </div>

            {/* Modal Footer: Next/Back across 4 sections, Save only on final section (mrp4) */}
            {(() => {
              const tabOrder = ['mrp1', 'mrp2', 'mrp3', 'mrp4'];
              const idx = tabOrder.indexOf(editorTab);
              const isFirst = idx <= 0;
              const isLast = idx >= tabOrder.length - 1;
              return (
                <div className="px-4 sm:px-6 py-3.5 border-t border-gray-200 bg-gray-50 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedItem(null)}
                    className="w-full sm:w-auto px-4 py-2 rounded-xl bg-white border border-gray-300 text-gray-700 text-xs font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-2">
                    {!isFirst && (
                      <button
                        type="button"
                        onClick={() => setEditorTab(tabOrder[idx - 1])}
                        className="w-full sm:w-auto px-4 py-2 rounded-xl bg-white border border-gray-300 text-gray-700 text-xs font-bold cursor-pointer hover:bg-gray-100"
                      >
                        ← Previous
                      </button>
                    )}
                    {!isLast ? (
                      <button
                        key="btn-next-section"
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setEditorTab(tabOrder[idx + 1]);
                        }}
                        className="w-full sm:w-auto px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
                      >
                        Next Section →
                      </button>
                    ) : (
                      <button
                        key="btn-save-mrp"
                        type="button"
                        onClick={handleSave}
                        className="w-full sm:w-auto px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                      >
                        Save MRP Parameters
                      </button>
                    )}
                  </div>
                </div>
              );
            })()}
          </form>
        </div>
      )}
    </div>
  );
}
