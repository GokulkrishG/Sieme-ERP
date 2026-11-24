import React, { useState, useEffect, useRef } from 'react';
import { SlidersHorizontal, ChevronDown, Check } from 'lucide-react';

export const ColumnVisibilityDropdown = ({
  columns = [],
  visibleKeys = [],
  onToggleKey,
  onShowAll,
  onReset,
  label = "Filter Columns"
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleOutside);
    }
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [isOpen]);

  const allVisible = columns.length > 0 && visibleKeys.length === columns.length;

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-bold transition-all active:scale-95 cursor-pointer flex-shrink-0 ${
          allVisible
            ? 'bg-purple-600 text-white border-purple-600 shadow-2xs'
            : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50 hover:text-purple-700 shadow-2xs'
        }`}
        title="Show or hide table columns"
      >
        <SlidersHorizontal className="w-3.5 h-3.5" />
        <span>{allVisible ? `All Columns (${columns.length})` : `${label} (${visibleKeys.length}/${columns.length})`}</span>
        <ChevronDown className={`w-3 h-3 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-gray-200 p-3 z-50 animate-modal-pop text-left space-y-2 max-h-80 overflow-y-auto">
          <div className="flex items-center justify-between pb-2 border-b border-gray-100 text-xs">
            <span className="font-bold text-gray-800">Display Columns</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onShowAll}
                className="text-[11px] font-bold text-purple-600 hover:text-purple-800 hover:underline cursor-pointer"
              >
                Show All
              </button>
              {onReset && (
                <>
                  <span className="text-gray-300">|</span>
                  <button
                    type="button"
                    onClick={onReset}
                    className="text-[11px] font-bold text-gray-500 hover:text-gray-700 hover:underline cursor-pointer"
                  >
                    Reset
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="space-y-1">
            {columns.map((col) => {
              const isChecked = visibleKeys.includes(col.key);
              return (
                <label
                  key={col.key}
                  className="flex items-center justify-between px-2.5 py-1.5 rounded-xl hover:bg-purple-50/60 cursor-pointer text-xs transition-colors group select-none"
                  onClick={(e) => {
                    e.preventDefault();
                    onToggleKey(col.key);
                  }}
                >
                  <span className={`font-medium ${isChecked ? 'text-gray-900 font-semibold' : 'text-gray-400'}`}>
                    {col.label}
                  </span>
                  <div className={`w-4 h-4 rounded-md border flex items-center justify-center transition-all ${
                    isChecked
                      ? 'bg-purple-600 border-purple-600 text-white'
                      : 'border-gray-300 bg-white group-hover:border-purple-400'
                  }`}>
                    {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                  </div>
                </label>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default ColumnVisibilityDropdown;
