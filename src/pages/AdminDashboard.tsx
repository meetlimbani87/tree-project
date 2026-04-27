import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuotes } from '../context/QuoteContext';
import { useAuth } from '../context/AuthContext';
import { STATUS_COLORS, QuoteStatus } from '../data/constants';
import { cn, formatDate } from '../utils';
import { 
  LogOut, Search, User, Mail,
  Package, Layers, ArrowRight,
  CheckCircle2, XCircle, Clock, Eye, Settings, ShieldCheck, X,
  CalendarDays, AlertTriangle, CheckCircle, TrendingUp, Timer, LayoutGrid
} from 'lucide-react';
import { toast } from 'sonner';

type TimeFilter = 'All' | 'Overdue' | 'Due Soon' | 'Completed';

const AdminDashboard: React.FC = () => {
  const { quotes, updateQuoteStatus } = useQuotes();
  const { logout, changeAdminPassword } = useAuth();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<QuoteStatus | 'All'>('All');
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('All');
  const [selectedQuoteId, setSelectedQuoteId] = useState<string | null>(null);
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [showEmailConfig, setShowEmailConfig] = useState(false);
  const [emailCfg, setEmailCfg] = useState(() => {
    try { return JSON.parse(localStorage.getItem('tree_design_emailjs') || 'null') || { serviceId: '', adminTemplateId: '', customerTemplateId: '', publicKey: '', adminEmail: 'meetlimbani87@gmail.com' }; }
    catch { return { serviceId: '', adminTemplateId: '', customerTemplateId: '', publicKey: '', adminEmail: 'meetlimbani87@gmail.com' }; }
  });

  const liveSelectedQuote = quotes.find(q => q.id === selectedQuoteId);

  const stats = {
    total: quotes.length,
    pending: quotes.filter(q => q.status === 'Pending').length,
    overdue: quotes.filter(q => q.dueDate && new Date(q.dueDate) < new Date() && q.status !== 'Completed').length,
    completed: quotes.filter(q => q.status === 'Completed').length,
  };

  const filteredQuotes = quotes.filter((q) => {
    const matchesSearch = q.name.toLowerCase().includes(search.toLowerCase()) || 
                         q.id.toLowerCase().includes(search.toLowerCase()) ||
                         q.companyName?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = filter === 'All' || q.status === filter;
    
    let matchesTime = true;
    if (timeFilter === 'Overdue') {
      matchesTime = !!q.dueDate && new Date(q.dueDate) < new Date() && q.status !== 'Completed';
    } else if (timeFilter === 'Due Soon') {
      const soon = new Date();
      soon.setDate(soon.getDate() + 3);
      matchesTime = !!q.dueDate && new Date(q.dueDate) >= new Date() && new Date(q.dueDate) <= soon && q.status !== 'Completed';
    } else if (timeFilter === 'Completed') {
      matchesTime = q.status === 'Completed';
    }

    return matchesSearch && matchesStatus && matchesTime;
  });

  const getStatusIcon = (status: QuoteStatus) => {
    switch (status) {
      case 'Pending': return <Clock className="w-4 h-4" />;
      case 'In Review': return <Eye className="w-4 h-4" />;
      case 'Approved': return <CheckCircle2 className="w-4 h-4" />;
      case 'Rejected': return <XCircle className="w-4 h-4" />;
      case 'Completed': return <Package className="w-4 h-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-[#080808] pt-20 bg-dot">
      {/* Header */}
      <header className="bg-black/40 backdrop-blur-3xl border-b border-white/5 px-6 py-8 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-black text-white uppercase tracking-tighter">Mission Control.</h1>
            <p className="text-xs font-bold text-emerald-500 uppercase tracking-[0.3em] mt-2">Active Node: {quotes.length} Units</p>
          </div>
          <div className="flex items-center gap-6">
            <Link
              to="/admin/catalog"
              className="flex items-center gap-2 text-white/40 hover:text-emerald-500 font-black text-[10px] uppercase tracking-widest transition-all"
            >
              <LayoutGrid className="w-4 h-4" /> Manage Catalog
            </Link>
            <button
              onClick={() => setShowEmailConfig(true)}
              className="flex items-center gap-2 text-white/40 hover:text-emerald-500 font-black text-[10px] uppercase tracking-widest transition-all border-l border-white/10 pl-6"
            >
              <Mail className="w-4 h-4" /> Email Setup
            </button>
            <button
              onClick={() => setShowPasswordDialog(true)}
              className="flex items-center gap-2 text-white/40 hover:text-emerald-500 font-black text-[10px] uppercase tracking-widest transition-all border-l border-white/10 pl-6"
            >
              <Settings className="w-4 h-4" /> Settings
            </button>
            <button
              onClick={logout}
              className="flex items-center gap-2 text-white/40 hover:text-red-500 font-black text-[10px] uppercase tracking-widest transition-all border-l border-white/10 pl-6"
            >
              <LogOut className="w-4 h-4" /> Terminate Session
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-12">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {[
            { label: 'Total Volume', value: stats.total, color: 'text-white', bg: 'bg-white/5', icon: TrendingUp },
            { label: 'Pending Action', value: stats.pending, color: 'text-amber-500', bg: 'bg-amber-500/5', icon: Clock },
            { label: 'Overdue Task', value: stats.overdue, color: 'text-red-500', bg: 'bg-red-500/5', icon: AlertTriangle },
            { label: 'Delivered', value: stats.completed, color: 'text-emerald-500', bg: 'bg-emerald-500/5', icon: CheckCircle },
          ].map((s, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className={cn("p-8 rounded-[40px] border border-white/5 shadow-2xl flex items-start justify-between", s.bg)}
            >
              <div>
                <p className="text-[10px] font-black text-white/20 uppercase tracking-widest mb-2">{s.label}</p>
                <p className={cn("text-4xl font-black tracking-tighter", s.color)}>{s.value}</p>
              </div>
              <div className={cn("p-3 rounded-2xl", s.bg.replace('/5', '/10'))}>
                <s.icon className={cn("w-6 h-6", s.color)} />
              </div>
            </motion.div>
          ))}
        </div>

        {/* Controls */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search by ID, company or client..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl pl-12 pr-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all shadow-sm"
            />
          </div>
          <div className="flex gap-4">
            <select
              value={timeFilter}
              onChange={(e) => setTimeFilter(e.target.value as any)}
              className="bg-white border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-emerald-500 font-bold text-slate-700 text-sm shadow-sm"
            >
              <option value="All">Any Deadline</option>
              <option value="Overdue">Overdue</option>
              <option value="Due Soon">Due Soon (3 Days)</option>
              <option value="Completed">Completed</option>
            </select>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value as any)}
              className="bg-white border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-emerald-500 font-bold text-slate-700 text-sm shadow-sm"
            >
              <option value="All">All Status</option>
              <option value="Pending">Pending</option>
              <option value="In Review">In Review</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
        </div>

        {/* Requests Table */}
        <div className="bg-white/5 rounded-[40px] border border-white/5 overflow-hidden shadow-2xl backdrop-blur-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-white/5 border-b border-white/5 text-white/20 text-[10px] font-black uppercase tracking-[0.2em]">
                <tr>
                  <th className="px-10 py-6">Unit ID</th>
                  <th className="px-10 py-6">Subject</th>
                  <th className="px-10 py-6">Product</th>
                  <th className="px-10 py-6">Status</th>
                  <th className="px-10 py-6">Deadline</th>
                  <th className="px-10 py-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredQuotes.map((quote) => (
                  <tr 
                    key={quote.id} 
                    className="hover:bg-white/[0.02] transition-all cursor-pointer group"
                    onClick={() => setSelectedQuoteId(quote.id)}
                  >
                    <td className="px-10 py-8 font-mono text-xs font-black text-emerald-500/40 group-hover:text-emerald-500 transition-colors">
                      {quote.id}
                    </td>
                    <td className="px-10 py-8">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-2xl bg-white/5 flex items-center justify-center text-white text-xs font-black border border-white/10 group-hover:bg-emerald-500 group-hover:text-black transition-all">
                          {quote.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-black text-white text-sm uppercase tracking-tighter">{quote.name}</p>
                          <p className="text-[9px] font-bold text-emerald-500/60 uppercase tracking-widest">{quote.companyName || 'N/A'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-10 py-8">
                       <p className="text-xs font-black text-white/60 uppercase tracking-widest">{quote.productType}</p>
                       <p className="text-[10px] text-white/20 font-medium italic mt-1">Qty: {quote.quantity}</p>
                    </td>
                    <td className="px-10 py-8">
                      <span className={cn(
                        'inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border-2',
                        STATUS_COLORS[quote.status].replace('bg-', 'bg-opacity-10 bg-').replace('text-', 'text-')
                      )}>
                        {getStatusIcon(quote.status)}
                        {quote.status}
                      </span>
                    </td>
                    <td className="px-10 py-8">
                      {quote.dueDate ? (
                        <div className="flex flex-col">
                           <span className="text-xs font-black text-white uppercase tracking-tighter">{new Date(quote.dueDate).toLocaleDateString()}</span>
                           <span className="text-[9px] font-bold text-emerald-500 uppercase">Confirmed</span>
                        </div>
                      ) : (
                        <span className="text-[10px] font-black text-white/20 uppercase tracking-widest">Awaiting Date</span>
                      )}
                    </td>
                    <td className="px-10 py-8 text-right">
                      <button className="p-3 bg-white/5 rounded-xl text-white/20 group-hover:text-white transition-colors">
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filteredQuotes.length === 0 && (
            <div className="py-40 text-center">
              <div className="bg-white/5 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                <Search className="w-8 h-8 text-white/10" />
              </div>
              <p className="text-white/20 font-black uppercase tracking-[0.3em] text-xs">Zero Nodes Found</p>
            </div>
          )}
        </div>
      </main>

      {/* Quote Detail Modal */}
      <AnimatePresence>
        {liveSelectedQuote && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedQuoteId(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-xl"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-[#0a0a0a] border border-white/10 w-full max-w-2xl rounded-[40px] shadow-2xl overflow-hidden"
            >
              <div className="p-8 border-b border-white/5 bg-white/5 flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <span className="bg-emerald-600 text-black text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-tighter">Unit Request</span>
                    <h2 className="text-2xl font-black text-white tracking-tighter uppercase">{liveSelectedQuote.id}</h2>
                  </div>
                  <p className="text-white/40 text-[10px] font-bold uppercase tracking-widest">Logged: {formatDate(liveSelectedQuote.createdAt)}</p>
                </div>
                <button 
                  onClick={() => setSelectedQuoteId(null)}
                  className="bg-white/5 p-2 rounded-full border border-white/10 text-white/40 hover:text-white transition-colors"
                >
                  <XCircle className="w-6 h-6" />
                </button>
              </div>

              <div className="p-8 max-h-[70vh] overflow-y-auto space-y-8 scrollbar-hide">
                {/* Status Update */}
                <div className="bg-emerald-500/5 p-8 rounded-[32px] border border-emerald-500/10">
                   <h3 className="text-[10px] font-black text-emerald-500 mb-6 uppercase tracking-[0.2em]">Operational Status</h3>
                   <div className="flex flex-wrap gap-2">
                      {(['Pending', 'In Review', 'Approved', 'Rejected', 'Completed'] as QuoteStatus[]).map((status) => (
                        <button
                          key={status}
                          onClick={() => updateQuoteStatus(liveSelectedQuote.id, status)}
                          className={cn(
                            'px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border flex items-center gap-2',
                            liveSelectedQuote.status === status 
                              ? 'bg-emerald-600 text-black border-emerald-600 shadow-[0_0_20px_rgba(16,185,129,0.3)]' 
                              : 'bg-black text-white/40 border-white/10 hover:border-white/20'
                          )}
                        >
                          {liveSelectedQuote.status === status && <CheckCircle2 className="w-3 h-3" />}
                          {status}
                        </button>
                      ))}
                   </div>

                   <div className="mt-8 pt-8 border-t border-white/5 grid md:grid-cols-2 gap-8">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-white/20 uppercase tracking-widest flex items-center gap-2">
                           <Timer className="w-3 h-3" /> Client Spec
                        </label>
                        <div className="bg-black p-4 rounded-2xl border border-white/5 font-black text-white text-xs uppercase tracking-widest">
                           Speed: {liveSelectedQuote.requestedTurnaround} Days
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-white/20 uppercase tracking-widest flex items-center gap-2">
                           <CalendarDays className="w-3 h-3" /> Production Slot
                        </label>
                        <input
                          type="date"
                          value={liveSelectedQuote.dueDate ? liveSelectedQuote.dueDate.split('T')[0] : ''}
                          onChange={(e) => {
                            const newDate = e.target.value;
                            if (newDate) {
                              updateQuoteStatus(liveSelectedQuote.id, liveSelectedQuote.status, undefined, newDate);
                              toast.success(`Deadline Calibration: ${newDate}`);
                            }
                          }}
                          className="w-full bg-black border border-white/10 rounded-2xl px-4 py-3 text-xs font-black text-white focus:border-emerald-500 outline-none uppercase tracking-widest"
                        />
                      </div>
                   </div>
                </div>

                <div className="grid md:grid-cols-2 gap-10">
                  <div className="space-y-8">
                    <section>
                      <h4 className="text-[10px] font-black text-white/20 uppercase tracking-widest mb-4 flex items-center gap-2">
                        <User className="w-3 h-3" /> Client Metadata
                      </h4>
                      <p className="font-black text-white uppercase text-sm tracking-tighter">{liveSelectedQuote.name}</p>
                      <p className="text-[10px] font-bold text-emerald-500 uppercase mt-1 tracking-[0.2em]">{liveSelectedQuote.companyName || 'Standard Account'}</p>
                      <p className="text-white/40 text-xs mt-4 font-mono">TEL: {liveSelectedQuote.phone}</p>
                      {liveSelectedQuote.email && (
                        <p className="text-white/40 text-xs font-mono">EML: {liveSelectedQuote.email}</p>
                      )}
                    </section>

                    <section>
                      <h4 className="text-[10px] font-black text-white/20 uppercase tracking-widest mb-4 flex items-center gap-2">
                        <Package className="w-3 h-3" /> Unit Parameters
                      </h4>
                      <div className="space-y-3">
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
                    <h4 className="text-[10px] font-black text-white/20 uppercase tracking-widest mb-4 flex items-center gap-2">
                      <Layers className="w-3 h-3" /> Briefing
                    </h4>
                    <div className="bg-black p-6 rounded-[24px] border border-white/5 text-white/60 text-xs font-medium italic leading-relaxed min-h-[140px]">
                      {liveSelectedQuote.description || "Zero parameters provided."}
                    </div>
                  </section>
                </div>

                {/* Internal Notes */}
                <section>
                  <h4 className="text-[10px] font-black text-white/20 uppercase tracking-widest mb-4 flex items-center gap-2">
                    Command Notes
                  </h4>
                  <textarea
                    placeholder="Append technical updates..."
                    className="w-full bg-black border border-white/10 rounded-2xl p-6 text-xs font-medium text-white/60 outline-none focus:border-emerald-500 transition-all resize-none italic"
                    rows={3}
                    defaultValue={liveSelectedQuote.notes}
                    onBlur={(e) => updateQuoteStatus(liveSelectedQuote.id, liveSelectedQuote.status, e.target.value)}
                  />
                </section>
              </div>

              <div className="p-8 border-t border-white/5 bg-white/5 flex justify-end gap-4">
                 <button 
                  onClick={() => setSelectedQuoteId(null)}
                  className="px-8 py-3 font-black text-[10px] text-white/40 uppercase tracking-widest hover:text-white"
                 >
                   Close Console
                 </button>
                 <a 
                   href={`https://wa.me/${liveSelectedQuote.phone.replace(/\D/g, '')}?text=Hi ${liveSelectedQuote.name}, following up on your project ${liveSelectedQuote.id}...`}
                   target="_blank"
                   rel="noopener noreferrer"
                   className="flex items-center gap-3 bg-[#25D366] text-black px-10 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-xl"
                 >
                   Establish Comms
                 </a>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Settings Modal */}
      <AnimatePresence>
        {showPasswordDialog && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowPasswordDialog(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-xl"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative bg-[#0a0a0a] border border-white/10 w-full max-w-md rounded-[40px] shadow-2xl overflow-hidden p-10"
            >
              <div className="flex justify-between items-center mb-10">
                <h3 className="text-xl font-black text-white flex items-center gap-3 uppercase tracking-tighter">
                  <ShieldCheck className="w-6 h-6 text-emerald-500" /> Security
                </h3>
                <button onClick={() => setShowPasswordDialog(false)}>
                  <X className="w-6 h-6 text-white/20" />
                </button>
              </div>

              <div className="space-y-8">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-white/20 uppercase tracking-widest">New System Passcode</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-black border border-white/10 rounded-2xl px-6 py-4 outline-none focus:border-emerald-500 transition-all text-white font-bold"
                  />
                </div>
                
                <button
                  onClick={() => {
                    if (newPassword.length < 4) {
                      toast.error('Passcode below safety standards');
                      return;
                    }
                    changeAdminPassword(newPassword);
                    toast.success('System security calibrated');
                    setShowPasswordDialog(false);
                    setNewPassword('');
                  }}
                  className="w-full bg-emerald-500 text-black font-black py-5 rounded-2xl hover:scale-105 active:scale-95 transition-all uppercase tracking-widest text-[10px] shadow-2xl shadow-emerald-500/10"
                >
                  Confirm Reset
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* EmailJS Config Modal */}
      <AnimatePresence>
        {showEmailConfig && (
          <div className="fixed inset-0 z-[300] flex items-center justify-center p-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowEmailConfig(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-xl"
            />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="relative bg-[#0a0a0a] border border-white/10 w-full max-w-lg rounded-[40px] p-10 shadow-2xl overflow-y-auto max-h-[90vh]"
            >
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h3 className="text-xl font-black text-white uppercase tracking-tighter flex items-center gap-3">
                    <Mail className="w-6 h-6 text-emerald-500" /> Email Setup
                  </h3>
                  <p className="text-white/30 text-[10px] font-bold mt-1">Powered by EmailJS — free, no backend needed</p>
                </div>
                <button onClick={() => setShowEmailConfig(false)} className="text-white/20 hover:text-white">
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Instructions */}
              <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-2xl p-6 mb-8 space-y-3">
                <p className="text-emerald-500 font-black text-[10px] uppercase tracking-widest">Setup Guide</p>
                <ol className="text-white/50 text-xs font-medium space-y-2 list-decimal list-inside">
                  <li>Create free account at <span className="text-emerald-400">emailjs.com</span></li>
                  <li>Add an Email Service (Gmail, Outlook, etc.)</li>
                  <li>Create <strong className="text-white/70">Admin Template</strong> — use variables: <span className="text-emerald-400/80">{"{{client_name}}, {{client_email}}, {{client_phone}}, {{company_name}}, {{product_type}}, {{quantity}}, {{turnaround}}, {{description}}, {{quote_id}}, {{date}}"}</span></li>
                  <li>Create <strong className="text-white/70">Customer Template</strong> — use: <span className="text-emerald-400/80">{"{{to_email}}, {{client_name}}, {{product_type}}, {{quote_id}}"}</span></li>
                  <li>Copy your Service ID, Template IDs, and Public Key below</li>
                </ol>
              </div>

              <div className="space-y-4">
                {[
                  { key: 'publicKey', label: 'Public Key', placeholder: 'e.g. abc123XYZ...' },
                  { key: 'serviceId', label: 'Service ID', placeholder: 'e.g. service_xxxxxxx' },
                  { key: 'adminTemplateId', label: 'Admin Template ID', placeholder: 'e.g. template_xxxxxxx' },
                  { key: 'customerTemplateId', label: 'Customer Confirmation Template ID', placeholder: 'e.g. template_xxxxxxx' },
                  { key: 'adminEmail', label: 'Admin Email (receives inquiries)', placeholder: 'meetlimbani87@gmail.com' },
                ].map(({ key, label, placeholder }) => (
                  <div key={key} className="space-y-1">
                    <label className="text-[10px] font-black text-white/30 uppercase tracking-widest ml-1">{label}</label>
                    <input
                      value={(emailCfg as any)[key] || ''}
                      onChange={(e) => setEmailCfg((prev: any) => ({ ...prev, [key]: e.target.value }))}
                      placeholder={placeholder}
                      className="w-full bg-black border border-white/10 rounded-2xl px-6 py-4 outline-none focus:border-emerald-500 text-white font-bold text-sm transition-colors"
                    />
                  </div>
                ))}

                <button
                  onClick={() => {
                    localStorage.setItem('tree_design_emailjs', JSON.stringify(emailCfg));
                    toast.success('Email configuration saved');
                    setShowEmailConfig(false);
                  }}
                  className="w-full bg-emerald-500 text-black font-black py-5 rounded-2xl hover:scale-105 active:scale-95 transition-all uppercase tracking-widest text-[10px] shadow-2xl shadow-emerald-500/10 mt-4"
                >
                  Save Email Config
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminDashboard;
