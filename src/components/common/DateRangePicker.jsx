import React, { useState, useRef, useEffect } from 'react';
import { Calendar, ChevronDown, Check, X } from 'lucide-react';

export const DateRangePicker = ({ 
  value = '16 May 2026 – 16 Nov 2026', 
  onChange,
  className = '' 
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [startDate, setStartDate] = useState('2026-05-16');
  const [endDate, setEndDate] = useState('2026-11-16');
  const containerRef = useRef(null);

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const presets = [
    { label: 'Today', range: '18 Nov 2026', start: '2026-11-18', end: '2026-11-18' },
    { label: 'Last 7 Days', range: '11 Nov 2026 – 18 Nov 2026', start: '2026-11-11', end: '2026-11-18' },
    { label: 'Last 30 Days', range: '19 Oct 2026 – 18 Nov 2026', start: '2026-10-19', end: '2026-11-18' },
    { label: 'Current Quarter (Q4 2026)', range: '01 Oct 2026 – 31 Dec 2026', start: '2026-10-01', end: '2026-12-31' },
    { label: 'Half-year (Default)', range: '16 May 2026 – 16 Nov 2026', start: '2026-05-16', end: '2026-11-16' },
    { label: 'Full Year 2026', range: '01 Jan 2026 – 31 Dec 2026', start: '2026-01-01', end: '2026-12-31' }
  ];

  const handleSelectPreset = (preset) => {
    setStartDate(preset.start);
    setEndDate(preset.end);
    if (onChange) onChange(preset.range);
    setIsOpen(false);
  };

  const handleApplyCustom = (e) => {
    e.preventDefault();
    if (!startDate || !endDate) return;
    const formatD = (dStr) => {
      try {
        const d = new Date(dStr);
        return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
      } catch {
        return dStr;
      }
    };
    const formattedRange = `${formatD(startDate)} – ${formatD(endDate)}`;
    if (onChange) onChange(formattedRange);
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className={`relative inline-block ${className}`}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3.5 py-1.5 bg-white border border-gray-200 rounded-full text-xs font-bold text-gray-700 shadow-2xs hover:border-purple-400 hover:bg-purple-50/20 transition-all cursor-pointer select-none"
        title="Filter by Date Range"
      >
        <Calendar className="w-3.5 h-3.5 text-purple-600" />
        <span className="truncate max-w-[200px]">{value}</span>
        <ChevronDown className={`w-3 h-3 text-gray-400 transition-transform duration-150 ${isOpen ? 'rotate-180 text-purple-600' : ''}`} />
      </button>

      {/* Popover Dropdown */}
      {isOpen && (
        <div 
          style={{ zIndex: 9999 }}
          className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-gray-100 p-4 space-y-3.5 animate-in fade-in zoom-in-95 duration-150"
        >
          <div className="flex items-center justify-between border-b border-gray-100 pb-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-gray-900">
              <Calendar className="w-3.5 h-3.5 text-purple-600" />
              <span>Select Date Horizon</span>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-100 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Quick Presets */}
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Quick Presets</span>
            <div className="grid grid-cols-2 gap-1.5">
              {presets.map((preset) => {
                const isSelected = value === preset.range;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => handleSelectPreset(preset)}
                    className={`px-2.5 py-1.5 rounded-xl text-[11px] font-medium text-left truncate transition-all flex items-center justify-between ${
                      isSelected 
                        ? 'bg-purple-50 text-purple-700 font-bold border border-purple-200' 
                        : 'bg-gray-50 text-gray-700 hover:bg-gray-100 border border-transparent'
                    }`}
                  >
                    <span className="truncate">{preset.label}</span>
                    {isSelected && <Check className="w-3 h-3 text-purple-600 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom Date Inputs */}
          <form onSubmit={handleApplyCustom} className="space-y-2.5 pt-2 border-t border-gray-100">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Custom Date Range</span>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <label className="block text-[10px] font-medium text-gray-500 mb-0.5">From Date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-2 py-1.5 rounded-lg border border-gray-200 text-xs bg-gray-50 focus:bg-white focus:outline-none focus:border-purple-500 font-mono"
                  required
                />
              </div>
              <div>
                <label className="block text-[10px] font-medium text-gray-500 mb-0.5">To Date</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-2 py-1.5 rounded-lg border border-gray-200 text-xs bg-gray-50 focus:bg-white focus:outline-none focus:border-purple-500 font-mono"
                  required
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="px-3 py-1 rounded-full text-xs font-semibold text-gray-500 hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1 rounded-full text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 shadow-sm active:scale-95 transition-all"
              >
                Apply Range
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
