import React, { useState, useEffect } from 'react';
import { ChevronRight, Clock } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { ROLES } from '../../types/roles';
import { getTimeBasedGreeting, formatTimestamp } from '../../utils/dateUtils';

export const FinseraBreadcrumb = ({
  department = 'Overview',
  title = 'Sieme Korva Operations Command Center',
  subtitle = 'A connected view of procurement, inventory, quality and manufacturing operations.',
  actionLabel = null,
  onAction = null,
  onOpenScanner,
  onOpenTestGuide,
  onOpenBackupModal
}) => {
  const activeRole = useErpStore((s) => s.activeRole);
  const currentEmployee = useErpStore((s) => s.currentEmployee);
  const roleName = activeRole && ROLES[activeRole] ? (activeRole === 'SUPER_ADMIN' ? 'Administrator' : ROLES[activeRole].name) : 'Administrator';

  // Live timestamp that ticks every second for real-time accurate greeting & timestamp display
  const [currentTime, setCurrentTime] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const greeting = getTimeBasedGreeting(currentTime);
  const formattedTime = formatTimestamp(currentTime);

  return (
    <div className="max-w-[1720px] mx-auto px-4 sm:px-6 pt-3 pb-2 flex flex-col md:flex-row md:items-end justify-between gap-2">
      {/* Title & Breadcrumbs matching reference screenshot */}
      <div>
        <div className="flex items-center gap-1.5 text-[11px] text-[#888888] font-medium mb-0.5 font-sans">
          <span>Workspaces</span>
          <ChevronRight className="w-3 h-3 text-gray-400" />
          <span className="text-[#555] font-semibold">{department}</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extralight tracking-tight text-[#1F1F1F] font-sans leading-tight">
          {title}
        </h1>
        {subtitle && (
          <p className="text-[11px] text-[#888888] mt-0.5 font-normal font-sans">
            {subtitle}
          </p>
        )}
      </div>

      {/* Right Info Pill / Role Badge / Action button (Greeting is kept in the big main workspace card) */}
      <div className="flex items-center gap-2 flex-wrap">
        {/* Subtle white pill matching screenshot */}
        <div className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/75 border border-white/80 shadow-[0_2px_8px_rgba(0,0,0,0.02)] text-xs text-[#666] font-medium">
          <span>{roleName}</span>
          <span className="text-gray-300">·</span>
          <span>{currentEmployee ? currentEmployee.name : roleName}</span>
        </div>

        {/* Primary Action Button (if departmental action provided) */}
        {actionLabel && onAction && (
          <button
            onClick={onAction}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#272727] text-white text-xs font-bold hover:bg-black active:scale-95 transition-all shadow-md"
          >
            <span>{actionLabel}</span>
          </button>
        )}
      </div>
    </div>
  );
};
