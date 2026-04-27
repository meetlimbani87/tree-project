import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useCatalog } from '../../context/CatalogContext';

const ServicesSection: React.FC = () => {
  const { services } = useCatalog();

  return (
    <section className="py-40 bg-white dark:bg-[#080808] relative transition-colors duration-500">
      <div className="max-w-[1400px] mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-end mb-24 gap-8">
          <div className="max-w-2xl">
            <h2 className="text-[8vw] font-black uppercase leading-[0.8] mb-10 tracking-tighter text-slate-900 dark:text-white">
              Bespoke<br />Services.
            </h2>
          </div>
          <p className="text-slate-400 dark:text-white/40 max-w-sm mb-4 font-medium italic">
            Precision in every pixel. Quality in every fiber. We bridge the gap between digital vision and physical reality.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-px bg-black/10 dark:bg-white/10 border border-black/10 dark:border-white/10 rounded-[30px] md:rounded-[40px] overflow-hidden shadow-2xl">
          {services.map((service, index) => (
            <motion.div
              key={service.id}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ delay: index * 0.1 }}
              className="group relative bg-white dark:bg-[#080808] p-8 md:p-12 hover:bg-emerald-500 transition-colors duration-700"
            >
              <Link to={`/services/${service.id}`} className="absolute inset-0 z-20" />
              <span className="text-xs font-black text-black/20 dark:text-white/20 group-hover:text-black/40 mb-12 block uppercase tracking-widest">0{index + 1}</span>
              <h4 className="text-3xl font-black mb-6 uppercase tracking-tighter text-slate-900 dark:text-white group-hover:text-black transition-colors">{service.title}</h4>
              <p className="text-slate-400 dark:text-white/40 group-hover:text-black/60 mb-10 text-sm leading-relaxed transition-colors">
                {service.description}
              </p>
              <div className="w-full aspect-video rounded-2xl overflow-hidden grayscale group-hover:grayscale-0 transition-all duration-700 shadow-lg">
                 <img src={service.image} alt={service.title} className="w-full h-full object-cover scale-110 group-hover:scale-100 transition-transform duration-700" />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
