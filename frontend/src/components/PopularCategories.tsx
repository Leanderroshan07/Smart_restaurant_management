import React from 'react';
import { motion } from 'framer-motion';

interface CategoryData {
  name: string;
  percentage: number;
  color: string;
}

interface PopularCategoriesProps {
  categories?: CategoryData[];
}

export const PopularCategories: React.FC<PopularCategoriesProps> = ({ categories = [] }) => {
  // Default categories if none provided
  const displayCategories = categories.length > 0 ? categories : [
    { name: 'Mains', percentage: 0, color: '#22c55e' },
    { name: 'Appetizers', percentage: 0, color: '#f97316' },
    { name: 'Drinks', percentage: 0, color: '#3b82f6' },
  ];

  const totalPercentage = displayCategories.reduce((sum, cat) => sum + cat.percentage, 0);

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.3 }}
      className="col-span-12 lg:col-span-4 glass-card p-8 flex flex-col rounded-3xl"
    >
      <div className="flex items-center gap-2 mb-1">
        <span className="w-6 h-[1px] bg-primary"></span>
        <span className="text-[10px] uppercase tracking-[0.2em] font-black text-primary opacity-80">Distribution</span>
      </div>
      <h2 className="text-xl font-black text-white tracking-tight mb-1">Popular Categories</h2>
      <p className="text-slate-500 text-xs font-medium uppercase tracking-[0.1em] mb-8">Best selling sections</p>

      {/* Donut Chart */}
      <div className="relative w-48 h-48 mx-auto mb-10 group">
        <div className="absolute inset-0 bg-primary/5 rounded-full blur-2xl group-hover:bg-primary/10 transition-colors duration-500" />
        {totalPercentage > 0 ? (
          <svg className="w-full h-full transform -rotate-90 relative z-10" viewBox="0 0 36 36">
            <circle cx="18" cy="18" fill="transparent" r="16" stroke="rgba(255,255,255,0.05)" strokeWidth="3.5"></circle>
            {displayCategories.map((cat, idx) => {
              let offset = 0;
              for (let i = 0; i < idx; i++) {
                offset += (displayCategories[i].percentage / 100) * 100;
              }
              return (
                <motion.circle
                  key={`${cat.name || 'category'}-${idx}`}
                  initial={{ strokeDasharray: "0 100", strokeDashoffset: 0 }}
                  animate={{ strokeDasharray: `${cat.percentage} 100`, strokeDashoffset: -offset }}
                  transition={{ duration: 1.2, ease: "easeOut", delay: 0.5 + idx * 0.2 }}
                  cx="18"
                  cy="18"
                  fill="transparent"
                  r="16"
                  stroke={cat.color}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                ></motion.circle>
              );
            })}
          </svg>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <p className="text-slate-500 text-xs">No data</p>
          </div>
        )}
        <div className="absolute inset-0 flex items-center justify-center flex-col z-10">
          <span className="text-3xl font-black text-white tracking-tighter">Top {Math.min(3, displayCategories.length)}</span>
          <span className="text-[10px] text-primary font-black uppercase tracking-[0.2em] opacity-80">Revenue</span>
        </div>
      </div>

      {/* Legend */}
      <div className="space-y-3 relative z-10">
        {displayCategories.map((category, index) => (
          <motion.div 
            key={`${category.name || 'category'}-${index}`}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 1 + index * 0.1 }}
            className="flex items-center justify-between group hover:bg-white/[0.03] px-3 py-2 rounded-xl border border-transparent hover:border-white/5 transition-all cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <span
                className="w-2.5 h-2.5 rounded-full shadow-[0_0_8px_rgba(255,255,255,0.1)]"
                style={{backgroundColor: category.color, boxShadow: `0 0 12px ${category.color}40`}}
              ></span>
              <span className="text-xs font-bold text-slate-300 group-hover:text-white transition-colors uppercase tracking-widest">{category.name}</span>
            </div>
            <span className="text-sm font-black text-white">{category.percentage}%</span>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

