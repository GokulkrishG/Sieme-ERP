import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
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
  ArrowRight,
  ExternalLink,
  MapPin,
  CheckCircle2,
  AlertTriangle,
  History,
  FileText,
  Table as TableIcon,
  GitBranch
} from 'lucide-react';
import { MaterialSearchTableModal } from '../common/MaterialSearchTableModal';
import { PumpTraceabilityModal } from '../common/PumpTraceabilityModal';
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
  const racks = useErpStore((s) => s.racks || []);
  const purchaseRequisitions = useErpStore((s) => s.purchaseRequisitions || []);
  const grns = useErpStore((s) => s.grns || []);

  // Selected item / product for detail modal
  const [selectedProductDetail, setSelectedProductDetail] = useState(null);

  // Material Lifecycle & Stock Table Pop-up Modal State
  const [isMaterialTableOpen, setIsMaterialTableOpen] = useState(false);
  const [tableHighlightItem, setTableHighlightItem] = useState(null);

  // Dedicated Pump Traceability Modal State (Forward & Backward Genealogy)
  const [isPumpTraceabilityOpen, setIsPumpTraceabilityOpen] = useState(false);
  const [pumpTraceSerial, setPumpTraceSerial] = useState('');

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

  // Manager and QC Inspector role check for dedicated Pump Traceability
  const isManagerOrQC = 
    activeRole === 'SUPER_ADMIN' ||
    activeRole === 'ADMIN' ||
    activeRole === 'CEO' ||
    activeRole?.endsWith('_MANAGER') ||
    activeRole?.includes('MANAGER') ||
    activeRole?.startsWith('QC_') ||
    activeRole?.startsWith('IQC_') ||
    activeRole === 'QUALITY_MANAGER' ||
    activeRole === 'QC_INSPECTOR' ||
    activeRole === 'IQC_INSPECTOR';

  // Navigation Sections in requested order - tailored by user role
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
    { id: 'accountability', name: 'Accountability', icon: Users, path: '/accountability' }
  ];

  // Restrict navigation tailored by user role
  const navItems = (() => {
    // Exclude Procurement from standard top navigation bar (accessible via procurement role)
    const baseItems = allNavItems.filter(item => item.id !== 'procurement');

    const isAdminOnly = activeRole === 'SUPER_ADMIN' || activeRole === 'ADMIN';
    const isManagement = activeRole === 'CEO' || activeRole === 'MANAGEMENT_VIEWER' || activeRole === 'MANAGEMENT';

    if (isAdminOnly) {
      return [
        { id: 'admin-users', name: 'Users & Credentials', icon: Users, path: '/admin/users' },
        { id: 'admin-audit', name: 'Audit Trail', icon: ShieldCheck, path: '/admin/audit' },
        { id: 'admin-sessions', name: 'Login & Logout', icon: Bell, path: '/admin/sessions' }
      ];
    }

    if (isManagement) {
      // Management Module: all KPI sections (No Credentials / User Creation)
      return [
        { id: 'overview', name: 'Management KPI', icon: LayoutGrid, path: '/management' },
        { id: 'inventory', name: 'Inventory', icon: Package, path: '/inventory' },
        { id: 'production', name: 'Production', icon: Factory, path: '/production' },
        { id: 'job-work', name: 'Job Work', icon: Layers, path: '/job-work' },
        { id: 'traceability', name: 'Assembly & Testing', icon: Boxes, path: '/traceability' },
        { id: 'procurement', name: 'Purchase', icon: ShoppingCart, path: '/procurement' },
        { id: 'quality', name: 'IQC', icon: ShieldCheck, path: '/quality' },
        { id: 'financial', name: 'Financial Exposure', icon: IndianRupee, path: '/financial' },
        { id: 'alerts', name: 'Open Alerts', icon: Bell, path: '/alerts' },
        { id: 'accountability', name: 'Accountability', icon: Users, path: '/accountability' }
      ];
    }
    if (activeRole === 'ENGINEERING_MANAGER') {
      return [
        ...allNavItems.filter(item => item.id === 'engineering'),
        { id: 'production', name: 'MRP Results', icon: Factory, path: '/production?tab=mrp_exceptions' }
      ];
    }
    if (activeRole?.startsWith('ENGINEERING_')) {
      return allNavItems.filter(item => item.id === 'engineering');
    }
    if (activeRole?.startsWith('PURCHASE_') || activeRole?.startsWith('PROCUREMENT_')) {
      return [
        ...allNavItems.filter(item => item.id === 'procurement'),
        { id: 'production', name: 'MRP Results', icon: Factory, path: '/production?tab=mrp_proposals' }
      ];
    }
    if (activeRole === 'STORES_MANAGER') {
      return [
        { id: 'inventory', name: 'Stores', icon: PackageCheck, path: '/inventory' },
        { id: 'production', name: 'MRP Stock', icon: Factory, path: '/production?tab=mrp_batches' }
      ];
    }
    if (activeRole?.startsWith('STORES_') || activeRole?.startsWith('INVENTORY_')) {
      return [{ id: 'inventory', name: 'Stores', icon: PackageCheck, path: '/inventory' }];
    }
    if (activeRole === 'QC_MANAGER' || activeRole === 'QUALITY_MANAGER') {
      return [
        ...allNavItems.filter(item => item.id === 'quality'),
        { id: 'production', name: 'MRP Exceptions', icon: Factory, path: '/production?tab=mrp_exceptions' }
      ];
    }
    if (activeRole?.startsWith('QC_') || activeRole?.startsWith('QUALITY_') || activeRole?.startsWith('IQC_')) {
      return allNavItems.filter(item => item.id === 'quality');
    }
    if (activeRole?.startsWith('PRODUCTION_') || activeRole?.startsWith('MRP_')) {
      return allNavItems.filter(item => item.id === 'production');
    }
    if (activeRole?.startsWith('JOB_WORK_')) {
      return [
        ...allNavItems.filter(item => item.id === 'job-work'),
        { id: 'production', name: 'MRP Job Work', icon: Factory, path: '/production?tab=mrp_proposals' }
      ];
    }
    if (activeRole?.startsWith('ASSEMBLY_') || activeRole?.startsWith('TRACEABILITY_')) {
      return allNavItems.filter(item => item.id === 'traceability');
    }
    if (activeRole?.startsWith('SALES_') || activeRole?.startsWith('DISPATCH_') || activeRole === 'FINISHED_GOODS_DISPATCH') {
      return allNavItems.filter(item => item.id === 'sales');
    }
    if (activeRole?.startsWith('ACCOUNTS_') || activeRole?.startsWith('FINANCE_')) {
      return [
        ...allNavItems.filter(item => item.id === 'financial'),
        { id: 'sales-invoices', name: 'Sales Invoices', icon: ShoppingCart, path: '/sales?tab=invoices' }
      ];
    }
    return baseItems;
  })();

  const displayName = currentEmployee?.name || 'Administrator';
  const displayRole = (activeRole === 'SUPER_ADMIN' ? 'Administrator' : roleConfig?.name) || 'Administrator';
  const displayInitials = currentEmployee
    ? currentEmployee.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
    : 'SK';

  // Live Search Query Filter (Strict Item/Material & Pump Tracing - PO excluded per user requirement)
  const cleanQ = searchQuery.toLowerCase().trim();

  const matchingItems = items.filter(i => 
    cleanQ && (i.code?.toLowerCase().includes(cleanQ) || i.name?.toLowerCase().includes(cleanQ))
  ).slice(0, 5);

  const matchingSerials = componentIdentities.filter(c => 
    cleanQ && (c.componentId?.toLowerCase().includes(cleanQ) || c.batchNumber?.toLowerCase().includes(cleanQ) || c.itemCode?.toLowerCase().includes(cleanQ))
  ).slice(0, 4);

  const hasResults = matchingItems.length > 0 || matchingSerials.length > 0;

  // Search result selection: NEVER navigate away from current module!
  const handleSelectMaterial = (item) => {
    setIsSearchExpanded(false);
    const itemCode = item.code || item.item_code;
    setSearchQuery(itemCode);
    setTableHighlightItem(itemCode);
    setIsMaterialTableOpen(true);
  };

  const handleSelectPumpTrace = (serialOrComp) => {
    setIsSearchExpanded(false);
    setSearchQuery('');
    setPumpTraceSerial(typeof serialOrComp === 'string' ? serialOrComp : serialOrComp?.componentId || serialOrComp?.batchNumber || 'SP5-1042');
    setIsPumpTraceabilityOpen(true);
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
                SIEME BEE
              </span>
              <span className="hidden sm:block text-[8.5px] font-bold text-[#888888] tracking-widest uppercase mt-0.5 leading-none">
                INTELLIGENCE OF BUSINESS
              </span>
            </div>
          </Link>
        </div>

        {/* 2. CENTER: Navigation Pills (Icon-only by default, expands text when clicked/active) */}
        <nav className="flex items-center gap-1.5 overflow-x-auto max-w-[65vw] py-1 no-scrollbar">
          {navItems.map((item) => {
            const Icon = item.icon;
            const [itemPath, itemQuery] = String(item.path || '').split('?');
            const isActive = itemQuery
              ? (location.pathname === itemPath && location.search.includes(itemQuery))
              : (location.pathname === itemPath || (itemPath !== '/overview' && location.pathname.startsWith(itemPath)));
            return (
              <Link
                key={item.id}
                to={item.path}
                title={item.name}
                className={`flex items-center transition-all duration-200 cursor-pointer shadow-xs ${
                  isActive
                    ? 'gap-1.5 px-3.5 py-1.5 rounded-full bg-white shadow-sm text-gray-900 border border-gray-200/90 font-bold ring-1 ring-black/5'
                    : 'w-8 h-8 justify-center rounded-full bg-white/70 text-gray-700 hover:text-gray-950 hover:bg-white border border-gray-200/60 hover:scale-105'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 flex-shrink-0 ${isActive ? 'text-gray-900 stroke-[2.2]' : 'text-gray-600'}`} />
                {isActive && (
                  <span className="text-xs font-bold text-gray-900 whitespace-nowrap animate-in fade-in duration-150">
                    {item.name}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* 3. RIGHT: Universal Actions, + New, Profile & Logout */}
        <div className="flex items-center gap-2 flex-shrink-0">
          
          {/* INLINE EXPANDING SEARCH (Expands like KPI nav pill, with Table Pop-up on Enter/Click - No Page Navigation) */}
          <div ref={searchContainerRef} className="relative flex items-center">
            {isSearchExpanded ? (
              <div className="flex items-center gap-2 bg-white rounded-full shadow-md border border-gray-200 pl-3 pr-2 py-1 transition-all duration-200 w-44 sm:w-80">
                <Search className="w-3.5 h-3.5 text-gray-500 flex-shrink-0 stroke-[2.2]" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => { setShowNotifDropdown(false); setSearchQuery(e.target.value); }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      const q = searchQuery.trim();
                      const isPumpOrSerial = cleanQ.startsWith('sp') || cleanQ.startsWith('pump') || cleanQ.includes('lot') || matchingSerials.some(s => s.componentId?.toLowerCase() === cleanQ);
                      if (isPumpOrSerial) {
                        setPumpTraceSerial(q || 'SP5-1042');
                        setIsPumpTraceabilityOpen(true);
                      } else {
                        setTableHighlightItem(q ? q.toUpperCase() : null);
                        setIsMaterialTableOpen(true);
                      }
                      setIsSearchExpanded(false);
                    }
                  }}
                  placeholder="Search item, material, pump serial..."
                  className="w-full text-xs bg-transparent focus:outline-none text-[#1F1F1F] font-semibold placeholder:text-gray-400"
                />
                <button
                  type="button"
                  onClick={() => {
                    setTableHighlightItem(null);
                    setIsMaterialTableOpen(true);
                    setIsSearchExpanded(false);
                  }}
                  title="Open in Full 13-Column Material Table View"
                  className="p-1 rounded-lg hover:bg-blue-50 text-blue-600 transition-colors flex-shrink-0"
                >
                  <TableIcon className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsSearchExpanded(false);
                    setSearchQuery('');
                  }}
                  className="w-5 h-5 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 hover:text-black flex items-center justify-center transition-colors flex-shrink-0"
                >
                  <X className="w-3 h-3" />
                </button>

                {/* Inline Dropdown for Quick Search Results & Table Pop-up Trigger (No Route Redirection) */}
                {searchQuery.trim().length > 0 && (
                  <div className="absolute top-full mt-2.5 right-0 w-[380px] sm:w-[480px] max-w-[calc(100vw-24px)] bg-white rounded-2xl shadow-2xl border border-gray-200/90 p-3.5 z-50 animate-in fade-in slide-in-from-top-2 space-y-2.5">


                    <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider pb-1.5 border-b border-gray-100 flex items-center justify-between">
                      <span>Matching Materials &amp; Serial Identity</span>
                      <span className="text-[9px] text-gray-400 font-normal">Popup display only • Stays in current module</span>
                    </div>

                    {!hasResults ? (
                      <div className="py-4 text-center text-xs text-gray-400">
                        No matches found for "{searchQuery}". Press Enter to view full 13-column table.
                      </div>
                    ) : (
                      <div className="max-h-72 overflow-y-auto space-y-1.5 pr-0.5">
                        {matchingItems.map(item => (
                          <div
                            key={item.id}
                            onClick={() => handleSelectMaterial(item)}
                            className="p-2.5 rounded-xl hover:bg-blue-50/80 border border-transparent hover:border-blue-100 cursor-pointer flex items-center justify-between gap-2.5 text-xs transition-colors group"
                          >
                            <div className="flex items-center gap-2.5 min-w-0 flex-1">
                              <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0 group-hover:bg-blue-100 transition-colors">
                                <Package className="w-4 h-4" />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1.5">
                                  <span className="font-mono font-bold text-gray-900">{item.code || item.item_code}</span>
                                  <span className="text-[10px] text-gray-400 capitalize">({item.category || item.type || 'Part'})</span>
                                </div>
                                <p className="text-gray-500 truncate text-[11px]">{item.name || item.item_name}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 flex-shrink-0">
                              <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${
                                (item.currentStock ?? 0) <= 0
                                  ? 'bg-rose-50 text-rose-700 border-rose-200'
                                  : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              }`}>
                                Stock: {item.currentStock ?? 0} {item.uom || 'NOS'}
                              </span>

                            </div>
                          </div>
                        ))}

                        {matchingSerials.map(comp => (
                          <div
                            key={comp.id}
                            onClick={() => handleSelectPumpTrace(comp)}
                            className="p-2.5 rounded-xl hover:bg-emerald-50/70 border border-transparent hover:border-emerald-100 cursor-pointer flex items-center justify-between gap-2 text-xs transition-colors group"
                          >
                            <div className="flex items-center gap-2.5 min-w-0 flex-1">
                              <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0 group-hover:bg-emerald-100 transition-colors">
                                <GitBranch className="w-4 h-4" />
                              </div>
                              <div className="min-w-0 flex-1">
                                <span className="font-mono font-bold text-gray-900">{comp.componentId}</span>
                                <p className="text-gray-500 truncate text-[11px]">Batch: {comp.batchNumber || 'LOT-2007'}</p>
                              </div>
                            </div>
                            <span className="text-[10px] bg-emerald-600 text-white font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow-xs group-hover:bg-emerald-700 transition-colors">
                              <ArrowRight className="w-3 h-3" />
                              Pump Traceability
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => { setShowNotifDropdown(false); setIsSearchExpanded(true); }}
                  title="Search Enterprise Records & Materials (Ctrl+K)"
                  className="flex items-center gap-1.5 px-3 h-9 rounded-full bg-white/75 hover:bg-white text-[#4A4541] hover:text-black shadow-sm border border-white/80 transition-all active:scale-95 cursor-pointer"
                >
                  <Search className="w-3.5 h-3.5 stroke-[2]" />
                  <span className="text-[10px] font-mono font-semibold text-gray-400 bg-gray-100 px-1 py-0.2 rounded border border-gray-200 hidden sm:inline">Ctrl+K</span>
                </button>

                <button
                  onClick={() => {
                    setTableHighlightItem(null);
                    setIsMaterialTableOpen(true);
                  }}
                  title="Open Material Inventory & Lifecycle Table (13 Columns)"
                  className="flex items-center gap-1.5 px-2.5 h-9 rounded-full bg-white/75 hover:bg-white text-gray-700 hover:text-blue-700 shadow-sm border border-white/80 transition-all active:scale-95 text-xs font-semibold cursor-pointer"
                >
                  <TableIcon className="w-3.5 h-3.5 text-blue-600 stroke-[2.2]" />
                  <span className="hidden xl:inline text-[11px] font-bold text-gray-700">Materials</span>
                </button>
              </div>
            )}
          </div>

          {/* Dedicated Pump Traceability Button near search for all Managers and QC Inspector */}
          {isManagerOrQC && (
            <button
              type="button"
              onClick={() => {
                setPumpTraceSerial('SP5-1042');
                setIsPumpTraceabilityOpen(true);
              }}
              title="Open Pump Traceability & Genealogy (Forward & Backward Tracing)"
              className="flex items-center gap-1.5 px-3 h-9 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 shadow-2xs transition-all active:scale-95 text-xs font-bold cursor-pointer"
            >
              <GitBranch className="w-3.5 h-3.5 text-emerald-700 stroke-[2.2]" />
              <span className="hidden md:inline font-bold">Pump Traceability</span>
            </button>
          )}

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

          {/* + New Button -> ONLY for Admin (SUPER_ADMIN / ADMIN) to register employees (NOT Management) */}
          {(activeRole === 'SUPER_ADMIN' || activeRole === 'ADMIN') && (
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
                const isAdminOnly = activeRole === 'SUPER_ADMIN' || activeRole === 'ADMIN';
                if (isAdminOnly) {
                  onOpenRoleModal('simulate');
                } else {
                  setShowProfileDropdown(!showProfileDropdown);
                }
              }}
              title={
                (activeRole === 'SUPER_ADMIN' || activeRole === 'ADMIN')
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

            {/* Non-Admin Profile Details Popover (Management & Other Modules) */}
            {!(activeRole === 'SUPER_ADMIN' || activeRole === 'ADMIN') && showProfileDropdown && (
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

      {/* PRODUCT & INVENTORY DETAILS MODAL (Pop-up on selecting searched item) */}
      {selectedProductDetail && typeof document !== 'undefined' && document.body && createPortal(
        (() => {
          const item = selectedProductDetail;
          const iCode = (item.code || item.item_code || '').toUpperCase();
          const okstStock = Math.max(0, Number(item.currentStock || 0));
          const minSafety = Number(item.minSafetyStock || item.reorderPoint || 10);
          const unitCost = Number(item.standardCost || item.cost || item.unitPrice || 0);
          const assignedRack = item.assignedRack || item.rackLocation || 'RCK-A-01';
          const rackDetails = (racks || []).find(r => r.code === assignedRack);
          
          // Find serial units in custody
          const livePieces = (componentIdentities || []).filter(c => (c.itemCode || '').toUpperCase() === iCode);
          const okstPieces = livePieces.filter(c => (c.qualityStatus || '').toUpperCase() === 'OKST');
          const rjstPieces = livePieces.filter(c => (c.qualityStatus || '').toUpperCase() === 'RJST');

          // Recent Inward GRNs
          const itemGrns = (grns || []).filter(g => (g.itemCode || '').toUpperCase() === iCode).slice(0, 3);

          // Open Purchase Orders
          const itemPOs = (purchaseOrders || []).filter(po => 
            (po.items || []).some(line => (line.itemCode || '').toUpperCase() === iCode) ||
            (po.itemCode || '').toUpperCase() === iCode
          ).slice(0, 3);

          // Active Purchase Requisitions
          const itemPRs = (purchaseRequisitions || []).filter(pr => 
            (pr.lines || []).some(line => (line.itemCode || '').toUpperCase() === iCode) ||
            (pr.parentItemCode || '').toUpperCase() === iCode
          ).slice(0, 3);

          return (
            <div 
              className="fixed inset-0 z-[99999] flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200 cursor-pointer overflow-y-auto"
              onClick={() => setSelectedProductDetail(null)}
            >
              <div 
                className="bg-white rounded-3xl border border-gray-200 shadow-2xl w-full max-w-2xl max-h-[88vh] flex flex-col overflow-hidden cursor-default relative my-auto animate-in zoom-in-95 duration-150"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Header */}
                <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-blue-50/50 via-white to-purple-50/50">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center shadow-xs">
                      <Package className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-extrabold text-gray-900 text-base">{item.code || item.item_code}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-200">
                          {item.type || item.category || 'Product Master'}
                        </span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          okstStock === 0
                            ? 'bg-rose-50 text-rose-800 border-rose-200'
                            : okstStock <= minSafety
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        }`}>
                          {okstStock === 0 ? 'Out of Stock' : okstStock <= minSafety ? 'Low Stock' : 'Stock Healthy'}
                        </span>
                      </div>
                      <h3 className="text-xs text-gray-600 font-medium">{item.name || item.item_name}</h3>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedProductDetail(null)}
                    className="p-1.5 rounded-xl hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Body */}
                <div className="p-6 overflow-y-auto space-y-4 text-xs">
                  {/* Stock vs PR Assessment Banner */}
                  <div className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 text-xs ${
                    okstStock <= minSafety
                      ? 'bg-amber-50/90 border-amber-200 text-amber-900'
                      : 'bg-emerald-50/90 border-emerald-200 text-emerald-900'
                  }`}>
                    <div className="flex items-center gap-2.5 min-w-0">
                      {okstStock <= minSafety ? (
                        <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
                      ) : (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                      )}
                      <div>
                        <span className="font-bold block text-[11.5px]">
                          {okstStock <= minSafety 
                            ? `Stock Shortfall: Requisition Needed = ${Math.max(0, minSafety - okstStock)} ${item.uom || 'NOS'}`
                            : `Stores Buffer Healthy: ${okstStock - minSafety} ${item.uom || 'NOS'} above minimum safety threshold`}
                        </span>
                        <span className="text-[10px] opacity-80 block">
                          Purchase Requisitions are raised based on Stores stock: Net Shortfall = Gross Demand ({minSafety}) - Stores Available ({okstStock}).
                        </span>
                      </div>
                    </div>
                    {okstStock <= minSafety && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedProductDetail(null);
                          navigate('/procurement?tab=orders');
                        }}
                        className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-[11px] whitespace-nowrap shadow-xs active:scale-95 transition-all flex-shrink-0"
                      >
                        Raise PR Now
                      </button>
                    )}
                  </div>

                  {/* Real-Time Stock Status Metric Cards */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-1">
                      <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block">Current Stock</span>
                      <span className="text-xl font-black font-mono text-emerald-950 block">{okstStock} {item.uom || 'NOS'}</span>
                      <span className="text-[10px] text-emerald-700 font-medium">OKST Available in Stores</span>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-purple-50/70 border border-purple-200 space-y-1">
                      <span className="text-[10px] font-bold text-purple-800 uppercase tracking-wider block">Assigned Rack</span>
                      <span className="text-base font-black font-mono text-purple-950 block truncate">📍 {assignedRack}</span>
                      <span className="text-[10px] text-purple-700 font-medium">{rackDetails ? `Shelf ${rackDetails.shelf} • Bin ${rackDetails.bin}` : 'Stores Bay A'}</span>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-1">
                      <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider block">Safety Threshold</span>
                      <span className="text-xl font-black font-mono text-amber-950 block">{minSafety} {item.uom || 'NOS'}</span>
                      <span className="text-[10px] text-amber-700 font-medium">Minimum Buffer</span>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-200 space-y-1">
                      <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Standard Cost</span>
                      <span className="text-xl font-black font-mono text-gray-900 block">₹{unitCost.toLocaleString('en-IN')}</span>
                      <span className="text-[10px] text-gray-500 font-medium">Per {item.uom || 'NOS'}</span>
                    </div>
                  </div>

                  {/* Technical Specifications & Details */}
                  <div className="p-4 rounded-2xl bg-gray-50/70 border border-gray-200/80 space-y-2.5">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Technical Specifications & Traceability</span>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-2.5 gap-x-4 text-[11px]">
                      <div>
                        <span className="text-gray-400 block">Product Family:</span>
                        <strong className="text-gray-800">{item.productFamily || 'Process Equipment'}</strong>
                      </div>
                      <div>
                        <span className="text-gray-400 block">Product Model:</span>
                        <strong className="text-gray-800">{item.productModel || 'Standard'}</strong>
                      </div>
                      <div>
                        <span className="text-gray-400 block">Make or Buy:</span>
                        <strong className="text-gray-800">{item.makeOrBuy || 'Buy'}</strong>
                      </div>
                      <div>
                        <span className="text-gray-400 block">QC Inspection:</span>
                        <strong className="text-gray-800">{item.qcRequired || 'Yes (IQC Mandatory)'}</strong>
                      </div>
                      <div>
                        <span className="text-gray-400 block">Approval Authority:</span>
                        <strong className="text-gray-800">{item.approvedBy || 'Engineering Manager'}</strong>
                      </div>
                    </div>
                    {item.technicalSpecification && (
                      <div className="pt-2 border-t border-gray-200/60 text-[11px]">
                        <span className="text-gray-400 block">Drawing Specs / Engineering Description:</span>
                        <p className="text-gray-700 italic mt-0.5">{item.technicalSpecification}</p>
                      </div>
                    )}
                  </div>

                  {/* Connected Purchase Orders & Requisitions (PR based on stock) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* Linked Purchase Requisitions */}
                    <div className="p-3.5 rounded-2xl border border-purple-100 bg-purple-50/20 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-purple-900 uppercase tracking-wider flex items-center gap-1">
                          <FileText className="w-3 h-3 text-purple-600" />
                          Purchase Requisitions (PR)
                        </span>
                        <span className="text-[10px] font-bold text-purple-700">{itemPRs.length} Active</span>
                      </div>
                      {itemPRs.length === 0 ? (
                        <p className="text-[11px] text-gray-400 italic py-1">No active PRs for this item. Requisition is placed based on current stock deficiency.</p>
                      ) : (
                        <div className="space-y-1.5">
                          {itemPRs.map(pr => (
                            <div key={pr.id || pr.requisitionNo} className="p-2 rounded-xl bg-white border border-purple-100 flex items-center justify-between text-[11px]">
                              <div>
                                <strong className="font-mono text-purple-950">{pr.requisitionNo}</strong>
                                <span className="text-gray-500 block text-[10px]">Est. ₹{(pr.totalEstimatedValue || 0).toLocaleString('en-IN')}</span>
                              </div>
                              <span className="text-[9.5px] font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-800">{pr.status || 'Approved'}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Linked Purchase Orders */}
                    <div className="p-3.5 rounded-2xl border border-amber-100 bg-amber-50/20 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-amber-900 uppercase tracking-wider flex items-center gap-1">
                          <ShoppingCart className="w-3 h-3 text-amber-600" />
                          Active Purchase Orders (PO)
                        </span>
                        <span className="text-[10px] font-bold text-amber-700">{itemPOs.length} Orders</span>
                      </div>
                      {itemPOs.length === 0 ? (
                        <p className="text-[11px] text-gray-400 italic py-1">No pending POs. Inward stock receipts update perpetual stores balance.</p>
                      ) : (
                        <div className="space-y-1.5">
                          {itemPOs.map(po => (
                            <div key={po.id || po.poNumber} className="p-2 rounded-xl bg-white border border-amber-100 flex items-center justify-between text-[11px]">
                              <div>
                                <strong className="font-mono text-amber-950">{po.poNumber}</strong>
                                <span className="text-gray-500 block text-[10px] truncate max-w-[140px]">{po.vendorName}</span>
                              </div>
                              <span className="text-[9.5px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">{po.status || 'Active'}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Modal Footer with Direct Actions */}
                <div className="px-6 py-3 border-t border-gray-100 flex items-center justify-between bg-gray-50/70 text-xs">
                  <span className="text-gray-500">Live Inventory & Engineering Master Wiring</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedProductDetail(null);
                        navigate('/inventory');
                      }}
                      className="px-3.5 py-1.5 rounded-xl border border-gray-200 text-gray-700 font-bold hover:bg-gray-100 transition-colors"
                    >
                      View in Stores
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedProductDetail(null);
                        navigate('/procurement?tab=create-pr');
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold transition-all shadow-sm active:scale-95"
                    >
                      Raise PR Based on Stock
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })(),
        document.body
      )}

      {/* MANDATORY MATERIAL INVENTORY & LIFECYCLE BREAKDOWN TABLE POP-UP (13 COLUMNS) */}
      <MaterialSearchTableModal
        isOpen={isMaterialTableOpen}
        onClose={() => {
          setIsMaterialTableOpen(false);
          setTableHighlightItem(null);
          setSearchQuery('');
        }}
        initialSearch={tableHighlightItem || searchQuery}
        highlightItemCode={tableHighlightItem}
      />

      {/* DEDICATED PUMP TRACEABILITY & GENEALOGY MODAL (FORWARD & BACKWARD) */}
      <PumpTraceabilityModal
        isOpen={isPumpTraceabilityOpen}
        onClose={() => {
          setIsPumpTraceabilityOpen(false);
          setPumpTraceSerial('');
        }}
        initialSerial={pumpTraceSerial}
      />
    </header>
  );
};
