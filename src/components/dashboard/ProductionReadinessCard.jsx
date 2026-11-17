import React from 'react';
import { Calendar, Settings2, ExternalLink } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';

export const ProductionReadinessCard = () => {
  const manufacturingOrders = useErpStore((s) => s.manufacturingOrders);
  const componentIdentities = useErpStore((s) => s.componentIdentities);

  // Planned production quantity from active MOs
  const plannedQty = manufacturingOrders.reduce((sum, m) => sum + (m.targetQuantity || 0), 0);
  const availableOkst = componentIdentities.filter(c => c.qualityStatus === 'OKST' && c.lifecycleStatus !== 'CONSUMED').length;
  const issuedWip = componentIdentities.filter(c => c.lifecycleStatus === 'WIP').length;

  const readinessPercent = plannedQty > 0 
    ? Math.min(100, Math.round((availableOkst / plannedQty) * 100))
    : 0;

  const hasData = plannedQty > 0 || availableOkst > 0;

  return (
    <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-7 shadow-finsera relative flex flex-col justify-between">
      {/* Top Header */}
      <div>
        <div className="flex items-start justify-between mb-2">
          <div>
            <h3 className="text-base font-bold text-[#1F1F1F] tracking-tight">
              Production Readiness
            </h3>
            <p className="text-xs text-[#888888]">
              Component loading & available OKST material for MOs.
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button className="w-7 h-7 rounded-full border border-[#EBEBEB] text-[#888888] hover:text-[#272727] flex items-center justify-center">
              <Calendar className="w-3 h-3" />
            </button>
            <button className="w-7 h-7 rounded-full border border-[#EBEBEB] text-[#888888] hover:text-[#272727] flex items-center justify-center">
              <Settings2 className="w-3 h-3" />
            </button>
            <button className="w-7 h-7 rounded-full border border-[#EBEBEB] text-[#888888] hover:text-[#272727] flex items-center justify-center">
              <ExternalLink className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Big KPI & Legend */}
        <div className="flex items-baseline justify-between mt-4">
          <div className="flex items-baseline gap-1.5">
            <span className="text-4xl font-extralight text-[#1F1F1F]">
              {readinessPercent}%
            </span>
            <span className="text-emerald-500 text-xs font-bold">▲</span>
          </div>

          <div className="flex items-center gap-3 text-xs text-[#666]">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-gray-300" />
              <span>Planned ({plannedQty})</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#29BF12]" />
              <span>Available ({availableOkst})</span>
            </div>
          </div>
        </div>
      </div>

      {/* Visual Chart with Finsera Lollipop Peak */}
      <div className="relative h-28 my-2 flex items-end">
        {/* Subtle vertical hairline bars */}
        <div className="w-full flex items-end justify-between gap-1 h-20 px-2">
          {Array.from({ length: 32 }).map((_, i) => {
            const isPeak = i === 22;
            const height = isPeak ? 100 : Math.max(15, (i * 3) % 45 + 10);
            return (
              <div key={i} className="flex-1 flex flex-col items-center">
                {isPeak && hasData && (
                  <div className="w-2.5 h-2.5 rounded-full bg-[#29BF12] ring-4 ring-[#29BF12]/20 mb-1 animate-pulse" />
                )}
                <div
                  className={`w-full rounded-t-sm transition-all ${
                    isPeak && hasData ? 'bg-[#29BF12]' : 'bg-emerald-100/60'
                  }`}
                  style={{ height: `${hasData ? height : 5}%` }}
                />
              </div>
            );
          })}
        </div>

        {/* Floating Tooltip matching Finsera */}
        {hasData && (
          <div className="absolute top-2 right-12 bg-white/90 backdrop-blur-sm border border-emerald-200 px-3 py-1.5 rounded-xl shadow-sm text-xs">
            <div className="font-bold text-emerald-700">{availableOkst} Pieces OKST</div>
            <div className="text-[10px] text-gray-500">{issuedWip} in Floor WIP</div>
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

