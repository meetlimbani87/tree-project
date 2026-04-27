import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { useAuth } from '../context/AuthContext';

const Services: React.FC = () => {
  const { services } = useCatalog();
  const { isAdmin } = useAuth();
  
  return (
    <div className="min-h-screen bg-[#080808] pt-40 pb-20 bg-dot">
      <div className="max-w-[1400px] mx-auto px-6">
        <header className="mb-32">
          <motion.span 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-emerald-500 font-black uppercase tracking-[0.5em] text-[10px] block mb-6"
          >
            Capabilities
          </motion.span>
          <h1 className="text-giant">
             <motion.span
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="block"
            >
              Industrial.
            </motion.span>
            <motion.span
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.1 }}
              className="block text-emerald-500"
            >
              Excellence.
            </motion.span>
          </h1>
        </header>

        <div className="grid lg:grid-cols-2 gap-12">
          {services.map((service, index) => (
            <motion.div 
              key={service.id}
              initial={{ opacity: 0, x: index % 2 === 0 ? -30 : 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="group relative bg-white/5 border border-white/10 rounded-[50px] p-10 md:p-16 overflow-hidden flex flex-col justify-between min-h-[600px] hover:border-emerald-500/30 transition-all duration-700"
            >
              <Link to={`/services/${service.id}`} className="absolute inset-0 z-20" />
              <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-[100px] -mr-32 -mt-32" />
              
              <div className="relative z-10">
                <span className="text-xs font-black text-emerald-500 uppercase tracking-widest block mb-10">Module 0{index + 1}</span>
                <h2 className="text-4xl md:text-6xl font-black text-slate-900 dark:text-white uppercase tracking-tighter mb-8 leading-none">{service.title}.</h2>
                <p className="text-xl text-slate-500 dark:text-white/40 leading-relaxed font-medium italic max-w-md">
                   {service.description} Engineered for brands that demand nothing short of perfection.
                </p>
              </div>

              <div className="relative z-10 mt-16 flex flex-col md:flex-row items-end justify-between gap-8">
                 <div className="flex-1 w-full rounded-[32px] overflow-hidden grayscale group-hover:grayscale-0 transition-all duration-1000 shadow-2xl">
                    <img src={service.image} alt={service.title} className="w-full aspect-video object-cover scale-110 group-hover:scale-100 transition-transform duration-1000" />
                 </div>
                 
                 {!isAdmin && (
                   <Link 
                      to="/get-quote" 
                      className="w-16 h-16 rounded-full bg-slate-900 dark:bg-white flex items-center justify-center shrink-0 hover:bg-emerald-500 hover:scale-110 transition-all shadow-xl"
                   >
                     <ArrowRight className="w-6 h-6 text-white dark:text-black" />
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
