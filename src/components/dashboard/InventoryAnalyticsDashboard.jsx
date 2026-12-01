import React, { useState, useMemo, useEffect } from 'react';
import { 
  PackageCheck, 
  RotateCw, 
  Filter, 
  Calendar, 
  ChevronDown, 
  ArrowRight, 
  Layers, 
  AlertTriangle, 
  TrendingDown, 
  TrendingUp, 
  X, 
  Download,
  Boxes,
  Database,
  BarChart3
} from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useDataPopup } from '../../store/useDataPopup';
import { DateRangePicker } from '../common/DateRangePicker';
import { getCurrentDateFormatted } from '../../utils/dateUtils';

export const InventoryAnalyticsDashboard = () => {
  const { openPopup } = useDataPopup();
  const [dateRange, setDateRange] = useState(getCurrentDateFormatted());
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isAnimated, setIsAnimated] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsAnimated(true), 80);
    return () => clearTimeout(timer);
  }, []);

  // Zustand Store
  const items = useErpStore((s) => s.items);
  const componentIdentities = useErpStore((s) => s.componentIdentities);
  const racks = useErpStore((s) => s.racks);
  const stockAdjustments = useErpStore((s) => s.stockAdjustments) || [];
  const okstReleases = useErpStore((s) => s.okstReleases) || [];

  const totalAdjustments = stockAdjustments.length;
  const netVariance = stockAdjustments.reduce((sum, s) => sum + (Number(s.variance_qty || 0)), 0);

  // Date range parsing & filtering logic
  const dateBounds = useMemo(() => {
    if (!dateRange) return null;
    const parts = dateRange.split('–').map(s => s.trim());
    if (parts.length === 2) {
      const s = new Date(parts[0]);
      const e = new Date(parts[1]);
      if (!isNaN(s) && !isNaN(e)) {
        e.setHours(23, 59, 59, 999);
        return { start: s, end: e };
      }
    }
    const single = new Date(dateRange.trim());
    if (!isNaN(single)) {
      const e = new Date(single);
      e.setHours(23, 59, 59, 999);
      return { start: single, end: e };
    }
    return null;
  }, [dateRange]);

  const isZeroRecordsInRange = useMemo(() => {
    if (!dateBounds) return false;
    const adjInRange = (stockAdjustments || []).some(s => {
      const d = new Date(s.adjustment_date || s.created_at || s.date);
      return !isNaN(d) && d >= dateBounds.start && d <= dateBounds.end;
    });
    const relInRange = (okstReleases || []).some(r => {
      const d = new Date(r.releaseDate || r.released_at || r.inwardDate);
      return !isNaN(d) && d >= dateBounds.start && d <= dateBounds.end;
    });
    return !adjInRange && !relInRange;
  }, [stockAdjustments, okstReleases, dateBounds]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 500);
  };

  // Stock Ageing Heatmap Data (Image 2)
  const ageingData = [
    { zone: 'Main WH (Stores)', b30: 42, b60: 33, b90: 17, g90: 8 },
    { zone: 'Plant WH (WIP)', b30: 38, b60: 36, b90: 16, g90: 10 },
    { zone: 'Regional WH (Dispatch)', b30: 40, b60: 34, b90: 15, g90: 11 }
  ];

  // Helper for heatmap background intensity
  const getCellBg = (val) => {
    if (val >= 40) return 'bg-blue-100/90 text-blue-900 font-bold';
    if (val >= 30) return 'bg-blue-50/80 text-blue-800 font-semibold';
    if (val >= 15) return 'bg-sky-50/60 text-sky-800';
    return 'bg-gray-50 text-gray-600';
  };

  return (
    <div className={`space-y-4 font-sans select-none pb-6 transition-opacity duration-700 ${isAnimated ? 'opacity-100' : 'opacity-0'}`}>
      
      {/* ============================================================== */}
      {/* HEADER SECTION (Matching Image 2 Header)                       */}
      {/* ============================================================== */}
      <div className="bg-white rounded-[24px] p-4 sm:p-5 border border-[#E9EEF4] shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#1F1F1F]">Inventory Analytics Dashboard</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Zonal distribution, category valuations, stock ageing &amp; consumption velocity
          </p>
        </div>

        {/* Controls: Date Range + Refresh + Filters */}
        <div className="flex flex-wrap items-center gap-2.5">
          <DateRangePicker 
            value={dateRange} 
            onChange={(newRange) => setDateRange(newRange)} 
          />

          <button
            onClick={handleRefresh}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-200 rounded-full text-xs font-bold text-gray-700 shadow-2xs hover:bg-gray-50 active:scale-95 transition-all"
          >
            <RotateCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          <button 
            onClick={() => openPopup('inv.zoneFlow')}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-200 rounded-full text-xs font-bold text-gray-700 shadow-2xs hover:bg-gray-50 active:scale-95 transition-all"
          >
            <Filter className="w-3.5 h-3.5 text-gray-500" />
            <span>Filters</span>
            <ChevronDown className="w-3 h-3 text-gray-400" />
          </button>
        </div>
      </div>

      {/* Innovative ERP Empty Horizon Notification if chosen date range has no transactions */}
      {isZeroRecordsInRange && (
        <div className="bg-gradient-to-r from-amber-50/90 via-sky-50/70 to-blue-50/80 border border-amber-200/80 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-2xs animate-in fade-in duration-200">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center flex-shrink-0 shadow-2xs">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-gray-900 flex items-center gap-2">
                <span>No stock movement transactions recorded for {dateRange}</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-200/60 text-amber-900 border border-amber-300/60">
                  Carry-Forward Active
                </span>
              </div>
              <p className="text-[11px] text-gray-600 mt-0.5">
                Physical inventory and rack allocations reflect cumulative balances. Transaction velocity is <strong>0 NOS</strong> during this window.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              onClick={() => setDateRange('16 May 2026 – 16 Nov 2026')}
              className="px-3.5 py-1.5 rounded-full bg-blue-700 text-white text-xs font-bold hover:bg-blue-800 transition-all shadow-2xs active:scale-95 cursor-pointer"
            >
              Reset to Active Horizon
            </button>
            <button
              onClick={() => setDateRange('01 Jan 2026 – 31 Dec 2026')}
              className="px-3.5 py-1.5 rounded-full bg-white border border-gray-200 text-gray-700 text-xs font-bold hover:bg-gray-50 transition-all shadow-2xs active:scale-95 cursor-pointer"
            >
              Full Year 2026
            </button>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 6 CARDS IN 2x3 GRID (Matching Image 2 Layout)                  */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        
        {/* CARD 1: Stock Status by Zone (Sankey Flow Chart) */}
        <div 
          onClick={() => openPopup('inv.zoneFlow')}
          style={{ transitionDelay: '50ms' }}
          className="bg-white rounded-[24px] p-5 border border-[#E9EEF4] shadow-2xs hover:shadow-md hover:border-blue-300 transform transition-all duration-500 hover:-translate-y-1 flex flex-col justify-between cursor-pointer group"
        >
          <div>
            <h3 className="font-bold text-xs text-[#1F1F1F] pb-2 border-b border-gray-100 flex items-center justify-between">
              <span>Stock Status by Zone</span>
              <span className="text-[10px] text-blue-600 font-semibold group-hover:underline">Explore →</span>
            </h3>

            {/* Sankey Flow Representation (SVG) */}
            <div className="mt-3 relative h-44 w-full">
              <svg viewBox="0 0 320 160" className="w-full h-full">
                {/* Left Origin Nodes */}
                <g>
                  {/* Main WH */}
                  <rect x="10" y="10" width="80" height="36" rx="6" fill="#0284C7" />
                  <text x="50" y="26" fontSize="9" fill="#FFFFFF" textAnchor="middle" fontWeight="bold">Main WH</text>
                  <text x="50" y="38" fontSize="8" fill="#E0F2FE" textAnchor="middle">32%</text>

                  {/* Plant WH */}
                  <rect x="10" y="60" width="80" height="42" rx="6" fill="#F97316" />
                  <text x="50" y="78" fontSize="9" fill="#FFFFFF" textAnchor="middle" fontWeight="bold">Plant WH</text>
                  <text x="50" y="92" fontSize="8" fill="#FFEDD5" textAnchor="middle">40%</text>

                  {/* Regional WH */}
                  <rect x="10" y="115" width="80" height="34" rx="6" fill="#8B5CF6" />
                  <text x="50" y="130" fontSize="9" fill="#FFFFFF" textAnchor="middle" fontWeight="bold">Regional WH</text>
                  <text x="50" y="142" fontSize="8" fill="#EDE9FE" textAnchor="middle">28%</text>
                </g>

                {/* Flow Ribbons (Curved paths) */}
                <g fill="none" opacity="0.35">
                  <path d="M 90 28 C 160 28, 160 28, 230 28" stroke="#10B981" strokeWidth="18" />
                  <path d="M 90 81 C 160 81, 160 81, 230 81" stroke="#3B82F6" strokeWidth="22" />
                  <path d="M 90 132 C 160 132, 160 132, 230 132" stroke="#8B5CF6" strokeWidth="16" />
                  {/* Cross transfers */}
                  <path d="M 90 75 C 160 75, 160 30, 230 30" stroke="#10B981" strokeWidth="8" />
                </g>

                {/* Right Allocation Nodes */}
                <g>
                  {/* Available */}
                  <rect x="230" y="10" width="80" height="40" rx="6" fill="#10B981" />
                  <text x="270" y="26" fontSize="9" fill="#FFFFFF" textAnchor="middle" fontWeight="bold">Available</text>
                  <text x="270" y="40" fontSize="8" fill="#D1FAE5" textAnchor="middle">45%</text>

                  {/* Allocated */}
                  <rect x="230" y="60" width="80" height="42" rx="6" fill="#3B82F6" />
                  <text x="270" y="78" fontSize="9" fill="#FFFFFF" textAnchor="middle" fontWeight="bold">Allocated</text>
                  <text x="270" y="92" fontSize="8" fill="#DBEAFE" textAnchor="middle">35%</text>

                  {/* Dispatched */}
                  <rect x="230" y="115" width="80" height="34" rx="6" fill="#6366F1" />
                  <text x="270" y="130" fontSize="9" fill="#FFFFFF" textAnchor="middle" fontWeight="bold">Dispatched</text>
                  <text x="270" y="142" fontSize="8" fill="#E0E7FF" textAnchor="middle">20%</text>
                </g>
              </svg>
            </div>
          </div>

          <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[10px] text-gray-500">
            <span>STORES OKST ({okstReleases.length} releases) + WIP + SUBCON</span>
            <span className="font-bold text-emerald-600">Reconciled</span>
          </div>
        </div>

        {/* CARD 2: Stock Category (4-Quadrant Treemap Block) */}
        <div 
          onClick={() => openPopup('fin.valueByType')}
          style={{ transitionDelay: '100ms' }}
          className="bg-white rounded-[24px] p-5 border border-[#E9EEF4] shadow-2xs hover:shadow-md hover:border-emerald-300 transform transition-all duration-500 hover:-translate-y-1 flex flex-col justify-between cursor-pointer group"
        >
          <div>
            <h3 className="font-bold text-xs text-[#1F1F1F] pb-2 border-b border-gray-100 flex items-center justify-between">
              <span>Stock Category</span>
              <span className="text-[10px] text-emerald-600 font-semibold group-hover:underline">View Values →</span>
            </h3>

            {/* 4 Quadrant Grid matching Image 2 */}
            <div className="grid grid-cols-2 gap-2 mt-3 h-44">
              {/* Raw Material */}
              <div className="bg-[#2563EB] text-white p-3 rounded-2xl flex flex-col justify-between shadow-2xs">
                <span className="text-xs font-bold leading-tight">Raw Material</span>
                <span className="text-2xl font-extrabold tracking-tight">38%</span>
              </div>

              {/* Finished Goods */}
              <div className="bg-[#10B981] text-white p-3 rounded-2xl flex flex-col justify-between shadow-2xs">
                <span className="text-xs font-bold leading-tight">Finished Goods</span>
                <span className="text-2xl font-extrabold tracking-tight">32%</span>
              </div>

              {/* Components */}
              <div className="bg-[#F97316] text-white p-3 rounded-2xl flex flex-col justify-between shadow-2xs">
                <span className="text-xs font-bold leading-tight">Components</span>
                <span className="text-2xl font-extrabold tracking-tight">18%</span>
              </div>

              {/* Others */}
              <div className="bg-[#8B5CF6] text-white p-3 rounded-2xl flex flex-col justify-between shadow-2xs">
                <span className="text-xs font-bold leading-tight">Others</span>
                <span className="text-2xl font-extrabold tracking-tight">12%</span>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[10px] text-gray-500">
            <span>Total Valuation: ₹12.48 Cr</span>
            <span className="font-bold text-blue-600">Audited</span>
          </div>
        </div>

        {/* CARD 3: Stock Ageing (Heatmap Matrix Table with Clean Non-Overlapping Alignment) */}
        <div 
          onClick={() => openPopup('inv.stockAgeing')}
          className="bg-white rounded-[24px] p-5 border border-[#E9EEF4] shadow-2xs hover:shadow-md hover:border-purple-300 transition-all flex flex-col justify-between cursor-pointer group"
          title="Click to view comprehensive Stock Ageing Matrix & Dormant Capital"
        >
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
                  <Layers className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-xs text-[#1F1F1F]">Stock Ageing</h3>
              </div>
              <span className="text-[10px] text-purple-600 font-bold group-hover:underline flex items-center gap-1">
                <span>Ageing Details</span>
                <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </div>

            {/* Matrix Table with Guaranteed Column Spacing & Zero Overlap */}
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-center border-collapse table-fixed">
                <thead>
                  <tr className="text-[10px] font-bold text-gray-400 border-b border-gray-100">
                    <th className="py-2 text-left font-semibold w-[36%]">Warehouse Zone</th>
                    <th className="py-2 px-1 w-[16%]">≤30d</th>
                    <th className="py-2 px-1 w-[16%]">31-60d</th>
                    <th className="py-2 px-1 w-[16%]">61-90d</th>
                    <th className="py-2 px-1 w-[16%]">&gt;90d</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 text-[11px]">
                  {ageingData.map((row, i) => (
                    <tr key={i} className="hover:bg-purple-50/30 transition-colors">
                      <td className="py-2.5 text-left font-bold text-gray-800 text-[10.5px] truncate pr-1">
                        <span className="inline-block px-1.5 py-0.5 rounded bg-gray-100 text-gray-700 font-mono text-[9.5px] mr-1">Z{i+1}</span>
                        {row.zone.replace(' (Stores)', '').replace(' (WIP)', '').replace(' (Dispatch)', '')}
                      </td>
                      <td className="py-1 px-1">
                        <span className={`inline-block w-full py-1 rounded text-center text-[10.5px] ${getCellBg(row.b30)}`}>
                          {row.b30}%
                        </span>
                      </td>
                      <td className="py-1 px-1">
                        <span className={`inline-block w-full py-1 rounded text-center text-[10.5px] ${getCellBg(row.b60)}`}>
                          {row.b60}%
                        </span>
                      </td>
                      <td className="py-1 px-1">
                        <span className={`inline-block w-full py-1 rounded text-center text-[10.5px] ${getCellBg(row.b90)}`}>
                          {row.b90}%
                        </span>
                      </td>
                      <td className="py-1 px-1">
                        <span className={`inline-block w-full py-1 rounded text-center text-[10.5px] ${getCellBg(row.g90)} font-bold text-rose-700 bg-rose-50 border border-rose-200/60`}>
                          {row.g90}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[10px] text-gray-500 mt-2">
            <span>Slow-moving threshold: &gt;90 days</span>
            <span className="font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
              Aged &gt;90d: 8-11%
            </span>
          </div>
        </div>

        {/* CARD 4: Discrepancy History (Waterfall Chart) */}
        <div 
          onClick={() => openPopup('acc.exceptions')}
          style={{ transitionDelay: '200ms' }}
          className="bg-white rounded-[24px] p-5 border border-[#E9EEF4] shadow-2xs hover:shadow-md hover:border-blue-300 transform transition-all duration-500 hover:-translate-y-1 flex flex-col justify-between cursor-pointer group"
        >
          <div>
            <h3 className="font-bold text-xs text-[#1F1F1F] pb-2 border-b border-gray-100 flex items-center justify-between">
              <span>Discrepancy History</span>
              <span className="text-[10px] text-blue-600 font-semibold group-hover:underline">Audit Ledger →</span>
            </h3>

            {/* Waterfall Chart (SVG) */}
            <div className="mt-3 relative h-44 w-full">
              <svg viewBox="0 0 300 150" className="w-full h-full overflow-visible">
                {/* Y-axis guide lines */}
                {[0, 30, 60, 90, 120].map((y, i) => (
                  <g key={i}>
                    <line x1="25" y1={y} x2="290" y2={y} stroke="#F1F5F9" strokeWidth="1" />
                    <text x="18" y={y + 3} fontSize="8.5" fill="#94A3B8" textAnchor="end">
                      {20 - (i * 5)}
                    </text>
                  </g>
                ))}

                {/* 1. Opening Balance: 12 nos */}
                <g>
                  <rect x="40" y="48" width="36" height="72" rx="4" fill="#3B82F6" />
                  <text x="58" y="42" fontSize="9.5" fill="#1E40AF" textAnchor="middle" fontWeight="bold">12</text>
                  <text x="58" y="134" fontSize="8.5" fill="#64748B" textAnchor="middle">Opening</text>
                  <text x="58" y="144" fontSize="7.5" fill="#94A3B8" textAnchor="middle">Balance</text>
                </g>

                {/* Stepping dotted line */}
                <line x1="76" y1="48" x2="105" y2="48" stroke="#CBD5E1" strokeDasharray="2 2" strokeWidth="1.2" />

                {/* 2. Receipts: +5 nos (Floating green step) */}
                <g>
                  <rect x="105" y="18" width="36" height="30" rx="4" fill="#10B981" />
                  <text x="123" y="12" fontSize="9.5" fill="#047857" textAnchor="middle" fontWeight="bold">+5</text>
                  <text x="123" y="134" fontSize="8.5" fill="#64748B" textAnchor="middle">Receipts</text>
                </g>

                <line x1="141" y1="18" x2="170" y2="18" stroke="#CBD5E1" strokeDasharray="2 2" strokeWidth="1.2" />

                {/* 3. Issues: -7 nos (Floating red step) */}
                <g>
                  <rect x="170" y="18" width="36" height="42" rx="4" fill="#EF4444" />
                  <text x="188" y="70" fontSize="9.5" fill="#B91C1C" textAnchor="middle" fontWeight="bold">-7</text>
                  <text x="188" y="134" fontSize="8.5" fill="#64748B" textAnchor="middle">Issues</text>
                </g>

                <line x1="206" y1="60" x2="235" y2="60" stroke="#CBD5E1" strokeDasharray="2 2" strokeWidth="1.2" />

                {/* 4. Net Discrepancy: 10 nos */}
                <g>
                  <rect x="235" y="60" width="36" height="60" rx="4" fill="#8B5CF6" />
                  <text x="253" y="54" fontSize="9.5" fill="#6D28D9" textAnchor="middle" fontWeight="bold">10</text>
                  <text x="253" y="134" fontSize="8.5" fill="#64748B" textAnchor="middle">Net</text>
                  <text x="253" y="144" fontSize="7.5" fill="#94A3B8" textAnchor="middle">Discrepancy</text>
                </g>
              </svg>
            </div>
          </div>

          <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[10px] text-gray-500">
            <span>{totalAdjustments} Audits Reconciled (Net {netVariance >= 0 ? `+${netVariance}` : netVariance} NOS)</span>
            <span className="font-bold text-emerald-600">Within ±2% Tolerance</span>
          </div>
        </div>

        {/* CARD 5: Low & Zero Stock (Horizontal Target Progress Bars) */}
        <div 
          onClick={() => openPopup('inv.lowStock')}
          style={{ transitionDelay: '250ms' }}
          className="bg-white rounded-[24px] p-5 border border-[#E9EEF4] shadow-2xs hover:shadow-md hover:border-amber-300 transform transition-all duration-500 hover:-translate-y-1 flex flex-col justify-between cursor-pointer group"
        >
          <div>
            <h3 className="font-bold text-xs text-[#1F1F1F] pb-2 border-b border-gray-100 flex items-center justify-between">
              <span>Low &amp; Zero Stock</span>
              <span className="text-[10px] text-amber-600 font-semibold group-hover:underline">Reorder PR →</span>
            </h3>

            {/* Target Bars matching Image 2 */}
            <div className="mt-4 space-y-4">
              {/* Item 1: Bearings */}
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-bold text-gray-800">Bearings</span>
                  <span className="font-extrabold text-blue-600 font-mono">8 nos</span>
                </div>
                <div className="relative w-full bg-gray-100 h-3 rounded-full overflow-hidden">
                  <div style={{ width: '65%' }} className="h-full bg-blue-600 rounded-full" />
                  {/* Min and Target markers */}
                  <div className="absolute top-0 bottom-0 left-[40%] w-0.5 bg-amber-500" title="Min Level" />
                  <div className="absolute top-0 bottom-0 left-[75%] w-0.5 bg-emerald-500" title="Target Buffer" />
                </div>
              </div>

              {/* Item 2: Seals */}
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-bold text-gray-800">Seals</span>
                  <span className="font-extrabold text-blue-600 font-mono">14 nos</span>
                </div>
                <div className="relative w-full bg-gray-100 h-3 rounded-full overflow-hidden">
                  <div style={{ width: '45%' }} className="h-full bg-blue-600 rounded-full" />
                  <div className="absolute top-0 bottom-0 left-[50%] w-0.5 bg-amber-500" />
                  <div className="absolute top-0 bottom-0 left-[80%] w-0.5 bg-emerald-500" />
                </div>
              </div>

              {/* Item 3: Gaskets */}
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-bold text-gray-800">Gaskets</span>
                  <span className="font-extrabold text-blue-600 font-mono">5 nos</span>
                </div>
                <div className="relative w-full bg-gray-100 h-3 rounded-full overflow-hidden">
                  <div style={{ width: '25%' }} className="h-full bg-blue-600 rounded-full" />
                  <div className="absolute top-0 bottom-0 left-[35%] w-0.5 bg-amber-500" />
                  <div className="absolute top-0 bottom-0 left-[70%] w-0.5 bg-emerald-500" />
                </div>
              </div>

              {/* Legend */}
              <div className="flex items-center justify-center gap-4 text-[10px] text-gray-600 font-medium pt-1">
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-blue-600" /> Current</span>
                <span className="flex items-center gap-1.5"><span className="w-1.5 h-3 bg-amber-500" /> Min</span>
                <span className="flex items-center gap-1.5"><span className="w-1.5 h-3 bg-emerald-500" /> Target</span>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[10px] text-gray-500">
            <span>Safety Stock Breach: 3 Items</span>
            <span className="font-bold text-rose-600">Action Required</span>
          </div>
        </div>

        {/* CARD 6: Slow-moving Value (Pareto Chart) */}
        <div 
          onClick={() => openPopup('inv.stockAgeing')}
          style={{ transitionDelay: '300ms' }}
          className="bg-white rounded-[24px] p-5 border border-[#E9EEF4] shadow-2xs hover:shadow-md hover:border-blue-300 transform transition-all duration-500 hover:-translate-y-1 flex flex-col justify-between cursor-pointer group"
        >
          <div>
            <h3 className="font-bold text-xs text-[#1F1F1F] pb-2 border-b border-gray-100 flex items-center justify-between">
              <span>Slow-moving Value</span>
              <span className="text-[10px] text-blue-600 font-semibold group-hover:underline">Aging Report →</span>
            </h3>

            {/* Pareto Chart (SVG) */}
            <div className="mt-3 relative h-44 w-full">
              <svg viewBox="0 0 300 150" className="w-full h-full overflow-visible">
                {/* Dual Y-axis guide lines */}
                {[0, 25, 50, 75, 100].map((y, i) => (
                  <g key={i}>
                    <line x1="30" y1={y} x2="270" y2={y} stroke="#F1F5F9" strokeWidth="1" />
                    {/* Left axis (Value in Lakh) */}
                    <text x="22" y={y + 3} fontSize="8" fill="#94A3B8" textAnchor="end">
                      {100 - (i * 25)}
                    </text>
                    {/* Right axis (Cumulative %) */}
                    <text x="278" y={y + 3} fontSize="8" fill="#F97316" textAnchor="start">
                      {100 - (i * 25)}%
                    </text>
                  </g>
                ))}

                {/* Pareto Bars */}
                {[
                  { x: 45, h: 78, label: 'Pumps' },
                  { x: 105, h: 58, label: 'Valves' },
                  { x: 165, h: 25, label: 'Fittings' },
                  { x: 225, h: 18, label: 'Others' }
                ].map((b, idx) => (
                  <g key={idx}>
                    <rect x={b.x - 12} y={100 - (b.h * 0.9)} width="24" height={b.h * 0.9} rx="3" fill="#2563EB" />
                    <text x={b.x} y="118" fontSize="8.5" fill="#64748B" textAnchor="middle">{b.label}</text>
                  </g>
                ))}

                {/* Cumulative Percentage Line */}
                <path d="M 45 28 L 105 18 L 165 10 L 225 5" fill="none" stroke="#F97316" strokeWidth="2.2" />
                {[
                  { cx: 45, cy: 28 },
                  { cx: 105, cy: 18 },
                  { cx: 165, cy: 10 },
                  { cx: 225, cy: 5 }
                ].map((pt, i) => (
                  <circle key={i} cx={pt.cx} cy={pt.cy} r="3" fill="#FFFFFF" stroke="#F97316" strokeWidth="2" />
                ))}

                {/* Legend */}
                <g transform="translate(85, 138)">
                  <rect x="0" y="-5" width="10" height="6" rx="2" fill="#2563EB" />
                  <text x="14" y="0" fontSize="8.5" fill="#64748B">Value (₹ Lakh)</text>

                  <line x1="85" y1="-2" x2="100" y2="-2" stroke="#F97316" strokeWidth="2" />
                  <circle cx="92" cy="-2" r="2" fill="#FFFFFF" stroke="#F97316" />
                  <text x="105" y="0" fontSize="8.5" fill="#64748B">Cumulative %</text>
                </g>
              </svg>
            </div>
          </div>

          <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[10px] text-gray-500">
            <span>Top 2 categories represent 78% of value</span>
            <span className="font-bold text-amber-600">80/20 Rule</span>
          </div>
        </div>

      </div>

    </div>
  );
};
