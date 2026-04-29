import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeProvider';
import { cn } from '../utils';
import { getSmtpConfig, verifyEmail, isEmailVerified, isAllowedEmailDomain, getAllowedDomainsText } from '../utils/emailApi';
import { toast } from 'sonner';

// ── Password strength ─────────────────────────────────────────────────────
function checkStrength(pw: string) {
  const checks = {
    length:  pw.length >= 8,
    upper:   /[A-Z]/.test(pw),
    digits:  (pw.match(/\d/g) || []).length >= 2,
    special: /[^A-Za-z0-9]/.test(pw),
  };
  const score = Object.values(checks).filter(Boolean).length;
  const bars   = ['','bg-red-500','bg-orange-500','bg-yellow-400','bg-emerald-500'];
  const colors = ['','text-red-500','text-orange-500','text-yellow-400','text-emerald-500'];
  const labels = ['','Weak','Fair','Good','Strong'];
  return { score, bar: bars[score], color: colors[score], label: labels[score], checks, valid: checks.length && checks.upper && checks.digits };
}

const RULES = [
  { key: 'length',  label: 'At least 8 characters',   required: true  },
  { key: 'upper',   label: '1 uppercase letter',       required: true  },
  { key: 'digits',  label: '2 or more digits',         required: true  },
  { key: 'special', label: 'Special character (bonus)', required: false },
] as const;

