import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, Loader2, Send, Phone, MessageSquare, Mail, Building2, Timer } from 'lucide-react';
import { toast } from 'sonner';
import emailjs from '@emailjs/browser';
import { TURNAROUND_OPTIONS } from '../data/constants';
import { useQuotes } from '../context/QuoteContext';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import { cn } from '../utils';

const quoteSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  companyName: z.string().optional(),
  phone: z.string().min(8, 'Valid phone number is required'),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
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
  const { user } = useAuth();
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
    }
  });

  const selectedProductName = watch('productType');
  const availableQuantities = products.find(p => p.name === selectedProductName)?.quantities || [];

  const onSubmit = async (data: QuoteFormValues) => {
    setIsSubmitting(true);
    
    try {
      const quoteData = {
        ...data,
        userId: user?.id || 'guest',
        createdAt: new Date().toISOString(),
      };
      
      await new Promise((resolve) => setTimeout(resolve, 800));
      addQuote(quoteData as any);

      // Auto-send emails via EmailJS if configured
      const emailCfg = (() => {
        try { return JSON.parse(localStorage.getItem('tree_design_emailjs') || 'null'); } catch { return null; }
      })();

      const speed = TURNAROUND_OPTIONS.find(o => o.value === data.requestedTurnaround)?.label || data.requestedTurnaround;
      const quoteId = `TRD-${Date.now().toString(36).toUpperCase()}`;

      if (emailCfg?.publicKey && emailCfg?.serviceId) {
        const adminParams = {
          to_email: emailCfg.adminEmail || 'meetlimbani87@gmail.com',
          client_name: data.name,
          client_email: data.email || 'Not provided',
          client_phone: data.phone,
          company_name: data.companyName || 'N/A',
          product_type: data.productType,
          quantity: data.quantity,
          turnaround: speed,
          description: data.description || 'N/A',
          quote_id: quoteId,
          date: new Date().toLocaleString(),
        };

        try {
          await emailjs.send(emailCfg.serviceId, emailCfg.adminTemplateId, adminParams, emailCfg.publicKey);
          toast.success('Admin notified via email ✓');
        } catch {
          toast.error('Admin email failed — check EmailJS config');
        }

        // Send confirmation to customer if email provided
        if (data.email && emailCfg.customerTemplateId) {
          try {
            await emailjs.send(emailCfg.serviceId, emailCfg.customerTemplateId, {
              to_email: data.email,
              client_name: data.name,
              product_type: data.productType,
              quantity: data.quantity,
              turnaround: speed,
              quote_id: quoteId,
            }, emailCfg.publicKey);
          } catch { /* silent */ }
        }
      }

      toast.success('Inquiry submitted successfully');
      setIsSubmitting(false);
      setIsSuccess(true);
    } catch (error) {
      toast.error('Submission encountered an error.');
      setIsSubmitting(false);
    }
  };

  const triggerWhatsApp = (data: QuoteFormValues) => {
    const whatsappNumber = '917383128454';
    const speed = TURNAROUND_OPTIONS.find(o => o.value === data.requestedTurnaround)?.label;
    const text = `*New Order Request - Tree Design*
    
*Client:* ${data.name}
*Company:* ${data.companyName || 'N/A'}
*Phone:* ${data.phone}
*Product:* ${data.productType}
*Quantity:* ${data.quantity}
*Turnaround:* ${speed}
*Description:* ${data.description || 'N/A'}

_Sent via Tree Design Portal_`;

    const encodedText = encodeURIComponent(text);
    window.open(`https://api.whatsapp.com/send?phone=${whatsappNumber}&text=${encodedText}`, '_blank');
  };

  const triggerEmail = (data: QuoteFormValues) => {
    const subject = encodeURIComponent(`New Quote: ${data.productType} [${data.companyName || data.name}]`);
    const body = encodeURIComponent(`
Client: ${data.name}
Company: ${data.companyName || 'N/A'}
Phone: ${data.phone}
Product: ${data.productType}
Quantity: ${data.quantity}
Description: ${data.description || 'N/A'}
    `);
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
              <h1 className="text-5xl md:text-7xl font-black text-white tracking-tighter leading-none mb-10">Start<br />Inquiry.</h1>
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
                  
                  <form onSubmit={handleSubmit(onSubmit)} className="relative z-10 space-y-8">
                    <div className="grid sm:grid-cols-2 gap-8">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-1">Full Name *</label>
                        <input
                          {...register('name')}
                          className={cn(
                            'w-full bg-black border border-white/10 rounded-2xl px-6 py-4 outline-none focus:border-emerald-500 transition-all text-white font-bold',
                            errors.name && 'border-red-500/50'
                          )}
                          placeholder="John Doe"
                        />
                        {errors.name && <p className="text-red-500 text-[10px] font-bold uppercase mt-1 ml-1">{errors.name.message}</p>}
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
                    
                    <div className="grid sm:grid-cols-2 gap-8">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-1">Phone *</label>
                        <input
                          {...register('phone')}
                          className={cn(
                            'w-full bg-black border border-white/10 rounded-2xl px-6 py-4 outline-none focus:border-emerald-500 transition-all text-white font-bold',
                            errors.phone && 'border-red-500/50'
                          )}
                          placeholder="7383128454"
                        />
                        {errors.phone && <p className="text-red-500 text-[10px] font-bold uppercase mt-1 ml-1">{errors.phone.message}</p>}
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-1">Email Address</label>
                        <input
                          {...register('email')}
                          className={cn(
                            'w-full bg-black border border-white/10 rounded-2xl px-6 py-4 outline-none focus:border-emerald-500 transition-all text-white font-bold',
                            errors.email && 'border-red-500/50'
                          )}
                          placeholder="john@example.com"
                        />
                        {errors.email && <p className="text-red-500 text-[10px] font-bold uppercase mt-1 ml-1">{errors.email.message}</p>}
                      </div>
                    </div>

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

                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-1">Required Turnaround *</label>
                      <div className="grid grid-cols-3 gap-4">
                        {TURNAROUND_OPTIONS.map((opt) => (
                          <label key={opt.value} className="relative">
                            <input
                              type="radio"
                              value={opt.value}
                              {...register('requestedTurnaround')}
                              className="peer sr-only"
                            />
                            <div className="bg-black border border-white/10 rounded-2xl p-4 text-center cursor-pointer transition-all peer-checked:border-emerald-500 peer-checked:bg-emerald-500/10 hover:border-white/30 group">
                              <Timer className={cn(
                                "w-5 h-5 mx-auto mb-2 transition-colors",
                                "text-white/20 group-hover:text-emerald-500"
                              )} />
                              <span className="text-[9px] font-black text-white/40 group-hover:text-white block leading-tight uppercase tracking-widest">{opt.label}</span>
                            </div>
                          </label>
                        ))}
                      </div>
                      {errors.requestedTurnaround && <p className="text-red-500 text-[10px] font-bold uppercase mt-1 ml-1">Selection Required</p>}
                    </div>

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
                      className="w-full bg-emerald-500 text-black font-black py-6 rounded-2xl hover:scale-105 active:scale-95 transition-all uppercase tracking-[0.2em] shadow-[0_0_50px_rgba(16,185,129,0.2)] flex items-center justify-center gap-3"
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
                    onClick={() => {
                      setIsSuccess(false);
                      reset();
                    }}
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
