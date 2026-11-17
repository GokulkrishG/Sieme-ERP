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

  // Filter visible columns based on responsive breakpoints
  const visibleColumns = roleAllowedColumns.filter(col => {
    if (col.priority === 1) return true;
    if (col.priority === 2 && windowWidth >= 1024) return true;
    if (col.priority === 3 && windowWidth >= 768) return true;
    return false;
  });

  // Columns hidden by responsive priority that will be placed into row detail
  const hiddenColumns = roleAllowedColumns.filter(col => !visibleColumns.includes(col));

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
    const val = row[col.key];
    if (val === null || val === undefined) return <span className="text-gray-300">—</span>;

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
      const isPositive = String(val).toLowerCase().includes('okst') || 
                         String(val).toLowerCase().includes('complete') || 
                         String(val).toLowerCase().includes('on time') || 
                         String(val).toLowerCase().includes('pass') ||
                         String(val).toLowerCase().includes('verified');
      const isNegative = String(val).toLowerCase().includes('rjst') || 
                         String(val).toLowerCase().includes('reject') || 
                         String(val).toLowerCase().includes('overdue') || 
                         String(val).toLowerCase().includes('critical');

      return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
          isPositive
            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
            : isNegative
            ? 'bg-rose-50 text-rose-800 border border-rose-200'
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
            <th className="py-3 px-3.5 w-8"></th>
            {visibleColumns.map((col, idx) => (
              <th 
                key={col.key} 
                style={{ minWidth: col.minWidth || '100px' }}
                className={`py-3 px-4 ${col.align === 'right' ? 'text-right' : (col.align === 'center' ? 'text-center' : 'text-left')} ${
                  idx === 0 ? 'sticky left-0 bg-[#F8FAFC] z-20 border-r border-gray-200/60' : ''
                }`}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>

        {/* Table Body */}
        <tbody className="divide-y divide-gray-100 bg-white">
          {data.map((row, idx) => {
            const isExpanded = expandedRowId === (row.id || idx);

            return (
              <React.Fragment key={row.id || idx}>
                <tr 
                  onClick={() => toggleRowExpand(row.id || idx)}
                  className={`hover:bg-blue-50/40 transition-colors cursor-pointer group ${
                    isExpanded ? 'bg-blue-50/60 font-semibold' : ''
                  }`}
                >
                  {/* Expand Chevron Column */}
                  <td className="py-3 px-3.5 text-gray-400 group-hover:text-blue-600 w-8">
                    {isExpanded ? (
                      <ChevronDown className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5" />
                    )}
                  </td>

                  {/* Dynamic Cell Rendering */}
                  {visibleColumns.map((col, cIdx) => (
                    <td 
                      key={col.key}
                      className={`py-3 px-4 ${col.align === 'right' ? 'text-right' : (col.align === 'center' ? 'text-center' : 'text-left')} ${
                        cIdx === 0 ? 'sticky left-0 bg-white group-hover:bg-blue-50/40 z-10 border-r border-gray-100' : ''
                      }`}
                    >
                      {renderCellValue(row, col)}
                    </td>
                  ))}
                </tr>

                {/* Expanded Row Detail Pane */}
                {isExpanded && (
                  <tr className="bg-gray-50/70 border-b border-gray-200">
                    <td colSpan={visibleColumns.length + 1} className="p-4 sm:p-5">
                      <div className="space-y-4">
                        
                        {/* Hidden Priority Columns */}
                        {hiddenColumns.length > 0 && (
                          <div>
                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-2">
                              Additional Record Parameters
                            </span>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-white p-3.5 rounded-xl border border-gray-200">
                              {hiddenColumns.map(hCol => (
                                <div key={hCol.key}>
                                  <span className="text-[10px] text-gray-400 block">{hCol.label}</span>
                                  <span className="text-xs font-semibold text-gray-900 block mt-0.5">
                                    {renderCellValue(row, hCol)}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Second-by-Second Event Timeline */}
                        {row.timeline && (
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
                        )}

                        {/* Row Level Action Buttons */}
                        {actions && actions.length > 0 && (
                          <div className="flex items-center gap-2 pt-1">
                            {actions.map((act) => (
                              <button
                                key={act}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (onAction) onAction(act, row);
                                  else alert(`Action "${act}" executed on ${row.id || 'record'}`);
                                }}
                                className="px-3 py-1.5 rounded-full bg-[#0F172A] text-white text-xs font-bold hover:bg-black transition-all shadow-2xs active:scale-95"
                              >
                                {act}
                              </button>
                            ))}
                          </div>
                        )}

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
