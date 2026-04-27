import React from 'react';
import { motion } from 'framer-motion';

const ITEMS = [
  { id: 1, title: 'Luxury Foil Boxes', img: 'https://picsum.photos/seed/foil1/400/500' },
  { id: 2, title: 'Matte Identity', img: 'https://picsum.photos/seed/matte2/400/500' },
  { id: 3, title: 'Eco Stickers', img: 'https://picsum.photos/seed/eco3/400/500' },
  { id: 4, title: 'Business Cards', img: 'https://picsum.photos/seed/biz4/400/500' },
  { id: 5, title: 'Tech Packaging', img: 'https://picsum.photos/seed/tech5/400/500' },
  { id: 6, title: 'Luxe Brochures', img: 'https://picsum.photos/seed/lux6/400/500' },
];

import { Link } from 'react-router-dom';

const RotatingCircleCards: React.FC = () => {
  // Double the items for seamless infinite looping
  const duplicatedItems = [...ITEMS, ...ITEMS];

  return (
    <div className="relative w-full overflow-hidden py-10">
      {/* MASKING GRADIENTS FOR EDGES */}
      <div className="absolute inset-y-0 left-0 w-40 bg-gradient-to-r from-white dark:from-[#080808] to-transparent z-10" />
      <div className="absolute inset-y-0 right-0 w-40 bg-gradient-to-l from-white dark:from-[#080808] to-transparent z-10" />

      <motion.div 
        className="flex gap-8 w-fit"
        animate={{ x: [0, -1920] }}
        transition={{
          duration: 40,
          repeat: Infinity,
          ease: "linear",
        }}
      >
        {duplicatedItems.map((item, index) => (
          <Link
            key={`${item.id}-${index}`}
            to="/portfolio"
            className="w-72 md:w-96 aspect-[4/5] shrink-0 rounded-[40px] overflow-hidden border border-white/10 group relative bg-white/5 shadow-2xl"
          >
            <img 
              src={item.img} 
              className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-110 transition-all duration-700 ease-out-expo" 
              alt={item.title} 
            />
            
            {/* OVERLAY */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent flex flex-col justify-end p-10 translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
              <span className="text-[10px] font-black uppercase tracking-[0.4em] text-emerald-500 mb-4 block">Archive 0{index % ITEMS.length + 1}</span>
              <h4 className="text-3xl font-black text-white uppercase tracking-tighter mb-6">{item.title}</h4>
              <div className="flex items-center gap-3">
                 <div className="h-px w-8 bg-white/20 group-hover:w-full group-hover:bg-emerald-500 transition-all duration-700" />
              </div>
            </div>
          </Link>
        ))}
      </motion.div>

      {/* BACKGROUND DECOR */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[300px] bg-emerald-500/5 blur-[120px] rounded-full -z-10" />
    </div>
  );
};

export default RotatingCircleCards;
