import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, TreeDeciduous, LogOut, LayoutDashboard, Sun, Moon, UserCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeProvider';
import { cn } from '../../utils';

const NAV_LINKS = [
  { label: 'Home',      path: '/' },
  { label: 'Services',  path: '/services' },
  { label: 'Portfolio', path: '/portfolio' },
  { label: 'Impact',    path: '/impact' },
  { label: 'Contact',   path: '/contact' },
];

const Navbar: React.FC = () => {
  const [scrolled, setScrolled]             = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const isDark = theme === 'dark';

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', fn);
    return () => window.removeEventListener('scroll', fn);
  }, []);

  useEffect(() => setMobileMenuOpen(false), [location.pathname]);

  const navLinks = [
    ...NAV_LINKS,
    ...(isAuthenticated && !isAdmin ? [{ label: 'My Orders', path: '/my-orders' }] : []),
  ];

  const linkCls = (path: string) => cn(
    'text-xs font-black uppercase tracking-[0.3em] transition-all',
    location.pathname === path
      ? 'text-emerald-500'
      : isDark ? 'text-white/50 hover:text-emerald-400' : 'text-slate-500 hover:text-emerald-600',
  );

  // ── Theme toggle ──────────────────────────────────────────────────────────
  const ThemeToggle = ({ mobile = false }: { mobile?: boolean }) => (
    <button onClick={toggleTheme} aria-label="Toggle theme"
      className={cn(
        'relative flex items-center gap-2 rounded-full border transition-all duration-300',
        mobile ? 'px-4 py-2.5 text-xs font-black uppercase tracking-widest w-full justify-center' : 'px-3 py-1.5',
        isDark
          ? 'bg-white/5 border-white/10 text-white/60 hover:border-emerald-500/50 hover:text-emerald-400'
          : 'bg-slate-100 border-slate-200 text-slate-600 hover:border-emerald-400 hover:text-emerald-600',
      )}>
      <motion.div key={theme} initial={{ rotate: -90, opacity: 0, scale: 0.5 }}
        animate={{ rotate: 0, opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 20 }}>
        {isDark ? <Sun className={cn('w-4 h-4', mobile && 'w-5 h-5')} /> : <Moon className={cn('w-4 h-4', mobile && 'w-5 h-5')} />}
      </motion.div>
      {mobile && <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>}
    </button>
  );

  return (
    <>
      <nav className={cn(
        'fixed top-0 left-0 right-0 z-[100] transition-all duration-500 px-4 md:px-8 py-4 md:py-5',
        scrolled && cn('backdrop-blur-3xl border-b py-3 md:py-4',
          isDark ? 'bg-[#080808]/80 border-white/5' : 'bg-white/80 border-slate-200'),
      )}>
        <div className="max-w-[1600px] mx-auto flex items-center justify-between gap-4">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group shrink-0">
            <div className="w-10 h-10 md:w-11 md:h-11 bg-emerald-500 rounded-xl md:rounded-2xl flex items-center justify-center rotate-3 group-hover:rotate-0 transition-transform duration-500 shadow-[0_0_24px_rgba(16,185,129,0.3)]">
              <TreeDeciduous className="w-5 h-5 md:w-6 md:h-6 text-black" />
            </div>
            <span className={cn('font-black tracking-[0.2em] uppercase text-base md:text-lg', isDark ? 'text-white' : 'text-slate-900')}>
              Tree.
            </span>
          </Link>

          {/* Desktop nav links */}
          <div className="hidden xl:flex items-center gap-10">
            {navLinks.map((l) => (
              <Link key={l.path} to={l.path} className={linkCls(l.path)}>{l.label}</Link>
            ))}
            {isAdmin && (
              <Link to="/admin/dashboard"
                className={cn('flex items-center gap-2 text-xs font-black uppercase tracking-[0.3em] px-4 py-2 rounded-xl border transition-all',
                  location.pathname.startsWith('/admin')
                    ? 'text-emerald-500 border-emerald-500/40 bg-emerald-500/10'
                    : isDark
                      ? 'text-emerald-500/70 border-emerald-500/20 hover:text-emerald-400 hover:border-emerald-500/50 hover:bg-emerald-500/5'
                      : 'text-emerald-600 border-emerald-500/30 hover:bg-emerald-50')}>
                <LayoutDashboard className="w-3.5 h-3.5" /> Admin Panel
              </Link>
            )}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-3 md:gap-5">

            {/* Theme toggle — desktop */}
            <div className="hidden md:block">
              <ThemeToggle />
            </div>

            {/* Auth section — desktop */}
            <div className={cn('hidden md:flex items-center gap-4 pl-5 border-l', isDark ? 'border-white/10' : 'border-slate-200')}>
              {isAuthenticated ? (
                <div className="flex items-center gap-2">
                  {/* Profile link */}
                  {!isAdmin && (
                    <Link to="/profile"
                      className={cn('flex items-center gap-1.5 text-xs font-black uppercase tracking-widest px-3 py-1.5 rounded-xl border transition-all',
                        location.pathname === '/profile'
                          ? 'text-emerald-500 border-emerald-500/30 bg-emerald-500/5'
                          : isDark ? 'text-white/40 border-white/10 hover:text-white hover:border-white/20' : 'text-slate-500 border-slate-200 hover:text-slate-900 hover:border-slate-300')}>
                      <UserCircle className="w-3.5 h-3.5" />
                      {user?.username}
                    </Link>
                  )}
                  {isAdmin && (
                    <span className={cn('text-xs font-black uppercase tracking-widest px-3 py-1 rounded-lg border',
                      isDark ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' : 'text-emerald-600 bg-emerald-50 border-emerald-200')}>
                      {user?.username}
                    </span>
                  )}
                  <button onClick={logout}
                    className={cn('p-1.5 rounded-lg border transition-all', isDark ? 'text-white/30 border-white/10 hover:text-red-500 hover:border-red-500/30' : 'text-slate-400 border-slate-200 hover:text-red-500 hover:border-red-200')}>
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <Link to="/auth"
                  className={cn('text-xs font-black uppercase tracking-widest transition-colors', isDark ? 'text-white/50 hover:text-white' : 'text-slate-500 hover:text-slate-900')}>
                  Login
                </Link>
              )}
            </div>

            {/* Mobile menu button */}
            <button onClick={() => setMobileMenuOpen(true)}
              className={cn('flex xl:hidden p-2 rounded-lg border', isDark ? 'text-white bg-white/5 border-white/10' : 'text-slate-700 bg-slate-100 border-slate-200')}>
              <Menu className="w-5 h-5" />
            </button>

            {/* Get Started — hidden when logged in */}
            {!isAuthenticated && (
              <Link to="/auth"
                className="hidden md:block group relative bg-emerald-500 text-black px-7 py-3 rounded-xl font-black uppercase text-xs tracking-[0.2em] overflow-hidden transition-all hover:scale-105 active:scale-95 shadow-lg shadow-emerald-500/20 shrink-0">
                <div className="absolute inset-0 bg-black translate-x-[-100%] group-hover:translate-x-0 transition-transform duration-500" />
                <span className="relative z-10 group-hover:text-white transition-colors">Get Started</span>
              </Link>
            )}
          </div>
        </div>
      </nav>

      {/* ── Mobile menu ───────────────────────────────────────────────────── */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div initial={{ opacity: 0, x: '100%' }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className={cn('fixed inset-0 z-[200] flex flex-col p-8', isDark ? 'bg-[#080808]' : 'bg-white')}>

            <div className="flex justify-between items-center mb-14">
              <span className="text-[10px] font-black uppercase tracking-[0.5em] text-emerald-500">Navigation</span>
              <button onClick={() => setMobileMenuOpen(false)}
                className={cn('p-3 rounded-full border', isDark ? 'bg-white/5 border-white/10 text-white' : 'bg-slate-100 border-slate-200 text-slate-800')}>
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="flex flex-col gap-5">
              {navLinks.map((l, i) => (
                <motion.div key={l.path} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
                  <Link to={l.path}
                    className={cn('text-4xl font-black uppercase tracking-tighter',
                      location.pathname === l.path ? 'text-emerald-500' : isDark ? 'text-white/30' : 'text-slate-300')}>
                    {l.label}.
                  </Link>
                </motion.div>
              ))}
              {isAdmin && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: navLinks.length * 0.06 }}>
                  <Link to="/admin/dashboard"
                    className={cn('text-4xl font-black uppercase tracking-tighter', location.pathname.startsWith('/admin') ? 'text-emerald-500' : 'text-emerald-500/40')}>
                    Admin.
                  </Link>
                </motion.div>
              )}
            </div>

            <div className={cn('mt-auto pt-8 border-t flex flex-col gap-4', isDark ? 'border-white/5' : 'border-slate-100')}>
              <ThemeToggle mobile />

              {isAuthenticated ? (
                <div className="flex items-center justify-between">
                  <div>
                    <p className={cn('font-black text-lg', isDark ? 'text-white' : 'text-slate-900')}>{user?.username}</p>
                    {!isAdmin && (
                      <Link to="/profile" onClick={() => setMobileMenuOpen(false)}
                        className="text-emerald-500 text-xs font-black uppercase tracking-widest">
                        My Profile →
                      </Link>
                    )}
                  </div>
                  <button onClick={logout} className="text-red-500 text-sm font-black uppercase tracking-widest">Sign Out</button>
                </div>
              ) : (
                <Link to="/auth" className={cn('text-lg font-black', isDark ? 'text-white' : 'text-slate-900')}>Sign In</Link>
              )}

              {!isAuthenticated && (
                <Link to="/auth"
                  className="w-full bg-emerald-500 text-black py-5 rounded-2xl text-center font-black uppercase tracking-widest shadow-xl shadow-emerald-500/20">
                  Get Started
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
