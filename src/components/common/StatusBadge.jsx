import React from 'react';
import { QUALITY_STATUS, CUSTODY_LOCATION, LIFECYCLE_STATUS } from '../../types/roles';

export const StatusBadge = ({ type = 'quality', status, className = '' }) => {
  if (!status) return null;

  if (type === 'quality') {
    const config = QUALITY_STATUS[status] || { label: status, color: 'bg-gray-100 text-gray-700' };
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${config.color || 'bg-gray-100 text-gray-700 border-gray-200'} ${className}`}>
        <span className={`w-1.5 h-1.5 rounded-full ${status === 'OKST' ? 'bg-[#29BF12]' : status === 'RJST' ? 'bg-[#F4442E]' : 'bg-yellow-500'}`} />
        {config.label}
      </span>
    );
  }

  if (type === 'custody') {
    const config = CUSTODY_LOCATION[status] || { label: status, type: 'default' };
    return (
      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-800 border border-slate-200 ${className}`}>
        <span className="w-1.5 h-1.5 rounded-full bg-slate-500" />
        {config.label}
      </span>
    );
  }

  if (type === 'lifecycle') {
    const config = LIFECYCLE_STATUS[status] || { label: status, color: 'bg-gray-100 text-gray-700' };
    return (
      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${config.color || 'bg-gray-100 text-gray-700'} ${className}`}>
        {config.label}
      </span>
    );
  }

  // Generic status
  const isApproved = status === 'APPROVED' || status === 'PASS' || status === 'COMPLETED' || status === 'FULFILLED';
  const isPending = status === 'PENDING_APPROVAL' || status === 'IN_PROGRESS' || status === 'OPEN';
  const isRejected = status === 'REJECTED' || status === 'FAIL' || status === 'SCRAPPED';

  const colorClass = isApproved
    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
    : isPending
    ? 'bg-amber-50 text-amber-800 border-amber-200'
    : isRejected
    ? 'bg-rose-50 text-rose-800 border-rose-200'
    : 'bg-gray-100 text-gray-700 border-gray-200';

  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border ${colorClass} ${className}`}>
      {status.replace(/_/g, ' ')}
    </span>
  );
};

