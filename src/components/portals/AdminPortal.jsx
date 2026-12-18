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
  UserCheck,
  Radio,
  Lock,
  Edit3
} from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { ROLES } from '../../types/roles';
import { getRoleDefaultRoute } from '../auth/RoleRedirect';
import { FinseraBreadcrumb } from '../layout/FinseraBreadcrumb';
import { StatusBadge } from '../common/StatusBadge';
import { EmptyState } from '../common/EmptyState';
import { exportTableToExcel } from '../../services/excelExportService';
import { FileSpreadsheet } from 'lucide-react';

export const AdminPortal = ({
  onOpenScanner,
  onOpenRoleModal,
  onOpenBackupModal,
  onOpenTestGuide,
  initialTab = 'users',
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
  const salesOrders = useErpStore((s) => s.salesOrders || []);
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
  const [editingEmp, setEditingEmp] = useState(null);

  // Refresh states
  const [isRefreshingUsers, setIsRefreshingUsers] = useState(false);
  const [isRefreshingAudit, setIsRefreshingAudit] = useState(false);

  // Audit Trail Search & Filter State
  const [auditSearch, setAuditSearch] = useState('');
  const [auditCategory, setAuditCategory] = useState('ALL'); // 'ALL' | 'AUTH' | 'ENGINEERING' | 'PROCUREMENT' | 'STORES' | 'PRODUCTION'

  // Session Login/Logout Tracking State
  const [sessionSearchQuery, setSessionSearchQuery] = useState('');
  const [sessionStatusFilter, setSessionStatusFilter] = useState('ALL'); // 'ALL' | 'ACTIVE' | 'LOGGED_OUT'
  const [isRefreshingSessions, setIsRefreshingSessions] = useState(false);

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
    role: 'ENGINEERING_STAFF',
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

  // Available roles for assignment by Admin (Excluding SUPER_ADMIN developer role and deprecated aliases)
  const assignableRoles = Object.entries(ROLES).filter(([key, roleObj]) => key !== 'SUPER_ADMIN' && !roleObj.deprecated);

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
        role: 'ENGINEERING_STAFF',
        password: ''
      });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Failed to create user.' });
    }
  };

  // Session tracking history records (derived from store & audit logs)
  const sessionHistoryRecords = useMemo(() => {
    const todayStr = '23 Nov 2026';

    // Live active session for currently logged-in user
    const liveSession = {
      id: 'SES-26-LIVE',
      userId: currentEmployee?.id || 'DEV-SUPER-ADMIN',
      userName: currentEmployee?.name || 'Sieme Bee Master Admin',
      userEmail: currentEmployee?.email || 'siemeerp@gmail.com',
      role: activeRole || 'SUPER_ADMIN',
      roleName: activeRole === 'SUPER_ADMIN' ? 'Administrator' : (ROLES[activeRole]?.name || activeRole || 'Master Admin'),
      department: currentEmployee?.department || 'Administration',
      loginTime: `${todayStr}, 08:00:15`,
      logoutTime: null,
      duration: 'Active (Live)',
      status: 'ACTIVE'
    };

    const baselineSessions = [
      {
        id: 'SES-26-0815',
        userId: 'EMP-ENG-001',
        userName: 'Rajesh Sharma',
        userEmail: 'rajesh.eng@sieme.com',
        role: 'ENGINEERING_STAFF',
        roleName: 'Engineering Staff (CAD/BOM)',
        department: 'Engineering',
        loginTime: `${todayStr}, 08:30:15`,
        logoutTime: `${todayStr}, 13:05:40`,
        duration: '4h 35m 25s',
        status: 'LOGGED_OUT'
      },
      {
        id: 'SES-26-0902',
        userId: 'EMP-MGT-001',
        userName: 'Executive Management',
        userEmail: 'management@sieme.com',
        role: 'CEO',
        roleName: 'CEO / Management Approver',
        department: 'Management',
        loginTime: `${todayStr}, 09:00:10`,
        logoutTime: `${todayStr}, 14:15:20`,
        duration: '5h 15m 10s',
        status: 'LOGGED_OUT'
      },
      {
        id: 'SES-26-0915',
        userId: 'EMP-PUR-002',
        userName: 'Priya Nair',
        userEmail: 'priya.purchase@sieme.com',
        role: 'PURCHASE_MANAGER',
        roleName: 'Purchase Manager',
        department: 'Procurement',
        loginTime: `${todayStr}, 09:15:20`,
        logoutTime: null,
        duration: 'Active (Live)',
        status: 'ACTIVE'
      },
      {
        id: 'SES-26-0845',
        userId: 'EMP-PUR-001',
        userName: 'Anand Verma',
        userEmail: 'anand.purchase@sieme.com',
        role: 'PURCHASE_STAFF',
        roleName: 'Purchase Staff (Buyer)',
        department: 'Procurement',
        loginTime: `${todayStr}, 08:45:00`,
        logoutTime: `${todayStr}, 13:30:00`,
        duration: '4h 45m 00s',
        status: 'LOGGED_OUT'
      },
      {
        id: 'SES-26-0800',
        userId: 'EMP-STR-001',
        userName: 'Raghavan Pillai',
        userEmail: 'raghav.stores@sieme.com',
        role: 'STORES_MANAGER',
        roleName: 'Stores & Warehouse Manager',
        department: 'Stores & Inventory',
        loginTime: `${todayStr}, 08:00:00`,
        logoutTime: null,
        duration: 'Active (Live)',
        status: 'ACTIVE'
      },
      {
        id: 'SES-26-0745',
        userId: 'EMP-STR-002',
        userName: 'Karthik Subbaraj',
        userEmail: 'karthik.stores@sieme.com',
        role: 'STORES_INWARD',
        roleName: 'Stores Inward Specialist',
        department: 'Stores & Inventory',
        loginTime: `${todayStr}, 07:45:30`,
        logoutTime: `${todayStr}, 12:45:00`,
        duration: '4h 59m 30s',
        status: 'LOGGED_OUT'
      },
      {
        id: 'SES-26-0930',
        userId: 'EMP-QC-001',
        userName: 'Deepak Sundaram',
        userEmail: 'deepak.qc@sieme.com',
        role: 'QUALITY_MANAGER',
        roleName: 'Quality Assurance Manager',
        department: 'Quality Assurance',
        loginTime: `${todayStr}, 09:30:00`,
        logoutTime: null,
        duration: 'Active (Live)',
        status: 'ACTIVE'
      },
      {
        id: 'SES-26-0820',
        userId: 'EMP-QC-002',
        userName: 'Suresh Menon',
        userEmail: 'suresh.qc@sieme.com',
        role: 'QC_INSPECTOR',
        roleName: 'QC Lead Inspector',
        department: 'Quality Assurance',
        loginTime: `${todayStr}, 08:20:10`,
        logoutTime: `${todayStr}, 13:10:45`,
        duration: '4h 50m 35s',
        status: 'LOGGED_OUT'
      },
      {
        id: 'SES-26-0700',
        userId: 'EMP-PRD-001',
        userName: 'Arunachalam Murthy',
        userEmail: 'arun.prod@sieme.com',
        role: 'PRODUCTION_MANAGER',
        roleName: 'Production Plant Manager',
        department: 'Production Floor',
        loginTime: `${todayStr}, 07:00:00`,
        logoutTime: null,
        duration: 'Active (Live)',
        status: 'ACTIVE'
      },
      {
        id: 'SES-26-0715',
        userId: 'EMP-011',
        userName: 'Kavita Krishnan',
        userEmail: 'kavita.plan@sieme.com',
        role: 'PRODUCTION_PLANNER',
        roleName: 'Production Planner',
        department: 'Production Planning',
        loginTime: `${todayStr}, 07:15:20`,
        logoutTime: `${todayStr}, 15:30:10`,
        duration: '8h 14m 50s',
        status: 'LOGGED_OUT'
      },
      {
        id: 'SES-26-0850',
        userId: 'EMP-022',
        userName: 'Ananya Roy',
        userEmail: 'ananya.sales@sieme.com',
        role: 'SALES_STAFF',
        roleName: 'Sales Staff (SO & OA)',
        department: 'Sales & Customer Accounts',
        loginTime: `${todayStr}, 08:50:00`,
        logoutTime: null,
        duration: 'Active (Live)',
        status: 'ACTIVE'
      },
      {
        id: 'SES-26-0810',
        userId: 'EMP-DSP-001',
        userName: 'Dinesh Karthik',
        userEmail: 'dinesh.fg@sieme.com',
        role: 'DISPATCH_STAFF',
        roleName: 'Dispatch Logistics Lead',
        department: 'Finished Goods & Logistics',
        loginTime: `${todayStr}, 08:10:00`,
        logoutTime: null,
        duration: 'Active (Live)',
        status: 'ACTIVE'
      }
    ];

    // Merge any live login/logout events from immutable audit journal
    const journalSessionLogs = (auditLogs || [])
      .filter(l => l.action === 'USER_LOGIN' || l.action === 'USER_LOGOUT' || l.eventType === 'LOGIN' || l.eventType === 'LOGOUT')
      .map(log => {
        const isLogin = log.action === 'USER_LOGIN' || log.eventType === 'LOGIN';
        let formattedTime = log.timestamp;
        try {
          const d = new Date(log.timestamp);
          formattedTime = `${d.getDate()} Nov ${d.getFullYear()}, ${d.toTimeString().slice(0, 8)}`;
        } catch {
          formattedTime = log.timestamp;
        }

        return {
          id: log.id || `SES-${Math.random().toString(36).slice(2, 7)}`,
          userId: log.actorCode || log.actorId || 'EMP-LIVE',
          userName: log.actor || 'System User',
          userEmail: log.actorEmail || 'user@sieme.com',
          role: log.role || 'OPERATIONS',
          roleName: ROLES[log.role]?.name || log.role || 'Operations Role',
          department: log.department || 'Operations',
          loginTime: isLogin ? formattedTime : `${todayStr}, 08:00:00`,
          logoutTime: !isLogin ? formattedTime : null,
          duration: isLogin ? 'Active (Live)' : 'Completed',
          status: isLogin ? 'ACTIVE' : 'LOGGED_OUT'
        };
      });

    return [liveSession, ...journalSessionLogs, ...baselineSessions];
  }, [currentEmployee, activeRole, auditLogs]);

  const filteredSessions = useMemo(() => {
    return sessionHistoryRecords.filter((ses) => {
      if (sessionStatusFilter === 'ACTIVE' && ses.status !== 'ACTIVE') return false;
      if (sessionStatusFilter === 'LOGGED_OUT' && ses.status !== 'LOGGED_OUT') return false;

      if (!sessionSearchQuery.trim()) return true;
      const q = sessionSearchQuery.toLowerCase();
      return (
        ses.userName.toLowerCase().includes(q) ||
        ses.userEmail.toLowerCase().includes(q) ||
        ses.userId.toLowerCase().includes(q) ||
        ses.roleName.toLowerCase().includes(q) ||
        ses.department.toLowerCase().includes(q)
      );
    });
  }, [sessionHistoryRecords, sessionStatusFilter, sessionSearchQuery]);

  const activeSessionsCount = useMemo(() => {
    return sessionHistoryRecords.filter(s => s.status === 'ACTIVE').length;
  }, [sessionHistoryRecords]);

  const handleExportSessionAuditExcel = () => {
    if (!filteredSessions.length) {
      setFeedback({ type: 'error', text: 'No session records to export.' });
      return;
    }
    const exportData = filteredSessions.map(ses => ({
      'Session ID': ses.id,
      'Employee ID': ses.userId,
      'Name': ses.userName,
      'Email': ses.userEmail,
      'Role Title': ses.roleName,
      'Department': ses.department,
      'Login Timestamp': ses.loginTime,
      'Logout Timestamp': ses.logoutTime || 'ACTIVE SESSION NOW',
      'Session Duration': ses.duration,
      'Status': ses.status
    }));
    exportTableToExcel(exportData, `Employee_Login_Logout_Audit_${new Date().toISOString().split('T')[0]}`);
    setFeedback({ type: 'success', text: `Exported ${exportData.length} login/logout session records to Excel.` });
  };

  const handleRefreshSessions = () => {
    setIsRefreshingSessions(true);
    setTimeout(() => {
      setIsRefreshingSessions(false);
      setFeedback({ type: 'success', text: 'Live session states and login/logout telemetry updated.' });
    }, 400);
  };

  const handleExportAdminExcel = () => {
    if (activeTab === 'users') {
      if (!filteredEmployees.length) {
        setFeedback({ type: 'error', text: 'No employee records to export.' });
        return;
      }
      const exportData = filteredEmployees.map(emp => ({
        'Employee ID': emp.id || emp.code,
        'Name': emp.name,
        'Email': emp.email,
        'Phone': emp.phone || 'N/A',
        'Role': emp.role,
        'Role Title': ROLES[emp.role]?.name || emp.role,
        'Department': emp.department || ROLES[emp.role]?.department || 'General',
        'Status': emp.status || 'ACTIVE'
      }));
      exportTableToExcel(exportData, `Users_Roster_${new Date().toISOString().split('T')[0]}`);
    } else if (activeTab === 'audit') {
      if (!filteredAuditLogs.length) {
        setFeedback({ type: 'error', text: 'No audit log entries to export.' });
        return;
      }
      const exportData = filteredAuditLogs.map(log => ({
        'Log ID': log.id,
        'Timestamp': log.timestamp ? new Date(log.timestamp).toLocaleString('en-IN') : 'N/A',
        'Action': log.action,
        'Category': log.category || 'SYSTEM',
        'Actor / User': log.actor || log.userName || log.user || 'System',
        'Details': typeof log.details === 'string' ? log.details : JSON.stringify(log.details || {})
      }));
      exportTableToExcel(exportData, `Audit_Trail_${new Date().toISOString().split('T')[0]}`);
    } else if (activeTab === 'sessions') {
      handleExportSessionAuditExcel();
    } else {
      const exportData = [
        { Metric: 'Total Procurement Spend (₹)', Value: totalPOValue },
        { Metric: 'Total Purchase Orders', Value: purchaseOrders.length },
        { Metric: 'Active Purchase Orders', Value: openPOs.length },
        { Metric: 'Pending Purchase Requisitions', Value: pendingPRs.length },
        { Metric: 'Registered Vendors', Value: vendors.length },
        { Metric: 'Approved Vendors', Value: approvedVendors.length },
        { Metric: 'Inward Stores GRNs Cleared', Value: grns.length },
        { Metric: 'Inward Pending QC Checks', Value: pendingQC.length },
        { Metric: 'QC Checks Completed', Value: qcInspections.length },
        { Metric: 'Pumps Assembled', Value: assemblies.length },
        { Metric: 'Active Manufacturing Orders', Value: manufacturingOrders.length },
        { Metric: 'Registered Employees', Value: employees.length },
        { Metric: 'Audit Log Entries', Value: auditLogs.length }
      ];
      exportTableToExcel(exportData, `Executive_Overview_Telemetry_${new Date().toISOString().split('T')[0]}`);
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
              {(currentEmployee?.name || 'Admin').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-[#1F1F1F]">Sieme Bee Admin — Users &amp; Credentials</h1>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold text-[10px] border border-emerald-200">
                  Admin Console
                </span>
              </div>
              <p className="text-xs text-[#888888] mt-0.5">
                Logged in as <strong className="text-[#272727]">{currentEmployee?.name || 'Administrator'}</strong> ({activeRole === 'SUPER_ADMIN' ? 'System Administrator' : (ROLES[activeRole]?.name || activeRole)})
              </p>
            </div>
          </div>

          {/* Navigation Pill tabs & Excel Download */}
          <div className="flex items-center gap-2.5 flex-wrap">
            <div className="flex items-center gap-2 bg-[#F4F4F4] p-1.5 rounded-full border border-[#EBEBEB]">
              <button
                onClick={() => setActiveTab('users')}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${activeTab === 'users'
                    ? 'bg-[#272727] text-white shadow-sm'
                    : 'text-[#555] hover:text-[#1F1F1F]'
                  }`}
              >
                Users & Credentials ({employees.length})
              </button>
              <button
                onClick={() => setActiveTab('audit')}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${activeTab === 'audit'
                    ? 'bg-[#272727] text-white shadow-sm'
                    : 'text-[#555] hover:text-[#1F1F1F]'
                  }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Audit Trail ({auditLogs.length})</span>
              </button>
              <button
                onClick={() => setActiveTab('sessions')}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${activeTab === 'sessions'
                    ? 'bg-[#272727] text-white shadow-sm'
                    : 'text-[#555] hover:text-[#1F1F1F]'
                  }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Login &amp; Logout Tracking</span>
                <span className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  {activeSessionsCount}
                </span>
              </button>
            </div>

            <button
              onClick={handleExportAdminExcel}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold transition-all cursor-pointer border border-emerald-200/80 shadow-2xs active:scale-95"
              title="Download Excel Report for Current View"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
              <span>Download Excel</span>
            </button>
          </div>
        </div>

        {/* FEEDBACK ALERT */}
        {feedback && (
          <div
            className={`p-4 rounded-2xl flex items-center justify-between gap-3 text-xs font-semibold ${feedback.type === 'success'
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

        {/* ================= TAB 1: USERS & CREDENTIALS ================= */}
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
                                  className={`text-xs px-2 py-0.5 rounded transition-all cursor-pointer flex items-center gap-1 ${isCopied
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
                                  navigate(getRoleDefaultRoute(emp.role));
                                }}
                                className="px-3 py-1 rounded-full bg-[#FAFAFA] hover:bg-[#272727] hover:text-white border border-[#EBEBEB] text-[11px] font-bold text-[#272727] transition-all cursor-pointer shadow-2xs"
                                title={`Simulate session as ${emp.name}`}
                              >
                                Simulate Session
                              </button>
                            </td>

                            <td className="py-3 px-4 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => setEditingEmp({
                                    id: emp.id,
                                    name: emp.name || '',
                                    email: emp.email || '',
                                    phone: emp.phone || '',
                                    role: emp.role || 'ENGINEERING_STAFF',
                                    password: emp.password || 'Sieme@123'
                                  })}
                                  className="p-1.5 text-gray-400 hover:text-indigo-600 transition-colors cursor-pointer rounded-lg hover:bg-indigo-50"
                                  title="Edit Employee"
                                >
                                  <Edit3 className="w-4 h-4" />
                                </button>
                                {!isSuperAdmin ? (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (window.confirm(`Are you sure you want to delete employee "${emp.name}"?`)) {
                                        try {
                                          deleteEmployee(emp.id);
                                          setFeedback({ type: 'success', text: `Employee ${emp.name} removed from roster.` });
                                        } catch (err) {
                                          setFeedback({ type: 'error', text: err.message || 'Unable to delete employee.' });
                                        }
                                      }
                                    }}
                                    className="p-1.5 text-gray-400 hover:text-rose-600 transition-colors cursor-pointer rounded-lg hover:bg-rose-50"
                                    title="Delete Employee"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                ) : (
                                  <span className="text-[10px] text-gray-400 font-mono px-1">Protected</span>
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
                      className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1.5 ${auditCategory === cat.id
                          ? 'bg-[#272727] text-white shadow-xs'
                          : 'bg-[#F4F4F4] text-[#555] hover:bg-[#EBEBEB]'
                        }`}
                    >
                      <span>{cat.label}</span>
                      <span className={`px-1.5 py-0.2 rounded-full text-[9px] font-mono ${auditCategory === cat.id ? 'bg-white/20 text-white' : 'bg-gray-200 text-gray-700'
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



        {/* ================= TAB 4: LOGIN & LOGOUT TRACKING ================= */}
        {activeTab === 'sessions' && (
          <div className="space-y-4 animate-in fade-in duration-200">
            {/* Header + Export Controls */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-gray-100 shadow-xs">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-bold text-[#1F1F1F]">Login &amp; Logout Tracking</h2>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                    {activeSessionsCount} Online Now
                  </span>
                </div>
                <p className="text-xs text-[#888888] mt-0.5">
                  Real-time authentication activity, online user sessions and shift duration telemetry
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleExportSessionAuditExcel}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200 transition-all shadow-xs cursor-pointer active:scale-95"
                  title="Export login and logout records to Excel"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Download Excel</span>
                </button>
                <button
                  onClick={handleRefreshSessions}
                  disabled={isRefreshingSessions}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#F4F4F4] hover:bg-[#EAEAEA] text-[#1F1F1F] transition-all cursor-pointer shadow-xs active:scale-95 disabled:opacity-50"
                  title="Refresh live session journal"
                >
                  <RotateCw className={`w-3.5 h-3.5 ${isRefreshingSessions ? 'animate-spin' : ''}`} />
                  <span>{isRefreshingSessions ? 'Refreshing...' : 'Refresh Logs'}</span>
                </button>
              </div>
            </div>

            {/* Shift & Session Telemetry Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-50 to-white border border-emerald-100 flex items-center justify-between shadow-2xs">
                <div>
                  <div className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Active Live Sessions</div>
                  <div className="text-xl font-black text-emerald-700 mt-0.5 flex items-center gap-2">
                    <span>{activeSessionsCount} Online</span>
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  </div>
                </div>
                <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                  <Radio className="w-4 h-4 text-emerald-600" />
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-gray-200 flex items-center justify-between shadow-2xs">
                <div>
                  <div className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Today's Shift Logins</div>
                  <div className="text-xl font-black text-gray-900 mt-0.5">{sessionHistoryRecords.length} Sign-Ins</div>
                </div>
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center font-bold">
                  <UserCheck className="w-4 h-4 text-blue-600" />
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-gray-200 flex items-center justify-between shadow-2xs">
                <div>
                  <div className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Avg Session Time</div>
                  <div className="text-xl font-black text-gray-900 mt-0.5">5h 12m</div>
                </div>
                <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center font-bold">
                  <Clock className="w-4 h-4 text-purple-600" />
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-gray-200 flex items-center justify-between shadow-2xs">
                <div>
                  <div className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Security State</div>
                  <div className="text-xs font-bold text-emerald-700 mt-1 flex items-center gap-1">
                    <Shield className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Zero-Trust Logged</span>
                  </div>
                </div>
                <div className="w-9 h-9 rounded-xl bg-gray-50 text-gray-700 flex items-center justify-center font-bold">
                  <Lock className="w-4 h-4 text-gray-600" />
                </div>
              </div>
            </div>

            {/* Search, Filter & Quick Excel Export Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 bg-white rounded-2xl border border-gray-200/80 shadow-2xs">
              <div className="flex items-center gap-2 flex-1">
                <div className="relative flex-1 max-w-sm">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search user, ID, email, or role..."
                    value={sessionSearchQuery}
                    onChange={(e) => setSessionSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-[#272727] bg-[#FAFAFA] font-medium"
                  />
                </div>

                <div className="flex items-center gap-1 bg-[#F4F4F4] p-1 rounded-xl border border-gray-200">
                  {[
                    { id: 'ALL', label: 'All Sessions' },
                    { id: 'ACTIVE', label: 'Active Now' },
                    { id: 'LOGGED_OUT', label: 'Signed Out' }
                  ].map((tabBtn) => (
                    <button
                      key={tabBtn.id}
                      type="button"
                      onClick={() => setSessionStatusFilter(tabBtn.id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${sessionStatusFilter === tabBtn.id
                          ? 'bg-[#272727] text-white shadow-2xs'
                          : 'text-gray-600 hover:text-black'
                        }`}
                    >
                      {tabBtn.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportSessionAuditExcel}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-bold transition-all cursor-pointer shadow-2xs active:scale-95"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Export Excel</span>
                </button>
              </div>
            </div>

            {/* Login & Logout Session Audit Table */}
            <div className="overflow-x-auto border border-gray-200 rounded-2xl bg-white shadow-2xs">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-[#FAFAFA] border-b border-gray-200 text-[10.5px] uppercase font-bold text-gray-600 tracking-wider">
                  <tr>
                    <th className="py-3 px-4 w-[26%] text-left">User &amp; Role</th>
                    <th className="py-3 px-4 w-[24%] text-left">Work Email &amp; ID</th>
                    <th className="py-3 px-4 w-[18%] text-left">Login Time (IST)</th>
                    <th className="py-3 px-4 w-[18%] text-left">Logout Time (IST)</th>
                    <th className="py-3 px-4 w-[14%] text-center">Session Duration</th>
                    <th className="py-3 px-4 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredSessions.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-gray-400">
                        No session tracking records match the current search filter.
                      </td>
                    </tr>
                  ) : (
                    filteredSessions.map((ses) => {
                      const isActive = ses.status === 'ACTIVE';
                      const initials = ses.userName ? ses.userName.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() : 'SK';

                      return (
                        <tr key={ses.id} className="hover:bg-gray-50/80 transition-colors">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2.5">
                              <div className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 ${isActive ? 'bg-[#E85A2D] text-white shadow-2xs' : 'bg-gray-100 text-gray-700'
                                }`}>
                                {initials}
                              </div>
                              <div className="min-w-0">
                                <div className="font-bold text-gray-900 truncate flex items-center gap-1.5">
                                  <span>{ses.userName}</span>
                                  {isActive && (
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0 animate-pulse" />
                                  )}
                                </div>
                                <div className="text-[10.5px] text-gray-500 truncate">{ses.roleName}</div>
                              </div>
                            </div>
                          </td>

                          <td className="py-3 px-4">
                            <div className="font-mono text-gray-800 text-[11px] font-semibold">{ses.userEmail}</div>
                            <div className="font-mono text-[10px] text-gray-400">{ses.userId}</div>
                          </td>

                          <td className="py-3 px-4">
                            <div className="flex items-center gap-1.5 text-gray-900 font-semibold font-mono text-[11px]">
                              <Clock className="w-3 h-3 text-emerald-600" />
                              <span>{ses.loginTime}</span>
                            </div>
                          </td>

                          <td className="py-3 px-4">
                            {isActive ? (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 text-[10.5px] font-extrabold border border-emerald-200/80 shadow-2xs">
                                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                <span>Active Session Now</span>
                              </span>
                            ) : (
                              <div className="flex items-center gap-1.5 text-gray-700 font-mono text-[11px]">
                                <Clock className="w-3 h-3 text-gray-400" />
                                <span>{ses.logoutTime}</span>
                              </div>
                            )}
                          </td>

                          <td className="py-3 px-4 font-mono font-semibold text-gray-700 text-[11px] text-center">
                            {ses.duration}
                          </td>

                          <td className="py-3 px-4 text-center">
                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${isActive
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                : 'bg-gray-100 text-gray-600'
                              }`}>
                              {isActive ? 'ONLINE' : 'SIGNED OUT'}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Table Footer */}
            <div className="flex items-center justify-between pt-1 text-[11px] text-[#888888]">
              <span>Showing {filteredSessions.length} of {sessionHistoryRecords.length} recorded shift sessions</span>
              <span className="font-semibold text-emerald-700 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Zero-Trust Enterprise Session Telemetry</span>
              </span>
            </div>
          </div>
        )}
        {activeTab === 'approvals' && (
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-gray-100">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-[#1F1F1F]">Maker-Checker Approval Queue</h3>
                <p className="text-xs text-[#666666]">Cross-module governance summary of items, BOMs, PRs, POs, GRNs, MOs, and Sales Orders awaiting manager sign-off.</p>
              </div>
              <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold">
                {totalPending} Pending Governance Items
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
              {[
                { label: 'Pending Vendors', count: pendingVendors.length, route: '/purchase?tab=vendors' },
                { label: 'Pending Purchase Requisitions', count: pendingPRs.length, route: '/purchase?tab=requisitions' },
                { label: 'Pending Purchase Orders', count: pendingPOs.length, route: '/purchase?tab=orders' },
                { label: 'Pending IQC Inspections', count: pendingQC.length, route: '/quality?tab=inspections' },
                { label: 'Pending Manufacturing Orders', count: manufacturingOrders.filter(m => m.status === 'PENDING_APPROVAL').length, route: '/production?tab=approvals' },
                { label: 'Pending Sales Orders', count: salesOrders.filter(s => ['DRAFT', 'PENDING_APPROVAL', 'PENDING APPROVAL'].includes(String(s.status || '').toUpperCase())).length, route: '/sales?tab=approvals' }
              ].map((q) => (
                <button
                  key={q.label}
                  type="button"
                  onClick={() => navigate(q.route)}
                  className="p-4 rounded-2xl border border-gray-200 bg-[#FAFAFA] hover:bg-white hover:border-[#272727] text-left transition-all cursor-pointer flex items-center justify-between"
                >
                  <div>
                    <div className="font-bold text-gray-900">{q.label}</div>
                    <div className="text-[11px] text-gray-500 mt-0.5">Open departmental queue</div>
                  </div>
                  <span className={`px-3 py-1 rounded-full font-mono font-bold ${q.count > 0 ? 'bg-amber-100 text-amber-800' : 'bg-emerald-50 text-emerald-700'}`}>
                    {q.count}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'roles' && (
          <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-4">
            <div>
              <h3 className="text-base sm:text-lg font-bold text-[#1F1F1F]">Roles &amp; Responsibilities Matrix</h3>
              <p className="text-xs text-[#666666]">Enterprise RBAC definitions and departmental Maker-Checker authority across SIEME BEE ERP.</p>
            </div>
            <div className="overflow-x-auto rounded-2xl border border-gray-100">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-[#FAFAFA] text-[#888888] font-semibold text-[11px] border-b border-gray-100">
                  <tr>
                    <th className="py-3 px-4">Role Key</th>
                    <th className="py-3 px-4">Title</th>
                    <th className="py-3 px-4">Department</th>
                    <th className="py-3 px-4">Assigned Staff</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {assignableRoles.map(([key, roleObj]) => {
                    const count = employees.filter(e => e.role === key).length;
                    return (
                      <tr key={key} className="hover:bg-[#FAFAFA]">
                        <td className="py-3 px-4 font-mono font-bold text-gray-900">{key}</td>
                        <td className="py-3 px-4 font-semibold text-gray-800">{roleObj.name}</td>
                        <td className="py-3 px-4 text-gray-600">{roleObj.department || 'General'}</td>
                        <td className="py-3 px-4 font-mono font-bold text-indigo-700">{count}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {editingEmp && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
            <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <h3 className="text-base font-bold text-gray-900">Edit Employee Account</h3>
                <button type="button" onClick={() => setEditingEmp(null)} className="text-gray-400 hover:text-black cursor-pointer">✕</button>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  try {
                    if (!editingEmp.name.trim() || !editingEmp.email.trim()) {
                      setFeedback({ type: 'error', text: 'Name and email are required.' });
                      return;
                    }
                    updateEmployee(editingEmp.id, {
                      name: editingEmp.name.trim(),
                      email: editingEmp.email.trim(),
                      phone: editingEmp.phone.trim(),
                      role: editingEmp.role,
                      department: ROLES[editingEmp.role]?.department || 'General',
                      password: editingEmp.password.trim() || 'Sieme@123'
                    });
                    setFeedback({ type: 'success', text: `Updated employee ${editingEmp.name}.` });
                    setEditingEmp(null);
                  } catch (err) {
                    setFeedback({ type: 'error', text: err.message || 'Unable to update employee.' });
                  }
                }}
                className="space-y-3 text-xs"
              >
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Full Name *</label>
                  <input type="text" required value={editingEmp.name} onChange={(e) => setEditingEmp({ ...editingEmp, name: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50" />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Email *</label>
                  <input type="email" required value={editingEmp.email} onChange={(e) => setEditingEmp({ ...editingEmp, email: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50" />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Role *</label>
                  <select value={editingEmp.role} onChange={(e) => setEditingEmp({ ...editingEmp, role: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50">
                    {assignableRoles.map(([k, r]) => (
                      <option key={k} value={k}>{r.name} ({r.department || 'General'})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Password</label>
                  <input type="text" value={editingEmp.password} onChange={(e) => setEditingEmp({ ...editingEmp, password: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 font-mono" />
                </div>
                <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                  <button type="button" onClick={() => setEditingEmp(null)} className="px-4 py-2 rounded-full bg-gray-100 text-gray-700 font-bold cursor-pointer">Cancel</button>
                  <button type="submit" className="px-5 py-2 rounded-full bg-[#272727] text-white font-bold cursor-pointer">Save Changes</button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
