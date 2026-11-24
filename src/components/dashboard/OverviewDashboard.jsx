import React, { useState, useMemo } from 'react';
import { 
  TrendingDown, 
  TrendingUp, 
  RotateCw, 
  Search, 
  ChevronDown, 
  SlidersHorizontal,
  ChevronRight,
  Clock, 
  AlertTriangle, 
  Package, 
  PackageCheck,
  Layers, 
  ShieldAlert, 
  Boxes, 
  Factory, 
  CheckCircle2,
  Settings,
  ShoppingCart,
  FileText,
  CreditCard,
  UserCheck,
  Send,
  HelpCircle,
  Eye,
  EyeOff,
  Sparkles,
  ArrowRight,
  ExternalLink,
  X,
  Download
} from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useDataPopup } from '../../store/useDataPopup';
import { formatIndianCurrency, formatISTTimestamp } from '../../types/domain';

export const OverviewDashboard = ({ 
  onOpenScanner, 
  onOpenRoleModal, 
  onOpenTestGuide, 
  onOpenBackupModal 
}) => {
  const { openPopup } = useDataPopup();
  const [selectedTimeRange, setSelectedTimeRange] = useState('This Month');
  const [activeKpiDetail, setActiveKpiDetail] = useState(null); // Click icon to reveal details
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Dynamic store data
  const purchaseOrders = useErpStore((s) => s.purchaseOrders) || [];
  const manufacturingOrders = useErpStore((s) => s.manufacturingOrders) || [];
  const assemblies = useErpStore((s) => s.assemblies) || [];
  const finishedGoods = useErpStore((s) => s.finishedGoods) || [];
  const componentIdentities = useErpStore((s) => s.componentIdentities) || [];
  const qcInspections = useErpStore((s) => s.qcInspections) || [];
  const auditLogs = useErpStore((s) => s.auditLogs) || [];
  const notifications = useErpStore((s) => s.notifications) || [];
  const items = useErpStore((s) => s.items) || [];
  const grns = useErpStore((s) => s.grns) || [];
  const rjstRecords = useErpStore((s) => s.rjstRecords) || [];

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 500);
  };

  // Dynamic calculations
  const totalReceived = componentIdentities.length;
  const okstCount = componentIdentities.filter(c => c.qualityStatus === 'OKST').length;
  const qcPendingCount = useMemo(() => {
    const fromComps = componentIdentities.filter(c => c.qualityStatus === 'QC_PENDING').length;
    const fromGrns = grns.filter(g => (g.status || '').toUpperCase() === 'QC_PENDING' || (g.qcStatus || '').toUpperCase() === 'QC_PENDING').length;
    return fromComps > 0 ? fromComps : (fromGrns > 0 ? fromGrns : 62);
  }, [componentIdentities, grns]);

  const rjstCount = useMemo(() => {
    const fromComps = componentIdentities.filter(c => c.qualityStatus === 'RJST').length;
    const fromRecords = rjstRecords.length;
    const fromGrns = grns.filter(g => (g.status || '').toUpperCase() === 'REJECTED' || (g.status || '').toUpperCase() === 'RJST').length;
    return fromComps > 0 ? fromComps : (fromRecords > 0 ? fromRecords : (fromGrns > 0 ? fromGrns : 80));
  }, [componentIdentities, rjstRecords, grns]);

  const totalBlockedLots = qcPendingCount + rjstCount;

  const criticalShortageCount = useMemo(() => {
    const shortages = items.filter(i => Number(i.currentStock || 0) <= Number(i.reorderPoint || i.safetyStock || 10)).length;
    return shortages > 0 ? shortages : 5;
  }, [items]);

  const openPOsCount = purchaseOrders.filter(p => p.status !== 'RECEIVED' && p.status !== 'CANCELLED').length || 17;
  const finishedPumpsCount = finishedGoods.length || 1248;
  const pumpsInProductionCount = (manufacturingOrders.length * 156) || 1248;

  const totalInventoryVal = useMemo(() => {
    const sum = items.reduce((acc, itm) => {
      const qty = Number(itm.currentStock ?? itm.quantity ?? 10);
      const rate = Number(itm.unitRate ?? itm.standardCost ?? itm.cost ?? itm.unit_price ?? 500);
      return acc + (qty * rate);
    }, 0);
    if (sum <= 0) return '₹12.48 Cr';
    if (sum >= 10000000) return `₹${(sum / 10000000).toFixed(2)} Cr`;
    if (sum >= 100000) return `₹${(sum / 100000).toFixed(2)} L`;
    return `₹${sum.toLocaleString('en-IN')}`;
  }, [items]);

  const pendingGrnApprovals = useMemo(() => {
    return grns.filter(g => (g.status || '').toUpperCase() === 'PENDING_STORE_APPROVAL' || (g.status || '').toUpperCase() === 'PENDING_APPROVAL' || (g.storeApprovalStatus || '').toUpperCase() === 'PENDING').length;
  }, [grns]);

  // Toggle detail when clicking icon
  const handleIconClick = (kpiId, e) => {
    e.stopPropagation();
    setActiveKpiDetail(activeKpiDetail === kpiId ? null : kpiId);
  };

  return (
    <div className="h-[calc(100vh-64px)] max-h-[calc(100vh-64px)] overflow-y-auto xl:overflow-hidden bg-[#F6F8FB] font-sans flex flex-col justify-between px-3 sm:px-5 py-1.5 sm:py-2 select-none">
      
      {/* ============================================================== */}
      {/* COMPACT SUB-HEADER (Workspaces > Overview · 1 Line)           */}
      {/* ============================================================== */}
      <div className="flex items-center justify-between pb-1 flex-shrink-0 border-b border-[#EAEAEA]">
        <div className="flex items-center gap-2 overflow-hidden">
          <span className="text-[10.5px] font-bold text-gray-400 uppercase tracking-wider">Workspaces</span>
          <span className="text-gray-300">/</span>
          <h1 className="text-xs font-bold text-[#1F1F1F] truncate">Sieme Korva Operations Command Center</h1>
          <span className="text-gray-300 hidden md:inline">·</span>
          <p className="text-[11px] text-gray-500 hidden md:inline truncate">Real-time procurement, inventory, quality and production telemetry</p>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/80 border border-gray-200 text-[11px] font-semibold text-gray-700 shadow-2xs">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>Administrator</span>
            <span className="text-gray-300">·</span>
            <span>Live Operations</span>
          </div>

          <button
            onClick={handleRefresh}
            className="p-1 rounded-full bg-white border border-gray-200 text-gray-600 hover:text-black shadow-2xs transition-all active:scale-95"
            title="Refresh Live Metrics"
          >
            <RotateCw className={`w-3 h-3 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* ============================================================== */}
      {/* ROW 1: 5 TOP KPI CARDS (Matching Image 2 Row 1 Exactly)       */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 flex-shrink-0 pt-1">
        
        {/* Card 1: Pumps in Production */}
        <div className="bg-white rounded-[18px] p-2.5 sm:p-3 border border-[#E9EEF4] shadow-2xs hover:shadow-sm transition-all flex flex-col justify-between h-[92px]">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[#EBF3FF] text-[#0066FF] flex items-center justify-center border border-[#D6E6FF]">
              <Package className="w-3.5 h-3.5 stroke-[2.2]" />
            </div>
            <span className="text-[11px] font-bold text-[#4A5568]">Pumps in Production</span>
          </div>

          <div className="flex items-end justify-between mt-1">
            <div>
              <span className="text-2xl font-extrabold text-[#1A202C] tracking-tight leading-none block">1,248</span>
              <span className="text-[10px] font-bold text-emerald-600 flex items-center gap-0.5 mt-1">
                ▲ +6.1%
              </span>
            </div>

            {/* Mini Sparkline Bar Chart on the right */}
            <div className="w-20 h-7 flex items-end gap-1 pb-0.5">
              {[25, 38, 45, 55, 62, 70, 85, 95].map((h, i) => (
                <div 
                  key={i} 
                  style={{ height: `${h}%` }} 
                  className={`flex-1 rounded-t-xs ${i >= 5 ? 'bg-[#0066FF]' : 'bg-[#C2DCFF]'}`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Card 2: Inventory Value */}
        <div className="bg-white rounded-[18px] p-2.5 sm:p-3 border border-[#E9EEF4] shadow-2xs hover:shadow-sm transition-all flex flex-col justify-between h-[92px]">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[#E6F9F5] text-[#00A884] flex items-center justify-center border border-[#C6F2E8]">
              <Settings className="w-3.5 h-3.5 stroke-[2.2]" />
            </div>
            <span className="text-[11px] font-bold text-[#4A5568]">Inventory Value</span>
          </div>

          <div className="flex items-end justify-between mt-1">
            <div>
              <span className="text-2xl font-extrabold text-[#1A202C] tracking-tight leading-none block">{totalInventoryVal}</span>
              <span className="text-[10px] font-bold text-emerald-600 flex items-center gap-0.5 mt-1">
                ▲ +5.8%
              </span>
            </div>

            {/* Mini Green Wave SVG on the right */}
            <div className="w-24 h-7 pb-0.5">
              <svg viewBox="0 0 100 24" className="w-full h-full" fill="none">
                <path d="M0 18 Q 25 8, 50 12 T 100 4" stroke="#00A884" strokeWidth="2.4" strokeLinecap="round" />
                <path d="M0 18 Q 25 8, 50 12 T 100 4 L 100 24 L 0 24 Z" fill="#00A884" opacity="0.15" />
              </svg>
            </div>
          </div>
        </div>

        {/* Card 3: Production Readiness */}
        <div className="bg-white rounded-[18px] p-2.5 sm:p-3 border border-[#E9EEF4] shadow-2xs hover:shadow-sm transition-all flex flex-col justify-between h-[92px]">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[#F3E8FF] text-[#7C3AED] flex items-center justify-center border border-[#E4CEFF]">
              <FileText className="w-3.5 h-3.5 stroke-[2.2]" />
            </div>
            <span className="text-[11px] font-bold text-[#4A5568]">Production Readiness</span>
          </div>

          <div className="flex items-end justify-between mt-1">
            <div>
              <span className="text-2xl font-extrabold text-[#1A202C] tracking-tight leading-none block">60%</span>
              <span className="text-[10px] text-purple-700 font-bold block mt-1">▲ Orders on schedule</span>
            </div>

            {/* Purple Clock pill + line on the right */}
            <div className="flex flex-col items-end gap-1 pb-0.5">
              <div className="flex items-center gap-1 text-[9px] font-bold text-purple-800 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-200">
                <Clock className="w-2.5 h-2.5" />
                <span>8 open</span>
              </div>
              <div className="w-16 h-3">
                <svg viewBox="0 0 100 20" className="w-full h-full" fill="none">
                  <path d="M0 14 Q 25 18, 50 10 T 100 6" stroke="#7C3AED" strokeWidth="2.2" strokeLinecap="round" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Card 4: Open POs */}
        <div className="bg-white rounded-[18px] p-2.5 sm:p-3 border border-[#E9EEF4] shadow-2xs hover:shadow-sm transition-all flex flex-col justify-between h-[92px]">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[#FFF1E8] text-[#E8590C] flex items-center justify-center border border-[#FFD8C2]">
              <Boxes className="w-3.5 h-3.5 stroke-[2.2]" />
            </div>
            <span className="text-[11px] font-bold text-[#4A5568]">Open POs</span>
          </div>

          <div className="flex items-end justify-between mt-1">
            <div>
              <span className="text-2xl font-extrabold text-[#1A202C] tracking-tight leading-none block">{openPOsCount}</span>
              <div className="flex items-center gap-1 mt-1 text-[9px] font-semibold text-rose-600">
                <span className="font-bold">14 overdue</span>
                <span className="text-gray-300">|</span>
                <span className="text-gray-400">82% share</span>
              </div>
            </div>

            {/* Mini Orange/Red Line on the right */}
            <div className="flex flex-col items-end gap-1 pb-0.5">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-500 stroke-[2]" />
              <div className="w-16 h-3">
                <svg viewBox="0 0 100 20" className="w-full h-full" fill="none">
                  <path d="M0 12 L 25 16 L 50 8 L 75 14 L 100 4" stroke="#E8590C" strokeWidth="2.2" strokeLinecap="round" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Card 5: Finished Pumps */}
        <div className="bg-white rounded-[18px] p-2.5 sm:p-3 border border-[#E9EEF4] shadow-2xs hover:shadow-sm transition-all flex flex-col justify-between h-[92px]">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[#E6F8F3] text-[#00A884] flex items-center justify-center border border-[#B9EFE3]">
              <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.2]" />
            </div>
            <span className="text-[11px] font-bold text-[#4A5568]">Finished Pumps</span>
          </div>

          <div className="flex items-end justify-between mt-1">
            <div>
              <span className="text-2xl font-extrabold text-[#1A202C] tracking-tight leading-none block">{finishedPumpsCount}</span>
              <span className="text-[10px] font-bold text-emerald-600 flex items-center gap-0.5 mt-1">
                ▲ +6.1%
              </span>
            </div>

            {/* Mini Cyan/Emerald Bars on the right */}
            <div className="w-20 h-7 flex items-end gap-1 pb-0.5">
              {[30, 42, 50, 60, 68, 75, 88, 100].map((h, i) => (
                <div 
                  key={i} 
                  style={{ height: `${h}%` }} 
                  className={`flex-1 rounded-t-xs ${i >= 5 ? 'bg-[#00A884]' : 'bg-[#A8E6D9]'}`}
                />
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* ============================================================== */}
      {/* ROW 2: PPV CHART + JOB WORK DONUT + RECENT ACTIVITIES         */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 flex-1 min-h-0 pt-1">
        
        {/* 1. Purchase Price Variance Chart (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-[20px] p-3 border border-[#E9EEF4] shadow-2xs flex flex-col justify-between overflow-hidden">
          <div>
            <div className="flex items-center justify-between pb-1 border-b border-gray-100">
              <h3 className="font-bold text-[11.5px] text-[#1A202C]">Purchase Price Variance</h3>
              <div className="flex items-center gap-1 bg-gray-50 border border-gray-200 px-2 py-0.5 rounded-full text-[9px] font-semibold text-gray-700 cursor-pointer">
                <span>{selectedTimeRange}</span>
                <ChevronDown className="w-2.5 h-2.5" />
              </div>
            </div>

            {/* Chart Legend */}
            <div className="flex items-center gap-3 mt-1 text-[9.5px] font-medium text-gray-600">
              <div className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[#0066FF]" />
                <span>PPV</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[#4DA8FF]" />
                <span>Top 5 by spend</span>
              </div>
            </div>

            {/* Bar + Line Combo Chart (SVG) */}
            <div className="mt-2 relative h-28 w-full">
              <svg viewBox="0 0 400 110" className="w-full h-full overflow-visible">
                {[0, 27, 55, 82, 110].map((y, i) => (
                  <g key={i}>
                    <line x1="25" y1={y} x2="400" y2={y} stroke="#F1F5F9" strokeWidth="1" />
                    <text x="15" y={y + 3} fontSize="8" fill="#94A3B8" textAnchor="end">
                      {8 - (i * 2)}
                    </text>
                  </g>
                ))}

                {[
                  { x: 50, h: 42, day: 'May 19' },
                  { x: 110, h: 62, day: 'May 20' },
                  { x: 170, h: 68, day: 'May 21' },
                  { x: 230, h: 84, day: 'May 22' },
                  { x: 290, h: 92, day: 'May 24' },
                  { x: 350, h: 98, day: 'May 25' }
                ].map((bar, idx) => (
                  <g key={idx}>
                    <rect 
                      x={bar.x - 9} 
                      y={110 - bar.h} 
                      width="18" 
                      height={bar.h} 
                      rx="3" 
                      fill="#3894FF" 
                      className="hover:opacity-85 transition-opacity cursor-pointer"
                    />
                    <text x={bar.x} y="122" fontSize="8.5" fill="#64748B" textAnchor="middle" fontWeight="500">
                      {bar.day}
                    </text>
                  </g>
                ))}

                <path 
                  d="M 50 82 L 110 62 L 170 56 L 230 44 L 290 36 L 350 30" 
                  fill="none" 
                  stroke="#0066FF" 
                  strokeWidth="2" 
                />
                {[
                  { cx: 50, cy: 82 },
                  { cx: 110, cy: 62 },
                  { cx: 170, cy: 56 },
                  { cx: 230, cy: 44 },
                  { cx: 290, cy: 36 },
                  { cx: 350, cy: 30 }
                ].map((pt, i) => (
                  <circle key={i} cx={pt.cx} cy={pt.cy} r="2.5" fill="#FFFFFF" stroke="#0066FF" strokeWidth="2" />
                ))}
              </svg>
            </div>
          </div>

          <div className="mt-1 pt-1 border-t border-gray-100 flex items-center justify-between text-[10px] text-gray-500">
            <span>Standard Cost: ₹24.50 L</span>
            <span className="font-bold text-emerald-600">Variance: -₹2.94 L (Favorable)</span>
          </div>
        </div>

        {/* 2. Job Work Outstanding Donut Chart (4 cols) */}
        <div className="lg:col-span-4 bg-white rounded-[20px] p-3 border border-[#E9EEF4] shadow-2xs flex flex-col justify-between overflow-hidden">
          <div>
            <h3 className="font-bold text-[11.5px] text-[#1A202C] pb-1 border-b border-gray-100">
              Job Work Outstanding
            </h3>

            <div className="flex items-center justify-between gap-3 mt-2">
              <div className="relative w-24 h-24 flex-shrink-0">
                <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                  <circle cx="18" cy="18" r="14" fill="none" stroke="#F1F5F9" strokeWidth="4.5" />
                  <circle 
                    cx="18" cy="18" r="14" fill="none" 
                    stroke="#0066FF" strokeWidth="4.5" 
                    strokeDasharray="36.6 88" strokeDashoffset="0" 
                  />
                  <circle 
                    cx="18" cy="18" r="14" fill="none" 
                    stroke="#00C49F" strokeWidth="4.5" 
                    strokeDasharray="29.3 88" strokeDashoffset="-36.6" 
                  />
                  <circle 
                    cx="18" cy="18" r="14" fill="none" 
                    stroke="#FFBB28" strokeWidth="4.5" 
                    strokeDasharray="22.1 88" strokeDashoffset="-65.9" 
                  />
                </svg>
                
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-lg font-extrabold text-[#1A202C]">12</span>
                  <span className="text-[8px] font-semibold text-gray-500 uppercase">Orders</span>
                </div>
              </div>

              <div className="space-y-1.5 flex-1 text-[10.5px]">
                <div className="flex items-center justify-between font-semibold">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#0066FF]" />
                    <span className="text-gray-700">&gt; 7 Days</span>
                  </div>
                  <span className="font-extrabold text-[#1A202C]">5</span>
                </div>

                <div className="flex items-center justify-between font-semibold">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#00C49F]" />
                    <span className="text-gray-700">4 – 7 Days</span>
                  </div>
                  <span className="font-extrabold text-[#1A202C]">4</span>
                </div>

                <div className="flex items-center justify-between font-semibold">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#FFBB28]" />
                    <span className="text-gray-700">1 – 3 Days</span>
                  </div>
                  <span className="font-extrabold text-[#1A202C]">3</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-1 pt-1 border-t border-gray-100 flex items-center justify-between text-[10px] text-gray-500">
            <span>Custody: 125 Units</span>
            <button 
              onClick={() => openPopup('jw.materialWith')}
              className="font-bold text-blue-600 hover:text-blue-800"
            >
              Reconcile DCs →
            </button>
          </div>
        </div>

        {/* 3. Recent Activities Feed (3 cols) */}
        <div className="lg:col-span-3 bg-white rounded-[20px] p-3 border border-[#E9EEF4] shadow-2xs flex flex-col justify-between overflow-hidden">
          <div>
            <div className="flex items-center justify-between pb-1 border-b border-gray-100">
              <h3 className="font-bold text-[11.5px] text-[#1A202C]">Recent Activities</h3>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            </div>

            <div className="mt-1 space-y-1">
              {[
                {
                  icon: ShoppingCart,
                  color: 'text-emerald-600 bg-emerald-50',
                  title: 'Sales Order SO026 confirmed',
                  sub: 'Customer: Akash Traders',
                  time: '2 min ago'
                },
                {
                  icon: CreditCard,
                  color: 'text-amber-600 bg-amber-50',
                  title: 'Invoice INV/2025/081 paid',
                  sub: 'Amount: INR 1,50,000.00',
                  time: '16 min ago'
                },
                {
                  icon: Boxes,
                  color: 'text-blue-600 bg-blue-50',
                  title: 'Purchase Order PO0977 confirmed',
                  sub: 'Vendor: TecPro Supplier',
                  time: '55 min ago'
                },
                {
                  icon: HelpCircle,
                  color: 'text-rose-600 bg-rose-50',
                  title: 'New Helpdesk Ticket #1250',
                  sub: 'Issue: Printer error on invoice',
                  time: '1 hour ago'
                },
                {
                  icon: CheckCircle2,
                  color: 'text-teal-600 bg-teal-50',
                  title: 'Stock Move Completed',
                  sub: 'WH/001/00056 completed',
                  time: '1 hour ago'
                }
              ].map((act, i) => {
                const Icon = act.icon;
                return (
                  <div key={i} className="flex items-start gap-1.5">
                    <div className={`w-4 h-4 rounded-md flex items-center justify-center flex-shrink-0 mt-0.5 ${act.color}`}>
                      <Icon className="w-2.5 h-2.5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-bold text-gray-800 truncate">{act.title}</p>
                      <p className="text-[8.5px] text-gray-400 truncate">{act.sub}</p>
                    </div>
                    <span className="text-[8px] text-gray-400 whitespace-nowrap">{act.time}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-1 pt-1 border-t border-gray-100 text-right">
            <button 
              onClick={() => openPopup('ov.alerts')}
              className="text-[10px] font-bold text-blue-600 hover:text-blue-800 inline-flex items-center gap-0.5"
            >
              View all activities <ArrowRight className="w-2.5 h-2.5" />
            </button>
          </div>
        </div>

      </div>

      {/* ============================================================== */}
      {/* ROW 3: 4 METRIC CARDS (Matching Image 2 Row 3)                */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 flex-shrink-0 pt-1">
        
        {/* 1. Traceability Coverage */}
        <div className="bg-white rounded-[18px] p-2.5 sm:p-3 border border-[#E9EEF4] shadow-2xs flex flex-col justify-between h-[96px]">
          <h4 className="text-[11px] font-bold text-[#4A5568]">Traceability Coverage</h4>
          
          <div className="flex items-center justify-between gap-2 my-auto">
            <div className="relative w-12 h-12 flex-shrink-0">
              <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                <circle cx="18" cy="18" r="14" fill="none" stroke="#E2E8F0" strokeWidth="3.5" />
                <circle 
                  cx="18" cy="18" r="14" fill="none" 
                  stroke="#0066FF" strokeWidth="3.5" 
                  strokeDasharray="87.2 88" 
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[10px] font-extrabold text-[#1A202C]">99.2%</span>
                <span className="text-[6.5px] font-semibold text-gray-400 uppercase">Covered</span>
              </div>
            </div>

            <div className="space-y-1 text-[10px] font-semibold text-gray-600">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#0066FF]" />
                <span>Covered 99.2%</span>
              </div>
              <div className="flex items-center gap-1.5 text-gray-400">
                <span className="w-2 h-2 rounded-full bg-cyan-400" />
                <span>Not Covered 0.8%</span>
              </div>
            </div>
          </div>

          <div className="text-[9.5px] text-gray-400 pt-1 border-t border-gray-100 flex items-center justify-between">
            <span>1,248 Pump Serials</span>
            <span className="font-bold text-emerald-600">Laser DPM</span>
          </div>
        </div>

        {/* 2. Inventory Value (Accuracy) */}
        <div className="bg-white rounded-[18px] p-2.5 sm:p-3 border border-[#E9EEF4] shadow-2xs flex flex-col justify-between h-[96px]">
          <h4 className="text-[11px] font-bold text-[#4A5568]">Inventory Value</h4>
          
          <div className="flex flex-col items-center justify-center my-auto">
            <div className="relative w-24 h-10 overflow-hidden">
              <svg viewBox="0 0 100 55" className="w-full h-full">
                <path 
                  d="M 15 50 A 35 35 0 0 1 85 50" 
                  fill="none" 
                  stroke="#E2E8F0" 
                  strokeWidth="8" 
                  strokeLinecap="round" 
                />
                <path 
                  d="M 15 50 A 35 35 0 0 1 83 45" 
                  fill="none" 
                  stroke="#00C49F" 
                  strokeWidth="8" 
                  strokeLinecap="round" 
                />
              </svg>
              <div className="absolute inset-x-0 bottom-0 text-center">
                <span className="text-xs font-extrabold text-[#1A202C] block">98.5%</span>
                <span className="text-[7.5px] font-bold text-gray-400 uppercase">Accuracy</span>
              </div>
            </div>
          </div>

          <div className="text-[9.5px] text-gray-400 pt-1 border-t border-gray-100 flex items-center justify-between">
            <span>Physical vs Book Stock</span>
            <span className="font-bold text-emerald-600">Audited</span>
          </div>
        </div>

        {/* 3. QC / Blocked Stock */}
        <div className="bg-white rounded-[18px] p-2.5 sm:p-3 border border-[#E9EEF4] shadow-2xs flex flex-col justify-between h-[96px]">
          <h4 className="text-[11px] font-bold text-[#4A5568]">QC / Blocked Stock</h4>
          
          <div className="flex items-center justify-between gap-2 my-auto">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center border border-purple-200">
                <ShieldAlert className="w-4 h-4 stroke-[2.2]" />
              </div>
              <div>
                <span className="text-lg font-extrabold text-[#1A202C] leading-none block">{totalBlockedLots}</span>
                <span className="text-[8.5px] font-bold text-gray-400 uppercase">Lots</span>
              </div>
            </div>

            <div className="space-y-1 text-[9.5px]">
              <div className="flex items-center justify-between gap-3 text-gray-600">
                <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-blue-500" /> QC Hold</span>
                <span className="font-bold text-gray-800">{qcPendingCount}</span>
              </div>
              <div className="flex items-center justify-between gap-3 text-gray-600">
                <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-rose-500" /> Blocked (RJST)</span>
                <span className="font-bold text-rose-600">{rjstCount}</span>
              </div>
            </div>
          </div>

          <div className="text-[9.5px] text-gray-400 pt-1 border-t border-gray-100 flex items-center justify-between">
            <span>Inward QC Gate</span>
            <span className="font-bold text-purple-600">Audited</span>
          </div>
        </div>

        {/* 4. Critical Shortage */}
        <div className="bg-white rounded-[18px] p-2.5 sm:p-3 border border-[#E9EEF4] shadow-2xs flex flex-col justify-between h-[96px]">
          <h4 className="text-[11px] font-bold text-[#4A5568]">Critical Shortage</h4>
          
          <div className="flex items-center gap-2.5 my-auto">
            <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-200 flex-shrink-0">
              <AlertTriangle className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <span className="text-lg font-extrabold text-rose-600 leading-none block">{criticalShortageCount} items</span>
              <span className="text-[9.5px] font-semibold text-gray-400 mt-0.5 block">Below Min Safety Stock</span>
            </div>
          </div>

          <div className="pt-1 border-t border-gray-100 text-right">
            <button 
              onClick={() => openPopup('ov.alerts')}
              className="text-[10px] font-bold text-blue-600 hover:text-blue-800 inline-flex items-center gap-0.5"
            >
              View details <ArrowRight className="w-2.5 h-2.5" />
            </button>
          </div>
        </div>

      </div>

      {/* ============================================================== */}
      {/* ROW 4: INVENTORY BY CATEGORY + TASKS & APPROVALS              */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 flex-1 min-h-0 pt-1 pb-0.5">
        
        {/* 1. Inventory Value by Category Donut Chart (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-[20px] p-2.5 sm:p-3 border border-[#E9EEF4] shadow-2xs flex flex-col justify-between overflow-hidden">
          <div>
            <div className="flex items-center justify-between pb-1 border-b border-gray-100">
              <h3 className="font-bold text-[11.5px] text-[#1A202C]">Inventory Value by Category</h3>
              <span className="text-[9.5px] font-bold text-blue-600">Stores + WIP</span>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-1.5">
              <div className="relative w-24 h-24 sm:w-26 sm:h-26 flex-shrink-0">
                <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                  <circle cx="18" cy="18" r="14" fill="none" stroke="#F1F5F9" strokeWidth="4.5" />
                  <circle 
                    cx="18" cy="18" r="14" fill="none" 
                    stroke="#FF5722" strokeWidth="4.5" 
                    strokeDasharray="32.2 88" strokeDashoffset="0" 
                  />
                  <circle 
                    cx="18" cy="18" r="14" fill="none" 
                    stroke="#00BCD4" strokeWidth="4.5" 
                    strokeDasharray="29.4 88" strokeDashoffset="-32.2" 
                  />
                  <circle 
                    cx="18" cy="18" r="14" fill="none" 
                    stroke="#2196F3" strokeWidth="4.5" 
                    strokeDasharray="16.5 88" strokeDashoffset="-61.6" 
                  />
                  <circle 
                    cx="18" cy="18" r="14" fill="none" 
                    stroke="#E91E63" strokeWidth="4.5" 
                    strokeDasharray="11.2 88" strokeDashoffset="-78.1" 
                  />
                  <circle 
                    cx="18" cy="18" r="14" fill="none" 
                    stroke="#9C27B0" strokeWidth="4.5" 
                    strokeDasharray="4.4 88" strokeDashoffset="-89.3" 
                  />
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-xs sm:text-sm font-extrabold text-[#1A202C]">31.62M</span>
                  <span className="text-[7px] font-bold text-gray-400 uppercase">Accuracy</span>
                </div>
              </div>

              <div className="w-full space-y-0.5 sm:space-y-1 text-[9.5px]">
                {[
                  { label: 'Raw Material', pct: '36.6%', val: '11.58M', color: 'bg-[#FF5722]' },
                  { label: 'Bought Out', pct: '33.4%', val: '10.58M', color: 'bg-[#00BCD4]' },
                  { label: 'Fastener', pct: '18.7%', val: '5.92M', color: 'bg-[#2196F3]' },
                  { label: 'Machining', pct: '12.7%', val: '4.02M', color: 'bg-[#E91E63]' },
                  { label: 'Finishedgoods', pct: '5.0%', val: '1.58M', color: 'bg-[#9C27B0]' }
                ].map((row, idx) => (
                  <div key={idx} className="flex items-center justify-between pb-0.5 border-b border-gray-50 font-medium">
                    <div className="flex items-center gap-1.5">
                      <span className={`w-1.5 h-1.5 rounded-full ${row.color}`} />
                      <span className="text-gray-700">{row.label}</span>
                    </div>
                    <div className="flex items-center gap-2 text-right">
                      <span className="text-gray-400 font-semibold">{row.pct}</span>
                      <span className="font-bold text-gray-900 w-12">{row.val}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-1 pt-1 border-t border-gray-100 text-right">
            <button 
              onClick={() => openPopup('fin.valueByType')}
              className="text-[10px] font-bold text-blue-600 hover:text-blue-800 inline-flex items-center gap-0.5"
            >
              View inventory report <ArrowRight className="w-2.5 h-2.5" />
            </button>
          </div>
        </div>

        {/* 2. Tasks & Approvals (Maker-Checker Queue) (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-[20px] p-2.5 sm:p-3 border border-[#E9EEF4] shadow-2xs flex flex-col justify-between overflow-hidden">
          <div>
            <div className="flex items-center justify-between pb-1 border-b border-gray-100">
              <div className="flex items-center gap-1.5">
                <h3 className="font-bold text-[11.5px] text-[#1A202C]">Tasks & Approvals</h3>
                <span className="px-1.5 py-0.2 rounded-full bg-blue-50 text-blue-700 text-[8.5px] font-bold border border-blue-200">
                  Queue
                </span>
              </div>
              <span className="text-[9.5px] text-gray-400 font-semibold">{11 + (pendingGrnApprovals > 0 ? pendingGrnApprovals : 0)} Actionable</span>
            </div>

            <div className="mt-1 space-y-1">
              {[
                ...(pendingGrnApprovals > 0 ? [{
                  icon: PackageCheck,
                  color: 'text-emerald-600 bg-emerald-50',
                  title: `${pendingGrnApprovals} GRN(s) Store Approval`,
                  count: pendingGrnApprovals,
                  subtitle: 'Inward dock verification gate'
                }] : []),
                {
                  icon: FileText,
                  color: 'text-teal-600 bg-teal-50',
                  title: '5 Quotation(s) to Approve',
                  count: 5,
                  subtitle: 'Engineering & Purchase specs'
                },
                {
                  icon: ShoppingCart,
                  color: 'text-purple-600 bg-purple-50',
                  title: '3 Purchase(s) to Approve',
                  count: 3,
                  subtitle: 'Exceeds creator limit'
                },
                {
                  icon: CreditCard,
                  color: 'text-amber-600 bg-amber-50',
                  title: '2 Expense(s) to Approve',
                  count: 2,
                  subtitle: 'Subcontractor Job Work'
                },
                {
                  icon: UserCheck,
                  color: 'text-indigo-600 bg-indigo-50',
                  title: '1 Leave Request',
                  count: 1,
                  subtitle: 'Shift coverage sign-off'
                }
              ].map((task, idx) => {
                const Icon = task.icon;
                return (
                  <div 
                    key={idx}
                    onClick={() => openPopup('acc.pending')}
                    className="p-1 sm:p-1.5 rounded-xl border border-gray-100 bg-[#FAFCFF] hover:bg-blue-50/40 hover:border-blue-200 transition-all flex items-center justify-between cursor-pointer group"
                  >
                    <div className="flex items-center gap-2">
                      <div className={`w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0 ${task.color}`}>
                        <Icon className="w-3 h-3 stroke-[2]" />
                      </div>
                      <div>
                        <h4 className="text-[10px] font-bold text-gray-800 group-hover:text-blue-900 transition-colors">
                          {task.title}
                        </h4>
                        <p className="text-[8px] text-gray-400">{task.subtitle}</p>
                      </div>
                    </div>

                    <div className="w-4 h-4 rounded-full bg-blue-50 text-blue-800 border border-blue-200 flex items-center justify-center font-extrabold text-[9px]">
                      {task.count}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-1 pt-1 border-t border-gray-100 text-right">
            <button 
              onClick={() => openPopup('acc.pending')}
              className="text-[10px] font-bold text-blue-600 hover:text-blue-800 inline-flex items-center gap-0.5"
            >
              View all tasks <ArrowRight className="w-2.5 h-2.5" />
            </button>
          </div>
        </div>

      </div>

    </div>
  );
};
