import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const CATEGORIES = ['All', 'Packaging', 'Branding', 'Printing'];

const PROJECTS = [
  { id: 1, title: 'Lumina Candles', category: 'Packaging', image: 'https://picsum.photos/seed/lumina/800/1000' },
  { id: 2, title: 'Urban Brew Coffee', category: 'Branding', image: 'https://picsum.photos/seed/urban/800/1000' },
  { id: 3, title: 'Silk & Stone Identity', category: 'Branding', image: 'https://picsum.photos/seed/silk/800/1000' },
  { id: 4, title: 'Prime Supplements', category: 'Packaging', image: 'https://picsum.photos/seed/prime/800/1000' },
  { id: 5, title: 'Event Brochures', category: 'Printing', image: 'https://picsum.photos/seed/event/800/1000' },
  { id: 6, title: 'Minimalist Stationery', category: 'Printing', image: 'https://picsum.photos/seed/minimal/800/1000' },
];

const Portfolio: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState('All');

  const filtered = PROJECTS.filter(p => activeCategory === 'All' || p.category === activeCategory);

  return (
    <div className="min-h-screen bg-[#080808] pt-40 pb-20 bg-dot">
      <div className="max-w-[1400px] mx-auto px-6">
        <header className="mb-20">
          <div className="text-mask">
            <motion.h1 
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              className="text-giant mb-10"
            >
              The Archive.
            </motion.h1>
          </div>
          <div className="flex flex-wrap gap-4">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-8 py-3 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${
                  activeCategory === cat 
                  ? 'bg-emerald-500 text-white shadow-[0_0_30px_rgba(16,185,129,0.3)]' 
                  : 'bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-white/40 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </header>

        {/* Grid */}
        <motion.div 
          layout
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-12"
        >
          <AnimatePresence mode="popLayout">
            {filtered.map((project) => (
              <motion.div
                key={project.id}
                layout
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.6 }}
                className="group relative rounded-[40px] overflow-hidden aspect-[4/5] cursor-pointer bg-slate-100 dark:bg-white/5 border border-black/5 dark:border-white/10"
              >
                <img src={project.image} alt={project.title} className="w-full h-full object-cover transition-all duration-1000 grayscale group-hover:grayscale-0 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />
                <div className="absolute bottom-0 left-0 p-10 transform translate-y-6 group-hover:translate-y-0 transition-all duration-700 ease-out-expo">
                  <span className="text-emerald-500 text-[9px] font-black uppercase tracking-[0.5em] mb-4 block opacity-0 group-hover:opacity-100 transition-opacity">Archive Node 0{project.id}</span>
                  <h3 className="text-4xl font-black text-white uppercase tracking-tighter leading-none mb-2">{project.title}</h3>
                  <p className="text-white/40 font-medium italic text-sm uppercase tracking-widest">{project.category}</p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
};

export default Portfolio;
