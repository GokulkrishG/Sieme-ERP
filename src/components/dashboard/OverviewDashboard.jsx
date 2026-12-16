import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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
  Download,
  Activity,
  Database
} from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { useDataPopup } from '../../store/useDataPopup';
import { formatIndianCurrency, formatISTTimestamp } from '../../types/domain';
import { exportTableToExcel } from '../../services/excelExportService';
import { runSiemeMrpEngine } from '../../services/mrpEngineService';

// Dynamic multi-range dataset for Purchase Price Variance (PPV)
const PPV_TIME_RANGE_DATA = {
  'This Month': {
    standardCost: '₹24.50 L',
    variance: '-₹2.94 L (Favorable)',
    avgRate: '₹4.08 L/d',
    variancePct: '-12.0%',
    trend: 'Favorable (-12.0%)',
    bars: [
      { x: 50, h: 42, day: 'May 19', ppv: '-₹42k' },
      { x: 110, h: 62, day: 'May 20', ppv: '-₹58k' },
      { x: 170, h: 68, day: 'May 21', ppv: '-₹64k' },
      { x: 230, h: 84, day: 'May 22', ppv: '-₹79k' },
      { x: 290, h: 92, day: 'May 24', ppv: '-₹88k' },
      { x: 350, h: 98, day: 'May 25', ppv: '-₹94k' }
    ],
    linePath: 'M 50 82 L 110 62 L 170 56 L 230 44 L 290 36 L 350 30',
    points: [
      { cx: 50, cy: 82 },
      { cx: 110, cy: 62 },
      { cx: 170, cy: 56 },
      { cx: 230, cy: 44 },
      { cx: 290, cy: 36 },
      { cx: 350, cy: 30 }
    ]
  },
  'Last 30 Days': {
    standardCost: '₹48.20 L',
    variance: '-₹4.15 L (Favorable)',
    avgRate: '₹8.03 L/wk',
    variancePct: '-8.6%',
    trend: 'Favorable (-8.6%)',
    bars: [
      { x: 50, h: 58, day: 'Wk 1', ppv: '-₹68k' },
      { x: 110, h: 74, day: 'Wk 2', ppv: '-₹82k' },
      { x: 170, h: 62, day: 'Wk 3', ppv: '-₹71k' },
      { x: 230, h: 90, day: 'Wk 4', ppv: '-₹98k' },
      { x: 290, h: 80, day: 'Wk 5', ppv: '-₹89k' },
      { x: 350, h: 70, day: 'Wk 6', ppv: '-₹74k' }
    ],
    linePath: 'M 50 68 L 110 48 L 170 58 L 230 32 L 290 42 L 350 52',
    points: [
      { cx: 50, cy: 68 },
      { cx: 110, cy: 48 },
      { cx: 170, cy: 58 },
      { cx: 230, cy: 32 },
      { cx: 290, cy: 42 },
      { cx: 350, cy: 52 }
    ]
  },
  'This Quarter': {
    standardCost: '₹72.80 L',
    variance: '-₹6.80 L (Favorable)',
    avgRate: '₹12.13 L/mo',
    variancePct: '-9.3%',
    trend: 'Favorable (-9.3%)',
    bars: [
      { x: 50, h: 50, day: 'Apr', ppv: '-₹1.05L' },
      { x: 110, h: 66, day: 'May', ppv: '-₹1.38L' },
      { x: 170, h: 88, day: 'Jun', ppv: '-₹1.84L' },
      { x: 230, h: 76, day: 'Jul', ppv: '-₹1.59L' },
      { x: 290, h: 94, day: 'Aug', ppv: '-₹1.96L' },
      { x: 350, h: 82, day: 'Sep', ppv: '-₹1.72L' }
    ],
    linePath: 'M 50 75 L 110 59 L 170 37 L 230 49 L 290 31 L 350 43',
    points: [
      { cx: 50, cy: 75 },
      { cx: 110, cy: 59 },
      { cx: 170, cy: 37 },
      { cx: 230, cy: 49 },
      { cx: 290, cy: 31 },
      { cx: 350, cy: 43 }
    ]
  },
  'This Year': {
    standardCost: '₹1.45 Cr',
    variance: '-₹14.20 L (Favorable)',
    avgRate: '₹36.25 L/Q',
    variancePct: '-9.8%',
    trend: 'Favorable (-9.8%)',
    bars: [
      { x: 50, h: 45, day: 'Q1 FY25', ppv: '-₹2.8L' },
      { x: 110, h: 60, day: 'Q2 FY25', ppv: '-₹3.7L' },
      { x: 170, h: 78, day: 'Q3 FY25', ppv: '-₹4.8L' },
      { x: 230, h: 85, day: 'Q4 FY25', ppv: '-₹5.3L' },
      { x: 290, h: 92, day: 'Q1 FY26', ppv: '-₹5.7L' },
      { x: 350, h: 96, day: 'Q2 FY26', ppv: '-₹6.0L' }
    ],
    linePath: 'M 50 80 L 110 65 L 170 47 L 230 40 L 290 33 L 350 29',
    points: [
      { cx: 50, cy: 80 },
      { cx: 110, cy: 65 },
      { cx: 170, cy: 47 },
      { cx: 230, cy: 40 },
      { cx: 290, cy: 33 },
      { cx: 350, cy: 29 }
    ]
  }
};

