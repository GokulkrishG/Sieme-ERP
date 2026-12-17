import React, { useState } from 'react';
import { X, User, Mail, Key, Briefcase, Plus, Check, Copy, CheckCircle2, Lock } from 'lucide-react';
import { useErpStore } from '../../store/useErpStore';
import { ROLES } from '../../types/roles';

export const RegisterEmployeeModal = ({ isOpen, onClose }) => {
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regRole, setRegRole] = useState('ENGINEERING_STAFF');
  const [regPassword, setRegPassword] = useState('Sieme@123');
  const [message, setMessage] = useState(null);
  const [createdCredentials, setCreatedCredentials] = useState(null);
  const [copied, setCopied] = useState(false);

  const activeRole = useErpStore((s) => s.activeRole);
  const employees = useErpStore((s) => s.employees || []);
  const registerEmployee = useErpStore((s) => s.registerEmployee);

  React.useEffect(() => {
    if (!isOpen) {
      setMessage(null);
      setCreatedCredentials(null);
      setCopied(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const isAdmin = activeRole === 'SUPER_ADMIN' || activeRole === 'ADMIN' || activeRole === 'CEO';
  const operationalRoles = Object.values(ROLES).filter((r) => r.id !== 'SUPER_ADMIN' && !r.deprecated);

  const normalizedInputEmail = regEmail.trim().toLowerCase();
  const duplicateExistingEmp = normalizedInputEmail
    ? employees.find((e) => (e.email || '').trim().toLowerCase() === normalizedInputEmail)
    : null;

  const handleCopy = (cred) => {
    const loginUrl = `${typeof window !== 'undefined' ? window.location.origin : ''}/login`;
    const text = `SIEME BEE CREDENTIALS\nName: ${cred.name}\nEmployee ID: ${cred.id}\nEmail: ${cred.email}\nPassword: ${cred.password}\nRole: ${cred.roleName}\nDepartment: ${cred.department}\nPortal: ${loginUrl}`;
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRegister = (e) => {
    e.preventDefault();
    if (!isAdmin) {
      setMessage({ type: 'error', text: 'Access denied: Only system administrators can register new employees.' });
      return;
    }

    if (!regName.trim() || !regEmail.trim() || !regPassword.trim()) {
      setMessage({ type: 'error', text: 'Full Name, Corporate Email, and Password are required.' });
      return;
    }

    if (duplicateExistingEmp) {
      setMessage({
        type: 'error',
        text: `Cannot register: Email "${regEmail.trim()}" is already assigned to ${duplicateExistingEmp.name} (${duplicateExistingEmp.id || duplicateExistingEmp.code}). Emails must be unique.`
      });
      return;
    }

    try {
      const roleInfo = ROLES[regRole];
      const cleanPass = regPassword.trim();
      const created = registerEmployee({
        name: regName.trim(),
        email: regEmail.trim(),
        role: regRole,
        department: roleInfo.department,
        password: cleanPass
      });

      const credObj = {
        id: created.id,
        name: created.name,
        email: created.email,
        roleId: regRole,
        roleName: roleInfo.name,
        department: roleInfo.department,
        password: cleanPass,
        timestamp: new Date().toLocaleTimeString('en-IN', { hour12: false })
      };

      setCreatedCredentials(credObj);
      setMessage({ type: 'success', text: `Provisioned ${created.name} (${roleInfo.name}) with ID ${created.id}!` });
      setRegName('');
      setRegEmail('');
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'Registration failed.' });
    }
  };

  return (
    <div onClick={onClose} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-backdrop overflow-y-auto">
      <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-[28px] border border-[#E0E0E0] shadow-2xl w-full max-w-lg overflow-hidden flex flex-col animate-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-[#FAFAFA]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#272727] text-white flex items-center justify-center font-bold text-xs shadow-xs">
              <Plus className="w-4 h-4 stroke-[2.5]" />
            </div>
            <div>
              <h3 className="font-bold text-base text-[#1F1F1F]">Register New Employee</h3>
              <p className="text-xs text-gray-500">Provision login credentials and Maker-Checker role</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white border border-gray-200 text-gray-400 hover:text-black flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Feedback Message */}
        {message && (
          <div className={`px-6 py-2.5 text-xs font-semibold flex items-center gap-2 ${
            message.type === 'error' ? 'bg-rose-50 text-rose-800 border-b border-rose-200' : 'bg-emerald-50 text-emerald-800 border-b border-emerald-200'
          }`}>
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            <span>{message.text}</span>
          </div>
        )}

        {/* Body */}
        <div className="p-6 space-y-4">
          
          {/* Prominent Created Credentials Box if just provisioned */}
          {createdCredentials && (
            <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 border-2 border-emerald-400 text-xs space-y-2">
              <div className="flex items-center justify-between pb-2 border-b border-emerald-200">
                <span className="font-bold text-emerald-900 uppercase tracking-wider text-[11px]">
                  Generated Login Credentials
                </span>
                <span className="font-mono text-[10px] text-emerald-700">{createdCredentials.timestamp}</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-gray-700">
                <div>
                  <span className="text-[10px] text-gray-500 block">Employee ID:</span>
                  <span className="font-mono font-bold text-gray-900">{createdCredentials.id}</span>
                </div>
                <div>
                  <span className="text-[10px] text-gray-500 block">Full Name:</span>
                  <span className="font-bold text-gray-900">{createdCredentials.name}</span>
                </div>
                <div>
                  <span className="text-[10px] text-gray-500 block">Login Email:</span>
                  <span className="font-mono font-semibold text-gray-900 truncate block">{createdCredentials.email}</span>
                </div>
                <div>
                  <span className="text-[10px] text-gray-500 block">Password:</span>
                  <span className="font-mono font-bold text-emerald-700">{createdCredentials.password}</span>
                </div>
              </div>
              <div className="pt-2 flex items-center justify-between">
                <span className="text-[10.5px] font-semibold text-gray-600">
                  {createdCredentials.roleName} ({createdCredentials.department})
                </span>
                <button
                  onClick={() => handleCopy(createdCredentials)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#272727] text-white text-[11px] font-bold hover:bg-black transition-all active:scale-95"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied!' : 'Copy Credentials'}</span>
                </button>
              </div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleRegister} className="space-y-3.5">
            <div>
              <label className="block text-xs font-bold text-[#272727] mb-1">Full Name</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="e.g. Anand V"
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#272727] bg-[#FAFAFA] font-medium"
                  required
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-[#272727]">Corporate Work Email</label>
                {duplicateExistingEmp && (
                  <span className="text-[10px] font-bold text-rose-600 animate-pulse">
                    ⚠ Email already taken by {duplicateExistingEmp.name}
                  </span>
                )}
              </div>
              <div className="relative">
                <Mail className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${duplicateExistingEmp ? 'text-rose-500' : 'text-gray-400'}`} />
                <input
                  type="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="anand@sieme.com"
                  className={`w-full pl-9 pr-3 py-2 rounded-xl border text-xs focus:outline-none transition-colors font-medium ${
                    duplicateExistingEmp
                      ? 'border-rose-400 bg-rose-50/50 text-rose-900 focus:ring-2 focus:ring-rose-500'
                      : 'border-gray-200 bg-[#FAFAFA] focus:ring-2 focus:ring-[#272727]'
                  }`}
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
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#272727] bg-[#FAFAFA] font-mono"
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
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#272727] bg-[#FAFAFA] font-medium"
                >
                  {operationalRoles.map((role) => (
                    <option key={role.id} value={role.id}>
                      {role.name} ({role.department})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-xs font-bold text-gray-700 transition-all"
              >
                Close
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#272727] text-white text-xs font-bold hover:bg-black transition-all shadow-sm active:scale-95 flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Provision Employee</span>
              </button>
            </div>
          </form>

        </div>

      </div>
    </div>
  );
};
