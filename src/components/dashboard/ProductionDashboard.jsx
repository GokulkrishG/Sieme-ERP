import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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
  Cpu,
  Sparkles
} from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useDataPopup } from '../../store/useDataPopup';

export const ProductionDashboard = ({ onOpenScanner, onOpenRoleModal }) => {
  const { openPopup } = useDataPopup();
  const navigate = useNavigate();
  const [timeToggle, setTimeToggle] = useState('Half-year'); // 'Weekly' | 'Monthly' | 'Half-year' | 'Yearly'
  const [hoveredDelay, setHoveredDelay] = useState(null);
  const [selectedPoint, setSelectedPoint] = useState(null);
  const [isAnimated, setIsAnimated] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsAnimated(true), 80);
    return () => clearTimeout(timer);
  }, []);

  // Dynamic KPI Stats (10 orders total: 4 Completed, 3 In Progress, 3 Planned)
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
      lightBg: 'bg-emerald-50/70',
      border: 'border-emerald-200/80',
      items: [
        { id: 'PO-PRD-0415', model: 'KORVA-MONO-25', qty: 25, completedAt: '12 Nov 2026', passedQC: '100%' },
        { id: 'PO-PRD-0418', model: 'KORVA-SUB-50', qty: 15, completedAt: '13 Nov 2026', passedQC: '100%' },
        { id: 'PO-PRD-0420', model: 'KORVA-SPL-50', qty: 10, completedAt: '14 Nov 2026', passedQC: '100%' },
        { id: 'PO-PRD-0421', model: 'KORVA-IND-100', qty: 8, completedAt: '15 Nov 2026', passedQC: '100%' }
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
      lightBg: 'bg-blue-50/70',
      border: 'border-blue-200/80',
      items: [
        { id: 'PO-PRD-0430', model: 'KORVA-SUB-75', qty: 10, stage: 'Rotor Balancing', operator: 'Mahesh B' },
        { id: 'PO-PRD-0438', model: 'KORVA-SPL-100', qty: 14, stage: 'Casing Machining', operator: 'Venkatesh R' },
        { id: 'PO-PRD-0440', model: 'KORVA-IND-150', qty: 6, stage: 'Hydrostatic Pressure Test', operator: 'Pravin S' }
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
      lightBg: 'bg-amber-50/70',
      border: 'border-amber-200/80',
      items: [
        { id: 'PO-PRD-0450', model: 'KORVA-SUB-100', qty: 20, scheduled: '18 Nov 2026', kitsReady: 'Yes' },
        { id: 'PO-PRD-0451', model: 'KORVA-SPL-75', qty: 12, scheduled: '20 Nov 2026', kitsReady: 'Pending BOM Issue' },
        { id: 'PO-PRD-0452', model: 'KORVA-MONO-10', qty: 30, scheduled: '22 Nov 2026', kitsReady: 'Yes' }
      ]
    }
  ];

  // Active Material Shortages vs QC Rejections (populated telemetry replacing zero empty state)
  const activeShortages = [
    { code: 'FT-1530-CAS', name: 'Impeller Casing FG260', shortage: 27, rejects: 8, stock: 18, required: 45, max: 45, severity: 'Critical' },
    { code: 'FT-1530-MOT', name: '3HP Copper Stator Assembly', shortage: 16, rejects: 3, stock: 14, required: 30, max: 45, severity: 'High' },
    { code: 'SH-100-SS', name: 'SS410 Precision Ground Shaft', shortage: 12, rejects: 6, stock: 28, required: 40, max: 45, severity: 'Medium' },
    { code: 'HEX-M8-30', name: 'SS304 Hex Flange Bolts M8', shortage: 75, rejects: 25, stock: 175, required: 250, max: 250, severity: 'High' },
    { code: 'FT-1530-SEAL', name: 'Viton Mechanical Seal 32mm', shortage: 13, rejects: 4, stock: 22, required: 35, max: 45, severity: 'Critical' }
  ];

  // WIP Value Trend Points
  const wipData = [
    { month: 'Aug 26', value: 7.40, label: '₹7.40 L', unitsInWip: 48 },
    { month: 'Sep 26', value: 9.85, label: '₹9.85 L', unitsInWip: 64 },
    { month: 'Nov 26', value: 12.60, label: '₹12.60 L', unitsInWip: 82 }
  ];

  return (
    <div className={`space-y-4 font-sans select-none pb-6 px-4 sm:px-6 pt-3 transition-opacity duration-700 ${isAnimated ? 'opacity-100' : 'opacity-0'}`}>
      
      {/* ============================================================== */}
      {/* TOP COMMAND SUB-HEADER                                         */}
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
      {/* HEADER SECTION WITH TIME TOGGLES                               */}
      {/* ============================================================== */}
      <div className="bg-white rounded-[24px] p-4 sm:p-5 border border-[#E9EEF4] shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center shadow-sm flex-shrink-0">
            <Factory className="w-5 h-5 stroke-[2.2]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-[#1F1F1F]">Production Intelligence</h2>
              <span className="text-[10px] font-bold text-purple-700 bg-purple-50 border border-purple-200 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                <Sparkles className="w-2.5 h-2.5" /> 10 Active Orders
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[10.5px] text-gray-400 mt-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Shop floor live sync active · 16 Nov 2026, 15:29:26</span>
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
      {/* ROW 1: 4 TOP KPI CARDS (Soft Pastel Mix & Smooth Transitions)   */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: Production Orders (Soft Lilac/Violet) */}
        <div 
          onClick={() => openPopup('prod.wip')}
          className="bg-gradient-to-br from-[#F5EEFF] via-[#FAF5FF] to-[#F3E8FF] rounded-2xl p-4 sm:p-5 border border-[#DDD6FE]/80 shadow-2xs hover:shadow-md hover:border-purple-400 transition-all flex flex-col justify-between cursor-pointer group relative overflow-hidden"
          title="Click to view all 10 Production Orders in WIP"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-purple-100/90 text-purple-700 flex items-center justify-center border border-purple-200 shadow-2xs">
                <Layers className="w-5 h-5 stroke-[2.2]" />
              </div>
              <div>
                <span className="text-xs font-bold text-purple-900 block">Production Orders</span>
                <span className="text-[10px] text-purple-600 font-medium">All active batches</span>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-purple-300 group-hover:text-purple-600 group-hover:translate-x-0.5 transition-all" />
          </div>

          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-[#1A1A1A] tracking-tight">{totalOrders}</span>
            <span className="text-[11px] font-bold text-purple-700 bg-purple-100/80 px-2.5 py-0.5 rounded-full border border-purple-200">
              10 Orders Active
            </span>
          </div>

          <div className="text-[10.5px] text-purple-800 font-medium pt-2 mt-2 border-t border-purple-200/60 flex items-center justify-between">
            <span>4 Done · 3 WIP · 3 Planned</span>
            <span className="font-bold underline text-purple-700">View 10 orders →</span>
          </div>
        </div>

        {/* Card 2: Completed (Soft Mint/Emerald) */}
        <div 
          onClick={() => openPopup('prod.wip', { status: 'Completed' })}
          className="bg-gradient-to-br from-[#ECFDF5] via-[#F5FCF8] to-[#E6FAF5] rounded-2xl p-4 sm:p-5 border border-[#A7F3D0]/80 shadow-2xs hover:shadow-md hover:border-emerald-400 transition-all flex flex-col justify-between cursor-pointer group relative overflow-hidden"
          title="Click to view 4 Completed Production Orders"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-100/90 text-emerald-700 flex items-center justify-center border border-emerald-200 shadow-2xs">
                <CheckCircle2 className="w-5 h-5 stroke-[2.2]" />
              </div>
              <div>
                <span className="text-xs font-bold text-emerald-900 block">Completed</span>
                <span className="text-[10px] text-emerald-600 font-medium">Assembled &amp; QC Passed</span>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-emerald-300 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all" />
          </div>

          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-[#1A1A1A] tracking-tight">{completedOrders}</span>
            <span className="text-xs font-bold text-emerald-700 bg-emerald-100/80 px-2.5 py-0.5 rounded-full border border-emerald-200">
              {completedPct}% of total
            </span>
          </div>

          <div className="text-[10.5px] text-emerald-800 font-medium pt-2 mt-2 border-t border-emerald-200/60 flex items-center justify-between">
            <span>58 Units stamped</span>
            <span className="font-bold underline text-emerald-700">View 4 orders →</span>
          </div>
        </div>

        {/* Card 3: In Progress (Soft Sky/Azure) */}
        <div 
          onClick={() => openPopup('prod.wip', { status: 'In Progress' })}
          className="bg-gradient-to-br from-[#EFF6FF] via-[#F8FBFE] to-[#E8F3FF] rounded-2xl p-4 sm:p-5 border border-[#BFDBFE]/80 shadow-2xs hover:shadow-md hover:border-blue-400 transition-all flex flex-col justify-between cursor-pointer group relative overflow-hidden"
          title="Click to view 3 In-Progress Orders on floor"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-blue-100/90 text-blue-700 flex items-center justify-center border border-blue-200 shadow-2xs">
                <PlayCircle className="w-5 h-5 stroke-[2.2]" />
              </div>
              <div>
                <span className="text-xs font-bold text-blue-900 block">In Progress</span>
                <span className="text-[10px] text-blue-600 font-medium">On shop floor lines</span>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-blue-300 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" />
          </div>

          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-[#1A1A1A] tracking-tight">{inProgressOrders}</span>
            <span className="text-xs font-bold text-blue-700 bg-blue-100/80 px-2.5 py-0.5 rounded-full border border-blue-200">
              {inProgressPct}% active
            </span>
          </div>

          <div className="text-[10.5px] text-blue-800 font-medium pt-2 mt-2 border-t border-blue-200/60 flex items-center justify-between">
            <span>30 Units in assembly</span>
            <span className="font-bold underline text-blue-700">View 3 orders →</span>
          </div>
        </div>

        {/* Card 4: Planned (Soft Amber/Peach) */}
        <div 
          onClick={() => openPopup('prod.wip', { status: 'Planned' })}
          className="bg-gradient-to-br from-[#FFFBEB] via-[#FFFDF5] to-[#FEF3C7] rounded-2xl p-4 sm:p-5 border border-[#FDE68A]/80 shadow-2xs hover:shadow-md hover:border-amber-400 transition-all flex flex-col justify-between cursor-pointer group relative overflow-hidden"
          title="Click to view 3 Planned Production Orders"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-amber-100/90 text-amber-700 flex items-center justify-center border border-amber-200 shadow-2xs">
                <Calendar className="w-5 h-5 stroke-[2.2]" />
              </div>
              <div>
                <span className="text-xs font-bold text-amber-900 block">Planned</span>
                <span className="text-[10px] text-amber-600 font-medium">Scheduled &amp; BOM Staged</span>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-amber-300 group-hover:text-amber-600 group-hover:translate-x-0.5 transition-all" />
          </div>

          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-[#1A1A1A] tracking-tight">{plannedOrders}</span>
            <span className="text-xs font-bold text-amber-700 bg-amber-100/80 px-2.5 py-0.5 rounded-full border border-amber-200">
              {plannedPct}% queued
            </span>
          </div>

          <div className="text-[10.5px] text-amber-800 font-medium pt-2 mt-2 border-t border-amber-200/60 flex items-center justify-between">
            <span>62 Units scheduled</span>
            <span className="font-bold underline text-amber-700">View 3 orders →</span>
          </div>
        </div>

      </div>

      {/* ============================================================== */}
      {/* ROW 2: ENLARGED PRODUCTION IN PROGRESS DONUT + DELAYED ORDERS  */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        
        {/* Card Left: Production in Progress (Enlarged Donut Chart: 7 cols) */}
        <div 
          onClick={() => openPopup('prod.wip')}
          className="lg:col-span-7 bg-white rounded-[24px] p-5 sm:p-6 border border-[#E9EEF4] shadow-2xs hover:shadow-md hover:border-purple-300 transition-all flex flex-col justify-between cursor-pointer group"
          title="Click to inspect all 10 production orders in WIP"
        >
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-gray-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-[#1F1F1F]">Production in Progress</h3>
                  <p className="text-[11px] text-gray-400">Order Status Breakdown &amp; Active Floor Loading</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 text-[10px] font-bold border border-purple-200">
                  10 Orders Total
                </span>
                <ArrowRight className="w-4 h-4 text-purple-300 group-hover:text-purple-600 group-hover:translate-x-0.5 transition-all" />
              </div>
            </div>

            {/* Enlarged Donut & Legend Container Fully Occupying Layout */}
            <div className="mt-5 flex flex-col md:flex-row items-center justify-between gap-6 sm:gap-8 flex-1">
              
              {/* Circular Donut Diagram (Expanded to w-64 h-64 sm:w-72 sm:h-72 lg:w-80 lg:h-80) */}
              <div className="relative w-64 h-64 sm:w-72 sm:h-72 lg:w-80 lg:h-80 flex items-center justify-center flex-shrink-0">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  {/* Background Track */}
                  <circle cx="50" cy="50" r="37" fill="transparent" stroke="#F3F4F6" strokeWidth="16" />
                  
                  {/* Completed: 40% (Circumference = 2 * PI * 37 = 232.48, 40% = 93.0) */}
                  <circle 
                    cx="50" cy="50" r="37" 
                    fill="transparent" 
                    stroke="#10B981" 
                    strokeWidth="16"
                    strokeDasharray={`${isAnimated ? 93.0 : 0} 232.48`}
                    strokeDashoffset="0"
                    style={{ transition: 'stroke-dasharray 1000ms ease-out 100ms' }}
                    className="hover:opacity-85 cursor-pointer"
                    onClick={(e) => { e.stopPropagation(); openPopup('prod.wip', { status: 'Completed' }); }}
                  />

                  {/* Planned: 30% (69.7) offset -93.0 */}
                  <circle 
                    cx="50" cy="50" r="37" 
                    fill="transparent" 
                    stroke="#F59E0B" 
                    strokeWidth="16"
                    strokeDasharray={`${isAnimated ? 69.7 : 0} 232.48`}
                    strokeDashoffset="-93.0"
                    style={{ transition: 'stroke-dasharray 1000ms ease-out 300ms' }}
                    className="hover:opacity-85 cursor-pointer"
                    onClick={(e) => { e.stopPropagation(); openPopup('prod.wip', { status: 'Planned' }); }}
                  />

                  {/* In Progress: 30% (69.7) offset -162.7 */}
                  <circle 
                    cx="50" cy="50" r="37" 
                    fill="transparent" 
                    stroke="#3B82F6" 
                    strokeWidth="16"
                    strokeDasharray={`${isAnimated ? 69.7 : 0} 232.48`}
                    strokeDashoffset="-162.7"
                    style={{ transition: 'stroke-dasharray 1000ms ease-out 500ms' }}
                    className="hover:opacity-85 cursor-pointer"
                    onClick={(e) => { e.stopPropagation(); openPopup('prod.wip', { status: 'In Progress' }); }}
                  />
                </svg>

                {/* Center Badge with arise transition */}
                <div 
                  className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none transition-all duration-700"
                  style={{ transform: isAnimated ? 'scale(1)' : 'scale(0.85)', opacity: isAnimated ? 1 : 0 }}
                >
                  <Factory className="w-6 h-6 text-indigo-600 mb-1" />
                  <span className="text-4xl sm:text-5xl font-black text-[#1A1A1A] leading-tight tracking-tight">10</span>
                  <span className="text-xs font-bold text-gray-500 uppercase tracking-wider mt-0.5">Total Orders</span>
                  <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100/90 px-3 py-0.5 rounded-full mt-1.5 border border-emerald-300">
                    4 Done · 3 WIP · 3 Planned
                  </span>
                </div>
              </div>

              {/* Legend with Interactive Rows Fully Spanning the Space */}
              <div className="space-y-3.5 w-full flex-1">
                {orderBreakdown.map((item) => (
                  <div 
                    key={item.status}
                    onClick={(e) => { e.stopPropagation(); openPopup('prod.wip', { status: item.status }); }}
                    className={`p-3.5 sm:p-4 rounded-2xl ${item.lightBg} border ${item.border} hover:shadow-xs cursor-pointer transition-all`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <span className={`w-3.5 h-3.5 rounded-full ${item.bg}`} />
                        <div>
                          <p className="text-xs sm:text-sm font-bold text-[#1F1F1F]">{item.status}</p>
                          <p className="text-[10.5px] text-gray-500">{item.desc}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-base sm:text-lg font-black text-[#1A1A1A]">{item.count}</span>
                        <span className="text-xs font-bold text-gray-500 ml-1.5">({item.pct}%)</span>
                      </div>
                    </div>
                    {/* Visual mini progress track */}
                    <div className="mt-2.5 h-2 w-full bg-gray-200/60 rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${item.bg} rounded-full transition-all duration-1000 ease-out`}
                        style={{ width: isAnimated ? `${item.pct}%` : '0%' }}
                      />
                    </div>
                  </div>
                ))}
              </div>

            </div>
          </div>

          <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500 mt-4">
            <span>Click any section or row to open full 10-order table</span>
            <span className="font-bold text-purple-700 hover:underline">Inspect 10 Orders →</span>
          </div>
        </div>

        {/* Card Right: Production Delayed (Horizontal Bars: 5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-[24px] p-5 sm:p-6 border border-[#E9EEF4] shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-gray-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-[#1F1F1F]">Production Delayed</h3>
                  <p className="text-[11px] text-gray-400">Order delay in days vs scheduled delivery</p>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[10px] font-bold border border-rose-200">
                4 Bottlenecks
              </span>
            </div>

            {/* Horizontal Bar Chart with Smooth Entrance Transitions */}
            <div className="mt-5 space-y-3.5">
              {delayedOrders.map((order) => {
                const maxDays = 12;
                const widthPercent = (order.delayedDays / maxDays) * 100;
                return (
                  <div 
                    key={order.id}
                    onMouseEnter={() => setHoveredDelay(order)}
                    onMouseLeave={() => setHoveredDelay(null)}
                    onClick={() => openPopup('prod.wip', { orderId: order.id, model: order.pumpModel })}
                    className="group cursor-pointer p-2 rounded-xl hover:bg-rose-50/50 transition-all border border-transparent hover:border-rose-100"
                  >
                    <div className="flex items-center justify-between text-xs mb-1">
                      <div>
                        <span className="font-bold text-[#333] group-hover:text-rose-600 transition-colors">
                          {order.id}
                        </span>
                        <span className="text-[10px] text-gray-400 ml-1.5">· {order.pumpModel}</span>
                      </div>
                      <span className="text-[11px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-100">
                        {order.delayedDays} {order.delayedDays === 1 ? 'day' : 'days'} late
                      </span>
                    </div>
                    
                    {/* Bar track */}
                    <div className="h-5 w-full bg-gray-100 rounded-lg overflow-hidden relative flex items-center">
                      <div 
                        className="h-full bg-gradient-to-r from-rose-300 via-rose-400 to-rose-500 rounded-lg transition-all duration-1000 ease-out flex items-center justify-end pr-2"
                        style={{ width: isAnimated ? `${Math.max(widthPercent, 12)}%` : '0%' }}
                      >
                        <span className="text-[10px] font-extrabold text-white drop-shadow-2xs">
                          {order.delayedDays}d
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* X-axis scale (0, 3, 6, 9, 12) */}
              <div className="pt-2 border-t border-gray-100 flex justify-between text-[10px] font-semibold text-gray-400 px-2">
                <span>0 Days</span>
                <span>3 Days</span>
                <span>6 Days</span>
                <span>9 Days</span>
                <span>12+ Days</span>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500 mt-2">
            <span>Primary Bottleneck: Dynamic balancing &amp; plating</span>
            <span 
              onClick={() => openPopup('prod.wip')}
              className="font-bold text-rose-600 hover:underline cursor-pointer"
            >
              Resolve Delays →
            </span>
          </div>
        </div>

      </div>

      {/* ============================================================== */}
      {/* ROW 3: MATERIAL SHORTAGES & WIP VALUE TREND                     */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        
        {/* Card Left: Material Shortages (Populated Telemetry - Shortage vs Rejected) */}
        <div 
          onClick={() => openPopup('prod.shortages')}
          className="bg-white rounded-[24px] p-5 sm:p-6 border border-[#E9EEF4] shadow-2xs hover:shadow-md hover:border-rose-300 transition-all flex flex-col justify-between cursor-pointer group"
          title="Click to inspect all material shortages and quality reject telemetry"
        >
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-gray-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center">
                  <Box className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-[#1F1F1F]">Material Shortages &amp; Rejection Impact</h3>
                  <p className="text-[11px] text-gray-400">Shop Floor Component Shortage vs QC Rejections</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[10px] font-bold border border-rose-200">
                  5 Items Gating Assembly
                </span>
                <ArrowRight className="w-4 h-4 text-rose-300 group-hover:text-rose-600 group-hover:translate-x-0.5 transition-all" />
              </div>
            </div>

            {/* Rich Telemetry Rows comparing Shortage (Rose) vs Quality Rejections (Purple) */}
            <div className="mt-4 space-y-3">
              {activeShortages.map((item, idx) => {
                const shortagePct = (item.shortage / item.max) * 100;
                const rejectPct = (item.rejects / item.max) * 100;
                return (
                  <div 
                    key={idx}
                    className="p-2.5 rounded-xl bg-gray-50/70 hover:bg-rose-50/50 border border-gray-200/60 hover:border-rose-200 transition-all"
                  >
                    <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-gray-900">{item.code}</span>
                        <span className="text-[11px] text-gray-500 font-normal">{item.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-[9.5px] font-bold px-2 py-0.5 rounded-full border ${
                          item.severity === 'Critical' 
                            ? 'bg-rose-100 text-rose-700 border-rose-200' 
                            : item.severity === 'High' 
                              ? 'bg-amber-100 text-amber-700 border-amber-200' 
                              : 'bg-blue-100 text-blue-700 border-blue-200'
                        }`}>
                          {item.severity}
                        </span>
                        <span className="text-[11px] font-extrabold text-gray-800">
                          Stock: {item.stock}/{item.required}
                        </span>
                      </div>
                    </div>

                    {/* Stacked comparison bar: Shortage (Rose) & Rejections (Purple) */}
                    <div className="h-3 w-full bg-gray-200 rounded-full overflow-hidden flex gap-0.5">
                      <div 
                        className="h-full bg-gradient-to-r from-rose-400 to-rose-500 rounded-l-full transition-all duration-1000 ease-out"
                        style={{ width: isAnimated ? `${shortagePct}%` : '0%' }}
                        title={`Shortage: ${item.shortage} pcs`}
                      />
                      <div 
                        className="h-full bg-gradient-to-r from-purple-400 to-purple-500 rounded-r-full transition-all duration-1000 ease-out"
                        style={{ width: isAnimated ? `${rejectPct}%` : '0%' }}
                        title={`QC Rejections: ${item.rejects} pcs`}
                      />
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-gray-500 mt-1">
                      <span className="text-rose-600 font-bold">Shortage: -{item.shortage} pcs</span>
                      <span className="text-purple-600 font-bold">QC Rejects: {item.rejects} pcs</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Legend Bottom */}
          <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500 mt-4">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm bg-rose-500" />
                <span className="font-semibold text-gray-700">Shortage Qty</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm bg-purple-500" />
                <span className="font-semibold text-gray-700">Quality Rejects</span>
              </div>
            </div>
            <span className="font-bold text-rose-700 hover:underline">View 5 Shortage Details →</span>
          </div>
        </div>

        {/* Card Right: WIP Value Trend */}
        <div 
          onClick={() => openPopup('prod.wip')}
          className="bg-white rounded-[24px] p-5 sm:p-6 border border-[#E9EEF4] shadow-2xs hover:shadow-md hover:border-cyan-300 transition-all flex flex-col justify-between cursor-pointer group"
          title="Click to view WIP valuation breakdown"
        >
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-gray-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-cyan-100 text-cyan-700 flex items-center justify-center">
                  <Coins className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-[#1F1F1F]">WIP Value Trend</h3>
                  <p className="text-[11px] text-gray-400">Total manufacturing value in progress on the floor</p>
                </div>
              </div>
              
              {/* Badge: +70.3% vs Aug 26 */}
              <div className="flex items-center gap-1 text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full text-xs font-bold">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>+70.3%</span>
                <span className="text-[10px] text-gray-400 font-normal">vs Aug 26</span>
              </div>
            </div>

            {/* Hero Valuation Figure & Growth Metric */}
            <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <span className="text-3xl sm:text-4xl font-black text-[#0F172A] font-mono tracking-tight">
                  ₹12,60,000
                </span>
                <span className="text-xs font-semibold text-gray-500 block mt-0.5">
                  Current Manufacturing Value in Floor Circulation (82 Units in WIP)
                </span>
              </div>
              <div className="text-right">
                <span className="text-xs font-bold text-gray-400 block uppercase tracking-wider">Aug vs Nov 26</span>
                <span className="text-sm font-black text-emerald-600">+₹5,20,000 Value Added</span>
              </div>
            </div>

            {/* SVG Trend Line Chart with Shaded Area Fully Occupying Layout */}
            <div className="mt-5 relative h-60 sm:h-64 w-full flex items-end">
              <svg className="w-full h-full overflow-visible" viewBox="0 0 500 220" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="wipGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.02" />
                  </linearGradient>
                </defs>

                {/* Horizontal Grid lines (0, 2.5, 5.0, 7.5, 10.0, 12.5, 15.0 Lakhs) */}
                {[0, 30, 60, 90, 120, 150].map((val) => {
                  const y = 200 - (val / 150) * 180;
                  return (
                    <g key={val}>
                      <line 
                        x1="40" y1={y} x2="490" y2={y} 
                        stroke="#F1F5F9" 
                        strokeWidth="1.2" 
                      />
                      <text x="32" y={y + 3} fontSize="9" fill="#94A3B8" textAnchor="end" fontFamily="monospace">
                        ₹{(val / 10).toFixed(1)}L
                      </text>
                    </g>
                  );
                })}

                {/* Shaded Area */}
                <path 
                  d="M 80,200 L 80,120 L 260,86 L 450,42 L 450,200 Z" 
                  fill="url(#wipGradient)" 
                  className={`transition-opacity duration-1000 ${isAnimated ? 'opacity-100' : 'opacity-0'}`}
                />

                {/* Blue Line */}
                <path 
                  d="M 80,120 L 260,86 L 450,42" 
                  fill="none" 
                  stroke="#2563EB" 
                  strokeWidth="4" 
                  strokeLinecap="round"
                  strokeDasharray="600"
                  strokeDashoffset={isAnimated ? 0 : 600}
                  style={{ transition: 'stroke-dashoffset 1200ms ease-out 200ms' }}
                />

                {/* Point 1: Aug 26 (Rs 7.40 L) */}
                <circle 
                  cx="80" cy="120" r="6" 
                  fill="#FFFFFF" stroke="#2563EB" strokeWidth="3.5" 
                  className="cursor-pointer hover:r-8 transition-all"
                />

                {/* Point 2: Sep 26 (Rs 9.85 L) */}
                <circle 
                  cx="260" cy="86" r="6" 
                  fill="#FFFFFF" stroke="#2563EB" strokeWidth="3.5" 
                  className="cursor-pointer hover:r-8 transition-all"
                />

                {/* Point 3: Nov 26 (Rs 12.60 L) */}
                <circle 
                  cx="450" cy="42" r="7" 
                  fill="#FFFFFF" stroke="#1D4ED8" strokeWidth="4" 
                  className="cursor-pointer hover:r-9 transition-all"
                />
              </svg>

              {/* Data Value Tags positioned above points with Enhanced Prominence */}
              <div 
                className="absolute left-[54px] top-[74px] bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-bold font-mono px-2.5 py-1 rounded-full shadow-md pointer-events-none transition-all duration-700"
                style={{ opacity: isAnimated ? 1 : 0, transform: isAnimated ? 'translateY(0)' : 'translateY(6px)' }}
              >
                ₹7.40 Lakhs
              </div>
              <div 
                className="absolute left-[220px] top-[40px] bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-bold font-mono px-2.5 py-1 rounded-full shadow-md pointer-events-none transition-all duration-700"
                style={{ opacity: isAnimated ? 1 : 0, transform: isAnimated ? 'translateY(0)' : 'translateY(6px)' }}
              >
                ₹9.85 Lakhs
              </div>
              <div 
                className="absolute right-[20px] top-[4px] bg-gradient-to-r from-emerald-600 to-teal-700 text-white text-xs font-extrabold font-mono px-3 py-1 rounded-full shadow-lg pointer-events-none transition-all duration-700 ring-2 ring-white"
                style={{ opacity: isAnimated ? 1 : 0, transform: isAnimated ? 'translateY(0)' : 'translateY(6px)' }}
              >
                ₹12.60 Lakhs (Peak)
              </div>
            </div>

            {/* X-axis Labels */}
            <div className="flex justify-between text-xs font-bold text-gray-600 px-10 pt-3 border-t border-gray-100">
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-blue-500" /> Aug 26 (48 Units)</span>
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-blue-600" /> Sep 26 (64 Units)</span>
              <span className="flex items-center gap-1.5 text-emerald-800"><span className="w-2 h-2 rounded-full bg-emerald-600" /> Nov 26 (82 Units In-Flow)</span>
            </div>
          </div>

          <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500 mt-2">
            <span>Average value per unit in WIP: ₹15,365</span>
            <span className="font-bold text-cyan-700 hover:underline">View WIP Ledger →</span>
          </div>
        </div>

      </div>

      {/* SIEME BEE MRP & Planning Section Card */}
      <div className="bg-white rounded-[24px] border border-[#EBEBEB] p-5 shadow-2xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-[10px] font-bold uppercase tracking-wider">
            Production Section · SIEME BEE MRP
          </span>
          <h3 className="text-base font-extrabold text-gray-900 mt-1">
            Material Requirements Planning &amp; Shortage Governance
          </h3>
          <p className="text-xs text-gray-500">
            Execute Full/Simulation MRP runs, inspect BOM demand pegging, resolve EX-001–EX-014 exceptions, and export 14 MRP reports.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('/production?tab=mrp_dashboard')}
            className="px-4 py-2 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer flex items-center gap-1.5"
          >
            <span>Open MRP &amp; Planning</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => navigate('/production?tab=mrp_run')}
            className="px-4 py-2 rounded-full bg-white hover:bg-gray-50 border border-gray-200 text-gray-800 text-xs font-bold cursor-pointer"
          >
            Execute MRP Run
          </button>
        </div>
      </div>

    </div>
  );
};
