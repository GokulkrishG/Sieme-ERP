import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useErpStore } from '../../store/useErpStore';
import { getRoleDefaultRoute } from './RoleRedirect';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  X,
  Check,
  QrCode,
  TrendingUp,
  ShieldCheck,
  Sparkles,
  KeyRound,
  Shield
} from 'lucide-react';

export const LoginPage = () => {
  const navigate = useNavigate();
  const login = useErpStore((s) => s.login);

  // Form State
  const [codeOrEmail, setCodeOrEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [keepSignedIn, setKeepSignedIn] = useState(true);
  const [capsLockActive, setCapsLockActive] = useState(false);

  // Validation & UI State
  const [userFieldTouched, setUserFieldTouched] = useState(false);
  const [userFieldError, setUserFieldError] = useState('');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [demoDeptFilter, setDemoDeptFilter] = useState('ALL');

  // Comprehensive Demo Credentials Roster for Every Module
  const DEMO_CREDENTIALS = [
    { title: 'Operations Admin', email: 'admin@sieme.com', pass: 'Sieme@123', role: 'Administrator', dept: 'ADMIN', badge: 'Primary' },
    { title: 'Developer Admin', email: 'siemeerp@gmail.com', pass: 'SiemeErp@korva', role: 'Super Administrator', dept: 'ADMIN', badge: 'Root' },
    { title: 'Production Manager', email: 'arun.prod@sieme.com', pass: 'Sieme@123', role: 'MO Approvals & Schedule', dept: 'PRODUCTION', badge: 'Manager' },
    { title: 'Production Operator', email: 'manoj.prod@sieme.com', pass: 'Sieme@123', role: 'Barcodes & Loading', dept: 'PRODUCTION', badge: 'Operator' },
    { title: 'Purchase Manager', email: 'priya.purchase@sieme.com', pass: 'Sieme@123', role: 'PR & PO Sign-off', dept: 'PROCUREMENT', badge: 'Manager' },
    { title: 'Purchase Staff', email: 'anand.purchase@sieme.com', pass: 'Sieme@123', role: 'Drafts PR & PO', dept: 'PROCUREMENT', badge: 'Procurement' },
    { title: 'Stores Manager', email: 'raghav.stores@sieme.com', pass: 'Sieme@123', role: 'Inventory & Racks', dept: 'STORES', badge: 'Manager' },
    { title: 'Stores Inward', email: 'karthik.stores@sieme.com', pass: 'Sieme@123', role: 'GRN & Barcode Print', dept: 'STORES', badge: 'Inward' },
    { title: 'IQC Inspector', email: 'suresh.qc@sieme.com', pass: 'Sieme@123', role: 'Inward Quality Inspections & OKST Releases', dept: 'QUALITY', badge: 'IQC' },
    { title: 'Engineering Manager', email: 'vikram.m@sieme.com', pass: 'Sieme@123', role: 'Item & BOM Sign-off', dept: 'ENGINEERING', badge: 'Technical' },
    { title: 'Engineering Staff', email: 'rajesh.eng@sieme.com', pass: 'Sieme@123', role: 'Drafts Item & BOM', dept: 'ENGINEERING', badge: 'Design' },
    { title: 'Sales Manager', email: 'sanjay.sales@sieme.com', pass: 'Sieme@123', role: 'Customer Orders & Invoices', dept: 'SALES', badge: 'Manager' },
    { title: 'Sales Staff', email: 'ananya.sales@sieme.com', pass: 'Sieme@123', role: 'Quotation & Order Entry', dept: 'SALES', badge: 'Sales' },
    { title: 'Dispatch Manager', email: 'murugan.dispatch@sieme.com', pass: 'Sieme@123', role: 'DC & Gatepass Sign-off', dept: 'DISPATCH', badge: 'Manager' },
    { title: 'Dispatch Staff', email: 'dinesh.fg@sieme.com', pass: 'Sieme@123', role: 'Packing & Shipment DC', dept: 'DISPATCH', badge: 'Logistics' },
    { title: 'Assembly Operator', email: 'venkat.assembly@sieme.com', pass: 'Sieme@123', role: 'Pump Assembly & Tests', dept: 'PRODUCTION', badge: 'Assembly' },
    { title: 'Job Work Manager', email: 'subbu.jw@sieme.com', pass: 'Sieme@123', role: 'Subcontracting & DCs', dept: 'PROCUREMENT', badge: 'Subcon' }
  ];

  const filteredDemoCredentials = DEMO_CREDENTIALS.filter(c => demoDeptFilter === 'ALL' || c.dept === demoDeptFilter);

  // Quick fill helper
  const handleQuickFill = (email, pass) => {
    setCodeOrEmail(email);
    setPassword(pass);
    setUserFieldError('');
    setFormError('');
  };

  // Validate User ID / Email on blur
  const validateUserField = (value) => {
    const val = value.trim();
    if (!val) {
      setUserFieldError('User ID or work email is required.');
      return false;
    }
    if (val.includes('@')) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(val)) {
        setUserFieldError('Enter a valid work email address.');
        return false;
      }
    } else {
      if (val.length < 3) {
        setUserFieldError('Enter a valid employee ID (minimum 3 characters).');
        return false;
      }
    }
    setUserFieldError('');
    return true;
  };

  const handleUserBlur = () => {
    setUserFieldTouched(true);
    validateUserField(codeOrEmail);
  };

  const handleKeyDown = (e) => {
    if (e.getModifierState && e.getModifierState('CapsLock')) {
      setCapsLockActive(true);
    } else {
      setCapsLockActive(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setFormError('');

    const isUserValid = validateUserField(codeOrEmail);
    if (!isUserValid) {
      setUserFieldTouched(true);
      setShakeKey((prev) => prev + 1);
      return;
    }

    if (!password) {
      setFormError('Please enter your account password.');
      setShakeKey((prev) => prev + 1);
      return;
    }

    setIsSubmitting(true);
    await new Promise((r) => setTimeout(r, 400));

    const result = login(codeOrEmail.trim(), password);

    if (result.success) {
      setIsSuccess(true);
      setTimeout(() => {
        const dest = getRoleDefaultRoute(result.employee?.role);
        navigate(dest);
      }, 500);
    } else {
      setIsSubmitting(false);
      setFormError(result.error || 'Authentication failed. Please verify credentials.');
      setShakeKey((prev) => prev + 1);
    }
  };

  const isUserValid = userFieldTouched && !userFieldError && codeOrEmail.trim().length > 0;

  return (
    <div className="min-h-screen bg-[#F0F2F6] flex flex-col lg:flex-row relative overflow-hidden font-sans">
      
      {/* ============================================================== */}
      {/* LEFT PANEL: IMPRESSIVE ENTERPRISE SIGN-IN CARD                */}
      {/* ============================================================== */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center items-center px-6 sm:px-12 lg:px-16 py-10 relative z-10">
        
        {/* Soft Ambient Mesh Glows behind left card */}
        <div 
          aria-hidden="true"
          className="absolute w-[500px] h-[500px] rounded-full bg-gradient-to-tr from-orange-200/40 via-red-100/30 to-blue-200/40 blur-3xl -z-10 pointer-events-none"
        />
        <div 
          aria-hidden="true"
          className="absolute w-[350px] h-[350px] rounded-full bg-gradient-to-bl from-purple-200/30 via-pink-100/20 to-teal-100/30 blur-2xl -z-10 pointer-events-none translate-y-24"
        />

        {/* Form Container Card */}
        <div 
          key={shakeKey}
          className={`max-w-[460px] w-full bg-white/95 backdrop-blur-2xl rounded-[32px] border border-white/80 p-8 sm:p-10 shadow-[0_20px_70px_rgba(0,0,0,0.06),0_1px_3px_rgba(0,0,0,0.04)] transition-all relative ${
            shakeKey > 0 ? 'animate-shake' : ''
          }`}
        >
          {/* Top Subtle Gradient Accent Line */}
          <div className="absolute top-0 inset-x-8 h-1 bg-gradient-to-r from-[#F4442E] via-[#FF8A00] to-[#0066FF] rounded-b-full" />

          {/* Brand Logo & Name */}
          <div className="flex items-center justify-between gap-3 mb-6">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#1F1F1F] to-[#383838] flex items-center justify-center shadow-md ring-4 ring-black/5">
                <span className="text-white font-black text-base tracking-wider">SK</span>
              </div>
              <div>
                <h1 className="text-lg font-extrabold text-[#1F1F1F] tracking-tight leading-none">Sieme Korva ERP</h1>
                <p className="text-[11px] text-[#718096] font-medium tracking-wide mt-1">Enterprise Cloud Operating System</p>
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-200 shadow-2xs">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              v2.0-PROD
            </span>
          </div>

          {/* Quick Credential Fill Helper Chips (Clean Aligned 2-Column Cards) */}
          <div className="mb-6 p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3 shadow-2xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/60 pb-2.5">
              <span className="flex items-center gap-2 text-xs font-bold text-slate-800">
                <KeyRound className="w-4 h-4 text-[#2563EB]" />
                <span>Demo Credentials (Click to Auto-Fill)</span>
              </span>
              
              {/* Department Selector Filter Pills */}
              <div className="flex items-center gap-1.5 flex-wrap">
                {[
                  { id: 'ALL', label: 'All' },
                  { id: 'ADMIN', label: 'Admin' },
                  { id: 'PRODUCTION', label: 'Prod' },
                  { id: 'PROCUREMENT', label: 'Purchase' },
                  { id: 'STORES', label: 'Stores' },
                  { id: 'QUALITY', label: 'IQC' },
                  { id: 'ENGINEERING', label: 'Eng' },
                  { id: 'SALES', label: 'Sales' },
                  { id: 'DISPATCH', label: 'Dispatch' }
                ].map(dept => (
                  <button
                    key={dept.id}
                    type="button"
                    onClick={() => setDemoDeptFilter(dept.id)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                      demoDeptFilter === dept.id
                        ? 'bg-[#2563EB] text-white shadow-xs'
                        : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {dept.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[190px] overflow-y-auto pr-1">
              {filteredDemoCredentials.map((cred) => (
                <button
                  key={cred.email}
                  type="button"
                  onClick={() => handleQuickFill(cred.email, cred.pass)}
                  className="p-2.5 rounded-xl bg-white border border-slate-200/80 hover:border-blue-500 hover:bg-blue-50/50 text-left transition-all active:scale-[0.98] group shadow-2xs flex flex-col justify-between cursor-pointer"
                  title={`Click to auto-fill ${cred.title} credentials`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-xs font-bold text-slate-900 group-hover:text-blue-700 truncate">
                      {cred.title}
                    </span>
                    <span className="text-[9px] font-bold text-blue-700 bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded-md shrink-0">
                      {cred.badge}
                    </span>
                  </div>
                  <span className="text-[10.5px] text-slate-600 font-mono truncate mt-1 block">
                    {cred.email}
                  </span>
                  <div className="flex items-center justify-between text-[9.5px] text-slate-500 font-mono mt-1 pt-1 border-t border-slate-100">
                    <span className="font-semibold text-slate-700">Pass: {cred.pass}</span>
                    <span className="text-[9px] text-slate-500 font-sans uppercase font-bold tracking-tight">{cred.dept}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Headline */}
          <div className="mb-5">
            <h2 className="text-2xl font-extrabold text-[#1F1F1F] tracking-tight">Sign In to Workspace</h2>
            <p className="text-xs text-[#718096] mt-1 leading-relaxed">
              Enter your corporate login credentials to access your designated workspace.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleLogin} noValidate className="space-y-4">
            
            {/* Global Error Notice */}
            {formError && (
              <div 
                role="alert" 
                aria-live="polite" 
                className="flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-rose-50 border border-rose-100 text-rose-800 text-xs font-semibold animate-in fade-in duration-200"
              >
                <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {/* Field 1: User ID or Work Email */}
            <div>
              <label 
                htmlFor="user-id-input" 
                className="block text-xs font-bold text-[#272727] mb-1.5"
              >
                User ID or Work Email
              </label>

              <div className="relative">
                <Mail 
                  className={`absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors duration-150 ${
                    userFieldError ? 'text-rose-500' : isUserValid ? 'text-emerald-600' : 'text-[#888888]'
                  }`} 
                />
                <input
                  id="user-id-input"
                  name="username"
                  type="text"
                  autoComplete="username"
                  inputMode="email"
                  autoCapitalize="off"
                  autoCorrect="off"
                  spellCheck="false"
                  value={codeOrEmail}
                  onChange={(e) => {
                    setCodeOrEmail(e.target.value);
                    if (userFieldError) setUserFieldError('');
                  }}
                  onBlur={handleUserBlur}
                  placeholder="employee@sieme.com or EMP-001"
                  className={`w-full pl-11 pr-10 py-3 rounded-full border text-xs text-[#1F1F1F] placeholder:text-[#BBBBBB] bg-white transition-all duration-150 font-medium focus:outline-none focus:ring-4 ${
                    userFieldError
                      ? 'border-rose-400 focus:ring-rose-100 focus:border-rose-500'
                      : isUserValid
                      ? 'border-emerald-300 focus:ring-emerald-50 focus:border-emerald-500'
                      : 'border-[#E0E0E0] focus:ring-[#272727]/10 focus:border-[#272727]'
                  }`}
                  aria-invalid={!!userFieldError}
                  aria-describedby={userFieldError ? 'user-field-error' : undefined}
                />

                {isUserValid && (
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-emerald-50 flex items-center justify-center">
                    <Check className="w-3 h-3 text-emerald-600 stroke-[3]" />
                  </div>
                )}
              </div>

              {userFieldError && (
                <p id="user-field-error" aria-live="polite" className="text-[11px] text-rose-600 font-semibold mt-1.5 pl-3">
                  {userFieldError}
                </p>
              )}
            </div>

            {/* Field 2: Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label 
                  htmlFor="password-input" 
                  className="block text-xs font-bold text-[#272727]"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowForgotModal(true)}
                  className="text-xs font-semibold text-[#888888] hover:text-[#272727] transition-colors"
                >
                  Forgot?
                </button>
              </div>

              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#888888]" />
                <input
                  id="password-input"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Enter your password"
                  className="w-full pl-11 pr-11 py-3 rounded-full border border-[#E0E0E0] text-xs text-[#1F1F1F] placeholder:text-[#BBBBBB] bg-white transition-all duration-150 font-medium focus:outline-none focus:ring-4 focus:ring-[#272727]/10 focus:border-[#272727]"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  title={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#888888] hover:text-[#272727] transition-colors p-1"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {capsLockActive && (
                <p className="text-[11px] text-amber-700 font-medium mt-1.5 pl-3 flex items-center gap-1">
                  <span>Caps Lock is ON</span>
                </p>
              )}
            </div>

            {/* Remember Me Checkbox */}
            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={keepSignedIn}
                  onChange={(e) => setKeepSignedIn(e.target.checked)}
                  className="w-4 h-4 rounded text-[#272727] border-gray-300 focus:ring-black accent-[#272727]"
                />
                <span className="text-xs text-[#555555] font-medium">Keep me signed in</span>
              </label>
            </div>

            {/* Primary Action Button */}
            <button
              type="submit"
              disabled={isSubmitting || isSuccess}
              className={`w-full py-3.5 px-6 rounded-full font-bold text-xs tracking-wide text-white transition-all duration-200 flex items-center justify-center gap-2 shadow-md ${
                isSuccess
                  ? 'bg-emerald-600 shadow-emerald-200'
                  : 'bg-[#272727] hover:bg-[#1A1A1A] active:scale-[0.99] shadow-gray-300 hover:shadow-lg'
              }`}
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Verifying Credentials...</span>
                </>
              ) : isSuccess ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-white" />
                  <span>Authenticated — Redirecting...</span>
                </>
              ) : (
                <>
                  <span>Sign In to Workspace</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Security & Compliance Footer */}
          <div className="mt-6 pt-4 border-t border-[#F0F0F0] flex items-center justify-between text-[10px] text-gray-500 font-medium">
            <span className="flex items-center gap-1">
              <Shield className="w-3 h-3 text-emerald-600" />
              256-Bit Hardware Encryption
            </span>
            <span>ISO 9001:2015 Audited</span>
          </div>

        </div>

      </div>

      {/* ============================================================== */}
      {/* RIGHT PANEL: REVERTED CLEAN FINSERA BRAND PANEL                */}
      {/* ============================================================== */}
      <div className="w-full lg:w-1/2 relative overflow-hidden flex flex-col justify-between p-8 sm:p-12 lg:p-16 min-h-[480px] lg:min-h-screen bg-gradient-to-br from-[#FFE8DE] via-[#E8F8F0] to-[#EAE6F8]">
        
        {/* Top Header Pill */}
        <div className="relative z-10 flex items-center justify-between">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/75 backdrop-blur-md border border-white/80 shadow-xs text-xs font-bold text-[#272727]">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Sieme Korva Cloud ERP Suite</span>
          </div>
          <span className="text-xs font-semibold text-gray-600">Enterprise v2.0</span>
        </div>

        {/* Center Content */}
        <div className="relative z-10 my-auto py-8 max-w-xl">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extralight tracking-tight text-[#1F1F1F] leading-tight">
            One Unified Platform <br />
            <strong className="font-extrabold text-[#272727]">For Your Entire Enterprise.</strong>
          </h2>
          <p className="text-xs sm:text-sm text-[#555555] mt-3 leading-relaxed max-w-lg">
            End-to-end component traceability, maker-checker governance, and real-time plant analytics for modern precision manufacturing.
          </p>

          {/* 4 Feature Glass Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mt-8">
            {[
              {
                icon: ShieldCheck,
                title: 'Maker-Checker Governance',
                desc: 'Operators draft records; Managers review, approve, edit, and audit transactions.'
              },
              {
                icon: QrCode,
                title: 'Full Traceability',
                desc: 'Laser DPM 2D DataMatrix scanning tracks parts from raw ingot to dispatch.'
              },
              {
                icon: CheckCircle2,
                title: 'Strict Quality Hold',
                desc: 'Quarantine and Red Bin isolation prevents rejected parts from assembly.'
              },
              {
                icon: TrendingUp,
                title: 'Executive Intelligence',
                desc: 'Real-time PPV, inventory valuation, and shop floor throughput metrics.'
              }
            ].map((f, i) => {
              const Icon = f.icon;
              return (
                <div
                  key={i}
                  className="login-feature-card p-4 rounded-2xl bg-white/65 backdrop-blur-md border border-white/80 shadow-xs hover:bg-white/85 hover:-translate-y-1 hover:shadow-md transition-all duration-200"
                >
                  <div className="w-8 h-8 rounded-xl bg-white/90 text-[#272727] flex items-center justify-center shadow-2xs mb-2">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="text-xs font-bold text-[#1F1F1F]">{f.title}</h3>
                  <p className="text-[11px] text-[#666666] mt-0.5 leading-snug">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-10 text-[11px] text-[#777777] flex items-center justify-between pt-4 border-t border-white/40">
          <span>© 2026 Sieme Korva Technologies</span>
          <span>Enterprise Cloud Operating System</span>
        </div>

      </div>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-[28px] border border-[#E0E0E0] p-6 max-w-md w-full shadow-2xl relative">
            <button
              onClick={() => setShowForgotModal(false)}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <HelpCircle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#1F1F1F]">Password Recovery</h3>
                <p className="text-xs text-gray-500">Corporate credential policy</p>
              </div>
            </div>

            <p className="text-xs text-gray-600 leading-relaxed">
              In accordance with ISO 9001 and internal security governance, user credentials must be provisioned or reset by your system administrator.
            </p>

            <div className="mt-4 p-3 rounded-2xl bg-blue-50/60 border border-blue-100 text-xs text-blue-900 space-y-1">
              <p className="font-bold">Contact Administrator:</p>
              <p>Email: <span className="font-mono text-blue-800">admin@sieme.com</span></p>
              <p>Developer Backdoor: <span className="font-mono text-blue-800">siemeerp@gmail.com</span></p>
            </div>

            <button
              onClick={() => setShowForgotModal(false)}
              className="w-full mt-5 py-2.5 rounded-full bg-[#272727] text-white text-xs font-bold hover:bg-black transition-all"
            >
              Understood
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
