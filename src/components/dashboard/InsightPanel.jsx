import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Info, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';

export const InsightPanel = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const items = useErpStore((s) => s.items);
  const purchaseOrders = useErpStore((s) => s.purchaseOrders);
  const componentIdentities = useErpStore((s) => s.componentIdentities);
  const jobWorkPOs = useErpStore((s) => s.jobWorkPOs);
  const vendorReturns = useErpStore((s) => s.vendorReturns);

  // Compile real exceptions
  const pendingEngItems = items.filter(i => i.status === 'PENDING_APPROVAL');
  const pendingPos = purchaseOrders.filter(p => p.status === 'PENDING_APPROVAL');
  const qcAwaiting = componentIdentities.filter(c => c.qualityStatus === 'QC_PENDING');
  const rjstMaterials = componentIdentities.filter(c => c.qualityStatus === 'RJST');
  const outstandingPOs = purchaseOrders.filter(p => p.outstandingQuantity > 0);

  const exceptions = [];

  if (pendingEngItems.length > 0) {
    exceptions.push({
      title: `${pendingEngItems.length} Technical item masters await Engineering Head approval`,
      description: 'Items must be approved before Purchase department can create procurement orders.',
      stat1Label: 'Pending Approval',
      stat1Val: `${pendingEngItems.length} Items`,
      stat2Label: 'Approved Masters',
      stat2Val: `${items.filter(i => i.status === 'APPROVED').length} Items`
    });
  }

  if (pendingPos.length > 0) {
    exceptions.push({
      title: `${pendingPos.length} Purchase Orders pending approval by Purchase Head`,
      description: 'Stores cannot inward receipts until official Purchase Order signoff is completed.',
      stat1Label: 'Pending Signoff',
      stat1Val: `${pendingPos.length} POs`,
      stat2Label: 'Active Suppliers',
      stat2Val: `${new Set(pendingPos.map(p => p.vendorName)).size} Vendors`
    });
  }

  if (qcAwaiting.length > 0) {
    exceptions.push({
      title: `${qcAwaiting.length} Received pieces awaiting IQC Inspector disposition`,
      description: 'Material is stationed in Receiving / IQC Hold bay. Inspect and designate OKST or RJST.',
      stat1Label: 'Awaiting IQC',
      stat1Val: `${qcAwaiting.length} Pieces`,
      stat2Label: 'Passed (OKST)',
      stat2Val: `${componentIdentities.filter(c => c.qualityStatus === 'OKST').length} Pieces`
    });
  }

  if (rjstMaterials.length > 0) {
    exceptions.push({
      title: `${rjstMaterials.length} RJST pieces quarantined requiring return or scrap`,
      description: 'Sub-standard parts must be cleared via Outward Vendor Return DC or scrap disposal.',
      stat1Label: 'Quarantined',
      stat1Val: `${rjstMaterials.length} RJST`,
      stat2Label: 'Returned to Vendor',
      stat2Val: `${vendorReturns.length} Returns`
    });
  }

  if (outstandingPOs.length > 0) {
    const totalOut = outstandingPOs.reduce((acc, p) => acc + (p.outstandingQuantity || 0), 0);
    exceptions.push({
      title: `${totalOut} Units outstanding across active supplier purchase orders`,
      description: 'Vendor delivery follow-up required to prevent production line starvation.',
      stat1Label: 'Outstanding',
      stat1Val: `${totalOut} Units`,
      stat2Label: 'Active POs',
      stat2Val: `${outstandingPOs.length} POs`
    });
  }

  const hasExceptions = exceptions.length > 0;
  const activeException = hasExceptions ? exceptions[currentIndex % exceptions.length] : null;

  const handlePrev = () => {
    if (exceptions.length > 0) {
      setCurrentIndex((prev) => (prev === 0 ? exceptions.length - 1 : prev - 1));
    }
  };

  const handleNext = () => {
    if (exceptions.length > 0) {
      setCurrentIndex((prev) => (prev + 1) % exceptions.length);
    }
  };

  return (
    <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-7 shadow-finsera flex flex-col justify-between">
      {/* Top Header */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-[#1F1F1F] tracking-tight">
            Operational Insight
          </h3>
          <div className="flex items-center gap-1.5">
            <button
              onClick={handlePrev}
              disabled={!hasExceptions}
              className="w-7 h-7 rounded-full border border-gray-200 text-gray-500 hover:text-black flex items-center justify-center disabled:opacity-40 transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleNext}
              disabled={!hasExceptions}
              className="w-7 h-7 rounded-full border border-gray-200 text-gray-500 hover:text-black flex items-center justify-center disabled:opacity-40 transition-colors"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Headline */}
        {hasExceptions ? (
          <div>
            <h4 className="text-xl font-normal text-[#1F1F1F] tracking-tight leading-snug mb-2">
              {activeException.title}
            </h4>
            <p className="text-xs text-[#888888] leading-relaxed">
              {activeException.description}
            </p>
          </div>
        ) : (
          <div className="py-4">
            <div className="flex items-center gap-2 text-emerald-600 mb-2">
              <CheckCircle2 className="w-5 h-5" />
              <span className="text-sm font-bold">Factory Clear</span>
            </div>
            <p className="text-xs text-[#888888] leading-relaxed">
              Everything is clear. No outstanding exceptions or bottlenecks in active operations.
            </p>
          </div>
        )}
      </div>

      {/* Visual Finsera Striped Block */}
      <div className="my-5 relative h-20 rounded-2xl overflow-hidden bg-gradient-to-r from-red-50 to-orange-50/40 border border-red-100 flex items-center">
        {/* Subtle barcode vertical lines */}
        <div className="absolute inset-0 flex justify-between px-3 py-2 opacity-30">
          {Array.from({ length: 48 }).map((_, i) => (
            <div
              key={i}
              className="w-[1.5px] bg-[#F4442E] h-full"
              style={{ opacity: i % 3 === 0 ? 0.8 : 0.3 }}
            />
          ))}
        </div>
        <div className="relative px-5 text-xs font-semibold text-[#F4442E] flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#F4442E] animate-ping" />
          Real-Time Exception Monitoring
        </div>
      </div>

      {/* Lower Metrics Row & Info Icon */}
      <div className="flex items-end justify-between pt-2 border-t border-gray-100">
        <div className="flex items-center gap-6">
          <div>
            <div className="text-base font-bold text-[#1F1F1F]">
              {hasExceptions ? activeException.stat1Val : '0 Alerts'}
            </div>
            <div className="text-[11px] text-[#888888]">
              {hasExceptions ? activeException.stat1Label : 'Pending'}
            </div>
          </div>
          <div>
            <div className="text-base font-bold text-[#1F1F1F]">
              {hasExceptions ? activeException.stat2Val : '0 Records'}
            </div>
            <div className="text-[11px] text-[#888888]">
              {hasExceptions ? activeException.stat2Label : 'Resolved'}
            </div>
          </div>
        </div>

        <button className="text-gray-400 hover:text-gray-700">
          <Info className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