const Auth: React.FC = () => {
  const [isLogin, setIsLogin]   = useState(true);
  const [loginId, setLoginId]   = useState('');
  const [showPw, setShowPw]     = useState(false);
  const [formData, setFormData] = useState({
    username: '', email: '', password: '', companyName: '', phone: '', businessType: 'Retail',
  });
  const [errors, setErrors]       = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  const strength = checkStrength(formData.password);
  const { userLogin, userSignup, isAuthenticated, user, markEmailVerified } = useAuth();
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const navigate = useNavigate();
  const location = useLocation();

  // The page the user originally tried to visit (if bounced here by a ProtectedRoute)
  const from = (location.state as any)?.from?.pathname;

  useEffect(() => {
    if (isAuthenticated) {
      if (user?.role === 'admin') navigate('/admin/dashboard', { replace: true });
      else navigate('/', { replace: true }); // always home after login/signup
    }
  }, [isAuthenticated]);

  const validate = (): boolean => {
    const errs: Record<string, string> = {};
    if (!isLogin) {
      if (!formData.username.trim())        errs.username = 'Username required';
      if (!/^\d{10}$/.test(formData.phone)) errs.phone    = 'Exactly 10 digits required';
      if (!formData.email)                  errs.email    = 'Email required';
      else if (!isAllowedEmailDomain(formData.email))
        errs.email = `Only ${getAllowedDomainsText()} addresses are accepted`;
      if (!formData.password)              errs.password  = 'Password required';
      else if (!strength.valid)
        errs.password = 'Must be 8+ chars, 1 uppercase, 2 digits';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 500));

    try {
      if (isLogin) {
        if (!userLogin(loginId, formData.password)) {
          setErrors({ general: 'Incorrect credentials. Please try again.' });
        } else {
          const su = JSON.parse(localStorage.getItem('tree_design_user') || '{}');
          // Admin → admin dashboard; user → home (not /get-quote)
          navigate(su.role === 'admin' ? '/admin/dashboard' : '/', { replace: true });
        }
      } else {
        const ok = userSignup(formData.username, formData.email, formData.password, {
          companyName: formData.companyName, phone: formData.phone, businessType: formData.businessType,
        });
        if (!ok) {
          setErrors({ general: 'Username or Email is already registered.' });
        } else {
          const cfg = getSmtpConfig();
          if (cfg?.user && cfg?.pass) {
            const v = await verifyEmail(cfg, formData.email, formData.username);
            if (v.success) { markEmailVerified(formData.email); toast.success('Welcome! Verification email sent.'); }
          }
          // After signup always go to home
          navigate('/', { replace: true });
        }
      }
    } finally { setIsLoading(false); }
  };

  const inpCls = (field?: string) => cn(
    'w-full rounded-2xl px-5 py-4 outline-none border font-semibold text-sm transition-all',
    isDark
      ? 'bg-black/60 text-white placeholder:text-white/20 focus:border-emerald-500'
      : 'bg-white text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 shadow-sm',
    field && errors[field]
      ? 'border-red-500/60'
      : isDark ? 'border-white/10' : 'border-slate-200',
  );

  const showVerifiedBadge = !isLogin && formData.email && isEmailVerified(formData.email);

  return (
    <div className={cn('min-h-screen flex items-center justify-center px-4 pt-24 pb-12 transition-colors duration-300', isDark ? 'bg-[#080808]' : 'bg-slate-50')}>

      {/* BG blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className={cn('absolute top-0 right-0 w-[500px] h-[500px] rounded-full blur-[140px]', isDark ? 'opacity-20 bg-emerald-500/30' : 'opacity-25 bg-emerald-400/20')} />
        <div className={cn('absolute bottom-0 left-0 w-[500px] h-[500px] rounded-full blur-[140px]', isDark ? 'opacity-20 bg-blue-500/20' : 'opacity-20 bg-blue-400/15')} />
      </div>

      <div className="max-w-[1100px] w-full grid lg:grid-cols-2 gap-16 items-center relative z-10">

        {/* Left editorial */}
        <div className="hidden lg:block space-y-6">
          <span className="text-emerald-500 font-black uppercase tracking-[0.5em] text-[10px]">Access Portal</span>
          <h1 className={cn('text-[80px] xl:text-[100px] font-black leading-none tracking-tighter', isDark ? 'text-white' : 'text-slate-900')}>
            Join<br /><span className="text-emerald-500 italic">The<br />Network.</span>
          </h1>
          <p className={cn('text-lg font-medium leading-relaxed max-w-sm italic', isDark ? 'text-white/40' : 'text-slate-500')}>
            Only Gmail, Yahoo, and Outlook accounts — one standard, zero compromises.
          </p>
        </div>

        {/* Card */}
        <div className={cn('rounded-[48px] p-8 md:p-12 border shadow-2xl relative overflow-hidden',
          isDark ? 'bg-white/[0.03] border-white/8 backdrop-blur-sm' : 'bg-white border-slate-200')}>
          <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/5 rounded-full blur-[80px] -mr-24 -mt-24 pointer-events-none" />

          <div className="relative z-10 space-y-7">
            <div>
              <h2 className={cn('text-4xl font-black uppercase tracking-tighter mb-5', isDark ? 'text-white' : 'text-slate-900')}>
                {isLogin ? 'Sign In.' : 'Register.'}
              </h2>
              {/* Tabs */}
              <div className={cn('flex p-1.5 rounded-2xl gap-1', isDark ? 'bg-black/40 border border-white/5' : 'bg-slate-100 border border-slate-200')}>
                {['Sign In','Register'].map((label, i) => (
                  <button key={label} type="button" onClick={() => { setIsLogin(i === 0); setErrors({}); }}
                    className={cn('flex-1 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all',
                      (isLogin ? i === 0 : i === 1)
                        ? isDark ? 'bg-white text-black shadow-xl' : 'bg-slate-900 text-white shadow-md'
                        : isDark ? 'text-white/40 hover:text-white' : 'text-slate-500 hover:text-slate-900')}>
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">

              {/* Signup extras */}
              {!isLogin && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <input type="text" placeholder="Username *" value={formData.username}
                      onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                      className={inpCls('username')} />
                    {errors.username && <p className="text-red-500 text-[10px] font-bold mt-1 ml-1">{errors.username}</p>}
                  </div>
                  <div>
                    <input type="tel" placeholder="Phone (10 digits) *" inputMode="numeric" maxLength={10}
                      value={formData.phone}
                      onInput={(e) => { e.currentTarget.value = e.currentTarget.value.replace(/\D/g,'').slice(0,10); }}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value.replace(/\D/g,'').slice(0,10) })}
                      className={cn(inpCls('phone'),
                        formData.phone.length > 0 && formData.phone.length < 10 && 'border-amber-500/60',
                        formData.phone.length === 10 && '!border-emerald-500/60')} />
                    {errors.phone && <p className="text-red-500 text-[10px] font-bold mt-1 ml-1">{errors.phone}</p>}
                  </div>
                </div>
              )}

              {/* Email */}
              <div>
                <div className="relative">
                  <input type={isLogin ? 'text' : 'email'}
                    placeholder={isLogin ? 'Email or Username' : 'Email (Gmail / Yahoo / Outlook) *'}
                    value={isLogin ? loginId : formData.email}
                    onChange={(e) => isLogin ? setLoginId(e.target.value) : setFormData({ ...formData, email: e.target.value })}
                    className={cn(inpCls('email'), showVerifiedBadge && 'pr-28')} />
                  {showVerifiedBadge && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1.5 rounded-full pointer-events-none">
                      <CheckCircle className="w-3 h-3 text-emerald-500" />
                      <span className="text-emerald-500 text-[9px] font-black uppercase">Verified</span>
                    </div>
                  )}
                </div>
                {errors.email && <p className="text-red-500 text-[10px] font-bold mt-1 ml-1">{errors.email}</p>}
                {!isLogin && !errors.email && (
                  <p className={cn('text-[10px] mt-1 ml-1 font-medium', isDark ? 'text-white/20' : 'text-slate-400')}>
                    Gmail · Yahoo · Outlook / Hotmail / Live only
                  </p>
                )}
              </div>

              {/* Password */}
              <div className="space-y-2">
                <div className="relative">
                  <input type={showPw ? 'text' : 'password'} placeholder="Password *"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className={cn(inpCls('password'), 'pr-12')} />
                  <button type="button" onClick={() => setShowPw((v) => !v)}
                    className={cn('absolute right-4 top-1/2 -translate-y-1/2 transition-colors', isDark ? 'text-white/30 hover:text-white' : 'text-slate-400 hover:text-slate-700')}>
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.password && <p className="text-red-500 text-[10px] font-bold ml-1">{errors.password}</p>}

                {/* Strength meter — signup only */}
                <AnimatePresence>
                  {!isLogin && formData.password.length > 0 && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                      className={cn('rounded-2xl p-4 border space-y-3 overflow-hidden', isDark ? 'bg-black/50 border-white/8' : 'bg-slate-50 border-slate-200')}>
                      {/* Bar */}
                      <div className="flex items-center gap-3">
                        <div className="flex gap-1.5 flex-1 h-2">
                          {[0,1,2,3].map((i) => (
                            <motion.div key={i} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: i * 0.05 }}
                              className={cn('flex-1 rounded-full origin-left transition-colors duration-300',
                                i < strength.score ? strength.bar : isDark ? 'bg-white/8' : 'bg-slate-200')} />
                          ))}
                        </div>
                        {strength.label && (
                          <span className={cn('text-[11px] font-black uppercase tracking-widest shrink-0', strength.color)}>
                            {strength.label}
                          </span>
                        )}
                      </div>
                      {/* Checklist */}
                      <div className="grid grid-cols-2 gap-y-2 gap-x-4">
                        {RULES.map(({ key, label, required }) => {
                          const done = strength.checks[key];
                          return (
                            <div key={key} className="flex items-center gap-2">
                              <div className={cn('w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 transition-all duration-200',
                                done ? 'bg-emerald-500 border-emerald-500'
                                     : required ? isDark ? 'border-white/20 bg-transparent' : 'border-slate-300 bg-transparent'
                                               : isDark ? 'border-white/10 bg-transparent' : 'border-slate-200 bg-transparent')}>
                                {done && (
                                  <motion.svg initial={{ scale: 0 }} animate={{ scale: 1 }} width="8" height="8" viewBox="0 0 8 8">
                                    <polyline points="1,4 3,6 7,2" fill="none" stroke="black" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                  </motion.svg>
                                )}
                              </div>
                              <span className={cn('text-[10px] font-semibold transition-colors',
                                done ? 'text-emerald-500'
                                     : required ? isDark ? 'text-white/50' : 'text-slate-500'
                                               : isDark ? 'text-white/25' : 'text-slate-400')}>
                                {label}
                                {!required && <span className={cn('ml-1 text-[9px]', isDark ? 'text-white/20' : 'text-slate-300')}>+bonus</span>}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Company (signup) */}
              {!isLogin && (
                <input type="text" placeholder="Company Name (optional)" value={formData.companyName}
                  onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                  className={inpCls()} />
              )}

              {errors.general && <p className="text-red-500 text-xs font-bold text-center py-1">{errors.general}</p>}

              <button type="submit"
                disabled={isLoading || (!isLogin && formData.password.length > 0 && !strength.valid)}
                className={cn('w-full bg-emerald-500 text-black font-black py-5 rounded-2xl uppercase tracking-[0.2em] text-xs shadow-xl shadow-emerald-500/20 mt-1 transition-all',
                  isLoading || (!isLogin && formData.password.length > 0 && !strength.valid)
                    ? 'opacity-50 cursor-not-allowed'
                    : 'hover:scale-[1.02] active:scale-[0.98]')}>
                {isLoading ? 'Calibrating…' : isLogin ? 'Access Portal' : 'Create Account'}
              </button>

              {isLogin && (
                <div className={cn('pt-4 text-center border-t', isDark ? 'border-white/5' : 'border-slate-100')}>
                  <button type="button" onClick={() => { setIsLogin(false); setErrors({}); }}
                    className={cn('text-[10px] font-black uppercase tracking-widest transition-colors',
                      isDark ? 'text-white/30 hover:text-emerald-400' : 'text-slate-400 hover:text-emerald-600')}>
                    No account? Register here →
                  </button>
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;
