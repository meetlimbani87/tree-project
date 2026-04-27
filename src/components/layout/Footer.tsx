import React from 'react';
import { Link } from 'react-router-dom';
import { TreeDeciduous, Share2, Globe } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-[#050505] border-t border-white/5 pt-24 pb-12 px-8 overflow-hidden relative">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[300px] bg-emerald-500/5 blur-[120px] rounded-full pointer-events-none" />

      <div className="max-w-[1400px] mx-auto relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-16 mb-20">
          <div className="space-y-8">
            <Link to="/" className="flex items-center gap-4 group">
              <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center group-hover:rotate-12 transition-transform duration-500">
                <TreeDeciduous className="w-6 h-6 text-black" />
              </div>
              <span className="text-2xl font-black text-white uppercase tracking-tighter">Tree.</span>
            </Link>
            <p className="text-white/40 font-medium italic leading-relaxed max-w-xs">
              Defining the frontier of luxury production. Industrial volume meets artisanal precision.
            </p>
            <div className="flex items-center gap-4">
              <a 
                href="https://www.instagram.com/tree_designcards?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw==" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-10 h-10 bg-white/5 rounded-xl border border-white/10 flex items-center justify-center text-white/40 hover:bg-white hover:text-black transition-all"
              >
                <Share2 className="w-4 h-4" />
              </a>
              <a href="#" className="w-10 h-10 bg-white/5 rounded-xl border border-white/10 flex items-center justify-center text-white/40 hover:bg-emerald-500 hover:text-black transition-all">
                <Globe className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-[10px] font-black text-white uppercase tracking-[0.4em] mb-10">Capabilities</h4>
            <ul className="space-y-6">
              <li><Link to="/services" className="text-xs font-bold text-white/40 hover:text-emerald-500 transition-colors uppercase tracking-widest">Custom Packaging</Link></li>
              <li><Link to="/services" className="text-xs font-bold text-white/40 hover:text-emerald-500 transition-colors uppercase tracking-widest">Brand Identity</Link></li>
              <li><Link to="/services" className="text-xs font-bold text-white/40 hover:text-emerald-500 transition-colors uppercase tracking-widest">High-End Printing</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-[10px] font-black text-white uppercase tracking-[0.4em] mb-10">Studio</h4>
            <ul className="space-y-6">
              <li><Link to="/portfolio" className="text-xs font-bold text-white/40 hover:text-emerald-500 transition-colors uppercase tracking-widest">Archive</Link></li>
              <li><Link to="/impact" className="text-xs font-bold text-white/40 hover:text-emerald-500 transition-colors uppercase tracking-widest">Growth Matrix</Link></li>
              <li><Link to="/contact" className="text-xs font-bold text-white/40 hover:text-emerald-500 transition-colors uppercase tracking-widest">Initialize Comms</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-[10px] font-black text-white uppercase tracking-[0.4em] mb-10">Secure Line</h4>
            <ul className="space-y-6">
              <li className="flex flex-col gap-1">
                <span className="text-[9px] font-black text-white/20 uppercase tracking-widest">Official Email</span>
                <a href="mailto:meetlimbani87@gmail.com" className="text-sm font-black text-white hover:text-emerald-500 transition-colors tracking-tighter">meetlimbani87@gmail.com</a>
              </li>
              <li className="flex flex-col gap-1">
                <span className="text-[9px] font-black text-white/20 uppercase tracking-widest">Direct Comms</span>
                <a href="tel:7383128454" className="text-sm font-black text-white hover:text-emerald-500 transition-colors tracking-tighter">7383128454</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-8">
          <p className="text-[10px] font-black text-white/20 uppercase tracking-[0.3em]">
            © {new Date().getFullYear()} Tree Design Production Group.
          </p>
          <div className="flex gap-10">
            <a href="#" className="text-[10px] font-black text-white/20 uppercase tracking-widest hover:text-white transition-colors">Privacy Protcol</a>
            <a href="#" className="text-[10px] font-black text-white/20 uppercase tracking-widest hover:text-white transition-colors">Enterprise Terms</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
