export type QuoteStatus = 'Pending' | 'In Review' | 'Approved' | 'Rejected' | 'Completed';

export interface Quote {
  id: string;
  userId: string;
  name: string;
  companyName?: string;
  phone: string;
  email: string;
  productType: string;
  quantity: string;
  requestedTurnaround: string; // Customer preference
  dueDate?: string;            // Admin confirmed date
  description?: string;
  status: QuoteStatus;
  createdAt: string;
  notes?: string;
  lastUpdated?: string;
}

export const TURNAROUND_OPTIONS = [
  { label: 'Express (3-5 Days)', value: '3-5' },
  { label: 'Standard (7-10 Days)', value: '7-10' },
  { label: 'Relaxed (15+ Days)', value: '15+' },
];

export const SERVICES = [
  {
    id: 'packaging',
    title: 'Custom Packaging',
    description: 'Premium box designs, sustainable materials, and luxury finishes for your brand.',
    icon: 'Package',
    image: 'https://picsum.photos/seed/svc1/800/600',
  },
  {
    id: 'branding',
    title: 'Brand Identity',
    description: 'Logo design, color palettes, and full visual guidelines that tell your story.',
    icon: 'Palette',
    image: 'https://picsum.photos/seed/svc2/800/600',
  },
  {
    id: 'printing',
    title: 'High-End Printing',
    description: 'Business cards, brochures, and marketing materials with specialty textures.',
    icon: 'Printer',
    image: 'https://picsum.photos/seed/svc3/800/600',
  },
  {
    id: 'digital',
    title: 'Digital Assets',
    description: 'Social media kits, website graphics, and digital marketing collateral.',
    icon: 'Monitor',
    image: 'https://picsum.photos/seed/svc4/800/600',
  },
];

export const QUANTITIES = [
  '50 - 100',
  '100 - 500',
  '500 - 1000',
  '1000 - 5000',
  '5000+',
];

export const PRODUCT_TYPES = [
  'Product Box',
  'Mailing Box',
  'Business Cards',
  'Brochures',
  'Labels/Stickers',
  'Flyers',
  'Custom Project',
];

export const STATUS_COLORS: Record<QuoteStatus, string> = {
  Pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  'In Review': 'bg-blue-100 text-blue-800 border-blue-200',
  Approved: 'bg-green-100 text-green-800 border-green-200',
  Rejected: 'bg-red-100 text-red-800 border-red-200',
  Completed: 'bg-gray-100 text-gray-800 border-gray-200',
};
