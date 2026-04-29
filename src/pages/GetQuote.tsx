import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSearchParams } from 'react-router-dom';
import * as z from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle, Loader2, Send, Phone, MessageSquare, Mail,
  Building2, Timer, Lock, ShieldCheck, Tag,
} from 'lucide-react';
import { toast } from 'sonner';
import { TURNAROUND_OPTIONS, SERVICES } from '../data/constants';
import { useQuotes } from '../context/QuoteContext';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeProvider';
import { useCatalog } from '../context/CatalogContext';
import { cn } from '../utils';
import {
  getSmtpConfig, sendInquiry, isEmailVerified, addVerifiedEmail,
  isAllowedEmailDomain, getAllowedDomainsText,
  type AdminEmailParams, type CustomerEmailParams,
} from '../utils/emailApi';

// ─── Schema ───────────────────────────────────────────────────────────────
const quoteSchema = z.object({
  name:       z.string().min(2, 'Name is required'),
  companyName: z.string().optional(),
  phone: z.string().regex(/^\d{10}$/, 'Phone must be exactly 10 digits'),
  email: z.string()
    .optional()
    .refine((v) => !v || z.string().email().safeParse(v).success, { message: 'Invalid email address' })
    .refine((v) => !v || isAllowedEmailDomain(v), {
      message: `Only ${getAllowedDomainsText()} emails are accepted`,
    }),
  productType: z.string().min(1, 'Please select a product type'),
  quantity:    z.string().min(1, 'Please select a quantity'),
  requestedTurnaround: z.string().min(1, 'Required'),
  description: z.string().optional(),
  serviceContext: z.string().optional(),
});

type QuoteFormValues = z.infer<typeof quoteSchema>;

