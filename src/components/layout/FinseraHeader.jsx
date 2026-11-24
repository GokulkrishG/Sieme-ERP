import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutGrid,
  ShoppingCart,
  PackageCheck,
  Factory,
  Truck,
  Boxes,
  ShieldCheck,
  IndianRupee,
  Bell,
  Layers,
  Settings,
  Search,
  HelpCircle,
  ChevronDown,
  LogOut,
  QrCode,
  X,
  Package,
  Users,
  ArrowRight
} from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { ROLES } from '../../types/roles';

export const FinseraHeader = ({ 
  onOpenScanner, 
  onOpenRoleModal, 
  onOpenRegisterEmployee, 
  onOpenBackupModal, 
  onOpenTestGuide 
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const currentEmployee = useErpStore((s) => s.currentEmployee);
  const activeRole = useErpStore((s) => s.activeRole);
  const notifications = useErpStore((s) => s.notifications || []);
  const logout = useErpStore((s) => s.logout);
  const items = useErpStore((s) => s.items || []);
  const purchaseOrders = useErpStore((s) => s.purchaseOrders || []);
  const componentIdentities = useErpStore((s) => s.componentIdentities || []);
  const vendors = useErpStore((s) => s.vendors || []);

  // Inline Expanding Search State (Pill expansion matching KPI navigation items)
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchContainerRef = useRef(null);
  const searchInputRef = useRef(null);

  // Notifications State
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const notifContainerRef = useRef(null);
  const markNotificationRead = useErpStore((s) => s.markNotificationRead);
  const clearAllNotifications = useErpStore((s) => s.clearAllNotifications);

  // Profile Dropdown State (for non-admin users)
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const profileContainerRef = useRef(null);

  // Auto-focus input when search pill expands
  useEffect(() => {
    if (isSearchExpanded && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isSearchExpanded]);

  // Click outside & Escape key to collapse search pill & dropdowns (Mutual Exclusivity)
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target)) {
        setIsSearchExpanded(false);
        setSearchQuery('');
      }
      if (notifContainerRef.current && !notifContainerRef.current.contains(e.target)) {
        setShowNotifDropdown(false);
      }
      if (profileContainerRef.current && !profileContainerRef.current.contains(e.target)) {
        setShowProfileDropdown(false);
      }
    };
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowNotifDropdown(false);
        setIsSearchExpanded(true);
      }
      if (e.key === 'Escape') {
        setIsSearchExpanded(false);
        setSearchQuery('');
        setShowNotifDropdown(false);
        setShowProfileDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const roleConfig = activeRole ? ROLES[activeRole] : null;

  const isCreatorOrOperator = activeRole === 'ENGINEERING_STAFF' ||
                              activeRole === 'ENGINEERING_CREATOR' || 
                              activeRole === 'ENGINEERING_MANAGER' || 
                              activeRole === 'PURCHASE_STAFF' ||
                              activeRole === 'PURCHASE_CREATOR' || 
                              activeRole === 'STORES_INWARD' || 
                              activeRole === 'QC_INSPECTOR' || 
                              activeRole === 'IQC_INSPECTOR' || 
                              activeRole === 'PRODUCTION_OPERATOR' || 
                              activeRole === 'ASSEMBLY_OPERATOR';

  // 11 Navigation Sections in requested order - tailored by user role
  const allNavItems = [
    { id: 'overview', name: 'Overview', icon: LayoutGrid, path: '/overview' },
    { id: 'engineering', name: 'Engineering', icon: Boxes, path: '/engineering' },
    { id: 'procurement', name: 'Purchase', icon: ShoppingCart, path: '/procurement' },
    { id: 'inventory', name: 'Inventory', icon: PackageCheck, path: '/inventory' },
    { id: 'production', name: 'Production', icon: Factory, path: '/production' },
    { id: 'job-work', name: 'Job Work', icon: Layers, path: '/job-work' },
    { id: 'traceability', name: 'Assembly & Testing', icon: Boxes, path: '/traceability' },
    { id: 'sales', name: 'Sales & Dispatch', icon: Truck, path: '/sales' },
    { id: 'quality', name: 'IQC', icon: ShieldCheck, path: '/quality' },
    { id: 'financial', name: 'Financial Exposure', icon: IndianRupee, path: '/financial' },
    { id: 'alerts', name: 'Open Alerts', icon: Bell, path: '/alerts' },
    { id: 'accountability', name: 'Accountability', icon: Users, path: '/accountability' },
    { id: 'settings', name: 'Settings', icon: Settings, path: '/settings' }
  ];

  // Restrict navigation tailored by user role
  const navItems = (() => {
    // Exclude Procurement from standard top navigation bar (accessible via procurement role)
    const baseItems = allNavItems.filter(item => item.id !== 'procurement');

    if (activeRole === 'SUPER_ADMIN' || activeRole === 'ADMIN' || activeRole === 'CEO') {
      // 11 sections matching the user's KPI dashboard
      return [
        { id: 'overview', name: 'Overview', icon: LayoutGrid, path: '/overview' },
        { id: 'inventory', name: 'Inventory', icon: Package, path: '/inventory' },
        { id: 'production', name: 'Production', icon: Factory, path: '/production' },
        { id: 'job-work', name: 'Job Work', icon: Layers, path: '/job-work' },
        { id: 'traceability', name: 'Assembly & Testing', icon: Boxes, path: '/traceability' },
        { id: 'procurement', name: 'Purchase', icon: ShoppingCart, path: '/procurement' },
        { id: 'quality', name: 'IQC', icon: ShieldCheck, path: '/quality' },
        { id: 'financial', name: 'Financial Exposure', icon: IndianRupee, path: '/financial' },
        { id: 'alerts', name: 'Open Alerts', icon: Bell, path: '/alerts' },
        { id: 'accountability', name: 'Accountability', icon: Users, path: '/accountability' },
        { id: 'settings', name: 'Settings', icon: Settings, path: '/settings' }
      ];
    }
    if (activeRole?.startsWith('ENGINEERING_')) {
      return allNavItems.filter(item => item.id === 'engineering');
    }
    if (activeRole?.startsWith('PURCHASE_') || activeRole?.startsWith('PROCUREMENT_')) {
      return allNavItems.filter(item => item.id === 'procurement');
    }
    if (activeRole?.startsWith('STORES_') || activeRole?.startsWith('INVENTORY_')) {
      return [{ id: 'inventory', name: 'Stores', icon: PackageCheck, path: '/inventory' }];
    }
    if (activeRole?.startsWith('QC_') || activeRole?.startsWith('QUALITY_') || activeRole?.startsWith('IQC_')) {
      return allNavItems.filter(item => item.id === 'quality');
    }
    if (activeRole?.startsWith('PRODUCTION_')) {
      return allNavItems.filter(item => item.id === 'production');
    }
    if (activeRole?.startsWith('JOB_WORK_')) {
      return allNavItems.filter(item => item.id === 'job-work');
    }
    if (activeRole?.startsWith('ASSEMBLY_') || activeRole?.startsWith('TRACEABILITY_')) {
      return allNavItems.filter(item => item.id === 'traceability');
    }
    if (activeRole?.startsWith('SALES_') || activeRole?.startsWith('DISPATCH_') || activeRole === 'FINISHED_GOODS_DISPATCH') {
      return allNavItems.filter(item => item.id === 'sales');
    }
    if (activeRole?.startsWith('ACCOUNTS_') || activeRole?.startsWith('FINANCE_')) {
      return allNavItems.filter(item => item.id === 'financial');
    }
    return baseItems;
  })();

  const displayName = currentEmployee?.name || 'Administrator';
  const displayRole = (activeRole === 'SUPER_ADMIN' ? 'Administrator' : roleConfig?.name) || 'Administrator';
  const displayInitials = currentEmployee
    ? currentEmployee.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
    : 'SK';

  // Live Search Query Filter
  const cleanQ = searchQuery.toLowerCase().trim();

  const matchingItems = items.filter(i => 
    cleanQ && (i.code?.toLowerCase().includes(cleanQ) || i.name?.toLowerCase().includes(cleanQ))
  ).slice(0, 3);

  const matchingPOs = purchaseOrders.filter(p => 
    cleanQ && (p.poNumber?.toLowerCase().includes(cleanQ) || p.vendorName?.toLowerCase().includes(cleanQ))
  ).slice(0, 3);

  const matchingSerials = componentIdentities.filter(c => 
    cleanQ && (c.componentId?.toLowerCase().includes(cleanQ) || c.batchNumber?.toLowerCase().includes(cleanQ))
  ).slice(0, 3);

  const hasResults = matchingItems.length > 0 || matchingPOs.length > 0 || matchingSerials.length > 0;

  const handleSelectResult = (path) => {
    setIsSearchExpanded(false);
    setSearchQuery('');
    navigate(path);
  };

  return (
    <header className="finsera-header-mesh border-b border-[#E8E8E8]/70 sticky top-0 z-30 shadow-[0_2px_12px_rgba(0,0,0,0.02)] backdrop-blur-md">
      <div className="max-w-[1720px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">

        {/* 1. LEFT: Brand Identity (Left-aligned) */}
        <div className="flex items-center flex-shrink-0">
          <Link to="/overview" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-full bg-[#FFF0ED] text-[#F4442E] flex items-center justify-center font-bold text-sm shadow-sm border border-[#FFD8D1]">
              ✦
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold text-sm tracking-tight text-[#222222] leading-none">
                SIEME KORVA
              </span>
              <span className="hidden sm:block text-[8.5px] font-bold text-[#888888] tracking-widest uppercase mt-0.5 leading-none">
                MANUFACTURING TRACEABILITY
              </span>
            </div>
          </Link>
        </div>

        {/* 2. CENTER: Navigation Pills (Single Module Pill for departmental roles, full suite for Admin) */}
        <nav className="flex items-center gap-1.5 overflow-x-auto max-w-[60vw] py-1 no-scrollbar">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path || (item.path !== '/overview' && location.pathname.startsWith(item.path));
            return (
              <Link
                key={item.id}
                to={item.path}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all shadow-xs cursor-pointer ${
                  isActive
                    ? 'bg-white shadow-sm text-gray-900 border border-gray-200/90 font-bold ring-1 ring-black/5'
                    : 'bg-white/70 text-gray-700 hover:text-gray-950 hover:bg-white border border-gray-200/60'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-gray-900' : 'text-gray-600'}`} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* 3. RIGHT: Universal Actions, + New, Profile & Logout */}
        <div className="flex items-center gap-2 flex-shrink-0">
          
          {/* INLINE EXPANDING SEARCH (Expands like KPI nav pill, no popup modal) */}
          <div ref={searchContainerRef} className="relative flex items-center">
            {isSearchExpanded ? (
              <div className="flex items-center gap-2 bg-white rounded-full shadow-md border border-gray-200 pl-3 pr-2 py-1 transition-all duration-200 w-44 sm:w-72">
                <Search className="w-3.5 h-3.5 text-gray-500 flex-shrink-0 stroke-[2.2]" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => { setShowNotifDropdown(false); setSearchQuery(e.target.value); }}
                  placeholder="Search code, PO, serial..."
                  className="w-full text-xs bg-transparent focus:outline-none text-[#1F1F1F] font-semibold placeholder:text-gray-400"
                />
                <button
                  onClick={() => {
                    setIsSearchExpanded(false);
                    setSearchQuery('');
                  }}
                  className="w-5 h-5 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 hover:text-black flex items-center justify-center transition-colors flex-shrink-0"
                >
                  <X className="w-3 h-3" />
                </button>

                {/* Inline Dropdown for Quick Search Results */}
                {searchQuery.trim().length > 0 && (
                  <div className="absolute top-11 right-0 w-80 bg-white rounded-2xl shadow-xl border border-gray-200 p-3 z-50 animate-in fade-in slide-in-from-top-2 space-y-2">
                    <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider pb-1 border-b border-gray-100">
                      Search Results
                    </div>

                    {!hasResults ? (
                      <div className="py-4 text-center text-xs text-gray-400">
                        No matches found for "{searchQuery}"
                      </div>
                    ) : (
                      <div className="max-h-60 overflow-y-auto space-y-1.5">
                        {matchingItems.map(item => (
                          <div
                            key={item.id}
                            onClick={() => handleSelectResult('/inventory')}
                            className="p-2 rounded-xl hover:bg-blue-50/70 border border-transparent hover:border-blue-100 cursor-pointer flex items-center justify-between text-xs transition-colors"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <Package className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
                              <div className="truncate">
                                <span className="font-mono font-bold text-gray-900 mr-1.5">{item.code}</span>
                                <span className="text-gray-500">{item.name}</span>
                              </div>
                            </div>
                            <span className="text-[9px] bg-blue-100 text-blue-800 font-bold px-1.5 py-0.2 rounded">Item</span>
                          </div>
                        ))}

                        {matchingPOs.map(po => (
                          <div
                            key={po.id}
                            onClick={() => handleSelectResult('/procurement')}
                            className="p-2 rounded-xl hover:bg-amber-50/70 border border-transparent hover:border-amber-100 cursor-pointer flex items-center justify-between text-xs transition-colors"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <ShoppingCart className="w-3.5 h-3.5 text-amber-600 flex-shrink-0" />
                              <div className="truncate">
                                <span className="font-mono font-bold text-gray-900 mr-1.5">{po.poNumber}</span>
                                <span className="text-gray-500">{po.vendorName}</span>
                              </div>
                            </div>
                            <span className="text-[9px] bg-amber-100 text-amber-800 font-bold px-1.5 py-0.2 rounded">PO</span>
                          </div>
                        ))}

                        {matchingSerials.map(comp => (
                          <div
                            key={comp.id}
                            onClick={() => handleSelectResult('/traceability')}
                            className="p-2 rounded-xl hover:bg-emerald-50/70 border border-transparent hover:border-emerald-100 cursor-pointer flex items-center justify-between text-xs transition-colors"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <QrCode className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                              <div className="truncate">
                                <span className="font-mono font-bold text-gray-900 mr-1.5">{comp.componentId}</span>
                                <span className="text-gray-500">Batch: {comp.batchNumber}</span>
                              </div>
                            </div>
                            <span className="text-[9px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.2 rounded">Serial</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => { setShowNotifDropdown(false); setIsSearchExpanded(true); }}
                title="Search Enterprise Records (Ctrl+K)"
                className="flex items-center gap-1.5 px-3 h-9 rounded-full bg-white/75 hover:bg-white text-[#4A4541] hover:text-black shadow-sm border border-white/80 transition-all active:scale-95"
              >
                <Search className="w-3.5 h-3.5 stroke-[2]" />
                <span className="text-[10px] font-mono font-semibold text-gray-400 bg-gray-100 px-1 py-0.2 rounded border border-gray-200 hidden sm:inline">Ctrl+K</span>
              </button>
            )}
          </div>

          {/* Dedicated Hardware DPM / QR Scanner */}
          <button
            onClick={onOpenScanner}
            title="Scan Universal 2D DataMatrix / Barcode"
            className="w-9 h-9 rounded-full bg-white/75 hover:bg-white text-[#4A4541] hover:text-black shadow-sm border border-white/80 flex items-center justify-center transition-all active:scale-95"
          >
            <QrCode className="w-4 h-4 stroke-[1.8]" />
          </button>

          {/* Notifications Dropdown */}
          <div ref={notifContainerRef} className="relative">
            <button
              onClick={() => {
                if (!showNotifDropdown) {
                  setIsSearchExpanded(false);
                  setSearchQuery('');
                }
                setShowNotifDropdown(!showNotifDropdown);
              }}
              title="Notifications & Maker-Checker Queue"
              className="w-9 h-9 rounded-full bg-white/75 hover:bg-white text-[#4A4541] hover:text-black shadow-sm border border-white/80 flex items-center justify-center transition-all relative active:scale-95"
            >
              <Bell className="w-4 h-4 stroke-[1.8]" />
              {notifications.filter(n => !n.read).length > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#F4442E] rounded-full ring-2 ring-white animate-pulse" />
              )}
            </button>

            {showNotifDropdown && (
              <div className="absolute right-0 mt-2 w-72 sm:w-80 max-w-[calc(100vw-24px)] bg-white rounded-2xl shadow-xl border border-gray-100 p-3 z-50 animate-modal-pop">
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-gray-100">
                  <span className="text-xs font-bold text-gray-800">Pending Approvals &amp; Notifications</span>
                  {notifications.length > 0 && (
                    <button
                      onClick={clearAllNotifications}
                      className="text-[10px] text-[#F4442E] hover:underline"
                    >
                      Clear All
                    </button>
                  )}
                </div>

                {notifications.length === 0 ? (
                  <div className="py-4 text-center text-xs text-gray-500">
                    System ready. Zero pending alerts.
                  </div>
                ) : (
                  <div className="max-h-64 overflow-y-auto space-y-2">
                    {notifications.slice(0, 5).map((n) => (
                      <div
                        key={n.id}
                        onClick={() => markNotificationRead(n.id)}
                        className={`p-2 rounded-xl text-xs cursor-pointer ${
                          n.read ? 'bg-gray-50 text-gray-500' : 'bg-red-50/50 text-gray-800 border-l-2 border-[#F4442E]'
                        }`}
                      >
                        <div className="font-semibold text-[11px] text-[#272727]">{n.title}</div>
                        <div className="text-[11px] text-gray-600 line-clamp-2 mt-0.5">{n.message}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Help & Test Guide */}
          <button
            onClick={onOpenTestGuide}
            title="Help & Test Checklist"
            className="w-9 h-9 rounded-full bg-white/75 hover:bg-white text-[#4A4541] hover:text-black shadow-sm border border-white/80 flex items-center justify-center transition-all active:scale-95"
          >
            <HelpCircle className="w-4 h-4 stroke-[1.8]" />
          </button>

          {/* + New Button -> ONLY for Administrator to register employees */}
          {(activeRole === 'SUPER_ADMIN' || activeRole === 'ADMIN' || activeRole === 'CEO') && (
            <button
              onClick={onOpenRegisterEmployee}
              title="Register New Employee"
              className="hidden sm:flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-bold shadow-xs transition-all active:scale-95 flex-shrink-0 cursor-pointer"
            >
              <span className="text-sm font-light leading-none">+</span>
              <span>New</span>
            </button>
          )}

          {/* Profile Capsule -> Opens Governance for Admin, or Profile Card for Other Modules */}
          <div ref={profileContainerRef} className="relative">
            <div
              onClick={() => {
                const isAdmin = activeRole === 'SUPER_ADMIN' || activeRole === 'ADMIN' || activeRole === 'CEO';
                if (isAdmin) {
                  onOpenRoleModal('simulate');
                } else {
                  setShowProfileDropdown(!showProfileDropdown);
                }
              }}
              title={
                (activeRole === 'SUPER_ADMIN' || activeRole === 'ADMIN' || activeRole === 'CEO')
                  ? `Active: ${displayName} (${displayRole}) • Click to open User & Credential Governance`
                  : `Active: ${displayName} (${displayRole}) • Click to view profile details`
              }
              className="bg-white/75 rounded-full pl-1.5 pr-3 py-1 flex items-center gap-2 border border-white/80 shadow-sm hover:bg-white cursor-pointer transition-all active:scale-95"
            >
              <div className="w-7 h-7 rounded-full bg-[#E85A2D] text-white font-bold text-[11px] flex items-center justify-center flex-shrink-0 shadow-inner">
                {displayInitials}
              </div>
              <div className="hidden sm:flex flex-col text-left">
                <div className="flex items-center gap-1 leading-none">
                  <span className="text-xs font-bold text-[#222222]">
                    {displayName}
                  </span>
                  <ChevronDown className="w-3 h-3 text-gray-500 stroke-[2]" />
                </div>
                <span className="text-[9.5px] text-[#888888] leading-none mt-0.5 font-medium">
                  {displayRole}
                </span>
              </div>
            </div>

            {/* Non-Admin Profile Details Popover (Restricted from Governance Modal) */}
            {!(activeRole === 'SUPER_ADMIN' || activeRole === 'ADMIN' || activeRole === 'CEO') && showProfileDropdown && (
              <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-gray-100 p-4 z-50 animate-modal-pop text-left space-y-3">
                <div className="flex items-center gap-3 pb-3 border-b border-gray-100">
                  <div className="w-10 h-10 rounded-full bg-[#E85A2D] text-white font-bold text-sm flex items-center justify-center flex-shrink-0 shadow-inner">
                    {displayInitials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-sm text-gray-900 truncate">{displayName}</div>
                    <div className="text-[11px] font-mono text-gray-500 truncate">{currentEmployee?.email || 'user@sieme.com'}</div>
                  </div>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400 font-semibold">Employee ID:</span>
                    <span className="font-mono font-bold text-gray-800 bg-gray-100 px-2 py-0.5 rounded text-[11px]">
                      {currentEmployee?.id || currentEmployee?.code || 'EMP'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400 font-semibold">Assigned Role:</span>
                    <span className="font-bold text-gray-900 text-[11px]">{displayRole}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400 font-semibold">Department:</span>
                    <span className="text-gray-700 font-medium text-[11px]">{roleConfig?.department || 'Operations'}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400 font-semibold">Session Status:</span>
                    <span className="inline-flex items-center gap-1 text-emerald-700 font-bold text-[10px] bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                      Active &amp; Authenticated
                    </span>
                  </div>
                </div>

                <div className="pt-2 border-t border-gray-100">
                  <button
                    onClick={handleLogout}
                    className="w-full py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Sign Out Button */}
          <button
            onClick={handleLogout}
            title="Sign Out to Login Screen"
            className="w-9 h-9 rounded-full bg-white/75 hover:bg-rose-50 text-[#5C5C5C] hover:text-[#F4442E] shadow-sm border border-white/80 flex items-center justify-center transition-all active:scale-95 flex-shrink-0"
          >
            <LogOut className="w-4 h-4 stroke-[1.8]" />
          </button>

        </div>

      </div>
    </header>
  );
};
