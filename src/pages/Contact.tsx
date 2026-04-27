import React from 'react';
import { motion } from 'framer-motion';
import { Mail, Phone, MessageSquare, MapPin, Share2 } from 'lucide-react';

const Contact: React.FC = () => {
  const contactMethods = [
    {
      icon: Phone,
      title: 'Call Us',
      value: '7383128454',
      link: 'tel:7383128454',
      color: 'bg-emerald-100 text-emerald-600',
    },
    {
      icon: MessageSquare,
      title: 'WhatsApp',
      value: '7383128454',
      link: 'https://wa.me/917383128454',
      color: 'bg-green-100 text-green-600',
    },
    {
      icon: Mail,
      title: 'Email Us',
      value: 'meetlimbani87@gmail.com',
      link: 'mailto:meetlimbani87@gmail.com',
      color: 'bg-blue-100 text-blue-600',
    },
    {
      icon: Share2,
      title: 'Instagram',
      value: '@tree_designcards',
      link: 'https://www.instagram.com/tree_designcards?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw==',
      color: 'bg-pink-100 text-pink-600',
    },
  ];

  return (
    <div className="pt-40 pb-20 bg-[#080808] min-h-screen bg-dot">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl font-extrabold text-slate-900 mb-6"
          >
            Get in Touch
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-slate-500 text-lg max-w-2xl mx-auto"
          >
            Have a question or want to discuss a bulk order? Our team is here to help you create the perfect design.
          </motion.p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          {contactMethods.map((method, index) => (
            <motion.a
              key={index}
              href={method.link}
              target={method.link.startsWith('http') ? '_blank' : undefined}
              rel="noopener noreferrer"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white dark:bg-white/5 p-8 rounded-[32px] shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-slate-100 dark:border-white/10 text-center"
            >
              <div className={`w-14 h-14 ${method.color} rounded-2xl flex items-center justify-center mx-auto mb-6`}>
                <method.icon className="w-7 h-7" />
              </div>
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-2">{method.title}</h3>
              <p className="text-lg font-bold text-slate-900">{method.value}</p>
            </motion.a>
          ))}
        </div>

        <div className="bg-white dark:bg-white/5 rounded-[40px] p-8 md:p-16 shadow-xl border border-slate-100 dark:border-white/10 overflow-hidden relative">
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full -mr-32 -mt-32 blur-3xl" />
          
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-6 uppercase tracking-tighter">Our Studio</h2>
              <p className="text-slate-500 dark:text-white/40 text-lg mb-8 leading-relaxed italic">
                Visit our production facility to see samples and discuss your project in person. We specialize in luxury packaging and high-volume commercial printing.
              </p>
              
              <div className="flex gap-4 items-start mb-6">
                <div className="bg-slate-100 dark:bg-white/10 p-3 rounded-xl">
                  <MapPin className="w-6 h-6 text-slate-600 dark:text-emerald-500" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white">Headquarters</h4>
                  <p className="text-slate-500 dark:text-white/40">Tree Design Studio, Graphic Park<br />Manufacturing Hub, 360001</p>
                </div>
              </div>

              <div className="p-8 bg-emerald-500/5 rounded-[32px] border border-emerald-500/10">
                <h4 className="font-black text-emerald-500 uppercase tracking-widest text-[10px] mb-4">Business Hours</h4>
                <div className="space-y-3 text-xs font-bold text-white/40">
                  <p className="flex justify-between"><span>Mon - Fri</span> <span className="text-white">09:00 — 19:00</span></p>
                  <p className="flex justify-between"><span>Saturday</span> <span className="text-white">10:00 — 16:00</span></p>
                  <p className="flex justify-between mt-4 pt-4 border-t border-white/5"><span>Sunday</span> <span className="text-red-500">Closed</span></p>
                </div>
              </div>
            </div>

            <div className="relative h-[400px] rounded-[32px] overflow-hidden shadow-inner bg-slate-100 dark:bg-black flex items-center justify-center border border-black/5 dark:border-white/10">
               <MapPin className="w-12 h-12 text-emerald-500 animate-bounce" />
               <p className="absolute bottom-6 bg-white dark:bg-emerald-500 dark:text-black px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm">Map Location Placeholder</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
