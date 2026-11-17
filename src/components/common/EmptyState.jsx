import React from 'react';
import { Plus, ArrowRight, FolderKanban } from 'lucide-react';

export const EmptyState = ({
  icon: Icon = FolderKanban,
  title = 'No records found',
  description = 'There are currently zero records in this operational view.',
  actionLabel,
  onAction,
  secondaryActionLabel,
  onSecondaryAction,
  className = ''
}) => {
  return (
    <div className={`flex flex-col items-center justify-center text-center p-10 bg-white/60 border border-dashed border-[#E0E0E0] rounded-3xl ${className}`}>
      <div className="w-14 h-14 rounded-2xl bg-[#F4F4F4] text-[#888888] flex items-center justify-center mb-4 shadow-sm">
        <Icon className="w-6 h-6 stroke-[1.5]" />
      </div>
      <h3 className="text-lg font-semibold text-[#1F1F1F] tracking-tight mb-1">{title}</h3>
      <p className="text-sm text-[#888888] max-w-md mb-6 leading-relaxed">{description}</p>
      
      <div className="flex flex-wrap items-center gap-3">
        {actionLabel && (
          <button
            onClick={onAction}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#272727] text-white text-xs font-semibold hover:bg-black transition-all shadow-sm active:scale-95"
          >
            <Plus className="w-3.5 h-3.5" />
            {actionLabel}
          </button>
        )}
        {secondaryActionLabel && (
          <button
            onClick={onSecondaryAction}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#F4F4F4] text-[#272727] text-xs font-semibold hover:bg-[#E8E8E8] transition-all"
          >
            {secondaryActionLabel}
            <ArrowRight className="w-3 h-3" />
          </button>
        )}
      </div>
    </div>
  );
};

