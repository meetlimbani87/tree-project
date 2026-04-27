import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const Hero: React.FC = () => {
  return (
    <section className="relative min-h-screen bg-white dark:bg-[#080808] bg-dot flex flex-col justify-center px-6 overflow-hidden pt-40 transition-colors duration-500">
      {/* Cinematic Background Lines */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-px h-full bg-black/5 dark:bg-white/5" />
        <div className="absolute top-0 left-2/4 w-px h-full bg-black/5 dark:bg-white/5" />
        <div className="absolute top-0 left-3/4 w-px h-full bg-black/5 dark:bg-white/5" />
      </div>

      <div className="max-w-[1400px] mx-auto w-full relative z-10">
        <header className="mb-20">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-4 mb-8"
          >
            <span className="h-px w-12 bg-emerald-500" />
            <span className="text-[10px] font-black uppercase tracking-[0.5em] text-emerald-500">Premium Printing Studio</span>
          </motion.div>
          
          <h1 className="text-giant text-[16vw] md:text-giant">
            <motion.span
              initial={{ opacity: 0, y: 100 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, ease: [0.19, 1, 0.22, 1] }}
              className="block"
            >
              Identity.
            </motion.span>
            <motion.span
              initial={{ opacity: 0, y: 100 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.1, ease: [0.19, 1, 0.22, 1] }}
              className="block text-emerald-500"
            >
              Packaging.
            </motion.span>
            <motion.span
              initial={{ opacity: 0, y: 100 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.2, ease: [0.19, 1, 0.22, 1] }}
              className="block outline-text"
            >
              Excellence.
            </motion.span>
          </h1>
        </header>

        <div className="grid lg:grid-cols-2 gap-20 items-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="w-full"
          >
            {/* DYNAMIC CARD-MANNER SLOGANS */}
            <div className="h-24 mb-10 relative overflow-hidden">
               <motion.div
                 animate={{ y: [0, -100, -200, 0] }}
                 transition={{ duration: 12, repeat: Infinity, ease: [0.19, 1, 0.22, 1] }}
                 className="flex flex-col gap-4"
               >
                 {[
                   { label: "Bespoke Design", desc: "Crafting visual identities that resonate with high-end markets." },
                   { label: "B2B Scale", desc: "Industrial volume with artisanal attention to detail." },
                   { label: "Eco Conscious", desc: "Sustainability is the new standard of premium luxury." }
                 ].map((card, i) => (
                   <div key={i} className="h-20 flex flex-col justify-center">
                     <p className="text-emerald-500 font-black uppercase tracking-widest text-[10px] mb-2">{card.label}</p>
                     <p className="text-slate-500 dark:text-white/50 text-lg font-medium italic leading-tight max-w-xs">{card.desc}</p>
                   </div>
                 ))}
               </motion.div>
            </div>

            <div className="flex gap-8">
              <Link to="/get-quote" className="group flex items-center gap-4">
                <div className="w-16 h-16 rounded-full border border-black/10 dark:border-white/20 flex items-center justify-center group-hover:bg-emerald-500 group-hover:border-emerald-500 transition-all duration-500 group-hover:scale-110 active:scale-95">
                  <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform dark:text-white text-black group-hover:text-white" />
                </div>
                <span className="text-xs font-black uppercase tracking-widest text-slate-900 dark:text-white group-hover:text-emerald-500 transition-colors">Launch Project</span>
              </Link>
            </div>
          </motion.div>

          {/* INFINITE VERTICAL SCROLL WATERFALL */}
          <div className="relative h-[400px] md:h-[600px] overflow-hidden rounded-[40px] border border-black/5 dark:border-white/5">
            <motion.div 
              animate={{ y: [0, -1000] }}
              transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
              className="flex flex-col gap-6 p-4 md:p-6"
            >
              {[
                "https://picsum.photos/seed/pkg1/400/500",
                "https://picsum.photos/seed/brand2/400/500",
                "https://picsum.photos/seed/eco3/400/500",
                "https://picsum.photos/seed/biz4/400/500",
                "https://picsum.photos/seed/lux5/400/500",
                "https://picsum.photos/seed/print6/400/500"
              ].map((url, i) => (
                <div key={i} className="relative aspect-[4/5] rounded-[30px] overflow-hidden grayscale hover:grayscale-0 transition-all duration-700 shadow-xl border border-black/5 dark:border-white/5">
                  <img src={url} className="w-full h-full object-cover" alt="Work" />
                </div>
              ))}
            </motion.div>
            <div className="absolute inset-0 bg-gradient-to-b from-white dark:from-[#080808] via-transparent to-white dark:to-[#080808]" />
          </div>
        </div>
      </div>

      <style>{`
        .outline-text {
          -webkit-text-stroke: 2px rgba(0,0,0,0.15);
          color: transparent;
        }
        .dark .outline-text {
          -webkit-text-stroke: 1.5px #10b981;
          filter: drop-shadow(0 0 5px rgba(16,185,129,0.3));
          color: transparent;
        }
      `}</style>
    </section>
  );
};

export default Hero;
