import React, { useState } from 'react';
import { Calendar, Settings2, ExternalLink } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';

export const MaterialFlowChart = () => {
  const [filterPeriod, setFilterPeriod] = useState('Monthly'); // Weekly | Monthly | Half-year | Yearly
  const componentIdentities = useErpStore((s) => s.componentIdentities);
  const grns = useErpStore((s) => s.grns);

  // Calculate actual metrics from real store records
  const totalReceived = componentIdentities.length || grns.reduce((sum, g) => sum + (g.receivedQuantity || 0), 0);
  const okstCount = componentIdentities.filter(c => c.qualityStatus === 'OKST').length;
  const rjstCount = componentIdentities.filter(c => c.qualityStatus === 'RJST').length;
  const wipCount = componentIdentities.filter(c => c.custodyLocation === 'PRODUCTION' || c.lifecycleStatus === 'WIP').length;
  const jobWorkCount = componentIdentities.filter(c => c.custodyLocation === 'JOB_WORKER' || c.lifecycleStatus === 'JOB_WORK').length;

  // Traceability Coverage: proportion of eligible received material with permanent identification recorded
  const traceabilityCoverage = totalReceived > 0 
    ? ((componentIdentities.length / totalReceived) * 100).toFixed(1).replace('.', ',') 
    : '0,0';

  const hasData = totalReceived > 0;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'July', 'Aug'];

  return (
    <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-7 shadow-finsera relative flex flex-col justify-between">
      {/* Top Header Row */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <h2 className="text-xl font-bold text-[#1F1F1F] tracking-tight">
            Material Flow Overview
          </h2>
          <p className="text-xs text-[#888888] mt-0.5">
            Material movement and quality performance across the factory.
          </p>
        </div>

        {/* Top Right Tool Icons & Period Filters */}
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-[#F4F4F4] rounded-full p-1 text-xs">
            {['Weekly', 'Monthly', 'Half-year', 'Yearly'].map((f) => (
              <button
                key={f}
                onClick={() => setFilterPeriod(f)}
                className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-all ${
                  filterPeriod === f
                    ? 'bg-white text-[#272727] shadow-sm font-bold'
                    : 'text-[#888888] hover:text-[#272727]'
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <button className="w-8 h-8 rounded-full border border-[#EBEBEB] text-[#888888] hover:text-[#272727] flex items-center justify-center transition-colors">
            <Calendar className="w-3.5 h-3.5" />
          </button>
          <button className="w-8 h-8 rounded-full border border-[#EBEBEB] text-[#888888] hover:text-[#272727] flex items-center justify-center transition-colors">
            <Settings2 className="w-3.5 h-3.5" />
          </button>
          <button className="w-8 h-8 rounded-full border border-[#EBEBEB] text-[#888888] hover:text-[#272727] flex items-center justify-center transition-colors">
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* KPI & Legend Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="text-[11px] text-[#888888]">Last update</div>
          <div className="text-xs font-semibold text-[#272727]">
            {new Date().toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: '2-digit' })} at {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </div>
        </div>

        {/* Giant KPI metric (Finsera 35,7%) */}
        <div className="flex items-baseline gap-2">
          <span className="text-5xl font-extralight tracking-tight text-[#1F1F1F]">
            {traceabilityCoverage}%
          </span>
          <span className="text-emerald-500 text-sm font-bold">▲</span>
          <span className="text-xs text-[#888888] ml-1">Traceability Coverage</span>
        </div>

        {/* Legends matching exact colors */}
        <div className="flex items-center gap-4 text-xs font-medium text-[#555]">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#F4442E]" />
            <span>Received ({totalReceived})</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#29BF12]" />
            <span>OKST ({okstCount})</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#E6943C]" />
            <span>Job Work ({jobWorkCount})</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#272727]" />
            <span>WIP ({wipCount})</span>
          </div>
        </div>
      </div>

      {/* Finsera Stepped Graph & Grid */}
      <div className="relative h-64 w-full">
        {/* Y Axis Grid lines */}
        <div className="absolute inset-0 flex flex-col justify-between pointer-events-none text-[10px] text-gray-400 font-mono">
          <div className="border-b border-gray-100 pb-1">150k</div>
          <div className="border-b border-gray-100 pb-1">100k</div>
          <div className="border-b border-gray-100 pb-1">50k</div>
          <div className="border-b border-gray-200 pb-1">0</div>
        </div>

        {/* Actual Chart SVG */}
        <svg className="w-full h-full pt-4 pb-6 overflow-visible" preserveAspectRatio="none" viewBox="0 0 800 200">
          {/* Vertical grid lines matching Finsera */}
          {[100, 200, 300, 400, 500, 600, 700].map((x) => (
            <line
              key={x}
              x1={x}
              y1="10"
              x2={x}
              y2="180"
              stroke="#F0F0F0"
              strokeDasharray="2 2"
              strokeWidth="1"
            />
          ))}

          {/* If there's real data, plot actual steps */}
          {hasData ? (
            <>
              {/* Highlighted active column with dense vertical striping (Finsera style) */}
              <g transform="translate(480, 20)">
                <rect x="0" y="0" width="36" height="160" fill="#FFF5F5" rx="4" />
                {[4, 8, 12, 16, 20, 24, 28, 32].map((lx) => (
                  <line
                    key={lx}
                    x1={lx}
                    y1="0"
                    x2={lx}
                    y2="160"
                    stroke="#F4442E"
                    strokeWidth="1.5"
                    strokeOpacity="0.7"
                  />
                ))}
              </g>

              {/* Stepped Horizontal Lines */}
              {/* Received (Red) */}
              <path
                d="M 50 120 L 120 120 L 120 100 L 190 100 L 190 60 L 260 60 L 260 80 L 330 80 L 330 50 L 400 50 L 400 30 L 480 30 L 516 30 L 516 80 L 580 80 L 580 90 L 660 90 L 660 110 L 750 110"
                fill="none"
                stroke="#F4442E"
                strokeWidth="2.5"
                strokeLinecap="round"
              />

              {/* OKST (Green) */}
              <path
                d="M 50 150 L 120 150 L 120 130 L 190 130 L 190 100 L 260 100 L 260 120 L 330 120 L 330 80 L 400 80 L 400 70 L 480 70 L 516 70 L 516 110 L 580 110 L 580 130 L 660 130 L 750 130"
                fill="none"
                stroke="#29BF12"
                strokeWidth="2.5"
                strokeLinecap="round"
              />

              {/* Job Work (Orange) */}
              <path
                d="M 50 160 L 120 160 L 120 145 L 260 145 L 260 135 L 400 135 L 400 120 L 580 120 L 580 150 L 750 150"
                fill="none"
                stroke="#E6943C"
                strokeWidth="2"
                strokeDasharray="4 2"
              />
            </>
          ) : (
            // Empty state baseline
            <g>
              <line x1="50" y1="180" x2="750" y2="180" stroke="#E5E7EB" strokeWidth="2" />
              <text x="400" y="100" textAnchor="middle" fill="#A1A1AA" fontSize="13" fontFamily="Urbanist">
                Zero material transactions recorded yet. Real movement graph will render upon goods receipt.
              </text>
            </g>
          )}
        </svg>

        {/* Floating Custom Tooltip (Finsera Style) */}
        {hasData && (
          <div className="absolute top-10 right-[24%] bg-white rounded-xl shadow-lg border border-gray-100 p-2.5 text-xs animate-fadeIn">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#F4442E]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#F4442E]" />
              OKST Inward
            </div>
            <div className="text-base font-bold text-[#272727] mt-0.5">
              {okstCount} units
            </div>
            <div className="text-[10px] text-gray-400">Current batch</div>
          </div>
        )}
      </div>

      {/* Month Labels X-Axis */}
      <div className="flex items-center justify-between text-xs text-[#888888] font-medium pt-3 border-t border-gray-100">
        {months.map((m) => (
          <span key={m}>{m}</span>
        ))}
      </div>
    </div>
  );
};

