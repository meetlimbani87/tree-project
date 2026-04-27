import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
const PROJECTS = [
  {
    title: 'Aura Skincare Packaging',
    category: 'Packaging',
    image: 'https://picsum.photos/seed/aura7/800/1000',
  },
  {
    title: 'Nexa Tech Identity',
    category: 'Branding',
    image: 'https://picsum.photos/seed/nexa8/800/1000',
  },
  {
    title: 'Organic Food Labels',
    category: 'Printing',
    image: 'https://picsum.photos/seed/org9/800/1000',
  },
];

const PortfolioPreview: React.FC = () => {
  return (
    <section className="bg-white dark:bg-[#080808] py-40 transition-colors duration-500">
      <div className="max-w-[1600px] mx-auto px-8">
        <div className="flex flex-col md:flex-row justify-between items-end mb-16 md:mb-24 gap-8">
          <div>
            <span className="text-emerald-500 font-black uppercase tracking-[0.4em] text-[10px] block mb-4">Elite Portfolio</span>
            <h3 className="text-[12vw] md:text-[7vw] font-black text-slate-900 dark:text-white uppercase leading-[0.8] tracking-tighter">Iconic<br />Production.</h3>
          </div>
          <Link
            to="/portfolio"
            className="text-slate-900 dark:text-white border-b border-black/20 dark:border-white/20 pb-2 text-[10px] md:text-xs font-black uppercase tracking-[0.3em] hover:text-emerald-500 hover:border-emerald-500 transition-all"
          >
            Explore All 06/5000
          </Link>
        </div>

        {/* Clean Static High-Impact Grid (3 Pics) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {PROJECTS.map((project, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.2, duration: 1 }}
              className="group"
            >
              <Link to="/portfolio" className="block group">
                <div className="relative aspect-[4/5] rounded-[40px] overflow-hidden mb-10 bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 group-hover:border-emerald-500/50 transition-all duration-700 shadow-xl">
                  <img
                    src={project.image}
                    alt={project.title}
                    className="w-full h-full object-cover grayscale scale-110 group-hover:scale-100 group-hover:grayscale-0 transition-all duration-1000 ease-out-expo"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />
                  <div className="absolute bottom-8 left-8">
                    <div className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-xl border border-white/20 flex items-center justify-center group-hover:bg-emerald-500 group-hover:border-emerald-500 transition-all duration-500">
                      <ArrowUpRight className="w-5 h-5 text-white" />
                    </div>
                  </div>
                </div>
                
                <div className="px-4">
                  <span className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-500 mb-2 block">{project.category}</span>
                  <h4 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tighter group-hover:text-emerald-500 transition-colors">{project.title}</h4>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PortfolioPreview;
