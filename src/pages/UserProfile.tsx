import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User, Lock, KeyRound, MailCheck, CheckCircle, Loader2,
  Eye, EyeOff, Calendar, ShieldCheck, AlertTriangle, ArrowLeft,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeProvider';
import { cn } from '../utils';
import { getSmtpConfig, sendPasswordResetOTP, verifyResetToken } from '../utils/emailApi';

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
  { key: 'length',  label: '8+ characters',      required: true  },
  { key: 'upper',   label: '1 uppercase letter',  required: true  },
  { key: 'digits',  label: '2+ digits',           required: true  },
  { key: 'special', label: 'Special char (bonus)', required: false },
] as const;

type PwMethod = 'current' | 'email';
type OtpStep  = 'idle' | 'sending' | 'sent' | 'verifying';

// ── Reusable strength widget ──────────────────────────────────────────────
const StrengthMeter: React.FC<{ pw: string; isDark: boolean }> = ({ pw, isDark }) => {
  const s = checkStrength(pw);
  if (!pw.length) return null;
  return (
    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
      className={cn('rounded-2xl p-4 border space-y-3 overflow-hidden', isDark ? 'bg-black/50 border-white/8' : 'bg-slate-50 border-slate-200')}>
      <div className="flex items-center gap-3">
        <div className="flex gap-1.5 flex-1 h-2">
          {[0,1,2,3].map((i) => (
            <div key={i} className={cn('flex-1 rounded-full transition-colors duration-300', i < s.score ? s.bar : isDark ? 'bg-white/8' : 'bg-slate-200')} />
          ))}
        </div>
        {s.label && <span className={cn('text-[11px] font-black uppercase tracking-widest shrink-0', s.color)}>{s.label}</span>}
      </div>
      <div className="grid grid-cols-2 gap-y-2 gap-x-4">
        {RULES.map(({ key, label, required }) => {
          const done = s.checks[key];
          return (
            <div key={key} className="flex items-center gap-2">
              <div className={cn('w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 transition-all',
                done ? 'bg-emerald-500 border-emerald-500' : required ? isDark ? 'border-white/20' : 'border-slate-300' : isDark ? 'border-white/10' : 'border-slate-200')}>
                {done && <svg width="8" height="8" viewBox="0 0 8 8"><polyline points="1,4 3,6 7,2" fill="none" stroke="black" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>}
              </div>
              <span className={cn('text-[10px] font-semibold', done ? 'text-emerald-500' : required ? isDark ? 'text-white/50' : 'text-slate-500' : isDark ? 'text-white/25' : 'text-slate-400')}>
                {label}{!required && <span className="ml-1 text-[9px] opacity-50">+bonus</span>}
              </span>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
};

// ── PwInput helper ────────────────────────────────────────────────────────
const PwInput: React.FC<{ value: string; onChange: (v: string) => void; placeholder?: string; show: boolean; onToggle: () => void; inputCls: string; extraCls?: string }> = ({ value, onChange, placeholder, show, onToggle, inputCls, extraCls }) => (
  <div className="relative">
    <input type={show ? 'text' : 'password'} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder || '••••••••'}
      className={cn(inputCls, 'pr-12', extraCls)} />
    <button type="button" onClick={onToggle} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:text-white/30 dark:hover:text-white transition-colors">
      {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
    </button>
  </div>
);

// ── Main component ────────────────────────────────────────────────────────
const UserProfile: React.FC = () => {
  const { user, changeUsername, nameChangeCooldownDays, changeUserPasswordWithCurrent, changeUserPassword } = useAuth();
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const NAME_CHANGE_DAYS = 14;

  // Name
  const [newName, setNewName]     = useState(user?.username || '');
  const [nameError, setNameError] = useState('');
  const cooldown    = nameChangeCooldownDays();
  const canChange   = cooldown === 0;

  // Password – method 1
  const [pwMethod, setPwMethod] = useState<PwMethod>('current');
  const [curPw, setCurPw]   = useState('');
  const [newPw, setNewPw]   = useState('');
  const [conPw, setConPw]   = useState('');
  const [show, setShow]     = useState({ cur: false, new: false, con: false });
  const strength = checkStrength(newPw);

  // Password – method 2 (OTP)
  const [otpStep, setOtpStep]   = useState<OtpStep>('idle');
  const [otpToken, setOtpToken] = useState('');
  const [otpVal, setOtpVal]     = useState('');
  const [otpNew, setOtpNew]     = useState('');
  const [otpCon, setOtpCon]     = useState('');
  const [showOtp, setShowOtp]   = useState({ new: false, con: false });
  const otpStr = checkStrength(otpNew);

  const resetForms = () => {
    setCurPw(''); setNewPw(''); setConPw('');
    setOtpStep('idle'); setOtpToken(''); setOtpVal(''); setOtpNew(''); setOtpCon('');
  };

  const handleNameSave = () => {
    if (newName.trim() === user?.username) { toast.info('Name unchanged'); return; }
    const err = changeUsername(newName);
    if (err) { setNameError(err); return; }
    setNameError('');
    toast.success('Display name updated!');
  };

  const handlePwViaCurrent = () => {
    if (!curPw)           { toast.error('Enter your current password'); return; }
    if (!strength.valid)  { toast.error('Password does not meet requirements'); return; }
    if (newPw !== conPw)  { toast.error('Passwords do not match'); return; }
    if (!changeUserPasswordWithCurrent(curPw, newPw)) { toast.error('Current password is incorrect'); return; }
    toast.success('Password updated!');
    resetForms();
  };

  const handleSendOTP = async () => {
    const cfg = getSmtpConfig();
    if (!cfg?.user || !cfg?.pass) { toast.error('Email service not configured — contact admin'); return; }
    // Send OTP to user's own email
    setOtpStep('sending');
    const r = await sendPasswordResetOTP({ ...cfg, adminEmail: user!.email });
    if (!r.success) { toast.error(r.error || 'Failed to send OTP'); setOtpStep('idle'); return; }
    setOtpToken(r.token!);
    setOtpStep('sent');
    toast.success(`OTP sent to ${user?.email}`);
  };

  const handleVerifyOTP = async () => {
    if (!otpVal.trim())   { toast.error('Enter the OTP'); return; }
    if (!otpStr.valid)    { toast.error('Password does not meet requirements'); return; }
    if (otpNew !== otpCon){ toast.error('Passwords do not match'); return; }
    setOtpStep('verifying');
    const r = await verifyResetToken(otpToken, otpVal);
    if (!r.success) { toast.error(r.error || 'OTP verification failed'); setOtpStep('sent'); return; }
    changeUserPassword(otpNew);
    toast.success('Password reset successfully!');
    resetForms();
  };

  // Styles
  const card  = cn('rounded-3xl border p-6 sm:p-8 transition-colors', isDark ? 'bg-white/[0.03] border-white/8' : 'bg-white border-slate-200 shadow-sm');
  const inp   = cn('w-full border rounded-2xl px-5 py-3.5 outline-none text-sm font-semibold transition-all',
    isDark ? 'bg-black/60 border-white/10 text-white placeholder:text-white/20 focus:border-emerald-500'
           : 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-emerald-500');
  const lbl   = cn('text-[10px] font-black uppercase tracking-widest mb-1.5 block', isDark ? 'text-white/30' : 'text-slate-500');
  const primaryBtn = (disabled = false) => cn(
    'w-full font-black py-4 rounded-2xl uppercase tracking-widest text-[10px] bg-emerald-500 text-black transition-all shadow-lg shadow-emerald-500/10',
    disabled ? 'opacity-50 cursor-not-allowed' : 'hover:scale-[1.02] active:scale-[0.98]',
  );
  const ghostBtn = cn('w-full font-black py-4 rounded-2xl uppercase tracking-widest text-[10px] border transition-all flex items-center justify-center gap-2',
    isDark ? 'bg-white/5 border-white/10 text-white hover:bg-white hover:text-black' : 'bg-slate-100 border-slate-200 text-slate-900 hover:bg-slate-900 hover:text-white');

  return (
    <div className={cn('min-h-screen pt-28 pb-20 px-4 transition-colors duration-300', isDark ? 'bg-[#080808]' : 'bg-slate-50')}>
      <div className="max-w-2xl mx-auto space-y-6">

        {/* Back */}
        <Link to="/" className={cn('inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-widest transition-colors',
          isDark ? 'text-white/30 hover:text-emerald-500' : 'text-slate-400 hover:text-emerald-600')}>
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
        </Link>

        {/* Header */}
        <div>
          <h1 className={cn('text-4xl sm:text-5xl font-black uppercase tracking-tighter mb-1', isDark ? 'text-white' : 'text-slate-900')}>
            My Profile.
          </h1>
          <p className={cn('text-sm font-medium', isDark ? 'text-white/30' : 'text-slate-500')}>
            Manage your display name and account security.
          </p>
        </div>

        {/* ── Account card ── */}
        <div className={card}>
          <div className="flex items-center gap-4 mb-5">
            <div className="w-14 h-14 bg-emerald-500 rounded-2xl flex items-center justify-center text-black text-2xl font-black shadow-lg shadow-emerald-500/20 shrink-0">
              {user?.username?.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className={cn('font-black text-xl uppercase tracking-tight truncate', isDark ? 'text-white' : 'text-slate-900')}>{user?.username}</p>
              <p className={cn('text-xs font-medium truncate', isDark ? 'text-white/30' : 'text-slate-500')}>{user?.email}</p>
            </div>
          </div>
          <div className={cn('grid grid-cols-3 gap-3 pt-5 border-t', isDark ? 'border-white/5' : 'border-slate-100')}>
            {[['Role','Customer'], ['Company', user?.companyName || '—'], ['Phone', user?.phone || '—']].map(([l, v]) => (
              <div key={l}>
                <p className={cn('text-[9px] font-black uppercase tracking-widest mb-0.5', isDark ? 'text-white/20' : 'text-slate-400')}>{l}</p>
                <p className={cn('text-sm font-black uppercase truncate', isDark ? 'text-white' : 'text-slate-900')}>{v}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Name change card ── */}
        <div className={card}>
          <div className="flex items-center gap-3 mb-5">
            <div className={cn('w-10 h-10 rounded-2xl flex items-center justify-center shrink-0', isDark ? 'bg-emerald-500/10' : 'bg-emerald-50')}>
              <User className="w-5 h-5 text-emerald-500" />
            </div>
            <div>
              <h2 className={cn('text-sm font-black uppercase tracking-tight', isDark ? 'text-white' : 'text-slate-900')}>Display Name</h2>
              <p className={cn('text-[10px] font-bold', isDark ? 'text-white/30' : 'text-slate-400')}>
                Can be changed once every {NAME_CHANGE_DAYS} days
              </p>
            </div>
          </div>

          {!canChange && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className={cn('flex items-start gap-3 rounded-2xl px-4 py-3 mb-5 border', isDark ? 'bg-amber-500/5 border-amber-500/20' : 'bg-amber-50 border-amber-200')}>
              <Calendar className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <p className={cn('text-xs font-bold leading-relaxed', isDark ? 'text-amber-400' : 'text-amber-700')}>
                Locked for <strong>{cooldown} more day{cooldown > 1 ? 's' : ''}</strong>.
                Last changed: {user?.lastNameChange ? new Date(user.lastNameChange).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
              </p>
            </motion.div>
          )}

          <div className="space-y-4">
            <div>
              <label className={lbl}>New Display Name</label>
              <input type="text" value={newName}
                onChange={(e) => { setNewName(e.target.value); setNameError(''); }}
                disabled={!canChange}
                placeholder="Enter your new name"
                className={cn(inp, !canChange && 'opacity-50 cursor-not-allowed')} />
              {nameError && <p className="text-red-500 text-[10px] font-bold mt-1 ml-1">{nameError}</p>}
            </div>
            <button onClick={handleNameSave} disabled={!canChange || !newName.trim()}
              className={primaryBtn(!canChange || !newName.trim())}>
              Save Name
            </button>
          </div>
        </div>

        {/* ── Password change card ── */}
        <div className={card}>
          <div className="flex items-center gap-3 mb-5">
            <div className={cn('w-10 h-10 rounded-2xl flex items-center justify-center shrink-0', isDark ? 'bg-emerald-500/10' : 'bg-emerald-50')}>
              <Lock className="w-5 h-5 text-emerald-500" />
            </div>
            <div>
              <h2 className={cn('text-sm font-black uppercase tracking-tight', isDark ? 'text-white' : 'text-slate-900')}>Change Password</h2>
              <p className={cn('text-[10px] font-bold', isDark ? 'text-white/30' : 'text-slate-400')}>Choose verification method</p>
            </div>
          </div>

          {/* Tabs */}
          <div className={cn('flex p-1.5 rounded-2xl border mb-6', isDark ? 'bg-black/40 border-white/5' : 'bg-slate-100 border-slate-200')}>
            {(['current','email'] as PwMethod[]).map((m) => (
              <button key={m} onClick={() => { setPwMethod(m); resetForms(); }}
                className={cn('flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all',
                  pwMethod === m
                    ? isDark ? 'bg-white text-black shadow-xl' : 'bg-slate-900 text-white shadow-md'
                    : isDark ? 'text-white/40 hover:text-white' : 'text-slate-500 hover:text-slate-900')}>
                {m === 'current' ? <><KeyRound className="w-3 h-3" /> Current PW</> : <><MailCheck className="w-3 h-3" /> Email OTP</>}
              </button>
            ))}
          </div>

          {/* ── Method 1 ── */}
          {pwMethod === 'current' && (
            <div className="space-y-4">
              <div>
                <label className={lbl}>Current Password</label>
                <PwInput value={curPw} onChange={setCurPw} show={show.cur} onToggle={() => setShow(p => ({ ...p, cur: !p.cur }))} inputCls={inp} />
              </div>

              <div className="space-y-2">
                <label className={lbl}>New Password</label>
                <PwInput value={newPw} onChange={setNewPw} placeholder="8+ chars · 1 uppercase · 2 digits"
                  show={show.new} onToggle={() => setShow(p => ({ ...p, new: !p.new }))} inputCls={inp} />
                <AnimatePresence>
                  {newPw.length > 0 && <StrengthMeter pw={newPw} isDark={isDark} />}
                </AnimatePresence>
              </div>

              <div>
                <label className={lbl}>Confirm New Password</label>
                <PwInput value={conPw} onChange={setConPw} show={show.con}
                  onToggle={() => setShow(p => ({ ...p, con: !p.con }))} inputCls={inp}
                  extraCls={conPw.length > 0 && conPw !== newPw ? 'border-red-500/60' : ''} />
                {conPw.length > 0 && conPw !== newPw && <p className="text-red-500 text-[10px] font-bold mt-1 ml-1">Passwords do not match</p>}
              </div>

              <button onClick={handlePwViaCurrent} disabled={!strength.valid || !curPw || newPw !== conPw}
                className={primaryBtn(!strength.valid || !curPw || newPw !== conPw)}>
                Update Password
              </button>
            </div>
          )}

          {/* ── Method 2: OTP ── */}
          {pwMethod === 'email' && (
            <div className="space-y-4">
              {/* OTP destination */}
              <div className={cn('rounded-2xl px-4 py-3 border flex items-center gap-3', isDark ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-emerald-50 border-emerald-200')}>
                <MailCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                <div>
                  <p className={cn('text-[9px] font-black uppercase tracking-widest mb-0.5', isDark ? 'text-emerald-500/50' : 'text-emerald-600/60')}>OTP will be sent to</p>
                  <p className={cn('text-sm font-bold', isDark ? 'text-white' : 'text-slate-900')}>{user?.email}</p>
                </div>
              </div>

              {otpStep === 'idle' && (
                <button onClick={handleSendOTP} className={ghostBtn}>
                  <MailCheck className="w-4 h-4" /> Send OTP to My Email
                </button>
              )}

              {otpStep === 'sending' && (
                <div className="flex items-center justify-center gap-3 py-5">
                  <Loader2 className="w-5 h-5 animate-spin text-emerald-500" />
                  <span className={cn('text-[10px] font-black uppercase tracking-widest', isDark ? 'text-white/40' : 'text-slate-400')}>Sending…</span>
                </div>
              )}

              {(otpStep === 'sent' || otpStep === 'verifying') && (
                <>
                  <div className={cn('rounded-2xl px-4 py-3 border flex items-center gap-3', isDark ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-emerald-50 border-emerald-200')}>
                    <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                    <p className={cn('text-xs font-bold', isDark ? 'text-emerald-400' : 'text-emerald-700')}>OTP sent — check your inbox.</p>
                  </div>

                  <div>
                    <label className={lbl}>Enter OTP (6 digits)</label>
                    <input type="text" inputMode="numeric" maxLength={6}
                      value={otpVal}
                      onChange={(e) => setOtpVal(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="• • • • • •"
                      className={cn(inp, 'text-center text-2xl tracking-[0.5em] font-black')} />
                  </div>

                  <div className="space-y-2">
                    <label className={lbl}>New Password</label>
                    <PwInput value={otpNew} onChange={setOtpNew} placeholder="8+ chars · 1 uppercase · 2 digits"
                      show={showOtp.new} onToggle={() => setShowOtp(p => ({ ...p, new: !p.new }))} inputCls={inp} />
                    <AnimatePresence>
                      {otpNew.length > 0 && <StrengthMeter pw={otpNew} isDark={isDark} />}
                    </AnimatePresence>
                  </div>

                  <div>
                    <label className={lbl}>Confirm New Password</label>
                    <PwInput value={otpCon} onChange={setOtpCon} show={showOtp.con}
                      onToggle={() => setShowOtp(p => ({ ...p, con: !p.con }))} inputCls={inp}
                      extraCls={otpCon.length > 0 && otpCon !== otpNew ? 'border-red-500/60' : ''} />
                    {otpCon.length > 0 && otpCon !== otpNew && <p className="text-red-500 text-[10px] font-bold mt-1 ml-1">Passwords do not match</p>}
                  </div>

                  <button onClick={handleVerifyOTP}
                    disabled={otpStep === 'verifying' || !otpStr.valid || otpNew !== otpCon || !otpVal.trim()}
                    className={cn(primaryBtn(otpStep === 'verifying' || !otpStr.valid || otpNew !== otpCon || !otpVal.trim()), 'flex items-center justify-center gap-2')}>
                    {otpStep === 'verifying' ? <><Loader2 className="w-4 h-4 animate-spin" /> Verifying…</> : <><ShieldCheck className="w-4 h-4" /> Verify & Set Password</>}
                  </button>

                  <button onClick={() => { setOtpStep('idle'); setOtpToken(''); setOtpVal(''); }}
                    className={cn('w-full text-[10px] font-black uppercase tracking-widest text-center py-2 transition-colors', isDark ? 'text-white/20 hover:text-white' : 'text-slate-400 hover:text-slate-900')}>
                    Resend OTP
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        {/* Notice */}
        <div className={cn('rounded-2xl px-5 py-4 border flex items-start gap-3', isDark ? 'bg-white/[0.02] border-white/5' : 'bg-slate-100 border-slate-200')}>
          <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
          <p className={cn('text-xs font-medium leading-relaxed', isDark ? 'text-white/30' : 'text-slate-500')}>
            Email address and phone number cannot be changed after registration. Contact support if needed.
          </p>
        </div>

      </div>
    </div>
  );
};

export default UserProfile;
