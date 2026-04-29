import React from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useCatalog } from '../context/CatalogContext';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeProvider';
import { ArrowLeft, ArrowRight, ShieldCheck, Zap, Globe } from 'lucide-react';
import { cn } from '../utils';

const ServiceDetail: React.FC = () => {
  const { id }       = useParams();
  const { services } = useCatalog();
  const { isAdmin }  = useAuth();
  const { theme }    = useTheme();
  const isDark = theme === 'dark';

  const service = services.find((s) => s.id === id);
  if (!service) return <Navigate to="/services" />;

  return (
    <div className={cn('min-h-screen pt-40 pb-20 transition-colors duration-300', isDark ? 'bg-[#080808]' : 'bg-slate-50')}>
      <div className="max-w-[1400px] mx-auto px-6">
        <Link to="/services"
          className={cn('inline-flex items-center gap-2 font-black text-[10px] uppercase tracking-widest mb-16 transition-all',
            isDark ? 'text-white/40 hover:text-emerald-500' : 'text-slate-400 hover:text-emerald-600')}>
          <ArrowLeft className="w-4 h-4" /> Back to Capabilities
        </Link>

        <div className="grid lg:grid-cols-2 gap-20 items-start mb-32">
          <div className="space-y-12">
            <header>
              <span className="text-emerald-500 font-black uppercase tracking-[0.5em] text-[10px] block mb-6">Industrial Spec</span>
              <h1 className={cn('text-6xl md:text-8xl font-black uppercase tracking-tighter leading-none mb-10', isDark ? 'text-white' : 'text-slate-900')}>
                {service.title}.
              </h1>
              <p className={cn('text-2xl leading-relaxed font-medium italic', isDark ? 'text-white/40' : 'text-slate-500')}>
                {service.description}
              </p>
            </header>

            <div className="grid grid-cols-3 gap-4">
              {[
                { icon: ShieldCheck, label: 'Quality',   val: 'Industrial' },
                { icon: Zap,         label: 'Lead Time', val: 'Rapid'      },
                { icon: Globe,       label: 'Logistics', val: 'Global'     },
              ].map((spec, i) => (
                <div key={i} className={cn('p-5 border rounded-[28px]', isDark ? 'bg-white/5 border-white/10' : 'bg-white border-slate-200 shadow-sm')}>
                  <spec.icon className="w-5 h-5 text-emerald-500 mb-3" />
                  <p className={cn('text-[9px] font-black uppercase tracking-widest mb-1', isDark ? 'text-white/20' : 'text-slate-400')}>{spec.label}</p>
                  <p className={cn('text-sm font-black uppercase', isDark ? 'text-white' : 'text-slate-900')}>{spec.val}</p>
                </div>
              ))}
            </div>

            {!isAdmin && (
              /* Pass ?service=id so GetQuote pre-fills the service context dropdown */
              <Link
                to={`/get-quote?service=${service.id}`}
                className="inline-flex items-center gap-4 bg-emerald-500 text-black px-10 py-5 rounded-[24px] font-black uppercase text-xs tracking-widest hover:scale-105 active:scale-95 transition-all shadow-[0_0_40px_rgba(16,185,129,0.2)]"
              >
                Start Technical Inquiry <ArrowRight className="w-5 h-5" />
              </Link>
            )}
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            className="rounded-[40px] overflow-hidden shadow-2xl"
          >
            <img src={service.image} alt={service.title} className="w-full aspect-square object-cover" />
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default ServiceDetail;
