import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'sonner';

import { QuoteProvider }      from './context/QuoteContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider }      from './context/ThemeProvider';
import { CatalogProvider }    from './context/CatalogContext';

import Navbar   from './components/layout/Navbar';
import Footer   from './components/layout/Footer';

import Hero             from './components/home/Hero';
import ServicesSection  from './components/home/ServicesSection';
import PortfolioPreview from './components/home/PortfolioPreview';
import { WhyUs, CTABanner } from './components/home/Common';
import RotatingCircleCards from './components/home/RotatingCircleCards';
import BrochureSection  from './components/home/BrochureSection';

import Services      from './pages/Services';
import ServiceDetail from './pages/ServiceDetail';
import Portfolio     from './pages/Portfolio';
import Impact        from './pages/Impact';
import GetQuote      from './pages/GetQuote';
import Contact       from './pages/Contact';
import Auth          from './pages/Auth';
import MyOrders      from './pages/MyOrders';
import UserProfile   from './pages/UserProfile';   // ← NEW
import AdminDashboard from './pages/AdminDashboard';
import AdminCatalog  from './pages/AdminCatalog';

const Home = () => (
  <main className="dark:bg-slate-950 overflow-hidden">
    <Hero />
    <section className="py-32 bg-slate-900 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 mb-20 text-center">
        <h2 className="text-sm font-black text-emerald-400 uppercase tracking-[0.3em] mb-4">The Collection</h2>
        <h3 className="text-5xl font-black text-white tracking-tighter">Our Production Loop.</h3>
      </div>
      <RotatingCircleCards />
    </section>
    <ServicesSection />
    <PortfolioPreview />
    <WhyUs />
    <CTABanner />
  </main>
);

const About = () => (
  <div className="pt-40 pb-20 px-6 max-w-7xl mx-auto text-center">
    <h1 className="text-5xl font-extrabold text-slate-900 mb-8">We are Tree Design.</h1>
    <p className="text-xl text-slate-600 max-w-3xl mx-auto leading-relaxed">
      A team of visionary designers, meticulous printers, and packaging experts dedicated to bringing your brand to life.
    </p>
  </div>
);

const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAdmin } = useAuth();
  return isAdmin ? <>{children}</> : <Navigate to="/admin/login" />;
};

const UserRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  return isAuthenticated ? <>{children}</> : <Navigate to="/auth" state={{ from: location }} replace />;
};

const App: React.FC = () => (
  <BrowserRouter>
    <ThemeProvider>
      <AuthProvider>
        <CatalogProvider>
          <QuoteProvider>
            <div className="min-h-screen bg-white dark:bg-slate-950 font-sans selection:bg-emerald-100 selection:text-emerald-900 transition-colors duration-500">
              <Toaster position="top-center" richColors />
              <Navbar />

              <Routes>
                <Route path="/"             element={<Home />} />
                <Route path="/services"     element={<Services />} />
                <Route path="/services/:id" element={<ServiceDetail />} />
                <Route path="/portfolio"    element={<Portfolio />} />
                <Route path="/impact"       element={<Impact />} />
                <Route path="/about"        element={<About />} />
                <Route path="/contact"      element={<Contact />} />
                <Route path="/auth"         element={<Auth />} />

                {/* Authenticated customer routes */}
                <Route path="/get-quote" element={<UserRoute><GetQuote /></UserRoute>} />
                <Route path="/my-orders" element={<UserRoute><MyOrders /></UserRoute>} />
                <Route path="/profile"   element={<UserRoute><UserProfile /></UserRoute>} />

                {/* Admin routes */}
                <Route path="/admin/login"     element={<Navigate to="/auth" replace />} />
                <Route path="/admin/dashboard" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
                <Route path="/admin/catalog"   element={<AdminRoute><AdminCatalog /></AdminRoute>} />

                <Route path="*" element={<Navigate to="/" />} />
              </Routes>

              <BrochureSection />
              <Footer />
            </div>
          </QuoteProvider>
        </CatalogProvider>
      </AuthProvider>
    </ThemeProvider>
  </BrowserRouter>
);

export default App;
