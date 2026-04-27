import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, ShieldCheck, Zap, HeartHandshake } from 'lucide-react';
import { Link } from 'react-router-dom';

const WhyUs: React.FC = () => {
  const reasons = [
    { title: 'Quality Guaranteed', icon: ShieldCheck, desc: 'Highest industry standards with double-layer quality checks.' },
    { title: 'Fast Turnaround', icon: Zap, desc: 'Optimized production lines to meet your tightest deadlines.' },
    { title: 'B2B Specialists', icon: CheckCircle2, desc: 'We understand business needs, bulk ordering, and long-term partnerships.' },
    { title: 'Eco-Friendly', icon: HeartHandshake, desc: 'Sustainable materials and non-toxic inks for a greener planet.' },
  ];

  return (
    <section className="py-24 px-6 bg-emerald-50/30">
      <div className="max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <h2 className="text-4xl font-extrabold text-slate-900 mb-8 leading-tight">Why Industry Leaders Choose Tree Design.</h2>
            <div className="grid sm:grid-cols-2 gap-8">
              {reasons.map((r, i) => (
                <div key={i} className="space-y-3">
                  <div className="bg-white w-12 h-12 rounded-xl flex items-center justify-center text-emerald-600 shadow-sm">
                    <r.icon className="w-6 h-6" />
                  </div>
                  <h4 className="font-bold text-slate-900">{r.title}</h4>
                  <p className="text-slate-500 text-sm leading-relaxed">{r.desc}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="relative">
             <div className="aspect-square bg-white rounded-full absolute -top-10 -right-10 w-40 h-40 -z-10 blur-3xl opacity-50" />
             <div className="rounded-[40px] overflow-hidden shadow-2xl rotate-3">
                <img src="https://picsum.photos/seed/prod20/800/800" alt="Production" className="w-full h-full object-cover" />
             </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const CTABanner: React.FC = () => (
  <section className="py-20 px-6">
    <div className="max-w-7xl mx-auto bg-slate-900 rounded-[40px] p-12 md:p-20 relative overflow-hidden text-center">
      <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full -mr-32 -mt-32 blur-3xl" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/10 rounded-full -ml-32 -mb-32 blur-3xl" />
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="relative z-10"
      >
        <h2 className="text-4xl md:text-6xl font-extrabold text-white mb-8">Ready to start your project?</h2>
        <p className="text-slate-400 text-lg mb-10 max-w-2xl mx-auto font-medium">
          Get a professional quote within 24 hours. Our design experts are ready to bring your vision to life.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <Link to="/get-quote" className="bg-emerald-500 text-white px-10 py-5 rounded-2xl font-bold hover:bg-emerald-600 transition-all hover:scale-105">
            Get Instant Quote
          </Link>
          <Link to="/contact" className="bg-white/10 text-white px-10 py-5 rounded-2xl font-bold hover:bg-white/20 transition-all backdrop-blur-sm">
            Contact Sales
          </Link>
        </div>
      </motion.div>
    </div>
  </section>
);

export { WhyUs, CTABanner };
