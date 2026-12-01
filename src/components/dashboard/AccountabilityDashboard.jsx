import React, { useState, useEffect } from 'react';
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
  Activity,
  Sparkles
} from 'lucide-react';
import { useDataPopup } from '../../store/useDataPopup';
import { getAccountabilityMetrics } from '../../services/analyticsService';

export const AccountabilityDashboard = () => {
  const { openPopup } = useDataPopup();
  const [timeframe, setTimeframe] = useState('Half-year');
  const [isAnimated, setIsAnimated] = useState(false);
  const metrics = getAccountabilityMetrics(timeframe);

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
            <Users className="w-6 h-6 stroke-[2.2]" />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] tracking-tight">
                Accountability &amp; Governance Intelligence
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700 text-[10px] font-bold border border-purple-200 flex items-center gap-1">
                <Sparkles className="w-2.5 h-2.5" /> Maker-Checker Active
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1.5 font-medium">
              <Clock className="w-3.5 h-3.5 text-gray-400" />
              <span>Immutable audit trail · Last updated 16 Nov 2026, 16:02:16</span>
            </p>
          </div>
        </div>

        {/* Timeframe Switcher */}
        <div className="inline-flex items-center p-1 rounded-2xl bg-[#F8FAFC] border border-gray-200/90 shadow-2xs">
          {['Weekly', 'Monthly', 'Half-year', 'Yearly'].map((tf) => (
            <button
              key={tf}
              onClick={() => setTimeframe(tf)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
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
        className="bg-white rounded-[24px] p-6 border border-[#E9EEF4] shadow-2xs cursor-pointer hover:border-purple-300 hover:shadow-md transition-all group"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          
          {/* Card Title on Left */}
          <div className="lg:col-span-3 flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#F5EEFF] to-[#EDE9FE] text-purple-700 flex items-center justify-center border border-purple-200 shadow-2xs group-hover:scale-105 transition-transform">
              <Layers className="w-6 h-6 stroke-[2.2]" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-[#0F172A] leading-tight">
                Pending<br />Transactions
              </h3>
              <span className="text-[10px] text-purple-600 font-bold uppercase tracking-wider">
                13 Total Actions
              </span>
            </div>
          </div>

          {/* 5 Metric Badges (Soft Pastel Styling) */}
          <div className="lg:col-span-9 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5">
            
            {/* 1. Invoice match */}
            <div 
              onClick={(e) => { e.stopPropagation(); handleCardClick('acc.pending', { filter: 'Invoice Match' }); }}
              className="p-3.5 rounded-xl bg-gradient-to-br from-[#EFF6FF] to-[#E8F3FF] border border-[#BFDBFE]/80 hover:shadow-xs transition-all flex flex-col justify-between"
            >
              <div className="flex items-center gap-1.5 text-blue-700">
                <FileText className="w-3.5 h-3.5" />
                <span className="text-[11px] font-bold">Invoice Match</span>
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="text-2xl font-black text-[#0F172A]">02</span>
                <span className="text-[9.5px] font-bold text-blue-700 bg-blue-100 px-1.5 py-0.2 rounded">PO-GRN</span>
              </div>
            </div>

            {/* 2. QC inspection */}
            <div 
              onClick={(e) => { e.stopPropagation(); handleCardClick('acc.pending', { filter: 'QC Inspection' }); }}
              className="p-3.5 rounded-xl bg-gradient-to-br from-[#ECFDF5] to-[#E6FAF5] border border-[#A7F3D0]/80 hover:shadow-xs transition-all flex flex-col justify-between"
            >
              <div className="flex items-center gap-1.5 text-emerald-700">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span className="text-[11px] font-bold">QC Inspection</span>
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="text-2xl font-black text-[#0F172A]">04</span>
                <span className="text-[9.5px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.2 rounded">Quarantine</span>
              </div>
            </div>

            {/* 3. Issue */}
            <div 
              onClick={(e) => { e.stopPropagation(); handleCardClick('acc.pending', { filter: 'Issue' }); }}
              className="p-3.5 rounded-xl bg-gradient-to-br from-[#F5EEFF] to-[#F3E8FF] border border-[#DDD6FE]/80 hover:shadow-xs transition-all flex flex-col justify-between"
            >
              <div className="flex items-center gap-1.5 text-purple-700">
                <Factory className="w-3.5 h-3.5" />
                <span className="text-[11px] font-bold">Stores Issue</span>
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="text-2xl font-black text-[#0F172A]">02</span>
                <span className="text-[9.5px] font-bold text-purple-700 bg-purple-100 px-1.5 py-0.2 rounded">Shop Floor</span>
              </div>
            </div>

            {/* 4. PR approval */}
            <div 
              onClick={(e) => { e.stopPropagation(); handleCardClick('acc.pending', { filter: 'PR Approval' }); }}
              className="p-3.5 rounded-xl bg-gradient-to-br from-[#FFFBEB] to-[#FEF3C7] border border-[#FDE68A]/80 hover:shadow-xs transition-all flex flex-col justify-between"
            >
              <div className="flex items-center gap-1.5 text-amber-700">
                <ClipboardCheck className="w-3.5 h-3.5" />
                <span className="text-[11px] font-bold">PR Approval</span>
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="text-2xl font-black text-[#0F172A]">03</span>
                <span className="text-[9.5px] font-bold text-amber-700 bg-amber-100 px-1.5 py-0.2 rounded">Requisitions</span>
              </div>
            </div>

            {/* 5. PO approval */}
            <div 
              onClick={(e) => { e.stopPropagation(); handleCardClick('acc.pending', { filter: 'PO Approval' }); }}
              className="p-3.5 rounded-xl bg-gradient-to-br from-[#FFF1F2] to-[#FFF7ED] border border-[#FECDD3]/80 hover:shadow-xs transition-all flex flex-col justify-between"
            >
              <div className="flex items-center gap-1.5 text-rose-700">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span className="text-[11px] font-bold">PO Approval</span>
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="text-2xl font-black text-[#0F172A]">02</span>
                <span className="text-[9.5px] font-bold text-rose-700 bg-rose-100 px-1.5 py-0.2 rounded">Commercial</span>
              </div>
            </div>

          </div>

        </div>
      </div>

      {/* ============================================================== */}
      {/* 3. MIDDLE ROW: Operator Activity + Average Cycle Time           */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Card 1: Transactions by User (Operator throughput) */}
        <div 
          onClick={() => handleCardClick('acc.productivity')}
          className="bg-white rounded-[24px] p-6 border border-[#E9EEF4] shadow-2xs cursor-pointer hover:border-purple-300 hover:shadow-md transition-all flex flex-col justify-between group"
        >
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
                  <Activity className="w-5 h-5 stroke-[2.2]" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-[#0F172A]">Transactions by User</h3>
                  <p className="text-[11px] text-gray-400">Total volume logged across active operators</p>
                </div>
              </div>
              <span className="text-[11px] font-bold text-purple-700 bg-purple-50 px-2.5 py-0.5 rounded-full border border-purple-200">
                90 Logged
              </span>
            </div>

            {/* 3 Operator Bar Rows */}
            <div className="pt-6 space-y-4">
              
              {/* U-STR-01 */}
              <div>
                <div className="flex justify-between text-xs font-bold mb-1.5">
                  <span className="text-gray-800">U-STR-01 (Stores Inward Gate)</span>
                  <span className="text-blue-700">15 Txns (16.7%)</span>
                </div>
                <div className="h-5 w-full bg-gray-100 rounded-lg overflow-hidden">
                  <div 
                    style={{ width: isAnimated ? '16.7%' : '0%' }}
                    className="h-full bg-blue-500 rounded-lg transition-all duration-1000 ease-out flex items-center justify-end pr-2"
                  >
                    <span className="text-[10px] font-bold text-white">15</span>
                  </div>
                </div>
              </div>

              {/* U-STR-02 */}
              <div>
                <div className="flex justify-between text-xs font-bold mb-1.5">
                  <span className="text-gray-800">U-STR-02 (Stores Staging &amp; Issues)</span>
                  <span className="text-purple-700">30 Txns (33.3%)</span>
                </div>
                <div className="h-5 w-full bg-gray-100 rounded-lg overflow-hidden">
                  <div 
                    style={{ width: isAnimated ? '33.3%' : '0%' }}
                    className="h-full bg-purple-500 rounded-lg transition-all duration-1000 ease-out flex items-center justify-end pr-2"
                  >
                    <span className="text-[10px] font-bold text-white">30</span>
                  </div>
                </div>
              </div>

              {/* U-PRD-01 */}
              <div>
                <div className="flex justify-between text-xs font-bold mb-1.5">
                  <span className="text-gray-800">U-PRD-01 (Shop Floor Assembly)</span>
                  <span className="text-emerald-700">45 Txns (50.0%)</span>
                </div>
                <div className="h-5 w-full bg-gray-100 rounded-lg overflow-hidden">
                  <div 
                    style={{ width: isAnimated ? '50.0%' : '0%' }}
                    className="h-full bg-emerald-500 rounded-lg transition-all duration-1000 ease-out flex items-center justify-end pr-2"
                  >
                    <span className="text-[10px] font-bold text-white">45</span>
                  </div>
                </div>
              </div>

            </div>
          </div>

          <div className="pt-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500 mt-4">
            <span>Audit trail verified: 0 unauthorized overrides</span>
            <span className="font-bold text-purple-700 hover:underline">View Operator Audit →</span>
          </div>
        </div>

        {/* Card 2: Average Cycle Time (days) - 3 Circular Meters */}
        <div 
          onClick={() => handleCardClick('acc.pending')}
          className="bg-white rounded-[24px] p-6 border border-[#E9EEF4] shadow-2xs cursor-pointer hover:border-purple-300 hover:shadow-md transition-all flex flex-col justify-between group"
        >
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
                  <Clock className="w-5 h-5 stroke-[2.2]" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-[#0F172A]">Average Cycle Time</h3>
                  <p className="text-[11px] text-gray-400">Elapsed turnaround days between ERP stage transitions</p>
                </div>
              </div>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                Target: &lt; 5d
              </span>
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
                      strokeDashoffset={isAnimated ? 180 : 251.2} 
                      strokeLinecap="round" 
                      style={{ transition: 'stroke-dashoffset 1100ms ease-out 100ms' }}
                    />
                  </svg>
                  <div 
                    className="absolute flex flex-col items-center transition-all duration-700"
                    style={{ transform: isAnimated ? 'scale(1)' : 'scale(0.85)', opacity: isAnimated ? 1 : 0 }}
                  >
                    <span className="text-2xl font-black text-gray-900 leading-none">03</span>
                    <span className="text-[10px] text-gray-500 font-bold uppercase mt-0.5">days</span>
                  </div>
                </div>
                <span className="text-xs font-bold text-gray-800 mt-2">Receipt → QC</span>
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
                      strokeDashoffset={isAnimated ? 130 : 251.2} 
                      strokeLinecap="round" 
                      style={{ transition: 'stroke-dashoffset 1100ms ease-out 250ms' }}
                    />
                  </svg>
                  <div 
                    className="absolute flex flex-col items-center transition-all duration-700"
                    style={{ transform: isAnimated ? 'scale(1)' : 'scale(0.85)', opacity: isAnimated ? 1 : 0 }}
                  >
                    <span className="text-2xl font-black text-gray-900 leading-none">06</span>
                    <span className="text-[10px] text-gray-500 font-bold uppercase mt-0.5">days</span>
                  </div>
                </div>
                <span className="text-xs font-bold text-gray-800 mt-2">Receipt → WIP</span>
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
                      strokeDashoffset={isAnimated ? 90 : 251.2} 
                      strokeLinecap="round" 
                      style={{ transition: 'stroke-dashoffset 1100ms ease-out 400ms' }}
                    />
                  </svg>
                  <div 
                    className="absolute flex flex-col items-center transition-all duration-700"
                    style={{ transform: isAnimated ? 'scale(1)' : 'scale(0.85)', opacity: isAnimated ? 1 : 0 }}
                  >
                    <span className="text-2xl font-black text-gray-900 leading-none">09</span>
                    <span className="text-[10px] text-gray-500 font-bold uppercase mt-0.5">days</span>
                  </div>
                </div>
                <span className="text-xs font-bold text-gray-800 mt-2">Receipt → Subcon</span>
              </div>

            </div>
          </div>

          <div className="pt-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500 mt-2">
            <span>Fastest transition: Stores QC clear (2.4 days)</span>
            <span className="font-bold text-purple-700 hover:underline">Inspect SLA Breakdown →</span>
          </div>
        </div>

      </div>

      {/* ============================================================== */}
      {/* 4. BOTTOM ROW: Exceptions by Type (Enlarged Donut) & Trend Line */}
      {/* ============================================================== */}
      <div className="bg-white rounded-[24px] p-6 border border-[#E9EEF4] shadow-2xs">
        <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-[#0F172A]">Exceptions by Type</h3>
              <p className="text-[11px] text-gray-400">Total operational discrepancies across procurement, QC &amp; finance</p>
            </div>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[10px] font-bold border border-rose-200">
            48 Exceptions Active
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Left: Enlarged Donut Chart with 48 Total Exceptions (lg:col-span-5) */}
          <div 
            onClick={() => handleCardClick('acc.exceptions')}
            className="lg:col-span-5 flex flex-col sm:flex-row items-center justify-around gap-6 cursor-pointer group p-3 rounded-2xl hover:bg-purple-50/30 transition-all border border-transparent hover:border-purple-200"
            title="Click to view all 48 Exceptions in audit register"
          >
            {/* Enlarged Donut Chart (w-48 h-48 sm:w-52 sm:h-52) */}
            <div className="relative w-48 h-48 sm:w-52 sm:h-52 flex items-center justify-center flex-shrink-0">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="38" fill="transparent" stroke="#E2E8F0" strokeWidth="14" />
                
                {/* 1. PO approval (16/48 = 33.3%, 79.6) purple */}
                <circle 
                  cx="50" cy="50" r="38" 
                  fill="transparent" 
                  stroke="#8B5CF6" 
                  strokeWidth="14" 
                  strokeDasharray={`${isAnimated ? 79.6 : 0} 238.8`} 
                  strokeDashoffset="0"
                  style={{ transition: 'stroke-dasharray 1000ms ease-out 100ms' }}
                />
                {/* 2. PR approval (12/48 = 25%, 59.7) orange */}
                <circle 
                  cx="50" cy="50" r="38" 
                  fill="transparent" 
                  stroke="#F59E0B" 
                  strokeWidth="14" 
                  strokeDasharray={`${isAnimated ? 59.7 : 0} 238.8`} 
                  strokeDashoffset="-79.6" 
                  style={{ transition: 'stroke-dasharray 1000ms ease-out 300ms' }}
                />
                {/* 3. QC inspection (8/48 = 16.7%, 39.8) green */}
                <circle 
                  cx="50" cy="50" r="38" 
                  fill="transparent" 
                  stroke="#10B981" 
                  strokeWidth="14" 
                  strokeDasharray={`${isAnimated ? 39.8 : 0} 238.8`} 
                  strokeDashoffset="-139.3" 
                  style={{ transition: 'stroke-dasharray 1000ms ease-out 500ms' }}
                />
                {/* 4. Invoice match (4/48 = 8.3%, 19.9) blue */}
                <circle 
                  cx="50" cy="50" r="38" 
                  fill="transparent" 
                  stroke="#3B82F6" 
                  strokeWidth="14" 
                  strokeDasharray={`${isAnimated ? 19.9 : 0} 238.8`} 
                  strokeDashoffset="-179.1" 
                  style={{ transition: 'stroke-dasharray 1000ms ease-out 700ms' }}
                />
              </svg>
              
              {/* Center text with arise animation */}
              <div 
                className="absolute flex flex-col items-center transition-all duration-700"
                style={{ transform: isAnimated ? 'scale(1)' : 'scale(0.85)', opacity: isAnimated ? 1 : 0 }}
              >
                <span className="text-3xl font-black text-gray-900 leading-none">48</span>
                <span className="text-[10px] text-gray-400 font-bold uppercase mt-1">Total Exceptions</span>
                <span className="text-[8.5px] font-bold text-purple-700 bg-purple-50 px-2 py-0.2 rounded-full border border-purple-200 mt-1">
                  PO / PR / QC / Inv
                </span>
              </div>
            </div>

            {/* List with counts */}
            <div className="space-y-2.5 text-xs w-full max-w-[210px]">
              <div className="flex items-center justify-between p-2 rounded-xl bg-blue-50/60 border border-blue-100">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                  <span className="text-gray-800 font-bold">Invoice match</span>
                </div>
                <strong className="text-blue-900 font-mono text-sm">04 (8.3%)</strong>
              </div>
              <div className="flex items-center justify-between p-2 rounded-xl bg-emerald-50/60 border border-emerald-100">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  <span className="text-gray-800 font-bold">QC inspection</span>
                </div>
                <strong className="text-emerald-900 font-mono text-sm">08 (16.7%)</strong>
              </div>
              <div className="flex items-center justify-between p-2 rounded-xl bg-amber-50/60 border border-amber-100">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                  <span className="text-gray-800 font-bold">PR approval</span>
                </div>
                <strong className="text-amber-900 font-mono text-sm">12 (25.0%)</strong>
              </div>
              <div className="flex items-center justify-between p-2 rounded-xl bg-purple-50/60 border border-purple-100">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-purple-500" />
                  <span className="text-gray-800 font-bold">PO approval</span>
                </div>
                <strong className="text-purple-900 font-mono text-sm">16 (33.3%)</strong>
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
                className={`transition-opacity duration-1000 ${isAnimated ? 'opacity-100' : 'opacity-0'}`}
              />

              {/* Line */}
              <polyline
                points="60,120 220,80 380,40 540,5"
                fill="none"
                stroke="#8B5CF6"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="600"
                strokeDashoffset={isAnimated ? 0 : 600}
                style={{ transition: 'stroke-dashoffset 1200ms ease-out 200ms' }}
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
