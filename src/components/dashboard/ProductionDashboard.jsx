import React, { useState } from 'react';
import { 
  Factory, 
  Layers, 
  CheckCircle2, 
  PlayCircle, 
  Calendar, 
  Clock, 
  Box, 
  Coins, 
  ArrowRight, 
  ChevronDown, 
  Download, 
  X, 
  TrendingUp, 
  AlertTriangle, 
  Check, 
  Database, 
  Cloud, 
  Info, 
  Users, 
  ShieldAlert,
  Cpu
} from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useDataPopup } from '../../store/useDataPopup';

export const ProductionDashboard = ({ onOpenScanner, onOpenRoleModal }) => {
  const { openPopup } = useDataPopup();
  const [timeToggle, setTimeToggle] = useState('Half-year'); // 'Weekly' | 'Monthly' | 'Half-year' | 'Yearly'
  const [hoveredDelay, setHoveredDelay] = useState(null);
  const [selectedPoint, setSelectedPoint] = useState(null);

  // Zustand Store
  const productionOrders = useErpStore((s) => s.productionOrders || []);
  const bomList = useErpStore((s) => s.bom || []);
  const items = useErpStore((s) => s.items || []);

  // Dynamic KPI Stats (matching Image 3)
  const totalOrders = 10;
  const completedOrders = 4;
  const completedPct = 40;
  const inProgressOrders = 3;
  const inProgressPct = 30;
  const plannedOrders = 3;
  const plannedPct = 30;

  // Delayed Production Orders
  const delayedOrders = [
    { id: 'PO-PRD-0448', pumpModel: 'KORVA-SUB-75 High Head', delayedDays: 2, targetDate: '14 Nov 2026', operator: 'Suresh Kumar', bottleneck: 'Awaiting Impeller Dynamic Balancing', stage: 'WIP Assembly' },
    { id: 'PO-PRD-0422', pumpModel: 'KORVA-SPL-100 Self-Priming', delayedDays: 11, targetDate: '05 Nov 2026', operator: 'Rajesh Sharma', bottleneck: 'Subcontractor Hard Chrome Plating Delay', stage: 'Machining / Job Work' },
    { id: 'PO-PRD-0435', pumpModel: 'KORVA-MONO-50 Monobloc', delayedDays: 6, targetDate: '10 Nov 2026', operator: 'Karthik V', bottleneck: 'Motor Winding Insulation Test Failure', stage: 'Electrical Testing' },
    { id: 'PO-PRD-0443', pumpModel: 'KORVA-IND-200 Heavy Duty', delayedDays: 3, targetDate: '13 Nov 2026', operator: 'Arun Prakash', bottleneck: 'Mechanical Seal Viton Shortage', stage: 'Final Casing Fitment' }
  ];

  // In-Progress / Breakdown
  const orderBreakdown = [
    { 
      status: 'Completed', 
      desc: 'assembled and closed', 
      count: 4, 
      pct: 40, 
      color: '#10B981', 
      bg: 'bg-emerald-500', 
      text: 'text-emerald-700',
      items: [
        { id: 'PO-PRD-0415', model: 'KORVA-MONO-25', qty: 25, completedAt: '12 Nov 2026', passedQC: '100%' },
        { id: 'PO-PRD-0418', model: 'KORVA-SUB-50', qty: 15, completedAt: '13 Nov 2026', passedQC: '100%' },
        { id: 'PO-PRD-0420', model: 'KORVA-SPL-50', qty: 10, completedAt: '14 Nov 2026', passedQC: '100%' },
        { id: 'PO-PRD-0421', model: 'KORVA-IND-100', qty: 8, completedAt: '15 Nov 2026', passedQC: '100%' }
      ]
    },
    { 
      status: 'Planned', 
      desc: 'not started yet', 
      count: 3, 
      pct: 30, 
      color: '#F59E0B', 
      bg: 'bg-amber-500', 
      text: 'text-amber-700',
      items: [
        { id: 'PO-PRD-0450', model: 'KORVA-SUB-100', qty: 20, scheduled: '18 Nov 2026', kitsReady: 'Yes' },
        { id: 'PO-PRD-0451', model: 'KORVA-SPL-75', qty: 12, scheduled: '20 Nov 2026', kitsReady: 'Pending BOM Issue' },
        { id: 'PO-PRD-0452', model: 'KORVA-MONO-10', qty: 30, scheduled: '22 Nov 2026', kitsReady: 'Yes' }
      ]
    },
    { 
      status: 'In Progress', 
      desc: 'on the shop floor', 
      count: 3, 
      pct: 30, 
      color: '#3B82F6', 
      bg: 'bg-blue-500', 
      text: 'text-blue-700',
      items: [
        { id: 'PO-PRD-0430', model: 'KORVA-SUB-75', qty: 10, stage: 'Rotor Balancing', operator: 'Mahesh B' },
        { id: 'PO-PRD-0438', model: 'KORVA-SPL-100', qty: 14, stage: 'Casing Machining', operator: 'Venkatesh R' },
        { id: 'PO-PRD-0440', model: 'KORVA-IND-150', qty: 6, stage: 'Hydrostatic Pressure Test', operator: 'Pravin S' }
      ]
    }
  ];

  // WIP Value Trend Points
  const wipData = [
    { month: 'Aug 26', value: 7.40, label: 'Rs 7.40 L', unitsInWip: 48 },
    { month: 'Sep 26', value: 9.85, label: 'Rs 9.85 L', unitsInWip: 64 },
    { month: 'Nov 26', value: 12.60, label: 'Rs 12.60 L', unitsInWip: 82 }
  ];

  return (
    <div className="space-y-4 font-sans select-none pb-6 px-4 sm:px-6 pt-3">
      
      {/* ============================================================== */}
      {/* TOP COMMAND SUB-HEADER (Matching Image 1)                      */}
      {/* ============================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-2 gap-2 flex-shrink-0 border-b border-[#EAEAEA]">
        <div>
          <div className="flex items-center gap-1.5 text-[10.5px] font-bold text-gray-400 uppercase tracking-wider">
            <span>Workspaces</span>
            <span>&gt;</span>
            <span className="text-gray-600">Production</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-[#1F1F1F] tracking-tight mt-0.5">
            Production Command Center &amp; Floor Loading
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Work-in-progress valuation, assembly schedules &amp; bottleneck tracking
          </p>
          <div className="inline-flex items-center gap-1.5 mt-2 px-3 py-1 rounded-full bg-[#1F1F1F] text-white text-[11px] font-bold shadow-xs">
            <span>Production Dashboard</span>
          </div>
        </div>

        <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-purple-600" />
              Good afternoon, Sieme! 23 Nov 2026, 03:20:05 pm
            </span>
            <span>·</span>
            <span className="font-semibold text-gray-700">Administrator</span>
            <span className="text-gray-400">Sieme Korva Master Admin</span>
          </div>
          <div className="flex items-center gap-2 mt-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-gray-200 text-xs font-semibold text-gray-700 shadow-2xs">
              <Calendar className="w-3.5 h-3.5 text-gray-400" />
              <span>23 Nov 2026</span>
            </div>
            <button className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white hover:bg-gray-50 border border-gray-200 text-xs font-bold text-gray-700 shadow-2xs transition-all cursor-pointer">
              <Download className="w-3.5 h-3.5 text-gray-500" />
              <span>Download Report</span>
            </button>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* HEADER SECTION (Matching Image 1 Card)                         */}
      {/* ============================================================== */}
      <div className="bg-white rounded-[24px] p-4 sm:p-5 border border-[#E9EEF4] shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center shadow-sm flex-shrink-0">
            <Factory className="w-5 h-5 stroke-[2.2]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-[#1F1F1F]">Production</h2>
              <span className="text-[10px] font-bold text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                Sample data
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[10.5px] text-gray-400 mt-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Last updated 16 Nov 2026, 15:29:26</span>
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
      {/* ROW 1: 4 TOP KPI CARDS (Matching Image 3 Top Row)              */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: Production Orders */}
        <div 
          onClick={() => openPopup('prod.wip')}
          className="bg-white rounded-[20px] p-5 border border-[#E9EEF4] shadow-2xs relative overflow-hidden cursor-pointer hover:shadow-md transition-all group"
        >
          <div className="absolute -bottom-8 -right-8 w-32 h-32 bg-purple-100 rounded-full blur-2xl opacity-70 group-hover:opacity-100 transition-opacity pointer-events-none" />
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center shadow-xs">
              <Layers className="w-5 h-5 stroke-[2.2]" />
            </div>
            <span className="text-xs font-bold text-gray-600">Production Orders</span>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-[#1A1A1A] tracking-tight">{totalOrders}</span>
            <span className="text-[11px] font-semibold text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-100">
              Active Batch
            </span>
          </div>
        </div>

        {/* Card 2: Completed */}
        <div 
          onClick={() => openPopup('prod.wip', { status: 'Completed' })}
          className="bg-white rounded-[20px] p-5 border border-[#E9EEF4] shadow-2xs relative overflow-hidden cursor-pointer hover:shadow-md transition-all group"
        >
          <div className="absolute -bottom-8 -right-8 w-32 h-32 bg-emerald-100 rounded-full blur-2xl opacity-70 group-hover:opacity-100 transition-opacity pointer-events-none" />
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-xs">
              <CheckCircle2 className="w-5 h-5 stroke-[2.2]" />
            </div>
            <span className="text-xs font-bold text-gray-600">Completed</span>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-[#1A1A1A] tracking-tight">{completedOrders}</span>
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
              {completedPct}%
            </span>
          </div>
        </div>

        {/* Card 3: In Progress */}
        <div 
          onClick={() => openPopup('prod.wip', { status: 'In Progress' })}
          className="bg-white rounded-[20px] p-5 border border-[#E9EEF4] shadow-2xs relative overflow-hidden cursor-pointer hover:shadow-md transition-all group"
        >
          <div className="absolute -bottom-8 -right-8 w-32 h-32 bg-blue-100 rounded-full blur-2xl opacity-70 group-hover:opacity-100 transition-opacity pointer-events-none" />
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-500 text-white flex items-center justify-center shadow-xs">
              <PlayCircle className="w-5 h-5 stroke-[2.2]" />
            </div>
            <span className="text-xs font-bold text-gray-600">In Progress</span>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-[#1A1A1A] tracking-tight">{inProgressOrders}</span>
            <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">
              {inProgressPct}%
            </span>
          </div>
        </div>

        {/* Card 4: Planned */}
        <div 
          onClick={() => openPopup('prod.wip', { status: 'Planned' })}
          className="bg-white rounded-[20px] p-5 border border-[#E9EEF4] shadow-2xs relative overflow-hidden cursor-pointer hover:shadow-md transition-all group"
        >
          <div className="absolute -bottom-8 -right-8 w-32 h-32 bg-amber-100 rounded-full blur-2xl opacity-70 group-hover:opacity-100 transition-opacity pointer-events-none" />
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-amber-500 text-white flex items-center justify-center shadow-xs">
              <Calendar className="w-5 h-5 stroke-[2.2]" />
            </div>
            <span className="text-xs font-bold text-gray-600">Planned</span>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-[#1A1A1A] tracking-tight">{plannedOrders}</span>
            <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-100">
              {plannedPct}%
            </span>
          </div>
        </div>

      </div>

      {/* ============================================================== */}
      {/* ROW 2: PRODUCTION IN PROGRESS & PRODUCTION DELAYED              */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        
        {/* Card Left: Production in Progress (Donut Chart) */}
        <div className="bg-white rounded-[24px] p-5 border border-[#E9EEF4] shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center">
                <Layers className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#1F1F1F]">Production in Progress</h3>
                <p className="text-[11px] text-gray-400">Order Status</p>
              </div>
            </div>

            {/* Donut Chart & Legend */}
            <div className="mt-6 flex flex-col sm:flex-row items-center justify-around gap-6">
              
              {/* Circular Donut Diagram */}
              <div className="relative w-44 h-44 flex items-center justify-center flex-shrink-0">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  {/* Background Track */}
                  <circle cx="50" cy="50" r="38" fill="transparent" stroke="#F3F4F6" strokeWidth="14" />
                  
                  {/* Completed: 40% (Circumference = 2 * PI * 38 = 238.76) */}
                  <circle 
                    cx="50" cy="50" r="38" 
                    fill="transparent" 
                    stroke="#10B981" 
                    strokeWidth="14"
                    strokeDasharray="95.5 238.76" 
                    strokeDashoffset="0"
                    className="transition-all duration-700 hover:opacity-80 cursor-pointer"
                    onClick={() => openPopup('prod.wip', { status: 'Completed' })}
                  />

                  {/* Planned: 30% */}
                  <circle 
                    cx="50" cy="50" r="38" 
                    fill="transparent" 
                    stroke="#F59E0B" 
                    strokeWidth="14"
                    strokeDasharray="71.6 238.76" 
                    strokeDashoffset="-95.5"
                    className="transition-all duration-700 hover:opacity-80 cursor-pointer"
                    onClick={() => openPopup('prod.wip', { status: 'Planned' })}
                  />

                  {/* In Progress: 30% */}
                  <circle 
                    cx="50" cy="50" r="38" 
                    fill="transparent" 
                    stroke="#3B82F6" 
                    strokeWidth="14"
                    strokeDasharray="71.6 238.76" 
                    strokeDashoffset="-167.1"
                    className="transition-all duration-700 hover:opacity-80 cursor-pointer"
                    onClick={() => openPopup('prod.wip', { status: 'In Progress' })}
                  />
                </svg>

                {/* Center Badge */}
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                  <Factory className="w-5 h-5 text-gray-400 mb-0.5" />
                  <span className="text-xl font-extrabold text-[#1A1A1A] leading-tight">10</span>
                  <span className="text-[10px] font-semibold text-gray-400">Orders</span>
                </div>
              </div>

              {/* Legend with interactive rows */}
              <div className="space-y-3 w-full sm:w-auto">
                {orderBreakdown.map((item) => (
                  <div 
                    key={item.status}
                    onClick={() => openPopup('prod.wip', { status: item.status })}
                    className="flex items-center justify-between sm:justify-start gap-4 p-2 rounded-xl hover:bg-gray-50 cursor-pointer transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${item.bg}`} />
                      <div>
                        <p className="text-xs font-bold text-[#1F1F1F]">{item.status}</p>
                        <p className="text-[10.5px] text-gray-400">· {item.desc}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-right">
                      <span className="text-xs font-extrabold text-[#1A1A1A]">{item.count}</span>
                      <span className="text-[10px] font-bold text-gray-400">{item.pct}%</span>
                    </div>
                  </div>
                ))}
              </div>

            </div>
          </div>
        </div>

        {/* Card Right: Production Delayed (Horizontal Bars) */}
        <div className="bg-white rounded-[24px] p-5 border border-[#E9EEF4] shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#1F1F1F]">Production Delayed</h3>
                <p className="text-[11px] text-gray-400">Order delay in days vs scheduled delivery</p>
              </div>
            </div>

            {/* Horizontal Bar Chart */}
            <div className="mt-6 space-y-4">
              {delayedOrders.map((order) => {
                const maxDays = 12;
                const widthPercent = (order.delayedDays / maxDays) * 100;
                return (
                  <div 
                    key={order.id}
                    onMouseEnter={() => setHoveredDelay(order)}
                    onMouseLeave={() => setHoveredDelay(null)}
                    onClick={() => openPopup('prod.wip', { orderId: order.id, model: order.pumpModel })}
                    className="group cursor-pointer"
                  >
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-bold text-[#333] group-hover:text-rose-600 transition-colors">
                        {order.id}
                      </span>
                      <span className="text-[11px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full">
                        {order.delayedDays} {order.delayedDays === 1 ? 'day' : 'days'}
                      </span>
                    </div>
                    
                    {/* Bar track */}
                    <div className="h-6 w-full bg-gray-50 rounded-lg overflow-hidden relative flex items-center">
                      <div 
                        className="h-full bg-gradient-to-r from-rose-200 via-rose-300 to-rose-400 rounded-lg transition-all duration-700 group-hover:from-rose-400 group-hover:to-rose-500 flex items-center justify-end pr-2.5"
                        style={{ width: `${Math.max(widthPercent, 8)}%` }}
                      >
                        <span className="text-[11px] font-extrabold text-rose-900 drop-shadow-2xs">
                          {order.delayedDays}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* X-axis scale (0, 3, 6, 9, 12) */}
              <div className="pt-2 border-t border-gray-100 flex justify-between text-[10px] font-semibold text-gray-400 px-1">
                <span>0</span>
                <span>3</span>
                <span>6</span>
                <span>9</span>
                <span>12</span>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* ============================================================== */}
      {/* ROW 3: MATERIAL SHORTAGES & WIP VALUE TREND                     */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        
        {/* Card Left: Material Shortages (Shortage vs Rejected) */}
        <div className="bg-white rounded-[24px] p-5 border border-[#E9EEF4] shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center">
                <Box className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#1F1F1F]">Material Shortages</h3>
                <p className="text-[11px] text-gray-400">Shortage vs Rejected</p>
              </div>
            </div>

            {/* Empty-State Clean Indicator (Matching Image 3) */}
            <div 
              onClick={() => openPopup('prod.shortages')}
              className="py-12 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-gray-50/50 rounded-2xl transition-colors"
            >
              <div className="relative mb-3">
                <div className="w-14 h-14 rounded-2xl border-2 border-dashed border-gray-200 flex items-center justify-center text-gray-300">
                  <Box className="w-7 h-7" />
                </div>
                <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-xs">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </div>
              </div>
              <h4 className="text-sm font-bold text-[#1A1A1A]">No records in this range</h4>
              <p className="text-xs text-gray-400 mt-0.5">Orders <span className="font-bold text-gray-700">0</span></p>
            </div>
          </div>

          {/* Legend Bottom */}
          <div className="pt-3 border-t border-gray-100 flex items-center gap-6 text-xs text-gray-500">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-sm bg-rose-300" />
              <span>Shortage</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-sm bg-purple-400" />
              <span>Quality rejects</span>
            </div>
          </div>
        </div>

        {/* Card Right: WIP Value Trend */}
        <div className="bg-white rounded-[24px] p-5 border border-[#E9EEF4] shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-cyan-50 text-cyan-600 flex items-center justify-center">
                  <Coins className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#1F1F1F]">WIP Value Trend</h3>
                  <p className="text-[11px] text-gray-400">Total manufacturing value in progress on the floor</p>
                </div>
              </div>
              
              {/* Badge: +70.3% vs Aug 26 */}
              <div 
                onClick={() => openPopup('prod.wip')}
                className="flex items-center gap-1 text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full text-xs font-bold cursor-pointer hover:bg-emerald-100 transition-colors"
              >
                <TrendingUp className="w-3 h-3" />
                <span>+70.3%</span>
                <span className="text-[10px] text-gray-400 font-normal">vs Aug 26</span>
              </div>
            </div>

            {/* SVG Trend Line Chart with Shaded Area */}
            <div className="mt-6 relative h-48 w-full flex items-end">
              <svg className="w-full h-full overflow-visible" viewBox="0 0 500 180" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="wipGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.02" />
                  </linearGradient>
                </defs>

                {/* Horizontal Grid lines (0, 2.5, 5.0, 7.5, 10.0, 12.5, 15.0) */}
                {[0, 25, 50, 75, 100, 125, 150].map((val) => {
                  const y = 170 - (val / 150) * 150;
                  return (
                    <line 
                      key={val} 
                      x1="40" y1={y} x2="490" y2={y} 
                      stroke="#F3F4F6" 
                      strokeWidth="1" 
                    />
                  );
                })}

                {/* Shaded Area */}
                {/* Aug 26 (x=80, y=96), Sep 26 (x=260, y=71.5), Nov 26 (x=450, y=44) */}
                <path 
                  d="M 80,170 L 80,96 L 260,71.5 L 450,44 L 450,170 Z" 
                  fill="url(#wipGradient)" 
                />

                {/* Blue Line */}
                <path 
                  d="M 80,96 L 260,71.5 L 450,44" 
                  fill="none" 
                  stroke="#3B82F6" 
                  strokeWidth="3.5" 
                  strokeLinecap="round"
                />

                {/* Point 1: Aug 26 (Rs 7.40 L) */}
                <circle 
                  cx="80" cy="96" r="5" 
                  fill="#FFFFFF" stroke="#3B82F6" strokeWidth="3" 
                  className="cursor-pointer hover:r-7 transition-all"
                  onClick={() => openPopup('prod.wip', { month: 'Aug 26' })}
                />

                {/* Point 2: Sep 26 (Rs 9.85 L) */}
                <circle 
                  cx="260" cy="71.5" r="5" 
                  fill="#FFFFFF" stroke="#3B82F6" strokeWidth="3" 
                  className="cursor-pointer hover:r-7 transition-all"
                  onClick={() => openPopup('prod.wip', { month: 'Sep 26' })}
                />

                {/* Point 3: Nov 26 (Rs 12.60 L) */}
                <circle 
                  cx="450" cy="44" r="5" 
                  fill="#FFFFFF" stroke="#3B82F6" strokeWidth="3" 
                  className="cursor-pointer hover:r-7 transition-all"
                  onClick={() => openPopup('prod.wip', { month: 'Nov 26' })}
                />
              </svg>

              {/* Data Value Tags positioned above points */}
              <div className="absolute left-[54px] top-[46px] bg-blue-600 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-xs pointer-events-none">
                Rs 7.40 L
              </div>
              <div className="absolute left-[225px] top-[26px] bg-blue-600 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-xs pointer-events-none">
                Rs 9.85 L
              </div>
              <div className="absolute right-[22px] top-[2px] bg-blue-600 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-xs pointer-events-none">
                Rs 12.60 L
              </div>
            </div>

            {/* X-axis Labels */}
            <div className="flex justify-between text-xs font-bold text-gray-500 px-12 pt-2 border-t border-gray-100">
              <span>Aug 26</span>
              <span>Sep 26</span>
              <span>Nov 26</span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
