import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, Eye, EyeOff, ShieldCheck, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { cn } from '../utils';
import { getSmtpConfig, verifyEmail, isEmailVerified } from '../utils/emailApi';
import { toast } from 'sonner';

// ─── Password strength helpers ────────────────────────────────────────────────
interface StrengthResult {
  score: number;          // 0–4
  label: string;
  color: string;
  checks: {
    length: boolean;
    upper: boolean;
    digits: boolean;       // at least 2 digits
    special: boolean;
  };
  valid: boolean;         // all required checks pass
}

function checkStrength(pw: string): StrengthResult {
  const checks = {
    length:  pw.length >= 8,
    upper:   /[A-Z]/.test(pw),
    digits:  (pw.match(/\d/g) || []).length >= 2,
    special: /[^A-Za-z0-9]/.test(pw),
  };
  const passed = Object.values(checks).filter(Boolean).length;
  const labels  = ['', 'Weak', 'Fair', 'Good', 'Strong'];
  const colors  = ['', 'text-red-500', 'text-amber-500', 'text-yellow-400', 'text-emerald-500'];
  return {
    score: passed,
    label: labels[passed] || '',
    color: colors[passed] || '',
    checks,
    // Must pass the three required rules even if "special" is optional
    valid: checks.length && checks.upper && checks.digits,
  };
}

const STRENGTH_BARS = [
  'bg-red-500',
  'bg-amber-500',
  'bg-yellow-400',
  'bg-emerald-500',
];

