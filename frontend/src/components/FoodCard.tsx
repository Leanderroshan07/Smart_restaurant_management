import React from 'react';
import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';

interface FoodCardProps {
  id: string;
  name: string;
  price: number;
  image?: string;
  onAdd: () => void;
}

export const FoodCard: React.FC<FoodCardProps> = ({ name, price, image, onAdd }) => {
  return (
    <motion.div 
      whileHover={{ y: -5 }}
      whileTap={{ scale: 0.98 }}
      className="flex flex-col bg-[#111726] rounded-[24px] overflow-hidden border border-white/5 transition-all duration-300 w-full hover:bg-[#111726]/80"
    >
      {/* Image Container */}
      <div className="relative w-full aspect-[4/3]">
        <img 
          src={image} 
          alt={name}
          className="w-full h-full object-cover"
        />
        
        {/* Add Button */}
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={(e) => {
            e.stopPropagation();
            onAdd();
          }}
          className="absolute top-2 right-2 w-8 h-8 bg-[#22C55E] text-[#0B1426] rounded-full flex items-center justify-center shadow-lg shadow-primary/20 z-10"
        >
          <Plus className="w-5 h-5" />
        </motion.button>
      </div>

      {/* Info Group */}
      <div className="p-4 flex flex-col gap-1">
        <p className="text-[12px] font-bold text-white font-poppins line-clamp-1">{name}</p>
        <p className="text-[11px] font-bold text-[#22C55E] font-poppins">${price.toFixed(2)}</p>
      </div>
    </motion.div>
  );
};
