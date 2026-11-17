import React, { useState } from 'react';
import { 
  Shield, 
  Users, 
  Cpu, 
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
  Check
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
  
  // Aggregate real-time ERP data
  const items = useErpStore((s) => s.items);
  const boms = useErpStore((s) => s.boms);
  const vendors = useErpStore((s) => s.vendors);
  const purchaseOrders = useErpStore((s) => s.purchaseOrders);
  const grns = useErpStore((s) => s.grns);
  const qcInspections = useErpStore((s) => s.qcInspections);
  const manufacturingOrders = useErpStore((s) => s.manufacturingOrders);
  const assemblies = useErpStore((s) => s.assemblies);
  const salesOrders = useErpStore((s) => s.salesOrders);
  const employees = useErpStore((s) => s.employees);
  const registerEmployee = useErpStore((s) => s.registerEmployee);
  const deleteEmployee = useErpStore((s) => s.deleteEmployee);
  const updateEmployee = useErpStore((s) => s.updateEmployee);

  const [activeTab, setActiveTab] = useState(externalTab || initialTab || 'overview'); // 'overview' | 'users'
  const [searchTerm, setSearchTerm] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [showPasswordMap, setShowPasswordMap] = useState({});
  const [copiedEmpId, setCopiedEmpId] = useState(null);

  const togglePasswordVisibility = (id) => {
    setShowPasswordMap(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopyCredentials = (emp) => {
    const text = `User: ${emp.email}\nPass: ${emp.password || 'Sieme@123'}\nRole: ${emp.role}`;
    navigator.clipboard.writeText(text);
    setCopiedEmpId(emp.id);
    setTimeout(() => setCopiedEmpId(null), 2000);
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
  const pendingItems = items.filter((i) => i.status === 'PENDING_APPROVAL');
  const pendingVendors = vendors.filter((v) => v.status === 'PENDING_APPROVAL');
  const pendingPOs = purchaseOrders.filter((p) => p.status === 'PENDING_APPROVAL');
  const pendingQC = qcInspections.filter((q) => q.status === 'QC_PENDING');
  const totalPending = pendingItems.length + pendingVendors.length + pendingPOs.length + pendingQC.length;

  const totalPOValue = purchaseOrders.reduce((acc, p) => acc + (p.totalAmount || 0), 0);

  // Available roles for assignment by Admin (Excluding SUPER_ADMIN developer role)
  const assignableRoles = Object.entries(ROLES).filter(([key]) => key !== 'SUPER_ADMIN');

  const handleCreateUser = (e) => {
    e.preventDefault();
    setFeedback(null);

    if (!newUser.name.trim() || !newUser.email.trim() || !newUser.password.trim()) {
      setFeedback({ type: 'error', text: 'Name, email, and password are required.' });
      return;
    }

    try {
      const selectedRoleObj = ROLES[newUser.role];
      const created = registerEmployee({
        name: newUser.name.trim(),
        email: newUser.email.trim(),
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
            <div className="w-14 h-14 rounded-2xl bg-[#272727] text-white flex items-center justify-center flex-shrink-0 font-bold text-lg">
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
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                activeTab === 'overview'
                  ? 'bg-[#272727] text-white shadow-sm'
                  : 'text-[#555] hover:text-[#1F1F1F]'
              }`}
            >
              Operations Overview
            </button>
            <button
              onClick={() => setActiveTab('users')}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                activeTab === 'users'
                  ? 'bg-[#272727] text-white shadow-sm'
                  : 'text-[#555] hover:text-[#1F1F1F]'
              }`}
            >
              Users & Credentials ({employees.length})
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
            <button onClick={() => setFeedback(null)} className="text-gray-400 hover:text-gray-600 font-bold">
              ✕
            </button>
          </div>
        )}

        {/* ================= TAB 1: OPERATIONS OVERVIEW ================= */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-[24px] border border-[#EBEBEB] p-5 shadow-finsera">
                <div className="flex items-center justify-between text-[#888888]">
                  <span className="text-xs font-semibold">Engineering Items</span>
                  <Cpu className="w-4 h-4 text-blue-500" />
                </div>
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="text-2xl font-bold text-[#1F1F1F]">{items.length}</span>
                  <span className="text-[11px] text-amber-600 font-medium">{pendingItems.length} awaiting approval</span>
                </div>
                <p className="text-[11px] text-[#888888] mt-1">{boms.length} active BOM structures</p>
              </div>

              <div className="bg-white rounded-[24px] border border-[#EBEBEB] p-5 shadow-finsera">
                <div className="flex items-center justify-between text-[#888888]">
                  <span className="text-xs font-semibold">Procurement</span>
                  <ShoppingCart className="w-4 h-4 text-emerald-500" />
                </div>
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="text-2xl font-bold text-[#1F1F1F]">₹{totalPOValue.toLocaleString()}</span>
                  <span className="text-[11px] text-emerald-600 font-medium">{purchaseOrders.length} orders</span>
                </div>
                <p className="text-[11px] text-[#888888] mt-1">{vendors.length} registered vendors ({pendingVendors.length} pending)</p>
              </div>

              <div className="bg-white rounded-[24px] border border-[#EBEBEB] p-5 shadow-finsera">
                <div className="flex items-center justify-between text-[#888888]">
                  <span className="text-xs font-semibold">Quality & Inward</span>
                  <ShieldCheck className="w-4 h-4 text-purple-500" />
                </div>
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="text-2xl font-bold text-[#1F1F1F]">{qcInspections.length}</span>
                  <span className="text-[11px] text-purple-600 font-medium">checks completed</span>
                </div>
                <p className="text-[11px] text-[#888888] mt-1">{grns.length} GRNs logged in stores</p>
              </div>

              <div className="bg-white rounded-[24px] border border-[#EBEBEB] p-5 shadow-finsera">
                <div className="flex items-center justify-between text-[#888888]">
                  <span className="text-xs font-semibold">Production & FG</span>
                  <Factory className="w-4 h-4 text-orange-500" />
                </div>
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="text-2xl font-bold text-[#1F1F1F]">{manufacturingOrders.length}</span>
                  <span className="text-[11px] text-orange-600 font-medium">MOs</span>
                </div>
                <p className="text-[11px] text-[#888888] mt-1">{assemblies.length} completed pump units</p>
              </div>
            </div>

            {/* Maker-Checker Pending Queue */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-base font-bold text-[#1F1F1F]">Maker-Checker Approval Pipeline</h2>
                    <p className="text-xs text-[#888888]">Worker/Creator submitted data requiring departmental Manager sign-off</p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-[#272727] text-white text-xs font-bold">
                    {totalPending} Pending
                  </span>
                </div>

                {totalPending === 0 ? (
                  <EmptyState
                    icon={CheckCircle2}
                    title="All Clean — Zero Pending Approvals"
                    description="All items, vendors, and orders have been reviewed and approved by respective managers."
                  />
                ) : (
                  <div className="space-y-3">
                    {pendingItems.map((item) => (
                      <div key={item.id} className="flex items-center justify-between p-3.5 rounded-2xl border border-gray-100 bg-[#FAFAFA]">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs">
                            ITM
                          </div>
                          <div>
                            <p className="text-xs font-bold text-[#1F1F1F]">{item.code} — {item.name}</p>
                            <p className="text-[10px] text-[#888888]">Creator: {item.createdBy || 'Engineering Creator'}</p>
                          </div>
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-yellow-50 text-yellow-800 text-[10px] font-semibold border border-yellow-200">
                          Engineering Manager Approval Required
                        </span>
                      </div>
                    ))}

                    {pendingVendors.map((vendor) => (
                      <div key={vendor.id} className="flex items-center justify-between p-3.5 rounded-2xl border border-gray-100 bg-[#FAFAFA]">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xs">
                            VND
                          </div>
                          <div>
                            <p className="text-xs font-bold text-[#1F1F1F]">{vendor.code} — {vendor.name}</p>
                            <p className="text-[10px] text-[#888888]">Creator: {vendor.createdBy || 'Purchase Creator'}</p>
                          </div>
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-yellow-50 text-yellow-800 text-[10px] font-semibold border border-yellow-200">
                          Purchase Manager Approval Required
                        </span>
                      </div>
                    ))}

                    {pendingPOs.map((po) => (
                      <div key={po.id} className="flex items-center justify-between p-3.5 rounded-2xl border border-gray-100 bg-[#FAFAFA]">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold text-xs">
                            PO
                          </div>
                          <div>
                            <p className="text-xs font-bold text-[#1F1F1F]">{po.poNumber} — {po.vendorName}</p>
                            <p className="text-[10px] text-[#888888]">Qty: {po.quantity} {po.uom} | Total: ₹{po.totalAmount}</p>
                          </div>
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-yellow-50 text-yellow-800 text-[10px] font-semibold border border-yellow-200">
                          Purchase Order Sign-off Required
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Department Workspaces */}
              <div className="bg-white rounded-[28px] border border-[#EBEBEB] p-6 shadow-finsera space-y-4">
                <h2 className="text-base font-bold text-[#1F1F1F]">System Workspaces</h2>
                <p className="text-xs text-[#888888]">Real-time operational distribution across Sieme Korva modules</p>

                <div className="space-y-2.5">
                  {[
                    { name: 'Engineering', count: `${items.length} Items`, icon: Cpu, color: 'text-blue-600 bg-blue-50' },
                    { name: 'Purchase', count: `${purchaseOrders.length} POs`, icon: ShoppingCart, color: 'text-emerald-600 bg-emerald-50' },
                    { name: 'Stores & Inward', count: `${grns.length} GRNs`, icon: Boxes, color: 'text-amber-600 bg-amber-50' },
                    { name: 'Quality Control', count: `${qcInspections.length} Checks`, icon: ShieldCheck, color: 'text-purple-600 bg-purple-50' },
                    { name: 'Production', count: `${manufacturingOrders.length} MOs`, icon: Factory, color: 'text-indigo-600 bg-indigo-50' },
                    { name: 'Sales & FG', count: `${salesOrders.length} Orders`, icon: Send, color: 'text-rose-600 bg-rose-50' }
                  ].map((ws) => (
                    <div key={ws.name} className="flex items-center justify-between p-3 rounded-2xl border border-[#EBEBEB]">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-xl ${ws.color} flex items-center justify-center`}>
                          <ws.icon className="w-4 h-4" />
                        </div>
                        <span className="text-xs font-bold text-[#1F1F1F]">{ws.name}</span>
                      </div>
                      <span className="text-xs font-semibold text-[#888888]">{ws.count}</span>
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
                  <label className="block text-xs font-bold text-[#272727] mb-1">Corporate Email / User ID</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#888888]" />
                    <input
                      type="email"
                      value={newUser.email}
                      onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                      placeholder="ramesh@sieme.com"
                      className="w-full pl-10 pr-3 py-2.5 rounded-2xl border border-[#EBEBEB] bg-[#FAFAFA] text-xs text-[#1F1F1F] focus:outline-none focus:ring-2 focus:ring-[#272727]"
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
                  className="w-full py-3 rounded-full bg-[#272727] text-white text-xs font-bold hover:bg-[#1a1a1a] transition-all shadow-md mt-2"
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

                {/* Search */}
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
              </div>

              {filteredEmployees.length === 0 ? (
                <EmptyState
                  icon={Users}
                  title="No Employees Found"
                  description="Use the left panel to provision the first employee credentials for your organization."
                />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#EBEBEB] text-[10px] font-bold text-[#888888] uppercase tracking-wider">
                        <th className="py-2.5 px-3">Employee</th>
                        <th className="py-2.5 px-3">Email / Login ID</th>
                        <th className="py-2.5 px-3">Role & Dept</th>
                        <th className="py-2.5 px-3">Password</th>
                        <th className="py-2.5 px-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F4F4F4] text-xs">
                      {filteredEmployees.map((emp) => {
                        const roleObj = ROLES[emp.role];
                        return (
                          <tr key={emp.id} className="hover:bg-[#FAFAFA] transition-colors">
                            <td className="py-3 px-3">
                              <div className="flex items-center gap-2">
                                <div className="w-7 h-7 rounded-full bg-[#272727] text-white flex items-center justify-center font-bold text-[10px]">
                                  {emp.name.slice(0, 2).toUpperCase()}
                                </div>
                                <div>
                                  <p className="font-bold text-[#1F1F1F]">{emp.name}</p>
                                  <p className="text-[10.5px] text-[#888888]">{emp.code || emp.id}</p>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-3 font-mono text-[#444] text-[11px]">
                              {emp.email}
                            </td>
                            <td className="py-3 px-3">
                              <span className="inline-block px-2.5 py-0.5 rounded-full bg-gray-100 text-[#272727] text-[10px] font-semibold">
                                {roleObj?.name || emp.role}
                              </span>
                              <p className="text-[10px] text-[#888888] mt-0.5">{emp.department}</p>
                            </td>
                            <td className="py-3 px-3 font-mono text-[11px] text-gray-700 whitespace-nowrap">
                              <div className="flex items-center gap-1.5">
                                <span>{showPasswordMap[emp.id] ? (emp.password || 'Sieme@123') : '••••••••'}</span>
                                <button
                                  type="button"
                                  onClick={() => togglePasswordVisibility(emp.id)}
                                  className="text-gray-400 hover:text-gray-600 p-0.5"
                                  title={showPasswordMap[emp.id] ? "Hide Password" : "Show Password"}
                                >
                                  {showPasswordMap[emp.id] ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                                </button>
                              </div>
                            </td>
                            <td className="py-3 px-3 text-right whitespace-nowrap">
                              <div className="flex items-center justify-end gap-1">
                                <button
                                  type="button"
                                  onClick={() => handleCopyCredentials(emp)}
                                  className="p-1.5 rounded-md text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
                                  title="Copy Login Credentials"
                                >
                                  {copiedEmpId === emp.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                                </button>

                                {emp.role !== 'SUPER_ADMIN' && emp.id !== 'EMP-001' && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (window.confirm(`Are you sure you want to revoke credentials for ${emp.name}?`)) {
                                        deleteEmployee(emp.id);
                                        setFeedback({ type: 'success', text: `Credentials for ${emp.name} revoked successfully.` });
                                      }
                                    }}
                                    className="p-1.5 rounded-md text-gray-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                                    title="Revoke / Delete Credentials"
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

      </div>
    </div>
  );
};