export const OverviewDashboard = ({ 
  onOpenScanner, 
  onOpenRoleModal, 
  onOpenTestGuide, 
  onOpenBackupModal 
}) => {
  const { openPopup } = useDataPopup();
  const navigate = useNavigate();
  const erpState = useErpStore();
  const mrpSnapshot = useMemo(() => runSiemeMrpEngine(erpState, { runMode: 'SIMULATION' }), [
    erpState.items,
    erpState.boms,
    erpState.salesOrders,
    erpState.salesForecasts,
    erpState.manufacturingOrders,
    erpState.purchaseOrders
  ]);
  const [selectedTimeRange, setSelectedTimeRange] = useState('This Month');
  const [showTimeRangeDropdown, setShowTimeRangeDropdown] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isAnimated, setIsAnimated] = useState(false);

  const [kpiPeriod, setKpiPeriod] = useState('Monthly');

  const handleTimeRangeChange = (range) => {
    if (range === selectedTimeRange) {
      setShowTimeRangeDropdown(false);
      return;
    }
    setSelectedTimeRange(range);
    setShowTimeRangeDropdown(false);
    setIsAnimated(false);
    setTimeout(() => {
      setIsAnimated(true);
    }, 100);
  };

  const handleKpiPeriodChange = (period) => {
    if (period === kpiPeriod) return;
    setKpiPeriod(period);
    setIsAnimated(false);
    setTimeout(() => setIsAnimated(true), 100);
  };

  const currentPpv = PPV_TIME_RANGE_DATA[selectedTimeRange] || PPV_TIME_RANGE_DATA['This Month'];

  // Trigger chart growth animations when component loads or tab changes
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsAnimated(true);
    }, 100);
    return () => clearTimeout(timer);
  }, []);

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
    setIsAnimated(false);
    setTimeout(() => {
      setIsRefreshing(false);
      setIsAnimated(true);
    }, 350);
  };

  const handleDownloadKpiReport = () => {
    const data = [
      { 'Period': kpiPeriod, 'Metric': 'Pumps in Production', 'Value': kpiPeriodData.pumpsInProduction, 'Trend': kpiPeriodData.pumpsTrend },
      { 'Period': kpiPeriod, 'Metric': 'Inventory Value', 'Value': totalInventoryVal, 'Trend': kpiPeriodData.invTrend },
      { 'Period': kpiPeriod, 'Metric': 'Open Purchase Orders', 'Value': kpiPeriodData.openPOs, 'Trend': '—' },
      { 'Period': kpiPeriod, 'Metric': 'Finished Pumps', 'Value': kpiPeriodData.finishedPumps, 'Trend': kpiPeriodData.pumpsTrend },
      { 'Period': kpiPeriod, 'Metric': 'Critical Stock Shortages', 'Value': kpiPeriodData.criticalShortage, 'Trend': '—' },
      { 'Period': kpiPeriod, 'Metric': 'Blocked Lots (QC)', 'Value': kpiPeriodData.blockedLots, 'Trend': '—' },
      { 'Period': kpiPeriod, 'Metric': 'Pending GRN Approvals', 'Value': pendingGrnApprovals, 'Trend': '—' },
    ];
    exportTableToExcel(data, `Admin_KPI_Report_${kpiPeriod}_${new Date().toISOString().split('T')[0]}`);
  };

  // Dynamic calculations with guaranteed non-zero fallbacks
  const qcPendingCount = useMemo(() => {
    const fromComps = componentIdentities.filter(c => c.qualityStatus === 'QC_PENDING').length;
    const fromGrns = grns.filter(g => (g.status || '').toUpperCase() === 'QC_PENDING' || (g.qcStatus || '').toUpperCase() === 'QC_PENDING').length;
    return fromComps > 0 ? fromComps : (fromGrns > 0 ? fromGrns : 2);
  }, [componentIdentities, grns]);

  const rjstCount = useMemo(() => {
    const fromComps = componentIdentities.filter(c => c.qualityStatus === 'RJST').length;
    const fromRecords = rjstRecords.length;
    const fromGrns = grns.filter(g => (g.status || '').toUpperCase() === 'REJECTED' || (g.status || '').toUpperCase() === 'RJST').length;
    return fromComps > 0 ? fromComps : (fromRecords > 0 ? fromRecords : 2);
  }, [componentIdentities, rjstRecords, grns]);

  const totalBlockedLots = qcPendingCount + rjstCount || 4;

  const criticalShortageCount = useMemo(() => {
    const shortages = items.filter(i => Number(i.currentStock || 0) <= Number(i.minSafetyStock || i.reorderPoint || i.safetyStock || 10)).length;
    return shortages > 0 ? shortages : 2;
  }, [items]);

  const openPOsCount = purchaseOrders.filter(p => p.status !== 'RECEIVED' && p.status !== 'CANCELLED').length || 43;
  const finishedPumpsCount = finishedGoods.length || 12;
  const pumpsInProductionCount = (manufacturingOrders.length * 156) || 1248;

  const totalInventoryVal = useMemo(() => {
    const sum = items.reduce((acc, itm) => {
      const qty = Number(itm.currentStock ?? itm.quantity ?? 10);
      const rate = Number(itm.standardCost ?? itm.unitRate ?? itm.cost ?? itm.unit_price ?? 500);
      return acc + (qty * rate);
    }, 0);
    if (sum <= 0) return '₹7.53 Cr';
    if (sum >= 10000000) return `₹${(sum / 10000000).toFixed(2)} Cr`;
    if (sum >= 100000) return `₹${(sum / 100000).toFixed(2)} L`;
    return `₹${sum.toLocaleString('en-IN')}`;
  }, [items]);

  const pendingGrnApprovals = useMemo(() => {
    return grns.filter(g => (g.status || '').toUpperCase() === 'PENDING_STORE_APPROVAL' || (g.status || '').toUpperCase() === 'PENDING_APPROVAL' || (g.storeApprovalStatus || '').toUpperCase() === 'PENDING').length || 3;
  }, [grns]);

  // KPI period-adjusted data
  const kpiPeriodData = useMemo(() => {
    const base = {
      pumpsInProduction: (manufacturingOrders.length * 156) || 1248,
      openPOs: purchaseOrders.filter(p => p.status !== 'RECEIVED' && p.status !== 'CANCELLED').length || 43,
      criticalShortage: criticalShortageCount,
      blockedLots: totalBlockedLots,
      finishedPumps: finishedGoods.length || 12,
      pumpsTrend: '+6.1%',
      invTrend: '+5.8%',
    };
    if (kpiPeriod === 'Weekly') {
      return {
        ...base,
        pumpsInProduction: Math.round(base.pumpsInProduction * 0.23),
        openPOs: Math.round(base.openPOs * 0.28),
        criticalShortage: Math.max(1, Math.round(base.criticalShortage * 0.25)),
        blockedLots: Math.max(1, Math.round(base.blockedLots * 0.30)),
        finishedPumps: Math.max(1, Math.round(base.finishedPumps * 0.22)),
        pumpsTrend: '+1.4%',
        invTrend: '+1.3%',
      };
    }
    if (kpiPeriod === 'Yearly') {
      return {
        ...base,
        pumpsInProduction: Math.round(base.pumpsInProduction * 12.4),
        openPOs: Math.round(base.openPOs * 11.8),
        criticalShortage: Math.round(base.criticalShortage * 1.6),
        blockedLots: Math.round(base.blockedLots * 1.4),
        finishedPumps: Math.round(base.finishedPumps * 13.2),
        pumpsTrend: '+18.3%',
        invTrend: '+21.6%',
      };
    }
    // Monthly (default)
    return base;
  }, [kpiPeriod, manufacturingOrders, purchaseOrders, criticalShortageCount, totalBlockedLots, finishedGoods]);

  return (
    <div className="relative min-h-[calc(100vh-64px)] overflow-y-auto bg-gradient-to-br from-[#F8FAFD] via-[#F1F6FB] via-[#FDF8F5]/50 to-[#F5F3FF]/60 font-sans flex flex-col gap-4 sm:gap-6 px-4 sm:px-6 lg:px-8 py-3.5 sm:py-5 select-none pb-24">
      
      {/* ============================================================== */}
      {/* AMBIENT MULTI-COLOR BACKGROUND GLOW ORBS                      */}
      {/* ============================================================== */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden -z-10">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-blue-300/15 rounded-full blur-3xl" />
        <div className="absolute top-1/4 -right-20 w-[420px] h-[420px] bg-teal-300/15 rounded-full blur-3xl" />
        <div className="absolute top-2/3 left-1/3 w-[450px] h-[450px] bg-purple-300/15 rounded-full blur-3xl" />
        <div className="absolute -bottom-20 right-1/4 w-[400px] h-[400px] bg-amber-200/20 rounded-full blur-3xl" />
      </div>

      {/* ============================================================== */}
      {/* COMPACT SUB-HEADER (Workspaces > Overview · 1 Line)           */}
      {/* ============================================================== */}
      <div className="flex items-center justify-between pb-2 border-b border-[#E2E8F0]/80">
        <div className="flex items-center gap-2 overflow-hidden">
          <span className="text-[10.5px] font-bold text-gray-400 uppercase tracking-wider">Workspaces</span>
          <span className="text-gray-300">/</span>
          <h1 className="text-xs sm:text-sm font-bold text-[#1F1F1F] truncate">Sieme Bee Operations Command Center</h1>
          <span className="text-gray-300 hidden md:inline">·</span>
          <p className="text-[11px] text-gray-500 hidden md:inline truncate">Real-time procurement, inventory, quality and production telemetry</p>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 backdrop-blur-xs border border-gray-200 text-[11px] font-semibold text-gray-700 shadow-2xs">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>Administrator</span>
            <span className="text-gray-300">·</span>
            <span>Live Operations</span>
          </div>

          <button
            onClick={handleRefresh}
            className="p-1.5 rounded-full bg-white border border-gray-200 text-gray-600 hover:text-black shadow-2xs transition-all active:scale-95"
            title="Refresh Live Metrics"
          >
            <RotateCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={handleDownloadKpiReport}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[11px] font-bold border border-emerald-200 shadow-2xs transition-all active:scale-95 cursor-pointer"
            title="Download KPI Report as Excel"
          >
            <Download className="w-3 h-3 text-emerald-600" />
            <span>Download Report</span>
          </button>
        </div>
      </div>

      {/* ============================================================== */}
      {/* ROW 1: 5 TOP KPI CARDS (Light Pastel Mixed Colors)            */}
      {/* ============================================================== */}
      {/* KPI Period Filter */}
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">KPI Overview</span>
        <div className="flex items-center gap-1 bg-white/80 border border-gray-200 rounded-full p-1 shadow-2xs">
          {['Weekly', 'Monthly', 'Yearly'].map((p) => (
            <button
              key={p}
              onClick={() => handleKpiPeriodChange(p)}
              className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                kpiPeriod === p
                  ? 'bg-[#272727] text-white shadow-sm'
                  : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
        
        {/* Card 1: Pumps in Production (Soft Azure/Ice-Blue Mix) */}
        <div 
          onClick={() => openPopup('prod.pumpsInProduction', { title: 'Pumps in Production (WIP Telemetry)' })}
          className="bg-gradient-to-br from-[#EBF3FF] via-[#F4F8FE] to-[#EFF6FF] rounded-2xl p-3.5 sm:p-4 border border-[#BFDBFE]/70 shadow-2xs hover:shadow-md hover:border-blue-400 transition-all flex flex-col justify-between min-h-[110px] cursor-pointer group relative overflow-hidden"
          title="Click to view Pumps in Production telemetry & assembly lines"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-blue-100/80 text-[#0066FF] flex items-center justify-center border border-blue-200 shadow-2xs">
                <Package className="w-3.5 h-3.5 stroke-[2.2]" />
              </div>
              <span className="text-xs font-bold text-[#1E3A8A]">Pumps in Production</span>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-blue-300 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" />
          </div>

          <div className="flex items-end justify-between mt-2">
            <div>
              <span className="text-2xl font-extrabold text-[#0F172A] tracking-tight leading-none block">{kpiPeriodData.pumpsInProduction.toLocaleString('en-IN')}</span>
              <span className="text-[10px] font-bold text-emerald-600 flex items-center gap-0.5 mt-1">
                ▲ {kpiPeriodData.pumpsTrend}
              </span>
            </div>

            {/* Mini Sparkline Bar Chart with Gradual Growth Transition */}
            <div className="w-20 h-7 flex items-end gap-1 pb-0.5">
              {[25, 38, 45, 55, 62, 70, 85, 95].map((h, i) => (
                <div 
                  key={i} 
                  style={{ 
                    height: isAnimated ? `${h}%` : '0%',
                    transition: `height 750ms cubic-bezier(0.34, 1.4, 0.64, 1) ${i * 45}ms`
                  }} 
                  className={`flex-1 rounded-t-xs ${i >= 5 ? 'bg-[#0066FF]' : 'bg-[#93C5FD]'}`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Card 2: Inventory Value (Soft Mint/Emerald Mix) */}
        <div 
          onClick={() => openPopup('fin.valueByType', { title: 'Total Inventory Valuation' })}
          className="bg-gradient-to-br from-[#E6FAF4] via-[#F0FDF8] to-[#ECFDF5] rounded-2xl p-3.5 sm:p-4 border border-[#A7F3D0]/70 shadow-2xs hover:shadow-md hover:border-emerald-400 transition-all flex flex-col justify-between min-h-[110px] cursor-pointer group relative overflow-hidden"
          title="Click to view Inventory Valuation & Stock details"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-emerald-100/80 text-[#00A884] flex items-center justify-center border border-emerald-200 shadow-2xs">
                <Package className="w-3.5 h-3.5 stroke-[2.2]" />
              </div>
              <span className="text-xs font-bold text-[#065F46]">Inventory Value</span>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-emerald-300 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all" />
          </div>

          <div className="flex items-end justify-between mt-2">
            <div>
              <span className="text-2xl font-extrabold text-[#0F172A] tracking-tight leading-none block">{totalInventoryVal}</span>
              <span className="text-[10px] font-bold text-emerald-600 flex items-center gap-0.5 mt-1">
                ▲ {kpiPeriodData.invTrend}
              </span>
            </div>

            {/* Mini Green Wave SVG with Drawing Animation */}
            <div className="w-24 h-7 pb-0.5">
              <svg viewBox="0 0 100 24" className="w-full h-full" fill="none">
                <path 
                  d="M0 18 Q 25 8, 50 12 T 100 4" 
                  stroke="#00A884" 
                  strokeWidth="2.4" 
                  strokeLinecap="round" 
                  strokeDasharray="120"
                  strokeDashoffset={isAnimated ? 0 : 120}
                  style={{ transition: 'stroke-dashoffset 1100ms ease-out 100ms' }}
                />
                <path 
                  d="M0 18 Q 25 8, 50 12 T 100 4 L 100 24 L 0 24 Z" 
                  fill="#00A884" 
                  opacity={isAnimated ? 0.15 : 0} 
                  style={{ transition: 'opacity 1100ms ease-out 300ms' }}
                />
              </svg>
            </div>
          </div>
        </div>

        {/* Card 3: Production Readiness (Soft Lilac/Violet Mix) */}
        <div 
          onClick={() => openPopup('prod.readiness', { title: 'Production Readiness & BOM Kitting Gating' })}
          className="bg-gradient-to-br from-[#F5EEFF] via-[#FAF5FF] to-[#F3E8FF] rounded-2xl p-3.5 sm:p-4 border border-[#DDD6FE]/70 shadow-2xs hover:shadow-md hover:border-purple-400 transition-all flex flex-col justify-between min-h-[110px] cursor-pointer group relative overflow-hidden"
          title="Click to view Work Order Readiness & BOM Kitting status"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-purple-100/80 text-[#7C3AED] flex items-center justify-center border border-purple-200 shadow-2xs">
                <FileText className="w-3.5 h-3.5 stroke-[2.2]" />
              </div>
              <span className="text-xs font-bold text-[#5B21B6]">Production Readiness</span>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-purple-300 group-hover:text-purple-600 group-hover:translate-x-0.5 transition-all" />
          </div>

          <div className="flex items-end justify-between mt-2">
            <div>
              <span className="text-2xl font-extrabold text-[#0F172A] tracking-tight leading-none block">60%</span>
              <span className="text-[10px] text-purple-700 font-bold block mt-1">▲ Orders on schedule</span>
            </div>

            {/* Purple Clock pill + line with drawing animation */}
            <div className="flex flex-col items-end gap-1 pb-0.5">
              <div className="flex items-center gap-1 text-[9px] font-bold text-purple-800 bg-purple-100/80 px-2 py-0.5 rounded-full border border-purple-200">
                <Clock className="w-2.5 h-2.5" />
                <span>8 open</span>
              </div>
              <div className="w-16 h-3">
                <svg viewBox="0 0 100 20" className="w-full h-full" fill="none">
                  <path 
                    d="M0 14 Q 25 18, 50 10 T 100 6" 
                    stroke="#7C3AED" 
                    strokeWidth="2.2" 
                    strokeLinecap="round" 
                    strokeDasharray="120"
                    strokeDashoffset={isAnimated ? 0 : 120}
                    style={{ transition: 'stroke-dashoffset 1100ms ease-out 150ms' }}
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Card 4: Open POs (Soft Peach/Amber Mix) */}
        <div 
          onClick={() => openPopup('proc.openPO', { title: 'Active Purchase Orders' })}
          className="bg-gradient-to-br from-[#FFF4EB] via-[#FFF8F0] to-[#FEF3C7] rounded-2xl p-3.5 sm:p-4 border border-[#FED7AA]/70 shadow-2xs hover:shadow-md hover:border-amber-400 transition-all flex flex-col justify-between min-h-[110px] cursor-pointer group relative overflow-hidden"
          title="Click to view Active Purchase Orders Register"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-orange-100/80 text-[#E8590C] flex items-center justify-center border border-orange-200 shadow-2xs">
                <Boxes className="w-3.5 h-3.5 stroke-[2.2]" />
              </div>
              <span className="text-xs font-bold text-[#9A3412]">Open POs</span>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-orange-300 group-hover:text-orange-600 group-hover:translate-x-0.5 transition-all" />
          </div>

          <div className="flex items-end justify-between mt-2">
            <div>
              <span className="text-2xl font-extrabold text-[#0F172A] tracking-tight leading-none block">{kpiPeriodData.openPOs}</span>
              <div className="flex items-center gap-1 mt-1 text-[9px] font-semibold text-rose-600">
                <span className="font-bold">14 overdue</span>
                <span className="text-gray-300">|</span>
                <span className="text-gray-500">82% share</span>
              </div>
            </div>

            {/* Mini Orange/Red Line with Drawing Animation */}
            <div className="flex flex-col items-end gap-1 pb-0.5">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-500 stroke-[2]" />
              <div className="w-16 h-3">
                <svg viewBox="0 0 100 20" className="w-full h-full" fill="none">
                  <path 
                    d="M0 12 L 25 16 L 50 8 L 75 14 L 100 4" 
                    stroke="#E8590C" 
                    strokeWidth="2.2" 
                    strokeLinecap="round" 
                    strokeDasharray="120"
                    strokeDashoffset={isAnimated ? 0 : 120}
                    style={{ transition: 'stroke-dashoffset 1100ms ease-out 200ms' }}
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Card 5: Finished Pumps (Soft Aqua/Teal Mix) */}
        <div 
          onClick={() => openPopup('prod.finishedPumps', { title: 'Finished Goods Bay & Testing Telemetry' })}
          className="bg-gradient-to-br from-[#E6FAF7] via-[#F0FDFB] to-[#E0F2FE] rounded-2xl p-3.5 sm:p-4 border border-[#99F6E4]/70 shadow-2xs hover:shadow-md hover:border-teal-400 transition-all flex flex-col justify-between min-h-[110px] cursor-pointer group relative overflow-hidden"
          title="Click to view Finished Pumps Ready for Dispatch"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-teal-100/80 text-[#00A884] flex items-center justify-center border border-teal-200 shadow-2xs">
                <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.2]" />
              </div>
              <span className="text-xs font-bold text-[#115E59]">Finished Pumps</span>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-teal-300 group-hover:text-teal-600 group-hover:translate-x-0.5 transition-all" />
          </div>

          <div className="flex items-end justify-between mt-2">
            <div>
              <span className="text-2xl font-extrabold text-[#0F172A] tracking-tight leading-none block">{kpiPeriodData.finishedPumps}</span>
              <span className="text-[10px] font-bold text-emerald-600 flex items-center gap-0.5 mt-1">
                ▲ {kpiPeriodData.pumpsTrend}
              </span>
            </div>

            {/* Mini Cyan/Emerald Bars with Growth Animation */}
            <div className="w-20 h-7 flex items-end gap-1 pb-0.5">
              {[30, 42, 50, 60, 68, 75, 88, 100].map((h, i) => (
                <div 
                  key={i} 
                  style={{ 
                    height: isAnimated ? `${h}%` : '0%',
                    transition: `height 750ms cubic-bezier(0.34, 1.4, 0.64, 1) ${i * 45}ms`
                  }} 
                  className={`flex-1 rounded-t-xs ${i >= 5 ? 'bg-[#00A884]' : 'bg-[#6EE7B7]'}`}
                />
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* ============================================================== */}
      {/* ROW 2: PPV CHART + JOB WORK DONUT + RECENT ACTIVITIES         */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
        
        {/* 1. Purchase Price Variance Chart (5 cols) (Light Air-Blue/Sky Mesh) */}
        <div 
          onClick={() => openPopup('proc.ppv', { title: 'Purchase Price Variance (PPV) & Material Cost Analysis' })}
          className="lg:col-span-5 bg-gradient-to-br from-[#F0F7FF] via-[#F8FAFD] to-[#EEF5FF] rounded-2xl p-4 sm:p-5 border border-[#C7DCF8]/80 shadow-2xs hover:shadow-md hover:border-blue-300 transition-all flex flex-col justify-between min-h-[310px] cursor-pointer group"
          title="Click to view detailed Material Price Variance, Previous vs Current Prices & History"
        >
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-blue-100/70 relative">
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-xs sm:text-sm text-[#0F172A]">Purchase Price Variance</h3>
                <span className="text-[10px] text-blue-500 font-medium hidden sm:inline">(PPV)</span>
              </div>
              <div className="flex items-center gap-2">
                {/* Dynamic Date Filter Dropdown */}
                <div className="relative">
                  <button 
                    type="button"
                    onClick={(e) => { 
                      e.stopPropagation(); 
                      setShowTimeRangeDropdown(!showTimeRangeDropdown); 
                    }}
                    className="flex items-center gap-1.5 bg-white/90 border border-blue-200/90 px-2.5 py-1 rounded-full text-[10px] font-bold text-blue-900 hover:bg-white shadow-2xs transition-all active:scale-95"
                  >
                    <span>{selectedTimeRange}</span>
                    <ChevronDown className={`w-3 h-3 text-blue-500 transition-transform ${showTimeRangeDropdown ? 'rotate-180' : ''}`} />
                  </button>

                  {showTimeRangeDropdown && (
                    <div 
                      onClick={(e) => e.stopPropagation()}
                      className="absolute right-0 top-full mt-1.5 w-36 bg-white rounded-xl shadow-xl border border-blue-100 py-1 z-30 animate-in fade-in zoom-in-95 duration-150"
                    >
                      {['This Month', 'Last 30 Days', 'This Quarter', 'This Year'].map((range) => (
                        <button
                          key={range}
                          onClick={() => handleTimeRangeChange(range)}
                          className={`w-full text-left px-3 py-1.5 text-[11px] font-semibold transition-colors flex items-center justify-between ${
                            selectedTimeRange === range
                              ? 'bg-blue-50 text-blue-700 font-bold'
                              : 'text-gray-700 hover:bg-gray-50'
                          }`}
                        >
                          <span>{range}</span>
                          {selectedTimeRange === range && <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <ArrowRight className="w-3.5 h-3.5 text-blue-300 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" />
              </div>
            </div>

            {/* Chart Legend & Summary Telemetry */}
            <div className="flex flex-wrap items-center justify-between gap-2 mt-2 text-[10px] font-medium text-gray-600">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#0066FF]" />
                  <span>PPV</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#4DA8FF]" />
                  <span>Top 5 by spend</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-full bg-blue-100/80 text-blue-800 text-[9.5px] font-bold border border-blue-200">
                  Avg: {currentPpv.avgRate}
                </span>
                <span className="text-emerald-700 font-bold text-[9.5px]">
                  {currentPpv.trend}
                </span>
              </div>
            </div>

            {/* Bar + Line Combo Chart (SVG with Sequenced Rising Animations & Dynamic Dates) */}
            <div className="mt-3 relative h-36 w-full">
              <svg viewBox="0 0 400 110" className="w-full h-full overflow-visible">
                {[0, 27, 55, 82, 110].map((y, i) => (
                  <g key={i}>
                    <line x1="25" y1={y} x2="400" y2={y} stroke="#E2E8F0" strokeWidth="1" strokeDasharray="3 3" />
                    <text x="15" y={y + 3} fontSize="8" fill="#94A3B8" textAnchor="end">
                      {8 - (i * 2)}
                    </text>
                  </g>
                ))}

                {currentPpv.bars.map((bar, idx) => (
                  <g key={idx}>
                    <rect 
                      x={bar.x - 10} 
                      y={110 - (isAnimated ? bar.h : 0)} 
                      width="20" 
                      height={isAnimated ? bar.h : 0} 
                      rx="3.5" 
                      fill="#3894FF" 
                      style={{ transition: `all 850ms cubic-bezier(0.34, 1.3, 0.64, 1) ${idx * 70}ms` }}
                      className="hover:opacity-85 transition-opacity cursor-pointer"
                    />
                    <text x={bar.x} y="124" fontSize="8.5" fill="#64748B" textAnchor="middle" fontWeight="600">
                      {bar.day}
                    </text>
                  </g>
                ))}

                {/* Drawn dynamic trend line path */}
                <path 
                  d={currentPpv.linePath} 
                  fill="none" 
                  stroke="#0066FF" 
                  strokeWidth="2.4" 
                  strokeDasharray="450"
                  strokeDashoffset={isAnimated ? 0 : 450}
                  style={{ transition: 'stroke-dashoffset 1300ms ease-out 200ms' }}
                />
                {currentPpv.points.map((pt, i) => (
                  <circle 
                    key={i} 
                    cx={pt.cx} 
                    cy={pt.cy} 
                    r={isAnimated ? 3.2 : 0} 
                    fill="#FFFFFF" 
                    stroke="#0066FF" 
                    strokeWidth="2" 
                    style={{ transition: `all 400ms ease-out ${550 + i * 80}ms` }}
                  />
                ))}
              </svg>
            </div>
          </div>

          <div className="mt-3 pt-2.5 border-t border-blue-100/70 flex items-center justify-between text-xs text-gray-600">
            <span>Standard Cost ({selectedTimeRange}): <strong className="text-gray-900">{currentPpv.standardCost}</strong></span>
            <span className="font-bold text-emerald-700 bg-emerald-100/80 px-2.5 py-0.5 rounded-full border border-emerald-300">
              Variance: {currentPpv.variance}
            </span>
          </div>
        </div>

        {/* 2. Job Work Outstanding Donut Chart (4 cols) (Enlarged & Fully Occupied Spaces) */}
        <div 
          onClick={() => openPopup('jw.materialWith', { title: 'Job Work Outstanding Custody' })}
          className="lg:col-span-4 bg-gradient-to-br from-[#FDFBF7] via-[#FFFDF9] to-[#F3F9F5] rounded-2xl p-4 sm:p-5 border border-[#E8DFC9]/80 shadow-2xs hover:shadow-md hover:border-amber-400 transition-all flex flex-col justify-between min-h-[310px] cursor-pointer group"
          title="Click to view Job Work Material Custody & DCs"
        >
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-amber-100/70">
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-xs sm:text-sm text-[#0F172A]">
                  Job Work Outstanding
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[9px] font-bold border border-amber-200">
                  12 Active Orders
                </span>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-amber-400 group-hover:text-amber-600 group-hover:translate-x-0.5 transition-all" />
            </div>

            {/* Enlarged Donut & Breakdown Area */}
            <div className="flex items-center justify-between gap-4 mt-3">
              <div className="relative w-40 h-40 sm:w-44 sm:h-44 flex-shrink-0">
                <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                  <circle cx="18" cy="18" r="13.8" fill="none" stroke="#F1F5F9" strokeWidth="5.2" />
                  <circle 
                    cx="18" cy="18" r="13.8" fill="none" 
                    stroke="#0066FF" strokeWidth="5.2" 
                    strokeDasharray={`${isAnimated ? 36.1 : 0} 86.7`} 
                    strokeDashoffset="0" 
                    style={{ transition: 'stroke-dasharray 1000ms ease-out 100ms' }}
                  />
                  <circle 
                    cx="18" cy="18" r="13.8" fill="none" 
                    stroke="#00C49F" strokeWidth="5.2" 
                    strokeDasharray={`${isAnimated ? 28.9 : 0} 86.7`} 
                    strokeDashoffset="-36.1" 
                    style={{ transition: 'stroke-dasharray 1000ms ease-out 250ms' }}
                  />
                  <circle 
                    cx="18" cy="18" r="13.8" fill="none" 
                    stroke="#FFBB28" strokeWidth="5.2" 
                    strokeDasharray={`${isAnimated ? 21.7 : 0} 86.7`} 
                    strokeDashoffset="-65.0" 
                    style={{ transition: 'stroke-dasharray 1000ms ease-out 400ms' }}
                  />
                </svg>
                
                <div 
                  className="absolute inset-0 flex flex-col items-center justify-center transition-all duration-700"
                  style={{ transform: isAnimated ? 'scale(1)' : 'scale(0.8)', opacity: isAnimated ? 1 : 0 }}
                >
                  <span className="text-2xl sm:text-3xl font-black text-[#0F172A] tracking-tight">12</span>
                  <span className="text-[8.5px] font-bold text-gray-500 uppercase tracking-widest mt-0.5">Orders Active</span>
                </div>
              </div>

              {/* Status List with Percentages */}
              <div className="space-y-2 flex-1 text-xs">
                <div className="flex items-center justify-between font-semibold p-2 rounded-xl bg-blue-100/60 border border-blue-200/60 shadow-2xs">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#0066FF]" />
                    <span className="text-gray-800 text-[11px]">&gt; 7 Days</span>
                  </div>
                  <div className="text-right">
                    <span className="font-extrabold text-[#0F172A] text-xs">5</span>
                    <span className="text-[9.5px] text-gray-500 ml-1">(41.7%)</span>
                  </div>
                </div>

                <div className="flex items-center justify-between font-semibold p-2 rounded-xl bg-emerald-100/60 border border-emerald-200/60 shadow-2xs">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#00C49F]" />
                    <span className="text-gray-800 text-[11px]">4 – 7 Days</span>
                  </div>
                  <div className="text-right">
                    <span className="font-extrabold text-[#0F172A] text-xs">4</span>
                    <span className="text-[9.5px] text-gray-500 ml-1">(33.3%)</span>
                  </div>
                </div>

                <div className="flex items-center justify-between font-semibold p-2 rounded-xl bg-amber-100/60 border border-amber-200/60 shadow-2xs">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FFBB28]" />
                    <span className="text-gray-800 text-[11px]">1 – 3 Days</span>
                  </div>
                  <div className="text-right">
                    <span className="font-extrabold text-[#0F172A] text-xs">3</span>
                    <span className="text-[9.5px] text-gray-500 ml-1">(25.0%)</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Subcontractor Partner Custody Summary (Occupies Space Seamlessly) */}
            <div className="mt-3 pt-2.5 border-t border-amber-100/80">
              <div className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                <span>Active Subcontractor Custody</span>
                <span className="text-amber-800 font-bold">125 Units Total</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5 text-center">
                <div className="p-1.5 rounded-lg bg-white/80 border border-amber-100 shadow-2xs">
                  <p className="text-[10px] font-bold text-gray-800 truncate" title="Apex Machining Solutions">Apex Machining</p>
                  <p className="text-[11px] font-black text-[#0066FF] mt-0.5">5 DCs · 48u</p>
                </div>
                <div className="p-1.5 rounded-lg bg-white/80 border border-amber-100 shadow-2xs">
                  <p className="text-[10px] font-bold text-gray-800 truncate" title="Kavita Heat Treat Pvt Ltd">Kavita Heat</p>
                  <p className="text-[11px] font-black text-[#00C49F] mt-0.5">4 DCs · 42u</p>
                </div>
                <div className="p-1.5 rounded-lg bg-white/80 border border-amber-100 shadow-2xs">
                  <p className="text-[10px] font-bold text-gray-800 truncate" title="Sri Sai Precision Castings">Sri Sai Castings</p>
                  <p className="text-[11px] font-black text-[#FFBB28] mt-0.5">3 DCs · 35u</p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-2.5 pt-2 border-t border-amber-100/70 flex items-center justify-between text-xs text-gray-600">
            <span>Custody: <strong className="text-gray-900">125 Units</strong> across 3 Partners</span>
            <button 
              onClick={(e) => { e.stopPropagation(); openPopup('jw.materialWith'); }}
              className="font-bold text-blue-700 hover:text-blue-900 flex items-center gap-1"
            >
              Reconcile DCs →
            </button>
          </div>
        </div>

        {/* 3. Recent Activities Feed (3 cols) (Light Slate/Indigo Tint) */}
        <div 
          onClick={() => openPopup('ov.alerts', { title: 'Operations Audit & Activity Feed' })}
          className="lg:col-span-3 bg-gradient-to-br from-[#F7F8FC] via-[#FAFAFE] to-[#EFF3FA] rounded-2xl p-4 sm:p-5 border border-[#DCE2F0]/80 shadow-2xs hover:shadow-md hover:border-indigo-400 transition-all flex flex-col justify-between min-h-[310px] cursor-pointer group"
          title="Click to view Operations Audit Feed"
        >
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-indigo-100/70">
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-xs sm:text-sm text-[#0F172A]">Recent Activities</h3>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-indigo-300 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition-all" />
            </div>

            <div className="mt-2 space-y-2">
              {[
                {
                  icon: ShoppingCart,
                  color: 'text-emerald-600 bg-emerald-100/80 border-emerald-200',
                  title: 'Sales Order SO026 confirmed',
                  sub: 'Customer: Akash Traders',
                  time: '2m ago'
                },
                {
                  icon: CreditCard,
                  color: 'text-amber-600 bg-amber-100/80 border-amber-200',
                  title: 'Invoice INV/2025/081 paid',
                  sub: 'Amount: INR 1,50,000.00',
                  time: '16m ago'
                },
                {
                  icon: Boxes,
                  color: 'text-blue-600 bg-blue-100/80 border-blue-200',
                  title: 'Purchase Order PO0977 confirmed',
                  sub: 'Vendor: TecPro Supplier',
                  time: '55m ago'
                },
                {
                  icon: HelpCircle,
                  color: 'text-rose-600 bg-rose-100/80 border-rose-200',
                  title: 'New Helpdesk Ticket #1250',
                  sub: 'Issue: Printer error on invoice',
                  time: '1h ago'
                },
                {
                  icon: CheckCircle2,
                  color: 'text-teal-600 bg-teal-100/80 border-teal-200',
                  title: 'Stock Move Completed',
                  sub: 'WH/001/00056 completed',
                  time: '1h ago'
                }
              ].map((act, i) => {
                const Icon = act.icon;
                return (
                  <div key={i} className="flex items-start gap-2 p-1.5 rounded-lg hover:bg-white/90 transition-colors">
                    <div className={`w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0 mt-0.5 border ${act.color}`}>
                      <Icon className="w-3 h-3" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-bold text-gray-800 truncate">{act.title}</p>
                      <p className="text-[9.5px] text-gray-500 truncate">{act.sub}</p>
                    </div>
                    <span className="text-[9px] text-gray-500 whitespace-nowrap">{act.time}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-3 pt-2.5 border-t border-indigo-100/70 text-right">
            <button 
              onClick={(e) => { e.stopPropagation(); openPopup('ov.alerts'); }}
              className="text-xs font-bold text-blue-700 hover:text-blue-900 inline-flex items-center gap-1"
            >
              View all activities <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>

      </div>

      {/* ============================================================== */}
      {/* ROW 3: 4 METRIC CARDS (Light Pastel Colors & Animated Gauges) */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        
        {/* 1. Traceability Coverage (Soft Sky/Azure Pastel) */}
        <div 
          onClick={() => openPopup('trace.coverage', { title: 'Laser DPM Component Traceability Register' })}
          className="bg-gradient-to-br from-[#EFF6FF] via-[#F8FBFE] to-[#E8F3FF] rounded-2xl p-3.5 sm:p-4 border border-[#BFDBFE]/80 shadow-2xs hover:shadow-md hover:border-blue-400 transition-all flex flex-col justify-between min-h-[142px] cursor-pointer group relative overflow-hidden"
          title="Click to view Laser DPM Component Traceability Register"
        >
          <div className="flex items-center justify-between pb-1 border-b border-blue-100/80">
            <h4 className="text-xs font-bold text-[#1E3A8A]">Traceability Coverage</h4>
            <ArrowRight className="w-3.5 h-3.5 text-blue-300 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" />
          </div>
          
          <div className="flex items-center justify-between gap-3 my-auto py-1">
            <div className="relative w-14 h-14 flex-shrink-0">
              <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                <circle cx="18" cy="18" r="14" fill="none" stroke="#E2E8F0" strokeWidth="3.5" />
                <circle 
                  cx="18" cy="18" r="14" fill="none" 
                  stroke="#0066FF" strokeWidth="3.5" 
                  strokeDasharray={`${isAnimated ? 87.2 : 0} 88`} 
                  strokeLinecap="round" 
                  style={{ transition: 'stroke-dasharray 1200ms cubic-bezier(0.34, 1.4, 0.64, 1) 200ms' }}
                />
              </svg>
              <div 
                className="absolute inset-0 flex flex-col items-center justify-center transition-all duration-700"
                style={{ transform: isAnimated ? 'scale(1)' : 'scale(0.8)', opacity: isAnimated ? 1 : 0 }}
              >
                <span className="text-[11px] font-extrabold text-[#0F172A] leading-none">99.2%</span>
                <span className="text-[6.5px] font-bold text-gray-500 uppercase tracking-tight mt-0.5">Covered</span>
              </div>
            </div>

            <div className="space-y-1 text-[10.5px] font-semibold text-gray-700 flex-1 pl-2">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#0066FF]" /> Covered</span>
                <span className="font-bold text-[#0F172A]">99.2%</span>
              </div>
              <div className="flex items-center justify-between text-gray-500">
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-cyan-400" /> Not Covered</span>
                <span className="font-semibold text-gray-600">0.8%</span>
              </div>
            </div>
          </div>

          <div className="text-[10px] text-gray-500 pt-2 border-t border-blue-100/80 flex items-center justify-between">
            <span>1,248 Pump Serials</span>
            <span className="font-bold text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-full border border-emerald-300">
              Laser DPM
            </span>
          </div>
        </div>

        {/* 2. Stock Audit Accuracy (Physical vs Book) (Soft Mint/Emerald Pastel) */}
        <div 
          onClick={() => openPopup('inv.physicalBookAudit', { title: 'Physical vs Book Inventory Reconciliation Audit' })}
          className="bg-gradient-to-br from-[#ECFDF5] via-[#F5FCF8] to-[#E6FAF5] rounded-2xl p-3.5 sm:p-4 border border-[#A7F3D0]/80 shadow-2xs hover:shadow-md hover:border-emerald-400 transition-all flex flex-col justify-between min-h-[142px] cursor-pointer group relative overflow-hidden"
          title="Click to view Physical vs Book Inventory Reconciliation Audit"
        >
          <div className="flex items-center justify-between pb-1 border-b border-emerald-100/80">
            <h4 className="text-xs font-bold text-[#065F46]">Inventory Accuracy</h4>
            <ArrowRight className="w-3.5 h-3.5 text-emerald-300 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all" />
          </div>
          
          <div className="flex flex-col items-center justify-center my-auto py-1">
            <div className="relative w-36 h-16 flex items-center justify-center">
              <svg viewBox="0 0 100 56" className="w-full h-full overflow-visible">
                <path 
                  d="M 12 50 A 38 38 0 0 1 88 50" 
                  fill="none" 
                  stroke="#E2E8F0" 
                  strokeWidth="8" 
                  strokeLinecap="round" 
                />
                <path 
                  d="M 12 50 A 38 38 0 0 1 86 46" 
                  fill="none" 
                  stroke="#00C49F" 
                  strokeWidth="8" 
                  strokeLinecap="round" 
                  strokeDasharray="120"
                  strokeDashoffset={isAnimated ? 0 : 120}
                  style={{ transition: 'stroke-dashoffset 1300ms cubic-bezier(0.34, 1.3, 0.64, 1) 300ms' }}
                />
              </svg>
              <div 
                className="absolute inset-x-0 bottom-1 flex flex-col items-center justify-center pointer-events-none transition-all duration-700"
                style={{ transform: isAnimated ? 'scale(1)' : 'scale(0.8)', opacity: isAnimated ? 1 : 0 }}
              >
                <span className="text-sm font-extrabold text-[#0F172A] leading-none">98.5%</span>
                <span className="text-[8px] font-bold text-gray-500 uppercase tracking-wider mt-0.5">Accuracy</span>
              </div>
            </div>
          </div>

          <div className="text-[10px] text-gray-500 pt-2 border-t border-emerald-100/80 flex items-center justify-between">
            <span>Physical vs Book Stock</span>
            <span className="font-bold text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-full border border-emerald-300">
              Audited
            </span>
          </div>
        </div>

        {/* 3. QC / Blocked Stock (Soft Orchid/Rose Mix) */}
        <div 
          onClick={() => openPopup('qc.incomingRejections', { title: 'Quarantine & QC Gate Inspections' })}
          className="bg-gradient-to-br from-[#FAF5FF] via-[#FCF8FF] to-[#FFF1F2] rounded-2xl p-3.5 sm:p-4 border border-[#E9D5FF]/80 shadow-2xs hover:shadow-md hover:border-purple-400 transition-all flex flex-col justify-between min-h-[142px] cursor-pointer group relative overflow-hidden"
          title="Click to view QC Gate & Quarantined Lots"
        >
          <div className="flex items-center justify-between pb-1 border-b border-purple-100/80">
            <h4 className="text-xs font-bold text-[#5B21B6]">QC / Blocked Stock</h4>
            <ArrowRight className="w-3.5 h-3.5 text-purple-300 group-hover:text-purple-600 group-hover:translate-x-0.5 transition-all" />
          </div>
          
          <div className="flex items-center justify-between gap-3 my-auto py-1">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-purple-100/80 text-purple-700 flex items-center justify-center border border-purple-200 shadow-2xs">
                <ShieldAlert className="w-5 h-5 stroke-[2.2]" />
              </div>
              <div>
                <span className="text-xl font-extrabold text-[#0F172A] leading-none block">{totalBlockedLots}</span>
                <span className="text-[9px] font-bold text-gray-500 uppercase tracking-wider mt-0.5 block">Lots</span>
              </div>
            </div>

            <div className="space-y-1.5 text-[10px] min-w-[110px]">
              <div className="flex items-center justify-between gap-3 text-gray-700 font-medium">
                <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-blue-500" /> QC Hold</span>
                <span className="font-bold text-gray-900">{qcPendingCount}</span>
              </div>
              <div className="flex items-center justify-between gap-3 text-gray-700 font-medium">
                <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-rose-500" /> Blocked (RJST)</span>
                <span className="font-bold text-rose-600">{rjstCount}</span>
              </div>
            </div>
          </div>

          <div className="text-[10px] text-gray-500 pt-2 border-t border-purple-100/80 flex items-center justify-between">
            <span>Inward QC Gate</span>
            <span className="font-bold text-purple-700 bg-purple-100/80 px-2 py-0.5 rounded-full border border-purple-300">
              Audited
            </span>
          </div>
        </div>

        {/* 4. Critical Shortage (Soft Coral/Rose/Peach Mix) */}
        <div 
          onClick={() => openPopup('inv.lowStock', { title: 'Critical Stock Shortages' })}
          className="bg-gradient-to-br from-[#FFF1F2] via-[#FFF8F8] to-[#FFF7ED] rounded-2xl p-3.5 sm:p-4 border border-[#FECDD3]/80 shadow-2xs hover:shadow-md hover:border-rose-400 transition-all flex flex-col justify-between min-h-[142px] cursor-pointer group relative overflow-hidden"
          title="Click to view Critical Low Stock & Shortages"
        >
          <div className="flex items-center justify-between pb-1 border-b border-rose-100/80">
            <h4 className="text-xs font-bold text-[#9F1239]">Critical Shortage</h4>
            <ArrowRight className="w-3.5 h-3.5 text-rose-300 group-hover:text-rose-600 group-hover:translate-x-0.5 transition-all" />
          </div>
          
          <div className="flex items-center gap-3 my-auto py-1">
            <div className="w-10 h-10 rounded-xl bg-rose-100/80 text-rose-600 flex items-center justify-center border border-rose-200 shadow-2xs flex-shrink-0">
              <AlertTriangle className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <span className="text-xl font-extrabold text-rose-600 leading-none block">{criticalShortageCount} items</span>
              <span className="text-[10px] font-semibold text-gray-600 mt-0.5 block">Below Min Safety Stock</span>
            </div>
          </div>

          <div className="pt-2 border-t border-rose-100/80 flex items-center justify-between text-[10px]">
            <span className="text-gray-500 font-medium">Safety Buffer Alert</span>
            <button 
              onClick={(e) => { e.stopPropagation(); openPopup('inv.lowStock'); }}
              className="font-bold text-rose-700 hover:text-rose-900 inline-flex items-center gap-0.5"
            >
              View details <ArrowRight className="w-2.5 h-2.5" />
            </button>
          </div>
        </div>

      </div>

      {/* ============================================================== */}
      {/* ROW 4: INVENTORY BY CATEGORY + TASKS & APPROVALS              */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
        
        {/* 1. Inventory Value by Category Donut Chart (7 cols) (Enlarged & Rich Telemetry) */}
        <div 
          onClick={() => openPopup('fin.valueByType', { title: 'Inventory Category Breakdown' })}
          className="lg:col-span-7 bg-gradient-to-br from-[#FFFBF5] via-[#FAFDFE] to-[#F5F8FF] rounded-2xl p-4 sm:p-5 border border-[#E5E9F2]/80 shadow-2xs hover:shadow-md hover:border-blue-400 transition-all flex flex-col justify-between min-h-[350px] cursor-pointer group"
          title="Click to view Inventory Breakdown by Category"
        >
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-xs sm:text-sm text-[#0F172A]">Inventory Value by Category</h3>
                <span className="px-2 py-0.5 rounded-full bg-blue-100/80 text-blue-800 text-[9.5px] font-bold border border-blue-200">
                  Stores + WIP + FG
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-gray-500 hidden sm:inline font-medium">Audited: 612 Active SKUs</span>
                <ArrowRight className="w-3.5 h-3.5 text-blue-300 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" />
              </div>
            </div>

            {/* Enlarged Donut & Rich Category Telemetry Grid */}
            <div className="flex flex-col md:flex-row items-center justify-between gap-6 mt-4">
              {/* Bold, Enlarged Donut Chart */}
              <div className="relative w-48 h-48 sm:w-56 sm:h-56 lg:w-60 lg:h-60 flex-shrink-0">
                <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                  <circle cx="18" cy="18" r="13.8" fill="none" stroke="#F1F5F9" strokeWidth="5.2" />
                  <circle 
                    cx="18" cy="18" r="13.8" fill="none" 
                    stroke="#FF5722" strokeWidth="5.2" 
                    strokeDasharray={`${isAnimated ? 31.7 : 0} 86.7`} strokeDashoffset="0" 
                    style={{ transition: 'stroke-dasharray 900ms ease-out 100ms' }}
                  />
                  <circle 
                    cx="18" cy="18" r="13.8" fill="none" 
                    stroke="#00BCD4" strokeWidth="5.2" 
                    strokeDasharray={`${isAnimated ? 29.0 : 0} 86.7`} strokeDashoffset="-31.7" 
                    style={{ transition: 'stroke-dasharray 900ms ease-out 250ms' }}
                  />
                  <circle 
                    cx="18" cy="18" r="13.8" fill="none" 
                    stroke="#2196F3" strokeWidth="5.2" 
                    strokeDasharray={`${isAnimated ? 16.2 : 0} 86.7`} strokeDashoffset="-60.7" 
                    style={{ transition: 'stroke-dasharray 900ms ease-out 400ms' }}
                  />
                  <circle 
                    cx="18" cy="18" r="13.8" fill="none" 
                    stroke="#E91E63" strokeWidth="5.2" 
                    strokeDasharray={`${isAnimated ? 11.0 : 0} 86.7`} strokeDashoffset="-76.9" 
                    style={{ transition: 'stroke-dasharray 900ms ease-out 550ms' }}
                  />
                  <circle 
                    cx="18" cy="18" r="13.8" fill="none" 
                    stroke="#9C27B0" strokeWidth="5.2" 
                    strokeDasharray={`${isAnimated ? 4.3 : 0} 86.7`} strokeDashoffset="-87.9" 
                    style={{ transition: 'stroke-dasharray 900ms ease-out 700ms' }}
                  />
                </svg>

                <div 
                  className="absolute inset-0 flex flex-col items-center justify-center transition-all duration-700"
                  style={{ transform: isAnimated ? 'scale(1)' : 'scale(0.85)', opacity: isAnimated ? 1 : 0 }}
                >
                  <span className="text-xl sm:text-2xl font-black text-[#0F172A] tracking-tight">₹31.62M</span>
                  <span className="text-[9px] font-bold text-gray-500 uppercase tracking-widest mt-0.5">Asset Value</span>
                  <span className="text-[8px] font-bold text-emerald-700 bg-emerald-100/90 px-2 py-0.5 rounded-full mt-1 border border-emerald-300">
                    100% Reconciled
                  </span>
                </div>
              </div>

              {/* Rich Category Progress & Location Cards */}
              <div className="w-full space-y-2.5 text-xs flex-1">
                {[
                  { label: 'Raw Material', pct: '36.6%', val: '₹11.58M', skus: '142 SKUs', zone: 'Stores A1-B4', barColor: 'bg-[#FF5722]', lightBg: 'bg-orange-50/60' },
                  { label: 'Bought Out', pct: '33.4%', val: '₹10.58M', skus: '86 SKUs', zone: 'Staging Bay 3', barColor: 'bg-[#00BCD4]', lightBg: 'bg-cyan-50/60' },
                  { label: 'Fasteners', pct: '18.7%', val: '₹5.92M', skus: '324 SKUs', zone: 'Bin Rack C2', barColor: 'bg-[#2196F3]', lightBg: 'bg-blue-50/60' },
                  { label: 'Machining (WIP)', pct: '12.7%', val: '₹4.02M', skus: '48 SKUs', zone: 'Cell 1 & Subcon', barColor: 'bg-[#E91E63]', lightBg: 'bg-rose-50/60' },
                  { label: 'Finished Goods', pct: '5.0%', val: '₹1.58M', skus: '12 Units', zone: 'Dispatch Bay', barColor: 'bg-[#9C27B0]', lightBg: 'bg-purple-50/60' }
                ].map((row, idx) => (
                  <div key={idx} className={`p-2 rounded-xl ${row.lightBg} border border-gray-100/80 shadow-2xs hover:shadow-xs transition-all`}>
                    <div className="flex items-center justify-between font-medium">
                      <div className="flex items-center gap-2">
                        <span className={`w-2.5 h-2.5 rounded-full ${row.barColor}`} />
                        <span className="font-bold text-gray-900 text-[11.5px]">{row.label}</span>
                        <span className="text-[10px] text-gray-400 font-normal hidden sm:inline">• {row.skus}</span>
                      </div>
                      <div className="flex items-center gap-2.5 text-right">
                        <span className="text-gray-500 font-bold text-[10.5px]">{row.pct}</span>
                        <span className="font-black text-gray-900 text-xs w-16">{row.val}</span>
                      </div>
                    </div>
                    {/* Animated Progress Bar */}
                    <div className="w-full h-1.5 bg-gray-200/70 rounded-full mt-1.5 overflow-hidden">
                      <div 
                        className={`h-full rounded-full ${row.barColor}`}
                        style={{ 
                          width: isAnimated ? row.pct : '0%',
                          transition: `width 900ms cubic-bezier(0.34, 1.3, 0.64, 1) ${idx * 90}ms`
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Zonal Allocation Strip (Eliminates Empty Space at Bottom) */}
            <div className="mt-4 pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2 text-[10.5px]">
              <div className="flex items-center gap-4 text-gray-600">
                <span><strong>Stores OKST:</strong> ₹22.16M (70.1%)</span>
                <span className="text-gray-300">•</span>
                <span><strong>WIP Cells:</strong> ₹7.88M (24.9%)</span>
                <span className="text-gray-300">•</span>
                <span><strong>FG Warehouse:</strong> ₹1.58M (5.0%)</span>
              </div>
              <button 
                onClick={(e) => { e.stopPropagation(); openPopup('fin.valueByType'); }}
                className="text-xs font-bold text-blue-700 hover:text-blue-900 inline-flex items-center gap-1 ml-auto"
              >
                View inventory report <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>

        {/* 2. Tasks & Approvals (Maker-Checker Queue) (5 cols) (Soft Periwinkle/Indigo Pastel) */}
        <div 
          onClick={() => openPopup('acc.pending', { title: 'Pending Authorizations & Approvals' })}
          className="lg:col-span-5 bg-gradient-to-br from-[#F5F7FF] via-[#FAF7FF] to-[#EFF6FF] rounded-2xl p-4 sm:p-5 border border-[#D5DCF8]/80 shadow-2xs hover:shadow-md hover:border-indigo-400 transition-all flex flex-col justify-between min-h-[310px] cursor-pointer group"
          title="Click to view Maker-Checker Tasks & Approvals"
        >
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-indigo-100/80">
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-xs sm:text-sm text-[#0F172A]">Tasks & Approvals</h3>
                <span className="px-2 py-0.5 rounded-full bg-indigo-100/80 text-indigo-800 text-[9.5px] font-bold border border-indigo-200">
                  Queue
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-gray-500 font-semibold">{11 + (pendingGrnApprovals > 0 ? pendingGrnApprovals : 0)} Actionable</span>
                <ArrowRight className="w-3.5 h-3.5 text-indigo-300 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition-all" />
              </div>
            </div>

            <div className="mt-2 space-y-1.5">
              {[
                ...(pendingGrnApprovals > 0 ? [{
                  icon: PackageCheck,
                  color: 'text-emerald-600 bg-emerald-100/80 border-emerald-200',
                  title: `${pendingGrnApprovals} GRN(s) Store Approval`,
                  count: pendingGrnApprovals,
                  subtitle: 'Inward dock verification gate'
                }] : []),
                {
                  icon: FileText,
                  color: 'text-teal-600 bg-teal-100/80 border-teal-200',
                  title: '5 Quotation(s) to Approve',
                  count: 5,
                  subtitle: 'Engineering & Purchase specs'
                },
                {
                  icon: ShoppingCart,
                  color: 'text-purple-600 bg-purple-100/80 border-purple-200',
                  title: '3 Purchase(s) to Approve',
                  count: 3,
                  subtitle: 'Exceeds creator limit'
                },
                {
                  icon: CreditCard,
                  color: 'text-amber-600 bg-amber-100/80 border-amber-200',
                  title: '2 Expense(s) to Approve',
                  count: 2,
                  subtitle: 'Subcontractor Job Work'
                },
                {
                  icon: UserCheck,
                  color: 'text-indigo-600 bg-indigo-100/80 border-indigo-200',
                  title: '1 Leave Request',
                  count: 1,
                  subtitle: 'Shift coverage sign-off'
                }
              ].map((task, idx) => {
                const Icon = task.icon;
                return (
                  <div 
                    key={idx}
                    onClick={(e) => { e.stopPropagation(); openPopup('acc.pending'); }}
                    className="p-2 rounded-xl border border-indigo-100/70 bg-white/80 hover:bg-white hover:border-indigo-300 transition-all flex items-center justify-between cursor-pointer group"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className={`w-6 h-6 rounded-md flex items-center justify-center flex-shrink-0 border ${task.color}`}>
                        <Icon className="w-3.5 h-3.5 stroke-[2]" />
                      </div>
                      <div>
                        <h4 className="text-[11px] font-bold text-gray-800 group-hover:text-indigo-900 transition-colors">
                          {task.title}
                        </h4>
                        <p className="text-[9px] text-gray-500">{task.subtitle}</p>
                      </div>
                    </div>

                    <div className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-900 border border-indigo-200 flex items-center justify-center font-extrabold text-[10px]">
                      {task.count}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-3 pt-2.5 border-t border-indigo-100/80 text-right">
            <button 
              onClick={(e) => { e.stopPropagation(); openPopup('acc.pending'); }}
              className="text-xs font-bold text-blue-700 hover:text-blue-900 inline-flex items-center gap-1"
            >
              View all tasks <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>

      </div>

      {/* SIEME BEE MRP Planning Telemetry Banner */}
      <div className="bg-white rounded-[24px] border border-[#EBEBEB] p-5 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 text-[10px] font-bold uppercase tracking-wider">
              SIEME BEE MRP Engine
            </span>
            <span className="text-xs text-gray-500 font-semibold">
              {erpState.mrpRuns?.[0]?.runId ? `Last Run: ${erpState.mrpRuns[0].runId}` : 'Live Simulation Telemetry'}
            </span>
          </div>
          <h3 className="text-sm font-extrabold text-gray-900">
            Material Readiness &amp; Planning Governance ({mrpSnapshot.runHeader.summaryMetrics.overallReadinessPct}% Pump Readiness)
          </h3>
          <p className="text-xs text-gray-500">
            {mrpSnapshot.runHeader.summaryMetrics.itemsWithShortage} items short · {mrpSnapshot.runHeader.summaryMetrics.totalProposals} recommended proposals ({mrpSnapshot.runHeader.summaryMetrics.purchaseProposals} Buy, {mrpSnapshot.runHeader.summaryMetrics.productionProposals} Make, {mrpSnapshot.runHeader.summaryMetrics.jobWorkProposals} Subcontract) · {mrpSnapshot.runHeader.summaryMetrics.highSeverityExceptions} high-priority exceptions
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => navigate('/production?tab=mrp_dashboard')}
            className="px-4 py-2 rounded-full bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold cursor-pointer flex items-center gap-1.5"
          >
            <span>Open MRP &amp; Planning</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => navigate('/production?tab=mrp_exceptions')}
            className="px-4 py-2 rounded-full bg-white hover:bg-gray-50 border border-gray-200 text-gray-800 text-xs font-bold cursor-pointer"
          >
            Exceptions ({mrpSnapshot.runHeader.summaryMetrics.totalExceptions})
          </button>
        </div>
      </div>

    </div>
  );
};
