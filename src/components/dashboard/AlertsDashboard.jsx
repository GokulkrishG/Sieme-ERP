import React, { useState } from 'react';
import { 
  AlertTriangle, 
  ShieldAlert, 
  Clock, 
  ChevronRight, 
  ChevronLeft, 
  ExternalLink, 
  CheckCircle2, 
  ArrowRight,
  Filter
} from 'lucide-react';
import { useDataPopup } from '../../store/useDataPopup';

export const AlertsDashboard = () => {
  const { openPopup } = useDataPopup();
  const [selectedSeverity, setSelectedSeverity] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);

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
    setSelectedSeverity(sev);
    setCurrentPage(1);
  };

  return (
    <div className="space-y-6 font-sans select-none pb-12 max-w-[1720px] mx-auto">
      
      {/* ============================================================== */}
      {/* 1. SEVERITY DONUT & LIVE ALERTS TABLE (Image 3 exact layout)   */}
      {/* ============================================================== */}
      <div className="bg-white rounded-[24px] p-6 sm:p-8 border border-[#E9EEF4] shadow-2xs">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT: Severity Donut Card (lg:col-span-4) */}
          <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-gray-100 pb-6 lg:pb-0 lg:pr-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-base font-extrabold text-[#0F172A]">Severity</h3>
              
              {/* Severity Pill Switcher */}
              <div className="flex items-center gap-1">
                <button
                  onClick={() => handleSeverityFilter('All')}
                  className={`text-xs font-bold px-2.5 py-1 rounded-lg transition-all ${
                    selectedSeverity === 'All' 
                      ? 'bg-gray-900 text-white shadow-2xs' 
                      : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  All severities
                </button>
              </div>
            </div>

            {/* Donut Chart with 10 Alerts */}
            <div className="flex flex-col items-center justify-center my-4">
              <div 
                onClick={() => openPopup('ov.alerts')}
                className="relative w-44 h-44 flex items-center justify-center cursor-pointer group"
              >
                <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="38" fill="transparent" stroke="#F1F5F9" strokeWidth="12" />
                  
                  {/* 1. Critical (3/10 = 30%) - Red */}
                  <circle 
                    cx="50" cy="50" r="38" 
                    fill="transparent" 
                    stroke="#EF4444" 
                    strokeWidth="12" 
                    strokeDasharray="71.6 238.8" 
                    strokeDashoffset="0" 
                    className="hover:stroke-rose-600 transition-colors"
                  />
                  {/* 2. Warning (3/10 = 30%) - Amber/Orange */}
                  <circle 
                    cx="50" cy="50" r="38" 
                    fill="transparent" 
                    stroke="#F59E0B" 
                    strokeWidth="12" 
                    strokeDasharray="71.6 238.8" 
                    strokeDashoffset="-71.6" 
                    className="hover:stroke-amber-600 transition-colors"
                  />
                  {/* 3. Pending Action (4/10 = 40%) - Blue */}
                  <circle 
                    cx="50" cy="50" r="38" 
                    fill="transparent" 
                    stroke="#3B82F6" 
                    strokeWidth="12" 
                    strokeDasharray="95.5 238.8" 
                    strokeDashoffset="-143.2" 
                    className="hover:stroke-blue-600 transition-colors"
                  />
                </svg>

                <div className="absolute flex flex-col items-center text-center">
                  <span className="text-3xl font-black text-gray-900 leading-none">10</span>
                  <span className="text-xs font-semibold text-gray-400 mt-0.5">alerts</span>
                </div>
              </div>

              {/* Legend with Interactive Filters */}
              <div className="w-full space-y-2 mt-6 pt-4 border-t border-gray-100 text-xs">
                <button
                  onClick={() => handleSeverityFilter('Critical')}
                  className={`w-full flex items-center justify-between p-2 rounded-xl transition-all ${
                    selectedSeverity === 'Critical' ? 'bg-rose-50 text-rose-900 font-bold' : 'hover:bg-gray-50 text-gray-700'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                    <span>Critical</span>
                  </div>
                  <strong className="text-gray-900 font-mono">3</strong>
                </button>

                <button
                  onClick={() => handleSeverityFilter('Warning')}
                  className={`w-full flex items-center justify-between p-2 rounded-xl transition-all ${
                    selectedSeverity === 'Warning' ? 'bg-amber-50 text-amber-900 font-bold' : 'hover:bg-gray-50 text-gray-700'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                    <span>Warning</span>
                  </div>
                  <strong className="text-gray-900 font-mono">3</strong>
                </button>

                <button
                  onClick={() => handleSeverityFilter('Pending Action')}
                  className={`w-full flex items-center justify-between p-2 rounded-xl transition-all ${
                    selectedSeverity === 'Pending Action' ? 'bg-blue-50 text-blue-900 font-bold' : 'hover:bg-gray-50 text-gray-700'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                    <span>Pending Action</span>
                  </div>
                  <strong className="text-gray-900 font-mono">4</strong>
                </button>
              </div>

            </div>
          </div>

          {/* RIGHT: Live Alerts Table (lg:col-span-8) */}
          <div className="lg:col-span-8 flex flex-col justify-between min-h-[360px] w-full">
            
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-gray-100 text-gray-400 font-bold text-[11px] pb-3">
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
                      className="hover:bg-blue-50/40 cursor-pointer transition-colors group"
                    >
                      {/* What Happened */}
                      <td className="py-3.5 px-3">
                        <div className="flex items-center gap-2.5">
                          <span className={`w-2 h-2 rounded-full flex-shrink-0 ${alert.dotColor}`} />
                          <span className="font-semibold text-gray-900 group-hover:text-blue-700 transition-colors">
                            {alert.whatHappened}
                          </span>
                        </div>
                      </td>

                      {/* Impact */}
                      <td className="py-3.5 px-3 text-gray-600 font-medium">
                        {alert.impact}
                      </td>

                      {/* Owner */}
                      <td className="py-3.5 px-3">
                        <span className="text-gray-700 font-medium">
                          {alert.owner}
                        </span>
                      </td>

                      {/* Pending Action */}
                      <td className="py-3.5 px-3 text-gray-800 font-medium">
                        {alert.pendingAction}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls matching exact image */}
            <div className="pt-6 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500 font-medium">
              <span>
                Showing {((currentPage - 1) * pageSize) + 1}-{Math.min(currentPage * pageSize, filteredAlerts.length)} of {filteredAlerts.length}
              </span>

              <div className="flex items-center gap-2">
                <button
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  className="w-7 h-7 rounded-lg border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-50 disabled:opacity-30 disabled:pointer-events-none transition-all"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <span className="text-xs font-semibold text-gray-700">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  disabled={currentPage >= totalPages}
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  className="w-7 h-7 rounded-lg border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-50 disabled:opacity-30 disabled:pointer-events-none transition-all"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

          </div>

        </div>
      </div>

    </div>
  );
};
