import React, { useState, useEffect } from 'react';
import { 
  ChevronDown, 
  ChevronRight, 
  ExternalLink, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  FileText
} from 'lucide-react';
import { formatIndianCurrency } from '../../types/domain';

export const ResponsiveTable = ({
  columns = [],
  data = [],
  userRole = 'SUPER_ADMIN',
  actions = [],
  onAction = null,
  emptyMessage = 'No matching records found'
}) => {
  const [expandedRowId, setExpandedRowId] = useState(null);
  const [windowWidth, setWindowWidth] = useState(
    typeof window !== 'undefined' ? window.innerWidth : 1280
  );

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isCeoOrAdmin = userRole === 'SUPER_ADMIN' || userRole === 'ADMIN' || userRole === 'CEO';

  // Filter columns by role
  const roleAllowedColumns = columns.filter(col => {
    if (col.roles && !col.roles.includes(userRole)) {
      if (col.type === 'money' && !isCeoOrAdmin) return false;
    }
    return true;
  });

  // Filter visible columns: show all role-allowed columns on desktop / tablet
  const visibleColumns = roleAllowedColumns;
  const hiddenColumns = [];

  const toggleRowExpand = (id) => {
    setExpandedRowId(prev => prev === id ? null : id);
  };

  const renderDaysBadge = (days) => {
    const num = Number(days) || 0;
    if (num <= 0) {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
          On time
        </span>
      );
    }
    if (num <= 3) {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
          +{num}d (1-3)
        </span>
      );
    }
    if (num <= 7) {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-orange-50 text-orange-800 border border-orange-200">
          +{num}d (4-7)
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-800 border border-rose-200">
        +{num}d (8+)
      </span>
    );
  };

  const renderCellValue = (row, col) => {
    let val = row[col.key];
    if (val === null || val === undefined) {
      if (col.key === 'qty' && row.quantity !== undefined) val = row.quantity;
      else if (col.key === 'quantity' && row.qty !== undefined) val = row.qty;
      else if (col.key === 'item' && (row.itemName || row.itemCode || row.description)) val = row.itemName || row.description || row.itemCode;
      else if (col.key === 'value' && (row.totalAmount || row.tiedCapital || row.amount)) val = row.totalAmount || row.tiedCapital || row.amount;
      else if (col.key === 'supplier' && (row.vendorName || row.vendor || row.supplierName)) val = row.vendorName || row.vendor || row.supplierName;
      else if (col.key === 'grnNo' && row.grnNumber) val = row.grnNumber;
      else if (col.key === 'grnNumber' && row.grnNo) val = row.grnNo;
      else if (col.key === 'poNo' && row.poNumber) val = row.poNumber;
      else if (col.key === 'poNumber' && row.poNo) val = row.poNo;
    }
    if (val === null || val === undefined || val === '' || val === 'undefined' || val === 'null') {
      return <span className="text-gray-400 font-bold font-mono text-xs">-</span>;
    }

    if (col.type === 'money') {
      return (
        <span className="font-mono font-bold text-gray-900">
          {formatIndianCurrency(val)}
        </span>
      );
    }

    if (col.type === 'days') {
      return renderDaysBadge(val);
    }

    if (col.type === 'status') {
      const valLower = String(val).toLowerCase();
      const isPositive = valLower.includes('okst') || 
                         valLower.includes('complete') || 
                         valLower.includes('on time') || 
                         valLower.includes('pass') ||
                         valLower.includes('verified') ||
                         valLower.includes('decrease') ||
                         valLower.includes('favorable') ||
                         valLower.includes('ready') ||
                         valLower.includes('audited');
      const isNegative = valLower.includes('rjst') || 
                         valLower.includes('reject') || 
                         valLower.includes('overdue') || 
                         valLower.includes('critical') ||
                         valLower.includes('increase') ||
                         valLower.includes('unfavorable') ||
                         valLower.includes('blocked');
      const isNeutral = valLower.includes('stable') || 
                        valLower.includes('unchanged');

      return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
          isPositive
            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
            : isNegative
            ? 'bg-rose-50 text-rose-800 border border-rose-200'
            : isNeutral
            ? 'bg-slate-100 text-slate-700 border border-slate-300'
            : 'bg-amber-50 text-amber-800 border border-amber-200'
        }`}>
          {val}
        </span>
      );
    }

    if (col.type === 'link') {
      return (
        <span className="font-mono font-bold text-blue-700 hover:underline flex items-center gap-1">
          {val}
        </span>
      );
    }

    if (col.type === 'number') {
      return <span className="font-mono font-medium">{val.toLocaleString('en-IN')}</span>;
    }

    return <span>{val}</span>;
  };

  if (data.length === 0) {
    return (
      <div className="py-12 text-center text-xs text-gray-400 font-medium">
        {emptyMessage}
      </div>
    );
  }

  // Mobile View (< 640px): Render as Responsive Cards
  if (windowWidth < 640) {
    return (
      <div className="space-y-3 p-1">
        {data.map((row, idx) => {
          const isExpanded = expandedRowId === (row.id || idx);
          const firstCol = roleAllowedColumns[0];
          const primaryCols = roleAllowedColumns.slice(1, 4);

          return (
            <div 
              key={row.id || idx}
              onClick={() => toggleRowExpand(row.id || idx)}
              className="p-4 rounded-2xl bg-white border border-gray-200/90 shadow-2xs space-y-3 active:scale-[0.99] transition-all cursor-pointer min-h-[44px]"
            >
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                    {firstCol?.label}
                  </span>
                  <span className="text-sm font-bold text-[#0F172A] font-mono mt-0.5 block">
                    {row[firstCol?.key]}
                  </span>
                </div>
                {row.status && (
                  <div>
                    {renderCellValue(row, { key: 'status', type: 'status' })}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs pt-1 border-t border-gray-100">
                {primaryCols.map(col => (
                  <div key={col.key}>
                    <span className="text-[10px] text-gray-400 block">{col.label}:</span>
                    <span className="font-medium text-gray-800">{renderCellValue(row, col)}</span>
                  </div>
                ))}
              </div>

              {isExpanded && (
                <div className="pt-3 border-t border-gray-100 space-y-2 text-xs bg-gray-50/60 p-3 rounded-xl animate-in fade-in duration-150">
                  <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">
                    Extended Attributes & Timeline
                  </span>
                  {roleAllowedColumns.slice(4).map(col => (
                    <div key={col.key} className="flex justify-between py-0.5">
                      <span className="text-gray-400">{col.label}:</span>
                      <span className="font-semibold text-gray-800">{renderCellValue(row, col)}</span>
                    </div>
                  ))}
                  {row.timeline && (
                    <div className="pt-2 border-t border-gray-200/70 space-y-1">
                      <span className="text-[10px] font-bold text-gray-400 uppercase block">Event History</span>
                      {row.timeline.map((t, tidx) => (
                        <div key={tidx} className="text-[11px] text-gray-600">
                          <span className="font-mono text-gray-400 text-[10px] mr-2">{t.time}</span>
                          <span>{t.event}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  // Desktop & Tablet View: Structured Scrollable Table
  return (
    <div className="relative overflow-x-auto no-scrollbar border border-gray-100 rounded-2xl shadow-2xs">
      <table className="w-full text-left text-xs min-w-max border-collapse">
        {/* Sticky Header Row */}
        <thead>
          <tr className="bg-[#F8FAFC] border-b border-gray-200/80 text-[10px] font-extrabold text-gray-500 uppercase tracking-wider sticky top-0 z-20 shadow-2xs">
            {visibleColumns.map((col) => (
              <th 
                key={col.key} 
                style={{ minWidth: col.minWidth || '100px' }}
                className={`py-3 px-4 ${col.align === 'right' ? 'text-right' : (col.align === 'center' ? 'text-center' : 'text-left')}`}
              >
                {col.label}
              </th>
            ))}
            {actions && actions.length > 0 && (
              <th className="py-3 px-4 text-center font-extrabold text-gray-500 uppercase tracking-wider text-[10px] min-w-[140px]">
                Actions
              </th>
            )}
          </tr>
        </thead>

        {/* Table Body */}
        <tbody className="divide-y divide-gray-100 bg-white">
          {data.map((row, idx) => {
            const hasTimeline = Array.isArray(row.timeline) && row.timeline.length > 0;
            const isExpanded = hasTimeline && expandedRowId === (row.id || idx);

            return (
              <React.Fragment key={row.id || idx}>
                <tr 
                  onClick={() => {
                    if (hasTimeline) toggleRowExpand(row.id || idx);
                  }}
                  className={`hover:bg-blue-50/40 transition-colors ${hasTimeline ? 'cursor-pointer' : ''} ${
                    isExpanded ? 'bg-blue-50/60 font-semibold' : ''
                  }`}
                >
                  {/* Dynamic Cell Rendering without overlapping sticky headers */}
                  {visibleColumns.map((col) => (
                    <td 
                      key={col.key}
                      className={`py-3 px-4 ${col.align === 'right' ? 'text-right' : (col.align === 'center' ? 'text-center' : 'text-left')}`}
                    >
                      {renderCellValue(row, col)}
                    </td>
                  ))}

                  {/* Direct Row Level Action Buttons (e.g. Approve & Reject for PR) */}
                  {actions && actions.length > 0 && (
                    <td className="py-3 px-4 text-center">
                      <div className="flex items-center justify-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                        {actions.map((act) => {
                          const statusUpper = String(row.status || '').toUpperCase();
                          const isApproved = statusUpper === 'APPROVED';
                          const isRejected = statusUpper === 'REJECTED';
                          const isApproveBtn = act.toLowerCase().includes('approve');
                          const isRejectBtn = act.toLowerCase().includes('reject');

                          if (isApproved && isApproveBtn) {
                            return (
                              <span key={act} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold">
                                ✓ Approved
                              </span>
                            );
                          }
                          if (isRejected && isRejectBtn) {
                            return (
                              <span key={act} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-bold">
                                ✕ Rejected
                              </span>
                            );
                          }

                          return (
                            <button
                              key={act}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                if (onAction) onAction(act, row);
                              }}
                              className={`px-3 py-1 rounded-full text-xs font-bold transition-all shadow-2xs active:scale-95 ${
                                isApproveBtn 
                                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white' 
                                  : (isRejectBtn 
                                      ? 'bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200' 
                                      : 'bg-[#0F172A] hover:bg-black text-white')
                              }`}
                            >
                              {act}
                            </button>
                          );
                        })}
                      </div>
                    </td>
                  )}
                </tr>

                {/* Expanded Row Detail Pane (ONLY rendered when record has an actual timeline) */}
                {isExpanded && hasTimeline && (
                  <tr className="bg-gray-50/70 border-b border-gray-200">
                    <td colSpan={visibleColumns.length + (actions?.length ? 1 : 0)} className="p-4 sm:p-5">
                      <div className="bg-white p-3.5 rounded-xl border border-gray-200 space-y-2">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                          Immutable Forensic Audit Timeline
                        </span>
                        <div className="space-y-1.5">
                          {row.timeline.map((t, tidx) => (
                            <div key={tidx} className="flex items-center gap-3 text-xs">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 flex-shrink-0" />
                              <span className="font-mono text-[10.5px] text-gray-400 w-36 flex-shrink-0">{t.time}</span>
                              <span className="text-gray-700">{t.event}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
