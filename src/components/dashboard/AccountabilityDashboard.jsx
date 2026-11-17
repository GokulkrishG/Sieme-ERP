import React, { useState } from 'react';
import { 
  Users, 
  Clock, 
  Layers, 
  FileText, 
  Award, 
  ClipboardCheck, 
  CheckCircle2, 
  Factory, 
  AlertTriangle, 
  ChevronRight, 
  TrendingUp, 
  Calendar,
  ShieldCheck,
  Activity
} from 'lucide-react';
import { useDataPopup } from '../../store/useDataPopup';
import { getAccountabilityMetrics } from '../../services/analyticsService';

export const AccountabilityDashboard = () => {
  const { openPopup } = useDataPopup();
  const [timeframe, setTimeframe] = useState('Half-year');
  const metrics = getAccountabilityMetrics(timeframe);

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
            <Users className="w-6 h-6 stroke-[2.2]" />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] tracking-tight">
                Accountability
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold border border-slate-200">
                Sample data
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1.5 font-medium">
              <Clock className="w-3.5 h-3.5 text-gray-400" />
              <span>Last updated 16 Nov 2026, 16:02:16</span>
            </p>
          </div>
        </div>

        {/* Timeframe Switcher matching exact image */}
        <div className="inline-flex items-center p-1 rounded-2xl bg-[#F8FAFC] border border-gray-200/90 shadow-2xs">
          {['Weekly', 'Monthly', 'Half-year', 'Yearly'].map((tf) => (
            <button
              key={tf}
              onClick={() => setTimeframe(tf)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                timeframe === tf
                  ? 'bg-[#7C3AED] text-white shadow-sm'
                  : 'text-gray-500 hover:text-gray-900 bg-transparent'
              }`}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      {/* ============================================================== */}
      {/* 2. PENDING TRANSACTIONS: 5 Key Actionable Metrics               */}
      {/* ============================================================== */}
      <div 
        onClick={() => handleCardClick('acc.pending', { status: 'All Pending' })}
        className="bg-white rounded-[24px] p-6 border border-[#E9EEF4] shadow-2xs cursor-pointer hover:border-purple-300 transition-all group"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          
          {/* Card Title on Left */}
          <div className="lg:col-span-3 flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
              <Layers className="w-6 h-6 stroke-[2.2]" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-[#0F172A] leading-tight">
                Pending<br />Transactions
              </h3>
            </div>
          </div>

          {/* 5 Metric Badges */}
          <div className="lg:col-span-9 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            
            {/* 1. Invoice match */}
            <div 
              onClick={(e) => { e.stopPropagation(); handleCardClick('acc.pending', { type: 'Invoice match' }); }}
              className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-gray-100 hover:border-blue-300 hover:bg-blue-50/30 transition-all"
            >
              <div className="flex items-center gap-2 mb-1.5">
                <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center">
                  <FileText className="w-4 h-4 stroke-[2.2]" />
                </div>
                <span className="text-xl font-extrabold text-gray-900">{String(metrics.invoiceMatch).padStart(2, '0')}</span>
              </div>
              <span className="text-xs font-semibold text-gray-600 block">Invoice match</span>
            </div>

            {/* 2. QC inspection */}
            <div 
              onClick={(e) => { e.stopPropagation(); handleCardClick('acc.pending', { type: 'QC inspection' }); }}
              className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-gray-100 hover:border-emerald-300 hover:bg-emerald-50/30 transition-all"
            >
              <div className="flex items-center gap-2 mb-1.5">
                <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <Award className="w-4 h-4 stroke-[2.2]" />
                </div>
                <span className="text-xl font-extrabold text-gray-900">{String(metrics.qcInspection).padStart(2, '0')}</span>
              </div>
              <span className="text-xs font-semibold text-gray-600 block">QC inspection</span>
            </div>

            {/* 3. PR approval */}
            <div 
              onClick={(e) => { e.stopPropagation(); handleCardClick('acc.pending', { type: 'PR approval' }); }}
              className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-gray-100 hover:border-amber-300 hover:bg-amber-50/30 transition-all"
            >
              <div className="flex items-center gap-2 mb-1.5">
                <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center">
                  <ClipboardCheck className="w-4 h-4 stroke-[2.2]" />
                </div>
                <span className="text-xl font-extrabold text-gray-900">{String(metrics.prApproval).padStart(2, '0')}</span>
              </div>
              <span className="text-xs font-semibold text-gray-600 block">PR approval</span>
            </div>

            {/* 4. PO approval */}
            <div 
              onClick={(e) => { e.stopPropagation(); handleCardClick('acc.pending', { type: 'PO approval' }); }}
              className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-gray-100 hover:border-purple-300 hover:bg-purple-50/30 transition-all"
            >
              <div className="flex items-center gap-2 mb-1.5">
                <div className="w-7 h-7 rounded-lg bg-purple-100 text-purple-600 flex items-center justify-center">
                  <Layers className="w-4 h-4 stroke-[2.2]" />
                </div>
                <span className="text-xl font-extrabold text-gray-900">{String(metrics.poApproval).padStart(2, '0')}</span>
              </div>
              <span className="text-xs font-semibold text-gray-600 block">PO approval</span>
            </div>

            {/* 5. Issue to WIP */}
            <div 
              onClick={(e) => { e.stopPropagation(); handleCardClick('acc.pending', { type: 'Issue to WIP' }); }}
              className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-gray-100 hover:border-rose-300 hover:bg-rose-50/30 transition-all"
            >
              <div className="flex items-center gap-2 mb-1.5">
                <div className="w-7 h-7 rounded-lg bg-rose-100 text-rose-600 flex items-center justify-center">
                  <Factory className="w-4 h-4 stroke-[2.2]" />
                </div>
                <span className="text-xl font-extrabold text-gray-900">{String(metrics.issueToWip).padStart(2, '0')}</span>
              </div>
              <span className="text-xs font-semibold text-gray-600 block">Issue to WIP</span>
            </div>

          </div>

        </div>
      </div>

      {/* ============================================================== */}
      {/* 3. MIDDLE ROW: Transactions by User + Average Cycle Time       */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Card 1: Transactions by User (Bar Chart) */}
        <div 
          onClick={() => handleCardClick('acc.byUser')}
          className="bg-white rounded-[24px] p-6 border border-[#E9EEF4] shadow-2xs cursor-pointer hover:border-purple-300 transition-all flex flex-col justify-between"
        >
          <div className="flex items-center justify-between pb-4 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
                <Users className="w-5 h-5 stroke-[2.2]" />
              </div>
              <h3 className="text-base font-extrabold text-[#0F172A]">Transactions by User</h3>
            </div>
            <button className="w-8 h-8 rounded-full bg-gray-50 hover:bg-purple-100 text-gray-400 hover:text-purple-700 flex items-center justify-center transition-colors">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* SVG Bar Chart with values 15, 30, 45 */}
          <div className="pt-6 pb-2">
            <div className="relative h-56 w-full flex items-end">
              {/* Y-axis grid lines */}
              <div className="absolute inset-0 flex flex-col justify-between pointer-events-none text-[10px] text-gray-400 font-medium">
                <div className="border-b border-gray-100 flex items-center justify-between pb-1"><span>60</span></div>
                <div className="border-b border-gray-100 flex items-center justify-between pb-1"><span>45</span></div>
                <div className="border-b border-gray-100 flex items-center justify-between pb-1"><span>30</span></div>
                <div className="border-b border-gray-100 flex items-center justify-between pb-1"><span>15</span></div>
                <div className="border-b border-gray-200 flex items-center justify-between pb-1"><span>0</span></div>
              </div>

              {/* Bars */}
              <div className="w-full flex justify-around items-end z-10 pl-8 pr-4 h-48">
                {/* User 1: U-STR-01 = 15 */}
                <div className="flex flex-col items-center gap-2 group w-24">
                  <span className="px-2 py-0.5 rounded-md bg-white border border-gray-200 shadow-2xs text-[11px] font-bold text-gray-800">
                    15
                  </span>
                  <div className="w-16 h-12 bg-gradient-to-t from-purple-500 to-purple-400 rounded-t-xl group-hover:from-purple-600 group-hover:to-purple-500 transition-all shadow-xs" />
                  <span className="text-xs font-bold text-gray-600 mt-1">U-STR-01</span>
                </div>

                {/* User 2: U-STR-02 = 30 */}
                <div className="flex flex-col items-center gap-2 group w-24">
                  <span className="px-2 py-0.5 rounded-md bg-white border border-gray-200 shadow-2xs text-[11px] font-bold text-gray-800">
                    30
                  </span>
                  <div className="w-16 h-24 bg-gradient-to-t from-purple-500 to-purple-400 rounded-t-xl group-hover:from-purple-600 group-hover:to-purple-500 transition-all shadow-xs" />
                  <span className="text-xs font-bold text-gray-600 mt-1">U-STR-02</span>
                </div>

                {/* User 3: U-PRD-01 = 45 */}
                <div className="flex flex-col items-center gap-2 group w-24">
                  <span className="px-2 py-0.5 rounded-md bg-white border border-gray-200 shadow-2xs text-[11px] font-bold text-gray-800">
                    45
                  </span>
                  <div className="w-16 h-36 bg-gradient-to-t from-purple-500 to-purple-400 rounded-t-xl group-hover:from-purple-600 group-hover:to-purple-500 transition-all shadow-xs" />
                  <span className="text-xs font-bold text-gray-600 mt-1">U-PRD-01</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Card 2: Average Cycle Time (days) - 3 Circular Meters */}
        <div 
          onClick={() => handleCardClick('acc.pending')}
          className="bg-white rounded-[24px] p-6 border border-[#E9EEF4] shadow-2xs cursor-pointer hover:border-purple-300 transition-all flex flex-col justify-between"
        >
          <div className="flex items-center justify-between pb-4 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
                <Clock className="w-5 h-5 stroke-[2.2]" />
              </div>
              <h3 className="text-base font-extrabold text-[#0F172A]">Average Cycle Time (days)</h3>
            </div>
            <button className="w-8 h-8 rounded-full bg-gray-50 hover:bg-purple-100 text-gray-400 hover:text-purple-700 flex items-center justify-center transition-colors">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* 3 Circular Meter Gauges */}
          <div className="pt-6 pb-2 grid grid-cols-3 gap-4">
            
            {/* Meter 1: 03 days (Receipt -> QC) */}
            <div className="flex flex-col items-center text-center">
              <div className="relative w-28 h-28 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="40" fill="transparent" stroke="#E2E8F0" strokeWidth="8" />
                  <circle 
                    cx="50" cy="50" r="40" 
                    fill="transparent" 
                    stroke="#10B981" 
                    strokeWidth="8" 
                    strokeDasharray="251.2" 
                    strokeDashoffset="180" 
                    strokeLinecap="round" 
                  />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="text-xl font-extrabold text-gray-900 leading-none">03</span>
                  <span className="text-[10px] text-gray-500 font-medium">days</span>
                </div>
              </div>
              <span className="text-xs font-bold text-gray-700 mt-2">Receipt → QC</span>
            </div>

            {/* Meter 2: 06 days (Receipt -> WIP) */}
            <div className="flex flex-col items-center text-center">
              <div className="relative w-28 h-28 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="40" fill="transparent" stroke="#E2E8F0" strokeWidth="8" />
                  <circle 
                    cx="50" cy="50" r="40" 
                    fill="transparent" 
                    stroke="#3B82F6" 
                    strokeWidth="8" 
                    strokeDasharray="251.2" 
                    strokeDashoffset="130" 
                    strokeLinecap="round" 
                  />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="text-xl font-extrabold text-gray-900 leading-none">06</span>
                  <span className="text-[10px] text-gray-500 font-medium">days</span>
                </div>
              </div>
              <span className="text-xs font-bold text-gray-700 mt-2">Receipt → WIP</span>
            </div>

            {/* Meter 3: 09 days (Receipt -> Subcon) */}
            <div className="flex flex-col items-center text-center">
              <div className="relative w-28 h-28 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="40" fill="transparent" stroke="#E2E8F0" strokeWidth="8" />
                  <circle 
                    cx="50" cy="50" r="40" 
                    fill="transparent" 
                    stroke="#8B5CF6" 
                    strokeWidth="8" 
                    strokeDasharray="251.2" 
                    strokeDashoffset="90" 
                    strokeLinecap="round" 
                  />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="text-xl font-extrabold text-gray-900 leading-none">09</span>
                  <span className="text-[10px] text-gray-500 font-medium">days</span>
                </div>
              </div>
              <span className="text-xs font-bold text-gray-700 mt-2">Receipt → Subcon</span>
            </div>

          </div>
        </div>

      </div>

      {/* ============================================================== */}
      {/* 4. BOTTOM ROW: Exceptions by Type (Donut) & Area Trend Line    */}
      {/* ============================================================== */}
      <div className="bg-white rounded-[24px] p-6 border border-[#E9EEF4] shadow-2xs">
        <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 stroke-[2.2]" />
            </div>
            <h3 className="text-base font-extrabold text-[#0F172A]">Exceptions by Type</h3>
          </div>
          <button 
            onClick={() => handleCardClick('acc.exceptions')}
            className="w-8 h-8 rounded-full bg-gray-50 hover:bg-purple-100 text-gray-400 hover:text-purple-700 flex items-center justify-center transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Left: Donut Chart with 48 Total Exceptions (lg:col-span-5) */}
          <div 
            onClick={() => handleCardClick('acc.exceptions')}
            className="lg:col-span-5 flex flex-col sm:flex-row items-center justify-center gap-6 cursor-pointer group"
          >
            <div className="relative w-36 h-36 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="38" fill="transparent" stroke="#E2E8F0" strokeWidth="12" />
                {/* 1. PO approval (16/48 = 33.3%) purple */}
                <circle cx="50" cy="50" r="38" fill="transparent" stroke="#8B5CF6" strokeWidth="12" strokeDasharray="79.6 238.8" strokeDashoffset="0" />
                {/* 2. PR approval (12/48 = 25%) orange */}
                <circle cx="50" cy="50" r="38" fill="transparent" stroke="#F59E0B" strokeWidth="12" strokeDasharray="59.7 238.8" strokeDashoffset="-79.6" />
                {/* 3. QC inspection (8/48 = 16.7%) green */}
                <circle cx="50" cy="50" r="38" fill="transparent" stroke="#10B981" strokeWidth="12" strokeDasharray="39.8 238.8" strokeDashoffset="-139.3" />
                {/* 4. Invoice match (4/48 = 8.3%) blue */}
                <circle cx="50" cy="50" r="38" fill="transparent" stroke="#3B82F6" strokeWidth="12" strokeDasharray="19.9 238.8" strokeDashoffset="-179.1" />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-2xl font-black text-gray-900 leading-none">48</span>
                <span className="text-[10px] text-gray-400 font-bold uppercase mt-0.5">Total Exceptions</span>
              </div>
            </div>

            {/* List with counts */}
            <div className="space-y-2 text-xs w-full max-w-[200px]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                  <span className="text-gray-600 font-medium">Invoice match</span>
                </div>
                <strong className="text-gray-900 font-mono">04</strong>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  <span className="text-gray-600 font-medium">QC inspection</span>
                </div>
                <strong className="text-gray-900 font-mono">08</strong>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                  <span className="text-gray-600 font-medium">PR approval</span>
                </div>
                <strong className="text-gray-900 font-mono">12</strong>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-purple-500" />
                  <span className="text-gray-600 font-medium">PO approval</span>
                </div>
                <strong className="text-gray-900 font-mono">16</strong>
              </div>
            </div>
          </div>

          {/* Right: Area Trend Line Chart 04 -> 08 -> 12 -> 16 (lg:col-span-7) */}
          <div 
            onClick={() => handleCardClick('acc.exceptions')}
            className="lg:col-span-7 h-56 relative pt-4 cursor-pointer"
          >
            {/* Background Grid Lines */}
            <div className="absolute inset-0 flex flex-col justify-between pointer-events-none text-[10px] text-gray-400 font-medium">
              <div className="border-b border-gray-100 flex items-center justify-between pb-1"><span>16</span></div>
              <div className="border-b border-gray-100 flex items-center justify-between pb-1"><span>12</span></div>
              <div className="border-b border-gray-100 flex items-center justify-between pb-1"><span>8</span></div>
              <div className="border-b border-gray-100 flex items-center justify-between pb-1"><span>4</span></div>
              <div className="border-b border-gray-200 flex items-center justify-between pb-1"><span>0</span></div>
            </div>

            {/* SVG Area & Trend Line */}
            <svg className="w-full h-40 overflow-visible" viewBox="0 0 600 160" preserveAspectRatio="none">
              <defs>
                <linearGradient id="purpleArea" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Area */}
              <polygon
                points="60,120 220,80 380,40 540,5 540,160 60,160"
                fill="url(#purpleArea)"
              />

              {/* Line */}
              <polyline
                points="60,120 220,80 380,40 540,5"
                fill="none"
                stroke="#8B5CF6"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Data Point 1 (04) */}
              <circle cx="60" cy="120" r="5" fill="#FFFFFF" stroke="#8B5CF6" strokeWidth="3" />
              {/* Data Point 2 (08) */}
              <circle cx="220" cy="80" r="5" fill="#FFFFFF" stroke="#8B5CF6" strokeWidth="3" />
              {/* Data Point 3 (12) */}
              <circle cx="380" cy="40" r="5" fill="#FFFFFF" stroke="#8B5CF6" strokeWidth="3" />
              {/* Data Point 4 (16) */}
              <circle cx="540" cy="5" r="5" fill="#FFFFFF" stroke="#8B5CF6" strokeWidth="3" />
            </svg>

            {/* Labels above points */}
            <div className="absolute inset-0 pointer-events-none flex justify-between px-10 text-[10px] font-bold">
              <div className="relative -top-2 left-3">
                <span className="px-1.5 py-0.5 rounded bg-white border border-gray-200 shadow-2xs text-gray-800">04</span>
              </div>
              <div className="relative top-8 left-6">
                <span className="px-1.5 py-0.5 rounded bg-white border border-gray-200 shadow-2xs text-gray-800">08</span>
              </div>
              <div className="relative top-18 left-8">
                <span className="px-1.5 py-0.5 rounded bg-white border border-gray-200 shadow-2xs text-gray-800">12</span>
              </div>
              <div className="relative top-27 right-2">
                <span className="px-1.5 py-0.5 rounded bg-white border border-gray-200 shadow-2xs text-gray-800">16</span>
              </div>
            </div>

            {/* X-axis labels */}
            <div className="flex justify-between text-xs font-semibold text-gray-600 px-6 pt-2 border-t border-gray-100">
              <span>Invoice match</span>
              <span>QC inspection</span>
              <span>PR approval</span>
              <span>PO approval</span>
            </div>
          </div>

        </div>
      </div>

    </div>
  );
};
