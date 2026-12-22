import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useErpStore } from '../../store/useErpStore';
import { getRoleDefaultRoute } from './RoleRedirect';
import { hasRouteAccess } from '../../types/permissions';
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
  Shield,
  Settings,
  Calendar,
  ShoppingCart,
  Package,
  ShieldCheck,
  Users,
  Factory,
  HardHat,
  Truck,
  TrendingUp,
  Briefcase,
  Coins,
  Database
} from 'lucide-react';

// Sieme Bee Mascot Component with Exact Detailing (3D Mascot with Laptop)
export const SiemeBeeMascot = ({ className = "w-10 h-10", alt = "Sieme Bee Mascot" }) => {
  const [hasError, setHasError] = useState(false);

  if (!hasError) {
    return (
      <img
        src="/sieme-bee-clean.png"
        alt={alt}
        onError={() => setHasError(true)}
        className={`${className} object-contain select-none pointer-events-none drop-shadow-sm transition-transform duration-300`}
      />
    );
  }

  // High-fidelity SVG Fallback
  return (
    <svg viewBox="0 0 100 80" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="beeBodyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="25%" stopColor="#FDE047" />
          <stop offset="65%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        <linearGradient id="beeHeadGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FEF9C3" />
          <stop offset="40%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#EA580C" />
        </linearGradient>
        <linearGradient id="beeWingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.95" />
          <stop offset="60%" stopColor="#BAE6FD" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#7DD3FC" stopOpacity="0.6" />
        </linearGradient>
        <linearGradient id="beeStripeGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#382314" />
          <stop offset="100%" stopColor="#1C130D" />
        </linearGradient>
        <linearGradient id="beeLaptopGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F8FAFC" />
          <stop offset="100%" stopColor="#94A3B8" />
        </linearGradient>
      </defs>

      {/* Back Translucent Wing */}
      <ellipse cx="36" cy="22" rx="11" ry="18" transform="rotate(-28 36 22)" fill="url(#beeWingGrad)" stroke="#38BDF8" strokeWidth="1.2" />
      <path d="M33 16 C35 12, 40 10, 43 14" stroke="white" strokeWidth="1.5" strokeLinecap="round" opacity="0.85" />

      {/* Front Translucent Wing with Specular Shine */}
      <ellipse cx="52" cy="19" rx="11" ry="17" transform="rotate(18 52 19)" fill="url(#beeWingGrad)" stroke="#38BDF8" strokeWidth="1.2" />
      <path d="M48 13 C52 9, 56 10, 58 14" stroke="white" strokeWidth="1.5" strokeLinecap="round" opacity="0.9" />

      {/* Cute Rounded Stinger */}
      <path d="M16 49 C11 50, 7 51, 6 52 C7 53, 11 54, 16 55 Z" fill="#1C130D" />

      {/* Plump Honey Bee Body */}
      <ellipse cx="40" cy="50" rx="24" ry="18" transform="rotate(-4 40 50)" fill="url(#beeBodyGrad)" stroke="#D97706" strokeWidth="1" />
      <path d="M24 43 C30 36, 46 36, 54 41" stroke="white" strokeWidth="2.2" strokeLinecap="round" opacity="0.6" />

      {/* Smooth Curved Chocolate Stripes */}
      <path d="M28 34 C32 45, 32 55, 27 65" stroke="url(#beeStripeGrad)" strokeWidth="5.5" strokeLinecap="round" />
      <path d="M39 33 C43 45, 43 56, 38 67" stroke="url(#beeStripeGrad)" strokeWidth="5.5" strokeLinecap="round" />
      <path d="M50 35 C53 45, 53 54, 49 64" stroke="url(#beeStripeGrad)" strokeWidth="4.5" strokeLinecap="round" />

      {/* Cute Little Feet */}
      <ellipse cx="32" cy="67" rx="3.5" ry="2" fill="#291807" />
      <ellipse cx="45" cy="67" rx="3.5" ry="2" fill="#291807" />

      {/* Round Friendly Honey Head */}
      <circle cx="67" cy="44" r="16" fill="url(#beeHeadGrad)" stroke="#D97706" strokeWidth="1" />
      <path d="M60 33 C64 30, 72 30, 76 34" stroke="white" strokeWidth="2" strokeLinecap="round" opacity="0.65" />

      {/* Sweet Pink Blush Cheeks */}
      <circle cx="59" cy="51" r="3.5" fill="#FB7185" fillOpacity="0.65" />
      <circle cx="75" cy="50" r="3.2" fill="#FB7185" fillOpacity="0.65" />

      {/* Big Expressive Eyes with Dual Catchlights */}
      <ellipse cx="63" cy="41" rx="3.8" ry="5.2" fill="#18181B" />
      <circle cx="62" cy="39" r="1.8" fill="white" />
      <circle cx="64.5" cy="43" r="0.9" fill="white" />

      <ellipse cx="72.5" cy="40" rx="3.8" ry="5.2" fill="#18181B" />
      <circle cx="71.5" cy="38" r="1.8" fill="white" />
      <circle cx="74" cy="42" r="0.9" fill="white" />

      {/* Adorable Smile */}
      <path d="M64 49 Q68 54 73 49" stroke="#1F1610" strokeWidth="2" strokeLinecap="round" fill="none" />

      {/* Antennae */}
      <path d="M66 28 C64 20, 59 16, 55 17" stroke="#291807" strokeWidth="2" strokeLinecap="round" fill="none" />
      <circle cx="55" cy="17" r="3" fill="#F59E0B" stroke="#D97706" strokeWidth="0.8" />
      <circle cx="54" cy="16" r="1" fill="white" opacity="0.85" />

      <path d="M73 29 C76 21, 82 17, 85 19" stroke="#291807" strokeWidth="2" strokeLinecap="round" fill="none" />
      <circle cx="85" cy="19" r="3" fill="#F59E0B" stroke="#D97706" strokeWidth="0.8" />
      <circle cx="84" cy="18" r="1" fill="white" opacity="0.85" />

      {/* Cute Hands Holding Laptop */}
      <path d="M76 53 L83 52" stroke="#D97706" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="84" cy="52" rx="2" ry="2.5" fill="#FBBF24" stroke="#D97706" strokeWidth="0.8" />

      {/* Sleek Laptop */}
      <g transform="translate(78, 38)">
        <rect x="2" y="2" width="14" height="12" rx="2" fill="url(#beeLaptopGrad)" stroke="#475569" strokeWidth="1" />
        <rect x="3.5" y="3.5" width="11" height="9" rx="1" fill="#38BDF8" />
        <line x1="5" y1="6" x2="11" y2="6" stroke="white" strokeWidth="0.8" strokeLinecap="round" opacity="0.9" />
        <line x1="5" y1="8" x2="9" y2="8" stroke="white" strokeWidth="0.8" strokeLinecap="round" opacity="0.9" />
        <path d="M-2 14 L18 14 L20 17 L-4 17 Z" fill="#CBD5E1" stroke="#475569" strokeWidth="1" />
        <rect x="1" y="14.5" width="14" height="1.5" rx="0.5" fill="#94A3B8" />
      </g>
    </svg>
  );
};

