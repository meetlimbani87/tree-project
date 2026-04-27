import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Star, TrendingUp, Users, CheckCircle, BarChart3, Quote as QuoteIcon } from 'lucide-react';

const Impact: React.FC = () => {
  // Mock Data for Growth Chart
  const growthData = [
    { year: 2012, orders: 150 },
    { year: 2014, orders: 600 },
    { year: 2016, orders: 1200 },
    { year: 2018, orders: 2200 },
    { year: 2020, orders: 3500 },
    { year: 2022, orders: 4600 },
    { year: 2024, orders: 5000 },
  ];

  const testimonials = [
    { name: "Alex Rivera", company: "Luxe Cosmética", text: "The attention to detail in our packaging was beyond expectations. Tree Design is truly elite.", stars: 5 },
    { name: "Sarah Chen", company: "Nexa Tech", text: "Fast, professional, and high-quality. They've handled over 50 of our bulk projects perfectly.", stars: 5 },
    { name: "Marcus Thorne", company: "Organic Roots", text: "Sustainability meets luxury. Their eco-friendly materials are the best in the market.", stars: 5 },
  ];

  return (
    <div className="min-h-screen bg-[#080808] premium-gradient pt-32 pb-20">
      <div className="max-w-7xl mx-auto px-6">
        {/* Hero Section */}
        <header className="text-center mb-24">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-block px-4 py-1 bg-emerald-500/10 rounded-full mb-6 border border-emerald-500/20"
          >
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-500">Our Legacy</span>
          </motion.div>
          <div className="text-mask">
            <motion.h1
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              transition={{ duration: 1, ease: [0.19, 1, 0.22, 1] }}
              className="text-6xl md:text-8xl font-black text-slate-900 tracking-tighter leading-tight"
            >
              12 Years of <span className="text-emerald-600">Excellence.</span>
            </motion.h1>
          </div>
        </header>

        {/* Big Stats Grid */}
        <div className="grid md:grid-cols-3 gap-8 mb-32">
          {[
            { icon: TrendingUp, label: "Total Orders", value: "5000+", desc: "Completed with zero defect" },
            { icon: Users, label: "Client Satisfaction", value: "99.8%", desc: "B2B long-term partners" },
            { icon: CheckCircle, label: "Industry Experience", value: "12 Yrs", desc: "Printing & Design veterans" },
          ].map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="bg-white dark:bg-white/5 p-10 rounded-[40px] border border-slate-100 dark:border-white/10 shadow-xl text-center group hover:border-emerald-200 transition-all"
            >
              <div className="w-16 h-16 bg-slate-900 text-white rounded-3xl flex items-center justify-center mx-auto mb-8 group-hover:bg-emerald-600 transition-colors duration-500">
                <stat.icon className="w-8 h-8" />
              </div>
              <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">{stat.label}</p>
              <h3 className="text-5xl font-black text-slate-900 mb-4 tracking-tighter">{stat.value}</h3>
              <p className="text-slate-500 font-medium">{stat.desc}</p>
            </motion.div>
          ))}
        </div>

        {/* Growth Chart Section */}
        <section className="bg-slate-900 rounded-[60px] p-12 md:p-20 relative overflow-hidden mb-32">
          <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-[120px] -mr-48 -mt-48" />
          
          <div className="grid lg:grid-cols-2 gap-20 items-center relative z-10">
            <div>
              <h2 className="text-4xl md:text-5xl font-black text-white tracking-tighter mb-8 leading-tight">
                Visualizing our <br /><span className="text-emerald-400">Growth Odyssey.</span>
              </h2>
              <p className="text-slate-400 text-lg mb-10 leading-relaxed font-medium">
                From a small studio in 2012 to an industry leader in 2024. Our journey has been defined by one thing: consistent, perfect delivery.
              </p>
              
              <div className="space-y-8">
                {[
                  { label: "Production Capacity", val: "94%", color: "bg-emerald-500" },
                  { label: "Design Innovation", val: "88%", color: "bg-blue-500" },
                  { label: "Sustainability Index", val: "91%", color: "bg-emerald-400" },
                ].map((bar, i) => (
                  <div key={i} className="space-y-2">
                    <div className="flex justify-between text-xs font-black uppercase tracking-widest text-slate-400">
                      <span>{bar.label}</span>
                      <span>{bar.val}</span>
                    </div>
                    <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: bar.val }}
                        transition={{ duration: 1.5, delay: 0.5 }}
                        className={`h-full ${bar.color}`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Custom SVG Growth Chart */}
            <div className="relative aspect-video md:aspect-square bg-white/5 backdrop-blur-md rounded-[40px] border border-white/10 p-8">
              <div className="absolute top-8 left-8">
                <BarChart3 className="w-8 h-8 text-emerald-400 opacity-50" />
              </div>
              
              <svg viewBox="0 0 400 300" className="w-full h-full">
                <motion.path
                  initial={{ pathLength: 0, opacity: 0 }}
                  whileInView={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 2, ease: "easeInOut" }}
                  d="M 20 280 Q 80 260 140 200 T 260 100 T 380 40"
                  fill="none"
                  stroke="url(#gradient)"
                  strokeWidth="8"
                  strokeLinecap="round"
                />
                <defs>
                  <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#10b981" />
                    <stop offset="100%" stopColor="#3b82f6" />
                  </linearGradient>
                </defs>
                {/* Year Markers */}
                {growthData.map((d, i) => (
                  <text 
                    key={i} 
                    x={20 + i * 60} 
                    y="295" 
                    className="text-[10px] fill-slate-500 font-bold"
                  >
                    {d.year}
                  </text>
                ))}
              </svg>
            </div>
          </div>
        </section>

        {/* Feedback Section */}
        <section className="mb-32">
          <div className="text-center mb-20">
            <h2 className="text-4xl font-black text-slate-900 tracking-tighter mb-4">Trusted by Leaders.</h2>
            <p className="text-slate-500 font-medium">What our most valuable clients have to say.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((t, i) => (
              <motion.div
                key={i}
                whileHover={{ y: -10 }}
                className="bg-white dark:bg-white/5 p-10 rounded-[40px] border border-slate-100 dark:border-white/10 shadow-xl relative"
              >
                <QuoteIcon className="absolute top-8 right-8 w-12 h-12 text-slate-50 opacity-10" />
                <div className="flex gap-1 mb-6">
                  {[...Array(t.stars)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-emerald-500 text-emerald-500" />
                  ))}
                </div>
                <p className="text-slate-600 font-medium italic mb-8 leading-relaxed">"{t.text}"</p>
                <div>
                  <h4 className="font-black text-slate-900">{t.name}</h4>
                  <p className="text-xs font-bold text-emerald-600 uppercase tracking-tighter">{t.company}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="text-center bg-emerald-600 rounded-[50px] p-12 md:p-20 text-black shadow-2xl shadow-emerald-500/20 overflow-hidden relative">
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="absolute -top-32 -left-32 w-64 h-64 border-4 border-black/10 rounded-full" 
          />
          <h2 className="text-4xl md:text-6xl font-black tracking-tighter mb-10 relative z-10 uppercase leading-none">Be part of our<br />next milestone.</h2>
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="relative z-10">
            <Link 
              to="/get-quote" 
              className="inline-block bg-black text-emerald-500 px-12 py-6 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-white hover:text-black transition-all"
            >
              Start Your Project Now
            </Link>
          </motion.div>
        </section>
      </div>
    </div>
  );
};

export default Impact;
