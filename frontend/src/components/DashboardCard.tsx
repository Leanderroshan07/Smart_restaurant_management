import React from 'react';
import { type LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';
import { motion } from 'framer-motion';

interface DashboardCardProps {
  icon: LucideIcon;
  iconColor: string;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  label: string;
  value: string | number;
  showProgressBar?: boolean;
  progressValue?: number;
  index?: number;
}

export const DashboardCard: React.FC<DashboardCardProps> = ({
  icon: Icon,
  iconColor,
  trend,
  label,
  value,
  showProgressBar,
  progressValue,
  index = 0,
}) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 * index, duration: 0.5 }}
      className="glass-card glass-card-hover p-6 flex flex-col justify-between group relative overflow-hidden rounded-2xl"
    >
      <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 blur-3xl -mr-12 -mt-12 group-hover:bg-primary/10 transition-colors" />
      
      <div className="flex justify-between items-start mb-6 relative z-10">
        <div className={`p-3 rounded-xl ${iconColor} border border-white/5 shadow-inner`}>
          <Icon className="text-white w-5 h-5" />
        </div>
        {trend && (
          <div className={`flex items-center gap-1 text-[10px] font-black px-2 py-1 rounded-lg uppercase tracking-wider ${
            trend.isPositive ? 'bg-primary/10 text-primary border border-primary/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'
          }`}>
            {trend.isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {trend.value}
          </div>
        )}
      </div>
      
      <div className="relative z-10">
        <p className="text-slate-400 text-xs font-bold uppercase tracking-[0.1em] mb-1 opacity-70">{label}</p>
        <h3 className="text-2xl font-black text-white tracking-tight group-hover:text-primary transition-colors duration-500">{value}</h3>
        
        {showProgressBar && progressValue !== undefined && (
          <div className="mt-4">
            <div className="flex justify-between text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">
              <span>Capacity</span>
              <span className="text-primary">{progressValue}%</span>
            </div>
            <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/5">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${progressValue}%` }}
                transition={{ duration: 1, delay: 0.5 }}
                className="bg-gradient-to-r from-primary to-emerald-400 h-full rounded-full shadow-[0_0_10px_rgba(34,197,94,0.3)]"
              />
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
};

