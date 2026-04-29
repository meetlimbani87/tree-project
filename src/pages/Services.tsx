import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeProvider';
import { cn } from '../utils';

const Services: React.FC = () => {
  const { services } = useCatalog();
  const { isAdmin }  = useAuth();
  const { theme }    = useTheme();
  const isDark = theme === 'dark';

  return (
    <div className={cn('min-h-screen pt-40 pb-20 transition-colors duration-300', isDark ? 'bg-[#080808]' : 'bg-slate-50')}>
      <div className="max-w-[1400px] mx-auto px-6">
        <header className="mb-32">
          <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="text-emerald-500 font-black uppercase tracking-[0.5em] text-[10px] block mb-6">
            Capabilities
          </motion.span>
          <h1 className={cn('font-black tracking-tighter leading-none', isDark ? 'text-white' : 'text-slate-900')}>
            <motion.span initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}
              className="block text-[clamp(3rem,10vw,8rem)]">Industrial.</motion.span>
            <motion.span initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.1 }}
              className="block text-emerald-500 text-[clamp(3rem,10vw,8rem)]">Excellence.</motion.span>
          </h1>
        </header>

        <div className="grid lg:grid-cols-2 gap-12">
          {services.map((service, index) => (
            <motion.div key={service.id}
              initial={{ opacity: 0, x: index % 2 === 0 ? -30 : 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className={cn(
                'group relative border rounded-[50px] p-10 md:p-16 overflow-hidden flex flex-col justify-between min-h-[500px] transition-all duration-700',
                isDark
                  ? 'bg-white/5 border-white/10 hover:border-emerald-500/30'
                  : 'bg-white border-slate-200 hover:border-emerald-500/40 shadow-sm hover:shadow-emerald-500/5',
              )}>
              {/* Clickable overlay to service detail */}
              <Link to={`/services/${service.id}`} className="absolute inset-0 z-20" />
              <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-[100px] -mr-32 -mt-32" />

              <div className="relative z-10">
                <span className="text-xs font-black text-emerald-500 uppercase tracking-widest block mb-8">
                  Module 0{index + 1}
                </span>
                <h2 className={cn('text-4xl md:text-5xl font-black uppercase tracking-tighter mb-6 leading-none', isDark ? 'text-white' : 'text-slate-900')}>
                  {service.title}.
                </h2>
                <p className={cn('text-lg leading-relaxed font-medium italic max-w-md', isDark ? 'text-white/40' : 'text-slate-500')}>
                  {service.description}
                </p>
              </div>

              <div className="relative z-10 mt-12 flex flex-col md:flex-row items-end justify-between gap-6">
                <div className="flex-1 w-full rounded-[28px] overflow-hidden grayscale group-hover:grayscale-0 transition-all duration-1000 shadow-xl">
                  <img src={service.image} alt={service.title}
                    className="w-full aspect-video object-cover scale-110 group-hover:scale-100 transition-transform duration-1000" />
                </div>

                {/* "Start Inquiry" button — passes service ID to GetQuote */}
                {!isAdmin && (
                  <Link
                    to={`/get-quote?service=${service.id}`}
                    onClick={(e) => e.stopPropagation()}
                    className={cn(
                      'relative z-30 w-14 h-14 rounded-full flex items-center justify-center shrink-0 transition-all shadow-lg hover:bg-emerald-500 hover:scale-110',
                      isDark ? 'bg-white' : 'bg-slate-900',
                    )}
                  >
                    <ArrowRight className={cn('w-5 h-5 transition-colors group-hover:text-white', isDark ? 'text-black' : 'text-white')} />
                  </Link>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Services;
