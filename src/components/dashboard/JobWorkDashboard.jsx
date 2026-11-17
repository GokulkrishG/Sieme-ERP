import React, { useState } from 'react';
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
  Boxes
} from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useDataPopup } from '../../store/useDataPopup';

export const JobWorkDashboard = ({ onOpenScanner, onOpenRoleModal }) => {
  const { openPopup } = useDataPopup();
  const [timeToggle, setTimeToggle] = useState('Half-year');
  const [hoveredSubcon, setHoveredSubcon] = useState(null);

  // Zustand Store Data
  const jobWorkOrders = useErpStore((s) => s.jobWorkOrders || []);
  const vendors = useErpStore((s) => s.vendors || []);

  // Top KPI Data (Image 1)
  const topKpis = [
    {
      title: 'Production Details',
      count: 16,
      sub: '16 orders total',
      pct: 100,
      ringColor: '#8B5CF6',
      trackColor: '#EDE9FE',
      tag: 'production-details'
    },
    {
      title: 'Completed',
      count: 16,
      sub: '· returned and accepted',
      pct: 100,
      ringColor: '#10B981',
      trackColor: '#D1FAE5',
      tag: 'completed'
    },
    {
      title: 'Planned',
      count: 0,
      sub: '· not started',
      pct: 0,
      ringColor: '#F59E0B',
      trackColor: '#FEF3C7',
      tag: 'planned'
    },
    {
      title: 'In Progress',
      count: 0,
      sub: '· with subcontractor',
      pct: 0,
      ringColor: '#3B82F6',
      trackColor: '#DBEAFE',
      tag: 'in-progress'
    }
  ];

  // Work Outside by Stage Data (Image 2)
  const workOutsideData = [
    { name: 'Lakshmi CNC Works', planned: 0, progress: 65, completed: 180, total: 245 },
    { name: 'Sri Venkateswara...', planned: 45, progress: 60, completed: 195, total: 300 },
    { name: 'Anand Heat Treaters', planned: 40, progress: 30, completed: 36, total: 106 }
  ];

  // Material with Subcontractor Graph Data (Image 2)
  const materialSubconData = [
    { partner: 'Sri Venkateswara...', rawCastings: 240, inMachining: 280, readyReturn: 40, total: 560 },
    { partner: 'Lakshmi CNC Works', rawCastings: 210, inMachining: 260, readyReturn: 50, total: 520 },
    { partner: 'Anand Heat Treaters', rawCastings: 80, inMachining: 65, readyReturn: 20, total: 165 }
  ];

  // Open PO with Subcontractor: Clean Text Table / List Row-by-Row (As explicitly requested)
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

  // DC Ageing Breakdown
  const dcAgeingBreakdown = [
    { label: 'On time', desc: 'inside return date', count: 8, color: '#10B981', bg: 'bg-emerald-500' },
    { label: '1-3 days', desc: 'slightly late', count: 3, color: '#F59E0B', bg: 'bg-amber-500' },
    { label: '4-7 days', desc: 'follow up', count: 2, color: '#F97316', bg: 'bg-orange-500' },
    { label: '8+ days', desc: 'escalate now', count: 1, color: '#EF4444', bg: 'bg-rose-500' }
  ];

  return (
    <div className="space-y-4 font-sans select-none pb-6">
      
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
              <h2 className="text-xl font-bold text-[#1F1F1F]">Job Work</h2>
              <span className="text-[10px] font-bold text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                Sample data
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-0.5">
              Subcontractor Operations, DC Tracking &amp; Material Custody
            </p>
            <div className="flex items-center gap-1.5 text-[10.5px] text-gray-400 mt-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Last updated 17 Nov 2026, 11:35:10</span>
            </div>
          </div>
        </div>

        {/* Time Toggles */}
        <div className="flex items-center gap-1.5 bg-[#F4F5F7] p-1 rounded-xl self-start md:self-auto">
          {['Weekly', 'Monthly', 'Half-year', 'Yearly'].map((mode) => (
            <button
              key={mode}
              onClick={() => setTimeToggle(mode)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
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
      {/* TOP KPI STRIP: 4 Cards with Progress Rings (Matching Image 1)  */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {topKpis.map((kpi, idx) => (
          <div
            key={idx}
            onClick={() => openPopup('jw.poPerformance', { status: kpi.title })}
            className="bg-white rounded-[20px] p-5 border border-[#E9EEF4] shadow-2xs hover:shadow-md cursor-pointer transition-all flex items-center justify-between group"
          >
            <div>
              <span className="text-xs font-bold text-gray-600 block line-clamp-1">{kpi.title}</span>
              <div className="mt-2">
                <span className="text-3xl font-extrabold text-[#1A1A1A] tracking-tight">{kpi.count}</span>
                <span className="text-[11px] text-gray-500 block mt-0.5">{kpi.sub}</span>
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
                  strokeDasharray={`${(kpi.pct / 100) * 113.1} 113.1`}
                  strokeDashoffset="0"
                  strokeLinecap="round"
                  className="transition-all duration-700"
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
      {/* 2x3 ANALYTICS GRID (Matching Image 2)                          */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        
        {/* CARD 1: Subcontractor Process Operations & Delivery Challan Pipeline */}
        <div className="bg-white rounded-[24px] p-5 border border-[#E9EEF4] shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#1F1F1F]">Subcontractor Operations</h3>
                <p className="text-[10px] text-gray-400">external machining &amp; DC pipeline</p>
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
                  className="p-2.5 rounded-xl border border-gray-100 hover:border-gray-200 bg-gray-50/40 hover:bg-white transition-all cursor-pointer text-xs"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${op.color}`} />
                      <span className="font-bold text-gray-900">{op.process}</span>
                    </div>
                    <span className="font-extrabold text-[#272727] bg-white px-2 py-0.2 rounded border border-gray-200 text-[10px]">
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
          <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-[10.5px] text-gray-500">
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
          className="bg-white rounded-[24px] p-5 border border-[#E9EEF4] shadow-2xs flex flex-col justify-between cursor-pointer hover:border-indigo-200 transition-all"
        >
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#1F1F1F]">Work Outside</h3>
              <span className="text-[10px] text-gray-400 font-semibold">qty by stage</span>
            </div>

            {/* Stacked Horizontal Bars */}
            <div className="mt-6 space-y-4">
              {workOutsideData.map((item, idx) => {
                const max = 320;
                return (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-bold text-gray-800">{item.name}</span>
                      <span className="text-[10px] font-semibold text-gray-400">{item.total} pcs</span>
                    </div>
                    <div className="h-4 w-full bg-gray-100 rounded-lg overflow-hidden flex">
                      <div style={{ width: `${(item.completed / max) * 100}%` }} className="bg-emerald-500 h-full" title={`Completed: ${item.completed}`} />
                      <div style={{ width: `${(item.progress / max) * 100}%` }} className="bg-orange-500 h-full" title={`Progress: ${item.progress}`} />
                      <div style={{ width: `${(item.planned / max) * 100}%` }} className="bg-blue-500 h-full" title={`Planned: ${item.planned}`} />
                    </div>
                  </div>
                );
              })}

              {/* X-axis scale */}
              <div className="pt-2 border-t border-gray-100 flex justify-between text-[10px] text-gray-400 font-semibold">
                <span>0</span>
                <span>80</span>
                <span>160</span>
                <span>240</span>
                <span>320</span>
              </div>
            </div>
          </div>

          {/* Legend Bottom */}
          <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-600">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
              <span>Planned <strong>85</strong></span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-orange-500" />
              <span>Progress <strong>155</strong></span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span>Completed <strong>411</strong></span>
            </div>
          </div>
        </div>

        {/* CARD 3: Material with Subcontractor (Horizontal Stacked Bar Graph as requested) */}
        <div 
          onClick={() => openPopup('jw.materialWith')}
          className="bg-white rounded-[24px] p-5 border border-[#E9EEF4] shadow-2xs flex flex-col justify-between cursor-pointer hover:border-indigo-200 transition-all"
        >
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#1F1F1F]">Material with Subcontractor</h3>
              <span className="text-[10px] text-gray-400 font-semibold">custody breakdown</span>
            </div>

            {/* Stacked Horizontal Bars */}
            <div className="mt-6 space-y-4">
              {materialSubconData.map((item, idx) => {
                const max = 600;
                return (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-bold text-gray-800">{item.partner}</span>
                      <span className="text-[10px] font-semibold text-gray-400">{item.total} units</span>
                    </div>
                    <div className="h-4 w-full bg-gray-100 rounded-lg overflow-hidden flex">
                      <div style={{ width: `${(item.rawCastings / max) * 100}%` }} className="bg-blue-600 h-full" title={`Raw Castings: ${item.rawCastings}`} />
                      <div style={{ width: `${(item.inMachining / max) * 100}%` }} className="bg-emerald-500 h-full" title={`In Machining: ${item.inMachining}`} />
                      <div style={{ width: `${(item.readyReturn / max) * 100}%` }} className="bg-amber-400 h-full" title={`Ready for Return: ${item.readyReturn}`} />
                    </div>
                  </div>
                );
              })}

              {/* X-axis scale */}
              <div className="pt-2 border-t border-gray-100 flex justify-between text-[10px] text-gray-400 font-semibold">
                <span>0</span>
                <span>150</span>
                <span>300</span>
                <span>450</span>
                <span>600</span>
              </div>
            </div>
          </div>

          {/* Legend Bottom */}
          <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-600">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-blue-600" />
              <span>Raw Castings</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
              <span>In Machining</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-amber-400" />
              <span>Ready for Return</span>
            </div>
          </div>
        </div>

        {/* CARD 4: Open PO with Subcontractor (TEXT ROW-BY-ROW TABLE AS EXPLICITLY REQUESTED) */}
        <div className="bg-white rounded-[24px] p-5 border border-[#E9EEF4] shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#1F1F1F]">Open PO with Subcontractor</h3>
              <span className="text-[10px] text-gray-400 font-semibold">return status</span>
            </div>

            {/* Text Row-by-Row Table */}
            <div className="mt-4 space-y-2">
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

          <div className="pt-2 text-right">
            <span 
              onClick={() => openPopup('jw.poPerformance')}
              className="text-[11px] font-bold text-indigo-600 hover:underline cursor-pointer"
            >
              View all 16 JW POs →
            </span>
          </div>
        </div>

        {/* CARD 5: Committed vs Actual (Planned vs Received Qty Grouped Bars) */}
        <div 
          onClick={() => openPopup('jw.poPerformance')}
          className="bg-white rounded-[24px] p-5 border border-[#E9EEF4] shadow-2xs flex flex-col justify-between cursor-pointer hover:border-indigo-200 transition-all"
        >
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#1F1F1F]">Committed vs Actual</h3>
              <span className="text-[10px] text-gray-400 font-semibold">planned vs received qty</span>
            </div>

            {/* Vertical Grouped Bars */}
            <div className="mt-6 h-40 flex items-end justify-between gap-2 px-1">
              {committedVsActual.map((item, idx) => {
                const max = 160;
                const hPlan = (item.planned / max) * 100;
                const hRec = (item.received / max) * 100;
                return (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                    <div className="flex items-end gap-1 w-full justify-center h-full">
                      <div 
                        style={{ height: `${hPlan}%` }} 
                        className="w-2.5 sm:w-3.5 bg-blue-200 rounded-t-sm"
                        title={`Planned: ${item.planned}`}
                      />
                      <div 
                        style={{ height: `${hRec}%` }} 
                        className="w-2.5 sm:w-3.5 bg-blue-600 rounded-t-sm"
                        title={`Received: ${item.received}`}
                      />
                    </div>
                    <span className="text-[10px] font-semibold text-gray-400 whitespace-nowrap">{item.month}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Legend Bottom */}
          <div className="pt-3 border-t border-gray-100 flex items-center justify-center gap-6 text-xs text-gray-600">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-blue-200" />
              <span>Planned Qty</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-blue-600" />
              <span>Received Qty</span>
            </div>
          </div>
        </div>

        {/* CARD 6: DC Ageing (Overdue Returns Donut) */}
        <div 
          onClick={() => openPopup('jw.dcAgeing')}
          className="bg-white rounded-[24px] p-5 border border-[#E9EEF4] shadow-2xs flex flex-col justify-between cursor-pointer hover:border-indigo-200 transition-all"
        >
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#1F1F1F]">DC Ageing</h3>
              <span className="text-[10px] text-gray-400 font-semibold">overdue returns</span>
            </div>

            {/* Donut Chart */}
            <div className="mt-6 flex flex-col items-center">
              <div className="relative w-36 h-36 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="38" fill="transparent" stroke="#F3F4F6" strokeWidth="14" />
                  {/* On time: 57% (8/14) */}
                  <circle 
                    cx="50" cy="50" r="38" 
                    fill="transparent" 
                    stroke="#10B981" 
                    strokeWidth="14" 
                    strokeDasharray="136.4 238.76" 
                    strokeDashoffset="0"
                  />
                  {/* 1-3 days: 21% (3/14) */}
                  <circle 
                    cx="50" cy="50" r="38" 
                    fill="transparent" 
                    stroke="#F59E0B" 
                    strokeWidth="14" 
                    strokeDasharray="51.2 238.76" 
                    strokeDashoffset="-136.4"
                  />
                  {/* 4-7 days: 14% (2/14) */}
                  <circle 
                    cx="50" cy="50" r="38" 
                    fill="transparent" 
                    stroke="#F97316" 
                    strokeWidth="14" 
                    strokeDasharray="34.1 238.76" 
                    strokeDashoffset="-187.6"
                  />
                  {/* 8+ days: 7% (1/14) */}
                  <circle 
                    cx="50" cy="50" r="38" 
                    fill="transparent" 
                    stroke="#EF4444" 
                    strokeWidth="14" 
                    strokeDasharray="17.0 238.76" 
                    strokeDashoffset="-221.7"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-2xl font-extrabold text-[#1A1A1A]">14</span>
                  <span className="text-[10px] font-semibold text-gray-400">DCs</span>
                </div>
              </div>

              {/* Legend */}
              <div className="mt-4 grid grid-cols-2 gap-2 w-full text-[11px] text-gray-600">
                {dcAgeingBreakdown.map((b, idx) => (
                  <div key={idx} className="flex items-center gap-1.5">
                    <span className={`w-2.5 h-2.5 rounded-full ${b.bg}`} />
                    <span>{b.label} <strong className="text-gray-900">({b.count})</strong></span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
