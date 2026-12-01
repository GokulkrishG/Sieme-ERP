import React, { useState, useEffect } from 'react';
import { 
  AlertTriangle, 
  ShieldAlert, 
  Clock, 
  ChevronRight, 
  ChevronLeft, 
  ExternalLink, 
  CheckCircle2, 
  ArrowRight,
  Filter,
  Sparkles,
  AlertCircle,
  FileText
} from 'lucide-react';
import { useDataPopup } from '../../store/useDataPopup';

export const AlertsDashboard = () => {
  const { openPopup } = useDataPopup();
  const [selectedSeverity, setSelectedSeverity] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [isAnimated, setIsAnimated] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsAnimated(true), 80);
    return () => clearTimeout(timer);
  }, []);

  // 10 Detailed Alerts matching Image 3 (3 Critical, 3 Warning, 4 Pending Action)
  const allAlerts = [
    {
      id: 'ALT-01',
      severity: 'Critical',
      dotColor: 'bg-rose-500',
      whatHappened: 'M10 hex bolts below minimum stock',
      impact: '3 production orders blocked for assembly',
      owner: 'Stores',
      ownerBadge: 'bg-amber-50 text-amber-800 border-amber-200',
      pendingAction: 'Raise PR for 1,500 nos'
    },
    {
      id: 'ALT-02',
      severity: 'Critical',
      dotColor: 'bg-rose-500',
      whatHappened: 'Impeller lot QC-410 rejected',
      impact: '24 impellers moved to REDBIN, 2 orders short',
      owner: 'Quality',
      ownerBadge: 'bg-rose-50 text-rose-800 border-rose-200',
      pendingAction: 'Raise replacement job work PO'
    },
    {
      id: 'ALT-03',
      severity: 'Critical',
      dotColor: 'bg-rose-500',
      whatHappened: 'Job work DC-OUT-202 overdue by 14 days',
      impact: '34 impellers pending with Lakshmi CNC',
      owner: 'Job Work',
      ownerBadge: 'bg-purple-50 text-purple-800 border-purple-200',
      pendingAction: 'Escalate with subcontractor'
    },
    {
      id: 'ALT-04',
      severity: 'Warning',
      dotColor: 'bg-amber-500',
      whatHappened: 'PO-2026-126 delivery overdue by 6 days',
      impact: '92 m shaft bar delayed, machining plan slipped',
      owner: 'Purchase',
      ownerBadge: 'bg-blue-50 text-blue-800 border-blue-200',
      pendingAction: 'Follow up with Shakti Steel'
    },
    {
      id: 'ALT-05',
      severity: 'Warning',
      dotColor: 'bg-amber-500',
      whatHappened: 'Mechanical seal stock at 78 nos',
      impact: 'Below minimum of 120 nos',
      owner: 'Stores',
      ownerBadge: 'bg-amber-50 text-amber-800 border-amber-200',
      pendingAction: 'Release PR-2026-312'
    },
    {
      id: 'ALT-06',
      severity: 'Warning',
      dotColor: 'bg-amber-500',
      whatHappened: 'Delivery Challan DC-OUT-205 overdue by 3 days',
      impact: 'Rotor balancing batch slipped 2 days',
      owner: 'Job Work',
      ownerBadge: 'bg-purple-50 text-purple-800 border-purple-200',
      pendingAction: 'Call Sri Venkateswara'
    },
    {
      id: 'ALT-07',
      severity: 'Pending Action',
      dotColor: 'bg-blue-500',
      whatHappened: 'Inward GRN-308 pending QC inspection',
      impact: '45 casting blanks waiting in Quarantine',
      owner: 'Quality',
      ownerBadge: 'bg-rose-50 text-rose-800 border-rose-200',
      pendingAction: 'Perform hardness & dimension test'
    },
    {
      id: 'ALT-08',
      severity: 'Pending Action',
      dotColor: 'bg-blue-500',
      whatHappened: 'Purchase Requisition PR-2026-310 awaiting CEO approval',
      impact: 'Value ₹1.85 L exceeds Manager limit',
      owner: 'Purchase',
      ownerBadge: 'bg-blue-50 text-blue-800 border-blue-200',
      pendingAction: 'CEO sign-off required'
    },
    {
      id: 'ALT-09',
      severity: 'Pending Action',
      dotColor: 'bg-blue-500',
      whatHappened: 'Supplier invoice INV-882 price variance detected',
      impact: 'Price rise of 4.2% on Gunmetal Bush',
      owner: 'Purchase',
      ownerBadge: 'bg-blue-50 text-blue-800 border-blue-200',
      pendingAction: 'Reconcile 3-way invoice match'
    },
    {
      id: 'ALT-10',
      severity: 'Pending Action',
      dotColor: 'bg-blue-500',
      whatHappened: 'Pump SP5-1042 ready for final hydraulic testing',
      impact: 'Scheduled for dispatch to Kirloskar Agencies',
      owner: 'Quality',
      ownerBadge: 'bg-rose-50 text-rose-800 border-rose-200',
      pendingAction: 'Issue test report TC-2026-904'
    }
  ];

  // Filtering by severity
  const filteredAlerts = selectedSeverity === 'All' 
    ? allAlerts 
    : allAlerts.filter(a => a.severity.toLowerCase() === selectedSeverity.toLowerCase());

  // Pagination (5 per page)
  const pageSize = 5;
  const totalPages = Math.ceil(filteredAlerts.length / pageSize) || 1;
  const paginatedAlerts = filteredAlerts.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleRowClick = (alert) => {
    openPopup('ov.alerts', { 
      filter: alert.severity, 
      item: alert.whatHappened,
      owner: alert.owner 
    });
  };

  const handleSeverityFilter = (sev) => {
    // Toggle filter: clicking active filter again resets to 'All'
    if (selectedSeverity.toLowerCase() === sev.toLowerCase()) {
      setSelectedSeverity('All');
    } else {
      setSelectedSeverity(sev);
    }
    setCurrentPage(1);
  };

  return (
    <div className={`space-y-3 font-sans select-none pb-12 max-w-[1720px] mx-auto px-4 sm:px-6 pt-2 sm:pt-2.5 transition-opacity duration-700 ${isAnimated ? 'opacity-100' : 'opacity-0'}`}>
      
      {/* ============================================================== */}
      {/* COMPACT SUB-HEADER (Workspaces > Open Alerts · 1 Line)           */}
      {/* ============================================================== */}
      <div className="flex items-center justify-between pb-2 border-b border-[#E2E8F0]/80">
        <div className="flex items-center gap-2 overflow-hidden">
          <span className="text-[10.5px] font-bold text-gray-400 uppercase tracking-wider">Workspaces</span>
          <span className="text-gray-300">/</span>
          <h1 className="text-xs sm:text-sm font-bold text-[#1F1F1F] truncate">Open Alerts Command Center</h1>
          <span className="text-gray-300 hidden md:inline">·</span>
          <p className="text-[11px] text-gray-500 hidden md:inline truncate">Real-time critical shortages, overdue POs and compliance telemetry</p>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 backdrop-blur-xs border border-gray-200 text-[11px] font-semibold text-gray-700 shadow-2xs">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
            <span>3 Critical Active</span>
            <span className="text-gray-300">·</span>
            <span>Urgent Priority</span>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* TOP COMMAND KPI STRIP (Critical Severity & Priority)            */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        
        {/* Critical Alerts Card */}
        <div 
          onClick={() => handleSeverityFilter('Critical')}
          className={`bg-gradient-to-br from-[#FFF1F2] via-[#FFF8F8] to-[#FFF7ED] rounded-2xl p-3.5 sm:p-4 border border-[#FECDD3]/80 shadow-2xs hover:shadow-md cursor-pointer transition-all flex items-center justify-between group ${
            selectedSeverity === 'Critical' ? 'ring-2 ring-rose-500' : ''
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center border border-rose-200 shadow-2xs flex-shrink-0">
              <ShieldAlert className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <span className="text-xs font-bold text-rose-900 block">Critical Severity</span>
              <span className="text-[10.5px] text-rose-600 font-medium">Immediate shop floor action · Urgent Priority</span>
            </div>
          </div>
          <span className="text-2xl sm:text-3xl font-black text-rose-600">3</span>
        </div>

        {/* Warning Alerts Card */}
        <div 
          onClick={() => handleSeverityFilter('Warning')}
          className={`bg-gradient-to-br from-[#FFFBEB] via-[#FFFDF5] to-[#FEF3C7] rounded-2xl p-3.5 sm:p-4 border border-[#FDE68A]/80 shadow-2xs hover:shadow-md cursor-pointer transition-all flex items-center justify-between group ${
            selectedSeverity === 'Warning' ? 'ring-2 ring-amber-500' : ''
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center border border-amber-200 shadow-2xs flex-shrink-0">
              <AlertTriangle className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <span className="text-xs font-bold text-amber-900 block">Warning Alerts</span>
              <span className="text-[10.5px] text-amber-600 font-medium">Potential schedule slippage · High Priority</span>
            </div>
          </div>
          <span className="text-2xl sm:text-3xl font-black text-amber-600">3</span>
        </div>

        {/* Pending Action Card */}
        <div 
          onClick={() => handleSeverityFilter('Pending Action')}
          className={`bg-gradient-to-br from-[#EFF6FF] via-[#F8FBFE] to-[#E8F3FF] rounded-2xl p-3.5 sm:p-4 border border-[#BFDBFE]/80 shadow-2xs hover:shadow-md cursor-pointer transition-all flex items-center justify-between group ${
            selectedSeverity === 'Pending Action' ? 'ring-2 ring-blue-500' : ''
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center border border-blue-200 shadow-2xs flex-shrink-0">
              <Clock className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <span className="text-xs font-bold text-blue-900 block">Pending Action</span>
              <span className="text-[10.5px] text-blue-600 font-medium">Maker-Checker approvals · Normal Priority</span>
            </div>
          </div>
          <span className="text-2xl sm:text-3xl font-black text-blue-600">4</span>
        </div>

      </div>

      {/* ============================================================== */}
      {/* 1. SEVERITY DONUT & LIVE ALERTS TABLE                           */}
      {/* ============================================================== */}
      <div className="bg-white rounded-[24px] p-4 sm:p-6 border border-[#E9EEF4] shadow-2xs">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT: Enlarged Severity Donut Card (lg:col-span-4) */}
          <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-gray-100 pb-6 lg:pb-0 lg:pr-8">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-extrabold text-[#0F172A]">Severity Distribution</h3>
                <p className="text-[11px] text-gray-400">Total plant operational alerts</p>
              </div>
              
              {/* Severity Pill Switcher */}
              <button
                onClick={() => handleSeverityFilter('All')}
                className={`text-xs font-bold px-3 py-1 rounded-full transition-all cursor-pointer ${
                  selectedSeverity === 'All' 
                    ? 'bg-gray-900 text-white shadow-2xs' 
                    : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                All (10)
              </button>
            </div>

            {/* Enlarged Donut Chart with 10 Alerts (w-52 h-52) */}
            <div className="flex flex-col items-center justify-center my-4">
              <div 
                onClick={() => openPopup('ov.alerts')}
                className="relative w-48 h-48 sm:w-52 sm:h-52 flex items-center justify-center cursor-pointer group"
                title="Click to view all active alerts"
              >
                <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="38" fill="transparent" stroke="#F1F5F9" strokeWidth="13" />
                  
                  {/* 1. Critical (3/10 = 30%, 71.6) - Red */}
                  <circle 
                    cx="50" cy="50" r="38" 
                    fill="transparent" 
                    stroke="#EF4444" 
                    strokeWidth="13" 
                    strokeDasharray={`${isAnimated ? 71.6 : 0} 238.8`} 
                    strokeDashoffset="0" 
                    style={{ transition: 'stroke-dasharray 1000ms ease-out 100ms' }}
                    className="hover:stroke-rose-600 transition-colors cursor-pointer"
                    onClick={(e) => { e.stopPropagation(); handleSeverityFilter('Critical'); }}
                  />
                  {/* 2. Warning (3/10 = 30%, 71.6) - Amber/Orange */}
                  <circle 
                    cx="50" cy="50" r="38" 
                    fill="transparent" 
                    stroke="#F59E0B" 
                    strokeWidth="13" 
                    strokeDasharray={`${isAnimated ? 71.6 : 0} 238.8`} 
                    strokeDashoffset="-71.6" 
                    style={{ transition: 'stroke-dasharray 1000ms ease-out 300ms' }}
                    className="hover:stroke-amber-600 transition-colors cursor-pointer"
                    onClick={(e) => { e.stopPropagation(); handleSeverityFilter('Warning'); }}
                  />
                  {/* 3. Pending Action (4/10 = 40%, 95.5) - Blue */}
                  <circle 
                    cx="50" cy="50" r="38" 
                    fill="transparent" 
                    stroke="#3B82F6" 
                    strokeWidth="13" 
                    strokeDasharray={`${isAnimated ? 95.5 : 0} 238.8`} 
                    strokeDashoffset="-143.2" 
                    style={{ transition: 'stroke-dasharray 1000ms ease-out 500ms' }}
                    className="hover:stroke-blue-600 transition-colors cursor-pointer"
                    onClick={(e) => { e.stopPropagation(); handleSeverityFilter('Pending Action'); }}
                  />
                </svg>

                {/* Center Badge with arise transition */}
                <div 
                  className="absolute flex flex-col items-center text-center transition-all duration-700"
                  style={{ transform: isAnimated ? 'scale(1)' : 'scale(0.85)', opacity: isAnimated ? 1 : 0 }}
                >
                  <span className="text-3xl font-black text-gray-900 leading-none">10</span>
                  <span className="text-xs font-bold text-gray-500 uppercase tracking-wider mt-1">Total Alerts</span>
                  <span className="text-[9px] font-semibold text-rose-700 bg-rose-50 px-2 py-0.2 rounded-full border border-rose-200 mt-1">
                    3 Critical
                  </span>
                </div>
              </div>

              {/* Legend with Interactive Filters & Visual Progress */}
              <div className="w-full space-y-2 mt-4 pt-4 border-t border-gray-100 text-xs">
                <button
                  onClick={() => handleSeverityFilter('Critical')}
                  className={`w-full flex items-center justify-between p-2.5 rounded-xl transition-all cursor-pointer ${
                    selectedSeverity === 'Critical' ? 'bg-rose-50 text-rose-900 font-bold border border-rose-200' : 'hover:bg-gray-50 text-gray-700'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                    <span>Critical Severity · P1 Urgent</span>
                  </div>
                  <strong className="text-rose-700 font-mono text-sm">3 (30%)</strong>
                </button>

                <button
                  onClick={() => handleSeverityFilter('Warning')}
                  className={`w-full flex items-center justify-between p-2.5 rounded-xl transition-all cursor-pointer ${
                    selectedSeverity === 'Warning' ? 'bg-amber-50 text-amber-900 font-bold border border-amber-200' : 'hover:bg-gray-50 text-gray-700'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                    <span>Warning Alerts · P2 High</span>
                  </div>
                  <strong className="text-amber-700 font-mono text-sm">3 (30%)</strong>
                </button>

                <button
                  onClick={() => handleSeverityFilter('Pending Action')}
                  className={`w-full flex items-center justify-between p-2.5 rounded-xl transition-all cursor-pointer ${
                    selectedSeverity === 'Pending Action' ? 'bg-blue-50 text-blue-900 font-bold border border-blue-200' : 'hover:bg-gray-50 text-gray-700'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                    <span>Pending Action · P3 Approvals</span>
                  </div>
                  <strong className="text-blue-700 font-mono text-sm">4 (40%)</strong>
                </button>
              </div>

            </div>
          </div>

          {/* RIGHT: Live Alerts Table (lg:col-span-8) */}
          <div className="lg:col-span-8 flex flex-col justify-between min-h-[460px] w-full">
            
            <div>
              {/* Active Severity Filter Banner */}
              <div className="flex items-center justify-between pb-3 mb-2 border-b border-gray-100 flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${
                    selectedSeverity === 'Critical' ? 'bg-rose-500 animate-pulse' :
                    selectedSeverity === 'Warning' ? 'bg-amber-500' :
                    selectedSeverity === 'Pending Action' ? 'bg-blue-500' : 'bg-gray-400'
                  }`} />
                  <span className="text-xs font-bold text-gray-800">
                    {selectedSeverity === 'All' ? 'All Active Enterprise Alerts' : `Filtered: ${selectedSeverity} Alerts`}
                  </span>
                  <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${
                    selectedSeverity === 'Critical' ? 'bg-rose-100 text-rose-800 border-rose-200' :
                    selectedSeverity === 'Warning' ? 'bg-amber-100 text-amber-800 border-amber-200' :
                    selectedSeverity === 'Pending Action' ? 'bg-blue-100 text-blue-800 border-blue-200' : 'bg-gray-100 text-gray-700 border-gray-200'
                  }`}>
                    {filteredAlerts.length} {filteredAlerts.length === 1 ? 'incident' : 'incidents'}
                  </span>
                </div>

                {selectedSeverity !== 'All' && (
                  <button
                    onClick={() => handleSeverityFilter('All')}
                    className="text-xs text-rose-600 hover:text-rose-700 font-bold hover:underline cursor-pointer"
                  >
                    Reset Filter (Show All 10)
                  </button>
                )}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-gray-100 text-gray-400 font-bold text-[11px] pb-3">
                      <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Severity & Priority</th>
                      <th className="py-2.5 px-3 font-semibold">What Happened</th>
                      <th className="py-2.5 px-3 font-semibold">Impact</th>
                      <th className="py-2.5 px-3 font-semibold">Owner</th>
                      <th className="py-2.5 px-3 font-semibold">Pending Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100/80">
                    {paginatedAlerts.map((alert) => (
                      <tr 
                        key={alert.id}
                        onClick={() => handleRowClick(alert)}
                        className="hover:bg-blue-50/50 cursor-pointer transition-all group"
                      >
                        {/* Severity & Priority */}
                        <td className="py-3 px-3 whitespace-nowrap">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                            alert.severity === 'Critical' 
                              ? 'bg-rose-50 text-rose-700 border-rose-200' 
                              : alert.severity === 'Warning'
                              ? 'bg-amber-50 text-amber-700 border-amber-200'
                              : 'bg-blue-50 text-blue-700 border-blue-200'
                          }`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${alert.dotColor}`} />
                            {alert.severity === 'Critical' ? 'Critical · P1 Urgent' :
                             alert.severity === 'Warning' ? 'Warning · P2 High' :
                             'Pending · P3'}
                          </span>
                        </td>

                        {/* What Happened */}
                        <td className="py-3 px-3">
                          <span className="font-semibold text-gray-900 group-hover:text-blue-700 transition-colors">
                            {alert.whatHappened}
                          </span>
                        </td>

                        {/* Impact */}
                        <td className="py-3.5 px-3 text-gray-600 font-medium">
                          {alert.impact}
                        </td>

                        {/* Owner */}
                        <td className="py-3.5 px-3">
                          <span className={`px-2 py-0.5 rounded-md text-[10.5px] font-bold border ${alert.ownerBadge}`}>
                            {alert.owner}
                          </span>
                        </td>

                        {/* Pending Action */}
                        <td className="py-3.5 px-3 text-gray-800 font-semibold flex items-center justify-between">
                          <span>{alert.pendingAction}</span>
                          <ArrowRight className="w-3.5 h-3.5 text-gray-300 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Rich Occupied Footer: Telemetry Badges + Pagination + Full Ledger Trigger */}
            <div className="mt-4 pt-4 border-t border-gray-100 space-y-3">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-500 font-medium">
                {/* Live Resolution Health Stats */}
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10.5px] font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    SLA Compliance 100%
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-50 text-blue-800 border border-blue-200 text-[10.5px] font-bold">
                    <Clock className="w-3 h-3 text-blue-600" />
                    MTTR: 18 mins
                  </span>
                  <button
                    onClick={() => openPopup('ov.alerts', { filter: selectedSeverity })}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600 hover:text-indigo-800 hover:underline cursor-pointer ml-1"
                  >
                    <span>Full 10-Alert Ledger</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>

                {/* Pagination Controls */}
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-gray-400">
                    {((currentPage - 1) * pageSize) + 1}–{Math.min(currentPage * pageSize, filteredAlerts.length)} of {filteredAlerts.length}
                  </span>
                  <button
                    disabled={currentPage <= 1}
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    className="w-7 h-7 rounded-lg border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-50 disabled:opacity-30 disabled:pointer-events-none transition-all cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-xs font-semibold text-gray-700">
                    {currentPage}/{totalPages}
                  </span>
                  <button
                    disabled={currentPage >= totalPages}
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    className="w-7 h-7 rounded-lg border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-50 disabled:opacity-30 disabled:pointer-events-none transition-all cursor-pointer"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

          </div>

        </div>
      </div>

    </div>
  );
};
