import React, { useState, useMemo } from 'react';
import { 
  X, 
  Download, 
  FileSpreadsheet, 
  Calendar, 
  Search, 
  CheckCircle2, 
  Filter, 
  Building2, 
  UserCheck, 
  Clock, 
  Layers
} from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { DateRangePicker } from './DateRangePicker';
import { getAvailableReports, generateReportDataset } from '../../services/reportGenerationService';
import { exportTableToExcel } from '../../services/excelExportService';
import { getCurrentDateFormatted, parseDateRangeString } from '../../utils/dateUtils';

export const ModuleReportModal = ({
  isOpen = false,
  onClose,
  moduleKey = 'inventory',
  defaultDateRange = null,
  defaultReportId = null
}) => {
  const storeState = useErpStore();
  const activeRole = useErpStore((s) => s.activeRole);
  const currentEmployee = useErpStore((s) => s.currentEmployee);

  // Available reports for current module
  const availableReports = useMemo(() => {
    const list = getAvailableReports(moduleKey);
    return Array.isArray(list) && list.length > 0 ? list : [];
  }, [moduleKey]);

  const [selectedReportId, setSelectedReportId] = useState(
    defaultReportId || availableReports[0]?.id || 'stock_by_rack'
  );

  // Sync defaultReportId if updated externally
  React.useEffect(() => {
    if (defaultReportId && availableReports.some(r => r.id === defaultReportId)) {
      setSelectedReportId(defaultReportId);
    }
  }, [defaultReportId, availableReports]);

  const [dateRange, setDateRange] = useState(
    defaultDateRange && defaultDateRange !== getCurrentDateFormatted() 
      ? defaultDateRange 
      : 'All Dates (Full History)'
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  // Keep selected report ID aligned if moduleKey changes
  React.useEffect(() => {
    if (availableReports.length > 0 && !availableReports.some(r => r.id === selectedReportId)) {
      setSelectedReportId(availableReports[0].id);
    }
  }, [availableReports, selectedReportId]);

  // Initialize dateRange when modal opens
  React.useEffect(() => {
    if (isOpen) {
      if (defaultDateRange && defaultDateRange !== getCurrentDateFormatted()) {
        setDateRange(defaultDateRange);
      } else {
        setDateRange('All Dates (Full History)');
      }
      setCurrentPage(1);
    }
  }, [isOpen]);

  // Selected report configuration
  const activeReportConfig = useMemo(() => {
    return availableReports.find(r => r.id === selectedReportId) || availableReports[0] || null;
  }, [availableReports, selectedReportId]);

  // Parse date range for filtering
  const dateBounds = useMemo(() => {
    return parseDateRangeString(dateRange);
  }, [dateRange]);

  // Generate live dataset safely resolving rows from reportGenerationService
  const reportResult = useMemo(() => {
    try {
      if (!activeReportConfig) return { columns: [], rows: [] };
      const res = generateReportDataset(moduleKey, activeReportConfig.id, storeState, dateBounds);
      if (Array.isArray(res)) {
        return { columns: activeReportConfig.columns || [], rows: res };
      }
      return {
        columns: Array.isArray(res?.columns) ? res.columns : (activeReportConfig.columns || []),
        rows: Array.isArray(res?.rows) ? res.rows : (Array.isArray(res) ? res : [])
      };
    } catch (err) {
      console.warn('generateReportDataset error:', err);
      return { columns: activeReportConfig?.columns || [], rows: [] };
    }
  }, [moduleKey, activeReportConfig, storeState, dateBounds]);

  const rawRows = useMemo(() => {
    if (Array.isArray(reportResult)) return reportResult;
    if (Array.isArray(reportResult?.rows)) return reportResult.rows;
    return [];
  }, [reportResult]);

  // Filter dataset by search query and status filter
  const filteredDataset = useMemo(() => {
    let list = Array.isArray(rawRows) ? rawRows : [];
    if (statusFilter && statusFilter !== 'ALL') {
      const sf = statusFilter.toLowerCase();
      list = list.filter(row => {
        const st = String(row.status || row.reconciliationStatus || row.qualityStatus || '').toLowerCase();
        return st.includes(sf);
      });
    }
    if (!searchQuery.trim()) return list;
    const q = searchQuery.toLowerCase().trim();
    return list.filter(row => 
      row && typeof row === 'object' && Object.values(row).some(val => 
        String(val ?? '').toLowerCase().includes(q)
      )
    );
  }, [rawRows, searchQuery, statusFilter]);

  // Safe dataset guarantee: always an array
  const safeDataset = useMemo(() => {
    return Array.isArray(filteredDataset) ? filteredDataset : [];
  }, [filteredDataset]);

  // Paginated records for preview
  const totalRecords = safeDataset.length;
  const totalPages = Math.ceil(totalRecords / pageSize) || 1;
  const paginatedRows = useMemo(() => {
    const arr = Array.isArray(safeDataset) ? safeDataset : [];
    const start = (currentPage - 1) * pageSize;
    return typeof arr.slice === 'function' ? arr.slice(start, start + pageSize) : [];
  }, [safeDataset, currentPage, pageSize]);

  if (!isOpen) return null;

  const handleExport = () => {
    if (!activeReportConfig || safeDataset.length === 0) {
      alert('No data records available to export for this selection.');
      return;
    }

    const metadata = {
      title: activeReportConfig.title,
      department: moduleKey.toUpperCase(),
      dateRange: dateRange || 'Current Operational Horizon',
      generatedBy: `${currentEmployee?.name || 'Authorized User'} (${(activeRole || 'STAFF').replace(/_CREATOR/g, '_STAFF')})`
    };

    exportTableToExcel(
      activeReportConfig.filename || `${moduleKey}_report`,
      reportResult.columns || activeReportConfig.columns,
      safeDataset,
      metadata
    );
  };

  const moduleNames = {
    engineering: 'Engineering & Specifications',
    inventory: 'Stores & Inventory',
    procurement: 'Procurement & Sourcing',
    quality: 'Quality Assurance & QC',
    production: 'Production & Assembly',
    'job-work': 'Job Work & Subcontracting',
    financial: 'Financial Exposure & PPV',
    accountability: 'Executive Governance'
  };

  return (
    <div 
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150 overflow-y-auto"
    >
      <div 
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl bg-white rounded-3xl shadow-2xl border border-gray-100 flex flex-col max-h-[90vh] overflow-hidden animate-in zoom-in-95 duration-150"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-gray-50 to-white flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100 shadow-2xs">
              <FileSpreadsheet className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-extrabold text-gray-900 tracking-tight">
                  Operational Report Generation & Export
                </h2>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-blue-100/70 text-blue-800">
                  {moduleNames[moduleKey] || moduleKey}
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-0.5">
                Download verified daily operational tracking tables formatted for Excel with complete audit headers.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 hover:text-black flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Top Controls: Report Selector & Date Horizon */}
        <div className="px-6 py-3.5 bg-[#FBFBFC] border-b border-gray-200/70 flex flex-wrap items-center justify-between gap-3 flex-shrink-0">
          {/* Report Type Selector */}
          <div className="flex items-center gap-2 flex-1 min-w-[260px]">
            <span className="text-xs font-bold text-gray-600 uppercase tracking-wider flex-shrink-0">
              Report Type:
            </span>
            <select
              value={selectedReportId}
              onChange={(e) => {
                setSelectedReportId(e.target.value);
                setCurrentPage(1);
              }}
              className="text-xs font-semibold bg-white border border-gray-300 rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-600 shadow-2xs flex-1 cursor-pointer"
            >
              {availableReports.map((rpt) => (
                <option key={rpt.id} value={rpt.id}>
                  {rpt.title}
                </option>
              ))}
            </select>
          </div>

          {/* Date Range Horizon Picker */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <span className="text-xs font-bold text-gray-600 uppercase tracking-wider flex-shrink-0">
              Horizon:
            </span>
            <DateRangePicker 
              value={dateRange} 
              onChange={(newRange) => {
                setDateRange(newRange);
                setCurrentPage(1);
              }}
            />
          </div>
        </div>

        {/* Search & Export Action Bar */}
        <div className="px-6 py-3 border-b border-gray-100 flex items-center justify-between gap-3 bg-white flex-shrink-0">
          <div className="flex items-center gap-2 flex-1 max-w-md">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input 
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search in table preview..."
                className="w-full pl-9 pr-3 py-1.5 rounded-full border border-gray-200 text-xs bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 font-medium"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="text-xs font-semibold bg-gray-50 border border-gray-200 rounded-full px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer text-gray-700 shrink-0"
              title="Filter by record status"
            >
              <option value="ALL">All Statuses</option>
              <option value="OKST">Conforming / OKST</option>
              <option value="RJST">Rejected / Red Bin</option>
              <option value="DISPATCHED">Dispatched</option>
              <option value="RECONCILED">Reconciled</option>
              <option value="APPROVED">Approved</option>
              <option value="PENDING">Pending</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <div className="text-xs text-gray-500 font-medium hidden sm:block">
              <span className="font-bold text-gray-900">{totalRecords}</span> records
            </div>

            <button
              type="button"
              onClick={handleExport}
              disabled={totalRecords === 0}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all shadow-2xs ${
                totalRecords > 0
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer active:scale-95'
                  : 'bg-gray-200 text-gray-400 cursor-not-allowed'
              }`}
              title="Download clean CSV file"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download CSV (.csv)</span>
            </button>

            <button
              type="button"
              onClick={handleExport}
              disabled={totalRecords === 0}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all shadow-2xs ${
                totalRecords > 0
                  ? 'bg-[#0066FF] hover:bg-blue-700 text-white cursor-pointer active:scale-95'
                  : 'bg-gray-200 text-gray-400 cursor-not-allowed'
              }`}
              title="Export formatted Excel report"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Export Excel</span>
            </button>
          </div>
        </div>

        {/* Live Interactive Preview Table */}
        <div className="flex-1 overflow-auto p-6 bg-gray-50/50">
          {totalRecords === 0 ? (
            <div className="py-16 text-center space-y-3 bg-white rounded-2xl border border-dashed border-gray-200 p-6">
              <Calendar className="w-8 h-8 text-gray-300 mx-auto" />
              <div className="text-sm font-bold text-gray-700">No records found for the selected horizon</div>
              <p className="text-xs text-gray-400 max-w-md mx-auto">
                No active operational entries logged for {dateRange}. Adjust the date horizon or search query to view historical movements.
              </p>
              <div className="flex items-center justify-center gap-2 pt-2 flex-wrap">
                {searchQuery && (
                  <button 
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="px-3.5 py-1.5 rounded-full bg-gray-100 text-gray-700 hover:bg-gray-200 font-bold text-xs cursor-pointer transition-colors"
                  >
                    Clear Search Query
                  </button>
                )}
                <button 
                  type="button"
                  onClick={() => setDateRange('All Dates (Full History)')}
                  className="px-4 py-1.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs cursor-pointer transition-colors shadow-2xs"
                >
                  View All Historical Records
                </button>
                <button 
                  type="button"
                  onClick={() => setDateRange('01 Jan 2026 – 31 Dec 2026')}
                  className="px-4 py-1.5 rounded-full bg-blue-50 text-blue-700 hover:bg-blue-100 font-bold text-xs cursor-pointer transition-colors shadow-2xs border border-blue-200"
                >
                  Full Year 2026 Horizon
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-200/80 shadow-2xs overflow-hidden">
              <div className="overflow-x-auto no-scrollbar">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-[#F8FAFC] border-b border-gray-200 text-[10px] font-extrabold text-gray-500 uppercase tracking-wider">
                      {(reportResult.columns || activeReportConfig?.columns || []).map(col => (
                        <th key={col.key} className="py-3 px-3.5 whitespace-nowrap">
                          {col.label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {paginatedRows.map((row, rIdx) => (
                      <tr key={row.id || rIdx} className="hover:bg-blue-50/30 transition-colors">
                        {(reportResult.columns || activeReportConfig?.columns || []).map(col => {
                          const val = row[col.key];
                          const isStatus = col.key.toLowerCase().includes('status') || col.key === 'qcStatus';
                          const isMoney = col.key.toLowerCase().includes('value') || col.key.toLowerCase().includes('cost') || col.key.toLowerCase().includes('rate');
                          const isNumber = col.key.toLowerCase().includes('qty') || col.key.toLowerCase().includes('quantity');

                          return (
                            <td key={col.key} className="py-2.5 px-3.5 text-gray-700 whitespace-nowrap">
                              {isStatus ? (
                                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  String(val).toLowerCase().includes('ok') || String(val).toLowerCase().includes('conforming') || String(val).toLowerCase().includes('active')
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    : String(val).toLowerCase().includes('rj') || String(val).toLowerCase().includes('defect') || String(val).toLowerCase().includes('overdue')
                                    ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                    : 'bg-amber-50 text-amber-800 border border-amber-200'
                                }`}>
                                  {val || '—'}
                                </span>
                              ) : isMoney ? (
                                <span className="font-mono font-bold text-gray-900">
                                  {typeof val === 'number' ? `₹ ${val.toLocaleString('en-IN')}` : (val || '—')}
                                </span>
                              ) : isNumber ? (
                                <span className="font-mono font-medium text-gray-800">
                                  {typeof val === 'number' ? val.toLocaleString('en-IN') : (val || '0')}
                                </span>
                              ) : (
                                <span>{val ?? '—'}</span>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer with Pagination & Auditor Details */}
        <div className="px-6 py-3 border-t border-gray-100 bg-white flex items-center justify-between text-xs text-gray-500 flex-shrink-0">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>Audited Generation • {currentEmployee?.name || 'Administrator'} ({activeRole || 'OPERATOR'})</span>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="px-2.5 py-1 rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-gray-50 font-bold"
              >
                Prev
              </button>
              <span className="font-semibold text-gray-700">
                {currentPage} / {totalPages}
              </span>
              <button
                type="button"
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="px-2.5 py-1 rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-gray-50 font-bold"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
