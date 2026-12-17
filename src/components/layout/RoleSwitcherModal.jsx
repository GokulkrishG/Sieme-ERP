import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  X, 
  Shield, 
  CheckCircle2, 
  Briefcase, 
  Lock, 
  User, 
  Mail, 
  Key, 
  Info, 
  Copy, 
  Check, 
  Eye, 
  EyeOff, 
  Trash2, 
  Edit3, 
  Search, 
  Users, 
  AlertTriangle,
  Plus,
  Save,
  UserCheck,
  Clock,
  History,
  FileSpreadsheet,
  Download,
  Laptop,
  Radio,
  Calendar,
  Activity
} from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { ROLES } from '../../types/roles';
import { getRoleDefaultRoute } from '../auth/RoleRedirect';
import { exportTableToExcel } from '../../services/excelExportService';

export const RoleSwitcherModal = ({ isOpen, onClose, initialTab = 'simulate' }) => {
  const navigate = useNavigate();
  // Tabs: 'simulate' = Roles & Responsibilities, 'register' = Manage Credentials / Register Employee
  const [tab, setTab] = useState(initialTab);
  const [showRegForm, setShowRegForm] = useState(initialTab === 'register');

  useEffect(() => {
    if (isOpen) {
      setMessage(null);
      setEditingEmployee(null);
      setDeleteConfirmId(null);
      if (initialTab) {
        setTab(initialTab);
        setShowRegForm(initialTab === 'register');
      }
    }
  }, [initialTab, isOpen]);

  // Registration Form State (Phone number removed as requested)
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regRole, setRegRole] = useState('ENGINEERING_STAFF');
  const [regPassword, setRegPassword] = useState('Sieme@123');

  // Edit State
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editRole, setEditRole] = useState('');
  const [editPassword, setEditPassword] = useState('');

  // Password visibility map
  const [showPasswordMap, setShowPasswordMap] = useState({});

  // UI State
  const [message, setMessage] = useState(null);
  const [createdCredentials, setCreatedCredentials] = useState(null);
  const [copiedKey, setCopiedKey] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  // Session Login/Logout Audit states
  const [sessionSearchQuery, setSessionSearchQuery] = useState('');
  const [sessionStatusFilter, setSessionStatusFilter] = useState('ALL'); // 'ALL' | 'ACTIVE' | 'LOGGED_OUT'

  const employees = useErpStore((s) => s.employees || []);
  const currentEmployee = useErpStore((s) => s.currentEmployee);
  const activeRole = useErpStore((s) => s.activeRole);
  const auditLogs = useErpStore((s) => s.auditLogs || []);

  // Built-in Seeded & Dynamic Session Tracking History
  const sessionHistoryRecords = React.useMemo(() => {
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
      terminal: '192.168.1.100 · Master Admin Console',
      status: 'ACTIVE'
    };

    // Realistic corporate shift session journal across the 8 manufacturing departments
    const baselineSessions = [
      {
        id: 'SES-26-0815',
        userId: 'EMP-ENG-001',
        userName: 'Rajesh Sharma',
        userEmail: 'rajesh.sharma@sieme.com',
        role: 'ENGINEERING_STAFF',
        roleName: 'Engineering Staff (CAD/BOM)',
        department: 'Engineering',
        loginTime: `${todayStr}, 08:30:15`,
        logoutTime: `${todayStr}, 13:05:40`,
        duration: '4h 35m 25s',
        terminal: '192.168.1.102 · CAD Workstation 1',
        status: 'LOGGED_OUT'
      },
      {
        id: 'SES-26-0902',
        userId: 'EMP-ENG-002',
        userName: 'Vikram Patel',
        userEmail: 'vikram.patel@sieme.com',
        role: 'ENGINEERING_MANAGER',
        roleName: 'Engineering Manager',
        department: 'Engineering',
        loginTime: `${todayStr}, 09:00:10`,
        logoutTime: `${todayStr}, 14:15:20`,
        duration: '5h 15m 10s',
        terminal: '192.168.1.105 · Engineering Office Terminal',
        status: 'LOGGED_OUT'
      },
      {
        id: 'SES-26-0915',
        userId: 'EMP-PUR-002',
        userName: 'Amit Shah',
        userEmail: 'amit.shah@sieme.com',
        role: 'PURCHASE_MANAGER',
        roleName: 'Purchase Manager',
        department: 'Procurement',
        loginTime: `${todayStr}, 09:15:20`,
        logoutTime: null,
        duration: 'Active (Live)',
        terminal: '192.168.1.112 · Procurement Desk 1',
        status: 'ACTIVE'
      },
      {
        id: 'SES-26-0845',
        userId: 'EMP-PUR-001',
        userName: 'Suresh Verma',
        userEmail: 'suresh.verma@sieme.com',
        role: 'PURCHASE_STAFF',
        roleName: 'Purchase Staff (Buyer)',
        department: 'Procurement',
        loginTime: `${todayStr}, 08:45:00`,
        logoutTime: `${todayStr}, 13:30:00`,
        duration: '4h 45m 00s',
        terminal: '192.168.1.110 · Sourcing Desk 2',
        status: 'LOGGED_OUT'
      },
      {
        id: 'SES-26-0818',
        userId: 'EMP-STR-001',
        userName: 'Priya Nair',
        userEmail: 'priya.nair@sieme.com',
        role: 'STORES_INWARD',
        roleName: 'Stores & Inward Inspector',
        department: 'Stores',
        loginTime: `${todayStr}, 08:15:30`,
        logoutTime: null,
        duration: 'Active (Live)',
        terminal: '192.168.1.125 · Inward Receiving Dock Terminal',
        status: 'ACTIVE'
      },
      {
        id: 'SES-26-0800',
        userId: 'EMP-PRD-001',
        userName: 'Manoj Kumar',
        userEmail: 'manoj.kumar@sieme.com',
        role: 'PRODUCTION_OPERATOR',
        roleName: 'Production Floor Operator',
        department: 'Production',
        loginTime: `${todayStr}, 08:00:00`,
        logoutTime: `${todayStr}, 14:00:00`,
        duration: '6h 00m 00s',
        terminal: '192.168.1.120 · Assembly Shop Floor 1',
        status: 'LOGGED_OUT'
      },
      {
        id: 'SES-26-0830',
        userId: 'EMP-QC-001',
        userName: 'Arun Joshi',
        userEmail: 'arun.joshi@sieme.com',
        role: 'QC_INSPECTOR',
        roleName: 'Quality Control Inspector',
        department: 'Quality',
        loginTime: `${todayStr}, 08:30:00`,
        logoutTime: `${todayStr}, 13:45:10`,
        duration: '5h 15m 10s',
        terminal: '192.168.1.130 · IQC Metrology Lab',
        status: 'LOGGED_OUT'
      },
      {
        id: 'SES-26-0930',
        userId: 'EMP-QC-002',
        userName: 'Meera Patel',
        userEmail: 'meera.patel@sieme.com',
        role: 'QUALITY_MANAGER',
        roleName: 'Quality Assurance Manager',
        department: 'Quality',
        loginTime: `${todayStr}, 09:30:00`,
        logoutTime: null,
        duration: 'Active (Live)',
        terminal: '192.168.1.135 · Quality Assurance Office',
        status: 'ACTIVE'
      },
      {
        id: 'SES-26-0910',
        userId: 'EMP-SAL-002',
        userName: 'Kavita Rao',
        userEmail: 'kavita.rao@sieme.com',
        role: 'SALES_MANAGER',
        roleName: 'Sales & Dispatch Manager',
        department: 'Sales',
        loginTime: `${todayStr}, 09:10:00`,
        logoutTime: null,
        duration: 'Active (Live)',
        terminal: '192.168.1.145 · Commercial Sales Office',
        status: 'ACTIVE'
      },
      {
        id: 'SES-26-0900',
        userId: 'EMP-SAL-001',
        userName: 'Dinesh Reddy',
        userEmail: 'dinesh.reddy@sieme.com',
        role: 'SALES_STAFF',
        roleName: 'Sales & Dispatch Staff',
        department: 'Sales',
        loginTime: `${todayStr}, 09:00:00`,
        logoutTime: `${todayStr}, 14:30:00`,
        duration: '5h 30m 00s',
        terminal: '192.168.1.140 · Dispatch Logistics Terminal',
        status: 'LOGGED_OUT'
      },
      {
        id: 'SES-26-0850',
        userId: 'EMP-JW-002',
        userName: 'Ramesh Gupta',
        userEmail: 'ramesh.gupta@sieme.com',
        role: 'JOB_WORK_MANAGER',
        roleName: 'Job Work & Subcontracting Manager',
        department: 'Job Work',
        loginTime: `${todayStr}, 08:50:00`,
        logoutTime: `${todayStr}, 13:50:00`,
        duration: '5h 00m 00s',
        terminal: '192.168.1.150 · Subcontract Processing Bay',
        status: 'LOGGED_OUT'
      }
    ];

    // Combine live session with baseline session records
    return [liveSession, ...baselineSessions];
  }, [currentEmployee, activeRole, auditLogs]);

  // Filtered session records
  const filteredSessions = React.useMemo(() => {
    return sessionHistoryRecords.filter((ses) => {
      if (sessionStatusFilter !== 'ALL' && ses.status !== sessionStatusFilter) {
        return false;
      }
      if (sessionSearchQuery.trim()) {
        const q = sessionSearchQuery.toLowerCase();
        const matchName = ses.userName?.toLowerCase().includes(q);
        const matchEmail = ses.userEmail?.toLowerCase().includes(q);
        const matchId = ses.userId?.toLowerCase().includes(q);
        const matchRole = ses.roleName?.toLowerCase().includes(q);
        const matchDept = ses.department?.toLowerCase().includes(q);
        const matchTerm = ses.terminal?.toLowerCase().includes(q);
        return matchName || matchEmail || matchId || matchRole || matchDept || matchTerm;
      }
      return true;
    });
  }, [sessionHistoryRecords, sessionStatusFilter, sessionSearchQuery]);

  // Active sessions count
  const activeSessionsCount = React.useMemo(() => {
    return sessionHistoryRecords.filter(s => s.status === 'ACTIVE').length;
  }, [sessionHistoryRecords]);

  // Export session login/logout audit to Excel
  const handleExportSessionAuditExcel = () => {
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
    setMessage({ type: 'success', text: `Exported ${exportData.length} login/logout session records to Excel.` });
  };
  const simulateRole = useErpStore((s) => s.simulateRole);
  const registerEmployee = useErpStore((s) => s.registerEmployee);
  const updateEmployee = useErpStore((s) => s.updateEmployee);
  const deleteEmployee = useErpStore((s) => s.deleteEmployee);

  // Admin access check: Strictly reserved for SUPER_ADMIN, ADMIN, CEO
  const isAdmin = activeRole === 'SUPER_ADMIN' || activeRole === 'ADMIN' || activeRole === 'CEO';

  if (!isOpen) return null;

  // Restrict popup details: Only show for admin, never for other modules
  if (!isAdmin) return null;

  const togglePasswordVisibility = (id) => {
    setShowPasswordMap(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopy = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleCopyAll = (cred) => {
    const text = `SIEME BEE ERP CREDENTIALS\nName: ${cred.name}\nEmployee ID: ${cred.id}\nWork Email: ${cred.email}\nPassword: ${cred.password}\nRole: ${cred.roleName || cred.role}\nDepartment: ${cred.department}\nAccess Portal: ${window.location.origin}/login`;
    navigator.clipboard.writeText(text);
    setCopiedKey(cred.id || 'all');
    setTimeout(() => setCopiedKey(null), 2000);
  };

  // Start Editing
  const handleStartEdit = (emp) => {
    setEditingEmployee(emp);
    setEditName(emp.name || '');
    setEditEmail(emp.email || '');
    setEditRole(emp.role || 'ENGINEERING_STAFF');
    setEditPassword(emp.password || 'Sieme@123');
    setMessage(null);
  };

  // Save Edit
  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editName.trim() || !editEmail.trim()) {
      setMessage({ type: 'error', text: 'Name and Work Email are required.' });
      return;
    }

    try {
      const roleInfo = ROLES[editRole];
      updateEmployee(editingEmployee.id, {
        name: editName.trim(),
        email: editEmail.trim(),
        role: editRole,
        department: roleInfo ? roleInfo.department : editingEmployee.department,
        password: editPassword.trim() || 'Sieme@123'
      });

      setMessage({ type: 'success', text: `Credentials for ${editName.trim()} updated successfully.` });
      setEditingEmployee(null);
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'Failed to update credentials.' });
    }
  };

  // Delete Action
  const handleDeleteEmployee = (empId, empName) => {
    try {
      deleteEmployee(empId);
      setMessage({ type: 'success', text: `Employee ${empName} (${empId}) deleted successfully.` });
      setDeleteConfirmId(null);
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'Failed to delete employee.' });
    }
  };

  // Register Action (No Phone field)
  const handleRegister = (e) => {
    e.preventDefault();
    if (!isAdmin) {
      setMessage({ type: 'error', text: 'Access denied: Only system administrators can register new employees.' });
      return;
    }

    if (!regName.trim() || !regEmail.trim()) {
      setMessage({ type: 'error', text: 'Name and corporate work email are required.' });
      return;
    }

    try {
      const roleInfo = ROLES[regRole];
      const created = registerEmployee({
        name: regName.trim(),
        email: regEmail.trim(),
        role: regRole,
        department: roleInfo.department,
        password: regPassword
      });

      const credObj = {
        id: created.id,
        name: created.name,
        email: created.email,
        roleId: regRole,
        roleName: roleInfo.name,
        department: roleInfo.department,
        password: regPassword,
        timestamp: new Date().toLocaleTimeString('en-IN', { hour12: false })
      };

      setCreatedCredentials(credObj);
      setMessage({ type: 'success', text: `Provisioned ${created.name} (${roleInfo.name}) successfully with ID ${created.id}!` });
      setRegName('');
      setRegEmail('');
      setShowRegForm(false);
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'Registration failed.' });
    }
  };

  const seenRoleIds = new Set();
  const operationalRoles = Object.values(ROLES).filter((r) => {
    if (r.id === 'SUPER_ADMIN' || r.deprecated || seenRoleIds.has(r.id)) return false;
    seenRoleIds.add(r.id);
    return true;
  });

  const filteredEmployees = employees.filter((emp) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      emp.name?.toLowerCase().includes(q) ||
      emp.email?.toLowerCase().includes(q) ||
      emp.id?.toLowerCase().includes(q) ||
      emp.code?.toLowerCase().includes(q) ||
      emp.role?.toLowerCase().includes(q) ||
      emp.department?.toLowerCase().includes(q)
    );
  });

  return (
    <div onClick={onClose} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-backdrop overflow-y-auto">
      <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-[28px] border border-[#E0E0E0] shadow-2xl w-full max-w-4xl overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Modal Top Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#F0F0F0] bg-[#FAFAFA]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#272727] text-white flex items-center justify-center font-bold text-xs shadow-xs">
              SK
            </div>
            <div>
              <h3 className="font-bold text-base text-[#272727]">
                Sieme Bee User &amp; Credential Governance
              </h3>
              <p className="text-xs text-[#888888]">
                Role-based access, credentials directory &amp; employee administration
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white border border-gray-200 text-gray-500 hover:text-black flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center justify-between border-b border-[#F0F0F0] px-6 bg-[#FAFAFA]">
          <div className="flex">
            <button
              onClick={() => { setTab('simulate'); setMessage(null); }}
              className={`py-3.5 px-4 text-xs font-bold border-b-2 transition-colors ${
                tab === 'simulate' ? 'border-[#272727] text-[#272727]' : 'border-transparent text-[#888888] hover:text-[#272727]'
              }`}
            >
              Roles &amp; Responsibilities
            </button>
            
            <button
              onClick={() => { setTab('register'); setMessage(null); }}
              className={`py-3.5 px-4 text-xs font-bold border-b-2 transition-colors ${
                tab === 'register' ? 'border-[#272727] text-[#272727]' : 'border-transparent text-[#888888] hover:text-[#272727]'
              }`}
            >
              Manage Credentials ({employees.length})
            </button>

            <button
              onClick={() => { setTab('audit'); setMessage(null); }}
              className={`py-3.5 px-4 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 ${
                tab === 'audit' ? 'border-[#272727] text-[#272727]' : 'border-transparent text-[#888888] hover:text-[#272727]'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Login &amp; Logout Tracking</span>
              <span className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                {activeSessionsCount} Active
              </span>
            </button>
          </div>

          {tab === 'register' && (
            <button
              onClick={() => setShowRegForm(!showRegForm)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all shadow-xs ${
                showRegForm 
                  ? 'bg-gray-200 text-gray-700 hover:bg-gray-300' 
                  : 'bg-[#272727] text-white hover:bg-black'
              }`}
            >
              {showRegForm ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
              <span>{showRegForm ? 'Close Form' : 'Register New Employee'}</span>
            </button>
          )}

          {tab === 'audit' && (
            <button
              onClick={handleExportSessionAuditExcel}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200 transition-all shadow-xs cursor-pointer active:scale-95"
              title="Download Login & Logout Audit Excel"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
              <span>Download Audit Excel</span>
            </button>
          )}
        </div>

        {/* Active User Session Credentials Strip */}
        <div className="px-6 py-2.5 bg-gradient-to-r from-blue-50/80 via-indigo-50/40 to-white border-b border-blue-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[#E85A2D] text-white font-bold text-xs flex items-center justify-center flex-shrink-0 shadow-xs">
              {currentEmployee ? currentEmployee.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() : 'SK'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-gray-900 text-xs">
                  {currentEmployee ? currentEmployee.name : 'Sieme Bee Master Admin'}
                </span>
                <span className="px-2 py-0.2 rounded-full bg-emerald-100 text-emerald-800 text-[9.5px] font-bold">
                  Active Session
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-gray-600 text-[10.5px]">
                <span className="font-mono text-gray-800">{currentEmployee?.email || 'admin@sieme.com'}</span>
                <span>·</span>
                <span>ID: <strong className="font-mono text-gray-800">{currentEmployee?.id || 'EMP-001'}</strong></span>
                <span>·</span>
                <span>Role: <strong className="text-gray-800">{activeRole === 'SUPER_ADMIN' ? 'Administrator' : (ROLES[activeRole]?.name || activeRole)}</strong></span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              onClick={() => {
                const text = `SIEME BEE ACTIVE CREDENTIALS\nName: ${currentEmployee?.name || 'Administrator'}\nID: ${currentEmployee?.id || 'EMP-001'}\nEmail: ${currentEmployee?.email || 'admin@sieme.com'}\nPassword: ${currentEmployee?.password || 'Sieme@123'}\nRole: ${activeRole === 'SUPER_ADMIN' ? 'Administrator' : (ROLES[activeRole]?.name || activeRole)}\nPortal: ${window.location.origin}/login`;
                handleCopy(text, 'active_user');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white border border-gray-200 hover:border-gray-300 text-gray-700 text-[11px] font-bold shadow-2xs hover:bg-gray-50 transition-all"
            >
              {copiedKey === 'active_user' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-gray-500" />}
              <span>{copiedKey === 'active_user' ? 'Copied' : 'Copy Active Credentials'}</span>
            </button>
          </div>
        </div>

        {/* Feedback Message Alert */}
        {message && (
          <div className={`px-6 py-2.5 text-xs font-semibold flex items-center gap-2 ${
            message.type === 'error' ? 'bg-rose-50 text-rose-800 border-b border-rose-200' : 'bg-emerald-50 text-emerald-800 border-b border-emerald-200'
          }`}>
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            <span>{message.text}</span>
          </div>
        )}

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-5">
          
          {/* TAB 1: ROLES & RESPONSIBILITIES */}
          {tab === 'simulate' && (
            <div className="space-y-4">
              <div className="p-3.5 bg-blue-50/50 border border-blue-100 rounded-2xl flex items-start gap-2.5 text-xs text-blue-900">
                <Info className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                <p>
                  <strong>Maker-Checker Governance Architecture:</strong> Staff roles draft operational entries in <em>Pending Approval</em> status. Department Managers review, edit, approve, or reject records. Super Administrators oversee complete value exposure and audit logs.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {operationalRoles.map((role) => (
                  <div
                    key={role.id}
                    className="p-4 rounded-2xl border border-gray-200 bg-white flex flex-col justify-between shadow-2xs hover:border-gray-300 transition-all"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1 mb-1.5">
                        <div className="flex items-center gap-2 min-w-0">
                          <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 text-xs font-bold ${
                            role.isManager ? 'bg-indigo-50 text-indigo-700' : role.isCreator ? 'bg-amber-50 text-amber-700' : 'bg-gray-100 text-gray-700'
                          }`}>
                            <Shield className="w-3.5 h-3.5" />
                          </div>
                          <span className="text-xs font-bold text-[#1F1F1F] truncate">{role.name}</span>
                        </div>
                      </div>
                      <span className="text-[9.5px] px-2 py-0.5 rounded-full bg-gray-100 text-gray-700 font-semibold inline-block mb-2">
                        {role.department}
                      </span>
                      
                      <p className="text-[11px] text-gray-600 leading-relaxed">
                        {role.description}
                      </p>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-gray-100">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded block text-center ${
                        role.isManager 
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' 
                          : role.isCreator 
                          ? 'bg-amber-50 text-amber-800 border border-amber-200' 
                          : 'bg-slate-50 text-slate-700 border border-slate-200'
                      }`}>
                        {role.isManager 
                          ? '✓ Manager (Approvals & Sign-off)' 
                          : role.isCreator 
                          ? '✎ Staff (Drafts only)' 
                          : '👁 Operations & View'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: MANAGE CREDENTIALS & REGISTER EMPLOYEE (TABLE FORMAT) */}
          {tab === 'register' && (
            <div className="space-y-5">
              
              {/* Collapsible Register Employee Form (No Phone Number) */}
              {showRegForm && (
                <div className="bg-gradient-to-br from-gray-50 to-indigo-50/20 p-5 rounded-2xl border border-gray-200 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="flex items-center justify-between pb-3 mb-3 border-b border-gray-200">
                    <div>
                      <h4 className="text-xs font-extrabold text-[#272727] uppercase tracking-wider">
                        Provision New Employee Credentials
                      </h4>
                      <p className="text-[11px] text-gray-500 mt-0.5">
                        Create login credentials and assign Maker-Checker departmental access
                      </p>
                    </div>
                    <button 
                      onClick={() => setShowRegForm(false)}
                      className="text-gray-400 hover:text-gray-700 p-1"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <form onSubmit={handleRegister} className="space-y-3.5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block text-xs font-bold text-[#272727] mb-1">Full Name</label>
                        <div className="relative">
                          <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                          <input
                            type="text"
                            value={regName}
                            onChange={(e) => setRegName(e.target.value)}
                            placeholder="e.g. Ramesh Patel"
                            className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#272727] bg-white font-medium"
                            required
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#272727] mb-1">Corporate Work Email</label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                          <input
                            type="email"
                            value={regEmail}
                            onChange={(e) => setRegEmail(e.target.value)}
                            placeholder="ramesh@sieme.com"
                            className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#272727] bg-white font-medium"
                            required
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#272727] mb-1">Temporary Password</label>
                        <div className="relative">
                          <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                          <input
                            type="text"
                            value={regPassword}
                            onChange={(e) => setRegPassword(e.target.value)}
                            placeholder="Sieme@123"
                            className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#272727] bg-white font-mono"
                            required
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#272727] mb-1">Assigned Role &amp; Department</label>
                        <div className="relative">
                          <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                          <select
                            value={regRole}
                            onChange={(e) => setRegRole(e.target.value)}
                            className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#272727] bg-white font-medium"
                          >
                            {operationalRoles.map((role) => (
                              <option key={role.id} value={role.id}>
                                {role.name} ({role.department})
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-200">
                      <button
                        type="button"
                        onClick={() => setShowRegForm(false)}
                        className="px-4 py-2 rounded-xl bg-white border border-gray-200 hover:bg-gray-100 text-xs font-bold text-gray-700 transition-all"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2 rounded-xl bg-[#272727] text-white text-xs font-bold hover:bg-black transition-all shadow-sm active:scale-95 flex items-center gap-1.5"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Provision Credentials</span>
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Edit Employee Modal / Drawer */}
              {editingEmployee && (
                <div className="bg-amber-50/60 p-5 rounded-2xl border-2 border-amber-300 animate-in fade-in duration-150">
                  <div className="flex items-center justify-between pb-3 mb-3 border-b border-amber-200">
                    <div className="flex items-center gap-2">
                      <Edit3 className="w-4 h-4 text-amber-700" />
                      <h4 className="text-xs font-extrabold text-amber-900 uppercase tracking-wider">
                        Edit Credentials: {editingEmployee.name} ({editingEmployee.id})
                      </h4>
                    </div>
                    <button 
                      onClick={() => setEditingEmployee(null)}
                      className="text-gray-400 hover:text-black p-1"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <form onSubmit={handleSaveEdit} className="space-y-3.5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block text-xs font-bold text-[#272727] mb-1">Full Name</label>
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#272727] bg-white font-medium"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#272727] mb-1">Corporate Work Email</label>
                        <input
                          type="email"
                          value={editEmail}
                          onChange={(e) => setEditEmail(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#272727] bg-white font-medium"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#272727] mb-1">Password</label>
                        <input
                          type="text"
                          value={editPassword}
                          onChange={(e) => setEditPassword(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#272727] bg-white font-mono"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#272727] mb-1">Role &amp; Department</label>
                        <select
                          value={editRole}
                          onChange={(e) => setEditRole(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#272727] bg-white font-medium"
                        >
                          {operationalRoles.map((role) => (
                            <option key={role.id} value={role.id}>
                              {role.name} ({role.department})
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-amber-200">
                      <button
                        type="button"
                        onClick={() => setEditingEmployee(null)}
                        className="px-4 py-2 rounded-xl bg-white border border-gray-200 hover:bg-gray-100 text-xs font-bold text-gray-700 transition-all"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-all shadow-sm active:scale-95 flex items-center gap-1.5"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>Save &amp; Update Credentials</span>
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* TABLE CONTROLS BAR */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-gray-700" />
                  <span className="text-xs font-bold text-gray-800">
                    Registered Employee Credentials Directory ({employees.length} records)
                  </span>
                </div>

                {/* Search Bar */}
                <div className="relative w-full sm:w-64">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search name, email, ID, role..."
                    className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-[#272727] bg-white font-medium"
                  />
                </div>
              </div>

              {/* CREDENTIALS DATA TABLE (Single Line Properly Aligned Table) */}
              <div className="border border-gray-200 rounded-2xl overflow-hidden shadow-2xs bg-white">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs whitespace-nowrap">
                    <thead className="bg-[#FAFAFA] text-gray-600 font-bold border-b border-gray-200 text-xs">
                      <tr className="whitespace-nowrap">
                        <th className="px-4 py-3 whitespace-nowrap">Employee</th>
                        <th className="px-4 py-3 whitespace-nowrap">User ID</th>
                        <th className="px-4 py-3 whitespace-nowrap">Work Email</th>
                        <th className="px-4 py-3 whitespace-nowrap">Password</th>
                        <th className="px-4 py-3 whitespace-nowrap">Department</th>
                        <th className="px-4 py-3 whitespace-nowrap">Role &amp; Privilege</th>
                        <th className="px-3 py-3 text-center whitespace-nowrap">Session Switch</th>
                        <th className="px-4 py-3 text-right whitespace-nowrap">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 font-medium text-gray-700">
                      {filteredEmployees.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="px-4 py-8 text-center text-gray-400">
                            No employee credentials found matching "{searchQuery}".
                          </td>
                        </tr>
                      ) : (
                        filteredEmployees.map((emp) => {
                          const roleObj = ROLES[emp.role];
                          const defaultPass = emp.password || 'Sieme@123';
                          const isCopied = copiedKey === emp.id;
                          const isPasswordShown = !!showPasswordMap[emp.id];
                          const isConfirming = deleteConfirmId === emp.id;
                          const isSelf = currentEmployee?.id === emp.id || currentEmployee?.code === emp.id;

                          return (
                            <tr key={emp.id} className="hover:bg-gray-50/70 transition-colors whitespace-nowrap">
                              {/* 1. Employee Name & Badge */}
                              <td className="px-4 py-3 whitespace-nowrap align-middle">
                                <div className="flex items-center gap-2">
                                  <div className="w-7 h-7 rounded-full bg-gray-100 text-gray-700 font-bold text-[10px] flex items-center justify-center flex-shrink-0">
                                    {emp.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()}
                                  </div>
                                  <span className="font-bold text-gray-900">{emp.name}</span>
                                  {isSelf && (
                                    <span className="text-[9px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.2 rounded">
                                      You
                                    </span>
                                  )}
                                </div>
                              </td>

                              {/* 2. User ID */}
                              <td className="px-4 py-3 whitespace-nowrap align-middle">
                                <span className="font-mono text-gray-700 bg-gray-100 px-2 py-0.5 rounded border border-gray-200 text-[11px] font-semibold">
                                  {emp.id || emp.code}
                                </span>
                              </td>

                              {/* 3. Work Email */}
                              <td className="px-4 py-3 font-mono text-gray-700 whitespace-nowrap align-middle">
                                {emp.email}
                              </td>

                              {/* 4. Password with View Toggle */}
                              <td className="px-4 py-3 whitespace-nowrap align-middle">
                                <div className="inline-flex items-center gap-1.5 bg-gray-50 border border-gray-200 px-2 py-0.5 rounded-lg">
                                  <span className="font-mono text-[11px] font-semibold text-gray-800">
                                    {isPasswordShown ? defaultPass : '••••••••'}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => togglePasswordVisibility(emp.id)}
                                    className="text-gray-400 hover:text-gray-700 transition-colors cursor-pointer"
                                    title={isPasswordShown ? "Hide password" : "Show password"}
                                  >
                                    {isPasswordShown ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                                  </button>
                                </div>
                              </td>

                              {/* 5. Department */}
                              <td className="px-4 py-3 whitespace-nowrap align-middle">
                                <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[10px] font-semibold border border-blue-100">
                                  {roleObj?.department || emp.department}
                                </span>
                              </td>

                              {/* 6. Role & Privilege */}
                              <td className="px-4 py-3 whitespace-nowrap align-middle">
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                                  roleObj?.isManager 
                                    ? 'bg-purple-50 text-purple-700 border border-purple-200' 
                                    : 'bg-amber-50 text-amber-700 border border-amber-200'
                                }`}>
                                  {roleObj?.name || emp.role}
                                </span>
                              </td>

                              {/* 7. Session Switch */}
                              <td className="px-3 py-3 text-center whitespace-nowrap align-middle">
                                <button
                                  type="button"
                                  onClick={() => {
                                    simulateRole(emp.role, emp);
                                    setMessage({ type: 'success', text: `Switched session to ${emp.name} (${roleObj?.name || emp.role})` });
                                    navigate(getRoleDefaultRoute(emp.role));
                                    if (onClose) onClose();
                                  }}
                                  className={`px-2.5 py-1 rounded-lg text-[10.5px] font-bold inline-flex items-center gap-1 transition-all cursor-pointer ${
                                    isSelf
                                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                      : 'bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 shadow-2xs'
                                  }`}
                                  title={isSelf ? "Active User" : `Switch session to ${emp.name}`}
                                >
                                  <UserCheck className="w-3 h-3" />
                                  <span>{isSelf ? 'Active' : 'Switch'}</span>
                                </button>
                              </td>

                              {/* 8. Actions: Copy, Edit, Delete */}
                              <td className="px-4 py-3 text-right whitespace-nowrap align-middle">
                                {isConfirming ? (
                                  <div className="inline-flex items-center gap-1 bg-rose-50 border border-rose-300 px-2 py-1 rounded-lg">
                                    <span className="text-[10px] text-rose-800 font-bold">Delete?</span>
                                    <button
                                      onClick={() => handleDeleteEmployee(emp.id, emp.name)}
                                      className="px-2 py-0.5 rounded bg-rose-600 text-white text-[10px] font-bold hover:bg-rose-700 cursor-pointer"
                                    >
                                      Confirm
                                    </button>
                                    <button
                                      onClick={() => setDeleteConfirmId(null)}
                                      className="text-gray-400 hover:text-black text-xs px-1 cursor-pointer"
                                    >
                                      ✕
                                    </button>
                                  </div>
                                ) : (
                                  <div className="inline-flex items-center gap-1">
                                    {/* Copy All Credentials */}
                                    <button
                                      onClick={() => handleCopyAll({ ...emp, password: defaultPass, roleName: roleObj?.name })}
                                      className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-black transition-colors cursor-pointer"
                                      title="Copy Login Credentials"
                                    >
                                      {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                                    </button>

                                    {/* Edit Credentials */}
                                    <button
                                      onClick={() => handleStartEdit(emp)}
                                      className="p-1.5 rounded-lg hover:bg-amber-50 text-gray-500 hover:text-amber-700 transition-colors cursor-pointer"
                                      title={`Edit ${emp.name} credentials`}
                                    >
                                      <Edit3 className="w-3.5 h-3.5" />
                                    </button>

                                    {/* Delete Credentials */}
                                    {!isSelf && (
                                      <button
                                        onClick={() => setDeleteConfirmId(emp.id)}
                                        className="p-1.5 rounded-lg hover:bg-rose-50 text-gray-400 hover:text-rose-600 transition-colors cursor-pointer"
                                        title={`Delete ${emp.name}`}
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    )}
                                  </div>
                                )}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* TAB 3: LOGIN & LOGOUT SESSION AUDIT TRACKING */}
          {tab === 'audit' && (
            <div className="space-y-4 animate-in fade-in duration-200">
              
              {/* Top Shift & Session Telemetry Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-2xl bg-gradient-to-r from-emerald-50 to-white border border-emerald-100 flex items-center justify-between shadow-2xs">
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

                <div className="p-3.5 rounded-2xl bg-white border border-gray-200 flex items-center justify-between shadow-2xs">
                  <div>
                    <div className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Today's Shift Logins</div>
                    <div className="text-xl font-black text-gray-900 mt-0.5">{sessionHistoryRecords.length} Sign-Ins</div>
                  </div>
                  <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center font-bold">
                    <UserCheck className="w-4 h-4 text-blue-600" />
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-white border border-gray-200 flex items-center justify-between shadow-2xs">
                  <div>
                    <div className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Avg Session Time</div>
                    <div className="text-xl font-black text-gray-900 mt-0.5">5h 12m</div>
                  </div>
                  <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center font-bold">
                    <Clock className="w-4 h-4 text-purple-600" />
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-white border border-gray-200 flex items-center justify-between shadow-2xs">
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
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 bg-[#FAFAFA] rounded-2xl border border-gray-200/80">
                <div className="flex items-center gap-2 flex-1">
                  <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search user, ID, email, or role..."
                      value={sessionSearchQuery}
                      onChange={(e) => setSessionSearchQuery(e.target.value)}
                      className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-[#272727] bg-white font-medium"
                    />
                  </div>

                  <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-gray-200">
                    {[
                      { id: 'ALL', label: 'All Sessions' },
                      { id: 'ACTIVE', label: 'Active Now' },
                      { id: 'LOGGED_OUT', label: 'Signed Out' }
                    ].map((tabBtn) => (
                      <button
                        key={tabBtn.id}
                        type="button"
                        onClick={() => setSessionStatusFilter(tabBtn.id)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                          sessionStatusFilter === tabBtn.id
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
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-gray-50 border border-gray-200 text-gray-700 text-xs font-bold transition-all cursor-pointer shadow-2xs"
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
                                <div className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 ${
                                  isActive ? 'bg-[#E85A2D] text-white shadow-2xs' : 'bg-gray-100 text-gray-700'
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
                              <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                                isActive 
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
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 border-t border-gray-100 bg-[#FAFAFA] flex items-center justify-between text-xs">
          <span className="text-[11px] text-gray-400">
            Sieme Bee · Zero-trust corporate identity governance
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-[#272727] text-white font-bold hover:bg-black transition-all shadow-xs"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
