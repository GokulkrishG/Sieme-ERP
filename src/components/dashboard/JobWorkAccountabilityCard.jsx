import React from 'react';
import { Calendar, Settings2, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useErpStore } from '../../store/useErpStore';

export const JobWorkAccountabilityCard = () => {
  const jobWorkPOs = useErpStore((s) => s.jobWorkPOs);
  const jobWorkDispatches = useErpStore((s) => s.jobWorkDispatches);
  const jobWorkReturns = useErpStore((s) => s.jobWorkReturns);

  const totalDispatched = jobWorkDispatches.reduce((acc, d) => acc + (d.quantity || 0), 0);
  const totalReturned = jobWorkReturns.reduce((acc, r) => acc + (r.totalReturned || 0), 0);
  const totalAccepted = jobWorkReturns.reduce((acc, r) => acc + (r.acceptedCount || 0), 0);
  const totalRejected = jobWorkReturns.reduce((acc, r) => acc + (r.rejectedCount || 0), 0);
  const outstandingJW = Math.max(0, totalDispatched - totalReturned);

  const reconciliationRate = totalDispatched > 0
    ? Math.round((totalReturned / totalDispatched) * 100)
    : 0;

  const hasData = totalDispatched > 0;

  return (
    <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-7 shadow-finsera relative flex flex-col justify-between">
      {/* Top Header */}
      <div>
        <div className="flex items-start justify-between mb-2">
          <div>
            <h3 className="text-base font-bold text-[#1F1F1F] tracking-tight">
              Job Work Accountability
            </h3>
            <p className="text-xs text-[#888888]">
              Subcontractor custody, returns & piece reconciliation.
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button className="w-7 h-7 rounded-full border border-[#EBEBEB] text-[#888888] hover:text-[#272727] flex items-center justify-center">
              <Calendar className="w-3 h-3" />
            </button>
            <button className="w-7 h-7 rounded-full border border-[#EBEBEB] text-[#888888] hover:text-[#272727] flex items-center justify-center">
              <Settings2 className="w-3 h-3" />
            </button>
            <Link to="/job-work" className="w-7 h-7 rounded-full border border-[#EBEBEB] text-[#888888] hover:text-[#272727] flex items-center justify-center">
              <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {/* Big KPI & Legend */}
        <div className="flex items-baseline justify-between mt-4">
          <div className="flex items-baseline gap-1.5">
            <span className="text-4xl font-extralight text-[#1F1F1F]">
              {reconciliationRate}%
            </span>
            <span className="text-emerald-500 text-xs font-bold">▲</span>
          </div>

          <div className="flex items-center gap-3 text-xs text-[#666]">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#E6943C]" />
              <span>Dispatched ({totalDispatched})</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#29BF12]" />
              <span>Returned ({totalReturned})</span>
            </div>
          </div>
        </div>
      </div>

      {/* Visual Chart with Finsera Lollipop Peak */}
      <div className="relative h-28 my-2 flex items-end">
        {/* Subtle vertical hairline bars */}
        <div className="w-full flex items-end justify-between gap-1 h-20 px-2">
          {Array.from({ length: 32 }).map((_, i) => {
            const isPeak = i === 18;
            const height = isPeak ? 95 : Math.max(12, ((i * 4) % 40) + 10);
            return (
              <div key={i} className="flex-1 flex flex-col items-center">
                {isPeak && hasData && (
                  <div className="w-2.5 h-2.5 rounded-full bg-[#E6943C] ring-4 ring-[#E6943C]/20 mb-1 animate-pulse" />
                )}
                <div
                  className={`w-full rounded-t-sm transition-all ${
                    isPeak && hasData ? 'bg-[#E6943C]' : 'bg-orange-100/60'
                  }`}
                  style={{ height: `${hasData ? height : 5}%` }}
                />
              </div>
            );
          })}
        </div>

        {/* Floating Tooltip */}
        {hasData && (
          <div className="absolute top-2 right-12 bg-white/90 backdrop-blur-sm border border-orange-200 px-3 py-1.5 rounded-xl shadow-sm text-xs">
            <div className="font-bold text-orange-700">{outstandingJW} Units with Vendor</div>
            <div className="text-[10px] text-gray-500">{totalAccepted} Accepted, {totalRejected} RJST</div>
          </div>
        )}
      </div>

      {/* Days row */}
      <div className="flex items-center justify-between text-[11px] text-[#888888] pt-2 border-t border-gray-100">
        <span>Sat</span>
        <span>Sun</span>
        <span>Fri</span>
        <span>Thu</span>
        <span>Wed</span>
        <span>Tue</span>
        <span>Mon</span>
      </div>
    </div>
  );
};

