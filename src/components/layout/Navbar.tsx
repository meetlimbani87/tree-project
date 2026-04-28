import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, TreeDeciduous, LogOut, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../../utils';

const NAV_LINKS = [
  { label: 'Home',      path: '/' },
  { label: 'Services',  path: '/services' },
  { label: 'Portfolio', path: '/portfolio' },
  { label: 'Impact',    path: '/impact' },
  { label: 'Contact',   path: '/contact' },
];

const getNavLinks = (isAuth: boolean, isAdmin: boolean) => {
  if (!isAuth) return NAV_LINKS;
  if (isAdmin) return NAV_LINKS;
  return [...NAV_LINKS, { label: 'My Orders', path: '/my-orders' }];
};

const Navbar: React.FC = () => {
  const [scrolled, setScrolled]         = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setMobileMenuOpen(false), [location.pathname]);

  return (
    <>
      <nav className={cn(
        'fixed top-0 left-0 right-0 z-[100] transition-all duration-700 px-4 md:px-8 py-4 md:py-6',
        scrolled && 'bg-[#080808]/80 backdrop-blur-3xl border-b border-white/5 py-3 md:py-4',
      )}>
        <div className="max-w-[1600px] mx-auto flex items-center justify-between">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 md:w-12 md:h-12 bg-emerald-500 rounded-xl md:rounded-2xl flex items-center justify-center rotate-3 group-hover:rotate-0 transition-transform duration-500 shadow-[0_0_30px_rgba(16,185,129,0.3)]">
              <TreeDeciduous className="w-6 h-6 md:w-7 md:h-7 text-black" />
            </div>
            <span className="font-black tracking-[0.2em] text-white uppercase text-base md:text-xl">Tree.</span>
          </Link>

          {/* Desktop nav links */}
          <div className="hidden xl:flex items-center gap-12">
            {getNavLinks(isAuthenticated, isAdmin).map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={cn(
                  'text-xs font-black uppercase tracking-[0.3em] transition-all hover:text-emerald-400',
                  location.pathname === link.path ? 'text-emerald-400' : 'text-white/50',
                )}
              >
                {link.label}
              </Link>
            ))}
            {isAdmin && (
              <Link
                to="/admin/dashboard"
                className={cn(
                  'flex items-center gap-2 text-xs font-black uppercase tracking-[0.3em] transition-all px-4 py-2 rounded-xl border',
                  location.pathname.startsWith('/admin')
                    ? 'text-emerald-400 border-emerald-500/40 bg-emerald-500/10'
                    : 'text-emerald-500/70 border-emerald-500/20 hover:text-emerald-400 hover:border-emerald-500/50 hover:bg-emerald-500/5',
                )}
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                Admin Panel
              </Link>
            )}
          </div>

          {/* Right side — auth + CTA */}
          <div className="flex items-center gap-3 md:gap-8">
            <div className="hidden md:flex items-center gap-4 pr-8 border-r border-white/10">
              {isAuthenticated ? (
                <div className="flex items-center gap-4">
                  <span className="text-xs font-black uppercase text-emerald-400 tracking-widest bg-emerald-500/10 px-3 py-1 rounded-lg border border-emerald-500/20">
                    {user?.username}
                  </span>
                  <button onClick={logout} className="text-white/30 hover:text-red-500 transition-colors">
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              ) : (
                <Link to="/auth" className="text-xs font-black uppercase text-white/50 hover:text-white tracking-widest">
                  Login
                </Link>
              )}
            </div>

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="flex xl:hidden text-white p-2 bg-white/5 rounded-lg border border-white/10"
            >
              <Menu className="w-6 h-6" />
            </button>

            {/* "Get Started" — hidden when logged in */}
            {!isAuthenticated && (
              <Link
                to="/get-quote"
                className="hidden md:block group relative bg-white text-black px-10 py-4 rounded-xl font-black uppercase text-xs tracking-[0.2em] overflow-hidden transition-all hover:scale-105 active:scale-95 shadow-2xl"
              >
                <div className="absolute inset-0 bg-emerald-500 translate-x-[-100%] group-hover:translate-x-0 transition-transform duration-500" />
                <span className="relative z-10 group-hover:text-white transition-colors">Get Started</span>
              </Link>
            )}
          </div>
        </div>
      </nav>

      {/* ── Full-screen mobile menu ── */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed inset-0 z-[200] bg-[#080808] flex flex-col p-8"
          >
            <div className="flex justify-between items-center mb-20">
              <span className="text-[10px] font-black uppercase tracking-[0.5em] text-emerald-500">Navigation</span>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-4 bg-white/5 rounded-full border border-white/10 text-white"
              >
                <X className="w-8 h-8" />
              </button>
            </div>

            <div className="flex flex-col gap-8">
              {getNavLinks(isAuthenticated, isAdmin).map((link, i) => (
                <motion.div
                  key={link.path}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.07 }}
                >
                  <Link
                    to={link.path}
                    className={cn(
                      'text-5xl font-black uppercase tracking-tighter',
                      location.pathname === link.path ? 'text-emerald-500' : 'text-white/40',
                    )}
                  >
                    {link.label}.
                  </Link>
                </motion.div>
              ))}

              {isAdmin && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: NAV_LINKS.length * 0.07 }}
                >
                  <Link
                    to="/admin/dashboard"
                    className={cn(
                      'text-5xl font-black uppercase tracking-tighter flex items-center gap-4',
                      location.pathname.startsWith('/admin') ? 'text-emerald-500' : 'text-emerald-500/50',
                    )}
                  >
                    Admin.
                  </Link>
                </motion.div>
              )}
            </div>

            <div className="mt-auto pt-10 border-t border-white/5 flex flex-col gap-6">
              {isAuthenticated ? (
                <div className="flex items-center justify-between">
                  <span className="text-xl font-black text-white">{user?.username}</span>
                  <button onClick={logout} className="text-red-500 font-bold">Sign Out</button>
                </div>
              ) : (
                <Link to="/auth" className="text-xl font-black text-white">Sign In to Portal</Link>
              )}

              {/* "Start Inquiry" only shown when NOT logged in */}
              {!isAuthenticated && (
                <Link
                  to="/get-quote"
                  className="w-full bg-emerald-500 text-black py-6 rounded-2xl text-center font-black uppercase tracking-widest shadow-2xl shadow-emerald-500/20"
                >
                  Start Inquiry
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
