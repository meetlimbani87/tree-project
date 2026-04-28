import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuotes } from '../context/QuoteContext';
import { useAuth } from '../context/AuthContext';
import { STATUS_COLORS, QuoteStatus } from '../data/constants';
import { cn, formatDate } from '../utils';
import {
  LogOut, Search, User, Mail, Package, Layers, ArrowRight,
  CheckCircle2, XCircle, Clock, Eye, Settings, ShieldCheck, X,
  CalendarDays, AlertTriangle, CheckCircle, TrendingUp, Timer,
  LayoutGrid, KeyRound, MailCheck, Loader2, Wifi, ChevronDown,
  MoreVertical,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  getSmtpConfig, saveSmtpConfig, testSmtp,
  sendPasswordResetOTP, verifyResetToken,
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
  const [search, setSearch]     = useState('');
  const [filter, setFilter]     = useState<QuoteStatus | 'All'>('All');
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('All');
  const [selectedQuoteId, setSelectedQuoteId] = useState<string | null>(null);
  const [mobileActionsOpen, setMobileActionsOpen] = useState(false);

  // ── Password dialog ────────────────────────────────────────────────────────
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [pwMethod, setPwMethod]   = useState<PwMethod>('current');
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw]         = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [otpStep, setOtpStep]     = useState<OtpStep>('idle');
  const [otpToken, setOtpToken]   = useState('');
  const [otpValue, setOtpValue]   = useState('');
  const [otpNewPw, setOtpNewPw]   = useState('');
  const [otpConfirmPw, setOtpConfirmPw] = useState('');

  // ── SMTP dialog ────────────────────────────────────────────────────────────
  const [showSmtpDialog, setShowSmtpDialog] = useState(false);
  const [smtpCfg, setSmtpCfg]   = useState<SmtpConfig>(() => getSmtpConfig() ?? DEFAULT_SMTP);
  const [testingSmtp, setTestingSmtp] = useState(false);

  const liveSelectedQuote = quotes.find((q) => q.id === selectedQuoteId);

  const stats = {
    total:     quotes.length,
    pending:   quotes.filter((q) => q.status === 'Pending').length,
    overdue:   quotes.filter((q) => q.dueDate && new Date(q.dueDate) < new Date() && q.status !== 'Completed').length,
    completed: quotes.filter((q) => q.status === 'Completed').length,
  };

  const filteredQuotes = quotes.filter((q) => {
    const matchesSearch =
      q.name.toLowerCase().includes(search.toLowerCase()) ||
      q.id.toLowerCase().includes(search.toLowerCase()) ||
      q.companyName?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = filter === 'All' || q.status === filter;
    let matchesTime = true;
    if (timeFilter === 'Overdue') {
      matchesTime = !!q.dueDate && new Date(q.dueDate) < new Date() && q.status !== 'Completed';
    } else if (timeFilter === 'Due Soon') {
      const soon = new Date(); soon.setDate(soon.getDate() + 3);
      matchesTime = !!q.dueDate && new Date(q.dueDate) >= new Date() && new Date(q.dueDate) <= soon && q.status !== 'Completed';
    } else if (timeFilter === 'Completed') {
      matchesTime = q.status === 'Completed';
    }
    return matchesSearch && matchesStatus && matchesTime;
  });

  const getStatusIcon = (status: QuoteStatus) => {
    switch (status) {
      case 'Pending':   return <Clock className="w-3 h-3" />;
      case 'In Review': return <Eye className="w-3 h-3" />;
      case 'Approved':  return <CheckCircle2 className="w-3 h-3" />;
      case 'Rejected':  return <XCircle className="w-3 h-3" />;
      case 'Completed': return <Package className="w-3 h-3" />;
    }
  };

  // ── Password handlers ──────────────────────────────────────────────────────
  const closePasswordDialog = () => {
    setShowPasswordDialog(false);
    setCurrentPw(''); setNewPw(''); setConfirmPw('');
    setOtpStep('idle'); setOtpToken(''); setOtpValue('');
    setOtpNewPw(''); setOtpConfirmPw('');
  };

  const handleChangeViaCurrent = () => {
    if (!currentPw) { toast.error('Enter your current password'); return; }
    if (newPw.length < 6) { toast.error('New password must be at least 6 characters'); return; }
    if (newPw !== confirmPw) { toast.error('Passwords do not match'); return; }
    if (!changeAdminPasswordWithCurrent(currentPw, newPw)) { toast.error('Current password is incorrect'); return; }
    toast.success('Password updated successfully');
    closePasswordDialog();
  };

  const handleSendOTP = async () => {
    const cfg = getSmtpConfig();
    if (!cfg?.user || !cfg?.pass) { toast.error('Configure SMTP first'); return; }
    if (!cfg.adminEmail) { toast.error('Admin email not set in SMTP config'); return; }
    setOtpStep('sending');
    const result = await sendPasswordResetOTP(cfg);
    if (!result.success) { toast.error(result.error || 'Failed to send OTP'); setOtpStep('idle'); return; }
    setOtpToken(result.token!);
    setOtpStep('sent');
    toast.success(`OTP sent to ${cfg.adminEmail}`);
  };

  const handleVerifyOTPAndChange = async () => {
    if (!otpValue.trim()) { toast.error('Enter the OTP'); return; }
    if (otpNewPw.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    if (otpNewPw !== otpConfirmPw) { toast.error('Passwords do not match'); return; }
    setOtpStep('verifying');
    const result = await verifyResetToken(otpToken, otpValue);
    if (!result.success) { toast.error(result.error || 'OTP verification failed'); setOtpStep('sent'); return; }
    changeAdminPassword(otpNewPw);
    toast.success('Password reset via email — done!');
    closePasswordDialog();
  };

  // ── SMTP handlers ──────────────────────────────────────────────────────────
  const handleTestSmtp = async () => {
    setTestingSmtp(true);
    const result = await testSmtp(smtpCfg);
    setTestingSmtp(false);
    if (result.success) toast.success('SMTP connection verified ✓');
    else toast.error(result.error || 'Connection failed');
  };

  const handleSaveSmtp = () => {
    saveSmtpConfig(smtpCfg);
    toast.success('Email configuration saved');
    setShowSmtpDialog(false);
  };

  // ── Shared field style ─────────────────────────────────────────────────────
  const fieldCls = 'w-full bg-black border border-white/10 rounded-2xl px-4 py-3 outline-none focus:border-emerald-500 text-white font-bold text-sm transition-colors';

  return (
    <div className="min-h-screen bg-[#080808] pt-16 sm:pt-20 bg-dot">

      {/* ── Header ──────────────────────────────────────────────────────────── */}
      <header className="bg-black/40 backdrop-blur-3xl border-b border-white/5 px-4 sm:px-6 py-5 sm:py-8 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto flex justify-between items-center gap-4">

          {/* Title */}
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white uppercase tracking-tighter truncate">
              Mission Control.
            </h1>
            <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-[0.3em] mt-1">
              {quotes.length} Units
            </p>
          </div>

          {/* Desktop action buttons */}
          <div className="hidden md:flex items-center gap-4 lg:gap-6 shrink-0">
            <Link to="/admin/catalog"
              className="flex items-center gap-2 text-white/40 hover:text-emerald-500 font-black text-[10px] uppercase tracking-widest transition-all">
              <LayoutGrid className="w-4 h-4" /> <span className="hidden lg:inline">Manage Catalog</span>
            </Link>
            <button onClick={() => setShowSmtpDialog(true)}
              className="flex items-center gap-2 text-white/40 hover:text-emerald-500 font-black text-[10px] uppercase tracking-widest transition-all border-l border-white/10 pl-4 lg:pl-6">
              <Mail className="w-4 h-4" /> <span className="hidden lg:inline">Email Setup</span>
            </button>
            <button onClick={() => setShowPasswordDialog(true)}
              className="flex items-center gap-2 text-white/40 hover:text-emerald-500 font-black text-[10px] uppercase tracking-widest transition-all border-l border-white/10 pl-4 lg:pl-6">
              <Settings className="w-4 h-4" /> <span className="hidden lg:inline">Settings</span>
            </button>
            <button onClick={logout}
              className="flex items-center gap-2 text-white/40 hover:text-red-500 font-black text-[10px] uppercase tracking-widest transition-all border-l border-white/10 pl-4 lg:pl-6">
              <LogOut className="w-4 h-4" /> <span className="hidden lg:inline">Logout</span>
            </button>
          </div>

          {/* Mobile actions — dots menu */}
          <div className="flex md:hidden items-center gap-2 shrink-0">
            <button onClick={logout}
              className="p-2 bg-red-500/10 border border-red-500/20 rounded-xl text-red-500">
              <LogOut className="w-4 h-4" />
            </button>
            <button
              onClick={() => setMobileActionsOpen((v) => !v)}
              className="p-2 bg-white/5 border border-white/10 rounded-xl text-white/60"
            >
              <MoreVertical className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mobile actions dropdown */}
        <AnimatePresence>
          {mobileActionsOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="md:hidden mt-4 bg-black border border-white/10 rounded-2xl overflow-hidden"
            >
              {[
                { icon: LayoutGrid, label: 'Manage Catalog',  action: () => {} , isLink: true, to: '/admin/catalog' },
                { icon: Mail,       label: 'Email Setup',      action: () => { setShowSmtpDialog(true); setMobileActionsOpen(false); } },
                { icon: Settings,   label: 'Settings',         action: () => { setShowPasswordDialog(true); setMobileActionsOpen(false); } },
              ].map((item, i) => (
                item.isLink ? (
                  <Link key={i} to={item.to!}
                    className="flex items-center gap-3 px-4 py-3 text-white/60 hover:text-white hover:bg-white/5 transition-all border-b border-white/5 last:border-0">
                    <item.icon className="w-4 h-4 text-emerald-500" />
                    <span className="text-xs font-black uppercase tracking-widest">{item.label}</span>
                  </Link>
                ) : (
                  <button key={i} onClick={item.action}
                    className="w-full flex items-center gap-3 px-4 py-3 text-white/60 hover:text-white hover:bg-white/5 transition-all border-b border-white/5 last:border-0">
                    <item.icon className="w-4 h-4 text-emerald-500" />
                    <span className="text-xs font-black uppercase tracking-widest">{item.label}</span>
                  </button>
                )
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="max-w-7xl mx-auto px-3 sm:px-6 py-6 sm:py-12">

        {/* ── Stats grid ──────────────────────────────────────────────────── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 mb-8 sm:mb-12">
          {[
            { label: 'Total',    value: stats.total,     color: 'text-white',        bg: 'bg-white/5',        icon: TrendingUp  },
            { label: 'Pending',  value: stats.pending,   color: 'text-amber-500',    bg: 'bg-amber-500/5',    icon: Clock       },
            { label: 'Overdue',  value: stats.overdue,   color: 'text-red-500',      bg: 'bg-red-500/5',      icon: AlertTriangle },
            { label: 'Delivered',value: stats.completed, color: 'text-emerald-500',  bg: 'bg-emerald-500/5',  icon: CheckCircle },
          ].map((s, i) => (
            <motion.div key={i}
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
              className={cn('p-4 sm:p-8 rounded-2xl sm:rounded-[40px] border border-white/5 shadow-2xl flex items-start justify-between', s.bg)}>
              <div>
                <p className="text-[9px] sm:text-[10px] font-black text-white/20 uppercase tracking-widest mb-1 sm:mb-2">{s.label}</p>
                <p className={cn('text-3xl sm:text-4xl font-black tracking-tighter', s.color)}>{s.value}</p>
              </div>
              <div className={cn('p-2 sm:p-3 rounded-xl sm:rounded-2xl', s.bg.replace('/5', '/10'))}>
                <s.icon className={cn('w-4 h-4 sm:w-6 sm:h-6', s.color)} />
              </div>
            </motion.div>
          ))}
        </div>

        {/* ── Filters ─────────────────────────────────────────────────────── */}
        <div className="flex flex-col gap-3 mb-6 sm:mb-8">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by ID, company or client…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl pl-11 pr-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all shadow-sm text-sm"
            />
          </div>
          {/* Selects row */}
          <div className="grid grid-cols-2 gap-3">
            <select value={timeFilter} onChange={(e) => setTimeFilter(e.target.value as any)}
              className="bg-white border border-slate-200 rounded-xl px-3 py-3 outline-none focus:border-emerald-500 font-bold text-slate-700 text-xs shadow-sm">
              <option value="All">Any Deadline</option>
              <option value="Overdue">Overdue</option>
              <option value="Due Soon">Due Soon</option>
              <option value="Completed">Completed</option>
            </select>
            <select value={filter} onChange={(e) => setFilter(e.target.value as any)}
              className="bg-white border border-slate-200 rounded-xl px-3 py-3 outline-none focus:border-emerald-500 font-bold text-slate-700 text-xs shadow-sm">
              <option value="All">All Status</option>
              <option value="Pending">Pending</option>
              <option value="In Review">In Review</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
        </div>

        {/* ── Quotes — TABLE on md+, CARDS on mobile ───────────────────────── */}

        {/* Desktop table (md and above) */}
        <div className="hidden md:block bg-white/5 rounded-[40px] border border-white/5 overflow-hidden shadow-2xl backdrop-blur-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-white/5 border-b border-white/5 text-white/20 text-[10px] font-black uppercase tracking-[0.2em]">
                <tr>
                  <th className="px-6 lg:px-10 py-6">Unit ID</th>
                  <th className="px-6 lg:px-10 py-6">Subject</th>
                  <th className="px-6 lg:px-10 py-6">Product</th>
                  <th className="px-6 lg:px-10 py-6">Status</th>
                  <th className="px-6 lg:px-10 py-6">Deadline</th>
                  <th className="px-6 lg:px-10 py-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredQuotes.map((quote) => (
                  <tr key={quote.id}
                    className="hover:bg-white/[0.02] transition-all cursor-pointer group"
                    onClick={() => setSelectedQuoteId(quote.id)}>
                    <td className="px-6 lg:px-10 py-6 font-mono text-xs font-black text-emerald-500/40 group-hover:text-emerald-500 transition-colors">
                      {quote.id}
                    </td>
                    <td className="px-6 lg:px-10 py-6">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-2xl bg-white/5 flex items-center justify-center text-white text-xs font-black border border-white/10 group-hover:bg-emerald-500 group-hover:text-black transition-all shrink-0">
                          {quote.name.charAt(0)}
                        </div>
                        <div className="min-w-0">
                          <p className="font-black text-white text-sm uppercase tracking-tighter truncate">{quote.name}</p>
                          <p className="text-[9px] font-bold text-emerald-500/60 uppercase tracking-widest truncate">{quote.companyName || 'N/A'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 lg:px-10 py-6">
                      <p className="text-xs font-black text-white/60 uppercase tracking-widest">{quote.productType}</p>
                      <p className="text-[10px] text-white/20 font-medium italic mt-1">Qty: {quote.quantity}</p>
                    </td>
                    <td className="px-6 lg:px-10 py-6">
                      <span className={cn('inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border-2',
                        STATUS_COLORS[quote.status])}>
                        {getStatusIcon(quote.status)}{quote.status}
                      </span>
                    </td>
                    <td className="px-6 lg:px-10 py-6">
                      {quote.dueDate ? (
                        <div>
                          <p className="text-xs font-black text-white uppercase">{new Date(quote.dueDate).toLocaleDateString()}</p>
                          <p className="text-[9px] font-bold text-emerald-500 uppercase">Confirmed</p>
                        </div>
                      ) : (
                        <span className="text-[10px] font-black text-white/20 uppercase">Awaiting</span>
                      )}
                    </td>
                    <td className="px-6 lg:px-10 py-6 text-right">
                      <button className="p-3 bg-white/5 rounded-xl text-white/20 group-hover:text-white transition-colors">
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filteredQuotes.length === 0 && <EmptyState />}
        </div>

        {/* Mobile cards (below md) */}
        <div className="md:hidden space-y-3">
          {filteredQuotes.length === 0 ? (
            <EmptyState />
          ) : (
            filteredQuotes.map((quote) => (
              <motion.button
                key={quote.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                onClick={() => setSelectedQuoteId(quote.id)}
                className="w-full text-left bg-white/5 border border-white/5 rounded-2xl p-4 hover:bg-white/[0.08] active:scale-[0.98] transition-all"
              >
                {/* Top row */}
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-500 text-sm font-black shrink-0">
                      {quote.name.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <p className="font-black text-white text-sm uppercase tracking-tight truncate">{quote.name}</p>
                      <p className="text-[9px] font-bold text-emerald-500/60 uppercase tracking-widest truncate">{quote.companyName || 'N/A'}</p>
                    </div>
                  </div>
                  <span className={cn('inline-flex items-center gap-1 px-2 py-1 rounded-full text-[8px] font-black uppercase tracking-widest border shrink-0',
                    STATUS_COLORS[quote.status])}>
                    {getStatusIcon(quote.status)}{quote.status}
                  </span>
                </div>

                {/* Meta row */}
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[9px] font-black text-white/30 uppercase tracking-widest">{quote.productType}</p>
                    <p className="font-mono text-[9px] text-emerald-500/40 mt-0.5">{quote.id}</p>
                  </div>
                  {quote.dueDate ? (
                    <p className="text-[9px] font-black text-white/40 uppercase">{new Date(quote.dueDate).toLocaleDateString()}</p>
                  ) : (
                    <p className="text-[9px] font-black text-white/20 uppercase">No deadline</p>
                  )}
                </div>
              </motion.button>
            ))
          )}
        </div>
      </main>

      {/* ── Quote Detail Modal ────────────────────────────────────────────── */}
      <AnimatePresence>
        {liveSelectedQuote && (
          <div className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center sm:p-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setSelectedQuoteId(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-xl" />

            <motion.div
              initial={{ opacity: 0, y: '100%' }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="relative bg-[#0a0a0a] border border-white/10 w-full sm:max-w-2xl rounded-t-[32px] sm:rounded-[40px] shadow-2xl overflow-hidden"
            >
              {/* Drag handle (mobile) */}
              <div className="sm:hidden w-12 h-1 bg-white/20 rounded-full mx-auto mt-3 mb-1" />

              <div className="p-5 sm:p-8 border-b border-white/5 bg-white/5 flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-2 sm:gap-3 mb-1 sm:mb-2 flex-wrap">
                    <span className="bg-emerald-600 text-black text-[9px] font-black px-2 py-0.5 rounded uppercase">Unit Request</span>
                    <h2 className="text-lg sm:text-2xl font-black text-white tracking-tighter uppercase">{liveSelectedQuote.id}</h2>
                  </div>
                  <p className="text-white/40 text-[10px] font-bold uppercase tracking-widest">
                    {formatDate(liveSelectedQuote.createdAt)}
                  </p>
                </div>
                <button onClick={() => setSelectedQuoteId(null)}
                  className="bg-white/5 p-2 rounded-full border border-white/10 text-white/40 hover:text-white transition-colors shrink-0">
                  <XCircle className="w-5 h-5" />
                </button>
              </div>

              <div className="p-5 sm:p-8 max-h-[70vh] overflow-y-auto space-y-6 sm:space-y-8">

                {/* Status Update */}
                <div className="bg-emerald-500/5 p-5 sm:p-8 rounded-2xl sm:rounded-[32px] border border-emerald-500/10">
                  <h3 className="text-[10px] font-black text-emerald-500 mb-4 uppercase tracking-[0.2em]">Operational Status</h3>
                  <div className="flex flex-wrap gap-2">
                    {(['Pending', 'In Review', 'Approved', 'Rejected', 'Completed'] as QuoteStatus[]).map((status) => (
                      <button key={status} onClick={() => updateQuoteStatus(liveSelectedQuote.id, status)}
                        className={cn('px-3 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all border flex items-center gap-1.5',
                          liveSelectedQuote.status === status
                            ? 'bg-emerald-600 text-black border-emerald-600 shadow-[0_0_20px_rgba(16,185,129,0.3)]'
                            : 'bg-black text-white/40 border-white/10 hover:border-white/20')}>
                        {liveSelectedQuote.status === status && <CheckCircle2 className="w-3 h-3" />}
                        {status}
                      </button>
                    ))}
                  </div>

                  <div className="mt-6 pt-6 border-t border-white/5 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-8">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-white/20 uppercase tracking-widest flex items-center gap-2">
                        <Timer className="w-3 h-3" /> Client Spec
                      </label>
                      <div className="bg-black p-3 rounded-2xl border border-white/5 font-black text-white text-xs uppercase tracking-widest">
                        Speed: {liveSelectedQuote.requestedTurnaround} Days
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-white/20 uppercase tracking-widest flex items-center gap-2">
                        <CalendarDays className="w-3 h-3" /> Production Slot
                      </label>
                      <input type="date"
                        value={liveSelectedQuote.dueDate ? liveSelectedQuote.dueDate.split('T')[0] : ''}
                        onChange={(e) => { if (e.target.value) { updateQuoteStatus(liveSelectedQuote.id, liveSelectedQuote.status, undefined, e.target.value); toast.success(`Deadline set: ${e.target.value}`); } }}
                        className="w-full bg-black border border-white/10 rounded-2xl px-4 py-3 text-xs font-black text-white focus:border-emerald-500 outline-none" />
                    </div>
                  </div>
                </div>

                {/* Client + Briefing */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-10">
                  <div className="space-y-6">
                    <section>
                      <h4 className="text-[10px] font-black text-white/20 uppercase tracking-widest mb-3 flex items-center gap-2">
                        <User className="w-3 h-3" /> Client
                      </h4>
                      <p className="font-black text-white uppercase text-sm tracking-tighter">{liveSelectedQuote.name}</p>
                      <p className="text-[10px] font-bold text-emerald-500 uppercase mt-1">{liveSelectedQuote.companyName || 'Standard Account'}</p>
                      <p className="text-white/40 text-xs mt-3 font-mono">TEL: {liveSelectedQuote.phone}</p>
                      {liveSelectedQuote.email && <p className="text-white/40 text-xs font-mono">EML: {liveSelectedQuote.email}</p>}
                    </section>
                    <section>
                      <h4 className="text-[10px] font-black text-white/20 uppercase tracking-widest mb-3 flex items-center gap-2">
                        <Package className="w-3 h-3" /> Parameters
                      </h4>
                      <div className="space-y-2">
                        <p className="text-white/60 text-xs font-bold flex justify-between uppercase">
                          <span>Product:</span> <span className="text-white font-black">{liveSelectedQuote.productType}</span>
                        </p>
                        <p className="text-white/60 text-xs font-bold flex justify-between uppercase">
                          <span>Volume:</span> <span className="text-white font-black">{liveSelectedQuote.quantity}</span>
                        </p>
                      </div>
                    </section>
                  </div>
                  <section>
                    <h4 className="text-[10px] font-black text-white/20 uppercase tracking-widest mb-3 flex items-center gap-2">
                      <Layers className="w-3 h-3" /> Briefing
                    </h4>
                    <div className="bg-black p-4 rounded-2xl border border-white/5 text-white/60 text-xs font-medium italic leading-relaxed min-h-[100px] sm:min-h-[140px]">
                      {liveSelectedQuote.description || 'Zero parameters provided.'}
                    </div>
                  </section>
                </div>

                {/* Notes */}
                <section>
                  <h4 className="text-[10px] font-black text-white/20 uppercase tracking-widest mb-3">Command Notes</h4>
                  <textarea placeholder="Append technical updates…"
                    className="w-full bg-black border border-white/10 rounded-2xl p-4 text-xs font-medium text-white/60 outline-none focus:border-emerald-500 transition-all resize-none italic"
                    rows={3}
                    defaultValue={liveSelectedQuote.notes}
                    onBlur={(e) => updateQuoteStatus(liveSelectedQuote.id, liveSelectedQuote.status, e.target.value)} />
                </section>
              </div>

              <div className="p-4 sm:p-8 border-t border-white/5 bg-white/5 flex flex-col sm:flex-row justify-end gap-3">
                <button onClick={() => setSelectedQuoteId(null)}
                  className="order-last sm:order-first px-6 py-3 font-black text-[10px] text-white/40 uppercase tracking-widest hover:text-white">
                  Close
                </button>
                <a href={`https://wa.me/${liveSelectedQuote.phone.replace(/\D/g, '')}?text=Hi ${liveSelectedQuote.name}, following up on your project ${liveSelectedQuote.id}...`}
                  target="_blank" rel="noopener noreferrer"
                  className="flex items-center justify-center gap-3 bg-[#25D366] text-black px-8 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-xl">
                  Establish Comms
                </a>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── Password Dialog ───────────────────────────────────────────────── */}
      <AnimatePresence>
        {showPasswordDialog && (
          <div className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center sm:p-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={closePasswordDialog}
              className="absolute inset-0 bg-black/80 backdrop-blur-xl" />
            <motion.div
              initial={{ opacity: 0, y: '100%' }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="relative bg-[#0a0a0a] border border-white/10 w-full sm:max-w-md rounded-t-[32px] sm:rounded-[40px] shadow-2xl p-6 sm:p-10"
            >
              <div className="sm:hidden w-12 h-1 bg-white/20 rounded-full mx-auto mb-4" />

              <div className="flex justify-between items-center mb-6 sm:mb-8">
                <h3 className="text-lg sm:text-xl font-black text-white flex items-center gap-3 uppercase tracking-tighter">
                  <ShieldCheck className="w-5 h-5 text-emerald-500" /> Security
                </h3>
                <button onClick={closePasswordDialog}><X className="w-5 h-5 text-white/20 hover:text-white" /></button>
              </div>

              {/* Method tabs */}
              <div className="flex bg-black/40 p-1.5 rounded-2xl border border-white/5 mb-6 sm:mb-8">
                {(['current', 'email'] as PwMethod[]).map((m) => (
                  <button key={m} onClick={() => setPwMethod(m)}
                    className={cn('flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all',
                      pwMethod === m ? 'bg-white text-black shadow-xl' : 'text-white/40 hover:text-white')}>
                    {m === 'current' ? <><KeyRound className="w-3 h-3" /> Current PW</> : <><MailCheck className="w-3 h-3" /> Email OTP</>}
                  </button>
                ))}
              </div>

              {/* Method 1 */}
              {pwMethod === 'current' && (
                <div className="space-y-4">
                  {[
                    { label: 'Current Password', val: currentPw, set: setCurrentPw },
                    { label: 'New Password',      val: newPw,     set: setNewPw     },
                    { label: 'Confirm Password',  val: confirmPw, set: setConfirmPw },
                  ].map(({ label, val, set }) => (
                    <div key={label} className="space-y-1">
                      <label className="text-[10px] font-black text-white/30 uppercase tracking-widest">{label}</label>
                      <input type="password" value={val} onChange={(e) => set(e.target.value)} placeholder="••••••••" className={fieldCls} />
                    </div>
                  ))}
                  <button onClick={handleChangeViaCurrent}
                    className="w-full bg-emerald-500 text-black font-black py-4 sm:py-5 rounded-2xl hover:scale-105 active:scale-95 transition-all uppercase tracking-widest text-[10px] mt-2">
                    Update Password
                  </button>
                </div>
              )}

              {/* Method 2 */}
              {pwMethod === 'email' && (
                <div className="space-y-4">
                  {(() => {
                    const cfg = getSmtpConfig();
                    return cfg?.adminEmail ? (
                      <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-2xl px-4 py-3">
                        <p className="text-[9px] font-black text-emerald-500/60 uppercase tracking-widest mb-1">OTP will be sent to</p>
                        <p className="text-white font-bold text-sm">{cfg.adminEmail}</p>
                      </div>
                    ) : (
                      <div className="bg-red-500/5 border border-red-500/20 rounded-2xl px-4 py-3">
                        <p className="text-red-400 text-xs font-bold">Admin email not configured. Set it in Email Setup first.</p>
                      </div>
                    );
                  })()}

                  {otpStep === 'idle' && (
                    <button onClick={handleSendOTP}
                      className="w-full bg-white/5 border border-white/10 text-white font-black py-4 rounded-2xl hover:bg-white hover:text-black transition-all uppercase tracking-widest text-[10px]">
                      Send OTP to Admin Email
                    </button>
                  )}
                  {otpStep === 'sending' && (
                    <div className="flex items-center justify-center gap-3 py-4 text-white/40">
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span className="text-[10px] font-black uppercase tracking-widest">Sending…</span>
                    </div>
                  )}
                  {(otpStep === 'sent' || otpStep === 'verifying') && (
                    <>
                      <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-2xl px-4 py-3 flex items-center gap-3">
                        <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                        <p className="text-emerald-400 text-xs font-bold">OTP sent — check your email.</p>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-black text-white/30 uppercase tracking-widest">Enter OTP</label>
                        <input type="text" inputMode="numeric" maxLength={6} value={otpValue} onChange={(e) => setOtpValue(e.target.value)}
                          placeholder="6-digit code" className="w-full bg-black border border-white/10 rounded-2xl px-4 py-3 outline-none focus:border-emerald-500 text-white font-black text-center text-2xl tracking-[0.5em]" />
                      </div>
                      {[
                        { label: 'New Password',     val: otpNewPw,     set: setOtpNewPw     },
                        { label: 'Confirm Password', val: otpConfirmPw, set: setOtpConfirmPw },
                      ].map(({ label, val, set }) => (
                        <div key={label} className="space-y-1">
                          <label className="text-[10px] font-black text-white/30 uppercase tracking-widest">{label}</label>
                          <input type="password" value={val} onChange={(e) => set(e.target.value)} placeholder="••••••••" className={fieldCls} />
                        </div>
                      ))}
                      <button onClick={handleVerifyOTPAndChange} disabled={otpStep === 'verifying'}
                        className="w-full bg-emerald-500 text-black font-black py-4 rounded-2xl hover:scale-105 active:scale-95 transition-all uppercase tracking-widest text-[10px] flex items-center justify-center gap-2 disabled:opacity-60">
                        {otpStep === 'verifying' ? <><Loader2 className="w-4 h-4 animate-spin" /> Verifying…</> : 'Verify & Reset Password'}
                      </button>
                      <button onClick={() => { setOtpStep('idle'); setOtpToken(''); setOtpValue(''); }}
                        className="w-full text-white/30 text-[10px] font-black uppercase tracking-widest hover:text-white transition-colors">
                        Resend OTP
                      </button>
                    </>
                  )}
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── SMTP Dialog ───────────────────────────────────────────────────── */}
      <AnimatePresence>
        {showSmtpDialog && (
          <div className="fixed inset-0 z-[300] flex items-end sm:items-center justify-center sm:p-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowSmtpDialog(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-xl" />
            <motion.div
              initial={{ opacity: 0, y: '100%' }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="relative bg-[#0a0a0a] border border-white/10 w-full sm:max-w-lg rounded-t-[32px] sm:rounded-[40px] p-6 sm:p-10 shadow-2xl overflow-y-auto max-h-[90vh]"
            >
              <div className="sm:hidden w-12 h-1 bg-white/20 rounded-full mx-auto mb-4" />

              <div className="flex justify-between items-center mb-6 sm:mb-8">
                <div>
                  <h3 className="text-lg sm:text-xl font-black text-white uppercase tracking-tighter flex items-center gap-3">
                    <Mail className="w-5 h-5 text-emerald-500" /> Email Setup
                  </h3>
                  <p className="text-white/30 text-[10px] font-bold mt-1">Powered by Nodemailer</p>
                </div>
                <button onClick={() => setShowSmtpDialog(false)} className="text-white/20 hover:text-white shrink-0">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-2xl p-4 mb-6 space-y-2">
                <p className="text-emerald-500 font-black text-[10px] uppercase tracking-widest">Gmail Setup</p>
                <ol className="text-white/50 text-xs font-medium space-y-1 list-decimal list-inside">
                  <li>Enable 2-Step Verification on Google Account</li>
                  <li>Go to Security → <strong className="text-white/70">App Passwords</strong></li>
                  <li>Create password for <strong className="text-white/70">Mail</strong> — copy 16-char code</li>
                  <li>Use <span className="text-emerald-400">smtp.gmail.com</span>, port <span className="text-emerald-400">587</span></li>
                </ol>
              </div>

              <div className="space-y-4">
                {[
                  { key: 'host',       label: 'SMTP Host',              placeholder: 'smtp.gmail.com'     },
                  { key: 'port',       label: 'Port',                   placeholder: '587'                },
                  { key: 'user',       label: 'Email Address',          placeholder: 'yourmail@gmail.com' },
                  { key: 'pass',       label: 'App Password',           placeholder: '••••••••••••••••',   type: 'password' },
                  { key: 'fromName',   label: 'From Name',              placeholder: 'Tree Design Studio' },
                  { key: 'adminEmail', label: 'Admin Email (for OTPs)', placeholder: 'admin@example.com' },
                ].map(({ key, label, placeholder, type }) => (
                  <div key={key} className="space-y-1">
                    <label className="text-[10px] font-black text-white/30 uppercase tracking-widest">{label}</label>
                    <input
                      type={type || 'text'}
                      value={(smtpCfg as any)[key] || ''}
                      onChange={(e) => setSmtpCfg((prev) => ({ ...prev, [key]: e.target.value }))}
                      placeholder={placeholder}
                      className={fieldCls}
                    />
                  </div>
                ))}

                <div className="flex gap-3 mt-2">
                  <button onClick={handleTestSmtp} disabled={testingSmtp}
                    className="flex-1 flex items-center justify-center gap-2 bg-white/5 border border-white/10 text-white font-black py-3.5 rounded-2xl hover:bg-white hover:text-black transition-all uppercase tracking-widest text-[10px] disabled:opacity-60">
                    {testingSmtp ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wifi className="w-4 h-4" />}
                    {testingSmtp ? 'Testing…' : 'Test'}
                  </button>
                  <button onClick={handleSaveSmtp}
                    className="flex-1 bg-emerald-500 text-black font-black py-3.5 rounded-2xl hover:scale-105 active:scale-95 transition-all uppercase tracking-widest text-[10px]">
                    Save
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const EmptyState = () => (
  <div className="py-20 sm:py-40 text-center">
    <div className="bg-white/5 w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center mx-auto mb-6">
      <Search className="w-6 h-6 sm:w-8 sm:h-8 text-white/10" />
    </div>
    <p className="text-white/20 font-black uppercase tracking-[0.3em] text-xs">Zero Nodes Found</p>
  </div>
);

export default AdminDashboard;
