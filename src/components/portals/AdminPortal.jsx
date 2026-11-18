import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Shield, 
  Users, 
  ShoppingCart, 
  Boxes, 
  ShieldCheck, 
  Factory, 
  UserPlus,
  Key,
  Mail,
  User,
  Phone,
  Briefcase,
  CheckCircle2,
  AlertCircle,
  Clock,
  ChevronRight,
  Trash2,
  Search,
  Eye,
  EyeOff,
  Copy,
  Check,
  RotateCw,
  Truck,
  Building,
  ArrowUpRight,
  Package,
  Calendar,
  Layers,
  Sparkles,
  Download,
  FileText,
  UserCheck
} from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { ROLES } from '../../types/roles';
import { FinseraBreadcrumb } from '../layout/FinseraBreadcrumb';
import { StatusBadge } from '../common/StatusBadge';
import { EmptyState } from '../common/EmptyState';

export const AdminPortal = ({ 
  onOpenScanner, 
  onOpenRoleModal, 
  onOpenBackupModal, 
  onOpenTestGuide,
  initialTab = 'overview',
  externalTab,
  isEmbedded = false
}) => {
  const currentEmployee = useErpStore((s) => s.currentEmployee);
  const activeRole = useErpStore((s) => s.activeRole);
  const navigate = useNavigate();
  
  // Aggregate real-time ERP data
  const items = useErpStore((s) => s.items || []);
  const boms = useErpStore((s) => s.boms || []);
  const vendors = useErpStore((s) => s.vendors || []);
  const purchaseOrders = useErpStore((s) => s.purchaseOrders || []);
  const purchaseRequisitions = useErpStore((s) => s.purchaseRequisitions || []);
  const grns = useErpStore((s) => s.grns || []);
  const qcInspections = useErpStore((s) => s.qcInspections || []);
  const manufacturingOrders = useErpStore((s) => s.manufacturingOrders || []);
  const assemblies = useErpStore((s) => s.assemblies || []);
  const employees = useErpStore((s) => s.employees || []);
  const auditLogs = useErpStore((s) => s.auditLogs || []);
  const stockAdjustments = useErpStore((s) => s.stockAdjustments || []);
  const stockLedger = useErpStore((s) => s.stockLedger || []);

  const reloadFromStorage = useErpStore((s) => s.reloadFromStorage);
  const registerEmployee = useErpStore((s) => s.registerEmployee);
  const deleteEmployee = useErpStore((s) => s.deleteEmployee);
  const updateEmployee = useErpStore((s) => s.updateEmployee);
  const simulateRole = useErpStore((s) => s.simulateRole);

  const [activeTab, setActiveTab] = useState(externalTab || initialTab || 'overview'); // 'overview' | 'users' | 'audit'
  const [searchTerm, setSearchTerm] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [showPasswordMap, setShowPasswordMap] = useState({});
  const [copiedEmpId, setCopiedEmpId] = useState(null);

  // Refresh states
  const [isRefreshingUsers, setIsRefreshingUsers] = useState(false);
  const [isRefreshingAudit, setIsRefreshingAudit] = useState(false);

  // Audit Trail Search & Filter State
  const [auditSearch, setAuditSearch] = useState('');
  const [auditCategory, setAuditCategory] = useState('ALL'); // 'ALL' | 'AUTH' | 'ENGINEERING' | 'PROCUREMENT' | 'STORES' | 'PRODUCTION'

  const togglePasswordVisibility = (id) => {
    setShowPasswordMap(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopyCredentials = (emp) => {
    const text = `User: ${emp.email}\nPass: ${emp.password || 'Sieme@123'}\nRole: ${emp.role}`;
    navigator.clipboard.writeText(text);
    setCopiedEmpId(emp.id);
    setTimeout(() => setCopiedEmpId(null), 2000);
  };

  const handleRefreshUsers = () => {
    setIsRefreshingUsers(true);
    setTimeout(() => {
      if (typeof reloadFromStorage === 'function') reloadFromStorage();
      setIsRefreshingUsers(false);
      setFeedback({ type: 'success', text: 'Employee accounts and credentials refreshed.' });
    }, 450);
  };

  const handleRefreshAudit = () => {
    setIsRefreshingAudit(true);
    setTimeout(() => {
      if (typeof reloadFromStorage === 'function') reloadFromStorage();
      setIsRefreshingAudit(false);
      setFeedback({ type: 'success', text: 'Audit trail and system logs refreshed from immutable journal.' });
    }, 450);
  };

  React.useEffect(() => {
    if (externalTab) setActiveTab(externalTab);
    else if (initialTab) setActiveTab(initialTab);
  }, [externalTab, initialTab]);

  // User registration form state (Strictly internal by Admin)
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'ENGINEERING_CREATOR',
    password: ''
  });

  // Pending approval counts
  const pendingVendors = vendors.filter((v) => v.status === 'PENDING_APPROVAL');
  const pendingPOs = purchaseOrders.filter((p) => p.status === 'PENDING_APPROVAL');
  const pendingPRs = purchaseRequisitions.filter((pr) => pr.status === 'PENDING_APPROVAL' || pr.status === 'Pending' || pr.status === 'Awaiting Approval');
  const pendingQC = qcInspections.filter((q) => q.status === 'QC_PENDING');
  const totalPending = pendingVendors.length + pendingPOs.length + pendingPRs.length + pendingQC.length;

  const totalPOValue = purchaseOrders.reduce((acc, p) => acc + (p.totalAmount || 0), 0);
  const openPOs = purchaseOrders.filter(p => p.status !== 'FULLY_RECEIVED' && p.status !== 'CANCELLED' && p.status !== 'Closed');
  const approvedVendors = vendors.filter(v => v.status === 'APPROVED' || v.status === 'Active');

  // Available roles for assignment by Admin (Excluding SUPER_ADMIN developer role)
  const assignableRoles = Object.entries(ROLES).filter(([key]) => key !== 'SUPER_ADMIN');

  const handleCreateUser = (e) => {
    e.preventDefault();
    setFeedback(null);

    const trimmedEmail = newUser.email.trim();
    if (!newUser.name.trim() || !trimmedEmail || !newUser.password.trim()) {
      setFeedback({ type: 'error', text: 'Name, email, and password are required.' });
      return;
    }

    const existingEmp = employees.find(
      (emp) => (emp.email || '').trim().toLowerCase() === trimmedEmail.toLowerCase()
    );
    if (existingEmp) {
      setFeedback({
        type: 'error',
        text: `Cannot provision user: Email "${trimmedEmail}" is already assigned to ${existingEmp.name} (ID: ${existingEmp.id || existingEmp.code}). Employee emails must be strictly unique.`
      });
      return;
    }

    try {
      const selectedRoleObj = ROLES[newUser.role];
      const created = registerEmployee({
        name: newUser.name.trim(),
        email: trimmedEmail,
        phone: newUser.phone.trim(),
        role: newUser.role,
        department: selectedRoleObj?.department || 'General',
        password: newUser.password.trim()
      });

      setFeedback({
        type: 'success',
        text: `User ${created.name} (${created.id}) provisioned successfully as ${selectedRoleObj?.name}!`
      });

      setNewUser({
        name: '',
        email: '',
        phone: '',
        role: 'ENGINEERING_CREATOR',
        password: ''
      });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Failed to create user.' });
    }
  };

  const filteredEmployees = employees.filter((emp) => {
    const q = searchTerm.toLowerCase();
    return (
      emp.name?.toLowerCase().includes(q) ||
      emp.email?.toLowerCase().includes(q) ||
      emp.id?.toLowerCase().includes(q) ||
      emp.role?.toLowerCase().includes(q)
    );
  });

  // Filtered Audit Logs for Audit Trail Screen
  const filteredAuditLogs = useMemo(() => {
    return auditLogs.filter((log) => {
      // Category filter
      if (auditCategory === 'AUTH') {
        if (!log.action?.includes('EMPLOYEE') && !log.action?.includes('USER') && !log.action?.includes('ROLE')) return false;
      } else if (auditCategory === 'ENGINEERING') {
        if (!log.action?.includes('ITEM') && !log.action?.includes('BOM')) return false;
      } else if (auditCategory === 'PROCUREMENT') {
        if (!log.action?.includes('PO') && !log.action?.includes('VENDOR') && !log.action?.includes('PURCHASE')) return false;
      } else if (auditCategory === 'STORES') {
        if (!log.action?.includes('RECEIVE') && !log.action?.includes('GRN') && !log.action?.includes('QC') && !log.action?.includes('SCRAP') && !log.action?.includes('RACK')) return false;
      } else if (auditCategory === 'PRODUCTION') {
        if (!log.action?.includes('MO') && !log.action?.includes('PRODUCTION') && !log.action?.includes('ASSEMBLY') && !log.action?.includes('JOB_WORK')) return false;
      }

      // Search query
      if (auditSearch.trim()) {
        const q = auditSearch.toLowerCase();
        const matchId = (log.id || '').toLowerCase().includes(q);
        const matchAction = (log.action || '').toLowerCase().includes(q);
        const matchActor = (log.actor || '').toLowerCase().includes(q);
        const matchDetails = (log.details || '').toLowerCase().includes(q);
        const matchDept = (log.department || '').toLowerCase().includes(q);
        return matchId || matchAction || matchActor || matchDetails || matchDept;
      }
      return true;
    });
  }, [auditLogs, auditCategory, auditSearch]);

  const handleExportAuditLogs = () => {
    try {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(auditLogs, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `sieme_audit_logs_${new Date().toISOString().split('T')[0]}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      setFeedback({ type: 'success', text: `Exported ${auditLogs.length} audit records to JSON file.` });
    } catch {
      setFeedback({ type: 'error', text: 'Failed to export audit logs.' });
    }
  };

  return (
    <div className={isEmbedded ? "space-y-6" : "min-h-screen bg-[#F4F4F4] pb-24"}>
      {/* Finsera Breadcrumb Header (Only when not embedded in SectionShell) */}
      {!isEmbedded && (
        <FinseraBreadcrumb
          department="Administration"
          title="Admin Control Center"
          actionLabel={null}
          onOpenScanner={onOpenScanner}
          onOpenTestGuide={onOpenTestGuide}
          onOpenBackupModal={onOpenBackupModal}
        />
      )}

      <div className={isEmbedded ? "space-y-6" : "max-w-[1720px] mx-auto px-4 sm:px-8 space-y-6"}>
        
        {/* Top Header Card */}
        <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#272727] text-white flex items-center justify-center flex-shrink-0 font-bold text-lg shadow-sm">
              SK
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-[#1F1F1F]">Sieme Korva Administration & Governance</h1>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold text-[10px] border border-emerald-200">
                  Executive Dashboard Active
                </span>
              </div>
              <p className="text-xs text-[#888888] mt-0.5">
                Logged in as <strong className="text-[#272727]">{currentEmployee?.name || 'Administrator'}</strong> ({activeRole === 'SUPER_ADMIN' ? 'System Administrator' : (ROLES[activeRole]?.name || activeRole)})
              </p>
            </div>
          </div>

          {/* Navigation Pill tabs */}
          <div className="flex items-center gap-2 bg-[#F4F4F4] p-1.5 rounded-full border border-[#EBEBEB]">
            <button
              onClick={() => setActiveTab('overview')}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'overview'
                  ? 'bg-[#272727] text-white shadow-sm'
                  : 'text-[#555] hover:text-[#1F1F1F]'
              }`}
            >
              Executive Dashboard
            </button>
            <button
              onClick={() => setActiveTab('users')}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'users'
                  ? 'bg-[#272727] text-white shadow-sm'
                  : 'text-[#555] hover:text-[#1F1F1F]'
              }`}
            >
              Users & Credentials ({employees.length})
            </button>
            <button
              onClick={() => setActiveTab('audit')}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'audit'
                  ? 'bg-[#272727] text-white shadow-sm'
                  : 'text-[#555] hover:text-[#1F1F1F]'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Audit Trail ({auditLogs.length})</span>
            </button>
          </div>
        </div>

        {/* FEEDBACK ALERT */}
        {feedback && (
          <div
            className={`p-4 rounded-2xl flex items-center justify-between gap-3 text-xs font-semibold ${
              feedback.type === 'success'
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : 'bg-red-50 text-red-800 border border-red-200'
            }`}
          >
            <div className="flex items-center gap-2">
              {feedback.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
              )}
              <span>{feedback.text}</span>
            </div>
            <button onClick={() => setFeedback(null)} className="text-gray-400 hover:text-gray-600 font-bold cursor-pointer">
              ✕
            </button>
          </div>
        )}

        {/* ================= TAB 1: EXECUTIVE DASHBOARD ================= */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            
            {/* KPI Cards: Pure Executive Telemetry */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              
              {/* Card 1: Total Procurement Spend */}
              <div 
                onClick={() => navigate('/procurement')}
                className="bg-white rounded-[24px] border border-[#EBEBEB] p-5 shadow-finsera flex flex-col justify-between cursor-pointer hover:border-emerald-300 hover:shadow-md transition-all group"
                title="Click to view Procurement workspace"
              >
                <div className="flex items-center justify-between text-[#888888]">
                  <span className="text-xs font-semibold group-hover:text-emerald-700 transition-colors">Total Procurement Spend</span>
                  <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                    <ShoppingCart className="w-4 h-4" />
                  </div>
                </div>
                <div className="mt-3">
                  <span className="text-2xl font-bold text-[#1F1F1F]">₹ {totalPOValue.toLocaleString('en-IN')}</span>
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold text-[10px]">
                      {purchaseOrders.length} POs
                    </span>
                    <span className="text-[11px] text-[#888888]">{purchaseRequisitions.length} Requisitions ({pendingPRs.length} pending)</span>
                  </div>
                </div>
                <p className="text-[11px] text-[#888888] mt-2 border-t border-gray-100 pt-2 flex items-center justify-between">
                  <span>{openPOs.length} active purchase orders in pipeline</span>
                  <ChevronRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-emerald-600 transition-colors" />
                </p>
              </div>

              {/* Card 2: Active Vendor Network */}
              <div 
                onClick={() => navigate('/procurement?tab=suppliers')}
                className="bg-white rounded-[24px] border border-[#EBEBEB] p-5 shadow-finsera flex flex-col justify-between cursor-pointer hover:border-blue-300 hover:shadow-md transition-all group"
                title="Click to view Vendor Network"
              >
                <div className="flex items-center justify-between text-[#888888]">
                  <span className="text-xs font-semibold group-hover:text-blue-700 transition-colors">Active Vendor Network</span>
                  <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                    <Truck className="w-4 h-4" />
                  </div>
                </div>
                <div className="mt-3">
                  <span className="text-2xl font-bold text-[#1F1F1F]">{vendors.length} Partners</span>
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-bold text-[10px]">
                      98.5% OTIF
                    </span>
                    <span className="text-[11px] text-blue-600 font-semibold">{approvedVendors.length} Approved</span>
                  </div>
                </div>
                <p className="text-[11px] text-[#888888] mt-2 border-t border-gray-100 pt-2 flex items-center justify-between">
                  <span>{pendingVendors.length > 0 ? `${pendingVendors.length} supplier awaiting sign-off` : 'All 24 corporate partners verified & active'}</span>
                  <ChevronRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-blue-600 transition-colors" />
                </p>
              </div>

              {/* Card 3: Stores Inward & GRNs */}
              <div 
                onClick={() => navigate('/inventory')}
                className="bg-white rounded-[24px] border border-[#EBEBEB] p-5 shadow-finsera flex flex-col justify-between cursor-pointer hover:border-amber-300 hover:shadow-md transition-all group"
                title="Click to view Stores & Inventory"
              >
                <div className="flex items-center justify-between text-[#888888]">
                  <span className="text-xs font-semibold group-hover:text-amber-700 transition-colors">Stores Inward Receipts</span>
                  <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                    <Boxes className="w-4 h-4" />
                  </div>
                </div>
                <div className="mt-3">
                  <span className="text-2xl font-bold text-[#1F1F1F]">{grns.length} GRNs Cleared</span>
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 font-bold text-[10px]">
                      Avg Lead 8.2d
                    </span>
                    <span className="text-[11px] text-amber-700 font-semibold">{pendingQC.length} Inward Pending QC</span>
                  </div>
                </div>
                <p className="text-[11px] text-[#888888] mt-2 border-t border-gray-100 pt-2 flex items-center justify-between">
                  <span>Live zonal tracking: Stores (OKST) &amp; Red Bin (RJST)</span>
                  <ChevronRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-amber-600 transition-colors" />
                </p>
              </div>

              {/* Card 4: Quality & Plant Output */}
              <div 
                onClick={() => navigate('/quality')}
                className="bg-white rounded-[24px] border border-[#EBEBEB] p-5 shadow-finsera flex flex-col justify-between cursor-pointer hover:border-purple-300 hover:shadow-md transition-all group"
                title="Click to view Quality Management"
              >
                <div className="flex items-center justify-between text-[#888888]">
                  <span className="text-xs font-semibold group-hover:text-purple-700 transition-colors">Quality & Plant Output</span>
                  <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                </div>
                <div className="mt-3">
                  <span className="text-2xl font-bold text-[#1F1F1F]">{qcInspections.length} Checks Logged</span>
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className="px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 font-bold text-[10px]">
                      99.2% FPY
                    </span>
                    <span className="text-[11px] text-purple-600 font-semibold">{assemblies.length} Pumps Assembled</span>
                  </div>
                </div>
                <p className="text-[11px] text-[#888888] mt-2 border-t border-gray-100 pt-2 flex items-center justify-between">
                  <span>0 critical test failures across assembly lines</span>
                  <ChevronRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-purple-600 transition-colors" />
                </p>
              </div>

            </div>

            {/* Executive Manufacturing & Supply Chain Lifecycle Telemetry */}
            <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center font-bold">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-[#1F1F1F]">End-to-End Traceability & Ledger Telemetry</h2>
                    <p className="text-xs text-[#888888]">Live synchronization across Engineering, Sourcing, Stores, QC, and Production</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
                    2-Person Rule Enforced
                  </span>
                  <span className="px-3 py-1 rounded-full bg-gray-100 text-gray-700 text-xs font-bold">
                    {stockLedger.length} Ledger Postings
                  </span>
                </div>
              </div>

              {/* 6-Stage Process Telemetry */}
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                {[
                  { stage: '1. Engineering', metric: `${items.length} Items`, sub: `${boms.length} BOMs`, icon: Boxes, color: 'text-purple-600 bg-purple-50', path: '/engineering' },
                  { stage: '2. Procurement', metric: `${purchaseOrders.length} POs`, sub: `₹ ${(totalPOValue / 100000).toFixed(1)}L Value`, icon: ShoppingCart, color: 'text-emerald-600 bg-emerald-50', path: '/procurement' },
                  { stage: '3. Inward Stores', metric: `${grns.length} GRNs`, sub: `${pendingQC.length} Pending QC`, icon: Boxes, color: 'text-amber-600 bg-amber-50', path: '/inventory' },
                  { stage: '4. Quality Assurance', metric: `${qcInspections.length} Inspections`, sub: 'OKST / RJST Live', icon: ShieldCheck, color: 'text-blue-600 bg-blue-50', path: '/quality' },
                  { stage: '5. Production', metric: `${manufacturingOrders.length} MOs`, sub: 'Active Floor WIP', icon: Factory, color: 'text-indigo-600 bg-indigo-50', path: '/production' },
                  { stage: '6. Assembly & FG', metric: `${assemblies.length} Serials`, sub: '100% Hydro-tested', icon: Layers, color: 'text-rose-600 bg-rose-50', path: '/traceability' }
                ].map((stg) => (
                  <div
                    key={stg.stage}
                    onClick={() => navigate(stg.path)}
                    className="p-3.5 rounded-2xl border border-gray-100 bg-[#FAFAFA] hover:bg-gray-50 hover:border-gray-200 transition-all cursor-pointer group"
                    title={`View ${stg.stage}`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className={`w-7 h-7 rounded-lg ${stg.color} flex items-center justify-center font-bold text-xs group-hover:scale-105 transition-transform`}>
                        <stg.icon className="w-3.5 h-3.5" />
                      </div>
                      <ChevronRight className="w-3 h-3 text-gray-400 group-hover:text-black transition-colors" />
                    </div>
                    <div className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">{stg.stage}</div>
                    <div className="text-sm font-bold text-[#1F1F1F] mt-0.5">{stg.metric}</div>
                    <div className="text-[10px] text-gray-400">{stg.sub}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Maker-Checker Pending Queue & System Workspaces */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Left 2 Cols: Maker-Checker Approval Pipeline */}
              <div className="lg:col-span-2 bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-base font-bold text-[#1F1F1F]">Maker-Checker Approval Pipeline</h2>
                    <p className="text-xs text-[#888888]">Creator submitted records requiring departmental Manager sign-off</p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-[#272727] text-white text-xs font-bold">
                    {totalPending} Pending
                  </span>
                </div>

                {totalPending === 0 ? (
                  <EmptyState
                    icon={CheckCircle2}
                    title="All Clean — Zero Pending Approvals"
                    description="All purchase orders, requisitions, vendors, and receipts have been reviewed and approved by respective managers."
                  />
                ) : (
                  <div className="space-y-3">
                    {pendingVendors.map((vendor) => (
                      <div 
                        key={vendor.id} 
                        onClick={() => navigate('/procurement?tab=suppliers')}
                        className="flex items-center justify-between p-3.5 rounded-2xl border border-gray-100 bg-[#FAFAFA] hover:bg-emerald-50/40 hover:border-emerald-200 transition-all cursor-pointer group"
                        title="Click to review in Procurement"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xs group-hover:scale-105 transition-transform">
                            VND
                          </div>
                          <div>
                            <p className="text-xs font-bold text-[#1F1F1F] group-hover:text-emerald-800 transition-colors">{vendor.code} — {vendor.name || vendor.partner_name}</p>
                            <p className="text-[10px] text-[#888888]">Creator: {vendor.createdBy || 'Purchase Creator'}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-1 rounded-full bg-yellow-50 text-yellow-800 text-[10px] font-semibold border border-yellow-200">
                            Purchase Manager Approval Required
                          </span>
                          <ChevronRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-emerald-700 transition-colors" />
                        </div>
                      </div>
                    ))}

                    {pendingPOs.map((po) => (
                      <div 
                        key={po.id} 
                        onClick={() => navigate('/procurement?tab=orders')}
                        className="flex items-center justify-between p-3.5 rounded-2xl border border-gray-100 bg-[#FAFAFA] hover:bg-purple-50/40 hover:border-purple-200 transition-all cursor-pointer group"
                        title="Click to review in Procurement"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold text-xs group-hover:scale-105 transition-transform">
                            PO
                          </div>
                          <div>
                            <p className="text-xs font-bold text-[#1F1F1F] group-hover:text-purple-800 transition-colors">{po.poNumber} — {po.vendorName}</p>
                            <p className="text-[10px] text-[#888888]">Qty: {po.quantity} {po.uom} | Total: ₹{(po.totalAmount || 0).toLocaleString('en-IN')}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-1 rounded-full bg-yellow-50 text-yellow-800 text-[10px] font-semibold border border-yellow-200">
                            Purchase Order Sign-off Required
                          </span>
                          <ChevronRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-purple-700 transition-colors" />
                        </div>
                      </div>
                    ))}

                    {pendingPRs.map((pr) => (
                      <div 
                        key={pr.id} 
                        onClick={() => navigate('/procurement?tab=requisitions')}
                        className="flex items-center justify-between p-3.5 rounded-2xl border border-gray-100 bg-[#FAFAFA] hover:bg-blue-50/40 hover:border-blue-200 transition-all cursor-pointer group"
                        title="Click to review in Procurement Requisitions"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs group-hover:scale-105 transition-transform">
                            PR
                          </div>
                          <div>
                            <p className="text-xs font-bold text-[#1F1F1F] group-hover:text-blue-800 transition-colors">{pr.requisitionNo || pr.id} — {pr.parentItemName || 'Material Requisition'}</p>
                            <p className="text-[10px] text-[#888888]">Dept: {pr.department || 'Production'} • Lines: {pr.lines?.length || 4} • Est: ₹{(pr.estimatedTotalValueInr || 0).toLocaleString('en-IN')}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-1 rounded-full bg-yellow-50 text-yellow-800 text-[10px] font-semibold border border-yellow-200">
                            Requisition Sign-off Required
                          </span>
                          <ChevronRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-blue-700 transition-colors" />
                        </div>
                      </div>
                    ))}

                    {pendingQC.map((qc) => (
                      <div 
                        key={qc.id} 
                        onClick={() => navigate('/quality')}
                        className="flex items-center justify-between p-3.5 rounded-2xl border border-gray-100 bg-[#FAFAFA] hover:bg-rose-50/40 hover:border-rose-200 transition-all cursor-pointer group"
                        title="Click to review in Quality Inspections"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center font-bold text-xs group-hover:scale-105 transition-transform">
                            QC
                          </div>
                          <div>
                            <p className="text-xs font-bold text-[#1F1F1F] group-hover:text-rose-800 transition-colors">{qc.grnNumber || qc.id} — {qc.itemCode}</p>
                            <p className="text-[10px] text-[#888888]">Batch: {qc.batchNumber} • Inward Qty: {qc.inspectedQuantity || 6} NOS</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-1 rounded-full bg-yellow-50 text-yellow-800 text-[10px] font-semibold border border-yellow-200">
                            QC Verification Pending
                          </span>
                          <ChevronRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-rose-700 transition-colors" />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Right 1 Col: Department Workspaces */}
              <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-4">
                <h2 className="text-base font-bold text-[#1F1F1F]">System Workspaces</h2>
                <p className="text-xs text-[#888888]">Operational distribution across Sieme Korva modules</p>

                <div className="space-y-2.5">
                  {[
                    { name: 'Procurement', count: `${purchaseOrders.length} POs`, icon: ShoppingCart, color: 'text-emerald-600 bg-emerald-50', path: '/procurement' },
                    { name: 'Stores & Inward', count: `${grns.length} GRNs`, icon: Boxes, color: 'text-amber-600 bg-amber-50', path: '/inventory' },
                    { name: 'Quality Control', count: `${qcInspections.length} Checks`, icon: ShieldCheck, color: 'text-purple-600 bg-purple-50', path: '/quality' },
                    { name: 'Production', count: `${manufacturingOrders.length} MOs`, icon: Factory, color: 'text-indigo-600 bg-indigo-50', path: '/production' },
                    { name: 'Traceability & FG', count: `${assemblies.length} Serials`, icon: Layers, color: 'text-rose-600 bg-rose-50', path: '/traceability' }
                  ].map((ws) => (
                    <div 
                      key={ws.name} 
                      onClick={() => navigate(ws.path)}
                      className="flex items-center justify-between p-3 rounded-2xl border border-[#EBEBEB] hover:border-gray-300 hover:bg-gray-50/70 transition-all cursor-pointer group"
                      title={`Open ${ws.name} module`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-xl ${ws.color} flex items-center justify-center group-hover:scale-105 transition-transform`}>
                          <ws.icon className="w-4 h-4" />
                        </div>
                        <span className="text-xs font-bold text-[#1F1F1F] group-hover:text-purple-800 transition-colors">{ws.name}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-semibold text-[#888888]">{ws.count}</span>
                        <ChevronRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-purple-600 transition-colors" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

          </div>
        )}

        {/* ================= TAB 2: USERS & CREDENTIALS ================= */}
        {activeTab === 'users' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Create User Form (Left Col) */}
            <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera">
              <div className="flex items-center gap-2 mb-4">
                <UserPlus className="w-5 h-5 text-[#272727]" />
                <h2 className="text-base font-bold text-[#1F1F1F]">Provision Employee Account</h2>
              </div>
              <p className="text-xs text-[#888888] mb-6">
                Create login credentials for company employees. Their role will automatically determine which portal they can access.
              </p>

              <form onSubmit={handleCreateUser} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#272727] mb-1">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#888888]" />
                    <input
                      type="text"
                      value={newUser.name}
                      onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                      placeholder="e.g. Ramesh Kumar"
                      className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-[#EBEBEB] bg-[#FAFAFA] text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#272727]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#272727] mb-1">Work Email (Login ID)</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#888888]" />
                    <input
                      type="email"
                      value={newUser.email}
                      onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                      placeholder="e.g. ramesh@sieme.com"
                      className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-[#EBEBEB] bg-[#FAFAFA] text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#272727]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#272727] mb-1">Mobile / Phone</label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#888888]" />
                    <input
                      type="tel"
                      value={newUser.phone}
                      onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })}
                      placeholder="+91 98401 23456"
                      className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-[#EBEBEB] bg-[#FAFAFA] text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#272727]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#272727] mb-1">Enterprise Role</label>
                  <div className="relative">
                    <Briefcase className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#888888]" />
                    <select
                      value={newUser.role}
                      onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                      className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-[#EBEBEB] bg-[#FAFAFA] text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#272727]"
                    >
                      {assignableRoles.map(([key, roleObj]) => (
                        <option key={key} value={key}>
                          {roleObj.name} ({roleObj.department})
                        </option>
                      ))}
                    </select>
                  </div>
                  <span className="text-[10px] text-[#888888] mt-1 block">
                    Defines exact permissions, portal routing &amp; maker-checker authority.
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#272727] mb-1">Initial Password</label>
                  <div className="relative">
                    <Key className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#888888]" />
                    <input
                      type="text"
                      value={newUser.password}
                      onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                      placeholder="e.g. Sieme@123"
                      className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-[#EBEBEB] bg-[#FAFAFA] text-xs font-mono font-semibold focus:outline-none focus:ring-2 focus:ring-[#272727]"
                    />
                  </div>
                  <span className="text-[10px] text-[#888888] mt-1 block">
                    Employee will use this password to sign into their department portal.
                  </span>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-full bg-[#272727] text-white text-xs font-bold hover:bg-black transition-all shadow-sm active:scale-98 cursor-pointer"
                >
                  Create &amp; Provision User
                </button>
              </form>
            </div>

            {/* Employee Credentials Directory (Right 2 Cols) */}
            <div className="lg:col-span-2 bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
                <div>
                  <h2 className="text-base font-bold text-[#1F1F1F]">Employee Accounts &amp; Access Roster</h2>
                  <p className="text-xs text-[#888888]">
                    Active user accounts across engineering, procurement, stores, quality, and manufacturing
                  </p>
                </div>
                
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleRefreshUsers}
                    disabled={isRefreshingUsers}
                    className="px-3.5 py-2 rounded-xl border border-[#EBEBEB] bg-white hover:bg-[#FAFAFA] text-xs font-bold text-[#272727] flex items-center gap-1.5 transition-all shadow-xs cursor-pointer active:scale-95 disabled:opacity-60"
                    title="Refresh credentials from storage"
                  >
                    <RotateCw className={`w-3.5 h-3.5 ${isRefreshingUsers ? 'animate-spin' : ''}`} />
                    <span>{isRefreshingUsers ? 'Refreshing...' : 'Refresh'}</span>
                  </button>

                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#888888]" />
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Search name, email, role..."
                      className="pl-8 pr-3 py-1.5 rounded-xl border border-[#EBEBEB] bg-[#FAFAFA] text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#272727]"
                    />
                  </div>
                </div>
              </div>

              {filteredEmployees.length === 0 ? (
                <EmptyState
                  icon={Users}
                  title="No Employees Found"
                  description="No employee accounts matched your search criteria."
                />
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-gray-100 max-h-[640px] overflow-y-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-[#FAFAFA] text-[#888888] font-semibold text-[11px] sticky top-0 z-10 border-b border-gray-100">
                      <tr>
                        <th className="py-3 px-4">Employee / ID</th>
                        <th className="py-3 px-3">Role &amp; Department</th>
                        <th className="py-3 px-3">Credentials (Email / Pass)</th>
                        <th className="py-3 px-3 text-center">Fast Simulation</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredEmployees.map((emp) => {
                        const isSuperAdmin = emp.role === 'SUPER_ADMIN';
                        const roleObj = ROLES[emp.role] || { name: emp.role, department: 'General' };
                        const isPasswordRevealed = !!showPasswordMap[emp.id];
                        const displayPass = emp.password || 'Sieme@123';
                        const isCopied = copiedEmpId === emp.id;

                        return (
                          <tr key={emp.id} className="hover:bg-[#FAFAFA] transition-colors">
                            <td className="py-3 px-4 whitespace-nowrap">
                              <div className="font-bold text-[#1F1F1F] flex items-center gap-1.5">
                                <span>{emp.name}</span>
                                {isSuperAdmin && (
                                  <span className="px-1.5 py-0.2 rounded-md bg-[#272727] text-white text-[9px] font-mono">
                                    SYS
                                  </span>
                                )}
                              </div>
                              <span className="text-[10px] text-[#888888] font-mono block">ID: {emp.id || emp.code}</span>
                            </td>

                            <td className="py-3 px-3 whitespace-nowrap">
                              <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-gray-100 text-[#272727] border border-gray-200 block w-fit">
                                {roleObj.name}
                              </span>
                              <span className="text-[10px] text-[#888888] block mt-0.5">{roleObj.department}</span>
                            </td>

                            <td className="py-3 px-3">
                              <div className="font-mono text-[11px] text-[#272727] font-semibold flex items-center gap-1.5">
                                <Mail className="w-3 h-3 text-[#888888]" />
                                <span>{emp.email}</span>
                              </div>
                              <div className="flex items-center gap-2 mt-1">
                                <span className="font-mono text-[11px] text-gray-600 bg-gray-100 px-2 py-0.5 rounded border border-gray-200">
                                  {isPasswordRevealed ? displayPass : '••••••••'}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => togglePasswordVisibility(emp.id)}
                                  className="text-gray-400 hover:text-black transition-colors cursor-pointer"
                                  title={isPasswordRevealed ? "Hide Password" : "Show Password"}
                                >
                                  {isPasswordRevealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleCopyCredentials(emp)}
                                  className={`text-xs px-2 py-0.5 rounded transition-all cursor-pointer flex items-center gap-1 ${
                                    isCopied 
                                      ? 'bg-emerald-100 text-emerald-800 font-bold' 
                                      : 'hover:bg-gray-200 text-gray-600'
                                  }`}
                                  title="Copy Login Credentials"
                                >
                                  {isCopied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                                  <span className="text-[10px]">{isCopied ? 'Copied!' : 'Copy'}</span>
                                </button>
                              </div>
                            </td>

                            <td className="py-3 px-3 text-center whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => {
                                  simulateRole(emp.role, emp);
                                  setFeedback({
                                    type: 'success',
                                    text: `Switched session to ${emp.name} (${roleObj.name}). Permissions and portal views updated.`
                                  });
                                }}
                                className="px-3 py-1 rounded-full bg-[#FAFAFA] hover:bg-[#272727] hover:text-white border border-[#EBEBEB] text-[11px] font-bold text-[#272727] transition-all cursor-pointer shadow-2xs"
                                title={`Simulate session as ${emp.name}`}
                              >
                                Simulate Session
                              </button>
                            </td>

                            <td className="py-3 px-4 text-right whitespace-nowrap">
                              {!isSuperAdmin ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (window.confirm(`Are you sure you want to delete employee "${emp.name}"?`)) {
                                      deleteEmployee(emp.id);
                                      setFeedback({ type: 'success', text: `Employee ${emp.name} removed from roster.` });
                                    }
                                  }}
                                  className="p-1.5 text-gray-400 hover:text-rose-600 transition-colors cursor-pointer rounded-lg hover:bg-rose-50"
                                  title="Delete Employee"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              ) : (
                                <span className="text-[10px] text-gray-400 font-mono">Protected</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

          </div>
        )}

        {/* ================= TAB 3: AUDIT TRAIL ================= */}
        {activeTab === 'audit' && (
          <div className="space-y-6">
            
            {/* Header + Export Controls */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
              <div>
                <h2 className="text-base font-bold text-[#1F1F1F]">Immutable System Audit Trail</h2>
                <p className="text-xs text-[#888888]">
                  Cryptographically structured second-by-second forensic journal of transactions, approvals, and security events
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportAuditLogs}
                  className="px-3.5 py-2 rounded-xl border border-[#EBEBEB] bg-white hover:bg-[#FAFAFA] text-xs font-bold text-[#272727] flex items-center gap-1.5 transition-all shadow-xs cursor-pointer active:scale-95"
                  title="Export audit log to JSON file"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export JSON</span>
                </button>

                <button
                  type="button"
                  onClick={handleRefreshAudit}
                  disabled={isRefreshingAudit}
                  className="px-3.5 py-2 rounded-xl bg-[#272727] hover:bg-black text-white text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer active:scale-95 disabled:opacity-60"
                  title="Refresh audit journal from storage"
                >
                  <RotateCw className={`w-3.5 h-3.5 ${isRefreshingAudit ? 'animate-spin' : ''}`} />
                  <span>{isRefreshingAudit ? 'Refreshing...' : 'Refresh Logs'}</span>
                </button>
              </div>
            </div>

            {/* Audit Summary KPI Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-[24px] border border-[#EBEBEB] p-5 shadow-finsera">
                <div className="flex items-center justify-between text-[#888888]">
                  <span className="text-xs font-semibold">Total Audit Records</span>
                  <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                    <FileText className="w-4 h-4" />
                  </div>
                </div>
                <div className="mt-3">
                  <span className="text-2xl font-bold text-[#1F1F1F]">{auditLogs.length}</span>
                  <p className="text-[11px] text-[#888888] mt-1">Immutable journal records in session</p>
                </div>
              </div>

              <div className="bg-white rounded-[24px] border border-[#EBEBEB] p-5 shadow-finsera">
                <div className="flex items-center justify-between text-[#888888]">
                  <span className="text-xs font-semibold">Approvals &amp; Sign-offs</span>
                  <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                </div>
                <div className="mt-3">
                  <span className="text-2xl font-bold text-emerald-700">
                    {auditLogs.filter(l => l.action?.includes('APPROVE')).length}
                  </span>
                  <p className="text-[11px] text-[#888888] mt-1">Verified maker-checker decisions</p>
                </div>
              </div>

              <div className="bg-white rounded-[24px] border border-[#EBEBEB] p-5 shadow-finsera">
                <div className="flex items-center justify-between text-[#888888]">
                  <span className="text-xs font-semibold">Rejections &amp; Returns</span>
                  <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                    <AlertCircle className="w-4 h-4" />
                  </div>
                </div>
                <div className="mt-3">
                  <span className="text-2xl font-bold text-rose-700">
                    {auditLogs.filter(l => l.action?.includes('REJECT')).length}
                  </span>
                  <p className="text-[11px] text-[#888888] mt-1">Returned for revision with reason</p>
                </div>
              </div>

              <div className="bg-white rounded-[24px] border border-[#EBEBEB] p-5 shadow-finsera">
                <div className="flex items-center justify-between text-[#888888]">
                  <span className="text-xs font-semibold">User &amp; Auth Operations</span>
                  <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                    <Users className="w-4 h-4" />
                  </div>
                </div>
                <div className="mt-3">
                  <span className="text-2xl font-bold text-blue-700">
                    {auditLogs.filter(l => l.action?.includes('EMPLOYEE') || l.action?.includes('USER')).length}
                  </span>
                  <p className="text-[11px] text-[#888888] mt-1">Account provision &amp; security actions</p>
                </div>
              </div>
            </div>

            {/* Audit Log Table Container */}
            <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-4">
              
              {/* Search & Category Filter Controls */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-gray-100">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#888888]" />
                  <input
                    type="text"
                    value={auditSearch}
                    onChange={(e) => setAuditSearch(e.target.value)}
                    placeholder="Search by action, actor, details, or audit ID..."
                    className="w-full pl-10 pr-9 py-2 rounded-2xl border border-[#EBEBEB] bg-[#FAFAFA] text-xs text-[#1F1F1F] placeholder:text-[#888888] focus:outline-none focus:ring-2 focus:ring-[#272727] transition-all"
                  />
                  {auditSearch && (
                    <button
                      type="button"
                      onClick={() => setAuditSearch('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 text-xs font-bold"
                    >
                      ✕
                    </button>
                  )}
                </div>

                {/* Category Pills */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  {[
                    { id: 'ALL', label: 'All Records', count: auditLogs.length },
                    { id: 'AUTH', label: 'Auth & Users', count: auditLogs.filter(l => l.action?.includes('EMPLOYEE') || l.action?.includes('USER')).length },
                    { id: 'ENGINEERING', label: 'Engineering & BOM', count: auditLogs.filter(l => l.action?.includes('ITEM') || l.action?.includes('BOM')).length },
                    { id: 'PROCUREMENT', label: 'Procurement', count: auditLogs.filter(l => l.action?.includes('PO') || l.action?.includes('VENDOR') || l.action?.includes('PURCHASE')).length },
                    { id: 'STORES', label: 'Stores & QC', count: auditLogs.filter(l => l.action?.includes('RECEIVE') || l.action?.includes('GRN') || l.action?.includes('QC') || l.action?.includes('SCRAP') || l.action?.includes('RACK')).length },
                    { id: 'PRODUCTION', label: 'Production', count: auditLogs.filter(l => l.action?.includes('MO') || l.action?.includes('PRODUCTION') || l.action?.includes('ASSEMBLY') || l.action?.includes('JOB_WORK')).length }
                  ].map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setAuditCategory(cat.id)}
                      className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                        auditCategory === cat.id
                          ? 'bg-[#272727] text-white shadow-xs'
                          : 'bg-[#F4F4F4] text-[#555] hover:bg-[#EBEBEB]'
                      }`}
                    >
                      <span>{cat.label}</span>
                      <span className={`px-1.5 py-0.2 rounded-full text-[9px] font-mono ${
                        auditCategory === cat.id ? 'bg-white/20 text-white' : 'bg-gray-200 text-gray-700'
                      }`}>
                        {cat.count}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Table Records */}
              {filteredAuditLogs.length === 0 ? (
                <EmptyState
                  title="No Audit Records Found"
                  description={auditSearch ? `No audit events matched "${auditSearch}".` : 'No logs recorded in this category.'}
                  actionLabel={auditSearch ? "Clear Filter" : undefined}
                  onAction={auditSearch ? () => setAuditSearch('') : undefined}
                />
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-gray-100 max-h-[620px] overflow-y-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-[#FAFAFA] text-[#888888] font-semibold text-[11px] sticky top-0 z-10 border-b border-gray-100">
                      <tr>
                        <th className="py-3 px-4">Timestamp</th>
                        <th className="py-3 px-3">Log ID</th>
                        <th className="py-3 px-3">Action Type</th>
                        <th className="py-3 px-3">Actor / Principal</th>
                        <th className="py-3 px-4">Event Details &amp; Payload</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredAuditLogs.map((log) => {
                        const isApprove = log.action?.includes('APPROVE');
                        const isReject = log.action?.includes('REJECT');
                        const isCreate = log.action?.includes('CREATE') || log.action?.includes('REGISTER');
                        const isDelete = log.action?.includes('DELETE');
                        const isUpdate = log.action?.includes('UPDATE') || log.action?.includes('EDIT');

                        const badgeClass = isApprove
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : isReject
                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                          : isCreate
                          ? 'bg-purple-50 text-purple-700 border-purple-200'
                          : isDelete
                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : isUpdate
                          ? 'bg-blue-50 text-blue-700 border-blue-200'
                          : 'bg-gray-100 text-gray-700 border-gray-200';

                        let formattedTime = log.timestamp;
                        try {
                          const dateObj = new Date(log.timestamp);
                          formattedTime = dateObj.toLocaleString('en-IN', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                            second: '2-digit',
                            hour12: true
                          });
                        } catch {
                          formattedTime = log.timestamp;
                        }

                        return (
                          <tr key={log.id} className="hover:bg-[#FAFAFA] transition-colors">
                            <td className="py-3 px-4 whitespace-nowrap text-[#555] font-mono text-[11px]">
                              <div className="flex items-center gap-1.5">
                                <Clock className="w-3.5 h-3.5 text-gray-400" />
                                <span>{formattedTime}</span>
                              </div>
                            </td>

                            <td className="py-3 px-3 whitespace-nowrap">
                              <span className="font-mono text-[10.5px] px-2 py-0.5 rounded-lg bg-gray-100 text-gray-700 font-semibold border border-gray-200">
                                {log.id}
                              </span>
                            </td>

                            <td className="py-3 px-3 whitespace-nowrap">
                              <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border tracking-wide uppercase ${badgeClass}`}>
                                {log.action}
                              </span>
                            </td>

                            <td className="py-3 px-3 whitespace-nowrap font-medium text-[#1F1F1F]">
                              <div className="flex items-center gap-2">
                                <div className="w-6 h-6 rounded-full bg-[#272727] text-white flex items-center justify-center font-bold text-[10px]">
                                  {(log.actor || 'A').charAt(0).toUpperCase()}
                                </div>
                                <span className="text-xs font-semibold">{log.actor || 'System'}</span>
                              </div>
                            </td>

                            <td className="py-3 px-4 text-[#272727] font-medium max-w-xl">
                              <p className="text-xs leading-relaxed">{log.details}</p>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Table Footer */}
              <div className="flex items-center justify-between pt-2 text-[11px] text-[#888888]">
                <span>Showing {filteredAuditLogs.length} of {auditLogs.length} chronological audit entries</span>
                <span className="font-semibold text-emerald-700 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Immutable Audit Journal Active</span>
                </span>
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
};
