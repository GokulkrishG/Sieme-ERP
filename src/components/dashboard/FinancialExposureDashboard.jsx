import React, { useState, useEffect } from 'react';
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
  ChevronRight,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { useDataPopup } from '../../store/useDataPopup';
import { getFinancialExposureMetrics } from '../../services/analyticsService';
import { formatIndianCurrency } from '../../types/domain';

export const FinancialExposureDashboard = () => {
  const { openPopup } = useDataPopup();
  const [timeframe, setTimeframe] = useState('Half-year');
  const [isAnimated, setIsAnimated] = useState(false);
  const metrics = getFinancialExposureMetrics(timeframe);

  useEffect(() => {
    const timer = setTimeout(() => setIsAnimated(true), 80);
    return () => clearTimeout(timer);
  }, []);

  const handleCardClick = (popupId, context = {}) => {
    openPopup(popupId, context);
  };

  return (
    <div className={`space-y-6 font-sans select-none pb-12 max-w-[1720px] mx-auto transition-opacity duration-700 ${isAnimated ? 'opacity-100' : 'opacity-0'}`}>
      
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
                Financial Exposure &amp; Capital Valuation
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700 text-[10px] font-bold border border-purple-200 flex items-center gap-1">
                <Sparkles className="w-2.5 h-2.5" /> Audited Capital Ledger
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1.5 font-medium">
              <Clock className="w-3.5 h-3.5 text-gray-400" />
              <span>Zonal inventory valuation &amp; PO liabilities · 16 Nov 2026, 15:59:17</span>
            </p>
          </div>
        </div>

        {/* Timeframe Segmented Controls */}
        <div className="inline-flex items-center p-1 rounded-full bg-[#F1F5F9] border border-gray-200/80 shadow-2xs flex-shrink-0">
          {['Weekly', 'Monthly', 'Half-year', 'Yearly'].map((t) => (
            <button
              key={t}
              onClick={() => setTimeframe(t)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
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
      {/* 2. TOP 4 KPI CARDS (Soft Pastel Mix & Smooth Transitions)      */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        
        {/* Card 1: Inventory Value (Soft Mint/Emerald) */}
        <div
          onClick={() => handleCardClick('fin.valueByType', { category: 'All' })}
          className="p-5 rounded-[22px] bg-gradient-to-br from-[#ECFDF5] via-[#F5FCF8] to-[#E6FAF5] border border-[#A7F3D0]/80 shadow-2xs hover:shadow-md cursor-pointer transition-all group relative overflow-hidden"
          title="Click to view full inventory value breakdown"
        >
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center border border-emerald-200 shadow-2xs group-hover:scale-105 transition-transform">
              <Warehouse className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <span className="text-xs font-bold text-emerald-900 block">Inventory Value</span>
              <span className="text-2xl font-black text-[#0F172A] font-mono mt-0.5 block">
                ₹ {metrics.inventoryValue.toLocaleString('en-IN')}
              </span>
            </div>
          </div>
          <div className="mt-3.5 pt-3 border-t border-emerald-200/60 flex items-center justify-between text-xs text-emerald-700 font-bold">
            <span className="flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>↑ {metrics.invChangePct}% vs previous</span>
            </span>
            <span className="underline">View details →</span>
          </div>
        </div>

        {/* Card 2: PO Commitments (Soft Sky/Azure) */}
        <div
          onClick={() => handleCardClick('fin.commitments', { status: 'Commitments' })}
          className="p-5 rounded-[22px] bg-gradient-to-br from-[#EFF6FF] via-[#F8FBFE] to-[#E8F3FF] border border-[#BFDBFE]/80 shadow-2xs hover:shadow-md cursor-pointer transition-all group relative overflow-hidden"
          title="Click to view PO Commitments"
        >
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center border border-blue-200 shadow-2xs group-hover:scale-105 transition-transform">
              <ClipboardList className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <span className="text-xs font-bold text-blue-900 block">PO Commitments</span>
              <span className="text-2xl font-black text-[#0F172A] font-mono mt-0.5 block">
                ₹ {metrics.poCommitments.toLocaleString('en-IN')}
              </span>
            </div>
          </div>
          <div className="mt-3.5 pt-3 border-t border-blue-200/60 flex items-center justify-between text-xs text-blue-700 font-bold">
            <span className="flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>↑ {metrics.commitmentsChangePct}% vs previous</span>
            </span>
            <span className="underline">View POs →</span>
          </div>
        </div>

        {/* Card 3: Overdue PO Value (Soft Coral/Rose) */}
        <div
          onClick={() => handleCardClick('fin.commitments', { status: 'overdue' })}
          className="p-5 rounded-[22px] bg-gradient-to-br from-[#FFF1F2] via-[#FFF8F8] to-[#FFF7ED] border border-[#FECDD3]/80 shadow-2xs hover:shadow-md cursor-pointer transition-all group relative overflow-hidden"
          title="Click to view overdue PO exposure"
        >
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center border border-rose-200 shadow-2xs group-hover:scale-105 transition-transform">
              <AlertTriangle className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <span className="text-xs font-bold text-rose-900 block">Overdue PO Value</span>
              <span className="text-2xl font-black text-rose-600 font-mono mt-0.5 block">
                ₹ {metrics.overduePoValue.toLocaleString('en-IN')}
              </span>
            </div>
          </div>
          <div className="mt-3.5 pt-3 border-t border-rose-200/60 flex items-center justify-between text-xs text-rose-600 font-bold">
            <span>↑ {metrics.overdueChangePct}% delayed</span>
            <span className="underline">Resolve Overdue →</span>
          </div>
        </div>

        {/* Card 4: Financial Exposure Total (Soft Lilac/Purple) */}
        <div
          onClick={() => handleCardClick('fin.valueByType')}
          className="p-5 rounded-[22px] bg-gradient-to-br from-[#F5EEFF] via-[#FAF5FF] to-[#F3E8FF] border border-[#DDD6FE]/80 shadow-2xs hover:shadow-md cursor-pointer transition-all group relative overflow-hidden"
          title="Click to view total exposure"
        >
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center border border-purple-200 shadow-2xs group-hover:scale-105 transition-transform">
              <Layers className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <span className="text-xs font-bold text-purple-900 block">Total Financial Exposure</span>
              <span className="text-2xl font-black text-purple-900 font-mono mt-0.5 block">
                ₹ {metrics.totalExposure.toLocaleString('en-IN')}
              </span>
            </div>
          </div>
          <div className="mt-3.5 pt-3 border-t border-purple-200/60 flex items-center justify-between text-xs text-purple-700 font-bold">
            <span>Audited Total Capital</span>
            <span className="underline">Explore Ledger →</span>
          </div>
        </div>

      </div>

      {/* ============================================================== */}
      {/* 3. CHARTS ROW: Value by Type (Bar) + Value Split (Donut)        */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Left Card: Value by Type (Bar Chart) */}
        <div 
          onClick={() => handleCardClick('fin.valueByType')}
          className="bg-white rounded-[24px] p-6 border border-[#E9EEF4] shadow-2xs hover:border-purple-200 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                  <Warehouse className="w-4 h-4 stroke-[2.2]" />
                </div>
                <h3 className="text-base font-extrabold text-[#0F172A]">Value by Type</h3>
              </div>
              <span className="text-[11px] text-purple-700 font-bold bg-purple-50 px-2 py-0.5 rounded-full border border-purple-100">
                ₹ 24,41,120 Total
              </span>
            </div>

            {/* Vertical Bar Chart */}
            <div className="pt-6 pb-2">
              <div className="h-64 flex items-end justify-between gap-4 px-2 sm:px-6 border-b border-gray-200">
                
                {/* Bar 1: Raw Material */}
                <div className="flex-1 flex flex-col items-center gap-2 group h-full justify-end">
                  <span className="text-[11px] font-mono font-bold text-gray-700 opacity-90">₹ 7,00,000</span>
                  <div 
                    style={{ height: isAnimated ? '50%' : '0%' }}
                    className="w-full max-w-[70px] rounded-t-xl bg-blue-600 group-hover:bg-blue-700 transition-all duration-1000 ease-out shadow-xs"
                  />
                </div>

                {/* Bar 2: WIP */}
                <div className="flex-1 flex flex-col items-center gap-2 group h-full justify-end">
                  <span className="text-[11px] font-mono font-bold text-gray-700 opacity-90">₹ 1,40,000</span>
                  <div 
                    style={{ height: isAnimated ? '14%' : '0%' }}
                    className="w-full max-w-[70px] rounded-t-xl bg-cyan-400 group-hover:bg-cyan-500 transition-all duration-1000 ease-out shadow-xs"
                  />
                </div>

                {/* Bar 3: Finished Goods */}
                <div className="flex-1 flex flex-col items-center gap-2 group h-full justify-end">
                  <span className="text-[11px] font-mono font-bold text-gray-700 opacity-90">₹ 12,00,000</span>
                  <div 
                    style={{ height: isAnimated ? '85%' : '0%' }}
                    className="w-full max-w-[70px] rounded-t-xl bg-purple-600 group-hover:bg-purple-700 transition-all duration-1000 ease-out shadow-xs"
                  />
                </div>

                {/* Bar 4: With Subcontractors */}
                <div className="flex-1 flex flex-col items-center gap-2 group h-full justify-end">
                  <span className="text-[11px] font-mono font-bold text-gray-700 opacity-90">₹ 4,01,120</span>
                  <div 
                    style={{ height: isAnimated ? '29%' : '0%' }}
                    className="w-full max-w-[70px] rounded-t-xl bg-purple-400 group-hover:bg-purple-500 transition-all duration-1000 ease-out shadow-xs"
                  />
                </div>

              </div>

              {/* X-Axis Labels */}
              <div className="flex justify-between gap-4 px-2 sm:px-6 pt-3 text-xs font-bold text-gray-600 text-center">
                <span className="flex-1">Raw Material</span>
                <span className="flex-1">WIP</span>
                <span className="flex-1">Finished Goods</span>
                <span className="flex-1">Subcontractors</span>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500 mt-2">
            <span>Highest asset concentration: Finished Goods (49.2%)</span>
            <span className="font-bold text-purple-700 hover:underline">View Zonal Register →</span>
          </div>
        </div>

        {/* Right Card: Value Split (Enlarged Donut Chart & Table) */}
        <div 
          onClick={() => handleCardClick('fin.valueByType')}
          className="bg-white rounded-[24px] p-6 border border-[#E9EEF4] shadow-2xs hover:border-purple-200 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <Layers className="w-4 h-4 stroke-[2.2]" />
                </div>
                <h3 className="text-base font-extrabold text-[#0F172A]">Value Share Split</h3>
              </div>
              <span className="text-[11px] text-gray-500 font-bold hover:text-indigo-600 flex items-center gap-1">
                <span>View Full Data</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-4">
              
              {/* Enlarged Donut Graphic Representation (w-48 h-48 sm:w-52 sm:h-52) */}
              <div className="relative w-48 h-48 sm:w-52 sm:h-52 flex items-center justify-center flex-shrink-0">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="38" fill="transparent" stroke="#E2E8F0" strokeWidth="15" />
                  {/* Raw material: 46.6% (111) */}
                  <circle 
                    cx="50" cy="50" r="38" 
                    fill="transparent" 
                    stroke="#2563EB" 
                    strokeWidth="15" 
                    strokeDasharray={`${isAnimated ? 111 : 0} 238`} 
                    strokeDashoffset="0"
                    style={{ transition: 'stroke-dasharray 1000ms ease-out 100ms' }}
                  />
                  {/* WIP: 9.3% (22) */}
                  <circle 
                    cx="50" cy="50" r="38" 
                    fill="transparent" 
                    stroke="#22D3EE" 
                    strokeWidth="15" 
                    strokeDasharray={`${isAnimated ? 22 : 0} 238`} 
                    strokeDashoffset="-111"
                    style={{ transition: 'stroke-dasharray 1000ms ease-out 300ms' }}
                  />
                  {/* Finished goods: 26.7% (64) */}
                  <circle 
                    cx="50" cy="50" r="38" 
                    fill="transparent" 
                    stroke="#9333EA" 
                    strokeWidth="15" 
                    strokeDasharray={`${isAnimated ? 64 : 0} 238`} 
                    strokeDashoffset="-133"
                    style={{ transition: 'stroke-dasharray 1000ms ease-out 500ms' }}
                  />
                  {/* Subcontractor: 17.4% (41) */}
                  <circle 
                    cx="50" cy="50" r="38" 
                    fill="transparent" 
                    stroke="#F97316" 
                    strokeWidth="15" 
                    strokeDasharray={`${isAnimated ? 41 : 0} 238`} 
                    strokeDashoffset="-197"
                    style={{ transition: 'stroke-dasharray 1000ms ease-out 700ms' }}
                  />
                </svg>

                {/* Center Badge with arise transition */}
                <div 
                  className="absolute inset-0 flex flex-col items-center justify-center text-center transition-all duration-700"
                  style={{ transform: isAnimated ? 'scale(1)' : 'scale(0.85)', opacity: isAnimated ? 1 : 0 }}
                >
                  <span className="text-base sm:text-lg font-black text-[#0F172A] font-mono leading-tight">
                    ₹ 15.01 L
                  </span>
                  <span className="text-[10px] font-bold text-gray-500 uppercase mt-0.5">
                    Net Audited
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
                    <tr className="hover:bg-blue-50/50 transition-colors">
                      <td className="py-2.5 px-2 flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-blue-600 flex-shrink-0" />
                        <span className="font-bold text-gray-800">Raw material</span>
                      </td>
                      <td className="py-2.5 px-2 text-right font-mono text-gray-900 font-bold">7,00,000</td>
                      <td className="py-2.5 px-2 text-right font-bold text-blue-700">46.6%</td>
                    </tr>
                    <tr className="hover:bg-cyan-50/50 transition-colors">
                      <td className="py-2.5 px-2 flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 flex-shrink-0" />
                        <span className="font-bold text-gray-800">WIP</span>
                      </td>
                      <td className="py-2.5 px-2 text-right font-mono text-gray-900 font-bold">1,40,000</td>
                      <td className="py-2.5 px-2 text-right font-bold text-cyan-600">9.3%</td>
                    </tr>
                    <tr className="hover:bg-purple-50/50 transition-colors">
                      <td className="py-2.5 px-2 flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-purple-600 flex-shrink-0" />
                        <span className="font-bold text-gray-800">Finished goods</span>
                      </td>
                      <td className="py-2.5 px-2 text-right font-mono text-gray-900 font-bold">12,00,000</td>
                      <td className="py-2.5 px-2 text-right font-bold text-purple-700">26.7%</td>
                    </tr>
                    <tr className="hover:bg-orange-50/50 transition-colors">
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

          <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500 mt-2">
            <span>Reconciled against 14 Subcontractor DCs</span>
            <span className="font-bold text-indigo-600 hover:underline">Download Asset Summary →</span>
          </div>
        </div>

      </div>

      {/* ============================================================== */}
      {/* 4. BOTTOM SECTION: PO Commitments vs Overdue (Combo Chart)     */}
      {/* ============================================================== */}
      <div 
        onClick={() => handleCardClick('fin.commitments')}
        className="bg-white rounded-[24px] p-6 border border-[#E9EEF4] shadow-2xs hover:border-purple-200 hover:shadow-md transition-all cursor-pointer"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <ClipboardList className="w-4 h-4 stroke-[2.2]" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-[#0F172A]">PO Commitments vs Overdue</h3>
              <p className="text-[11px] text-gray-400">Total Purchase Commitment Exposure vs Overdue Timeline</p>
            </div>
          </div>

          {/* Legend */}
          <div className="flex items-center gap-5 text-xs font-bold text-gray-600">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-sm bg-purple-600" />
              <span>Commitments (₹ L)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-1 bg-rose-500 rounded-full" />
              <span>Overdue (₹ L)</span>
            </div>
          </div>
        </div>

        {/* Multi-Bar & Line Combo Chart Representation */}
        <div className="h-64 relative pt-4 flex flex-col justify-between">
          <div className="absolute inset-0 flex flex-col justify-between pointer-events-none text-[10px] text-gray-400 font-mono">
            <div className="border-b border-gray-100 flex items-center justify-between pb-1"><span>₹ 25 L</span></div>
            <div className="border-b border-gray-100 flex items-center justify-between pb-1"><span>₹ 20 L</span></div>
            <div className="border-b border-gray-100 flex items-center justify-between pb-1"><span>₹ 15 L</span></div>
            <div className="border-b border-gray-100 flex items-center justify-between pb-1"><span>₹ 10 L</span></div>
            <div className="border-b border-gray-100 flex items-center justify-between pb-1"><span>₹ 5 L</span></div>
            <div className="border-b border-gray-200 flex items-center justify-between pb-1"><span>₹ 0</span></div>
          </div>

          {/* Simulated Bars & Line Container */}
          <div className="relative z-10 h-48 flex items-end justify-between px-8 sm:px-14">
            {[
              { m: 'Jun', c: 12, o: 1.2 },
              { m: 'Jul', c: 14, o: 2.1 },
              { m: 'Aug', c: 18, o: 3.4 },
              { m: 'Sep', c: 15, o: 2.8 },
              { m: 'Oct', c: 22, o: 4.5 },
              { m: 'Nov', c: 24.5, o: 5.2 }
            ].map((d, idx) => (
              <div key={idx} className="flex flex-col items-center gap-2 group h-full justify-end">
                <div className="flex items-end gap-1.5 h-full">
                  <div 
                    style={{ height: isAnimated ? `${(d.c / 25) * 100}%` : '0%' }}
                    className="w-5 sm:w-8 rounded-t-lg bg-gradient-to-t from-purple-600 to-indigo-600 group-hover:from-purple-700 group-hover:to-indigo-700 transition-all duration-1000 ease-out shadow-xs"
                    title={`Commitment: ₹${d.c} L`}
                  />
                  <div 
                    style={{ height: isAnimated ? `${(d.o / 25) * 100}%` : '0%' }}
                    className="w-2.5 sm:w-4 rounded-t-sm bg-rose-500 group-hover:bg-rose-600 transition-all duration-1000 ease-out shadow-xs"
                    title={`Overdue: ₹${d.o} L`}
                  />
                </div>
                <span className="text-xs font-bold text-gray-500">{d.m} 26</span>
              </div>
            ))}
          </div>
        </div>
      </div>

    </div>
  );
};
