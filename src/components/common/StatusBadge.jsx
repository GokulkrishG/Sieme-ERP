import React from 'react';
import { QUALITY_STATUS, CUSTODY_LOCATION, LIFECYCLE_STATUS } from '../../types/roles';

export const StatusBadge = ({ type, status, className = '' }) => {
  if (!status) return null;

  // Explicit Custody Location Badge
  if (type === 'custody') {
    const config = CUSTODY_LOCATION[status] || { label: status, type: 'default' };
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-50 text-slate-800 border border-slate-200 shadow-2xs ${className}`}>
        <span className="w-1.5 h-1.5 rounded-full bg-slate-500" />
        {config.label}
      </span>
    );
  }

  // Explicit Lifecycle Status Badge
  if (type === 'lifecycle') {
    const config = LIFECYCLE_STATUS[status] || { label: status, color: 'bg-gray-100 text-gray-700 border-gray-200' };
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${config.color || 'bg-gray-100 text-gray-700 border-gray-200'} shadow-2xs ${className}`}>
        <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70" />
        {config.label}
      </span>
    );
  }

  // Normalize status string
  const s = String(status).toUpperCase().trim();

  // 1. APPROVED / PASS / OKST / ACTIVE
  if (s === 'APPROVED' || s === 'PASS' || s === 'OKST' || s === 'COMPLETED' || s === 'FULFILLED' || s === 'ACTIVE') {
    const label = s === 'OKST' ? 'OKST (Passed)' : s === 'APPROVED' ? 'APPROVED' : s.replace(/_/g, ' ');
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/80 shadow-2xs ${className}`}>
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 flex-shrink-0" />
        <span>{label}</span>
      </span>
    );
  }

  // 2. REJECTED / RJST / FAIL / SCRAPPED / CANCELLED
  if (s === 'REJECTED' || s === 'RJST' || s === 'FAIL' || s === 'SCRAPPED' || s === 'CANCELLED') {
    const label = s === 'RJST' ? 'RJST (Rejected)' : s === 'REJECTED' ? 'REJECTED' : s.replace(/_/g, ' ');
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200/80 shadow-2xs ${className}`}>
        <span className="w-1.5 h-1.5 rounded-full bg-rose-500 flex-shrink-0" />
        <span>{label}</span>
      </span>
    );
  }

  // 3. PENDING_APPROVAL / UNDER_REVIEW / QC_PENDING / IN_PROGRESS / OPEN
  if (s === 'PENDING_APPROVAL' || s === 'UNDER_REVIEW' || s === 'QC_PENDING' || s === 'PENDING' || s === 'IN_PROGRESS' || s === 'OPEN') {
    const label = s === 'QC_PENDING' ? 'QC Pending' : s === 'PENDING_APPROVAL' ? 'PENDING_APPROVAL' : s.replace(/_/g, ' ');
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200/80 shadow-2xs ${className}`}>
        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse flex-shrink-0" />
        <span>{label}</span>
      </span>
    );
  }

  // 4. DRAFT
  if (s === 'DRAFT') {
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-purple-50 text-purple-700 border border-purple-200/80 shadow-2xs ${className}`}>
        <span className="w-1.5 h-1.5 rounded-full bg-purple-500 flex-shrink-0" />
        <span>DRAFT</span>
      </span>
    );
  }

  // 4b. ORDERED
  if (s === 'ORDERED') {
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200/80 shadow-2xs ${className}`}>
        <span className="w-1.5 h-1.5 rounded-full bg-blue-500 flex-shrink-0" />
        <span>ORDERED</span>
      </span>
    );
  }

  // 4b2. SENT_TO_SUPPLIER
  if (s === 'SENT_TO_SUPPLIER' || s === 'SENT TO SUPPLIER') {
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200/80 shadow-2xs ${className}`}>
        <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 flex-shrink-0" />
        <span>SENT TO SUPPLIER</span>
      </span>
    );
  }

  // 4b3. PARTIALLY_RECEIVED
  if (s === 'PARTIALLY_RECEIVED' || s === 'PARTIALLY RECEIVED') {
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200/80 shadow-2xs ${className}`}>
        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 flex-shrink-0" />
        <span>PARTIALLY RECEIVED</span>
      </span>
    );
  }

  // 4c. CLOSED
  if (s === 'CLOSED') {
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-300 shadow-2xs ${className}`}>
        <span className="w-1.5 h-1.5 rounded-full bg-slate-500 flex-shrink-0" />
        <span>CLOSED</span>
      </span>
    );
  }

  // 5. DELETED
  if (s === 'DELETED') {
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-gray-100 text-gray-600 border border-gray-300 shadow-2xs ${className}`}>
        <span className="w-1.5 h-1.5 rounded-full bg-gray-400 flex-shrink-0" />
        <span>DELETED</span>
      </span>
    );
  }

  // 6. Fallback Generic Status
  const qualityConfig = QUALITY_STATUS[s];
  if (qualityConfig) {
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${qualityConfig.color || 'bg-gray-100 text-gray-700 border-gray-200'} shadow-2xs ${className}`}>
        <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70 flex-shrink-0" />
        {qualityConfig.label}
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-gray-100 text-gray-700 border border-gray-200 shadow-2xs ${className}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-gray-400 flex-shrink-0" />
      {s.replace(/_/g, ' ')}
    </span>
  );
};