const Auth: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [loginId, setLoginId] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [formData, setFormData] = useState({
    username:     '',
    email:        '',
    password:     '',
    companyName:  '',
    phone:        '',
    businessType: 'Retail',
  });
  const [error, setError]       = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const strength = checkStrength(formData.password);

  const { userLogin, userSignup, isAuthenticated, user, markEmailVerified } = useAuth();
  const navigate  = useNavigate();
  const location  = useLocation();
  const from      = (location.state as any)?.from?.pathname || '/';

  useEffect(() => {
    if (isAuthenticated) {
      if (user?.role === 'admin') navigate('/admin/dashboard', { replace: true });
      else navigate('/', { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // ── Signup validations ──────────────────────────────────────────────────
    if (!isLogin) {
      if (!formData.username || !formData.email || !formData.password || !formData.phone) {
        setError('Incomplete form. Please fill all marked fields.');
        return;
      }

      // Exactly 10 digits
      if (!/^\d{10}$/.test(formData.phone)) {
        setError('Phone number must be exactly 10 digits.');
        return;
      }

      // Strong password: min 8 chars, 1 capital, 2 digits
      if (!strength.valid) {
        setError('Password must be at least 8 characters, include 1 uppercase letter and 2 digits.');
        return;
      }
    }

    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 600));

    try {
      if (isLogin) {
        const success = userLogin(loginId, formData.password);
        if (success) {
          const savedUser = JSON.parse(localStorage.getItem('tree_design_user') || '{}');
          navigate(savedUser.role === 'admin' ? '/admin/dashboard' : from, { replace: true });
        } else {
          setError('Incorrect credentials. Please try again.');
        }
      } else {
        const success = userSignup(formData.username, formData.email, formData.password, {
          companyName:  formData.companyName,
          phone:        formData.phone,
          businessType: formData.businessType,
        });

        if (success) {
          const smtpConfig = getSmtpConfig();
          if (smtpConfig?.user && smtpConfig?.pass) {
            const vResult = await verifyEmail(smtpConfig, formData.email, formData.username);
            if (vResult.success) {
              markEmailVerified(formData.email);
              toast.success('Welcome! A verification email has been sent to your inbox.');
            }
          }
          navigate(from, { replace: true });
        } else {
          setError('Username or Email is already registered.');
        }
      }
    } catch {
      setError('An authentication error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  const showVerifiedBadge = !isLogin && formData.email && isEmailVerified(formData.email);

  return (
    <div className={cn(
      'min-h-screen flex items-center justify-center px-6 transition-all duration-700 bg-dot pt-20 relative overflow-hidden',
      'bg-[#080808]',
    )}>
      {/* Background accents */}
      <div className={cn('absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full -z-10', isLogin ? 'opacity-20' : 'opacity-40')}>
        <div className={cn('absolute top-0 right-0 w-[500px] h-[500px] rounded-full blur-[120px]', isLogin ? 'bg-blue-500/20' : 'bg-emerald-500/30')} />
        <div className={cn('absolute bottom-0 left-0 w-[500px] h-[500px] rounded-full blur-[120px]', isLogin ? 'bg-emerald-500/20' : 'bg-blue-500/30')} />
      </div>

      <div className="max-w-[1200px] w-full grid lg:grid-cols-2 gap-20 items-center relative z-10">

        {/* Editorial side */}
        <div className="hidden lg:block">
          <span className="text-emerald-500 font-black uppercase tracking-[0.5em] text-[10px] block mb-10">Access Portal</span>
          <h1 className="text-giant mb-12">
            <span className="block">Join the</span>
            <span className="block text-emerald-500 italic">Network.</span>
          </h1>
          <p className="text-white/40 text-xl font-medium leading-relaxed max-w-md italic">
            "Precision is not just a standard, it's our identity."
          </p>
        </div>

        {/* Form */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white/5 border border-white/10 p-8 md:p-16 rounded-[60px] shadow-2xl relative overflow-hidden backdrop-blur-sm"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-[100px] -mr-32 -mt-32" />

          <div className="relative z-10">
            <header className="mb-12">
              <h2 className="text-5xl font-black text-white uppercase tracking-tighter mb-8">
                {isLogin ? 'Identity.' : 'Registry.'}
              </h2>
              <div className="flex bg-black/40 p-1.5 rounded-2xl border border-white/5 w-fit">
                <button
                  type="button"
                  onClick={() => { setIsLogin(true); setError(''); }}
                  className={cn('px-8 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all',
                    isLogin ? 'bg-white text-black shadow-xl' : 'text-white/40 hover:text-white')}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => { setIsLogin(false); setError(''); }}
                  className={cn('px-8 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all',
                    !isLogin ? 'bg-white text-black shadow-xl' : 'text-white/40 hover:text-white')}
                >
                  Register
                </button>
              </div>
            </header>

            <form onSubmit={handleSubmit} className="space-y-6">

              {/* ── Signup-only fields ── */}
              {!isLogin && (
                <div className="grid grid-cols-2 gap-4">
                  <input
                    type="text" required placeholder="Username"
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    className="w-full bg-black border border-white/10 rounded-2xl px-6 py-4 outline-none focus:border-emerald-500 transition-all text-white font-bold"
                  />
                  {/* Phone — 10 digits only */}
                  <input
                    type="tel" required placeholder="Phone (10 digits)"
                    inputMode="numeric"
                    maxLength={10}
                    value={formData.phone}
                    onInput={(e) => {
                      const el = e.currentTarget;
                      el.value = el.value.replace(/\D/g, '').slice(0, 10);
                    }}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                    className={cn(
                      'w-full bg-black border border-white/10 rounded-2xl px-6 py-4 outline-none focus:border-emerald-500 transition-all text-white font-bold',
                      formData.phone.length > 0 && formData.phone.length < 10 && 'border-amber-500/50',
                      formData.phone.length === 10 && 'border-emerald-500/50',
                    )}
                  />
                </div>
              )}

              {/* Email / identifier */}
              <div className="relative">
                <input
                  type={isLogin ? 'text' : 'email'}
                  required
                  placeholder={isLogin ? 'Email or Username' : 'Email Address'}
                  value={isLogin ? loginId : formData.email}
                  onChange={(e) => isLogin
                    ? setLoginId(e.target.value)
                    : setFormData({ ...formData, email: e.target.value })}
                  className={cn(
                    'w-full bg-black border border-white/10 rounded-2xl px-6 py-4 outline-none focus:border-emerald-500 transition-all text-white font-bold',
                    showVerifiedBadge && 'pr-28 border-emerald-500/40',
                  )}
                />
                {showVerifiedBadge && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1.5 rounded-full">
                    <CheckCircle className="w-3 h-3 text-emerald-500" />
                    <span className="text-emerald-500 text-[9px] font-black uppercase tracking-wider">Verified</span>
                  </div>
                )}
              </div>

              {/* Password */}
              <div className="space-y-3">
                <div className="relative">
                  <input
                    type={showPw ? 'text' : 'password'}
                    required
                    placeholder="Password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full bg-black border border-white/10 rounded-2xl px-6 py-4 pr-14 outline-none focus:border-emerald-500 transition-all text-white font-bold"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white transition-colors"
                  >
                    {showPw ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>

                {/* Strength indicator — only on signup */}
                <AnimatePresence>
                  {!isLogin && formData.password.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      className="space-y-3"
                    >
                      {/* Bar */}
                      <div className="flex gap-1.5 h-1">
                        {[0, 1, 2, 3].map((i) => (
                          <div
                            key={i}
                            className={cn(
                              'flex-1 rounded-full transition-all duration-300',
                              i < strength.score ? STRENGTH_BARS[strength.score - 1] : 'bg-white/10',
                            )}
                          />
                        ))}
                      </div>

                      {/* Label + checklist */}
                      <div className="flex items-start justify-between gap-4">
                        <ul className="space-y-1">
                          {[
                            { key: 'length',  label: 'At least 8 characters',   done: strength.checks.length  },
                            { key: 'upper',   label: '1 uppercase letter',       done: strength.checks.upper   },
                            { key: 'digits',  label: '2 or more digits',         done: strength.checks.digits  },
                            { key: 'special', label: 'Special character (bonus)', done: strength.checks.special },
                          ].map(({ key, label, done }) => (
                            <li key={key} className={cn('flex items-center gap-2 text-[9px] font-bold uppercase tracking-widest transition-colors', done ? 'text-emerald-500' : 'text-white/30')}>
                              <span className={cn('w-3 h-3 rounded-full border flex items-center justify-center shrink-0 transition-all', done ? 'bg-emerald-500 border-emerald-500' : 'border-white/20')}>
                                {done && <span className="text-black text-[8px]">✓</span>}
                              </span>
                              {label}
                            </li>
                          ))}
                        </ul>
                        {strength.label && (
                          <span className={cn('text-[10px] font-black uppercase tracking-widest shrink-0 mt-0.5', strength.color)}>
                            {strength.label}
                          </span>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Company (signup only) */}
              {!isLogin && (
                <input
                  type="text"
                  placeholder="Company Name (Required for Business)"
                  value={formData.companyName}
                  onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                  className="w-full bg-black border border-white/10 rounded-2xl px-6 py-4 outline-none focus:border-emerald-500 transition-all text-white font-bold"
                />
              )}

              {error && (
                <p className="text-red-500 text-xs font-bold uppercase tracking-widest text-center">{error}</p>
              )}

              <button
                type="submit"
                disabled={isLoading || (!isLogin && !strength.valid && formData.password.length > 0)}
                className="w-full bg-emerald-500 text-black font-black py-5 rounded-2xl hover:scale-105 active:scale-95 transition-all uppercase tracking-[0.2em] shadow-[0_0_50px_rgba(16,185,129,0.2)] disabled:opacity-60 disabled:scale-100 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Calibrating...' : isLogin ? 'Access Portal' : 'Establish Business ID'}
              </button>

              {isLogin && (
                <div className="pt-6 text-center border-t border-white/5">
                  <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest mb-4">No enterprise ID yet?</p>
                  <button
                    type="button"
                    onClick={() => setIsLogin(false)}
                    className="w-full py-4 rounded-2xl border border-white/10 text-[10px] font-black uppercase tracking-widest text-white hover:bg-white hover:text-black transition-all"
                  >
                    Create a new business account
                  </button>
                </div>
              )}
            </form>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Auth;
