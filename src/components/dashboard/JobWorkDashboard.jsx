import React, { useState, useEffect } from 'react';
import { 
  Truck, 
  Layers, 
  CheckCircle2, 
  Clock, 
  Calendar, 
  FileText, 
  Download, 
  X, 
  ArrowRight, 
  AlertTriangle,
  Building2,
  ChevronDown,
  Info,
  Check,
  Send,
  Boxes,
  Sparkles,
  TrendingUp
} from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useDataPopup } from '../../store/useDataPopup';

export const JobWorkDashboard = ({ onOpenScanner, onOpenRoleModal }) => {
  const { openPopup } = useDataPopup();
  const [timeToggle, setTimeToggle] = useState('Half-year');
  const [hoveredSubcon, setHoveredSubcon] = useState(null);
  const [isAnimated, setIsAnimated] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsAnimated(true), 80);
    return () => clearTimeout(timer);
  }, []);

  // Top KPI Data
  const topKpis = [
    {
      title: 'Production Details',
      count: 16,
      sub: '16 orders total',
      pct: 100,
      ringColor: '#8B5CF6',
      trackColor: '#EDE9FE',
      tag: 'production-details',
      gradient: 'from-[#F5EEFF] via-[#FAF5FF] to-[#F3E8FF]',
      border: 'border-[#DDD6FE]/80',
      badge: 'bg-purple-100 text-purple-800 border-purple-200'
    },
    {
      title: 'Completed',
      count: 16,
      sub: '· returned and accepted',
      pct: 100,
      ringColor: '#10B981',
      trackColor: '#D1FAE5',
      tag: 'completed',
      gradient: 'from-[#ECFDF5] via-[#F5FCF8] to-[#E6FAF5]',
      border: 'border-[#A7F3D0]/80',
      badge: 'bg-emerald-100 text-emerald-800 border-emerald-200'
    },
    {
      title: 'Planned',
      count: 0,
      sub: '· not started',
      pct: 0,
      ringColor: '#F59E0B',
      trackColor: '#FEF3C7',
      tag: 'planned',
      gradient: 'from-[#FFFBEB] via-[#FFFDF5] to-[#FEF3C7]',
      border: 'border-[#FDE68A]/80',
      badge: 'bg-amber-100 text-amber-800 border-amber-200'
    },
    {
      title: 'In Progress',
      count: 0,
      sub: '· with subcontractor',
      pct: 0,
      ringColor: '#3B82F6',
      trackColor: '#DBEAFE',
      tag: 'in-progress',
      gradient: 'from-[#EFF6FF] via-[#F8FBFE] to-[#E8F3FF]',
      border: 'border-[#BFDBFE]/80',
      badge: 'bg-blue-100 text-blue-800 border-blue-200'
    }
  ];

  // Work Outside by Stage Data
  const workOutsideData = [
    { name: 'Lakshmi CNC Works', planned: 10, progress: 65, completed: 180, total: 255 },
    { name: 'Sri Venkateswara Foundries', planned: 45, progress: 60, completed: 195, total: 300 },
    { name: 'Balaji Precision Works', planned: 25, progress: 45, completed: 80, total: 150 },
    { name: 'Anand Heat Treaters', planned: 40, progress: 30, completed: 36, total: 106 }
  ];

  // Material with Subcontractor Graph Data
  const materialSubconData = [
    { partner: 'Sri Venkateswara Foundries', rawCastings: 240, inMachining: 280, readyReturn: 40, total: 560 },
    { partner: 'Lakshmi CNC Works', rawCastings: 210, inMachining: 260, readyReturn: 50, total: 520 },
    { partner: 'Balaji Precision Works', rawCastings: 90, inMachining: 85, readyReturn: 35, total: 210 },
    { partner: 'Anand Heat Treaters', rawCastings: 80, inMachining: 65, readyReturn: 20, total: 165 }
  ];

  // Open PO with Subcontractor
  const openSubconPOs = [
    {
      poNo: 'JW-PO-2026-042',
      partner: 'Lakshmi CNC Works',
      item: 'CI Impeller 150mm Facing & Dynamic Balance',
      qty: '50 pcs',
      sentDate: '10 Nov 2026',
      targetDate: '18 Nov 2026',
      status: 'In Machining',
      statusColor: 'bg-blue-50 text-blue-700 border-blue-200'
    },
    {
      poNo: 'JW-PO-2026-039',
      partner: 'Sri Venkateswara Foundries',
      item: 'Pump Casing Heavy CI Casting Machining',
      qty: '30 pcs',
      sentDate: '08 Nov 2026',
      targetDate: '17 Nov 2026',
      status: 'Ready for Return',
      statusColor: 'bg-emerald-50 text-emerald-700 border-emerald-200'
    },
    {
      poNo: 'JW-PO-2026-035',
      partner: 'Anand Heat Treaters',
      item: 'SS 410 Shaft Induction Hardening HRC 45',
      qty: '80 pcs',
      sentDate: '12 Nov 2026',
      targetDate: '19 Nov 2026',
      status: 'Quench & Temper',
      statusColor: 'bg-amber-50 text-amber-700 border-amber-200'
    },
    {
      poNo: 'JW-PO-2026-028',
      partner: 'Lakshmi CNC Works',
      item: 'Gunmetal Bush Turning & Grooving',
      qty: '120 pcs',
      sentDate: '05 Nov 2026',
      targetDate: '15 Nov 2026',
      status: 'Overdue 2d',
      statusColor: 'bg-rose-50 text-rose-700 border-rose-200'
    }
  ];

  // Committed vs Actual Monthly Data
  const committedVsActual = [
    { month: 'Jun 26', planned: 45, received: 42 },
    { month: 'Jul 26', planned: 38, received: 38 },
    { month: 'Aug 26', planned: 85, received: 78 },
    { month: 'Sep 26', planned: 45, received: 45 },
    { month: 'Oct 26', planned: 150, received: 125 },
    { month: 'Nov 26', planned: 150, received: 142 }
  ];

  // DC Ageing Breakdown (14 Total DCs)
  const dcAgeingBreakdown = [
    { label: 'On time', desc: 'inside return date', count: 8, pct: '57.1%', color: '#10B981', bg: 'bg-emerald-500', light: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    { label: '1-3 days', desc: 'slightly late', count: 3, pct: '21.4%', color: '#F59E0B', bg: 'bg-amber-500', light: 'bg-amber-50 text-amber-700 border-amber-200' },
    { label: '4-7 days', desc: 'follow up needed', count: 2, pct: '14.3%', color: '#F97316', bg: 'bg-orange-500', light: 'bg-orange-50 text-orange-700 border-orange-200' },
    { label: '8+ days', desc: 'escalate now', count: 1, pct: '7.2%', color: '#EF4444', bg: 'bg-rose-500', light: 'bg-rose-50 text-rose-700 border-rose-200' }
  ];

  return (
    <div className={`space-y-4 font-sans select-none pb-6 px-4 sm:px-6 pt-3 transition-opacity duration-700 ${isAnimated ? 'opacity-100' : 'opacity-0'}`}>
      
      {/* ============================================================== */}
      {/* HEADER: Job Work Title & Controls                              */}
      {/* ============================================================== */}
      <div className="bg-white rounded-[24px] p-4 sm:p-5 border border-[#E9EEF4] shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center shadow-sm flex-shrink-0">
            <Truck className="w-5 h-5 stroke-[2.2]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-[#1F1F1F]">Job Work &amp; Subcontracting Intelligence</h2>
              <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                <Sparkles className="w-2.5 h-2.5" /> 16 Orders Active
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-0.5">
              Outward delivery challans (DCs), material custody reconciliation &amp; subcontractor delivery metrics
            </p>
            <div className="flex items-center gap-1.5 text-[10.5px] text-gray-400 mt-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Real-time shop floor sync · 17 Nov 2026, 11:35:10</span>
            </div>
          </div>
        </div>

        {/* Time Toggles */}
        <div className="flex items-center gap-1.5 bg-[#F4F5F7] p-1 rounded-xl self-start md:self-auto">
          {['Weekly', 'Monthly', 'Half-year', 'Yearly'].map((mode) => (
            <button
              key={mode}
              onClick={() => setTimeToggle(mode)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                timeToggle === mode 
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-xs' 
                  : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* ============================================================== */}
      {/* TOP KPI STRIP: 4 Cards with Progress Rings (Soft Pastel Mix)   */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {topKpis.map((kpi, idx) => (
          <div
            key={idx}
            onClick={() => openPopup('jw.poPerformance', { status: kpi.title })}
            className={`bg-gradient-to-br ${kpi.gradient} rounded-2xl p-4 sm:p-5 border ${kpi.border} shadow-2xs hover:shadow-md cursor-pointer transition-all flex items-center justify-between group`}
            title={`Click to inspect ${kpi.title}`}
          >
            <div>
              <span className="text-xs font-bold text-gray-800 block line-clamp-1">{kpi.title}</span>
              <div className="mt-2">
                <span className="text-3xl font-extrabold text-[#1A1A1A] tracking-tight">{kpi.count}</span>
                <span className="text-[11px] text-gray-600 block mt-0.5">{kpi.sub}</span>
              </div>
            </div>

            {/* Circular Progress Ring */}
            <div className="relative w-14 h-14 flex items-center justify-center flex-shrink-0">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 44 44">
                <circle cx="22" cy="22" r="18" fill="transparent" stroke={kpi.trackColor} strokeWidth="4.5" />
                <circle 
                  cx="22" cy="22" r="18" 
                  fill="transparent" 
                  stroke={kpi.ringColor} 
                  strokeWidth="4.5" 
                  strokeDasharray={`${isAnimated ? (kpi.pct / 100) * 113.1 : 0} 113.1`}
                  strokeDashoffset="0"
                  strokeLinecap="round"
                  style={{ transition: 'stroke-dasharray 1000ms ease-out 200ms' }}
                />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-[10.5px] font-bold text-gray-800">
                {kpi.pct}%
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* ============================================================== */}
      {/* 2x3 ANALYTICS GRID (Aligned, Perfectly Balanced Heights)        */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        
        {/* CARD 1: Subcontractor Process Operations & Delivery Challan Pipeline */}
        <div className="bg-white rounded-[24px] p-5 sm:p-6 border border-[#E9EEF4] shadow-2xs flex flex-col justify-between hover:shadow-md transition-all">
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-gray-100">
              <div>
                <h3 className="text-sm font-bold text-[#1F1F1F]">Subcontractor Operations</h3>
                <p className="text-[10px] text-gray-400">External machining &amp; DC pipeline</p>
              </div>
              <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-100">
                16 Active Batches
              </span>
            </div>

            {/* Subcontractor Machining Breakdown */}
            <div className="mt-4 space-y-2.5">
              {[
                { process: 'Dynamic Balancing', item: 'CI Impeller 150mm & 160mm', orders: 5, units: 140, partner: 'Lakshmi CNC', color: 'bg-indigo-500' },
                { process: 'Hard Chrome Plating', item: 'SS 410 Shafts 28mm', orders: 4, units: 95, partner: 'Anand Heat', color: 'bg-emerald-500' },
                { process: 'Heavy Casing Boring', item: 'Casing Heavy Castings', orders: 4, units: 60, partner: 'Sri Venkateswara', color: 'bg-blue-500' },
                { process: 'Induction Hardening', item: 'Motor Rotors & Sleeves', orders: 3, units: 85, partner: 'Anand Heat', color: 'bg-amber-500' }
              ].map((op, idx) => (
                <div 
                  key={idx}
                  onClick={() => openPopup('jw.poPerformance', { process: op.process, partner: op.partner })}
                  className="p-2.5 rounded-xl border border-gray-100 hover:border-indigo-200 bg-gray-50/50 hover:bg-white transition-all cursor-pointer text-xs"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${op.color}`} />
                      <span className="font-bold text-gray-900">{op.process}</span>
                    </div>
                    <span className="font-extrabold text-[#272727] bg-white px-2 py-0.5 rounded border border-gray-200 text-[10px]">
                      {op.orders} orders ({op.units} pcs)
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[10.5px] text-gray-500 mt-1 pl-4">
                    <span className="truncate">{op.item}</span>
                    <span className="font-semibold text-gray-700 flex-shrink-0">{op.partner}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Delivery Challan Status Footer */}
          <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-[10.5px] text-gray-500 mt-3">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>16 DCs Reconciled</span>
            </span>
            <span 
              onClick={() => openPopup('jw.dcAgeing')}
              className="font-semibold text-indigo-600 hover:underline cursor-pointer"
            >
              View DC Tracker →
            </span>
          </div>
        </div>

        {/* CARD 2: Work Outside (Horizontal Stacked Bar Chart) */}
        <div 
          onClick={() => openPopup('jw.materialWith')}
          className="bg-white rounded-[24px] p-5 sm:p-6 border border-[#E9EEF4] shadow-2xs flex flex-col justify-between cursor-pointer hover:border-indigo-200 hover:shadow-md transition-all group min-h-[380px]"
        >
          <div className="flex-1 flex flex-col justify-between">
            <div className="flex items-center justify-between pb-2 border-b border-gray-100">
              <div>
                <h3 className="text-sm font-bold text-[#1F1F1F]">Work Outside</h3>
                <p className="text-[10px] text-gray-400">Quantity dispatched by stage</p>
              </div>
              <span className="text-[10px] font-bold text-gray-700 bg-gray-100 px-2.5 py-0.5 rounded-full border border-gray-200">
                811 Units Total
              </span>
            </div>

            {/* Stacked Horizontal Bars */}
            <div className="my-auto py-3 space-y-3.5">
              {workOutsideData.map((item, idx) => {
                const max = 320;
                return (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-bold text-gray-800">{item.name}</span>
                      <span className="text-[10.5px] font-bold text-gray-600">{item.total} pcs</span>
                    </div>
                    <div className="h-5 w-full bg-gray-100 rounded-full overflow-hidden flex gap-0.5 p-0.5">
                      <div 
                        style={{ width: isAnimated ? `${(item.completed / max) * 100}%` : '0%' }} 
                        className="bg-gradient-to-r from-emerald-500 to-teal-500 h-full rounded-l-full transition-all duration-1000 ease-out" 
                        title={`Completed: ${item.completed}`} 
                      />
                      <div 
                        style={{ width: isAnimated ? `${(item.progress / max) * 100}%` : '0%' }} 
                        className="bg-gradient-to-r from-amber-400 to-orange-500 h-full transition-all duration-1000 ease-out" 
                        title={`Progress: ${item.progress}`} 
                      />
                      <div 
                        style={{ width: isAnimated ? `${(item.planned / max) * 100}%` : '0%' }} 
                        className="bg-gradient-to-r from-blue-500 to-indigo-600 h-full rounded-r-full transition-all duration-1000 ease-out" 
                        title={`Planned: ${item.planned}`} 
                      />
                    </div>
                  </div>
                );
              })}

              {/* X-axis scale */}
              <div className="pt-2 border-t border-gray-100 flex justify-between text-[10px] text-gray-400 font-semibold px-1">
                <span>0</span>
                <span>80</span>
                <span>160</span>
                <span>240</span>
                <span>320 pcs</span>
              </div>
            </div>
          </div>

          {/* Legend Bottom */}
          <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-600 mt-2">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
              <span>Planned <strong>120</strong></span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-orange-500" />
              <span>Progress <strong>200</strong></span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span>Done <strong>491</strong></span>
            </div>
          </div>
        </div>

        {/* CARD 3: Material with Subcontractor (Horizontal Stacked Bar Graph) */}
        <div 
          onClick={() => openPopup('jw.materialWith')}
          className="bg-white rounded-[24px] p-5 sm:p-6 border border-[#E9EEF4] shadow-2xs flex flex-col justify-between cursor-pointer hover:border-indigo-200 hover:shadow-md transition-all group min-h-[380px]"
        >
          <div className="flex-1 flex flex-col justify-between">
            <div className="flex items-center justify-between pb-2 border-b border-gray-100">
              <div>
                <h3 className="text-sm font-bold text-[#1F1F1F]">Material with Subcontractor</h3>
                <p className="text-[10px] text-gray-400">Custody breakdown &amp; material status</p>
              </div>
              <span className="text-[10px] font-bold text-gray-700 bg-gray-100 px-2.5 py-0.5 rounded-full border border-gray-200">
                1,455 Units In Custody
              </span>
            </div>

            {/* Stacked Horizontal Bars */}
            <div className="my-auto py-3 space-y-3.5">
              {materialSubconData.map((item, idx) => {
                const max = 600;
                return (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-bold text-gray-800">{item.partner}</span>
                      <span className="text-[10.5px] font-bold text-gray-600">{item.total} units</span>
                    </div>
                    <div className="h-5 w-full bg-gray-100 rounded-full overflow-hidden flex gap-0.5 p-0.5">
                      <div 
                        style={{ width: isAnimated ? `${(item.rawCastings / max) * 100}%` : '0%' }} 
                        className="bg-gradient-to-r from-blue-500 to-indigo-600 h-full rounded-l-full transition-all duration-1000 ease-out" 
                        title={`Raw Castings: ${item.rawCastings}`} 
                      />
                      <div 
                        style={{ width: isAnimated ? `${(item.inMachining / max) * 100}%` : '0%' }} 
                        className="bg-gradient-to-r from-emerald-500 to-teal-500 h-full transition-all duration-1000 ease-out" 
                        title={`In Machining: ${item.inMachining}`} 
                      />
                      <div 
                        style={{ width: isAnimated ? `${(item.readyReturn / max) * 100}%` : '0%' }} 
                        className="bg-gradient-to-r from-amber-400 to-amber-500 h-full rounded-r-full transition-all duration-1000 ease-out" 
                        title={`Ready for Return: ${item.readyReturn}`} 
                      />
                    </div>
                  </div>
                );
              })}

              {/* X-axis scale */}
              <div className="pt-2 border-t border-gray-100 flex justify-between text-[10px] text-gray-400 font-semibold px-1">
                <span>0</span>
                <span>150</span>
                <span>300</span>
                <span>450</span>
                <span>600 units</span>
              </div>
            </div>
          </div>

          {/* Legend Bottom */}
          <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-600 mt-2">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
              <span>Raw (620)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span>Machining (690)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
              <span>Return (145)</span>
            </div>
          </div>
        </div>

        {/* CARD 4: Open PO with Subcontractor */}
        <div className="bg-white rounded-[24px] p-5 sm:p-6 border border-[#E9EEF4] shadow-2xs flex flex-col justify-between hover:shadow-md transition-all">
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-gray-100">
              <div>
                <h3 className="text-sm font-bold text-[#1F1F1F]">Open PO with Subcontractor</h3>
                <p className="text-[10px] text-gray-400">Active outward work orders &amp; status</p>
              </div>
              <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-100">
                4 Orders Pending
              </span>
            </div>

            {/* Text Row-by-Row Table */}
            <div className="mt-3.5 space-y-2">
              {openSubconPOs.map((po, idx) => (
                <div 
                  key={idx}
                  onClick={() => openPopup('jw.poPerformance', { poNo: po.poNo, partner: po.partner })}
                  className="p-2.5 rounded-xl border border-gray-100 hover:border-indigo-200 bg-gray-50/50 hover:bg-white transition-all cursor-pointer flex flex-col gap-1 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-gray-900">{po.poNo}</span>
                    <span className={`text-[9.5px] font-bold px-2 py-0.5 rounded-full border ${po.statusColor}`}>
                      {po.status}
                    </span>
                  </div>
                  <div className="text-[11px] text-gray-600 truncate">
                    <strong className="text-gray-800">{po.partner}:</strong> {po.item}
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-gray-400 pt-0.5">
                    <span>Qty: <strong className="text-gray-700">{po.qty}</strong></span>
                    <span>Due: <strong className="text-gray-700">{po.targetDate}</strong></span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-2 text-right mt-2 border-t border-gray-100">
            <span 
              onClick={() => openPopup('jw.poPerformance')}
              className="text-[11px] font-bold text-indigo-600 hover:underline cursor-pointer"
            >
              View all 16 JW POs →
            </span>
          </div>
        </div>

        {/* CARD 5: Committed vs Actual (Enlarged, Grid Lines & Clean Alignment) */}
        <div 
          onClick={() => openPopup('jw.poPerformance')}
          className="bg-white rounded-[24px] p-5 sm:p-6 border border-[#E9EEF4] shadow-2xs flex flex-col justify-between cursor-pointer hover:border-indigo-200 hover:shadow-md transition-all group min-h-[380px]"
          title="Click to view Committed vs Actual PO performance"
        >
          <div className="flex-1 flex flex-col justify-between">
            <div className="flex items-center justify-between pb-2 border-b border-gray-100">
              <div>
                <h3 className="text-sm font-bold text-[#1F1F1F]">Committed vs Actual</h3>
                <p className="text-[10px] text-gray-400">Monthly planned vs received quantity</p>
              </div>
              <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">
                93.4% Fulfillment
              </span>
            </div>

            {/* Vertical Grouped Bars with Reference Grid Lines (Enlarged to h-64 to fill layout) */}
            <div className="my-auto py-2 relative h-64 flex flex-col justify-between">
              
              {/* Horizontal Reference Lines */}
              <div className="absolute inset-x-0 inset-y-4 flex flex-col justify-between pointer-events-none opacity-40">
                {[150, 100, 50, 0].map((val) => (
                  <div key={val} className="w-full flex items-center gap-2">
                    <span className="text-[8.5px] font-mono text-gray-400 w-5 text-right">{val}</span>
                    <div className="h-[1px] flex-1 bg-gray-200" />
                  </div>
                ))}
              </div>

              {/* Bars Row */}
              <div className="relative z-10 h-full flex items-end justify-between gap-2 px-2 sm:px-4">
                {committedVsActual.map((item, idx) => {
                  const max = 160;
                  const hPlan = (item.planned / max) * 100;
                  const hRec = (item.received / max) * 100;
                  return (
                    <div key={idx} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group/bar">
                      
                      {/* Value badges hover */}
                      <div className="text-[8.5px] font-bold text-blue-900 bg-blue-50 px-1 py-0.5 rounded border border-blue-100 opacity-80 group-hover/bar:opacity-100 transition-opacity whitespace-nowrap shadow-2xs">
                        {item.received}/{item.planned}
                      </div>

                      {/* Grouped Bar Pair */}
                      <div className="flex items-end gap-1.5 w-full justify-center h-[175px] sm:h-[190px]">
                        {/* Planned Bar */}
                        <div 
                          style={{ height: isAnimated ? `${hPlan}%` : '0%' }} 
                          className="w-3.5 sm:w-4.5 bg-gradient-to-t from-blue-200 to-blue-300 rounded-t-md transition-all duration-1000 ease-out shadow-2xs"
                          title={`Planned: ${item.planned}`}
                        />
                        {/* Received Bar */}
                        <div 
                          style={{ height: isAnimated ? `${hRec}%` : '0%' }} 
                          className="w-3.5 sm:w-4.5 bg-gradient-to-t from-blue-600 to-indigo-600 rounded-t-md transition-all duration-1000 ease-out shadow-2xs"
                          title={`Received: ${item.received}`}
                        />
                      </div>
                      <span className="text-[10px] font-bold text-gray-700 whitespace-nowrap pt-1">{item.month}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Legend Bottom */}
          <div className="pt-3 border-t border-gray-100 flex items-center justify-center gap-6 text-xs text-gray-600 mt-2">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-blue-300" />
              <span className="font-semibold">Planned Qty</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-blue-600" />
              <span className="font-semibold">Received Qty</span>
            </div>
          </div>
        </div>

        {/* CARD 6: DC Ageing (Enlarged Donut Chart & Rich Breakdown) */}
        <div 
          onClick={() => openPopup('jw.dcAgeing')}
          className="bg-white rounded-[24px] p-5 sm:p-6 border border-[#E9EEF4] shadow-2xs flex flex-col justify-between cursor-pointer hover:border-indigo-200 hover:shadow-md transition-all group min-h-[380px]"
          title="Click to view Delivery Challan Ageing Register"
        >
          <div className="flex-1 flex flex-col justify-between">
            <div className="flex items-center justify-between pb-2 border-b border-gray-100">
              <div>
                <h3 className="text-sm font-bold text-[#1F1F1F]">DC Ageing &amp; Returns</h3>
                <p className="text-[10px] text-gray-400">Overdue returns vs expected turnaround</p>
              </div>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-100">
                14 DCs Audited
              </span>
            </div>

            {/* Enlarged Donut Chart & Visual Breakdown */}
            <div className="my-auto py-2 flex flex-col items-center">
              <div className="relative w-48 h-48 sm:w-52 sm:h-52 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="38" fill="transparent" stroke="#F3F4F6" strokeWidth="13" />
                  
                  {/* On time: 57.1% (Circumference = 238.76, 57.1% = 136.4) */}
                  <circle 
                    cx="50" cy="50" r="38" 
                    fill="transparent" 
                    stroke="#10B981" 
                    strokeWidth="13" 
                    strokeDasharray={`${isAnimated ? 136.4 : 0} 238.76`} 
                    strokeDashoffset="0"
                    style={{ transition: 'stroke-dasharray 1000ms ease-out 100ms' }}
                  />
                  {/* 1-3 days: 21.4% (51.2) offset -136.4 */}
                  <circle 
                    cx="50" cy="50" r="38" 
                    fill="transparent" 
                    stroke="#F59E0B" 
                    strokeWidth="13" 
                    strokeDasharray={`${isAnimated ? 51.2 : 0} 238.76`} 
                    strokeDashoffset="-136.4"
                    style={{ transition: 'stroke-dasharray 1000ms ease-out 300ms' }}
                  />
                  {/* 4-7 days: 14.3% (34.1) offset -187.6 */}
                  <circle 
                    cx="50" cy="50" r="38" 
                    fill="transparent" 
                    stroke="#F97316" 
                    strokeWidth="13" 
                    strokeDasharray={`${isAnimated ? 34.1 : 0} 238.76`} 
                    strokeDashoffset="-187.6"
                    style={{ transition: 'stroke-dasharray 1000ms ease-out 500ms' }}
                  />
                  {/* 8+ days: 7.2% (17.0) offset -221.7 */}
                  <circle 
                    cx="50" cy="50" r="38" 
                    fill="transparent" 
                    stroke="#EF4444" 
                    strokeWidth="13" 
                    strokeDasharray={`${isAnimated ? 17.0 : 0} 238.76`} 
                    strokeDashoffset="-221.7"
                    style={{ transition: 'stroke-dasharray 1000ms ease-out 700ms' }}
                  />
                </svg>

                {/* Center Badge with arise transition */}
                <div 
                  className="absolute inset-0 flex flex-col items-center justify-center text-center transition-all duration-700"
                  style={{ transform: isAnimated ? 'scale(1)' : 'scale(0.85)', opacity: isAnimated ? 1 : 0 }}
                >
                  <span className="text-3xl font-black text-[#1A1A1A] tracking-tight">14</span>
                  <span className="text-[9.5px] font-bold text-gray-500 uppercase tracking-wider">Total DCs</span>
                  <span className="text-[8.5px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 mt-0.5">
                    8 On-Time
                  </span>
                </div>
              </div>

              {/* 2-Column Grid Legend with Counts */}
              <div className="mt-3 grid grid-cols-2 gap-2.5 w-full text-[11px] text-gray-700">
                {dcAgeingBreakdown.map((b, idx) => (
                  <div key={idx} className={`flex items-center justify-between p-2 rounded-xl border ${b.light} shadow-2xs`}>
                    <div className="flex items-center gap-1.5">
                      <span className={`w-2.5 h-2.5 rounded-full ${b.bg}`} />
                      <span className="font-bold text-xs">{b.label}</span>
                    </div>
                    <span className="font-extrabold text-xs">
                      {b.count} <span className="font-normal text-[10px] text-gray-500">({b.pct})</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500 mt-2">
            <span>Only 1 DC &gt; 8 days overdue</span>
            <span className="font-bold text-indigo-600 hover:underline">Inspect Ageing Register →</span>
          </div>
        </div>

      </div>

    </div>
  );
};
