import React, { createContext, useContext, useState, useEffect } from 'react';
import { Quote, QuoteStatus } from '../data/constants';
import { generateId } from '../utils';

interface QuoteContextType {
  quotes: Quote[];
  /** Adds the quote and returns the full saved Quote (including the generated id) */
  addQuote: (quote: Omit<Quote, 'id' | 'status' | 'createdAt'>) => Quote;
  updateQuoteStatus: (id: string, status: QuoteStatus, notes?: string, dueDate?: string) => void;
  getQuoteById: (id: string) => Quote | undefined;
}

const QuoteContext = createContext<QuoteContextType | undefined>(undefined);

const INITIAL_DATA: Quote[] = [
  {
    id: 'TR-XJ82K1L',
    userId: 'cust_1',
    name: 'Sarah Johnson',
    companyName: 'Aura Skincare',
    phone: '7383128454',
    email: 'sarah@boutique.co',
    productType: 'Product Box',
    quantity: '500 - 1000',
    requestedTurnaround: '7-10',
    description: 'Luxury matte finish boxes for our new organic skincare line. Gold foil stamping required for the logo.',
    status: 'Pending',
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
  {
    id: 'TR-P9M2N5B',
    userId: 'cust_2',
    name: 'Michael Chen',
    companyName: 'Nexa Tech',
    phone: '7383128454',
    email: 'mchen@techflow.io',
    productType: 'Business Cards',
    quantity: '1000 - 5000',
    requestedTurnaround: '3-5',
    dueDate: new Date(Date.now() + 3600000 * 48).toISOString(),
    description: 'Double-sided velvet touch cards with spot UV on the logo.',
    status: 'In Review',
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
  },
];

export const QuoteProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [quotes, setQuotes] = useState<Quote[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('tree_design_quotes');
    setQuotes(saved ? JSON.parse(saved) : INITIAL_DATA);
  }, []);

  useEffect(() => {
    if (quotes.length) localStorage.setItem('tree_design_quotes', JSON.stringify(quotes));
  }, [quotes]);

  const addQuote = (newQuote: Omit<Quote, 'id' | 'status' | 'createdAt'>): Quote => {
    const quote: Quote = {
      ...newQuote,
      id: `TR-${generateId()}`,   // ← single source of truth for the ID
      status: 'Pending',
      createdAt: new Date().toISOString(),
    };
    setQuotes((prev) => [quote, ...prev]);
    return quote; // ← caller gets the real ID back
  };

  const updateQuoteStatus = (id: string, status: QuoteStatus, notes?: string, dueDate?: string) => {
    setQuotes((prev) => {
      const updated = prev.map((q) =>
        q.id === id
          ? {
              ...q,
              status,
              notes: notes !== undefined ? notes : q.notes,
              dueDate: dueDate !== undefined ? dueDate : q.dueDate,
              lastUpdated: new Date().toISOString(),
            }
          : q,
      );
      localStorage.setItem('tree_design_quotes', JSON.stringify(updated));
      return updated;
    });
  };

  const getQuoteById = (id: string) => quotes.find((q) => q.id === id);

  return (
    <QuoteContext.Provider value={{ quotes, addQuote, updateQuoteStatus, getQuoteById }}>
      {children}
    </QuoteContext.Provider>
  );
};

export const useQuotes = () => {
  const context = useContext(QuoteContext);
  if (!context) throw new Error('useQuotes must be used within a QuoteProvider');
  return context;
};
