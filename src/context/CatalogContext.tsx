import React, { createContext, useContext, useState, useEffect } from 'react';
import { SERVICES as INITIAL_SERVICES, PRODUCT_TYPES as INITIAL_PRODUCTS } from '../data/constants';

export interface Product {
  name: string;
  quantities: string[];
}

export interface Brochure {
  name: string;
  data: string; // base64
}

interface CatalogContextType {
  services: any[];
  products: Product[];
  brochure: Brochure | null;
  addService: (service: any) => void;
  removeService: (id: string) => void;
  addProduct: (product: Product) => void;
  removeProduct: (name: string) => void;
  setBrochure: (b: Brochure | null) => void;
}

const CatalogContext = createContext<CatalogContextType | undefined>(undefined);

// Helper to transform old initial products to new structure
const INITIAL_PRODUCTS_EXTENDED: Product[] = INITIAL_PRODUCTS.map(p => ({
  name: p,
  quantities: ['50 - 100', '100 - 500', '500 - 1000', '1000 - 5000', '5000+']
}));

export const CatalogProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [services, setServices] = useState<any[]>(() => {
    const saved = localStorage.getItem('tree_design_services');
    return saved ? JSON.parse(saved) : INITIAL_SERVICES;
  });

  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('tree_design_products');
    if (saved) {
      const parsed = JSON.parse(saved);
      // Basic migration check
      if (typeof parsed[0] === 'string') return INITIAL_PRODUCTS_EXTENDED;
      return parsed;
    }
    return INITIAL_PRODUCTS_EXTENDED;
  });

  const [brochure, setBrochureState] = useState<Brochure | null>(() => {
    const saved = localStorage.getItem('tree_design_brochure');
    return saved ? JSON.parse(saved) : null;
  });

  useEffect(() => {
    if (brochure) localStorage.setItem('tree_design_brochure', JSON.stringify(brochure));
    else localStorage.removeItem('tree_design_brochure');
  }, [brochure]);

  const setBrochure = (b: Brochure | null) => setBrochureState(b);

  useEffect(() => {
    localStorage.setItem('tree_design_products', JSON.stringify(products));
  }, [products]);

  const addService = (service: any) => setServices(prev => [...prev, { 
    ...service, 
    id: Math.random().toString(36).substr(2, 9),
    gallery: service.gallery || [] // Added gallery support
  }]);
  const removeService = (id: string) => setServices(prev => prev.filter(s => s.id !== id));
  
  const addProduct = (product: Product) => setProducts(prev => [...prev, product]);
  const removeProduct = (name: string) => setProducts(prev => prev.filter(p => p.name !== name));

  return (
    <CatalogContext.Provider value={{ services, products, brochure, addService, removeService, addProduct, removeProduct, setBrochure }}>
      {children}
    </CatalogContext.Provider>
  );
};

export const useCatalog = () => {
  const context = useContext(CatalogContext);
  if (!context) throw new Error('useCatalog must be used within a CatalogProvider');
  return context;
};
