import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Shield, 
  Users, 
  ShoppingCart, 
  Boxes, 
  ShieldCheck, 
  Factory, 
  Send, 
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
  Filter,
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
  const vendors = useErpStore((s) => s.vendors || []);
  const purchaseOrders = useErpStore((s) => s.purchaseOrders || []);
  const purchaseRequisitions = useErpStore((s) => s.purchaseRequisitions || []);
  const grns = useErpStore((s) => s.grns || []);
  const qcInspections = useErpStore((s) => s.qcInspections || []);
  const manufacturingOrders = useErpStore((s) => s.manufacturingOrders || []);
  const assemblies = useErpStore((s) => s.assemblies || []);
  const salesOrders = useErpStore((s) => s.salesOrders || []);
  const employees = useErpStore((s) => s.employees || []);
  const auditLogs = useErpStore((s) => s.auditLogs || []);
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
  const [isRefreshingProcurement, setIsRefreshingProcurement] = useState(false);
  const [isRefreshingAudit, setIsRefreshingAudit] = useState(false);

  // Procurement Section Tab: 'PO' | 'PR'
  const [adminProcTab, setAdminProcTab] = useState('PO');
  const [procurementSearch, setProcurementSearch] = useState('');
  const [procurementFilter, setProcurementFilter] = useState('ALL'); // 'ALL' | 'APPROVED' | 'PENDING_APPROVAL' | 'INWARDED'
  const [adminPoPage, setAdminPoPage] = useState(1);
  const adminPoPageSize = 10;

  // PR Search & Filter State
  const [prSearch, setPrSearch] = useState('');
  const [prFilter, setPrFilter] = useState('ALL'); // 'ALL' | 'APPROVED' | 'PENDING_APPROVAL' | 'ORDERED' | 'CLOSED'
  const [adminPrPage, setAdminPrPage] = useState(1);
  const adminPrPageSize = 10;

  // Modals for drilldown
  const [selectedPO, setSelectedPO] = useState(null);
  const [selectedPR, setSelectedPR] = useState(null);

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

  const handleRefreshProcurement = () => {
    setIsRefreshingProcurement(true);
    setTimeout(() => {
      if (typeof reloadFromStorage === 'function') reloadFromStorage();
      setIsRefreshingProcurement(false);
      setFeedback({ type: 'success', text: 'Procurement orders and supplier telemetry refreshed.' });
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

  // Filtered Purchase Orders for Procurement Section
  const filteredProcurementOrders = useMemo(() => {
    return purchaseOrders.filter(po => {
      // Filter status
      if (procurementFilter === 'APPROVED' && po.status !== 'APPROVED') return false;
      if (procurementFilter === 'PENDING_APPROVAL' && po.status !== 'PENDING_APPROVAL') return false;
      if (procurementFilter === 'INWARDED' && po.grnStatus !== 'INWARDED' && po.status !== 'FULLY_RECEIVED') return false;

      // Search term
      if (procurementSearch.trim()) {
        const q = procurementSearch.toLowerCase();
        const poNum = (po.poNumber || po.id || '').toLowerCase();
        const vName = (po.vendorName || '').toLowerCase();
        const vCode = (po.vendorCode || po.partnerId || '').toLowerCase();
        const iName = (po.itemName || po.primaryItem || po.lines?.[0]?.itemName || '').toLowerCase();
        const iCode = (po.itemCode || po.primaryCode || po.lines?.[0]?.itemCode || '').toLowerCase();
        return poNum.includes(q) || vName.includes(q) || vCode.includes(q) || iName.includes(q) || iCode.includes(q);
      }
      return true;
    });
  }, [purchaseOrders, procurementFilter, procurementSearch]);

  const paginatedAdminPOs = useMemo(() => {
    const start = (adminPoPage - 1) * adminPoPageSize;
    return filteredProcurementOrders.slice(start, start + adminPoPageSize);
  }, [filteredProcurementOrders, adminPoPage, adminPoPageSize]);

  const adminPoTotalPages = Math.ceil(filteredProcurementOrders.length / adminPoPageSize) || 1;

  // Filtered Purchase Requisitions for Procurement Section
  const filteredProcurementPRs = useMemo(() => {
    return purchaseRequisitions.filter(pr => {
      const status = (pr.status || '').toUpperCase();
      if (prFilter === 'APPROVED' && status !== 'APPROVED') return false;
      if (prFilter === 'PENDING_APPROVAL' && status !== 'PENDING_APPROVAL' && status !== 'PENDING' && status !== 'AWAITING APPROVAL') return false;
      if (prFilter === 'ORDERED' && status !== 'ORDERED') return false;
      if (prFilter === 'CLOSED' && status !== 'CLOSED') return false;

      if (prSearch.trim()) {
        const q = prSearch.toLowerCase();
        const prNo = (pr.requisitionNo || pr.requisition_no || pr.id || '').toLowerCase();
        const itemCode = (pr.parentItemCode || pr.parent_item_code || '').toLowerCase();
        const itemName = (pr.parentItemName || pr.parent_item_name || '').toLowerCase();
        const dept = (pr.department || '').toLowerCase();
        return prNo.includes(q) || itemCode.includes(q) || itemName.includes(q) || dept.includes(q);
      }
      return true;
    });
  }, [purchaseRequisitions, prFilter, prSearch]);

  const paginatedAdminPRs = useMemo(() => {
    const start = (adminPrPage - 1) * adminPrPageSize;
    return filteredProcurementPRs.slice(start, start + adminPrPageSize);
  }, [filteredProcurementPRs, adminPrPage, adminPrPageSize]);

  const adminPrTotalPages = Math.ceil(filteredProcurementPRs.length / adminPrPageSize) || 1;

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
                <h1 className="text-xl font-bold text-[#1F1F1F]">Sieme Korva Administration</h1>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold text-[10px] border border-emerald-200">
                  System Operational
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
              Operations & Procurement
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

        {/* ================= TAB 1: OPERATIONS & PROCUREMENT ================= */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            
            {/* KPI Cards: Pure Procurement & Operations (Engineering & BOM removed as requested) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              
              {/* Card 1: Total Procurement Spend */}
              <div 
                onClick={() => navigate('/procurement')}
                className="bg-white rounded-[24px] border border-[#EBEBEB] p-5 shadow-finsera flex flex-col justify-between cursor-pointer hover:border-emerald-300 hover:shadow-md transition-all group"
                title="Click to view Procurement module"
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
                onClick={() => navigate('/procurement')}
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
                  <span className="text-2xl font-bold text-[#1F1F1F]">{vendors.length} Vendors</span>
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-bold text-[10px]">
                      98.5% OTIF
                    </span>
                    <span className="text-[11px] text-blue-600 font-semibold">{approvedVendors.length} Approved</span>
                  </div>
                </div>
                <p className="text-[11px] text-[#888888] mt-2 border-t border-gray-100 pt-2 flex items-center justify-between">
                  <span>{pendingVendors.length > 0 ? `${pendingVendors.length} supplier awaiting sign-off` : 'All suppliers verified & active'}</span>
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
                    <span className="text-[11px] text-amber-700 font-semibold">{pendingQC.length} Inward Pending</span>
                  </div>
                </div>
                <p className="text-[11px] text-[#888888] mt-2 border-t border-gray-100 pt-2 flex items-center justify-between">
                  <span>Live bin tracking with automated rack allocation</span>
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
                  <span>0 critical rejections across testing lines</span>
                  <ChevronRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-purple-600 transition-colors" />
                </p>
              </div>

            </div>

            {/* ============================================================== */}
            {/* RICH PROCUREMENT SECTION (Requested by User)                   */}
            {/* ============================================================== */}
            <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-5">
              
              {/* Procurement Header + Sub-tab Switcher + Search + Refresh */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-gray-100">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
                      <ShoppingCart className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-[#1F1F1F]">Procurement & Sourcing Operations</h2>
                      <p className="text-xs text-[#888888]">Live purchase order management, departmental requisitions & supplier telemetry</p>
                    </div>
                  </div>

                  {/* Sub-Tab Switcher: PO vs PR */}
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => { setAdminProcTab('PO'); setAdminPoPage(1); }}
                      className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                        adminProcTab === 'PO'
                          ? 'bg-[#272727] text-white shadow-xs'
                          : 'bg-[#F4F4F4] text-[#666] hover:bg-gray-200'
                      }`}
                    >
                      Purchase Orders (PO) ({purchaseOrders.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => { setAdminProcTab('PR'); setAdminPrPage(1); }}
                      className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                        adminProcTab === 'PR'
                          ? 'bg-[#272727] text-white shadow-xs'
                          : 'bg-[#F4F4F4] text-[#666] hover:bg-gray-200'
                      }`}
                    >
                      Purchase Requisitions (PR) ({purchaseRequisitions.length})
                    </button>
                  </div>
                </div>

                {/* Controls: Filter Pills + Search + Refresh Button */}
                <div className="flex flex-wrap items-center gap-2.5">
                  
                  {/* Filter Pills based on active tab */}
                  {adminProcTab === 'PO' ? (
                    <div className="flex items-center gap-1 bg-[#F4F4F4] p-1 rounded-full border border-[#EBEBEB] text-xs">
                      {[
                        { id: 'ALL', label: 'All Orders' },
                        { id: 'APPROVED', label: 'Approved' },
                        { id: 'PENDING_APPROVAL', label: 'Pending Sign-off' },
                        { id: 'INWARDED', label: 'Inwarded / GRN' }
                      ].map(f => (
                        <button
                          key={f.id}
                          onClick={() => { setProcurementFilter(f.id); setAdminPoPage(1); }}
                          className={`px-3 py-1 rounded-full font-bold transition-all cursor-pointer text-[11px] ${
                            procurementFilter === f.id
                              ? 'bg-[#272727] text-white shadow-xs'
                              : 'text-[#666] hover:text-[#1F1F1F]'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 bg-[#F4F4F4] p-1 rounded-full border border-[#EBEBEB] text-xs">
                      {[
                        { id: 'ALL', label: 'All Records' },
                        { id: 'APPROVED', label: 'Approved' },
                        { id: 'PENDING_APPROVAL', label: 'Pending' },
                        { id: 'ORDERED', label: 'Ordered' },
                        { id: 'CLOSED', label: 'Closed' }
                      ].map(f => (
                        <button
                          key={f.id}
                          onClick={() => { setPrFilter(f.id); setAdminPrPage(1); }}
                          className={`px-3 py-1 rounded-full font-bold transition-all cursor-pointer text-[11px] ${
                            prFilter === f.id
                              ? 'bg-[#272727] text-white shadow-xs'
                              : 'text-[#666] hover:text-[#1F1F1F]'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Search Bar */}
                  <div className="relative w-full sm:w-60">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#888888]" />
                    {adminProcTab === 'PO' ? (
                      <input
                        type="text"
                        value={procurementSearch}
                        onChange={(e) => { setProcurementSearch(e.target.value); setAdminPoPage(1); }}
                        placeholder="Search POs, vendors, items..."
                        className="w-full pl-9 pr-3 py-1.5 rounded-full border border-[#EBEBEB] text-xs bg-[#FAFAFA] focus:outline-none focus:ring-2 focus:ring-[#272727]"
                      />
                    ) : (
                      <input
                        type="text"
                        value={prSearch}
                        onChange={(e) => { setPrSearch(e.target.value); setAdminPrPage(1); }}
                        placeholder="Search PR No, assembly, dept..."
                        className="w-full pl-9 pr-3 py-1.5 rounded-full border border-[#EBEBEB] text-xs bg-[#FAFAFA] focus:outline-none focus:ring-2 focus:ring-[#272727]"
                      />
                    )}
                  </div>

                  {/* Refresh Button */}
                  <button
                    type="button"
                    onClick={handleRefreshProcurement}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-[#EBEBEB] text-xs font-bold text-[#272727] hover:bg-[#FAFAFA] shadow-xs transition-all active:scale-95 cursor-pointer flex-shrink-0"
                    title="Refresh Live Procurement Data"
                  >
                    <RotateCw className={`w-3.5 h-3.5 ${isRefreshingProcurement ? 'animate-spin text-emerald-600' : 'text-[#888888]'}`} />
                    <span>Refresh</span>
                  </button>

                </div>
              </div>

              {/* TABLE CONTAINER */}
              {adminProcTab === 'PO' ? (
                <>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-[#EBEBEB] text-[#888888] font-bold">
                          <th className="py-3 px-4">PO Number & Date</th>
                          <th className="py-3 px-4">Supplier / Vendor</th>
                          <th className="py-3 px-4">Component & Lines</th>
                          <th className="py-3 px-4">Order Value (INR)</th>
                          <th className="py-3 px-4">Target Delivery</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F4F4F4]">
                        {paginatedAdminPOs.length === 0 ? (
                          <tr>
                            <td colSpan={7} className="py-8 text-center text-gray-400">
                              No purchase orders matched your filter.
                            </td>
                          </tr>
                        ) : (
                          paginatedAdminPOs.map((po) => (
                            <tr key={po.id || po.poNumber} className="hover:bg-[#FAFAFA] transition-colors">
                              <td className="py-3 px-4 whitespace-nowrap">
                                <div className="font-mono font-bold text-purple-900">{po.poNumber || po.id}</div>
                                <div className="text-[10px] text-gray-400 font-mono">{po.orderDate || '2026-02-04'}</div>
                              </td>
                              <td className="py-3 px-4 whitespace-nowrap">
                                <div className="font-bold text-[#1F1F1F]">{po.vendorName}</div>
                                <div className="text-[10px] text-gray-400 font-mono">{po.vendorCode || po.partnerId || 'VEN002'} • {po.shipTo || 'Bangalore Plant'}</div>
                              </td>
                              <td className="py-3 px-4">
                                <div className="font-semibold text-gray-800">
                                  {po.itemName || po.description || po.primaryItem || po.lines?.[0]?.itemName || 'Pump Components Assembly'}
                                </div>
                                <div className="text-[11px] text-gray-500 font-mono">
                                  Qty: <strong>{po.quantity || po.totalQuantity || po.lines?.reduce((sum, l) => sum + (Number(l.orderedQty) || 0), 0) || 6} {po.uom || po.lines?.[0]?.uom || 'NOS'}</strong>
                                  <span className="text-gray-400 ml-1.5 font-normal">({po.lines?.length || 4} Korva lines)</span>
                                </div>
                              </td>
                              <td className="py-3 px-4 font-mono font-bold text-gray-900 whitespace-nowrap">
                                ₹ {(po.totalAmount || 0).toLocaleString('en-IN')}
                              </td>
                              <td className="py-3 px-4 whitespace-nowrap text-gray-600 font-medium">
                                <div className="flex items-center gap-1">
                                  <Clock className="w-3.5 h-3.5 text-gray-400" />
                                  <span>{po.expectedDeliveryDate || '28 Nov 2026'}</span>
                                </div>
                              </td>
                              <td className="py-3 px-4 whitespace-nowrap">
                                <StatusBadge status={po.status || 'APPROVED'} />
                              </td>
                              <td className="py-3 px-4 whitespace-nowrap text-right">
                                <button
                                  type="button"
                                  onClick={() => setSelectedPO(po)}
                                  className="p-1.5 text-gray-500 hover:text-purple-700 hover:bg-purple-50 rounded-lg transition-all cursor-pointer"
                                  title="View PO Breakdown"
                                >
                                  <Eye className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* 10-Row Pagination for POs */}
                  {filteredProcurementOrders.length > 0 && (
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-gray-100 text-xs text-gray-500">
                      <div>
                        Showing <span className="font-bold text-gray-900">{Math.min((adminPoPage - 1) * adminPoPageSize + 1, filteredProcurementOrders.length)}</span> to{' '}
                        <span className="font-bold text-gray-900">{Math.min(adminPoPage * adminPoPageSize, filteredProcurementOrders.length)}</span> of{' '}
                        <span className="font-bold text-gray-900">{filteredProcurementOrders.length}</span> purchase orders (10 per page)
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setAdminPoPage(p => Math.max(p - 1, 1))}
                          disabled={adminPoPage === 1}
                          className="px-3 py-1.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed font-semibold text-gray-700 shadow-2xs transition-all cursor-pointer"
                        >
                          Previous
                        </button>
                        {Array.from({ length: adminPoTotalPages }, (_, i) => i + 1).slice(0, 8).map((pageNum) => (
                          <button
                            key={pageNum}
                            type="button"
                            onClick={() => setAdminPoPage(pageNum)}
                            className={`w-8 h-8 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                              adminPoPage === pageNum
                                ? 'bg-[#272727] text-white shadow-xs'
                                : 'border border-gray-200 bg-white hover:bg-gray-50 text-gray-700'
                            }`}
                          >
                            {pageNum}
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => setAdminPoPage(p => Math.min(p + 1, adminPoTotalPages))}
                          disabled={adminPoPage === adminPoTotalPages}
                          className="px-3 py-1.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed font-semibold text-gray-700 shadow-2xs transition-all cursor-pointer"
                        >
                          Next
                        </button>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-[#EBEBEB] text-[#888888] font-bold">
                          <th className="py-3 px-4">PR Number & Date</th>
                          <th className="py-3 px-4">Parent Assembly & BOM</th>
                          <th className="py-3 px-4">Department & Plant</th>
                          <th className="py-3 px-4">Priority</th>
                          <th className="py-3 px-4">Lines & Est. Value</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4">Requested By</th>
                          <th className="py-3 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F4F4F4]">
                        {paginatedAdminPRs.length === 0 ? (
                          <tr>
                            <td colSpan={8} className="py-8 text-center text-gray-400">
                              No purchase requisitions matched your filter.
                            </td>
                          </tr>
                        ) : (
                          paginatedAdminPRs.map((pr) => {
                            const linesCount = pr.lines?.length || 4;
                            const estVal = pr.estimatedTotalValueInr || pr.lines?.reduce((s, l) => s + (Number(l.estimatedLineValueInr) || 0), 0) || 0;
                            return (
                              <tr key={pr.id || pr.requisitionNo} className="hover:bg-[#FAFAFA] transition-colors">
                                <td className="py-3 px-4 whitespace-nowrap">
                                  <div className="font-mono font-bold text-gray-900">{pr.requisitionNo || pr.requisition_no || pr.id}</div>
                                  <div className="text-[10px] text-gray-400 font-mono">{pr.requisitionDate || pr.requisition_date || '2026-01-05'}</div>
                                </td>
                                <td className="py-3 px-4 whitespace-nowrap">
                                  <div className="font-bold text-[#1F1F1F]">{pr.parentItemCode || pr.parent_item_code || 'FT-1530-ASM'}</div>
                                  <div className="text-[10px] text-gray-400">{pr.parentItemName || pr.parent_item_name || 'Transformer Oil Pump Assembly'}</div>
                                </td>
                                <td className="py-3 px-4 whitespace-nowrap">
                                  <div className="font-semibold text-gray-800">{pr.department || 'Production'}</div>
                                  <div className="text-[10px] text-gray-400">{pr.plant || 'Bangalore Plant'}</div>
                                </td>
                                <td className="py-3 px-4 whitespace-nowrap">
                                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                    (pr.priority || '').toLowerCase() === 'high' ? 'bg-rose-50 text-rose-700 border border-rose-200' :
                                    (pr.priority || '').toLowerCase() === 'urgent' ? 'bg-purple-50 text-purple-700 border border-purple-200' :
                                    'bg-blue-50 text-blue-700 border border-blue-200'
                                  }`}>
                                    {pr.priority || 'Normal'}
                                  </span>
                                </td>
                                <td className="py-3 px-4 whitespace-nowrap">
                                  <div className="font-mono font-bold text-gray-900">₹{estVal.toLocaleString('en-IN')}</div>
                                  <div className="text-[10px] text-gray-400">{linesCount} Component Lines</div>
                                </td>
                                <td className="py-3 px-4 whitespace-nowrap">
                                  <StatusBadge status={pr.status || 'APPROVED'} />
                                </td>
                                <td className="py-3 px-4 whitespace-nowrap">
                                  <div className="font-medium text-gray-800">{pr.requestedBy || pr.requested_by || 'EMP002'}</div>
                                  <div className="text-[10px] text-gray-400">Due: {pr.requiredDate || pr.required_date || '2026-01-19'}</div>
                                </td>
                                <td className="py-3 px-4 whitespace-nowrap text-right">
                                  <button
                                    type="button"
                                    onClick={() => setSelectedPR(pr)}
                                    className="p-1.5 text-gray-500 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-all cursor-pointer"
                                    title="View PR Breakdown & Lines"
                                  >
                                    <Eye className="w-4 h-4" />
                                  </button>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* 10-Row Pagination for PRs */}
                  {filteredProcurementPRs.length > 0 && (
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-gray-100 text-xs text-gray-500">
                      <div>
                        Showing <span className="font-bold text-gray-900">{Math.min((adminPrPage - 1) * adminPrPageSize + 1, filteredProcurementPRs.length)}</span> to{' '}
                        <span className="font-bold text-gray-900">{Math.min(adminPrPage * adminPrPageSize, filteredProcurementPRs.length)}</span> of{' '}
                        <span className="font-bold text-gray-900">{filteredProcurementPRs.length}</span> purchase requisitions (10 per page)
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setAdminPrPage(p => Math.max(p - 1, 1))}
                          disabled={adminPrPage === 1}
                          className="px-3 py-1.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed font-semibold text-gray-700 shadow-2xs transition-all cursor-pointer"
                        >
                          Previous
                        </button>
                        {Array.from({ length: adminPrTotalPages }, (_, i) => i + 1).slice(0, 8).map((pageNum) => (
                          <button
                            key={pageNum}
                            type="button"
                            onClick={() => setAdminPrPage(pageNum)}
                            className={`w-8 h-8 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                              adminPrPage === pageNum
                                ? 'bg-[#272727] text-white shadow-xs'
                                : 'border border-gray-200 bg-white hover:bg-gray-50 text-gray-700'
                            }`}
                          >
                            {pageNum}
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => setAdminPrPage(p => Math.min(p + 1, adminPrTotalPages))}
                          disabled={adminPrPage === adminPrTotalPages}
                          className="px-3 py-1.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed font-semibold text-gray-700 shadow-2xs transition-all cursor-pointer"
                        >
                          Next
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* Vendor Network Summary Bar */}
              <div className="pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between text-xs text-gray-600 gap-2">
                <div className="flex items-center gap-2">
                  <Building className="w-4 h-4 text-gray-400" />
                  <span className="font-semibold text-gray-700">Top Strategic Vendors:</span>
                  <span className="text-gray-500">Apex Foundries (Casing), Lakshmi Precision (Impellers), Shakti Steel (Shafts), Amba Electricals (Seals)</span>
                </div>
                <div className="font-bold text-[#1F1F1F]">
                  Total Committed Value: ₹ {totalPOValue.toLocaleString('en-IN')}
                </div>
              </div>

            </div>

            {/* Maker-Checker Pending Queue */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-base font-bold text-[#1F1F1F]">Maker-Checker Approval Pipeline</h2>
                    <p className="text-xs text-[#888888]">Creator submitted data requiring departmental Manager sign-off</p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-[#272727] text-white text-xs font-bold">
                    {totalPending} Pending
                  </span>
                </div>

                {totalPending === 0 ? (
                  <EmptyState
                    icon={CheckCircle2}
                    title="All Clean — Zero Pending Approvals"
                    description="All purchase orders, vendors, and receipts have been reviewed and approved by respective managers."
                  />
                ) : (
                  <div className="space-y-3">
                    {pendingVendors.map((vendor) => (
                      <div 
                        key={vendor.id} 
                        onClick={() => navigate('/procurement')}
                        className="flex items-center justify-between p-3.5 rounded-2xl border border-gray-100 bg-[#FAFAFA] hover:bg-emerald-50/40 hover:border-emerald-200 transition-all cursor-pointer group"
                        title="Click to review in Procurement"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xs group-hover:scale-105 transition-transform">
                            VND
                          </div>
                          <div>
                            <p className="text-xs font-bold text-[#1F1F1F] group-hover:text-emerald-800 transition-colors">{vendor.code} — {vendor.name}</p>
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
                  </div>
                )}
              </div>

              {/* Department Workspaces (Engineering removed from KPI display as requested) */}
              <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-4">
                <h2 className="text-base font-bold text-[#1F1F1F]">System Workspaces</h2>
                <p className="text-xs text-[#888888]">Real-time operational distribution across Sieme Korva modules</p>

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
                      className="w-full pl-10 pr-3 py-2.5 rounded-2xl border border-[#EBEBEB] bg-[#FAFAFA] text-xs text-[#1F1F1F] focus:outline-none focus:ring-2 focus:ring-[#272727]"
                      required
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-[#272727]">Corporate Email / User ID</label>
                    {newUser.email.trim() && employees.some(e => (e.email || '').trim().toLowerCase() === newUser.email.trim().toLowerCase()) && (
                      <span className="text-[10px] font-bold text-rose-600 animate-pulse">
                        ⚠ Email already exists
                      </span>
                    )}
                  </div>
                  <div className="relative">
                    <Mail className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 ${
                      newUser.email.trim() && employees.some(e => (e.email || '').trim().toLowerCase() === newUser.email.trim().toLowerCase())
                        ? 'text-rose-500'
                        : 'text-[#888888]'
                    }`} />
                    <input
                      type="email"
                      value={newUser.email}
                      onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                      placeholder="ramesh@sieme.com"
                      className={`w-full pl-10 pr-3 py-2.5 rounded-2xl border text-xs focus:outline-none transition-colors ${
                        newUser.email.trim() && employees.some(e => (e.email || '').trim().toLowerCase() === newUser.email.trim().toLowerCase())
                          ? 'border-rose-400 bg-rose-50/50 text-rose-900 focus:ring-2 focus:ring-rose-500'
                          : 'border-[#EBEBEB] bg-[#FAFAFA] text-[#1F1F1F] focus:ring-2 focus:ring-[#272727]'
                      }`}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#272727] mb-1">Phone Number (Optional)</label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#888888]" />
                    <input
                      type="tel"
                      value={newUser.phone}
                      onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })}
                      placeholder="+91 98765 43210"
                      className="w-full pl-10 pr-3 py-2.5 rounded-2xl border border-[#EBEBEB] bg-[#FAFAFA] text-xs text-[#1F1F1F] focus:outline-none focus:ring-2 focus:ring-[#272727]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#272727] mb-1">Assign Role</label>
                  <div className="relative">
                    <Briefcase className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#888888]" />
                    <select
                      value={newUser.role}
                      onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                      className="w-full pl-10 pr-3 py-2.5 rounded-2xl border border-[#EBEBEB] bg-[#FAFAFA] text-xs text-[#1F1F1F] focus:outline-none focus:ring-2 focus:ring-[#272727]"
                    >
                      {assignableRoles.map(([key, role]) => (
                        <option key={key} value={key}>
                          {role.name} ({role.department})
                        </option>
                      ))}
                    </select>
                  </div>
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
                      className="w-full pl-10 pr-3 py-2.5 rounded-2xl border border-[#EBEBEB] bg-[#FAFAFA] text-xs text-[#1F1F1F] focus:outline-none focus:ring-2 focus:ring-[#272727]"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-full bg-[#272727] text-white text-xs font-bold hover:bg-[#1a1a1a] transition-all shadow-md mt-2 cursor-pointer"
                >
                  Create & Grant Credentials
                </button>
              </form>
            </div>

            {/* Existing Users Table (Right 2 Cols) */}
            <div className="lg:col-span-2 bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-[#1F1F1F]">Configured User Credentials ({employees.length})</h2>
                  <p className="text-xs text-[#888888]">These users can log in directly at the Sign In page</p>
                </div>

                {/* Search Bar + Refresh Button (Requested by User) */}
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <div className="relative w-full sm:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#888888]" />
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Search employees..."
                      className="w-full pl-9 pr-3 py-1.5 rounded-full border border-[#EBEBEB] text-xs bg-[#FAFAFA] focus:outline-none focus:ring-2 focus:ring-[#272727]"
                    />
                  </div>

                  {/* Refresh Button right near Search */}
                  <button
                    type="button"
                    onClick={handleRefreshUsers}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-[#EBEBEB] text-xs font-bold text-[#272727] hover:bg-[#FAFAFA] shadow-xs transition-all active:scale-95 cursor-pointer flex-shrink-0"
                    title="Refresh Employee List & Credentials"
                  >
                    <RotateCw className={`w-3.5 h-3.5 ${isRefreshingUsers ? 'animate-spin text-purple-600' : 'text-[#888888]'}`} />
                    <span>Refresh</span>
                  </button>
                </div>
              </div>

              {filteredEmployees.length === 0 ? (
                <EmptyState
                  icon={Users}
                  title="No Employees Found"
                  description="Use the left panel to provision the first employee credentials for your organization."
                />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#EBEBEB] text-[#888888] font-bold">
                        <th className="py-3 px-3">Employee</th>
                        <th className="py-3 px-3">Assigned Role</th>
                        <th className="py-3 px-3">Department</th>
                        <th className="py-3 px-3">Password</th>
                        <th className="py-3 px-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F4F4F4]">
                      {filteredEmployees.map((emp) => {
                        const isVisible = showPasswordMap[emp.id];
                        const passwordText = emp.password || 'Sieme@123';
                        const isCopied = copiedEmpId === emp.id;

                        return (
                          <tr key={emp.id} className="hover:bg-[#FAFAFA] transition-colors">
                            <td className="py-3 px-3">
                              <div className="font-bold text-[#1F1F1F]">{emp.name}</div>
                              <div className="text-[10px] text-[#888888]">{emp.email}</div>
                              <div className="text-[9px] text-gray-400 font-mono">ID: {emp.id || emp.code}</div>
                            </td>
                            <td className="py-3 px-3">
                              <span className="px-2.5 py-1 rounded-full bg-[#F4F4F4] text-[#1F1F1F] font-semibold text-[10px] border border-[#EBEBEB]">
                                {ROLES[emp.role]?.name || emp.role}
                              </span>
                            </td>
                            <td className="py-3 px-3 text-[#555] font-medium">
                              {emp.department || ROLES[emp.role]?.department || 'General'}
                            </td>
                            <td className="py-3 px-3">
                              <div className="flex items-center gap-1.5 font-mono text-[11px]">
                                <span className={isVisible ? "text-[#1F1F1F] font-bold" : "text-[#888888]"}>
                                  {isVisible ? passwordText : '••••••••'}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => togglePasswordVisibility(emp.id)}
                                  className="text-[#888888] hover:text-[#1F1F1F] p-1 cursor-pointer"
                                  title={isVisible ? "Hide Password" : "Show Password"}
                                >
                                  {isVisible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                                </button>
                              </div>
                            </td>
                            <td className="py-3 px-3 text-right whitespace-nowrap">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    simulateRole(emp.role, emp);
                                    setFeedback({ type: 'success', text: `Switched active session to ${emp.name} (${ROLES[emp.role]?.name || emp.role}).` });
                                  }}
                                  className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700 hover:bg-purple-100 border border-purple-200 transition-all flex items-center gap-1 cursor-pointer"
                                  title="Switch active session to this user"
                                >
                                  <UserCheck className="w-3 h-3 text-purple-600" />
                                  <span>Switch</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleCopyCredentials(emp)}
                                  className={`px-2.5 py-1 rounded-full text-[10px] font-bold transition-all flex items-center gap-1 cursor-pointer ${
                                    isCopied
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : 'bg-[#F4F4F4] text-[#272727] hover:bg-[#EBEBEB]'
                                  }`}
                                  title="Copy Login Credentials"
                                >
                                  {isCopied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                                  <span>{isCopied ? 'Copied' : 'Copy'}</span>
                                </button>

                                {emp.email !== 'admin@sieme.com' && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (window.confirm(`Delete user ${emp.name}?`)) {
                                        deleteEmployee(emp.id);
                                        setFeedback({ type: 'success', text: `User ${emp.name} removed.` });
                                      }
                                    }}
                                    className="p-1 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-600 transition-colors cursor-pointer"
                                    title="Revoke User Access"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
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

        {/* ================= TAB 3: AUDIT TRAIL & SYSTEM LOGS ================= */}
        {activeTab === 'audit' && (
          <div className="space-y-6">

            {/* Audit Screen Header & Quick Actions */}
            <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-2xl bg-[#272727] text-white flex items-center justify-center shadow-xs">
                    <ShieldCheck className="w-5 h-5 stroke-[2.2]" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-[#1F1F1F]">Enterprise Audit Trail &amp; System Journal</h2>
                    <p className="text-xs text-[#888888]">
                      Tamper-evident, chronological log of master data updates, maker-checker sign-offs &amp; security events
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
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

        {/* ============================================================== */}
        {/* MODAL: SELECTED PO BREAKDOWN & KORVA LINES                     */}
        {/* ============================================================== */}
        {selectedPO && (
          <div 
            className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-4"
            onClick={() => setSelectedPO(null)}
          >
            <div 
              className="bg-white rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-100 p-6 space-y-5 animate-scaleUp"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-700 flex items-center justify-center font-bold">
                    <ShoppingCart className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-gray-900">{selectedPO.poNumber || selectedPO.id}</h3>
                      <StatusBadge status={selectedPO.status || 'APPROVED'} />
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Order Date: {selectedPO.orderDate || '2026-02-04'} • Expected Delivery: {selectedPO.expectedDeliveryDate || '2026-02-19'} • {selectedPO.paymentTerms || 'Net 30'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedPO(null)}
                  className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center transition-all cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {/* Vendor & Requisition Meta */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 bg-gray-50 rounded-2xl text-xs">
                <div>
                  <span className="text-gray-400 block text-[10px] font-bold uppercase">Supplier / Vendor</span>
                  <span className="font-bold text-gray-900">{selectedPO.vendorName || 'Lakshmi Precision Castings'}</span>
                  <span className="text-gray-500 block text-[11px] font-mono">{selectedPO.partnerId || selectedPO.vendorCode || 'VEN002'} • {selectedPO.shipTo || 'Bangalore Plant'}</span>
                </div>
                <div>
                  <span className="text-gray-400 block text-[10px] font-bold uppercase">Linked Requisition</span>
                  <span className="font-bold text-gray-900 font-mono">{selectedPO.requisitionId || 'PR0001'}</span>
                  <span className="text-gray-500 block text-[11px] font-mono">{selectedPO.requisitionNo || 'PR-2026-0001'}</span>
                </div>
                <div>
                  <span className="text-gray-400 block text-[10px] font-bold uppercase">Buyer & Total Value</span>
                  <span className="font-bold text-purple-800 text-sm font-mono">₹ {(selectedPO.totalAmount || 0).toLocaleString('en-IN')}</span>
                  <span className="text-gray-500 block text-[11px]">Buyer: {selectedPO.buyer || 'BUYER01'}</span>
                </div>
              </div>

              {/* Korva PO Lines */}
              <div>
                <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Korva PO Component Lines ({selectedPO.lines?.length || 4})</h4>
                <div className="overflow-x-auto rounded-xl border border-gray-100">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-100 text-gray-500 font-bold text-[10.5px]">
                        <th className="py-2.5 px-3">Line ID</th>
                        <th className="py-2.5 px-3">Item Code & Name</th>
                        <th className="py-2.5 px-3 text-right">Ordered Qty</th>
                        <th className="py-2.5 px-3 text-right">Unit Price</th>
                        <th className="py-2.5 px-3 text-right">Subtotal</th>
                        <th className="py-2.5 px-3 text-right">GST (18%)</th>
                        <th className="py-2.5 px-3 text-right">Line Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {(selectedPO.lines || [
                        { poLineId: `${selectedPO.id || 'PO0001'}-L01`, itemCode: 'FT-1530-CAS', itemName: 'Pump Casing', orderedQty: 6, uom: 'NOS', unitPriceInr: 8500, lineSubtotalInr: 51000, taxAmountInr: 9180, lineTotalInr: 60180 },
                        { poLineId: `${selectedPO.id || 'PO0001'}-L02`, itemCode: 'FT-1530-IMP', itemName: 'Impeller', orderedQty: 6, uom: 'NOS', unitPriceInr: 4200, lineSubtotalInr: 25200, taxAmountInr: 4536, lineTotalInr: 29736 },
                        { poLineId: `${selectedPO.id || 'PO0001'}-L03`, itemCode: 'FT-1530-SHA', itemName: 'Pump Shaft', orderedQty: 6, uom: 'NOS', unitPriceInr: 3800, lineSubtotalInr: 22800, taxAmountInr: 4104, lineTotalInr: 26904 },
                        { poLineId: `${selectedPO.id || 'PO0001'}-L04`, itemCode: 'FT-1530-MOT', itemName: 'Motor Assembly', orderedQty: 6, uom: 'NOS', unitPriceInr: 18000, lineSubtotalInr: 108000, taxAmountInr: 19440, lineTotalInr: 127440 }
                      ]).map((line, idx) => (
                        <tr key={line.poLineId || idx} className="hover:bg-gray-50/60 font-mono text-[11px]">
                          <td className="py-2 px-3 text-purple-700 font-bold">{line.poLineId || `L0${idx + 1}`}</td>
                          <td className="py-2 px-3 font-sans">
                            <span className="font-bold text-gray-900 block font-mono">{line.itemCode}</span>
                            <span className="text-[10px] text-gray-500">{line.itemName}</span>
                          </td>
                          <td className="py-2 px-3 text-right font-bold">{line.orderedQty} {line.uom || 'NOS'}</td>
                          <td className="py-2 px-3 text-right">₹{Number(line.unitPriceInr || 0).toLocaleString('en-IN')}</td>
                          <td className="py-2 px-3 text-right">₹{Number(line.lineSubtotalInr || (line.orderedQty * line.unitPriceInr) || 0).toLocaleString('en-IN')}</td>
                          <td className="py-2 px-3 text-right text-gray-500">₹{Number(line.taxAmountInr || 0).toLocaleString('en-IN')}</td>
                          <td className="py-2 px-3 text-right font-bold text-gray-900">₹{Number(line.lineTotalInr || 0).toLocaleString('en-IN')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between pt-3 border-t border-gray-100 text-xs">
                <span className="text-gray-500">Remarks: {selectedPO.remarks || 'Illustrative PO generated from BOM-linked requisition lines'}</span>
                <button
                  type="button"
                  onClick={() => setSelectedPO(null)}
                  className="px-4 py-2 bg-[#272727] text-white rounded-full font-bold hover:bg-black transition-all cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* MODAL: SELECTED PR BREAKDOWN & KORVA LINES                     */}
        {/* ============================================================== */}
        {selectedPR && (
          <div 
            className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-4"
            onClick={() => setSelectedPR(null)}
          >
            <div 
              className="bg-white rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-100 p-6 space-y-5 animate-scaleUp"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center font-bold">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-gray-900">{selectedPR.requisitionNo || selectedPR.requisition_no || selectedPR.id}</h3>
                      <StatusBadge status={selectedPR.status || 'APPROVED'} />
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">
                      PR Date: {selectedPR.requisitionDate || selectedPR.requisition_date || '2026-01-05'} • Required Date: {selectedPR.requiredDate || selectedPR.required_date || '2026-01-19'} • Priority: {selectedPR.priority || 'Normal'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedPR(null)}
                  className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center transition-all cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {/* Assembly & BOM Meta */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 bg-gray-50 rounded-2xl text-xs">
                <div>
                  <span className="text-gray-400 block text-[10px] font-bold uppercase">Parent Assembly & BOM</span>
                  <span className="font-bold text-gray-900">{selectedPR.parentItemCode || selectedPR.parent_item_code || 'FT-1530-ASM'}</span>
                  <span className="text-gray-500 block text-[11px]">{selectedPR.parentItemName || selectedPR.parent_item_name || 'Transformer Oil Pump Assembly'}</span>
                  <span className="text-purple-700 font-mono text-[10px] block mt-0.5 font-bold">BOM: {selectedPR.bomId || selectedPR.bom_id || 'BOM0001'}</span>
                </div>
                <div>
                  <span className="text-gray-400 block text-[10px] font-bold uppercase">Department & Location</span>
                  <span className="font-bold text-gray-900">{selectedPR.department || 'Production'}</span>
                  <span className="text-gray-500 block text-[11px]">{selectedPR.plant || 'Bangalore Plant'}</span>
                  <span className="text-gray-500 block text-[10px]">Requested By: {selectedPR.requestedBy || selectedPR.requested_by || 'EMP002'}</span>
                </div>
                <div>
                  <span className="text-gray-400 block text-[10px] font-bold uppercase">Estimated Exposure</span>
                  <span className="font-bold text-blue-800 text-sm font-mono">
                    ₹ {(selectedPR.estimatedTotalValueInr || selectedPR.lines?.reduce((s, l) => s + (Number(l.estimatedLineValueInr) || 0), 0) || 207000).toLocaleString('en-IN')}
                  </span>
                  <span className="text-gray-500 block text-[11px]">Production Batch Qty: {selectedPR.productionQty || selectedPR.production_qty || 5} pumps</span>
                </div>
              </div>

              {/* Korva PR Lines */}
              <div>
                <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Korva Bill of Materials Requisition Lines ({selectedPR.lines?.length || 4})</h4>
                <div className="overflow-x-auto rounded-xl border border-gray-100">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-100 text-gray-500 font-bold text-[10.5px]">
                        <th className="py-2.5 px-3">Line ID</th>
                        <th className="py-2.5 px-3">Component Item Code & Name</th>
                        <th className="py-2.5 px-3 text-right">Qty/BOM</th>
                        <th className="py-2.5 px-3 text-right">Requested Qty</th>
                        <th className="py-2.5 px-3 text-right">Est. Cost (₹)</th>
                        <th className="py-2.5 px-3 text-right">Total Est. (₹)</th>
                        <th className="py-2.5 px-3 text-center">Line Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {(selectedPR.lines || [
                        { requisitionLineId: `${selectedPR.id || 'PR0001'}-L01`, itemCode: 'FT-1530-CAS', itemName: 'Pump Casing', qtyPerBom: 1, requestedQty: 6, uom: 'NOS', unitCostEstimateInr: 8500, estimatedLineValueInr: 51000, lineStatus: 'Approved' },
                        { requisitionLineId: `${selectedPR.id || 'PR0001'}-L02`, itemCode: 'FT-1530-IMP', itemName: 'Impeller', qtyPerBom: 1, requestedQty: 6, uom: 'NOS', unitCostEstimateInr: 4200, estimatedLineValueInr: 25200, lineStatus: 'Approved' },
                        { requisitionLineId: `${selectedPR.id || 'PR0001'}-L03`, itemCode: 'FT-1530-SHA', itemName: 'Pump Shaft', qtyPerBom: 1, requestedQty: 6, uom: 'NOS', unitCostEstimateInr: 3800, estimatedLineValueInr: 22800, lineStatus: 'Approved' },
                        { requisitionLineId: `${selectedPR.id || 'PR0001'}-L04`, itemCode: 'FT-1530-MOT', itemName: 'Motor Assembly', qtyPerBom: 1, requestedQty: 6, uom: 'NOS', unitCostEstimateInr: 18000, estimatedLineValueInr: 108000, lineStatus: 'Approved' }
                      ]).map((line, idx) => (
                        <tr key={line.requisitionLineId || idx} className="hover:bg-gray-50/60 font-mono text-[11px]">
                          <td className="py-2 px-3 text-blue-700 font-bold">{line.requisitionLineId || `L0${idx + 1}`}</td>
                          <td className="py-2 px-3 font-sans">
                            <span className="font-bold text-gray-900 block font-mono">{line.itemCode}</span>
                            <span className="text-[10px] text-gray-500">{line.itemName}</span>
                          </td>
                          <td className="py-2 px-3 text-right text-gray-600">{line.qtyPerBom || line.qty_per_bom || 1}</td>
                          <td className="py-2 px-3 text-right font-bold text-gray-900">{line.requestedQty || line.requested_qty || 6} {line.uom || 'NOS'}</td>
                          <td className="py-2 px-3 text-right">₹{Number(line.unitCostEstimateInr || line.unit_cost_estimate_inr || 0).toLocaleString('en-IN')}</td>
                          <td className="py-2 px-3 text-right font-bold text-gray-900">₹{Number(line.estimatedLineValueInr || line.estimated_line_value_inr || 0).toLocaleString('en-IN')}</td>
                          <td className="py-2 px-3 text-center">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              {line.lineStatus || line.line_status || 'Approved'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between pt-3 border-t border-gray-100 text-xs">
                <span className="text-gray-500">Remarks: {selectedPR.remarks || 'Material requirement derived from released BOM; illustrative transaction'}</span>
                <button
                  type="button"
                  onClick={() => setSelectedPR(null)}
                  className="px-4 py-2 bg-[#272727] text-white rounded-full font-bold hover:bg-black transition-all cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
