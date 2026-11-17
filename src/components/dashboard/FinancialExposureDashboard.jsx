import React, { useState } from 'react';
import { 
  IndianRupee, 
  Warehouse, 
  ClipboardList, 
  AlertTriangle, 
  Layers, 
  Clock, 
  TrendingUp, 
  Info,
  Calendar,
  ChevronRight
} from 'lucide-react';
import { useDataPopup } from '../../store/useDataPopup';
import { getFinancialExposureMetrics } from '../../services/analyticsService';
import { formatIndianCurrency } from '../../types/domain';

export const FinancialExposureDashboard = () => {
  const { openPopup } = useDataPopup();
  const [timeframe, setTimeframe] = useState('Half-year');
  const metrics = getFinancialExposureMetrics(timeframe);

  const handleCardClick = (popupId, context = {}) => {
    openPopup(popupId, context);
  };

  return (
    <div className="space-y-6 font-sans select-none pb-12 max-w-[1720px] mx-auto">
      
      {/* ============================================================== */}
      {/* 1. HEADER: Title, Sample Data Pill, Last Updated & Timeframe   */}
      {/* ============================================================== */}
      <div className="bg-white rounded-[24px] p-5 sm:p-6 border border-[#E9EEF4] shadow-2xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 text-white flex items-center justify-center shadow-md">
            <Layers className="w-6 h-6 stroke-[2.2]" />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] tracking-tight">
                Financial Exposure
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold border border-slate-200">
                Sample data
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1.5 font-medium">
              <Clock className="w-3.5 h-3.5 text-gray-400" />
              <span>Last updated 16 Nov 2026, 15:59:17</span>
            </p>
          </div>
        </div>

        {/* Timeframe Segmented Controls */}
        <div className="inline-flex items-center p-1 rounded-full bg-[#F1F5F9] border border-gray-200/80 shadow-2xs flex-shrink-0">
          {['Weekly', 'Monthly', 'Half-year', 'Yearly'].map((t) => (
            <button
              key={t}
              onClick={() => setTimeframe(t)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                timeframe === t
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-xs'
                  : 'bg-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* ============================================================== */}
      {/* 2. TOP 4 KPI CARDS (Matching Reference Screenshot 1)           */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        
        {/* Card 1: Inventory Value */}
        <div
          onClick={() => handleCardClick('fin.valueByType', { category: 'All' })}
          className="p-5 rounded-[24px] bg-gradient-to-b from-white to-[#F9FAFD] border border-[#E9EEF4] shadow-2xs hover:shadow-md transition-all cursor-pointer group relative overflow-hidden"
        >
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center border border-purple-100 shadow-2xs group-hover:scale-105 transition-transform">
              <Warehouse className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <span className="text-xs font-bold text-gray-500 block">Inventory Value</span>
              <span className="text-2xl font-extrabold text-[#0F172A] font-mono mt-0.5 block">
                ₹ {metrics.inventoryValue.toLocaleString('en-IN')}
              </span>
            </div>
          </div>
          <div className="mt-3.5 pt-3 border-t border-gray-100/80 flex items-center gap-1.5 text-xs text-emerald-600 font-bold">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>↑ {metrics.invChangePct}% vs previous {timeframe.toLowerCase()}</span>
          </div>
        </div>

        {/* Card 2: PO Commitments */}
        <div
          onClick={() => handleCardClick('fin.commitments', { status: 'Commitments' })}
          className="p-5 rounded-[24px] bg-gradient-to-b from-white to-[#F9FAFD] border border-[#E9EEF4] shadow-2xs hover:shadow-md transition-all cursor-pointer group relative overflow-hidden"
        >
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100 shadow-2xs group-hover:scale-105 transition-transform">
              <ClipboardList className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <span className="text-xs font-bold text-gray-500 block">PO Commitments</span>
              <span className="text-2xl font-extrabold text-[#0F172A] font-mono mt-0.5 block">
                ₹ {metrics.poCommitments.toLocaleString('en-IN')}
              </span>
            </div>
          </div>
          <div className="mt-3.5 pt-3 border-t border-gray-100/80 flex items-center gap-1.5 text-xs text-emerald-600 font-bold">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>↑ {metrics.commitmentsChangePct}% vs previous {timeframe.toLowerCase()}</span>
          </div>
        </div>

        {/* Card 3: Overdue PO Value */}
        <div
          onClick={() => handleCardClick('fin.commitments', { status: 'overdue' })}
          className="p-5 rounded-[24px] bg-gradient-to-b from-white to-[#FDF9FA] border border-rose-100 shadow-2xs hover:shadow-md transition-all cursor-pointer group relative overflow-hidden"
        >
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-100 shadow-2xs group-hover:scale-105 transition-transform">
              <AlertTriangle className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <span className="text-xs font-bold text-gray-500 block">Overdue PO Value</span>
              <span className="text-2xl font-extrabold text-rose-600 font-mono mt-0.5 block">
                ₹ {metrics.overduePoValue.toLocaleString('en-IN')}
              </span>
            </div>
          </div>
          <div className="mt-3.5 pt-3 border-t border-rose-100 flex items-center gap-1.5 text-xs text-rose-600 font-bold">
            <span>↑ {metrics.overdueChangePct}% vs previous {timeframe.toLowerCase()}</span>
          </div>
        </div>

        {/* Card 4: Financial Exposure (Total) */}
        <div
          onClick={() => handleCardClick('fin.valueByType')}
          className="p-5 rounded-[24px] bg-gradient-to-b from-white to-[#FAF8FF] border border-indigo-100 shadow-2xs hover:shadow-md transition-all cursor-pointer group relative overflow-hidden"
        >
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100 shadow-2xs group-hover:scale-105 transition-transform">
              <Layers className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <span className="text-xs font-bold text-gray-500 block">Financial Exposure (Total)</span>
              <span className="text-2xl font-extrabold text-[#0F172A] font-mono mt-0.5 block">
                ₹ {metrics.totalExposure.toLocaleString('en-IN')}
              </span>
            </div>
          </div>
          <div className="mt-3.5 pt-3 border-t border-indigo-100 flex items-center gap-1.5 text-xs text-gray-400 font-medium">
            <Info className="w-3.5 h-3.5 text-gray-400" />
            <span>(Inventory + Commitments)</span>
          </div>
        </div>

      </div>

      {/* ============================================================== */}
      {/* 3. MIDDLE SECTION: Inventory Value by Type & Value Split       */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Left Card: Inventory Value by Type (Bar Chart) */}
        <div 
          onClick={() => handleCardClick('fin.valueByType')}
          className="bg-white rounded-[24px] p-6 border border-[#E9EEF4] shadow-2xs hover:border-purple-200 transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                <Warehouse className="w-4 h-4 stroke-[2.2]" />
              </div>
              <h3 className="text-base font-extrabold text-[#0F172A]">Inventory Value by Type</h3>
            </div>
            <span className="text-[11px] text-gray-400 font-bold hover:text-purple-600 flex items-center gap-1">
              <span>View Data</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </span>
          </div>

          {/* Bar Chart Visualization */}
          <div className="pt-4 pb-2">
            <div className="h-64 flex items-end justify-between gap-4 px-2 sm:px-6 border-b border-gray-200">
              
              {/* Bar 1: Raw Material */}
              <div className="flex-1 flex flex-col items-center gap-2 group h-full justify-end">
                <span className="text-[11px] font-mono font-bold text-gray-700 opacity-90">₹ 7,00,000</span>
                <div 
                  style={{ height: '50%' }}
                  className="w-full max-w-[70px] rounded-t-xl bg-blue-600 group-hover:bg-blue-700 transition-all shadow-xs"
                />
              </div>

              {/* Bar 2: WIP */}
              <div className="flex-1 flex flex-col items-center gap-2 group h-full justify-end">
                <span className="text-[11px] font-mono font-bold text-gray-700 opacity-90">₹ 1,40,000</span>
                <div 
                  style={{ height: '14%' }}
                  className="w-full max-w-[70px] rounded-t-xl bg-cyan-400 group-hover:bg-cyan-500 transition-all shadow-xs"
                />
              </div>

              {/* Bar 3: Finished Goods */}
              <div className="flex-1 flex flex-col items-center gap-2 group h-full justify-end">
                <span className="text-[11px] font-mono font-bold text-gray-700 opacity-90">₹ 12,00,000</span>
                <div 
                  style={{ height: '85%' }}
                  className="w-full max-w-[70px] rounded-t-xl bg-purple-600 group-hover:bg-purple-700 transition-all shadow-xs"
                />
              </div>

              {/* Bar 4: With Subcontractors */}
              <div className="flex-1 flex flex-col items-center gap-2 group h-full justify-end">
                <span className="text-[11px] font-mono font-bold text-gray-700 opacity-90">₹ 4,01,120</span>
                <div 
                  style={{ height: '29%' }}
                  className="w-full max-w-[70px] rounded-t-xl bg-purple-400 group-hover:bg-purple-500 transition-all shadow-xs"
                />
              </div>

            </div>

            {/* X-Axis Labels */}
            <div className="flex justify-between gap-4 px-2 sm:px-6 pt-3 text-xs font-bold text-gray-500 text-center">
              <span className="flex-1">Raw material</span>
              <span className="flex-1">WIP</span>
              <span className="flex-1">Finished goods</span>
              <span className="flex-1">With subcontractors</span>
            </div>
          </div>
        </div>

        {/* Right Card: Value Split (Donut Chart & Table) */}
        <div 
          onClick={() => handleCardClick('fin.valueByType')}
          className="bg-white rounded-[24px] p-6 border border-[#E9EEF4] shadow-2xs hover:border-purple-200 transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Layers className="w-4 h-4 stroke-[2.2]" />
              </div>
              <h3 className="text-base font-extrabold text-[#0F172A]">Value Split</h3>
            </div>
            <span className="text-[11px] text-gray-400 font-bold hover:text-indigo-600 flex items-center gap-1">
              <span>View Data</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-2">
            
            {/* Donut Graphic Representation */}
            <div className="relative w-44 h-44 flex items-center justify-center flex-shrink-0">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="38" fill="transparent" stroke="#E2E8F0" strokeWidth="16" />
                <circle cx="50" cy="50" r="38" fill="transparent" stroke="#2563EB" strokeWidth="16" strokeDasharray="111 238" strokeDashoffset="0" />
                <circle cx="50" cy="50" r="38" fill="transparent" stroke="#22D3EE" strokeWidth="16" strokeDasharray="22 238" strokeDashoffset="-111" />
                <circle cx="50" cy="50" r="38" fill="transparent" stroke="#9333EA" strokeWidth="16" strokeDasharray="64 238" strokeDashoffset="-133" />
                <circle cx="50" cy="50" r="38" fill="transparent" stroke="#F97316" strokeWidth="16" strokeDasharray="41 238" strokeDashoffset="-197" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-sm font-extrabold text-[#0F172A] font-mono leading-tight">
                  ₹ 15,01,120
                </span>
                <span className="text-[10px] font-bold text-gray-400 uppercase mt-0.5">
                  Total Value
                </span>
              </div>
            </div>

            {/* Detailed Table on Right */}
            <div className="flex-1 w-full overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-gray-100 text-gray-400 text-[10px] font-bold uppercase tracking-wider">
                    <th className="py-2 px-2">Type</th>
                    <th className="py-2 px-2 text-right">Value (₹)</th>
                    <th className="py-2 px-2 text-right">Share</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 font-medium">
                  <tr>
                    <td className="py-2.5 px-2 flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-blue-600 flex-shrink-0" />
                      <span className="font-bold text-gray-800">Raw material</span>
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono text-gray-900 font-bold">7,00,000</td>
                    <td className="py-2.5 px-2 text-right font-bold text-blue-700">46.6%</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-2 flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 flex-shrink-0" />
                      <span className="font-bold text-gray-800">WIP</span>
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono text-gray-900 font-bold">1,40,000</td>
                    <td className="py-2.5 px-2 text-right font-bold text-cyan-600">9.3%</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-2 flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-purple-600 flex-shrink-0" />
                      <span className="font-bold text-gray-800">Finished goods</span>
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono text-gray-900 font-bold">12,00,000</td>
                    <td className="py-2.5 px-2 text-right font-bold text-purple-700">26.7%</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-2 flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-orange-500 flex-shrink-0" />
                      <span className="font-bold text-gray-800">With subcontractors</span>
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono text-gray-900 font-bold">4,01,120</td>
                    <td className="py-2.5 px-2 text-right font-bold text-orange-600">17.4%</td>
                  </tr>
                </tbody>
              </table>
            </div>

          </div>
        </div>

      </div>

      {/* ============================================================== */}
      {/* 4. BOTTOM SECTION: PO Commitments vs Overdue (Combo Chart)     */}
      {/* ============================================================== */}
      <div 
        onClick={() => handleCardClick('fin.commitments')}
        className="bg-white rounded-[24px] p-6 border border-[#E9EEF4] shadow-2xs hover:border-purple-200 transition-all cursor-pointer"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <ClipboardList className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-[#0F172A]">PO Commitments vs Overdue</h3>
              <p className="text-xs text-gray-400">Monthly forward commitments and overdue delivery tracking</p>
            </div>
          </div>

          {/* Right Summary Pill Matching Screenshot */}
          <div className="flex flex-wrap items-center gap-4 bg-[#F8FAFC] px-4 py-2 rounded-2xl border border-gray-200/80">
            <div className="flex items-center gap-2 text-xs">
              <span className="w-3 h-3 rounded bg-purple-600 flex-shrink-0" />
              <span className="text-gray-500">PO Commitments:</span>
              <strong className="text-gray-900 font-mono">₹ 21,81,000</strong>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="w-3 h-3 rounded bg-rose-400 flex-shrink-0" />
              <span className="text-gray-500">Overdue:</span>
              <strong className="text-rose-600 font-mono">₹ 4,92,000</strong>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 text-[10px] font-bold">%</span>
              <span className="text-gray-500">Overdue Share:</span>
              <strong className="text-blue-700 font-bold">18.9%</strong>
            </div>
          </div>
        </div>

        {/* Combo Chart Visualization */}
        <div className="pt-2 pb-4">
          <div className="h-56 flex items-end justify-between gap-3 sm:gap-6 px-2 sm:px-6 border-b border-gray-200">
            {[
              { month: 'Jun 26', commitH: '40%', overdueH: '15%', pct: '12%' },
              { month: 'Jul 26', commitH: '38%', overdueH: '14%', pct: '14%' },
              { month: 'Aug 26', commitH: '48%', overdueH: '12%', pct: '11%' },
              { month: 'Sep 26', commitH: '52%', overdueH: '15%', pct: '13%' },
              { month: 'Oct 26', commitH: '70%', overdueH: '18%', pct: '16%' },
              { month: 'Nov 26', commitH: '85%', overdueH: '20%', pct: '18%' },
              { month: 'Dec 26', commitH: '90%', overdueH: '19%', pct: '17%' },
            ].map(col => (
              <div key={col.month} className="flex-1 flex flex-col items-center gap-2 group h-full justify-end">
                {/* Node for line percent */}
                <span className="px-1.5 py-0.5 rounded-full bg-blue-50 text-blue-700 font-bold text-[9px] border border-blue-200 mb-1">
                  {col.pct}
                </span>

                <div className="w-full flex items-end justify-center gap-1 sm:gap-2 h-full">
                  {/* Commitment Bar (Purple) */}
                  <div 
                    style={{ height: col.commitH }}
                    className="w-1/2 max-w-[28px] rounded-t bg-purple-500 group-hover:bg-purple-600 transition-all shadow-2xs"
                  />
                  {/* Overdue Bar (Rose) */}
                  <div 
                    style={{ height: col.overdueH }}
                    className="w-1/2 max-w-[28px] rounded-t bg-rose-400 group-hover:bg-rose-500 transition-all shadow-2xs"
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Month Labels */}
          <div className="flex justify-between gap-3 sm:gap-6 px-2 sm:px-6 pt-3 text-xs font-bold text-gray-500 text-center">
            {['Jun 26', 'Jul 26', 'Aug 26', 'Sep 26', 'Oct 26', 'Nov 26', 'Dec 26'].map(m => (
              <span key={m} className="flex-1">{m}</span>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};