export const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const login = useErpStore((s) => s.login);
  const employees = useErpStore((s) => s.employees || []);

  // Form State
  const [codeOrEmail, setCodeOrEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [capsLockActive, setCapsLockActive] = useState(false);

  // Validation & UI State
  const [userFieldTouched, setUserFieldTouched] = useState(false);
  const [userFieldError, setUserFieldError] = useState('');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const [showForgotModal, setShowForgotModal] = useState(false);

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

    if (!password || !password.trim()) {
      setFormError('Please enter your account password.');
      setShakeKey((prev) => prev + 1);
      return;
    }

    setIsSubmitting(true);
    await new Promise((r) => setTimeout(r, 400));

    const result = login(codeOrEmail.trim(), password.trim());

    if (result.success) {
      setIsSuccess(true);
      setTimeout(() => {
        const fromLoc = location.state?.from;
        const fromPathname = fromLoc?.pathname || '';
        const fromSearch = fromLoc?.search || '';
        const fromPath = fromPathname ? `${fromPathname}${fromSearch}` : null;
        const isObsoleteSalesTab = fromPathname === '/sales' && /tab=(dispatches|invoices|warranty|approvals|deleted|overview)/i.test(fromSearch);
        const roleHome = getRoleDefaultRoute(result.employee?.role);
        const canVisitFrom = fromPath && fromPath !== '/login' && !isObsoleteSalesTab && hasRouteAccess(result.employee?.role, fromPathname);
        const dest = canVisitFrom ? fromPath : roleHome;
        navigate(dest, { replace: true });
      }, 500);
    } else {
      setIsSubmitting(false);
      setFormError(result.error || 'Authentication failed. Please verify credentials.');
      setShakeKey((prev) => prev + 1);
    }
  };

  const isUserValid = userFieldTouched && !userFieldError && codeOrEmail.trim().length > 0;

  // Left & Right Module Pills for the Ecosystem Diagram (Symmetrically Curved with Drop Shadows)
  const leftEcosystemModules = [
    { label: 'Engineering', icon: Settings, dotColor: 'bg-blue-600', borderColor: 'border-blue-500/80', hoverBorder: 'hover:border-blue-600', offsetClass: 'xl:translate-x-7' },
    { label: 'Planning', icon: Calendar, dotColor: 'bg-blue-600', borderColor: 'border-blue-500/80', hoverBorder: 'hover:border-blue-600', offsetClass: 'xl:translate-x-2.5' },
    { label: 'Purchase', icon: ShoppingCart, dotColor: 'bg-teal-500', borderColor: 'border-teal-500/80', hoverBorder: 'hover:border-teal-600', offsetClass: 'xl:translate-x-0' },
    { label: 'Inventory', icon: Package, dotColor: 'bg-teal-500', borderColor: 'border-teal-500/80', hoverBorder: 'hover:border-teal-600', offsetClass: 'xl:translate-x-0' },
    { label: 'Quality', icon: ShieldCheck, dotColor: 'bg-purple-600', borderColor: 'border-purple-500/80', hoverBorder: 'hover:border-purple-600', offsetClass: 'xl:translate-x-2.5' },
    { label: 'HR & Admin', icon: Users, dotColor: 'bg-purple-600', borderColor: 'border-purple-500/80', hoverBorder: 'hover:border-purple-600', offsetClass: 'xl:translate-x-7' }
  ];

  const rightEcosystemModules = [
    { label: 'Production', icon: Factory, dotColor: 'bg-orange-500', borderColor: 'border-orange-500/80', hoverBorder: 'hover:border-orange-600', offsetClass: 'xl:-translate-x-7' },
    { label: 'Jobwork', icon: HardHat, dotColor: 'bg-orange-500', borderColor: 'border-orange-500/80', hoverBorder: 'hover:border-orange-600', offsetClass: 'xl:-translate-x-2.5' },
    { label: 'Delivery', icon: Truck, dotColor: 'bg-amber-500', borderColor: 'border-amber-500/80', hoverBorder: 'hover:border-amber-600', offsetClass: 'xl:translate-x-0' },
    { label: 'Sales', icon: TrendingUp, dotColor: 'bg-amber-500', borderColor: 'border-amber-500/80', hoverBorder: 'hover:border-amber-600', offsetClass: 'xl:translate-x-0' },
    { label: 'Management', icon: Briefcase, dotColor: 'bg-purple-600', borderColor: 'border-purple-500/80', hoverBorder: 'hover:border-purple-600', offsetClass: 'xl:-translate-x-2.5' },
    { label: 'Finance', icon: Coins, dotColor: 'bg-blue-600', borderColor: 'border-blue-500/80', hoverBorder: 'hover:border-blue-600', offsetClass: 'xl:-translate-x-7' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FFF5ED] via-[#F8FBFE] via-[#F0FAF5] to-[#EDFDF4] flex flex-col lg:flex-row relative overflow-hidden font-sans">
      
      {/* Global Ambient Pastel Mesh Glow Orbs */}
      <div 
        aria-hidden="true" 
        className="absolute -top-32 -left-32 w-[520px] h-[520px] rounded-full bg-gradient-to-br from-amber-200/40 via-orange-100/30 to-rose-100/20 blur-3xl pointer-events-none -z-10" 
      />
      <div 
        aria-hidden="true" 
        className="absolute top-1/4 right-0 w-[550px] h-[550px] rounded-full bg-gradient-to-bl from-sky-200/35 via-blue-100/25 to-indigo-100/20 blur-3xl pointer-events-none -z-10" 
      />
      <div 
        aria-hidden="true" 
        className="absolute -bottom-32 right-1/4 w-[500px] h-[500px] rounded-full bg-gradient-to-tr from-emerald-200/35 via-teal-100/25 to-mint-100/20 blur-3xl pointer-events-none -z-10" 
      />
      
      {/* ============================================================== */}
      {/* LEFT PANEL: SIGN-IN CARD (KEPT CLEAN, NO DEMO CREDENTIALS)    */}
      {/* ============================================================== */}
      <div className="w-full lg:w-[46%] xl:w-[42%] flex flex-col justify-center items-center px-6 sm:px-10 lg:px-12 py-10 relative z-10">
        
        {/* Soft Ambient Glows behind left card */}
        <div 
          aria-hidden="true"
          className="absolute w-[500px] h-[500px] rounded-full bg-gradient-to-tr from-amber-200/40 via-orange-100/30 to-rose-100/20 blur-3xl -z-10 pointer-events-none"
        />
        <div 
          aria-hidden="true"
          className="absolute w-[400px] h-[400px] rounded-full bg-gradient-to-bl from-teal-200/30 via-emerald-100/20 to-sky-100/20 blur-3xl -z-10 pointer-events-none translate-y-36"
        />

        {/* Ambient Floating Hexagonal Background Accents */}
        <div aria-hidden="true" className="absolute -top-6 -left-6 opacity-35 pointer-events-none -z-10 animate-hex-glow">
          <svg width="140" height="130" viewBox="0 0 140 130" fill="none">
            <polygon points="50,15 75,29 75,58 50,72 25,58 25,29" stroke="#14B8A6" strokeWidth="1.8" fill="rgba(20, 184, 166, 0.04)" />
            <polygon points="95,45 120,59 120,88 95,102 70,88 70,59" stroke="#F97316" strokeWidth="1.8" fill="rgba(249, 115, 22, 0.03)" />
            <line x1="75" y1="43" x2="95" y2="45" stroke="#14B8A6" strokeWidth="1.5" strokeDasharray="3 2" />
          </svg>
        </div>

        {/* Form Container Card */}
        <div 
          key={shakeKey}
          className={`max-w-[440px] w-full bg-white rounded-[32px] border border-gray-200/80 p-8 sm:p-10 shadow-[0_20px_60px_rgba(0,0,0,0.06),0_1px_3px_rgba(0,0,0,0.04)] transition-all relative ${
            shakeKey > 0 ? 'animate-shake' : ''
          }`}
        >
          {/* Top Subtle Gradient Line */}
          <div className="absolute top-0 inset-x-8 h-1 bg-gradient-to-r from-[#F97316] via-[#FBBF24] to-[#2563EB] rounded-b-full" />

          {/* Brand Logo & Name */}
          <div className="flex items-center justify-between gap-3 mb-6">
            <div className="flex items-center gap-2.5">
              <span className="text-2xl sm:text-3xl font-black tracking-tight text-[#1F1F1F]">
                SI<span className="text-[#F97316]">E</span>ME
              </span>
              <SiemeBeeMascot className="w-9 h-9 sm:w-10 sm:h-10 -mt-1 drop-shadow-xs" />
            </div>
          </div>

          {/* Headline */}
          <div className="mb-6">
            <h2 className="text-2xl font-extrabold text-[#1F1F1F] tracking-tight">Sign in to Workspace</h2>
            <p className="text-xs text-gray-800 font-bold mt-1 leading-relaxed">
              Enter your login credentials to access your designated workspace.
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
                  Forgot Password?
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
                  <span>Sign in to Workspace</span>
                  <ArrowRight className="w-4 h-4 ml-1" />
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
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-200 shadow-2xs">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              v2.0-PROD
            </span>
          </div>

        </div>

        {/* Demo Credentials Card — Strictly ONE credential per module/portal */}
        {(() => {
          const REMOVED_ROLES = new Set([
            'ENGINEERING_MANAGER',
            'SALES_MANAGER',
            'MANAGEMENT_VIEWER',
            'PRODUCTION_STAFF',
            'PRODUCTION_OPERATOR',
            'STORES_MANAGER',
            'QC_MANAGER',
            'DISPATCH_MANAGER'
          ]);
          const getPortalBucket = (role) => {
            const r = String(role || '').toUpperCase();
            if (r.startsWith('ENGINEERING')) return 'ENGINEERING';
            if (r.startsWith('PURCHASE')) return 'PURCHASE';
            if (r.startsWith('STORES')) return 'STORES';
            if (r.startsWith('QC_') || r.startsWith('QUALITY')) return 'QUALITY';
            if (r === 'PRODUCTION_MANAGER' || r === 'PLANT_MANAGER' || r === 'PRODUCTION_HEAD') return 'PRODUCTION_MANAGER';
            if (r.startsWith('PRODUCTION')) return 'PRODUCTION_PLANNER';
            if (r.startsWith('JOB_WORK') || r.includes('SUBCONTRACT')) return 'JOB_WORK';
            if (r.startsWith('SALES')) return 'SALES';
            if (r.startsWith('DISPATCH')) return 'DISPATCH';
            if (r === 'CEO' || r === 'MANAGEMENT') return 'CEO';
            if (r === 'ADMIN' || r === 'SUPER_ADMIN') return 'ADMIN';
            return r;
          };
          const bucketPriority = (emp) => {
            const em = String(emp.email || '').toLowerCase();
            if (em === 'kavita.plan@sieme.com') return 0; // Canonical Production Planner
            if (em === 'arun.prod@sieme.com') return 0; // Canonical Production Manager
            if (em === 'subbu.jw@sieme.com') return 0; // Canonical Job Work Manager
            if (em === 'ravi.kumar@sieme.com') return 0; // Canonical Stores Staff
            if (em === 'meena.iyer@sieme.com') return 0; // Canonical IQC Inspector
            if (em === 'management@sieme.com') return 0;
            if (em === 'admin@sieme.com') return 0;
            if (String(emp.role || '').endsWith('_STAFF')) return 1;
            return 2;
          };
          const seenBuckets = new Map();
          employees
            .filter((e) => !REMOVED_ROLES.has(e.role))
            .forEach((e) => {
              const bucket = getPortalBucket(e.role);
              const existing = seenBuckets.get(bucket);
              if (!existing || bucketPriority(e) < bucketPriority(existing)) {
                seenBuckets.set(bucket, e);
              }
            });
          const bucketOrder = ['ENGINEERING', 'PURCHASE', 'STORES', 'QUALITY', 'PRODUCTION_PLANNER', 'PRODUCTION_MANAGER', 'JOB_WORK', 'SALES', 'DISPATCH', 'CEO', 'ADMIN'];
          const visibleDemoEmployees = [...seenBuckets.entries()]
            .sort((a, b) => {
              const ai = bucketOrder.indexOf(a[0]);
              const bi = bucketOrder.indexOf(b[0]);
              return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
            })
            .map(([, emp]) => emp);

          const formatRoleBadge = (role) => {
            const b = getPortalBucket(role);
            if (b === 'ENGINEERING') return 'ENGINEERING STAFF';
            if (b === 'PURCHASE') return 'PURCHASE STAFF';
            if (b === 'STORES') return 'STORES STAFF';
            if (b === 'QUALITY') return 'IQC (QUALITY)';
            if (b === 'PRODUCTION_PLANNER') return 'PRODUCTION PLANNER';
            if (b === 'PRODUCTION_MANAGER') return 'PRODUCTION MANAGER';
            if (b === 'JOB_WORK') return 'JOB WORK PORTAL';
            if (b === 'SALES') return 'SALES STAFF';
            if (b === 'DISPATCH') return 'DISPATCH STAFF';
            if (b === 'CEO') return 'CEO / MANAGEMENT';
            if (b === 'ADMIN') return 'ADMIN';
            return (role || '').replace(/_/g, ' ');
          };
          return visibleDemoEmployees.length > 0 && (
          <div className="max-w-[440px] w-full mt-5 bg-white/95 backdrop-blur-md rounded-[24px] border border-gray-200/80 p-5 shadow-[0_12px_36px_rgba(0,0,0,0.05)]">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div>
                <h3 className="text-xs font-extrabold text-[#1F1F1F] uppercase tracking-wider">
                  Demo Credentials
                </h3>
                <p className="text-[11px] text-gray-500 font-medium">
                  Click any account to auto-fill login
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-orange-50 text-[#EA580C] border border-orange-200 text-[10px] font-bold whitespace-nowrap">
                {visibleDemoEmployees.length} Roles
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[240px] overflow-y-auto pr-1">
              {visibleDemoEmployees.map((emp) => (
                <button
                  key={emp.id || emp.email}
                  type="button"
                  onClick={() => {
                    setCodeOrEmail(emp.email || emp.empCode || '');
                    setPassword(emp.password || 'Sieme@123');
                    setUserFieldError('');
                    setFormError('');
                  }}
                  className="text-left p-2.5 rounded-xl border border-gray-200 bg-gray-50/70 hover:bg-orange-50/70 hover:border-orange-300 transition-all cursor-pointer group"
                >
                  <div className="flex items-center justify-between gap-1.5 mb-1">
                    <span className="text-[10px] font-extrabold uppercase tracking-wide text-[#EA580C] truncate">
                      {formatRoleBadge(emp.role)}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-gray-900 truncate group-hover:text-black">
                    {emp.name}
                  </div>
                  <div className="text-[10px] font-mono text-gray-600 truncate mt-0.5">
                    {emp.email}
                  </div>
                  <div className="text-[10px] font-mono text-gray-400 truncate">
                    Pass: {emp.password || 'Sieme@123'}
                  </div>
                </button>
              ))}
            </div>
          </div>
          );
        })()}

      </div>

      {/* ============================================================== */}
      {/* RIGHT PANEL: ECOSYSTEM HUB & CONNECTED INTELLIGENCE           */}
      {/* ============================================================== */}
      <div className="w-full lg:w-[54%] xl:w-[58%] relative overflow-hidden flex flex-col justify-between p-6 sm:p-10 lg:p-14 min-h-[560px] lg:min-h-screen bg-gradient-to-br from-[#FFF5ED]/85 via-[#F8FBFE]/85 via-[#F0FAF5]/85 to-[#EBFDF3]/85 backdrop-blur-md border-l border-white/60">
        
        {/* Soft Background Mesh Blobs */}
        <div 
          aria-hidden="true" 
          className="absolute -top-32 -right-32 w-[480px] h-[480px] rounded-full bg-gradient-to-bl from-sky-200/50 via-blue-100/40 to-indigo-100/30 blur-3xl pointer-events-none" 
        />
        <div 
          aria-hidden="true" 
          className="absolute -bottom-32 -left-32 w-[480px] h-[480px] rounded-full bg-gradient-to-tr from-amber-200/45 via-orange-100/35 to-rose-100/25 blur-3xl pointer-events-none" 
        />
        <div 
          aria-hidden="true" 
          className="absolute bottom-1/4 right-0 w-[420px] h-[420px] rounded-full bg-gradient-to-tl from-emerald-200/40 via-teal-100/30 to-mint-100/20 blur-3xl pointer-events-none" 
        />

        {/* Top Header / Headline with text-only slanted \ sheen and 4-hexagon cluster */}
        <div className="relative z-10 pt-2 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="py-1 select-none">

            {/* Headline Rows — sheen applied directly to text via background-clip */}
            {/* Each row has staggered animation-delay to form the \ diagonal sweep */}
            <div className="space-y-1">
              {/* Line 1: leads — text glows first (top-left of the \) */}
              <h1 className="text-sheen-line1 text-3xl sm:text-4xl lg:text-5xl xl:text-[54px] font-black tracking-tight leading-[1.12]">
                One Ecosystem.
              </h1>
              {/* Line 2: 0.5s behind — orange text with same sheen sweep */}
              <h2 className="text-sheen-line2 text-3xl sm:text-4xl lg:text-5xl xl:text-[54px] font-black tracking-tight leading-[1.12]">
                Connected Intelligence.
              </h2>
              {/* Line 3: 1.0s behind — trailing edge of the \ */}
              <h3 className="text-sheen-line3 text-3xl sm:text-4xl lg:text-5xl xl:text-[54px] font-black tracking-tight leading-[1.12]">
                Limitless Possibilities.
              </h3>
            </div>

            {/* Curved Orange Swoop Line underneath headline */}
            <div className="pt-2">
              <svg viewBox="0 0 280 18" className="w-56 sm:w-64 h-3.5 sm:h-4" fill="none">
                <path 
                  d="M 4 14 Q 140 2, 276 12" 
                  stroke="url(#orangeSwoopGradient)" 
                  strokeWidth="2.8" 
                  strokeLinecap="round" 
                />
                <defs>
                  <linearGradient id="orangeSwoopGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#F97316" stopOpacity="0.85" />
                    <stop offset="50%" stopColor="#EA580C" stopOpacity="1" />
                    <stop offset="100%" stopColor="#FDBA74" stopOpacity="0.4" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
          </div>

          {/* Three Connected Large Hexagons Cluster (Top Right, Increased Size with Animated Traveling Dots) */}
          <div className="hidden sm:flex items-center justify-center shrink-0 pr-2 lg:pr-6 relative">
            {/* Ambient Multi-Hue Halo */}
            <div className="absolute w-52 h-52 bg-gradient-to-br from-teal-400/20 via-sky-300/15 to-orange-400/20 rounded-full blur-2xl pointer-events-none animate-pulse" />

            <svg width="220" height="200" viewBox="0 0 220 200" fill="none" className="relative z-10 drop-shadow-md animate-float-gentle-1">
              <defs>
                <filter id="hexNeonGlow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>

                <linearGradient id="hexGradPrimary" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#14B8A6" stopOpacity="0.25" />
                  <stop offset="50%" stopColor="#0D9488" stopOpacity="0.10" />
                  <stop offset="100%" stopColor="#0F766E" stopOpacity="0.04" />
                </linearGradient>
                <linearGradient id="hexGradSky" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.25" />
                  <stop offset="50%" stopColor="#0EA5E9" stopOpacity="0.10" />
                  <stop offset="100%" stopColor="#0284C7" stopOpacity="0.04" />
                </linearGradient>
                <linearGradient id="hexGradAmber" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FB923C" stopOpacity="0.25" />
                  <stop offset="50%" stopColor="#EA580C" stopOpacity="0.10" />
                  <stop offset="100%" stopColor="#C2410C" stopOpacity="0.04" />
                </linearGradient>

                <linearGradient id="lineGrad1" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#14B8A6" />
                  <stop offset="100%" stopColor="#38BDF8" />
                </linearGradient>
                <linearGradient id="lineGrad2" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#14B8A6" />
                  <stop offset="100%" stopColor="#EA580C" />
                </linearGradient>
                <linearGradient id="lineGrad3" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#38BDF8" />
                  <stop offset="100%" stopColor="#EA580C" />
                </linearGradient>
              </defs>

              {/* === Connection Lines Between Hexagons === */}
              {/* Line 1: Main Hex (center-left) to Sky Hex (top-right) */}
              <line x1="105" y1="85" x2="142" y2="67" stroke="url(#lineGrad1)" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="105" y1="85" x2="142" y2="67" stroke="white" strokeWidth="1" strokeDasharray="3 3" opacity="0.6" />

              {/* Line 2: Main Hex (center-left) to Orange Hex (bottom-right) */}
              <line x1="105" y1="115" x2="142" y2="133" stroke="url(#lineGrad2)" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="105" y1="115" x2="142" y2="133" stroke="white" strokeWidth="1" strokeDasharray="3 3" opacity="0.6" />

              {/* Line 3: Sky Hex (top-right) to Orange Hex (bottom-right) */}
              <line x1="165" y1="87" x2="165" y2="113" stroke="url(#lineGrad3)" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="165" y1="87" x2="165" y2="113" stroke="white" strokeWidth="1" strokeDasharray="3 3" opacity="0.6" />

              {/* === Traveling Animated Dots Along Lines (Moving Here and There) === */}
              {/* Dot traveling Line 1: back and forth between Main and Sky Hexagons */}
              <circle r="4" fill="#38BDF8" opacity="0.95" filter="url(#hexNeonGlow)">
                <animate attributeName="cx" values="105;142;105" dur="2.4s" repeatCount="indefinite" calcMode="easeInOut" />
                <animate attributeName="cy" values="85;67;85" dur="2.4s" repeatCount="indefinite" calcMode="easeInOut" />
              </circle>
              {/* Secondary pulse on Line 1 */}
              <circle r="2.5" fill="#FFFFFF" opacity="0.9">
                <animate attributeName="cx" values="142;105;142" dur="2.4s" repeatCount="indefinite" calcMode="easeInOut" />
                <animate attributeName="cy" values="67;85;67" dur="2.4s" repeatCount="indefinite" calcMode="easeInOut" />
              </circle>

              {/* Dot traveling Line 2: back and forth between Main and Orange Hexagons */}
              <circle r="4" fill="#FB923C" opacity="0.95" filter="url(#hexNeonGlow)">
                <animate attributeName="cx" values="105;142;105" dur="2.8s" repeatCount="indefinite" calcMode="easeInOut" />
                <animate attributeName="cy" values="115;133;115" dur="2.8s" repeatCount="indefinite" calcMode="easeInOut" />
              </circle>
              {/* Secondary pulse on Line 2 */}
              <circle r="2.5" fill="#FFFFFF" opacity="0.9">
                <animate attributeName="cx" values="142;105;142" dur="2.8s" repeatCount="indefinite" calcMode="easeInOut" />
                <animate attributeName="cy" values="133;115;133" dur="2.8s" repeatCount="indefinite" calcMode="easeInOut" />
              </circle>

              {/* Dot traveling Line 3: back and forth between Sky and Orange Hexagons */}
              <circle r="3.5" fill="#14B8A6" opacity="0.95" filter="url(#hexNeonGlow)">
                <animate attributeName="cx" values="165;165;165" dur="2.0s" repeatCount="indefinite" calcMode="easeInOut" />
                <animate attributeName="cy" values="87;113;87" dur="2.0s" repeatCount="indefinite" calcMode="easeInOut" />
              </circle>

              {/* === Hexagon 1: Primary Large Hexagon (Teal, Center-Left, cx=75 cy=100 r=42) === */}
              <polygon 
                points="75,58 111,79 111,121 75,142 39,121 39,79" 
                stroke="#0D9488" 
                strokeWidth="2.5" 
                fill="url(#hexGradPrimary)"
              />
              {/* Inner concentric accent hexagon */}
              <polygon 
                points="75,69 101,84 101,116 75,131 49,116 49,84" 
                stroke="#14B8A6" 
                strokeWidth="1" 
                strokeDasharray="4 3" 
                fill="none" 
                opacity="0.45"
              />
              {/* Corner Vertices */}
              <circle cx="75" cy="58" r="3" fill="#14B8A6" />
              <circle cx="111" cy="79" r="3" fill="#14B8A6" />
              <circle cx="111" cy="121" r="3" fill="#14B8A6" />
              <circle cx="75" cy="142" r="3" fill="#14B8A6" />
              <circle cx="39" cy="121" r="3" fill="#14B8A6" />
              <circle cx="39" cy="79" r="3" fill="#14B8A6" />
              {/* Center Core Node */}
              <circle cx="75" cy="100" r="4.5" fill="#0D9488" />
              <circle cx="75" cy="100" r="2" fill="#FFFFFF" />

              {/* === Hexagon 2: Top-Right Hexagon (Sky Blue, cx=165 cy=55 r=32) === */}
              <polygon 
                points="165,23 193,39 193,71 165,87 137,71 137,39" 
                stroke="#0EA5E9" 
                strokeWidth="2.2" 
                fill="url(#hexGradSky)"
              />
              <circle cx="165" cy="23" r="2.8" fill="#38BDF8" />
              <circle cx="193" cy="39" r="2.8" fill="#38BDF8" />
              <circle cx="193" cy="71" r="2.8" fill="#38BDF8" />
              <circle cx="165" cy="87" r="2.8" fill="#38BDF8" />
              <circle cx="137" cy="71" r="2.8" fill="#38BDF8" />
              <circle cx="137" cy="39" r="2.8" fill="#38BDF8" />
              <circle cx="165" cy="55" r="3.5" fill="#0EA5E9" />
              <circle cx="165" cy="55" r="1.5" fill="#FFFFFF" />

              {/* === Hexagon 3: Bottom-Right Hexagon (Amber / Orange, cx=165 cy=145 r=32) === */}
              <polygon 
                points="165,113 193,129 193,161 165,177 137,161 137,129" 
                stroke="#EA580C" 
                strokeWidth="2.2" 
                fill="url(#hexGradAmber)"
              />
              <circle cx="165" cy="113" r="2.8" fill="#FB923C" />
              <circle cx="193" cy="129" r="2.8" fill="#FB923C" />
              <circle cx="193" cy="161" r="2.8" fill="#FB923C" />
              <circle cx="165" cy="177" r="2.8" fill="#FB923C" />
              <circle cx="137" cy="161" r="2.8" fill="#FB923C" />
              <circle cx="137" cy="129" r="2.8" fill="#FB923C" />
              <circle cx="165" cy="145" r="3.5" fill="#EA580C" />
              <circle cx="165" cy="145" r="1.5" fill="#FFFFFF" />
            </svg>
          </div>
        </div>

        {/* Center Ecosystem Graphic Layout with Curved Alignment & Clean Shadows */}
        <div className="relative z-10 my-auto py-6 flex flex-col xl:flex-row items-center justify-center gap-6 xl:gap-10 max-w-5xl mx-auto w-full">
          
          {/* Left Column Modules - Gracefully Arced Toward Center */}
          <div className="flex flex-row flex-wrap xl:flex-col justify-center gap-2.5 w-full xl:w-52">
            {leftEcosystemModules.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className={`flex items-center gap-3 px-4 py-3 rounded-[20px] bg-white/95 backdrop-blur-md border-2 ${item.borderColor} ${item.hoverBorder} shadow-[0_6px_20px_rgba(0,0,0,0.06)] hover:shadow-lg hover:scale-[1.02] transition-all duration-300 cursor-default group w-[calc(50%-6px)] sm:w-auto xl:w-full ${item.offsetClass}`}
                >
                  <div className="w-8 h-8 rounded-xl bg-slate-50 text-slate-700 flex items-center justify-center group-hover:bg-slate-100 transition-colors shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-[13.5px] sm:text-sm font-extrabold text-gray-800 tracking-tight whitespace-nowrap">
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Center Orbital Hub with Isolated Transparent Bee */}
          <div className="relative flex items-center justify-center shrink-0 my-4 xl:my-0">
            
            {/* Concentric Decorative Rings */}
            <div className="absolute w-[330px] h-[330px] sm:w-[370px] sm:h-[370px] rounded-full border-2 border-dashed border-amber-300/60 pointer-events-none animate-[spin_80s_linear_infinite]" />
            <div className="absolute w-[290px] h-[290px] sm:w-[325px] sm:h-[325px] rounded-full border border-teal-400/40 pointer-events-none" />

            {/* Orbiting Hexagonal Node Badges */}
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-9 h-9 rounded-xl bg-white border border-gray-200/90 shadow-md flex items-center justify-center text-slate-700 z-10 hover:scale-110 transition-transform">
              <Settings className="w-4 h-4 text-slate-700" />
            </div>
            <div className="absolute top-10 -left-2 w-9 h-9 rounded-xl bg-white border border-gray-200/90 shadow-md flex items-center justify-center text-slate-700 z-10 hover:scale-110 transition-transform">
              <TrendingUp className="w-4 h-4 text-blue-600" />
            </div>
            <div className="absolute top-10 -right-2 w-9 h-9 rounded-xl bg-white border border-gray-200/90 shadow-md flex items-center justify-center text-slate-700 z-10 hover:scale-110 transition-transform">
              <Users className="w-4 h-4 text-purple-600" />
            </div>
            <div className="absolute bottom-10 -left-2 w-9 h-9 rounded-xl bg-white border border-gray-200/90 shadow-md flex items-center justify-center text-slate-700 z-10 hover:scale-110 transition-transform">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="absolute bottom-10 -right-2 w-9 h-9 rounded-xl bg-white border border-gray-200/90 shadow-md flex items-center justify-center text-slate-700 z-10 hover:scale-110 transition-transform">
              <Database className="w-4 h-4 text-amber-600" />
            </div>

            {/* Center Core Display - Bee Floating Freely Over Ring Without Box/Frame */}
            <div className="w-68 h-68 sm:w-80 sm:h-80 rounded-full bg-white/95 backdrop-blur-xl border border-white/90 shadow-[0_20px_50px_rgba(0,0,0,0.08)] flex flex-col items-center justify-center p-6 text-center z-0 relative group">
              
              {/* Luminous Sweep Beam */}
              <div
                className="absolute inset-0 w-36 h-full bg-gradient-to-r from-transparent via-white/70 to-transparent pointer-events-none animate-shine-sweep z-20 rounded-full overflow-hidden"
                aria-hidden="true"
              />

              {/* Isolated Bee Mascot Floating Without Any Border or Box */}
              <div className="relative z-10 flex flex-col items-center justify-center">
                <img
                  src="/sieme-bee-clean.png"
                  alt="SIEME bee logo"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                  className="w-28 h-28 sm:w-36 sm:h-36 object-contain pointer-events-none select-none animate-float transition-transform duration-300 drop-shadow-sm"
                />

                {/* Sizable Text with at least 14px gap */}
                <span className="text-3xl sm:text-4xl font-black tracking-tight text-[#1F1F1F] mt-3">
                  SI<span className="text-[#F97316]">E</span>ME
                </span>
              </div>

              {/* Acronym Expansion */}
              <span className="text-[11px] sm:text-xs font-bold text-gray-700 tracking-tight block relative z-10 mt-1">
                <strong className="text-[#F97316] font-extrabold">B</strong>usiness{' '}
                <strong className="text-[#F97316] font-extrabold">E</strong>cosystem{' '}
                <strong className="text-[#F97316] font-extrabold">E</strong>ngine
              </span>
            </div>
          </div>

          {/* Right Column Modules - Gracefully Arced Toward Center */}
          <div className="flex flex-row flex-wrap xl:flex-col justify-center gap-2.5 w-full xl:w-52">
            {rightEcosystemModules.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className={`flex items-center gap-3 px-4 py-3 rounded-[20px] bg-white/95 backdrop-blur-md border-2 ${item.borderColor} ${item.hoverBorder} shadow-[0_6px_20px_rgba(0,0,0,0.06)] hover:shadow-lg hover:scale-[1.02] transition-all duration-300 cursor-default group w-[calc(50%-6px)] sm:w-auto xl:w-full ${item.offsetClass}`}
                >
                  <div className="w-8 h-8 rounded-xl bg-slate-50 text-slate-700 flex items-center justify-center group-hover:bg-slate-100 transition-colors shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-[13.5px] sm:text-sm font-extrabold text-gray-800 tracking-tight whitespace-nowrap">
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>

        </div>

        {/* Footer */}
        <div className="relative z-10 text-[11px] text-[#777777] flex items-center justify-between pt-4 border-t border-gray-200/60">
          <span>© 2026 SIEME TECHNOLOGY</span>
          <span>SIEME BEE Cloud Suite</span>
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
              <p>System Desk: <span className="font-mono text-blue-800">siemeerp@gmail.com</span></p>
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