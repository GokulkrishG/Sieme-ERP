import React from 'react';
import { createPortal } from 'react-dom';
import { X, GitBranch, ArrowLeftRight, Boxes, ShieldCheck } from 'lucide-react';
import { TraceabilityExplorer } from '../traceability/TraceabilityExplorer';

/**
 * PumpTraceabilityModal
 * Standalone high-fidelity pop-up for Forward & Backward genealogy tracing of pumps and assemblies.
 * Enables Managers, QC Inspectors, and Admins to inspect any pump serial right from the header without leaving their current module.
 */
export const PumpTraceabilityModal = ({
  isOpen,
  onClose,
  initialSerial = ''
}) => {
  if (!isOpen || typeof document === 'undefined' || !document.body) {
    return null;
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[99999] flex items-center justify-center p-2 sm:p-4 md:p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200 overflow-y-auto cursor-pointer"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl border border-gray-200 shadow-2xl w-full max-w-7xl max-h-[94vh] flex flex-col overflow-hidden cursor-default relative my-auto animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-emerald-50/80 via-white to-blue-50/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white flex items-center justify-center shadow-md shrink-0">
              <GitBranch className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base sm:text-lg font-extrabold text-gray-900 tracking-tight">
                  Pump Traceability &amp; Genealogy Explorer
                </h2>
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                  <ArrowLeftRight className="w-3 h-3" />
                  Forward &amp; Backward Tracing
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-200">
                  Manager &amp; QC Authority
                </span>
              </div>
              <p className="text-xs text-gray-500 font-normal mt-0.5">
                Full component genealogy, Laser DPM 2D DataMatrix verification, testing certs and supply chain audit.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors cursor-pointer"
              title="Close modal (Esc)"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Traceability Explorer Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-50/50">
          <TraceabilityExplorer key={initialSerial || 'default'} isEmbedded={true} initialSearch={initialSerial} />
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3 border-t border-gray-100 bg-white flex items-center justify-between text-xs text-gray-500">
          <span className="flex items-center gap-1.5 text-gray-600 font-medium">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            Active Module Preserved • Zero Navigation Disruption
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-gray-900 hover:bg-black text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
          >
            Close Traceability
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
