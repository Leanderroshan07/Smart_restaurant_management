import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, User, Clock, UtensilsCrossed, ShoppingCart } from 'lucide-react';

interface TableCardProps {
  id: string;
  status: 'Available' | 'Occupied' | 'Reserved';
  capacity: number;
  hasActiveOrder?: boolean;
  isActive?: boolean;
  onClick: () => void;
}

export const TableCard: React.FC<TableCardProps> = ({ 
  id, 
  status, 
  capacity, 
  hasActiveOrder,
  isActive,
  onClick 
}) => {
  const statusIcons = {
    Available: Calendar,
    Occupied: User,
    Reserved: Clock,
  };

  const statusColors = {
    Available: 'text-[#22C55E]',
    Occupied: 'text-[#fb7185]',
    Reserved: 'text-[#F59E0B]',
  };

  const statusLineColors = {
    Available: 'bg-[#22C55E]',
    Occupied: 'bg-[#fb7185]',
    Reserved: 'bg-[#F59E0B]',
  };

  const Icon = id === '04' ? UtensilsCrossed : statusIcons[status];

  return (
    <motion.div
      whileHover={{ y: -5 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`relative w-[130px] h-[200px] rounded-[32px] overflow-hidden cursor-pointer transition-all duration-300 flex flex-col bg-[#16213E]/60 border border-white/5 ${
        isActive 
          ? 'ring-2 ring-[#22C55E]/50 shadow-[0_0_30px_rgba(34,197,94,0.3)] bg-[#16213E]/80' 
          : 'hover:bg-[#16213E]/80'
      }`}
    >
      {/* Left Status Line */}
      <div className={`absolute left-0 top-0 bottom-0 w-[4px] ${statusLineColors[status]}`} />

      <div className="flex flex-col h-full p-5 pl-7">
        {/* Header: ID + Icon */}
        <div className="flex items-center gap-2 mb-6">
          <span className={`text-[32px] font-bold leading-none ${id === '04' ? 'text-[#22C55E]' : 'text-white'} font-poppins`}>
            {id}
          </span>
          <Icon className={`w-5 h-5 ${id === '04' ? 'text-[#22C55E]' : 'text-text-secondary opacity-70'}`} />
        </div>

        {/* Status Group */}
        <div className="mb-5">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-text-dim mb-1 font-poppins">Status</p>
          <p className={`text-[16px] font-semibold ${statusColors[status]} font-poppins`}>
            {status}
          </p>
        </div>

        {/* Capacity Group */}
        <div className="flex-1">
          <div className="flex items-baseline gap-1">
            <span className="text-[10px] font-bold text-text-dim uppercase tracking-wider font-poppins">Capacity</span>
            <div className="flex flex-col items-center ml-auto">
              <span className="text-[20px] font-bold text-white leading-none font-poppins">{capacity}</span>
              <span className="text-[10px] font-bold text-text-dim uppercase tracking-wider font-poppins">Seats</span>
            </div>
          </div>
        </div>

        {/* Active Order Footer */}
        {hasActiveOrder && (
          <div className="mt-auto border-t border-white/5 pt-3">
            <div className="flex items-center gap-2 text-[#22C55E]">
              <ShoppingCart className="w-4 h-4" />
              <div className="flex flex-col">
                <span className="text-[9px] font-black uppercase tracking-widest leading-none font-poppins">Active</span>
                <span className="text-[9px] font-black uppercase tracking-widest leading-none font-poppins">Order</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
};
