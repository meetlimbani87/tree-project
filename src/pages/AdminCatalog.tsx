import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCatalog } from '../context/CatalogContext';
import { cn } from '../utils';
import { 
  Plus, Trash2, LayoutGrid, Package, 
  ArrowLeft, Image as ImageIcon, CheckCircle2, X, FileText, Upload, Trash
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';

const AdminCatalog: React.FC = () => {
  const { services, products, brochure, setBrochure, addService, removeService, addProduct, removeProduct } = useCatalog();
  const [activeTab, setActiveTab] = useState<'services' | 'products' | 'brochure'>('services');
  const [showAddModal, setShowAddModal] = useState(false);
  
  // Form State
  const [newItem, setNewItem] = useState({
    title: '',
    description: '',
    productName: '',
    productQuantities: '50-100, 100-500, 500-1000'
  });
  const [mainImageData, setMainImageData] = useState<string>('');
  const [galleryImageData, setGalleryImageData] = useState<string[]>([]);

  const handleMainImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setMainImageData(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleGalleryUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    Promise.all(
      files.map(file => new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.readAsDataURL(file);
      }))
    ).then(results => setGalleryImageData(prev => [...prev, ...results]));
  };

  const removeGalleryImage = (idx: number) => {
    setGalleryImageData(prev => prev.filter((_, i) => i !== idx));
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeTab === 'services') {
      if (!newItem.title || !newItem.description || !mainImageData) {
        toast.error('Please fill all fields and upload a cover image');
        return;
      }
      addService({
        title: newItem.title,
        description: newItem.description,
        image: mainImageData,
        gallery: galleryImageData,
        icon: 'Package'
      });
      toast.success('Service module established');
    } else {
      if (!newItem.productName) {
        toast.error('Please enter product name');
        return;
      }
      const qArray = newItem.productQuantities.split(',').map(s => s.trim()).filter(Boolean);
      addProduct({
        name: newItem.productName,
        quantities: qArray.length > 0 ? qArray : ['Contact for Bulk']
      });
      toast.success('Inquiry logic updated');
    }
    setNewItem({ title: '', description: '', productName: '', productQuantities: '50-100, 100-500, 500-1000' });
    setMainImageData('');
    setGalleryImageData([]);
    setShowAddModal(false);
  };

  const handleBrochureUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.name.endsWith('.pdf')) { toast.error('Please upload a PDF file'); return; }
    const reader = new FileReader();
    reader.onload = () => {
      setBrochure({ name: file.name, data: reader.result as string });
      toast.success('Brochure uploaded successfully');
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="min-h-screen bg-[#080808] pt-32 pb-20 bg-dot">
      <div className="max-w-[1400px] mx-auto px-6">
        <Link to="/admin/dashboard" className="inline-flex items-center gap-2 text-white/40 hover:text-emerald-500 font-black text-[10px] uppercase tracking-widest mb-10 transition-all">
          <ArrowLeft className="w-4 h-4" /> Back to Command Center
        </Link>

        <header className="flex flex-col md:flex-row justify-between items-end mb-20 gap-8">
          <div>
            <span className="text-emerald-500 font-black uppercase tracking-[0.5em] text-[10px] block mb-4">Inventory Control</span>
            <h1 className="text-7xl font-black text-white uppercase tracking-tighter leading-none">Catalog<br />Manager.</h1>
          </div>
          
          <div className="flex bg-white/5 p-1.5 rounded-2xl border border-white/5">
            <button
              onClick={() => setActiveTab('services')}
              className={cn(
                "px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                activeTab === 'services' ? "bg-white text-black shadow-xl" : "text-white/40 hover:text-white"
              )}
            >
              Public Services
            </button>
            <button
              onClick={() => setActiveTab('products')}
              className={cn(
                "px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                activeTab === 'products' ? "bg-white text-black shadow-xl" : "text-white/40 hover:text-white"
              )}
            >
              Inquiry Products
            </button>
            <button
              onClick={() => setActiveTab('brochure')}
              className={cn(
                "px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                activeTab === 'brochure' ? "bg-emerald-500 text-black shadow-xl" : "text-white/40 hover:text-white"
              )}
            >
              Brochure
            </button>
          </div>
        </header>

        {/* Brochure Tab */}
        {activeTab === 'brochure' && (
          <div className="max-w-lg">
            <p className="text-white/40 font-medium italic mb-10 text-sm leading-relaxed">
              Upload a PDF brochure. It will appear as a download section before the footer on your website for all visitors.
            </p>
            {brochure ? (
              <div className="bg-white/5 border border-white/10 rounded-[40px] p-10 flex flex-col gap-8">
                <div className="flex items-center gap-6">
                  <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center flex-shrink-0">
                    <FileText className="w-8 h-8 text-emerald-500" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest mb-1">Active Brochure</p>
                    <h4 className="text-xl font-black text-white tracking-tight">{brochure.name}</h4>
                  </div>
                </div>
                <div className="flex gap-4">
                  <label className="flex-1 cursor-pointer">
                    <div className="flex items-center justify-center gap-3 bg-white/5 border border-white/10 hover:border-emerald-500/40 rounded-2xl py-4 px-6 transition-all font-black text-[10px] uppercase tracking-widest text-white/40 hover:text-white">
                      <Upload className="w-4 h-4" /> Replace PDF
                    </div>
                    <input type="file" accept=".pdf" className="hidden" onChange={handleBrochureUpload} />
                  </label>
                  <button
                    onClick={() => { setBrochure(null); toast.success('Brochure removed'); }}
                    className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 text-red-500 hover:bg-red-500 hover:text-white rounded-2xl py-4 px-6 transition-all font-black text-[10px] uppercase tracking-widest"
                  >
                    <Trash className="w-4 h-4" /> Remove
                  </button>
                </div>
              </div>
            ) : (
              <label className="cursor-pointer block">
                <div className="flex flex-col items-center justify-center gap-6 w-full aspect-video rounded-[40px] border-2 border-dashed border-white/10 hover:border-emerald-500/50 hover:bg-emerald-500/5 transition-all">
                  <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center">
                    <FileText className="w-10 h-10 text-white/20" />
                  </div>
                  <div className="text-center">
                    <p className="text-[10px] font-black text-white/30 uppercase tracking-widest mb-2">Click to upload brochure PDF</p>
                    <p className="text-[9px] text-white/20 font-medium">PDF files only</p>
                  </div>
                </div>
                <input type="file" accept=".pdf" className="hidden" onChange={handleBrochureUpload} />
              </label>
            )}
          </div>
        )}

        {(activeTab === 'services' || activeTab === 'products') && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <button 
            onClick={() => setShowAddModal(true)}
            className="group aspect-[4/5] rounded-[40px] border-2 border-dashed border-white/10 hover:border-emerald-500/50 flex flex-col items-center justify-center gap-4 transition-all hover:bg-emerald-500/5"
          >
            <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Plus className="w-8 h-8 text-white/20 group-hover:text-emerald-500" />
            </div>
            <span className="text-[10px] font-black uppercase tracking-widest text-white/20 group-hover:text-white transition-colors">Add New {activeTab === 'services' ? 'Service' : 'Product'}</span>
          </button>

          {activeTab === 'services' ? (
            services.map((s) => (
              <div key={s.id} className="relative aspect-[4/5] rounded-[40px] overflow-hidden border border-white/10 bg-white/5 group">
                <img src={s.image} className="w-full h-full object-cover grayscale opacity-40 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-700" alt={s.title} />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent p-10 flex flex-col justify-end">
                   <h4 className="text-2xl font-black text-white uppercase tracking-tighter mb-2">{s.title}</h4>
                   <p className="text-white/40 text-[10px] font-medium italic line-clamp-2 mb-6">{s.description}</p>
                   <button 
                    onClick={() => removeService(s.id)}
                    className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 flex items-center justify-center hover:bg-red-500 hover:text-white transition-all self-end"
                   >
                     <Trash2 className="w-4 h-4" />
                   </button>
                </div>
              </div>
            ))
          ) : (
            products.map((p) => (
              <div key={p.name} className="aspect-[4/5] rounded-[40px] border border-white/10 bg-white/5 p-10 flex flex-col justify-between">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                   <Package className="w-6 h-6 text-emerald-500" />
                </div>
                <div className="space-y-4">
                  <div>
                    <h4 className="text-2xl font-black text-white uppercase tracking-tighter mb-1">{p.name}</h4>
                    <p className="text-white/20 text-[9px] font-black uppercase tracking-widest">Inquiry Logic Active</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {p.quantities.map((q, i) => (
                      <span key={i} className="text-[9px] font-bold px-2 py-1 bg-white/5 rounded-md text-emerald-500/60">{q}</span>
                    ))}
                  </div>
                </div>
                <button 
                  onClick={() => removeProduct(p.name)}
                  className="w-full py-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500 font-black text-[10px] uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all"
                >
                  Terminate Product
                </button>
              </div>
            ))
          )}
        </div>
        )} {/* end services/products conditional */}
      </div>

      {/* Add Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => { setShowAddModal(false); setMainImageData(''); setGalleryImageData([]); }}
              className="absolute inset-0 bg-black/80 backdrop-blur-xl"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative bg-[#0a0a0a] border border-white/10 w-full max-w-md rounded-[40px] p-10 shadow-2xl"
            >
              <div className="flex justify-between items-center mb-10">
                <h3 className="text-xl font-black text-white uppercase tracking-tighter flex items-center gap-3">
                  <LayoutGrid className="w-6 h-6 text-emerald-500" /> New Definition
                </h3>
                <button onClick={() => { setShowAddModal(false); setMainImageData(''); setGalleryImageData([]); }} className="text-white/20 hover:text-white">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleAddItem} className="space-y-6">
                {activeTab === 'services' ? (
                  <>
                    <input
                      type="text" placeholder="Service Title" required
                      value={newItem.title}
                      onChange={(e) => setNewItem({ ...newItem, title: e.target.value })}
                      className="w-full bg-black border border-white/10 rounded-2xl px-6 py-4 outline-none focus:border-emerald-500 text-white font-bold"
                    />
                    <textarea
                      placeholder="Service Description" required
                      value={newItem.description}
                      onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                      className="w-full bg-black border border-white/10 rounded-2xl px-6 py-4 outline-none focus:border-emerald-500 text-white font-medium italic resize-none"
                      rows={3}
                    />

                    {/* Cover Image Upload */}
                    <div className="space-y-3">
                      <label className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-1">Cover Image</label>
                      {mainImageData ? (
                        <div className="relative rounded-2xl overflow-hidden aspect-video border border-white/10 group">
                          <img src={mainImageData} className="w-full h-full object-cover" alt="preview" />
                          <button
                            type="button"
                            onClick={() => setMainImageData('')}
                            className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/60 backdrop-blur-sm flex items-center justify-center text-white/60 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <label className="flex flex-col items-center justify-center gap-3 w-full aspect-video rounded-2xl border-2 border-dashed border-white/10 hover:border-emerald-500/40 hover:bg-emerald-500/5 transition-all cursor-pointer">
                          <ImageIcon className="w-8 h-8 text-white/20" />
                          <span className="text-[10px] font-black text-white/30 uppercase tracking-widest">Click to upload image</span>
                          <input type="file" accept="image/*" className="hidden" onChange={handleMainImageUpload} />
                        </label>
                      )}
                    </div>

                    {/* Gallery Upload */}
                    <div className="space-y-3">
                      <label className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-1">Gallery Images (optional)</label>
                      <div className="grid grid-cols-3 gap-2">
                        {galleryImageData.map((img, idx) => (
                          <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-white/10 group">
                            <img src={img} className="w-full h-full object-cover" alt={`gallery ${idx}`} />
                            <button
                              type="button"
                              onClick={() => removeGalleryImage(idx)}
                              className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <X className="w-5 h-5" />
                            </button>
                          </div>
                        ))}
                        <label className="aspect-square rounded-xl border-2 border-dashed border-white/10 hover:border-emerald-500/30 hover:bg-emerald-500/5 flex flex-col items-center justify-center cursor-pointer transition-all">
                          <Plus className="w-5 h-5 text-white/20" />
                          <input type="file" accept="image/*" multiple className="hidden" onChange={handleGalleryUpload} />
                        </label>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="space-y-6">
                    <input
                      type="text" placeholder="Product Name" required
                      value={newItem.productName}
                      onChange={(e) => setNewItem({ ...newItem, productName: e.target.value })}
                      className="w-full bg-black border border-white/10 rounded-2xl px-6 py-4 outline-none focus:border-emerald-500 text-white font-bold"
                    />
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-white/20 uppercase tracking-widest ml-1">Quantities (Comma Separated)</label>
                       <input
                        type="text" placeholder="50-100, 100-500, 500-1000" required
                        value={newItem.productQuantities}
                        onChange={(e) => setNewItem({ ...newItem, productQuantities: e.target.value })}
                        className="w-full bg-black border border-white/10 rounded-2xl px-6 py-4 outline-none focus:border-emerald-500 text-white font-bold"
                      />
                    </div>
                  </div>
                )}
                
                <button
                  type="submit"
                  className="w-full bg-emerald-500 text-black font-black py-5 rounded-2xl hover:scale-105 active:scale-95 transition-all uppercase tracking-widest text-[10px] shadow-xl"
                >
                  Finalize {activeTab === 'services' ? 'Service' : 'Product'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminCatalog;
