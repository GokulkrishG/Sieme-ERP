import { useErpStore } from '../../store/useErpStore';
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutGrid, Cpu, ShoppingCart, PackageCheck, ShieldCheck, Factory, QrCode, GitMerge } from 'lucide-react';

export const MobileNavigation = ({ onOpenScanner }) => {
  const location = useLocation();

  const activeRole = useErpStore((s) => s.activeRole);
  const baseNavItems = [
    { path: '/overview', icon: LayoutGrid, label: 'Home' },
    { path: '/engineering', icon: Cpu, label: 'Eng' },
    { path: '/procurement', icon: ShoppingCart, label: 'Purch' },
    { path: '/inventory', icon: PackageCheck, label: 'Stores' },
    { path: '/quality', icon: ShieldCheck, label: 'QC' },
    { path: '/production', icon: Factory, label: 'Prod' },
    { path: '/traceability', icon: GitMerge, label: 'Trace' }
  ];

  const navItems = (() => {
    if (activeRole === 'SUPER_ADMIN' || activeRole === 'ADMIN' || activeRole === 'CEO') {
      return baseNavItems.filter(i => i.path !== '/engineering');
    }
    if (activeRole === 'ENGINEERING_STAFF' || activeRole === 'ENGINEERING_CREATOR' || activeRole === 'ENGINEERING_MANAGER' || activeRole === 'ENGINEERING_HEAD') {
      return baseNavItems.filter(i => i.path === '/engineering');
    }
    return baseNavItems;
  })();

  return (
    <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-40 xl:hidden w-[95%] max-w-md">
      <div className="bg-[#272727]/95 backdrop-blur-xl border border-white/20 rounded-full px-4 py-2.5 shadow-2xl flex items-center justify-between">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center gap-0.5 transition-all ${
                isActive ? 'text-[#F4442E] scale-110 font-bold' : 'text-gray-400 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4 stroke-[2]" />
              <span className="text-[9px]">{item.label}</span>
            </Link>
          );
        })}

        {/* Center Scanner Pill */}
        <button
          onClick={onOpenScanner}
          className="w-8 h-8 rounded-full bg-[#F4442E] text-white flex items-center justify-center shadow-lg active:scale-95"
        >
          <QrCode className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