const GetQuote: React.FC = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess]       = useState(false);
  const { addQuote }                = useQuotes();
  const { user, markEmailVerified } = useAuth();
  const { products }                = useCatalog();
  const { theme }                   = useTheme();
  const isDark = theme === 'dark';

  // Pre-fill service context from URL (?service=packaging)
  const [searchParams] = useSearchParams();
  const serviceIdFromUrl = searchParams.get('service') || '';
  const serviceFromUrl   = SERVICES.find((s) => s.id === serviceIdFromUrl);

  const {
    register, handleSubmit, getValues, watch, formState: { errors }, reset,
  } = useForm<QuoteFormValues>({
    resolver: zodResolver(quoteSchema),
    defaultValues: {
      name:       user?.username    || '',
      companyName: user?.companyName || '',
      phone:      user?.phone       || '',
      email:      user?.email       || '',
      serviceContext: serviceFromUrl?.title || '',
    },
  });

  const selectedProduct      = watch('productType');
  const availableQuantities  = products.find((p) => p.name === selectedProduct)?.quantities || [];
  const emailValue           = watch('email') || '';
  const serviceContextValue  = watch('serviceContext');

  const onSubmit = async (data: QuoteFormValues) => {
    setIsSubmitting(true);
    try {
      const submission = {
        ...data,
        name:  user?.username || data.name,
        email: user?.email    || data.email || '',
      };

      const savedQuote = addQuote({ ...submission, userId: user?.id || 'guest' } as any);
      const quoteId    = savedQuote.id;
      const speed      = TURNAROUND_OPTIONS.find((o) => o.value === data.requestedTurnaround)?.label || data.requestedTurnaround;

      const smtpConfig = getSmtpConfig();
      if (smtpConfig?.user && smtpConfig?.pass) {
        const adminParams: AdminEmailParams = {
          quote_id:     quoteId,
          client_name:  submission.name,
          client_email: submission.email || 'Not provided',
          client_phone: submission.phone,
          company_name: submission.companyName || 'N/A',
          product_type: submission.productType,
          quantity:     submission.quantity,
          turnaround:   speed,
          description:  submission.description || 'N/A',
          date:         new Date().toLocaleString(),
          service_name: submission.serviceContext || undefined,
        };

        const customerParams: CustomerEmailParams | undefined = submission.email
          ? {
              to_email:    submission.email,
              client_name: submission.name,
              product_type: submission.productType,
              quantity:     submission.quantity,
              quote_id:     quoteId,
              service_name: submission.serviceContext || undefined,
            }
          : undefined;

        const result = await sendInquiry(smtpConfig, adminParams, customerParams);
        if (result.results.admin) toast.success('Admin notified ✓');
        else toast.error('Admin email failed — check Email Setup');

        if (result.results.customer && submission.email) {
          addVerifiedEmail(submission.email);
          markEmailVerified(submission.email);
          toast.success('Confirmation sent to your email ✓');
        }
      }

      setIsSuccess(true);
      toast.success('Inquiry submitted successfully');
    } catch {
      toast.error('Submission failed. Please try again.');
    } finally { setIsSubmitting(false); }
  };

  const triggerWhatsApp = (data: QuoteFormValues) => {
    const speed = TURNAROUND_OPTIONS.find((o) => o.value === data.requestedTurnaround)?.label;
    const svc   = data.serviceContext ? `*Service:* ${data.serviceContext}\n` : '';
    const text  = `*New Order Request - Tree Design*\n\n${svc}*Client:* ${data.name}\n*Company:* ${data.companyName || 'N/A'}\n*Phone:* ${data.phone}\n*Product:* ${data.productType}\n*Quantity:* ${data.quantity}\n*Turnaround:* ${speed}\n*Description:* ${data.description || 'N/A'}\n\n_Sent via Tree Design Portal_`;
    window.open(`https://api.whatsapp.com/send?phone=917383128454&text=${encodeURIComponent(text)}`, '_blank');
  };

  const triggerEmail = (data: QuoteFormValues) => {
    const svc     = data.serviceContext ? `Service: ${data.serviceContext}\n` : '';
    const subject = encodeURIComponent(`New Quote: ${data.productType} [${data.companyName || data.name}]`);
    const body    = encodeURIComponent(`${svc}Client: ${data.name}\nCompany: ${data.companyName || 'N/A'}\nPhone: ${data.phone}\nProduct: ${data.productType}\nQuantity: ${data.quantity}\nDescription: ${data.description || 'N/A'}`);
    window.location.href = `mailto:meetlimbani87@gmail.com?subject=${subject}&body=${body}`;
  };

  // Shared input class
  const inp = (locked = false, err = false) => cn(
    'w-full border rounded-2xl px-5 py-4 outline-none transition-all font-semibold text-sm',
    locked
      ? 'bg-emerald-500/5 border-emerald-500/30 text-emerald-500/80 cursor-not-allowed'
      : isDark
        ? cn('bg-black/60 border-white/10 text-white placeholder:text-white/20 focus:border-emerald-500', err && 'border-red-500/60')
        : cn('bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 shadow-sm', err && 'border-red-500/60'),
  );

  const labelCls = cn('text-[10px] font-black uppercase tracking-widest mb-1 block', isDark ? 'text-white/30' : 'text-slate-500');
  const errCls   = 'text-red-500 text-[10px] font-bold mt-1 ml-1';

  return (
    <div className={cn('min-h-screen pt-32 pb-20 px-4 transition-colors duration-300', isDark ? 'bg-[#080808]' : 'bg-slate-50')}>
      <div className="max-w-[1400px] mx-auto">
        <div className="grid lg:grid-cols-5 gap-16">

          {/* Left info panel */}
          <div className="lg:col-span-2 space-y-10">
            <div>
              <span className="text-emerald-500 font-black uppercase tracking-[0.5em] text-[10px] block mb-4">Engagement</span>
              <h1 className={cn('text-5xl md:text-7xl font-black tracking-tighter leading-none mb-8', isDark ? 'text-white' : 'text-slate-900')}>
                Start<br />Inquiry.
              </h1>
              <p className={cn('text-lg font-medium leading-relaxed italic', isDark ? 'text-white/40' : 'text-slate-500')}>
                Define your project below. Our team responds within 24 hours.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { icon: Phone, label: 'Direct', value: '7383128454' },
                { icon: MessageSquare, label: 'WhatsApp', value: '7383128454' },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className={cn('p-5 rounded-[28px] border', isDark ? 'bg-white/5 border-white/10' : 'bg-white border-slate-200 shadow-sm')}>
                  <Icon className="w-5 h-5 text-emerald-500 mb-3" />
                  <p className={cn('text-[9px] font-black uppercase tracking-widest mb-1', isDark ? 'text-white/30' : 'text-slate-400')}>{label}</p>
                  <p className={cn('text-sm font-black', isDark ? 'text-white' : 'text-slate-900')}>{value}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Form */}
          <div className="lg:col-span-3">
            <AnimatePresence mode="wait">
              {!isSuccess ? (
                <motion.div key="form" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                  className={cn('rounded-[48px] p-8 md:p-14 border shadow-2xl relative overflow-hidden',
                    isDark ? 'bg-white/[0.03] border-white/8 backdrop-blur-sm' : 'bg-white border-slate-200')}>

                  <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-[100px] -mr-32 -mt-32 pointer-events-none" />

                  {/* Logged-in notice */}
                  {user && (
                    <div className="relative z-10 mb-8 bg-emerald-500/5 border border-emerald-500/20 rounded-2xl px-5 py-4 flex items-center gap-3">
                      <ShieldCheck className="w-5 h-5 text-emerald-500 shrink-0" />
                      <p className="text-emerald-400 text-xs font-bold">
                        Submitting as <span className="text-white">{user.username}</span> — name and email are locked to your profile.
                      </p>
                    </div>
                  )}

                  <form onSubmit={handleSubmit(onSubmit)} className="relative z-10 space-y-6">

                    {/* ── Service context ── */}
                    <div className="space-y-1">
                      <label className={labelCls}>
                        <span className="flex items-center gap-2"><Tag className="w-3 h-3 text-emerald-500" /> Service / Purpose *</span>
                      </label>
                      <select {...register('serviceContext')}
                        className={cn(inp(false, !!errors.serviceContext), 'appearance-none')}>
                        <option value="">Select what this inquiry is for…</option>
                        {SERVICES.map((s) => (
                          <option key={s.id} value={s.title}>{s.title}</option>
                        ))}
                        <option value="General Inquiry">General Inquiry</option>
                        <option value="Bulk / Custom Project">Bulk / Custom Project</option>
                        <option value="Other">Other</option>
                      </select>
                      {errors.serviceContext && <p className={errCls}>{errors.serviceContext.message}</p>}
                      {serviceContextValue && (
                        <p className="text-emerald-500/60 text-[10px] font-bold mt-1 ml-1 flex items-center gap-1">
                          <Tag className="w-2.5 h-2.5" /> This will appear in the email to admin and client
                        </p>
                      )}
                    </div>

                    {/* Name + Company */}
                    <div className="grid sm:grid-cols-2 gap-5">
                      <div>
                        <label className={labelCls}>
                          Full Name * {user && <Lock className="w-3 h-3 text-emerald-500/50 inline ml-1" />}
                        </label>
                        <input {...register('name')} readOnly={!!user} placeholder="John Doe" className={inp(!!user, !!errors.name)} />
                        {user
                          ? <p className="text-emerald-500/40 text-[9px] font-bold mt-1 ml-1 flex items-center gap-1"><Lock className="w-2.5 h-2.5" /> Locked to profile</p>
                          : errors.name && <p className={errCls}>{errors.name.message}</p>}
                      </div>
                      <div>
                        <label className={labelCls}>Company</label>
                        <div className="relative">
                          <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                          <input {...register('companyName')} placeholder="Business ID" className={cn(inp(false), 'pl-11')} />
                        </div>
                      </div>
                    </div>

                    {/* Phone + Email */}
                    <div className="grid sm:grid-cols-2 gap-5">
                      <div>
                        <label className={labelCls}>Phone * <span className="font-normal normal-case opacity-60">(10 digits)</span></label>
                        <input {...register('phone')} type="tel" inputMode="numeric" maxLength={10}
                          onInput={(e) => { e.currentTarget.value = e.currentTarget.value.replace(/\D/g, '').slice(0, 10); }}
                          placeholder="9876543210" className={inp(false, !!errors.phone)} />
                        {errors.phone && <p className={errCls}>{errors.phone.message}</p>}
                      </div>
                      <div>
                        <label className={labelCls}>
                          Email {user && <Lock className="w-3 h-3 text-emerald-500/50 inline ml-1" />}
                        </label>
                        <div className="relative">
                          <input {...register('email')} type="email" readOnly={!!user}
                            placeholder="gmail / yahoo / outlook"
                            className={cn(inp(!!user, !!errors.email), (user?.email || emailValue) && isEmailVerified(user?.email || emailValue) && 'pr-24')} />
                          {(user?.email || emailValue) && isEmailVerified(user?.email || emailValue) && (
                            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 bg-emerald-500/10 border border-emerald-500/30 px-2 py-1 rounded-full">
                              <CheckCircle className="w-3 h-3 text-emerald-500" />
                              <span className="text-emerald-500 text-[8px] font-black uppercase">Verified</span>
                            </div>
                          )}
                        </div>
                        {user
                          ? <p className="text-emerald-500/40 text-[9px] font-bold mt-1 ml-1 flex items-center gap-1"><Lock className="w-2.5 h-2.5" /> Locked to profile</p>
                          : errors.email
                            ? <p className={errCls}>{errors.email.message}</p>
                            : !user && <p className={cn('text-[9px] mt-1 ml-1', isDark ? 'text-white/20' : 'text-slate-400')}>Gmail · Yahoo · Outlook only</p>
                        }
                      </div>
                    </div>

                    {/* Product + Quantity */}
                    <div className="grid sm:grid-cols-2 gap-5">
                      <div>
                        <label className={labelCls}>Product Type *</label>
                        <select {...register('productType')} className={cn(inp(false, !!errors.productType), 'appearance-none')}>
                          <option value="">Select Unit</option>
                          {products.map((p) => <option key={p.name} value={p.name}>{p.name}</option>)}
                        </select>
                        {errors.productType && <p className={errCls}>{errors.productType.message}</p>}
                      </div>
                      <div>
                        <label className={labelCls}>Quantity *</label>
                        <select {...register('quantity')} className={cn(inp(false, !!errors.quantity), 'appearance-none')}>
                          <option value="">Select Volume</option>
                          {availableQuantities.map((q) => <option key={q} value={q}>{q}</option>)}
                        </select>
                        {errors.quantity && <p className={errCls}>{errors.quantity.message}</p>}
                      </div>
                    </div>

                    {/* Turnaround */}
                    <div>
                      <label className={labelCls}>Required Turnaround *</label>
                      <div className="grid grid-cols-3 gap-3">
                        {TURNAROUND_OPTIONS.map((opt) => (
                          <label key={opt.value} className="relative cursor-pointer">
                            <input type="radio" value={opt.value} {...register('requestedTurnaround')} className="peer sr-only" />
                            <div className={cn(
                              'rounded-2xl p-4 text-center border transition-all peer-checked:border-emerald-500 peer-checked:bg-emerald-500/10',
                              isDark ? 'bg-black/60 border-white/10 hover:border-white/20' : 'bg-slate-50 border-slate-200 hover:border-slate-300',
                            )}>
                              <Timer className={cn('w-5 h-5 mx-auto mb-2 transition-colors', isDark ? 'text-white/20 peer-checked:text-emerald-500' : 'text-slate-400')} />
                              <span className={cn('text-[9px] font-black block uppercase tracking-widest leading-tight',
                                isDark ? 'text-white/30' : 'text-slate-500')}>
                                {opt.label}
                              </span>
                            </div>
                          </label>
                        ))}
                      </div>
                      {errors.requestedTurnaround && <p className={errCls}>Selection Required</p>}
                    </div>

                    {/* Description */}
                    <div>
                      <label className={labelCls}>Project Description</label>
                      <textarea {...register('description')} rows={4} placeholder="Specifications, finishes, special requirements…"
                        className={cn(inp(false), 'resize-none')} />
                    </div>

                    <button type="submit" disabled={isSubmitting}
                      className="w-full bg-emerald-500 text-black font-black py-5 rounded-2xl hover:scale-[1.02] active:scale-[0.98] transition-all uppercase tracking-[0.2em] text-xs shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-3 disabled:opacity-60 disabled:scale-100">
                      {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Send className="w-4 h-4" /> Submit Inquiry</>}
                    </button>
                  </form>
                </motion.div>
              ) : (
                <motion.div key="success" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                  className={cn('rounded-[48px] p-12 md:p-20 border shadow-2xl text-center',
                    isDark ? 'bg-white/[0.03] border-white/8 backdrop-blur-sm' : 'bg-white border-slate-200')}>
                  <div className="w-24 h-24 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-10 shadow-[0_0_50px_rgba(16,185,129,0.3)]">
                    <CheckCircle className="w-12 h-12 text-black" />
                  </div>
                  <h2 className={cn('text-4xl font-black uppercase tracking-tighter mb-4', isDark ? 'text-white' : 'text-slate-900')}>Inquiry Logged.</h2>
                  <p className={cn('mb-12 leading-relaxed font-medium italic', isDark ? 'text-white/40' : 'text-slate-500')}>
                    Parameters saved. Prioritize your slot by initiating direct contact.
                  </p>
                  <div className="flex flex-col gap-4 mb-10 max-w-xs mx-auto">
                    <button onClick={() => triggerWhatsApp(getValues())}
                      className="bg-[#25D366] text-white font-black py-5 rounded-2xl flex items-center justify-center gap-3 hover:scale-105 active:scale-95 transition-all uppercase tracking-widest text-[10px]">
                      <MessageSquare className="w-4 h-4" /> WhatsApp
                    </button>
                    <button onClick={() => triggerEmail(getValues())}
                      className={cn('font-black py-5 rounded-2xl flex items-center justify-center gap-3 hover:scale-105 active:scale-95 transition-all uppercase tracking-widest text-[10px]',
                        isDark ? 'bg-white text-black' : 'bg-slate-900 text-white')}>
                      <Mail className="w-4 h-4" /> Email
                    </button>
                  </div>
                  <button onClick={() => { setIsSuccess(false); reset(); }}
                    className={cn('text-[10px] font-black uppercase tracking-[0.3em] hover:text-emerald-500 transition-colors', isDark ? 'text-white/20' : 'text-slate-400')}>
                    New Inquiry
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GetQuote;
