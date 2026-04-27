import React from 'react';
import { motion } from 'framer-motion';
import { Download, FileText, ArrowRight } from 'lucide-react';
import { useCatalog } from '../../context/CatalogContext';

const BrochureSection: React.FC = () => {
  const { brochure } = useCatalog();

  if (!brochure) return null;

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = brochure.data;
    link.download = brochure.name.endsWith('.pdf') ? brochure.name : `${brochure.name}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <section className="bg-[#050505] border-t border-white/5 py-32 px-8 overflow-hidden relative">
      {/* Ambient glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-emerald-500/8 blur-[140px] rounded-full pointer-events-none" />

      <div className="max-w-[1400px] mx-auto relative z-10">
        <div className="grid lg:grid-cols-2 gap-20 items-center">

          {/* Left — Text */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1, ease: [0.19, 1, 0.22, 1] }}
          >
            <span className="text-emerald-500 font-black uppercase tracking-[0.5em] text-[10px] block mb-6">
              Company Brochure
            </span>
            <h2 className="text-[9vw] lg:text-[5vw] font-black text-white uppercase tracking-tighter leading-[0.85] mb-8">
              Our Full<br />
              <span className="text-emerald-500">Catalog.</span>
            </h2>
            <p className="text-white/40 text-lg font-medium italic leading-relaxed max-w-md mb-12">
              Everything we do — services, pricing, capabilities, and portfolio — compiled in one document. Download and keep it.
            </p>

            <div className="flex items-center gap-6">
              <motion.button
                onClick={handleDownload}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                className="group flex items-center gap-4 bg-emerald-500 text-black px-10 py-5 rounded-2xl font-black uppercase tracking-[0.15em] text-xs shadow-[0_0_60px_rgba(16,185,129,0.25)] hover:shadow-[0_0_80px_rgba(16,185,129,0.4)] transition-shadow"
              >
                <Download className="w-5 h-5 group-hover:translate-y-0.5 transition-transform" />
                Download Brochure
              </motion.button>

              <div className="flex flex-col">
                <span className="text-[9px] font-black text-white/20 uppercase tracking-widest mb-1">File</span>
                <span className="text-sm font-black text-white/60 tracking-tight truncate max-w-[160px]">{brochure.name}</span>
              </div>
            </div>
          </motion.div>

          {/* Right — Visual card */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1, delay: 0.15, ease: [0.19, 1, 0.22, 1] }}
            className="relative"
          >
            <div
              onClick={handleDownload}
              className="group cursor-pointer relative bg-gradient-to-br from-white/5 to-white/[0.02] border border-white/10 hover:border-emerald-500/40 rounded-[40px] p-12 transition-all duration-700 overflow-hidden"
            >
              {/* Corner accent */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full -mr-16 -mt-16 blur-2xl group-hover:bg-emerald-500/20 transition-all duration-700" />

              <div className="flex items-start gap-8 mb-10">
                <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center flex-shrink-0 group-hover:bg-emerald-500 group-hover:border-emerald-500 transition-all duration-500">
                  <FileText className="w-8 h-8 text-emerald-500 group-hover:text-black transition-colors duration-500" />
                </div>
                <div>
                  <p className="text-[10px] font-black text-white/20 uppercase tracking-widest mb-2">PDF Document</p>
                  <h4 className="text-2xl font-black text-white uppercase tracking-tighter leading-tight">{brochure.name.replace(/\.pdf$/i, '')}</h4>
                </div>
              </div>

              {/* Decorative lines */}
              <div className="space-y-3 mb-10">
                {[100, 80, 90, 60].map((w, i) => (
                  <div key={i} className={`h-1.5 bg-white/5 rounded-full`} style={{ width: `${w}%` }} />
                ))}
              </div>

              <div className="flex items-center gap-3 text-white/30 group-hover:text-emerald-500 transition-colors">
                <span className="text-[10px] font-black uppercase tracking-widest">Click to Download</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default BrochureSection;
