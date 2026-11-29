import React from 'react';
import { motion } from 'framer-motion';
import { ChevronDown, BarChart3, Utensils } from 'lucide-react';

interface ChartDataItem {
  day: string;
  orderCount?: number;
  revenue?: number;
  value?: number;
  date?: string;
}

interface WeeklyChartProps {
  data?: ChartDataItem[] | null;
  onTimeframeChange?: (timeframe: string) => void;
  loading?: boolean;
}

export const WeeklyChart: React.FC<WeeklyChartProps> = ({ data, onTimeframeChange, loading }) => {
  // Default to empty data - no dummy data
  const chartData = data || [
    { day: 'Mon', orderCount: 0, revenue: 0 },
    { day: 'Tue', orderCount: 0, revenue: 0 },
    { day: 'Wed', orderCount: 0, revenue: 0 },
    { day: 'Thu', orderCount: 0, revenue: 0 },
    { day: 'Fri', orderCount: 0, revenue: 0 },
    { day: 'Sat', orderCount: 0, revenue: 0 },
    { day: 'Sun', orderCount: 0, revenue: 0 },
  ];

  // Calculate max values for scaling
  const maxOrders = Math.max(...chartData.map(d => d.orderCount || 0), 1);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="col-span-12 lg:col-span-8 relative overflow-hidden rounded-3xl p-8 glass-card"
    >
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
      
      {/* Header */}
      <div className="flex justify-between items-center mb-10 relative z-10">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <BarChart3 className="w-4 h-4 text-primary" />
            <span className="text-[10px] uppercase tracking-[0.2em] font-black text-primary opacity-80">Weekly Performance</span>
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight">Orders & Revenue</h2>
          <div className="flex gap-6 mt-3">
            <div className="flex items-center gap-2">
              <Utensils className="w-3 h-3 text-accent-orange" />
              <p className="text-slate-400 text-xs font-medium">Total Orders: <span className="text-accent-orange font-bold">{chartData.reduce((sum, d) => sum + (d.orderCount || 0), 0)}</span></p>
            </div>
            <div className="flex items-center gap-2">
              <BarChart3 className="w-3 h-3 text-primary" />
              <p className="text-slate-400 text-xs font-medium">Revenue: <span className="text-primary font-bold">₹{chartData.reduce((sum, d) => sum + (d.revenue || 0), 0).toLocaleString('en-IN')}</span></p>
            </div>
          </div>
        </div>
        
        <div className="relative group">
          <select
            onChange={(e) => onTimeframeChange?.(e.target.value)}
            className="appearance-none bg-white/5 border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-300 py-2.5 pl-4 pr-10 focus:ring-2 focus:ring-primary/30 outline-none cursor-pointer hover:bg-white/10 hover:border-white/20 transition-all duration-300 shadow-inner"
          >
            <option className="bg-[#020617]">This Week</option>
            <option className="bg-[#020617]">Last Week</option>
            <option className="bg-[#020617]">This Month</option>
            <option className="bg-[#020617]">Last Month</option>
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-500 pointer-events-none group-hover:text-primary transition-colors" />
        </div>
      </div>

      {/* Chart */}
      <div className="h-64 flex items-end gap-3 sm:gap-6 relative z-10 px-2">
        {/* Horizontal Lines */}
        <div className="absolute inset-x-0 bottom-0 h-full flex flex-col justify-between pointer-events-none opacity-20">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="w-full h-[1px] bg-white/10 border-t border-dashed border-white/5" />
          ))}
        </div>

        {loading ? (
          <div className="w-full h-full flex items-center justify-center">
            <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div>
          </div>
        ) : (
          chartData.map((item, idx) => {
            const orderHeightPercentage = maxOrders > 0 ? ((item.orderCount || 0) / maxOrders) * 100 : 0;
            const isToday = idx === 5; // Saturday is typically today in the week view
            
            return (
              <div key={`${item.day || 'day'}-${idx}`} className="flex-1 flex flex-col items-center group relative h-full justify-end">
                {/* Order Count Bar */}
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${orderHeightPercentage}%` }}
                  transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: 0.5 + idx * 0.1 }}
                  className={`w-full rounded-t-xl relative transition-all duration-500 cursor-pointer overflow-hidden ${
                    isToday
                      ? 'bg-gradient-to-t from-accent-orange/40 to-accent-orange shadow-[0_0_30px_rgba(255,165,0,0.2)]'
                      : 'bg-white/5 group-hover:bg-accent-orange/20 border border-white/5 group-hover:border-accent-orange/30 shadow-inner'
                  }`}
                >
                  <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  {isToday && (
                    <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10" />
                  )}
                </motion.div>
                
                {/* Hover Tooltip */}
                <div className="absolute -top-16 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0 whitespace-nowrap z-20">
                  <div className="bg-accent-orange px-3 py-2 rounded-lg shadow-xl border border-white/20">
                    <div className="text-[10px] font-black text-white uppercase tracking-tighter">
                      {item.orderCount || 0} Orders
                    </div>
                    <div className="text-[9px] font-bold text-orange-100 mt-0.5">
                      ₹{(item.revenue || 0).toLocaleString('en-IN')}
                    </div>
                  </div>
                  <div className="w-2 h-2 bg-accent-orange rotate-45 mx-auto -mt-1 border-r border-b border-white/20" />
                </div>
                
                <span className="mt-4 text-[10px] font-black text-slate-500 group-hover:text-accent-orange transition-colors tracking-[0.2em] uppercase">
                  {item.day}
                </span>
              </div>
            );
          })
        )}
      </div>

      {/* Decorative Background */}
      <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-accent-orange/5 rounded-full blur-[100px] pointer-events-none transition-colors duration-1000"></div>
    </motion.div>
  );
};

