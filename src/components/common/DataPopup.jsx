import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  X, 
  Search, 
  Download, 
  Filter, 
  SlidersHorizontal, 
  Clock, 
  ExternalLink, 
  BarChart2, 
  ChevronLeft, 
  ChevronRight,
  Layers,
  Check
} from 'lucide-react';
import { useDataPopup } from '../../store/useDataPopup';
import { useErpStore } from '../../store/useErpStore';
import { POPUP_REGISTRY } from '../../services/popupRegistry';
import { ResponsiveTable } from './ResponsiveTable';
import { exportTableToExcel } from '../../services/excelExportService';

export const DataPopup = () => {
  const { isOpen, popupId, context, closePopup } = useDataPopup();
  const activeRole = useErpStore((s) => s.activeRole);

  const [activeChipFilter, setActiveChipFilter] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [showCharts, setShowCharts] = useState(false);
  const [showColumnMenu, setShowColumnMenu] = useState(false);
  const [hiddenColumnKeys, setHiddenColumnKeys] = useState([]);
  
  const modalRef = useRef(null);

  const config = POPUP_REGISTRY[popupId] || (popupId ? {
    title: context?.title || 'Data Audit Details',
    subtitle: 'System verified records and operational parameters',
    section: 'overview',
    chips: [],
    columns: [
      { key: 'id', label: 'Reference ID', type: 'link', align: 'left', minWidth: '120px', priority: 1 },
      { key: 'title', label: 'Item / Event', type: 'text', align: 'left', minWidth: '180px', priority: 1 },
      { key: 'status', label: 'Status', type: 'status', align: 'center', minWidth: '110px', priority: 1 }
    ],
    data: context?.data || [
      { id: 'REC-01', title: context?.title || 'Active Operational Record', status: 'Conforming' }
    ]
  } : null);

  // Sync initial chip filter from context if provided
  useEffect(() => {
    if (context?.status) {
      setActiveChipFilter(context.status);
    } else {
      setActiveChipFilter(null);
    }
    setSearchQuery('');
    setCurrentPage(1);
  }, [popupId, context]);

  // Handle ESC key press to close
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        closePopup();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, closePopup]);

  if (!isOpen || !config) return null;

  // Filter Data
  const filteredData = (config.data || []).filter(item => {
    // 1. Chip status filter
    if (activeChipFilter && activeChipFilter !== 'all') {
      const itemStatus = String(item.status || item.severity || item.zone || item.type || item.user || '').toLowerCase();
      const chipKey = String(activeChipFilter).toLowerCase();
      if (!itemStatus.includes(chipKey)) {
        return false;
      }
    }

    // 2. Search query filter across all column fields
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matches = Object.values(item).some(val => 
        String(val).toLowerCase().includes(q)
      );
      if (!matches) return false;
    }

    return true;
  });

  // Pagination
  const totalRecords = filteredData.length;
  const totalPages = Math.ceil(totalRecords / pageSize) || 1;
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedData = filteredData.slice(startIndex, startIndex + pageSize);

  // Effective columns minus user-hidden columns
  const effectiveColumns = (config.columns || []).filter(c => !hiddenColumnKeys.includes(c.key));
  const isWide = effectiveColumns.length >= 7;

  const handleChipClick = (chip) => {
    if (activeChipFilter === chip.id) {
      setActiveChipFilter(null);
    } else {
      setActiveChipFilter(chip.id);
    }
    setCurrentPage(1);
  };

  const handleExport = () => {
    exportTableToExcel(popupId || 'audit_export', effectiveColumns, filteredData);
  };

  const toggleColumnVisibility = (key) => {
    setHiddenColumnKeys(prev => 
      prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
    );
  };

  const nowIST = new Date().toLocaleTimeString('en-GB', { hour12: false });

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={(e) => {
        if (e.target === e.currentTarget) closePopup();
      }}
    >
      <div 
        ref={modalRef}
        style={{
          width: isWide ? 'min(980px, calc(100vw - 32px))' : 'min(760px, calc(100vw - 32px))',
          maxHeight: 'calc(100dvh - 48px)'
        }}
        className="bg-white rounded-[28px] border border-[#E9EEF4] shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-150"
      >
        
        {/* ============================================================ */}
        {/* 1. FIXED HEADER                                              */}
        {/* ============================================================ */}
        <div className="p-4 sm:p-5 border-b border-gray-100 flex items-center justify-between gap-4 flex-shrink-0 bg-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0 border border-blue-100 shadow-2xs">
              <Layers className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base font-extrabold text-[#0F172A]">{config.title}</h2>
                <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span>Live</span>
                </div>
              </div>
              <p className="text-xs text-gray-400 mt-0.5 line-clamp-1">{config.subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-gray-400">
              <Clock className="w-3.5 h-3.5" />
              <span>{nowIST} IST</span>
            </span>
            <button
              onClick={closePopup}
              className="p-2 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 active:scale-95 transition-all"
              title="Close (Esc)"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* ============================================================ */}
        {/* 2. SUMMARY FILTER CHIPS (Fixed, up to 4; sum = table total)   */}
        {/* ============================================================ */}
        {config.chips && config.chips.length > 0 && (
          <div className="px-4 sm:px-5 py-2.5 bg-[#FAFBFD] border-b border-gray-100 flex items-center gap-2 overflow-x-auto no-scrollbar flex-shrink-0">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mr-1 flex-shrink-0">
              Filters:
            </span>
            {config.chips.map(chip => {
              const isActive = activeChipFilter === chip.id;
              return (
                <button
                  key={chip.id}
                  onClick={() => handleChipClick(chip)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap active:scale-95 ${
                    isActive
                      ? 'bg-[#0F172A] text-white shadow-xs'
                      : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <span>{chip.label}</span>
                  <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                    isActive ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-600'
                  }`}>
                    {chip.count}
                  </span>
                </button>
              );
            })}
            {activeChipFilter && (
              <button
                onClick={() => setActiveChipFilter(null)}
                className="text-[11px] text-blue-600 font-bold hover:underline ml-auto flex-shrink-0"
              >
                Clear filter
              </button>
            )}
          </div>
        )}

        {/* ============================================================ */}
        {/* 3. OPTIONAL MINI CHARTS (Collapsible on mobile)              */}
        {/* ============================================================ */}
        {config.miniCharts && config.miniCharts.length > 0 && (
          <div className="px-4 sm:px-5 py-2.5 bg-white border-b border-gray-100 flex items-center gap-4 flex-shrink-0">
            {config.miniCharts.map(chart => (
              <div key={chart.id} className="flex items-center gap-3 text-xs">
                <span className="text-gray-400 font-medium">{chart.title}:</span>
                <div className="flex items-center gap-2">
                  {chart.data.map(d => (
                    <span 
                      key={d.name} 
                      onClick={() => setActiveChipFilter(d.name.toLowerCase().replace(/\s+/g, '_'))}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gray-50 border border-gray-200 text-[11px] font-bold cursor-pointer hover:bg-gray-100"
                    >
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: d.color }} />
                      <span>{d.name} ({d.value})</span>
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ============================================================ */}
        {/* 4. FIXED TOOLBAR: Search, Column Toggle, Export to Excel     */}
        {/* ============================================================ */}
        <div className="px-4 sm:px-5 py-3 border-b border-gray-100 flex items-center justify-between gap-3 bg-white flex-shrink-0">
          {/* Search Box */}
          <div className="relative flex-1 max-w-sm">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search across all columns..."
              className="w-full pl-9 pr-3 py-1.5 rounded-full border border-gray-200 text-xs bg-gray-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 font-medium placeholder:text-gray-400"
            />
          </div>

          {/* Right Toolbar Actions */}
          <div className="flex items-center gap-2 relative">
            {/* Column Menu Toggle */}
            <div className="relative">
              <button
                onClick={() => setShowColumnMenu(prev => !prev)}
                className="px-3 py-1.5 rounded-full bg-white border border-gray-200 hover:bg-gray-50 text-xs font-semibold text-gray-700 flex items-center gap-1.5 shadow-2xs"
                title="Customize visible columns"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Columns</span>
              </button>

              {/* Column Visibility Dropdown */}
              {showColumnMenu && (
                <div className="absolute right-0 top-full mt-2 w-52 bg-white rounded-2xl shadow-xl border border-gray-100 p-2 z-30 animate-in fade-in duration-100">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider px-2 py-1 block">
                    Show / Hide Columns
                  </span>
                  <div className="max-h-52 overflow-y-auto space-y-1 text-xs">
                    {(config.columns || []).map(col => {
                      const isVisible = !hiddenColumnKeys.includes(col.key);
                      return (
                        <label 
                          key={col.key} 
                          className="flex items-center justify-between px-2 py-1.5 rounded-xl hover:bg-gray-50 cursor-pointer"
                        >
                          <span className="text-gray-700">{col.label}</span>
                          <input
                            type="checkbox"
                            checked={isVisible}
                            onChange={() => toggleColumnVisibility(col.key)}
                            className="rounded text-blue-600 focus:ring-blue-500 w-3.5 h-3.5"
                          />
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Export to Excel */}
            <button
              onClick={handleExport}
              className="px-3 py-1.5 rounded-full bg-[#0F172A] text-white hover:bg-black text-xs font-bold flex items-center gap-1.5 shadow-2xs active:scale-95 transition-all"
              title="Export all rows to formatted Excel CSV"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Export Excel</span>
            </button>
          </div>
        </div>

        {/* ============================================================ */}
        {/* 5. TABLE REGION (The ONLY scrolling area)                     */}
        {/* ============================================================ */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5">
          <ResponsiveTable
            columns={effectiveColumns}
            data={paginatedData}
            userRole={activeRole || 'SUPER_ADMIN'}
            actions={config.actions || []}
          />
        </div>

        {/* ============================================================ */}
        {/* 6. FIXED FOOTER: Record count, Page size, Pager & Section Link */}
        {/* ============================================================ */}
        <div className="px-4 sm:px-5 py-3 border-t border-gray-100 bg-[#FAFBFD] flex flex-col sm:flex-row items-center justify-between gap-3 flex-shrink-0 text-xs text-gray-500">
          
          {/* Left: Count and Page Size */}
          <div className="flex items-center gap-3">
            <span>
              Showing <strong className="text-gray-900">{totalRecords === 0 ? 0 : startIndex + 1}</strong> to <strong className="text-gray-900">{Math.min(startIndex + pageSize, totalRecords)}</strong> of <strong className="text-gray-900">{totalRecords}</strong> records
            </span>
            <div className="flex items-center gap-1">
              <span className="text-[11px] text-gray-400">Page size:</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="bg-white border border-gray-200 rounded-lg px-2 py-0.5 text-xs text-gray-700 font-medium focus:outline-none"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
            </div>
          </div>

          {/* Right: Pager & Section Link */}
          <div className="flex items-center gap-3">
            {/* Pager */}
            <div className="flex items-center gap-1">
              <button
                onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
                disabled={currentPage === 1}
                className="p-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="px-2 font-mono text-[11px]">
                {currentPage} / {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="p-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* View all in section */}
            <a
              href={`/${config.section || 'procurement'}`}
              className="text-blue-700 font-bold hover:underline flex items-center gap-1 text-xs"
            >
              <span>View all in {config.section || 'section'}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

        </div>

      </div>
    </div>
  );
};
