import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { cn } from '../utils';

const Auth: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [loginId, setLoginId] = useState(''); // Separate state for login identifier
  const [formData, setFormData] = useState({ 
    username: '', 
    email: '', 
    password: '',
    companyName: '',
    phone: '',
    businessType: 'Retail'
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { userLogin, userSignup, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      if (user?.role === 'admin') navigate('/admin/dashboard', { replace: true });
      else navigate('/', { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  const location = useLocation();
  const from = (location.state as any)?.from?.pathname || '/';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    await new Promise(r => setTimeout(r, 800));

    try {
      if (isLogin) {
        const success = userLogin(loginId, formData.password);
        if (success) {
          const savedUser = JSON.parse(localStorage.getItem('tree_design_user') || '{}');
          if (savedUser.role === 'admin') navigate('/admin/dashboard', { replace: true });
          else navigate(from, { replace: true });
        } else {
          setError('Incorrect credentials. Please try again.');
        }
      } else {
        if (!formData.username || !formData.email || !formData.password || !formData.phone) {
          setError('Incomplete form. Please fill all marked fields.');
        } else {
          const success = userSignup(formData.username, formData.email, formData.password, {
            companyName: formData.companyName,
            phone: formData.phone,
            businessType: formData.businessType
          });
          if (success) {
            navigate(from, { replace: true });
          } else {
            setError('Username or Email is already registered.');
          }
        }
      }
    } catch (err) {
      setError('An authentication error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={cn(
      "min-h-screen flex items-center justify-center px-6 transition-all duration-700 bg-dot pt-20 relative overflow-hidden",
      "bg-[#080808]"
    )}>
      {/* DYNAMIC BACKGROUND ACCENT */}
      <div className={cn(
        "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full -z-10 transition-opacity duration-1000",
        isLogin ? "opacity-20" : "opacity-40"
      )}>
        <div className={cn(
          "absolute top-0 right-0 w-[500px] h-[500px] rounded-full blur-[120px] transition-colors duration-1000",
          isLogin ? "bg-blue-500/20" : "bg-emerald-500/30"
        )} />
        <div className={cn(
          "absolute bottom-0 left-0 w-[500px] h-[500px] rounded-full blur-[120px] transition-colors duration-1000",
          isLogin ? "bg-emerald-500/20" : "bg-blue-500/30"
        )} />
      </div>

      <div className="max-w-[1200px] w-full grid lg:grid-cols-2 gap-20 items-center relative z-10">
        
        {/* Editorial Side */}
        <div className="hidden lg:block">
           <span className="text-emerald-500 font-black uppercase tracking-[0.5em] text-[10px] block mb-10">Access Portal</span>
           <h1 className="text-giant mb-12">
             <span className="block">Join the</span>
             <span className="block text-emerald-500 italic">Network.</span>
           </h1>
           <p className="text-white/40 text-xl font-medium leading-relaxed max-w-md italic">
             "Precision is not just a standard, it's our identity. Log in to manage your high-end production pipeline."
           </p>
        </div>

        {/* Form Side */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white/5 border border-white/10 p-8 md:p-16 rounded-[60px] shadow-2xl relative overflow-hidden backdrop-blur-sm"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-[100px] -mr-32 -mt-32" />
          
          <div className="relative z-10">
            <header className="mb-12">
              <h2 className="text-5xl font-black text-white uppercase tracking-tighter mb-8">
                {isLogin ? 'Identity.' : 'Registry.'}
              </h2>
              
              <div className="flex bg-black/40 p-1.5 rounded-2xl border border-white/5 w-fit">
                <button
                  onClick={() => { setIsLogin(true); setError(''); }}
                  className={cn(
                    "px-8 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                    isLogin ? "bg-white text-black shadow-xl" : "text-white/40 hover:text-white"
                  )}
                >
                  Sign In
                </button>
                <button
                  onClick={() => { setIsLogin(false); setError(''); }}
                  className={cn(
                    "px-8 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                    !isLogin ? "bg-white text-black shadow-xl" : "text-white/40 hover:text-white"
                  )}
                >
                  Register
                </button>
              </div>
            </header>

            <form onSubmit={handleSubmit} className="space-y-6">
              {!isLogin && (
                <div className="grid grid-cols-2 gap-4">
                  <input
                    type="text" required placeholder="Username"
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    className="w-full bg-white dark:bg-black border border-black/5 dark:border-white/10 rounded-2xl px-6 py-4 outline-none focus:border-emerald-500 transition-all text-slate-900 dark:text-white font-bold"
                  />
                  <input
                    type="text" required placeholder="Phone"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full bg-white dark:bg-black border border-black/5 dark:border-white/10 rounded-2xl px-6 py-4 outline-none focus:border-emerald-500 transition-all text-slate-900 dark:text-white font-bold"
                  />
                </div>
              )}

              <input
                type={isLogin ? "text" : "email"} 
                required 
                placeholder={isLogin ? "Email or Username" : "Email Address"}
                value={isLogin ? loginId : formData.email}
                onChange={(e) => isLogin ? setLoginId(e.target.value) : setFormData({ ...formData, email: e.target.value })}
                className="w-full bg-white dark:bg-black border border-black/5 dark:border-white/10 rounded-2xl px-6 py-4 outline-none focus:border-emerald-500 transition-all text-slate-900 dark:text-white font-bold"
              />

              <input
                type="password" required placeholder="Password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full bg-white dark:bg-black border border-black/5 dark:border-white/10 rounded-2xl px-6 py-4 outline-none focus:border-emerald-500 transition-all text-slate-900 dark:text-white font-bold"
              />

              {!isLogin && (
                <input
                  type="text" placeholder="Company Name (Required for Business)"
                  value={formData.companyName}
                  onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                  className="w-full bg-black border border-white/10 rounded-2xl px-6 py-4 outline-none focus:border-emerald-500 transition-all text-white font-bold"
                />
              )}

              {error && <p className="text-red-500 text-xs font-bold uppercase tracking-widest text-center">{error}</p>}

              <button
                type="submit" disabled={isLoading}
                className="w-full bg-emerald-500 text-black font-black py-5 rounded-2xl hover:scale-105 active:scale-95 transition-all uppercase tracking-[0.2em] shadow-[0_0_50px_rgba(16,185,129,0.2)]"
              >
                {isLoading ? 'Calibrating...' : isLogin ? 'Access Portal' : 'Establish Business ID'}
              </button>

              {isLogin && (
                <div className="pt-6 text-center border-t border-white/5">
                  <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest mb-4">No enterprise ID yet?</p>
                  <button
                    type="button"
                    onClick={() => setIsLogin(false)}
                    className="w-full py-4 rounded-2xl border border-white/10 text-[10px] font-black uppercase tracking-widest text-white hover:bg-white hover:text-black transition-all"
                  >
                    Create a new business account
                  </button>
                </div>
              )}
            </form>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Auth;
