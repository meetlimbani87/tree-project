import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuotes } from '../context/QuoteContext';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeProvider';
import { STATUS_COLORS, QuoteStatus } from '../data/constants';
import { cn, formatDate } from '../utils';
import {
  LogOut, Search, User, Mail, Package, Layers, ArrowRight,
  CheckCircle2, XCircle, Clock, Eye, Settings, ShieldCheck, X,
  CalendarDays, AlertTriangle, CheckCircle, TrendingUp, Timer,
  LayoutGrid, KeyRound, MailCheck, Loader2, Wifi, MoreVertical,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  getSmtpConfig, saveSmtpConfig, testSmtp,
  sendPasswordResetOTP, verifyResetToken, sendStatusUpdate, sendDateUpdate,
  type SmtpConfig,
} from '../utils/emailApi';

type TimeFilter = 'All' | 'Overdue' | 'Due Soon' | 'Completed';
type PwMethod   = 'current' | 'email';
type OtpStep    = 'idle' | 'sending' | 'sent' | 'verifying';

const DEFAULT_SMTP: SmtpConfig = {
  host: 'smtp.gmail.com', port: '587', user: '', pass: '',
  fromName: 'Tree Design Studio', adminEmail: 'meetlimbani87@gmail.com',
};

const AdminDashboard: React.FC = () => {
  const { quotes, updateQuoteStatus } = useQuotes();
  const { logout, changeAdminPassword, changeAdminPasswordWithCurrent } = useAuth();
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [search, setSearch]         = useState('');
  const [filter, setFilter]         = useState<QuoteStatus | 'All'>('All');
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('All');
  const [selectedQuoteId, setSelectedQuoteId] = useState<string | null>(null);
  const [mobileActionsOpen, setMobileActionsOpen] = useState(false);

  // Password dialog
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [pwMethod, setPwMethod]     = useState<PwMethod>('current');
  const [currentPw, setCurrentPw]   = useState('');
  const [newPw, setNewPw]           = useState('');
  const [confirmPw, setConfirmPw]   = useState('');
  const [otpStep, setOtpStep]       = useState<OtpStep>('idle');
  const [otpToken, setOtpToken]     = useState('');
  const [otpValue, setOtpValue]     = useState('');
  const [otpNewPw, setOtpNewPw]     = useState('');
  const [otpConfirmPw, setOtpConfirmPw] = useState('');

  // SMTP dialog
  const [showSmtpDialog, setShowSmtpDialog] = useState(false);
  const [smtpCfg, setSmtpCfg]     = useState<SmtpConfig>(() => getSmtpConfig() ?? DEFAULT_SMTP);
  const [testingSmtp, setTestingSmtp] = useState(false);

  const liveQuote = quotes.find((q) => q.id === selectedQuoteId);

  const stats = {
    total:     quotes.length,
    pending:   quotes.filter((q) => q.status === 'Pending').length,
    overdue:   quotes.filter((q) => q.dueDate && new Date(q.dueDate) < new Date() && q.status !== 'Completed').length,
    completed: quotes.filter((q) => q.status === 'Completed').length,
  };

  const filtered = quotes.filter((q) => {
    const s = q.name.toLowerCase().includes(search.toLowerCase()) ||
              q.id.toLowerCase().includes(search.toLowerCase()) ||
              (q.companyName?.toLowerCase() || '').includes(search.toLowerCase());
    const st = filter === 'All' || q.status === filter;
    const now = new Date();
    let tm = true;
    if (timeFilter === 'Overdue') tm = !!q.dueDate && new Date(q.dueDate) < now && q.status !== 'Completed';
    else if (timeFilter === 'Due Soon') { const soon = new Date(); soon.setDate(soon.getDate() + 3); tm = !!q.dueDate && new Date(q.dueDate) >= now && new Date(q.dueDate) <= soon && q.status !== 'Completed'; }
    else if (timeFilter === 'Completed') tm = q.status === 'Completed';
    return s && st && tm;
  });

  const statusIcon = (s: QuoteStatus) => ({ Pending: <Clock className="w-3 h-3" />, 'In Review': <Eye className="w-3 h-3" />, Approved: <CheckCircle2 className="w-3 h-3" />, Rejected: <XCircle className="w-3 h-3" />, Completed: <Package className="w-3 h-3" /> }[s]);

  // ── Status update → notify client ────────────────────────────────────────
  const handleStatusChange = async (quoteId: string, newStatus: QuoteStatus) => {
    const q = quotes.find((x) => x.id === quoteId);
    if (!q || q.status === newStatus) return;
    const oldStatus = q.status;
    updateQuoteStatus(quoteId, newStatus);
    toast.success(`Status → ${newStatus}`);

    if (q.email) {
      const cfg = getSmtpConfig();
      if (cfg?.user && cfg?.pass) {
        const r = await sendStatusUpdate(cfg, {
          to_email:     q.email,
          client_name:  q.name,
          quote_id:     quoteId,
          product_type: q.productType,
          old_status:   oldStatus,
          new_status:   newStatus,
        });
        if (r.success) toast.success('Client notified by email ✓');
        else toast.error('Status email to client failed');
      }
    }
  };

  // ── Date update → notify client ───────────────────────────────────────────
  const handleDateChange = async (quoteId: string, dateValue: string) => {
    const q = quotes.find((x) => x.id === quoteId);
    if (!q || !dateValue) return;
    updateQuoteStatus(quoteId, q.status, undefined, dateValue);
    toast.success(`Deadline set: ${dateValue}`);

    if (q.email) {
      const cfg = getSmtpConfig();
      if (cfg?.user && cfg?.pass) {
        const r = await sendDateUpdate(cfg, {
          to_email:     q.email,
          client_name:  q.name,
          quote_id:     quoteId,
          product_type: q.productType,
          due_date:     dateValue,
        });
        if (r.success) toast.success('Client notified of delivery date ✓');
        else toast.error('Date email to client failed');
      }
    }
  };

  // ── Password handlers ─────────────────────────────────────────────────────
  const closePw = () => {
    setShowPasswordDialog(false);
    setCurrentPw(''); setNewPw(''); setConfirmPw('');
    setOtpStep('idle'); setOtpToken(''); setOtpValue(''); setOtpNewPw(''); setOtpConfirmPw('');
  };
  const handleChangeViaCurrent = () => {
    if (!currentPw) { toast.error('Enter current password'); return; }
    if (newPw.length < 6) { toast.error('Min 6 characters'); return; }
    if (newPw !== confirmPw) { toast.error('Passwords do not match'); return; }
    if (!changeAdminPasswordWithCurrent(currentPw, newPw)) { toast.error('Current password is incorrect'); return; }
    toast.success('Password updated'); closePw();
  };
  const handleSendOTP = async () => {
    const cfg = getSmtpConfig();
    if (!cfg?.user || !cfg?.adminEmail) { toast.error('Configure SMTP + admin email first'); return; }
    setOtpStep('sending');
    const r = await sendPasswordResetOTP(cfg);
    if (!r.success) { toast.error(r.error || 'Failed to send OTP'); setOtpStep('idle'); return; }
    setOtpToken(r.token!); setOtpStep('sent');
    toast.success(`OTP sent to ${cfg.adminEmail}`);
  };
  const handleVerifyOTP = async () => {
    if (!otpValue.trim()) { toast.error('Enter the OTP'); return; }
    if (otpNewPw.length < 6) { toast.error('Min 6 characters'); return; }
    if (otpNewPw !== otpConfirmPw) { toast.error('Passwords do not match'); return; }
    setOtpStep('verifying');
    const r = await verifyResetToken(otpToken, otpValue);
    if (!r.success) { toast.error(r.error || 'OTP verification failed'); setOtpStep('sent'); return; }
    changeAdminPassword(otpNewPw); toast.success('Password reset!'); closePw();
  };

  // ── SMTP handlers ─────────────────────────────────────────────────────────
  const handleTestSmtp = async () => {
    setTestingSmtp(true);
    const r = await testSmtp(smtpCfg);
    setTestingSmtp(false);
    r.success ? toast.success('SMTP verified ✓') : toast.error(r.error || 'Connection failed');
  };
  const handleSaveSmtp = () => { saveSmtpConfig(smtpCfg); toast.success('Email config saved'); setShowSmtpDialog(false); };

  // ── Styles ────────────────────────────────────────────────────────────────
  const bg      = isDark ? 'bg-[#080808]' : 'bg-slate-50';
  const cardBg  = isDark ? 'bg-white/5 border-white/5' : 'bg-white border-slate-200 shadow-sm';
  const modalBg = isDark ? 'bg-[#0a0a0a] border-white/10' : 'bg-white border-slate-200';
  const inp     = cn('w-full border rounded-2xl px-4 py-3 outline-none text-sm font-semibold transition-all',
    isDark ? 'bg-black border-white/10 text-white focus:border-emerald-500' : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-emerald-500');

  const statCards = [
    { label: 'Total',    value: stats.total,     color: isDark ? 'text-white' : 'text-slate-900',   bg: isDark ? 'bg-white/5' : 'bg-white',       icon: TrendingUp    },
    { label: 'Pending',  value: stats.pending,   color: 'text-amber-500',   bg: isDark ? 'bg-amber-500/5' : 'bg-amber-50',     icon: Clock         },
    { label: 'Overdue',  value: stats.overdue,   color: 'text-red-500',     bg: isDark ? 'bg-red-500/5'   : 'bg-red-50',       icon: AlertTriangle },
    { label: 'Delivered',value: stats.completed, color: 'text-emerald-500', bg: isDark ? 'bg-emerald-500/5':'bg-emerald-50',   icon: CheckCircle   },
  ];

  const ModalWrapper = ({ children, onClose, zIndex = 'z-[200]' }: any) => (
    <div className={cn('fixed inset-0 flex items-end sm:items-center justify-center sm:p-6', zIndex)}>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose} className="absolute inset-0 bg-black/70 backdrop-blur-xl" />
      {children}
    </div>
  );

  const Sheet = ({ children, className = '' }: any) => (
    <motion.div initial={{ opacity: 0, y: '100%' }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: '100%' }}
      transition={{ type: 'spring', damping: 30, stiffness: 300 }}
      className={cn('relative border w-full rounded-t-[32px] sm:rounded-[40px] shadow-2xl overflow-hidden', modalBg, className)}>
      <div className="sm:hidden w-10 h-1 bg-white/20 rounded-full mx-auto mt-3" />
      {children}
    </motion.div>
  );

  return (
    <div className={cn('min-h-screen pt-16 sm:pt-20', bg)}>

      {/* Header */}
      <header className={cn('backdrop-blur-3xl border-b sticky top-0 z-30 px-4 sm:px-6 py-5',
        isDark ? 'bg-black/40 border-white/5' : 'bg-white/80 border-slate-200')}>
        <div className="max-w-7xl mx-auto flex justify-between items-center gap-4">
          <div>
            <h1 className={cn('text-2xl sm:text-4xl font-black uppercase tracking-tighter', isDark ? 'text-white' : 'text-slate-900')}>
              Mission Control.
            </h1>
            <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-[0.3em] mt-1">{quotes.length} Units Active</p>
          </div>
          <div className="hidden md:flex items-center gap-5">
            {[
              { icon: LayoutGrid, label: 'Catalog', action: null, to: '/admin/catalog', isLink: true },
              { icon: Mail,       label: 'Email',    action: () => setShowSmtpDialog(true) },
              { icon: Settings,   label: 'Security', action: () => setShowPasswordDialog(true) },
              { icon: LogOut,     label: 'Logout',   action: logout, danger: true },
            ].map((item: any, i) => item.isLink ? (
              <Link key={i} to={item.to}
                className={cn('flex items-center gap-2 font-black text-[10px] uppercase tracking-widest transition-all border-l pl-5',
                  isDark ? 'text-white/40 hover:text-emerald-500 border-white/10' : 'text-slate-400 hover:text-emerald-600 border-slate-200')}>
                <item.icon className="w-4 h-4" /> {item.label}
              </Link>
            ) : (
              <button key={i} onClick={item.action}
                className={cn('flex items-center gap-2 font-black text-[10px] uppercase tracking-widest transition-all border-l pl-5',
                  item.danger
                    ? isDark ? 'text-white/40 hover:text-red-500 border-white/10' : 'text-slate-400 hover:text-red-500 border-slate-200'
                    : isDark ? 'text-white/40 hover:text-emerald-500 border-white/10' : 'text-slate-400 hover:text-emerald-600 border-slate-200')}>
                <item.icon className="w-4 h-4" /> {item.label}
              </button>
            ))}
          </div>
          <div className="flex md:hidden items-center gap-2">
            <button onClick={logout} className="p-2 bg-red-500/10 border border-red-500/20 rounded-xl text-red-500"><LogOut className="w-4 h-4" /></button>
            <button onClick={() => setMobileActionsOpen((v) => !v)} className={cn('p-2 rounded-xl border', isDark ? 'bg-white/5 border-white/10 text-white/60' : 'bg-slate-100 border-slate-200 text-slate-600')}>
              <MoreVertical className="w-4 h-4" />
            </button>
          </div>
        </div>
        <AnimatePresence>
          {mobileActionsOpen && (
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
              className={cn('md:hidden mt-3 rounded-2xl overflow-hidden border', isDark ? 'bg-black border-white/10' : 'bg-white border-slate-200')}>
              <Link to="/admin/catalog" onClick={() => setMobileActionsOpen(false)} className={cn('flex items-center gap-3 px-4 py-3 text-xs font-black uppercase tracking-widest border-b transition-all', isDark ? 'text-white/60 hover:text-white hover:bg-white/5 border-white/5' : 'text-slate-600 hover:bg-slate-50 border-slate-100')}>
                <LayoutGrid className="w-4 h-4 text-emerald-500" /> Manage Catalog
              </Link>
              <button onClick={() => { setShowSmtpDialog(true); setMobileActionsOpen(false); }} className={cn('w-full flex items-center gap-3 px-4 py-3 text-xs font-black uppercase tracking-widest border-b transition-all', isDark ? 'text-white/60 hover:text-white hover:bg-white/5 border-white/5' : 'text-slate-600 hover:bg-slate-50 border-slate-100')}>
                <Mail className="w-4 h-4 text-emerald-500" /> Email Setup
              </button>
              <button onClick={() => { setShowPasswordDialog(true); setMobileActionsOpen(false); }} className={cn('w-full flex items-center gap-3 px-4 py-3 text-xs font-black uppercase tracking-widest transition-all', isDark ? 'text-white/60 hover:text-white hover:bg-white/5' : 'text-slate-600 hover:bg-slate-50')}>
                <Settings className="w-4 h-4 text-emerald-500" /> Security Settings
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="max-w-7xl mx-auto px-3 sm:px-6 py-6 sm:py-10">

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 mb-8">
          {statCards.map((s, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
              className={cn('p-4 sm:p-7 rounded-2xl sm:rounded-3xl border flex items-start justify-between', s.bg,
                isDark ? 'border-white/5' : 'border-slate-200 shadow-sm')}>
              <div>
                <p className={cn('text-[9px] font-black uppercase tracking-widest mb-1', isDark ? 'text-white/20' : 'text-slate-400')}>{s.label}</p>
                <p className={cn('text-3xl sm:text-4xl font-black tracking-tighter', s.color)}>{s.value}</p>
              </div>
              <div className={cn('p-2 sm:p-3 rounded-xl', s.bg)}>
                <s.icon className={cn('w-4 h-4 sm:w-5 sm:h-5', s.color)} />
              </div>
            </motion.div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-col gap-3 mb-6">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input type="text" placeholder="Search by ID, name or company…" value={search} onChange={(e) => setSearch(e.target.value)}
              className={cn('w-full border rounded-xl pl-11 pr-4 py-3 outline-none text-sm transition-all',
                isDark ? 'bg-white/5 border-white/10 text-white placeholder:text-white/20 focus:border-emerald-500' : 'bg-white border-slate-200 focus:border-emerald-500 shadow-sm')} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              { val: timeFilter, set: setTimeFilter, opts: [['All','Any Deadline'],['Overdue','Overdue'],['Due Soon','Due Soon'],['Completed','Completed']] },
              { val: filter,     set: setFilter,     opts: [['All','All Status'],['Pending','Pending'],['In Review','In Review'],['Approved','Approved'],['Rejected','Rejected'],['Completed','Completed']] },
            ].map((sel, i) => (
              <select key={i} value={sel.val} onChange={(e) => sel.set(e.target.value as any)}
                className={cn('border rounded-xl px-3 py-3 outline-none text-xs font-bold transition-all',
                  isDark ? 'bg-white/5 border-white/10 text-white focus:border-emerald-500' : 'bg-white border-slate-200 text-slate-700 focus:border-emerald-500 shadow-sm')}>
                {sel.opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            ))}
          </div>
        </div>

        {/* Desktop table */}
        <div className={cn('hidden md:block rounded-3xl border overflow-hidden shadow-xl', cardBg)}>
          <table className="w-full text-left">
            <thead className={cn('border-b text-[10px] font-black uppercase tracking-[0.2em]',
              isDark ? 'bg-white/5 border-white/5 text-white/20' : 'bg-slate-50 border-slate-200 text-slate-400')}>
              <tr>
                {['Unit ID','Subject','Product','Status','Deadline',''].map((h, i) => (
                  <th key={i} className={cn('px-6 lg:px-8 py-5', i === 5 && 'text-right')}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className={cn('divide-y', isDark ? 'divide-white/5' : 'divide-slate-100')}>
              {filtered.map((q) => (
                <tr key={q.id} onClick={() => setSelectedQuoteId(q.id)}
                  className={cn('transition-all cursor-pointer group', isDark ? 'hover:bg-white/[0.02]' : 'hover:bg-slate-50/80')}>
                  <td className={cn('px-6 lg:px-8 py-5 font-mono text-xs font-black transition-colors', isDark ? 'text-emerald-500/40 group-hover:text-emerald-500' : 'text-emerald-600/60 group-hover:text-emerald-600')}>
                    {q.id}
                  </td>
                  <td className="px-6 lg:px-8 py-5">
                    <div className="flex items-center gap-3">
                      <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center text-xs font-black border shrink-0 transition-all',
                        isDark ? 'bg-white/5 text-white border-white/10 group-hover:bg-emerald-500 group-hover:text-black group-hover:border-emerald-500' : 'bg-slate-100 text-slate-700 border-slate-200 group-hover:bg-emerald-500 group-hover:text-black')}>
                        {q.name.charAt(0)}
                      </div>
                      <div>
                        <p className={cn('font-black text-sm uppercase tracking-tight', isDark ? 'text-white' : 'text-slate-900')}>{q.name}</p>
                        <p className="text-[9px] font-bold text-emerald-500/60 uppercase">{q.companyName || 'N/A'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 lg:px-8 py-5">
                    <p className={cn('text-xs font-black uppercase', isDark ? 'text-white/60' : 'text-slate-600')}>{q.productType}</p>
                    <p className={cn('text-[10px] italic mt-0.5', isDark ? 'text-white/20' : 'text-slate-400')}>Qty: {q.quantity}</p>
                  </td>
                  <td className="px-6 lg:px-8 py-5">
                    <span className={cn('inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-wider border-2', STATUS_COLORS[q.status])}>
                      {statusIcon(q.status)}{q.status}
                    </span>
                  </td>
                  <td className="px-6 lg:px-8 py-5">
                    {q.dueDate
                      ? <><p className={cn('text-xs font-black uppercase', isDark ? 'text-white' : 'text-slate-900')}>{new Date(q.dueDate).toLocaleDateString()}</p><p className="text-[9px] font-bold text-emerald-500">Set</p></>
                      : <span className={cn('text-[10px] font-black uppercase', isDark ? 'text-white/20' : 'text-slate-300')}>Awaiting</span>}
                  </td>
                  <td className="px-6 lg:px-8 py-5 text-right">
                    <button className={cn('p-2.5 rounded-xl border transition-all', isDark ? 'bg-white/5 border-white/10 text-white/20 group-hover:text-white' : 'bg-slate-100 border-slate-200 text-slate-300 group-hover:text-slate-700')}>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <EmptyState isDark={isDark} />}
        </div>

        {/* Mobile cards */}
        <div className="md:hidden space-y-3">
          {filtered.length === 0 ? <EmptyState isDark={isDark} /> : filtered.map((q) => (
            <motion.button key={q.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
              onClick={() => setSelectedQuoteId(q.id)}
              className={cn('w-full text-left rounded-2xl p-4 border transition-all active:scale-[0.98]',
                isDark ? 'bg-white/5 border-white/5 hover:bg-white/[0.08]' : 'bg-white border-slate-200 hover:bg-slate-50 shadow-sm')}>
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center text-sm font-black shrink-0 border',
                    isDark ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500' : 'bg-emerald-50 border-emerald-200 text-emerald-600')}>
                    {q.name.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <p className={cn('font-black text-sm uppercase tracking-tight truncate', isDark ? 'text-white' : 'text-slate-900')}>{q.name}</p>
                    <p className="text-[9px] font-bold text-emerald-500/60 uppercase truncate">{q.companyName || 'N/A'}</p>
                  </div>
                </div>
                <span className={cn('inline-flex items-center gap-1 px-2 py-1 rounded-full text-[8px] font-black uppercase tracking-wider border shrink-0', STATUS_COLORS[q.status])}>
                  {statusIcon(q.status)}{q.status}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className={cn('text-[9px] font-black uppercase', isDark ? 'text-white/30' : 'text-slate-400')}>{q.productType}</p>
                  <p className="font-mono text-[9px] text-emerald-500/40 mt-0.5">{q.id}</p>
                </div>
                <p className={cn('text-[9px] font-black uppercase', isDark ? 'text-white/30' : 'text-slate-400')}>
                  {q.dueDate ? new Date(q.dueDate).toLocaleDateString() : 'No deadline'}
                </p>
              </div>
            </motion.button>
          ))}
        </div>
      </main>

      {/* ── Quote Detail Modal ──────────────────────────────────────────── */}
      <AnimatePresence>
        {liveQuote && (
          <ModalWrapper onClose={() => setSelectedQuoteId(null)}>
            <Sheet className="sm:max-w-2xl">
              <div className={cn('p-5 sm:p-7 border-b flex justify-between items-start', isDark ? 'bg-white/5 border-white/5' : 'bg-slate-50 border-slate-200')}>
                <div>
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="bg-emerald-600 text-black text-[9px] font-black px-2 py-0.5 rounded uppercase">Unit Request</span>
                    <h2 className={cn('text-lg sm:text-2xl font-black uppercase tracking-tighter', isDark ? 'text-white' : 'text-slate-900')}>{liveQuote.id}</h2>
                  </div>
                  <p className={cn('text-[10px] font-bold uppercase tracking-widest', isDark ? 'text-white/30' : 'text-slate-400')}>{formatDate(liveQuote.createdAt)}</p>
                </div>
                <button onClick={() => setSelectedQuoteId(null)} className={cn('p-2 rounded-full border shrink-0', isDark ? 'bg-white/5 border-white/10 text-white/40 hover:text-white' : 'bg-slate-200 border-slate-300 text-slate-500 hover:text-slate-900')}>
                  <XCircle className="w-5 h-5" />
                </button>
              </div>

              <div className="p-5 sm:p-7 max-h-[68vh] overflow-y-auto space-y-6">
                {/* Status & date */}
                <div className={cn('p-5 rounded-2xl border', isDark ? 'bg-emerald-500/5 border-emerald-500/10' : 'bg-emerald-50 border-emerald-200')}>
                  <h3 className="text-[10px] font-black text-emerald-500 mb-4 uppercase tracking-[0.2em]">
                    Update Status <span className={cn('font-normal normal-case', isDark ? 'text-white/30' : 'text-slate-400')}>— client receives email automatically</span>
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {(['Pending','In Review','Approved','Rejected','Completed'] as QuoteStatus[]).map((s) => (
                      <button key={s} onClick={() => handleStatusChange(liveQuote.id, s)}
                        className={cn('px-3 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest border flex items-center gap-1.5 transition-all',
                          liveQuote.status === s
                            ? 'bg-emerald-600 text-black border-emerald-600 shadow-lg shadow-emerald-500/20'
                            : isDark ? 'bg-black text-white/40 border-white/10 hover:border-white/30' : 'bg-white text-slate-500 border-slate-300 hover:border-slate-400')}>
                        {liveQuote.status === s && <CheckCircle2 className="w-3 h-3" />}
                        {s}
                      </button>
                    ))}
                  </div>
                  <div className="mt-5 pt-5 border-t border-white/5 grid sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className={cn('text-[10px] font-black uppercase tracking-widest flex items-center gap-2', isDark ? 'text-white/20' : 'text-slate-400')}>
                        <Timer className="w-3 h-3" /> Client Spec
                      </label>
                      <div className={cn('p-3 rounded-xl border text-xs font-black uppercase tracking-widest', isDark ? 'bg-black border-white/5 text-white' : 'bg-slate-100 border-slate-200 text-slate-900')}>
                        {liveQuote.requestedTurnaround} Days
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className={cn('text-[10px] font-black uppercase tracking-widest flex items-center gap-2', isDark ? 'text-white/20' : 'text-slate-400')}>
                        <CalendarDays className="w-3 h-3" /> Set Deadline <span className="font-normal normal-case">(notifies client)</span>
                      </label>
                      <input type="date" value={liveQuote.dueDate ? liveQuote.dueDate.split('T')[0] : ''}
                        onChange={(e) => handleDateChange(liveQuote.id, e.target.value)}
                        className={cn(inp, 'text-xs font-black')} />
                    </div>
                  </div>
                </div>

                {/* Client + briefing */}
                <div className="grid sm:grid-cols-2 gap-6">
                  <div className="space-y-5">
                    <section>
                      <h4 className={cn('text-[10px] font-black uppercase tracking-widest mb-3 flex items-center gap-2', isDark ? 'text-white/20' : 'text-slate-400')}>
                        <User className="w-3 h-3" /> Client
                      </h4>
                      <p className={cn('font-black uppercase text-sm tracking-tight', isDark ? 'text-white' : 'text-slate-900')}>{liveQuote.name}</p>
                      <p className="text-[9px] font-bold text-emerald-500 uppercase mt-1">{liveQuote.companyName || 'Standard'}</p>
                      <p className={cn('text-xs font-mono mt-3', isDark ? 'text-white/40' : 'text-slate-500')}>TEL: {liveQuote.phone}</p>
                      {liveQuote.email && <p className={cn('text-xs font-mono', isDark ? 'text-white/40' : 'text-slate-500')}>EML: {liveQuote.email}</p>}
                    </section>
                    <section>
                      <h4 className={cn('text-[10px] font-black uppercase tracking-widest mb-3 flex items-center gap-2', isDark ? 'text-white/20' : 'text-slate-400')}>
                        <Package className="w-3 h-3" /> Parameters
                      </h4>
                      <div className="space-y-2">
                        {[['Product', liveQuote.productType], ['Volume', liveQuote.quantity]].map(([k, v]) => (
                          <p key={k} className={cn('text-xs font-bold flex justify-between uppercase', isDark ? 'text-white/60' : 'text-slate-500')}>
                            <span>{k}:</span> <span className={isDark ? 'text-white font-black' : 'text-slate-900 font-black'}>{v}</span>
                          </p>
                        ))}
                      </div>
                    </section>
                  </div>
                  <section>
                    <h4 className={cn('text-[10px] font-black uppercase tracking-widest mb-3 flex items-center gap-2', isDark ? 'text-white/20' : 'text-slate-400')}>
                      <Layers className="w-3 h-3" /> Briefing
                    </h4>
                    <div className={cn('p-4 rounded-2xl border text-xs font-medium italic leading-relaxed min-h-[100px]', isDark ? 'bg-black border-white/5 text-white/60' : 'bg-slate-50 border-slate-200 text-slate-600')}>
                      {liveQuote.description || 'No description provided.'}
                    </div>
                  </section>
                </div>

                {/* Notes */}
                <section>
                  <h4 className={cn('text-[10px] font-black uppercase tracking-widest mb-2', isDark ? 'text-white/20' : 'text-slate-400')}>Internal Notes</h4>
                  <textarea rows={3} defaultValue={liveQuote.notes} placeholder="Add notes…"
                    onBlur={(e) => updateQuoteStatus(liveQuote.id, liveQuote.status, e.target.value)}
                    className={cn(inp, 'resize-none text-xs italic')} />
                </section>
              </div>

              <div className={cn('p-4 sm:p-6 border-t flex flex-col sm:flex-row justify-end gap-3', isDark ? 'bg-white/5 border-white/5' : 'bg-slate-50 border-slate-200')}>
                <button onClick={() => setSelectedQuoteId(null)} className={cn('order-last sm:order-first px-6 py-3 font-black text-[10px] uppercase tracking-widest', isDark ? 'text-white/30 hover:text-white' : 'text-slate-400 hover:text-slate-900')}>
                  Close
                </button>
                <a href={`https://wa.me/${liveQuote.phone.replace(/\D/g,'')}?text=Hi ${liveQuote.name}, following up on ${liveQuote.id}...`}
                  target="_blank" rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 bg-[#25D366] text-black px-8 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:scale-105 active:scale-95 transition-all">
                  WhatsApp Client
                </a>
              </div>
            </Sheet>
          </ModalWrapper>
        )}
      </AnimatePresence>

      {/* ── Password Dialog ─────────────────────────────────────────────── */}
      <AnimatePresence>
        {showPasswordDialog && (
          <ModalWrapper onClose={closePw}>
            <Sheet className="sm:max-w-md">
              <div className="p-6 sm:p-10">
                <div className="flex justify-between items-center mb-6">
                  <h3 className={cn('text-xl font-black uppercase tracking-tighter flex items-center gap-3', isDark ? 'text-white' : 'text-slate-900')}>
                    <ShieldCheck className="w-6 h-6 text-emerald-500" /> Security
                  </h3>
                  <button onClick={closePw}><X className={cn('w-5 h-5', isDark ? 'text-white/20 hover:text-white' : 'text-slate-400 hover:text-slate-900')} /></button>
                </div>

                <div className={cn('flex p-1.5 rounded-2xl border mb-6', isDark ? 'bg-black/40 border-white/5' : 'bg-slate-100 border-slate-200')}>
                  {(['current','email'] as PwMethod[]).map((m) => (
                    <button key={m} onClick={() => setPwMethod(m)}
                      className={cn('flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all',
                        pwMethod === m
                          ? isDark ? 'bg-white text-black shadow-xl' : 'bg-slate-900 text-white shadow-md'
                          : isDark ? 'text-white/40 hover:text-white' : 'text-slate-400 hover:text-slate-900')}>
                      {m === 'current' ? <><KeyRound className="w-3 h-3" /> Current PW</> : <><MailCheck className="w-3 h-3" /> Email OTP</>}
                    </button>
                  ))}
                </div>

                {pwMethod === 'current' && (
                  <div className="space-y-4">
                    {[['Current Password', currentPw, setCurrentPw], ['New Password', newPw, setNewPw], ['Confirm Password', confirmPw, setConfirmPw]].map(([l, v, s]: any) => (
                      <div key={l}><label className={cn('text-[10px] font-black uppercase tracking-widest mb-1 block', isDark ? 'text-white/30' : 'text-slate-500')}>{l}</label>
                        <input type="password" value={v} onChange={(e) => s(e.target.value)} placeholder="••••••••" className={inp} /></div>
                    ))}
                    <button onClick={handleChangeViaCurrent} className="w-full bg-emerald-500 text-black font-black py-4 rounded-2xl hover:scale-[1.02] active:scale-[0.98] transition-all uppercase tracking-widest text-[10px] mt-2">
                      Update Password
                    </button>
                  </div>
                )}

                {pwMethod === 'email' && (
                  <div className="space-y-4">
                    {(() => { const cfg = getSmtpConfig(); return cfg?.adminEmail
                      ? <div className={cn('rounded-2xl px-4 py-3 border', isDark ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-emerald-50 border-emerald-200')}><p className="text-[9px] font-black text-emerald-500/60 uppercase tracking-widest mb-1">OTP sent to</p><p className={cn('font-bold text-sm', isDark ? 'text-white' : 'text-slate-900')}>{cfg.adminEmail}</p></div>
                      : <div className={cn('rounded-2xl px-4 py-3 border', isDark ? 'bg-red-500/5 border-red-500/20' : 'bg-red-50 border-red-200')}><p className="text-red-500 text-xs font-bold">Admin email not set — configure in Email Setup.</p></div>;
                    })()}
                    {otpStep === 'idle' && <button onClick={handleSendOTP} className={cn('w-full border font-black py-4 rounded-2xl uppercase tracking-widest text-[10px] transition-all', isDark ? 'bg-white/5 border-white/10 text-white hover:bg-white hover:text-black' : 'bg-slate-100 border-slate-200 text-slate-900 hover:bg-slate-900 hover:text-white')}>Send OTP to Admin Email</button>}
                    {otpStep === 'sending' && <div className="flex items-center justify-center gap-3 py-4 text-white/40"><Loader2 className="w-5 h-5 animate-spin" /><span className="text-[10px] font-black uppercase">Sending…</span></div>}
                    {(otpStep === 'sent' || otpStep === 'verifying') && <>
                      <div className={cn('rounded-2xl px-4 py-3 border flex items-center gap-3', isDark ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-emerald-50 border-emerald-200')}><CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" /><p className="text-emerald-500 text-xs font-bold">OTP sent — check your email.</p></div>
                      <div><label className={cn('text-[10px] font-black uppercase tracking-widest mb-1 block', isDark ? 'text-white/30' : 'text-slate-500')}>Enter OTP</label>
                        <input type="text" inputMode="numeric" maxLength={6} value={otpValue} onChange={(e) => setOtpValue(e.target.value)} placeholder="000000" className={cn(inp, 'text-center text-2xl tracking-[0.5em] font-black')} /></div>
                      {[['New Password', otpNewPw, setOtpNewPw], ['Confirm Password', otpConfirmPw, setOtpConfirmPw]].map(([l, v, s]: any) => (
                        <div key={l}><label className={cn('text-[10px] font-black uppercase tracking-widest mb-1 block', isDark ? 'text-white/30' : 'text-slate-500')}>{l}</label>
                          <input type="password" value={v} onChange={(e) => s(e.target.value)} placeholder="••••••••" className={inp} /></div>
                      ))}
                      <button onClick={handleVerifyOTP} disabled={otpStep === 'verifying'} className="w-full bg-emerald-500 text-black font-black py-4 rounded-2xl uppercase tracking-widest text-[10px] flex items-center justify-center gap-2 disabled:opacity-60 hover:scale-[1.02] transition-all">
                        {otpStep === 'verifying' ? <><Loader2 className="w-4 h-4 animate-spin" /> Verifying…</> : 'Verify & Reset'}
                      </button>
                      <button onClick={() => { setOtpStep('idle'); setOtpValue(''); }} className={cn('w-full text-[10px] font-black uppercase tracking-widest transition-colors', isDark ? 'text-white/20 hover:text-white' : 'text-slate-400 hover:text-slate-900')}>
                        Resend OTP
                      </button>
                    </>}
                  </div>
                )}
              </div>
            </Sheet>
          </ModalWrapper>
        )}
      </AnimatePresence>

      {/* ── SMTP Dialog ─────────────────────────────────────────────────── */}
      <AnimatePresence>
        {showSmtpDialog && (
          <ModalWrapper onClose={() => setShowSmtpDialog(false)} zIndex="z-[300]">
            <Sheet className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
              <div className="p-6 sm:p-10">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h3 className={cn('text-xl font-black uppercase tracking-tighter flex items-center gap-3', isDark ? 'text-white' : 'text-slate-900')}>
                      <Mail className="w-5 h-5 text-emerald-500" /> Email Setup
                    </h3>
                    <p className={cn('text-[10px] font-bold mt-0.5', isDark ? 'text-white/30' : 'text-slate-400')}>Nodemailer — status &amp; date updates auto-notify clients</p>
                  </div>
                  <button onClick={() => setShowSmtpDialog(false)}><X className={cn('w-5 h-5', isDark ? 'text-white/20 hover:text-white' : 'text-slate-400 hover:text-slate-900')} /></button>
                </div>
                <div className={cn('rounded-2xl p-4 mb-6 border space-y-2', isDark ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-emerald-50 border-emerald-200')}>
                  <p className="text-emerald-500 font-black text-[10px] uppercase tracking-widest">Gmail Setup</p>
                  <ol className={cn('text-xs font-medium space-y-1 list-decimal list-inside', isDark ? 'text-white/50' : 'text-slate-600')}>
                    <li>Enable 2-Step Verification on Google Account</li>
                    <li>Go to Security → <strong>App Passwords</strong></li>
                    <li>Create password for <strong>Mail</strong> — copy 16-char code</li>
                    <li>Use <span className="text-emerald-500">smtp.gmail.com</span> port <span className="text-emerald-500">587</span></li>
                  </ol>
                </div>
                <div className="space-y-4">
                  {[['host','SMTP Host','smtp.gmail.com'],['port','Port','587'],['user','Email Address','yourmail@gmail.com'],['pass','App Password','••••••••••••••••','password'],['fromName','From Name','Tree Design Studio'],['adminEmail','Admin Email (OTPs + inquiries)','admin@example.com']].map(([key, label, ph, type]: any) => (
                    <div key={key}><label className={cn('text-[10px] font-black uppercase tracking-widest mb-1 block', isDark ? 'text-white/30' : 'text-slate-500')}>{label}</label>
                      <input type={type || 'text'} value={(smtpCfg as any)[key] || ''} placeholder={ph}
                        onChange={(e) => setSmtpCfg((p) => ({ ...p, [key]: e.target.value }))} className={inp} /></div>
                  ))}
                  <div className="flex gap-3 mt-2">
                    <button onClick={handleTestSmtp} disabled={testingSmtp}
                      className={cn('flex-1 flex items-center justify-center gap-2 border font-black py-3.5 rounded-2xl uppercase tracking-widest text-[10px] transition-all disabled:opacity-60',
                        isDark ? 'bg-white/5 border-white/10 text-white hover:bg-white hover:text-black' : 'bg-slate-100 border-slate-200 text-slate-900 hover:bg-slate-900 hover:text-white')}>
                      {testingSmtp ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wifi className="w-4 h-4" />} Test
                    </button>
                    <button onClick={handleSaveSmtp} className="flex-1 bg-emerald-500 text-black font-black py-3.5 rounded-2xl hover:scale-[1.02] active:scale-[0.98] transition-all uppercase tracking-widest text-[10px]">
                      Save
                    </button>
                  </div>
                </div>
              </div>
            </Sheet>
          </ModalWrapper>
        )}
      </AnimatePresence>
    </div>
  );
};

const EmptyState = ({ isDark }: { isDark: boolean }) => (
  <div className="py-24 text-center">
    <div className={cn('w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-5', isDark ? 'bg-white/5' : 'bg-slate-100')}>
      <Search className={cn('w-6 h-6', isDark ? 'text-white/10' : 'text-slate-300')} />
    </div>
    <p className={cn('font-black uppercase tracking-[0.3em] text-xs', isDark ? 'text-white/20' : 'text-slate-300')}>No inquiries found</p>
  </div>
);

export default AdminDashboard;
