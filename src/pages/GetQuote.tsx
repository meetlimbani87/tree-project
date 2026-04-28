import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle, Loader2, Send, Phone, MessageSquare, Mail,
  Building2, Timer, Lock, ShieldCheck,
} from 'lucide-react';
import { toast } from 'sonner';
import { TURNAROUND_OPTIONS } from '../data/constants';
import { useQuotes } from '../context/QuoteContext';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import { cn } from '../utils';
import {
  getSmtpConfig, sendInquiry, isEmailVerified, addVerifiedEmail,
  type AdminEmailParams, type CustomerEmailParams,
} from '../utils/emailApi';

// ─── Validation schema ──────────────────────────────────────────────────────
const quoteSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  companyName: z.string().optional(),
  // Exactly 10 digits, no other characters
  phone: z
    .string()
    .regex(/^\d{10}$/, 'Phone number must be exactly 10 digits'),
  email: z
    .string()
    .email('Invalid email address')
    .optional()
    .or(z.literal('')),
  productType: z.string().min(1, 'Please select a product type'),
  quantity: z.string().min(1, 'Please select a quantity'),
  requestedTurnaround: z.string().min(1, 'Required'),
  description: z.string().optional(),
});

type QuoteFormValues = z.infer<typeof quoteSchema>;

const GetQuote: React.FC = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const { addQuote } = useQuotes();
  const { user, markEmailVerified } = useAuth();
  const { products } = useCatalog();

  const {
    register,
    handleSubmit,
    getValues,
    watch,
    formState: { errors },
    reset,
  } = useForm<QuoteFormValues>({
    resolver: zodResolver(quoteSchema),
    defaultValues: {
      name: user?.username || '',
      companyName: user?.companyName || '',
      phone: user?.phone || '',
      email: user?.email || '',
    },
  });

  const selectedProductName = watch('productType');
  const availableQuantities = products.find((p) => p.name === selectedProductName)?.quantities || [];
  const emailValue = watch('email');

  const onSubmit = async (data: QuoteFormValues) => {
    setIsSubmitting(true);

    try {
      // Lock name & email to registered profile when logged in
      const submissionData = {
        ...data,
        name: user?.username || data.name,
        email: user?.email || data.email,
      };

      // ── FIX: addQuote now returns the saved quote with the real ID ──
      const savedQuote = addQuote({
        ...submissionData,
        userId: user?.id || 'guest',
        createdAt: new Date().toISOString(),
      } as any);

      // Use the ID that was actually saved — no mismatch possible
      const quoteId = savedQuote.id;
      const speed =
        TURNAROUND_OPTIONS.find((o) => o.value === data.requestedTurnaround)?.label ||
        data.requestedTurnaround;

      // Try sending emails via Nodemailer backend
      const smtpConfig = getSmtpConfig();
      if (smtpConfig?.user && smtpConfig?.pass) {
        const adminParams: AdminEmailParams = {
          quote_id: quoteId,
          client_name: submissionData.name,
          client_email: submissionData.email || 'Not provided',
          client_phone: submissionData.phone,
          company_name: submissionData.companyName || 'N/A',
          product_type: submissionData.productType,
          quantity: submissionData.quantity,
          turnaround: speed,
          description: submissionData.description || 'N/A',
          date: new Date().toLocaleString(),
        };

        const customerParams: CustomerEmailParams | undefined = submissionData.email
          ? {
              to_email: submissionData.email,
              client_name: submissionData.name,
              product_type: submissionData.productType,
              quantity: submissionData.quantity,
              quote_id: quoteId,
            }
          : undefined;

        const result = await sendInquiry(smtpConfig, adminParams, customerParams);

        if (result.results.admin) {
          toast.success('Admin notified via email ✓');
        } else {
          toast.error('Admin email failed — check Email Setup');
        }

        if (result.results.customer && submissionData.email) {
          addVerifiedEmail(submissionData.email);
          markEmailVerified(submissionData.email);
          toast.success('Your email address has been verified ✓');
        }
      }

      setIsSubmitting(false);
      setIsSuccess(true);
      toast.success('Inquiry submitted successfully');
    } catch {
      toast.error('Submission encountered an error.');
      setIsSubmitting(false);
    }
  };

  const triggerWhatsApp = (data: QuoteFormValues) => {
    const speed = TURNAROUND_OPTIONS.find((o) => o.value === data.requestedTurnaround)?.label;
    const text = `*New Order Request - Tree Design*\n\n*Client:* ${data.name}\n*Company:* ${data.companyName || 'N/A'}\n*Phone:* ${data.phone}\n*Product:* ${data.productType}\n*Quantity:* ${data.quantity}\n*Turnaround:* ${speed}\n*Description:* ${data.description || 'N/A'}\n\n_Sent via Tree Design Portal_`;
    window.open(`https://api.whatsapp.com/send?phone=917383128454&text=${encodeURIComponent(text)}`, '_blank');
  };

  const triggerEmail = (data: QuoteFormValues) => {
    const subject = encodeURIComponent(`New Quote: ${data.productType} [${data.companyName || data.name}]`);
    const body = encodeURIComponent(`Client: ${data.name}\nCompany: ${data.companyName || 'N/A'}\nPhone: ${data.phone}\nProduct: ${data.productType}\nQuantity: ${data.quantity}\nDescription: ${data.description || 'N/A'}`);
    window.location.href = `mailto:meetlimbani87@gmail.com?subject=${subject}&body=${body}`;
  };

  return (
    <div className="min-h-screen bg-[#080808] bg-dot pt-40 pb-20 px-6">
      <div className="max-w-[1400px] mx-auto">
        <div className="grid lg:grid-cols-5 gap-20">

          {/* Info Side */}
          <div className="lg:col-span-2 space-y-12">
            <div>
              <span className="text-emerald-500 font-black uppercase tracking-[0.5em] text-[10px] block mb-6">Engagement</span>
              <h1 className="text-5xl md:text-7xl font-black text-white tracking-tighter leading-none mb-10">
                Start<br />Inquiry.
              </h1>
              <p className="text-white/40 text-xl font-medium leading-relaxed italic">
                Our experts calibrate every project to the highest industrial specifications. Define your vision below.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-6 bg-white/5 rounded-[32px] border border-white/10">
                <Phone className="w-6 h-6 text-emerald-500 mb-4" />
                <h4 className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1">Direct</h4>
                <p className="text-sm font-black text-white">7383128454</p>
              </div>
              <div className="p-6 bg-white/5 rounded-[32px] border border-white/10">
                <MessageSquare className="w-6 h-6 text-emerald-500 mb-4" />
                <h4 className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1">WhatsApp</h4>
                <p className="text-sm font-black text-white">7383128454</p>
              </div>
            </div>
          </div>

          {/* Form Side */}
          <div className="lg:col-span-3">
            <AnimatePresence mode="wait">
              {!isSuccess ? (
                <motion.div
                  key="form"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="bg-white/5 border border-white/10 p-10 md:p-16 rounded-[60px] shadow-2xl relative overflow-hidden backdrop-blur-sm"
                >
                  <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-[100px] -mr-32 -mt-32" />

                  {/* Logged-in notice */}
                  {user && (
                    <div className="relative z-10 mb-8 bg-emerald-500/5 border border-emerald-500/20 rounded-2xl px-6 py-4 flex items-center gap-3">
                      <ShieldCheck className="w-5 h-5 text-emerald-500 shrink-0" />
                      <p className="text-emerald-400 text-xs font-bold">
                        Submitting as <span className="text-white">{user.username}</span> — name and email are locked to your registered profile.
                      </p>
                    </div>
                  )}

                  <form onSubmit={handleSubmit(onSubmit)} className="relative z-10 space-y-8">

                    {/* Name + Company */}
                    <div className="grid sm:grid-cols-2 gap-8">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-1 flex items-center gap-2">
                          Full Name *
                          {user && <Lock className="w-3 h-3 text-emerald-500/60" />}
                        </label>
                        <input
                          {...register('name')}
                          readOnly={!!user}
                          className={cn(
                            'w-full border rounded-2xl px-6 py-4 outline-none transition-all font-bold',
                            user
                              ? 'bg-emerald-500/5 border-emerald-500/30 text-emerald-400 cursor-not-allowed'
                              : 'bg-black border-white/10 text-white focus:border-emerald-500',
                            errors.name && 'border-red-500/50',
                          )}
                          placeholder="John Doe"
                        />
                        {user
                          ? <p className="text-emerald-500/50 text-[9px] font-black uppercase tracking-widest mt-1 ml-1 flex items-center gap-1"><Lock className="w-2.5 h-2.5" /> Profile data — cannot be changed</p>
                          : errors.name && <p className="text-red-500 text-[10px] font-bold uppercase mt-1 ml-1">{errors.name.message}</p>
                        }
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-1">Company</label>
                        <div className="relative">
                          <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
                          <input
                            {...register('companyName')}
                            className="w-full bg-black border border-white/10 rounded-2xl pl-12 pr-6 py-4 outline-none focus:border-emerald-500 transition-all text-white font-bold"
                            placeholder="Business ID"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Phone + Email */}
                    <div className="grid sm:grid-cols-2 gap-8">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-1">
                          Phone * <span className="text-white/20 normal-case font-medium">(10 digits)</span>
                        </label>
                        <input
                          {...register('phone')}
                          type="tel"
                          inputMode="numeric"
                          maxLength={10}
                          // Strip non-digits on the fly
                          onInput={(e) => {
                            const el = e.currentTarget;
                            el.value = el.value.replace(/\D/g, '').slice(0, 10);
                          }}
                          className={cn(
                            'w-full bg-black border border-white/10 rounded-2xl px-6 py-4 outline-none focus:border-emerald-500 transition-all text-white font-bold',
                            errors.phone && 'border-red-500/50',
                          )}
                          placeholder="9876543210"
                        />
                        {errors.phone && (
                          <p className="text-red-500 text-[10px] font-bold uppercase mt-1 ml-1">{errors.phone.message}</p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-1 flex items-center gap-2">
                          Email Address
                          {user && <Lock className="w-3 h-3 text-emerald-500/60" />}
                        </label>
                        <div className="relative">
                          <input
                            {...register('email')}
                            type="email"
                            readOnly={!!user}
                            className={cn(
                              'w-full border rounded-2xl px-6 py-4 outline-none transition-all font-bold',
                              user
                                ? 'bg-emerald-500/5 border-emerald-500/30 text-emerald-400 cursor-not-allowed pr-28'
                                : 'bg-black border-white/10 text-white focus:border-emerald-500',
                              errors.email && 'border-red-500/50',
                            )}
                            placeholder="john@example.com"
                          />
                          {(user?.email || emailValue) && isEmailVerified(user?.email || emailValue || '') && (
                            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1.5 rounded-full">
                              <CheckCircle className="w-3 h-3 text-emerald-500" />
                              <span className="text-emerald-500 text-[9px] font-black uppercase tracking-wider">Verified</span>
                            </div>
                          )}
                        </div>
                        {user
                          ? <p className="text-emerald-500/50 text-[9px] font-black uppercase tracking-widest mt-1 ml-1 flex items-center gap-1"><Lock className="w-2.5 h-2.5" /> Profile data — cannot be changed</p>
                          : errors.email && <p className="text-red-500 text-[10px] font-bold uppercase mt-1 ml-1">{errors.email.message}</p>
                        }
                      </div>
                    </div>

                    {/* Product + Quantity */}
                    <div className="grid sm:grid-cols-2 gap-8">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-1">Product Type *</label>
                        <select
                          {...register('productType')}
                          className="w-full bg-black border border-white/10 rounded-2xl px-6 py-4 outline-none focus:border-emerald-500 transition-all text-white font-bold appearance-none"
                        >
                          <option value="">Select Unit</option>
                          {products.map((p) => (
                            <option key={p.name} value={p.name}>{p.name}</option>
                          ))}
                        </select>
                        {errors.productType && <p className="text-red-500 text-[10px] font-bold uppercase mt-1 ml-1">{errors.productType.message}</p>}
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-1">Quantity *</label>
                        <select
                          {...register('quantity')}
                          className="w-full bg-black border border-white/10 rounded-2xl px-6 py-4 outline-none focus:border-emerald-500 transition-all text-white font-bold appearance-none"
                        >
                          <option value="">Select Volume</option>
                          {availableQuantities.map((q) => (
                            <option key={q} value={q}>{q}</option>
                          ))}
                        </select>
                        {errors.quantity && <p className="text-red-500 text-[10px] font-bold uppercase mt-1 ml-1">{errors.quantity.message}</p>}
                      </div>
                    </div>

                    {/* Turnaround */}
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-1">Required Turnaround *</label>
                      <div className="grid grid-cols-3 gap-4">
                        {TURNAROUND_OPTIONS.map((opt) => (
                          <label key={opt.value} className="relative">
                            <input type="radio" value={opt.value} {...register('requestedTurnaround')} className="peer sr-only" />
                            <div className="bg-black border border-white/10 rounded-2xl p-4 text-center cursor-pointer transition-all peer-checked:border-emerald-500 peer-checked:bg-emerald-500/10 hover:border-white/30 group">
                              <Timer className="w-5 h-5 mx-auto mb-2 text-white/20 group-hover:text-emerald-500 transition-colors" />
                              <span className="text-[9px] font-black text-white/40 group-hover:text-white block leading-tight uppercase tracking-widest">{opt.label}</span>
                            </div>
                          </label>
                        ))}
                      </div>
                      {errors.requestedTurnaround && <p className="text-red-500 text-[10px] font-bold uppercase mt-1 ml-1">Selection Required</p>}
                    </div>

                    {/* Description */}
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-1">Project Description</label>
                      <textarea
                        {...register('description')}
                        rows={4}
                        className="w-full bg-black border border-white/10 rounded-2xl px-6 py-4 outline-none focus:border-emerald-500 transition-all text-white font-bold resize-none"
                        placeholder="Industrial specifications..."
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full bg-emerald-500 text-black font-black py-6 rounded-2xl hover:scale-105 active:scale-95 transition-all uppercase tracking-[0.2em] shadow-[0_0_50px_rgba(16,185,129,0.2)] flex items-center justify-center gap-3 disabled:opacity-60"
                    >
                      {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Send className="w-4 h-4" /> Finalize Inquiry</>}
                    </button>
                  </form>
                </motion.div>
              ) : (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-white/5 border border-white/10 p-12 md:p-20 rounded-[60px] shadow-2xl text-center backdrop-blur-sm"
                >
                  <div className="w-24 h-24 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-10 shadow-[0_0_50px_rgba(16,185,129,0.3)]">
                    <CheckCircle className="w-12 h-12 text-black" />
                  </div>
                  <h2 className="text-4xl font-black text-white uppercase tracking-tighter mb-6">Inquiry Logged.</h2>
                  <p className="text-white/40 mb-12 leading-relaxed font-medium italic">
                    Parameters saved to archive. To prioritize your production slot, please initialize direct communication.
                  </p>
                  <div className="flex flex-col gap-4 mb-12 max-w-xs mx-auto">
                    <button
                      onClick={() => triggerWhatsApp(getValues())}
                      className="bg-[#25D366] text-white font-black py-5 rounded-2xl flex items-center justify-center gap-3 hover:scale-105 active:scale-95 transition-all uppercase tracking-widest text-[10px]"
                    >
                      <MessageSquare className="w-4 h-4" /> Priority WhatsApp
                    </button>
                    <button
                      onClick={() => triggerEmail(getValues())}
                      className="bg-white text-black font-black py-5 rounded-2xl flex items-center justify-center gap-3 hover:scale-105 active:scale-95 transition-all uppercase tracking-widest text-[10px]"
                    >
                      <Mail className="w-4 h-4" /> Official Email
                    </button>
                  </div>
                  <button
                    onClick={() => { setIsSuccess(false); reset(); }}
                    className="text-white/20 text-[10px] font-black uppercase tracking-[0.3em] hover:text-emerald-500 transition-colors"
                  >
                    Generate New Node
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
