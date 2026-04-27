import React from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useCatalog } from '../context/CatalogContext';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, ArrowRight, ShieldCheck, Zap, Globe } from 'lucide-react';

const ServiceDetail: React.FC = () => {
  const { id } = useParams();
  const { services } = useCatalog();
  const { isAdmin } = useAuth();
  
  const service = services.find(s => s.id === id);

  if (!service) return <Navigate to="/services" />;

  return (
    <div className="min-h-screen bg-[#080808] pt-40 pb-20 bg-dot">
      <div className="max-w-[1400px] mx-auto px-6">
        <Link to="/services" className="inline-flex items-center gap-2 text-white/40 hover:text-emerald-500 font-black text-[10px] uppercase tracking-widest mb-16 transition-all">
          <ArrowLeft className="w-4 h-4" /> Back to Capabilities
        </Link>

        <div className="grid lg:grid-cols-2 gap-20 items-start mb-32">
          <div className="space-y-12">
            <header>
              <span className="text-emerald-500 font-black uppercase tracking-[0.5em] text-[10px] block mb-6">Industrial Spec</span>
              <h1 className="text-6xl md:text-8xl font-black text-white uppercase tracking-tighter leading-none mb-10">
                {service.title}.
              </h1>
              <p className="text-2xl text-white/40 leading-relaxed font-medium italic">
                {service.description}
              </p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { icon: ShieldCheck, label: "Quality", val: "Industrial" },
                { icon: Zap, label: "Lead Time", val: "Rapid" },
                { icon: Globe, label: "Logistics", val: "Global" },
              ].map((spec, i) => (
                <div key={i} className="p-6 bg-white/5 border border-white/10 rounded-[32px]">
                   <spec.icon className="w-6 h-6 text-emerald-500 mb-4" />
                   <p className="text-[10px] font-black text-white/20 uppercase tracking-widest mb-1">{spec.label}</p>
                   <p className="text-sm font-black text-white uppercase">{spec.val}</p>
                </div>
              ))}
            </div>

            {!isAdmin && (
              <Link 
                to="/get-quote"
                className="inline-flex items-center gap-4 bg-emerald-500 text-black px-10 py-5 rounded-[24px] font-black uppercase text-xs tracking-widest hover:scale-105 active:scale-95 transition-all shadow-[0_0_50px_rgba(16,185,129,0.2)]"
              >
                Start Technical Inquiry <ArrowRight className="w-5 h-5" />
              </Link>
            )}
          </div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="rounded-[60px] overflow-hidden border border-white/10 shadow-2xl group"
          >
            <img src={service.image} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-1000" alt={service.title} />
          </motion.div>
        </div>

        {/* Dynamic Gallery Section */}
        {service.gallery && service.gallery.length > 0 && (
          <section>
            <div className="flex justify-between items-baseline mb-16 border-b border-white/5 pb-10">
               <h2 className="text-xs font-black uppercase tracking-[0.5em] text-white/20">Production Showcase</h2>
               <span className="text-[10px] font-black uppercase text-emerald-500">{service.gallery.length} Reference Nodes</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {service.gallery.map((imgUrl: string, idx: number) => (
                <motion.div 
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  className="aspect-square rounded-[40px] overflow-hidden border border-white/10 bg-white/5 group relative"
                >
                  <img src={imgUrl} className="w-full h-full object-cover transition-all duration-700 grayscale group-hover:grayscale-0 group-hover:scale-110" alt={`Showcase ${idx}`} />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                </motion.div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default ServiceDetail;
