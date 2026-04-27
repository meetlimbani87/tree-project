import React from 'react';
import { motion } from 'framer-motion';
import { useQuotes } from '../context/QuoteContext';
import { useAuth } from '../context/AuthContext';
import { STATUS_COLORS } from '../data/constants';
import { cn } from '../utils';
import { Package, Clock, MessageSquare, ArrowRight, CalendarDays } from 'lucide-react';
import { Link } from 'react-router-dom';

const MyOrders: React.FC = () => {
  const { quotes } = useQuotes();
  const { user } = useAuth();

  const myQuotes = quotes.filter((q) => q.userId === user?.id || q.email === user?.email);

  return (
    <div className="min-h-screen bg-[#080808] premium-gradient pt-32 pb-20 px-6">
      <div className="max-w-6xl mx-auto">
        <header className="mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col md:flex-row justify-between items-end gap-6"
          >
            <div className="text-mask">
              <motion.span 
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                transition={{ delay: 0.2, duration: 0.8 }}
                className="block text-emerald-600 font-black uppercase tracking-[0.2em] text-xs mb-3"
              >
                Member Portal
              </motion.span>
              <motion.h1 
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                transition={{ delay: 0.3, duration: 0.8 }}
                className="text-6xl font-black text-slate-900 tracking-tighter"
              >
                My Portfolio.
              </motion.h1>
            </div>
            <Link
              to="/get-quote"
              className="group bg-slate-900 text-white px-8 py-4 rounded-[20px] font-black text-sm hover:scale-105 transition-all shadow-2xl flex items-center gap-3"
            >
              Start New Project <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </motion.div>
        </header>

        {myQuotes.length > 0 ? (
          <div className="grid gap-12">
            {myQuotes.map((quote, idx) => (
              <motion.div
                key={quote.id}
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1, duration: 0.8 }}
                className="relative bg-white dark:bg-white/5 rounded-[40px] border border-slate-100 dark:border-white/10 p-8 md:p-12 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.08)] hover:shadow-[0_48px_80px_-24px_rgba(0,0,0,0.12)] transition-all ease-out-expo group overflow-hidden"
              >
                {/* Background Decor */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-50 rounded-full blur-[100px] -mr-32 -mt-32 opacity-50 group-hover:opacity-100 transition-opacity" />

                <div className="relative z-10 flex flex-col lg:flex-row gap-12">
                  <div className="flex-1 space-y-8">
                    <div className="flex flex-wrap items-center gap-4">
                      <span className="bg-slate-900 dark:bg-white dark:text-black text-white text-[10px] font-black px-3 py-1 rounded-full tracking-widest uppercase">
                        {quote.id}
                      </span>
                      <span className={cn(
                        'px-4 py-1 rounded-full text-[10px] font-black tracking-widest uppercase border-2',
                        STATUS_COLORS[quote.status]
                      )}>
                        {quote.status}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter mb-2">{quote.productType}</h3>
                      <p className="text-slate-400 font-medium text-lg italic">Requested Qty: {quote.quantity}</p>
                    </div>

                    <div className="flex gap-4">
                      <a
                        href={`https://wa.me/917383128454?text=Project ${quote.id} Inquiry`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 bg-emerald-500 text-black px-8 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-xl shadow-emerald-500/10"
                      >
                        <MessageSquare className="w-4 h-4" /> Initialize Chat
                      </a>
                    </div>
                  </div>

                  {/* HIGH VISIBILITY COMPLETION CARD */}
                  <div className="lg:w-80 shrink-0">
                    <motion.div 
                      whileHover={{ scale: 1.02, rotate: -1 }}
                      className={cn(
                        "h-full p-8 rounded-[32px] flex flex-col justify-between border transition-all relative overflow-hidden",
                        quote.dueDate 
                          ? "bg-emerald-500 text-black border-emerald-500 shadow-2xl shadow-emerald-500/20" 
                          : "bg-white/5 border-white/5 text-white/20"
                      )}
                    >
                      {quote.dueDate && (
                        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/20 to-transparent opacity-50 animate-pulse" />
                      )}
                      
                      <div className="relative z-10">
                        <CalendarDays className={cn("w-10 h-10 mb-4", quote.dueDate ? "text-emerald-400" : "text-slate-200")} />
                        <p className="text-[10px] font-black tracking-[0.2em] uppercase opacity-60">Completion Date</p>
                      </div>

                      <div className="relative z-10 mt-6">
                        {quote.dueDate ? (
                          <>
                            <p className="text-3xl font-black tracking-tighter mb-1">
                              {new Date(quote.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                            </p>
                            <p className="text-xs font-bold text-emerald-400 uppercase tracking-widest">Confirmed.</p>
                          </>
                        ) : (
                          <>
                            <p className="text-xl font-black tracking-tighter mb-1 leading-tight">Timeline Under Review</p>
                            <p className="text-[10px] font-bold opacity-60">Allocating Designer...</p>
                          </>
                        )}
                      </div>
                    </motion.div>
                  </div>
                </div>

                {quote.notes && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    className="mt-12 pt-10 border-t border-slate-100 flex gap-6 items-start"
                  >
                    <div className="bg-slate-900 p-3 rounded-2xl text-white shadow-xl">
                      <Clock className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Designer Update</h4>
                      <p className="text-slate-600 font-medium italic text-lg leading-relaxed">
                        "{quote.notes}"
                      </p>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-[40px] p-20 text-center border border-dashed border-slate-200">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <Package className="w-10 h-10 text-slate-200" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">No orders found</h3>
            <p className="text-slate-500 mb-8">You haven't placed any quote requests yet.</p>
              <Link
                to="/get-quote"
                className="inline-flex bg-emerald-500 text-black px-10 py-5 rounded-2xl font-black uppercase tracking-widest text-xs hover:scale-105 active:scale-95 transition-all shadow-2xl"
              >
                Start Project Request
              </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyOrders;
