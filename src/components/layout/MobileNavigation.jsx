import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutGrid, Cpu, ShoppingCart, PackageCheck, ShieldCheck, Factory, QrCode, GitMerge } from 'lucide-react';

export const MobileNavigation = ({ onOpenScanner }) => {
  const location = useLocation();

  const navItems = [
    { path: '/', icon: LayoutGrid, label: 'Home' },
    { path: '/engineering', icon: Cpu, label: 'Eng' },
    { path: '/purchase', icon: ShoppingCart, label: 'Purch' },
    { path: '/stores', icon: PackageCheck, label: 'Stores' },
    { path: '/quality', icon: ShieldCheck, label: 'QC' },
    { path: '/production', icon: Factory, label: 'Prod' },
    { path: '/traceability', icon: GitMerge, label: 'Trace' }
  ];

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

