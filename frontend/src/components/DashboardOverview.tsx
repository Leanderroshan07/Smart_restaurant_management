import React, { useEffect, useState } from 'react';
import { DashboardCard } from './DashboardCard';
import { WeeklyChart } from './WeeklyChart';
import { PopularCategories } from './PopularCategories';
import { RecentActivity } from './RecentActivity';
import { DollarSign, Utensils, LayoutGrid, ShoppingBag, Plus } from 'lucide-react';
import { motion } from 'framer-motion';
import { metricsAPI } from '../lib/api';

interface DailyMetricsData {
  _id: string;
  totalRevenue: number;
  activeOrders: number;
  occupiedTables: number;
  totalTables: number;
  salesCount: number;
}

interface WeeklyStats {
  day: string;
  date: string;
  orderCount: number;
  revenue: number;
}

interface DashboardOverviewProps {
  metrics: DailyMetricsData | null;
  loading: boolean;
  timeframe: string;
  onTimeframeChange: (timeframe: string) => void;
  activities?: any[];
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({ 
  metrics, 
  loading, 
  timeframe,
  onTimeframeChange,
  activities = []
}) => {
  const [weeklyStats, setWeeklyStats] = useState<WeeklyStats[] | null>(null);
  const [weeklyLoading, setWeeklyLoading] = useState(true);

  const occupancyPercentage = metrics
    ? Math.round((metrics.occupiedTables / metrics.totalTables) * 100)
    : 0;

  useEffect(() => {
    fetchWeeklyStats();
  }, []);

  const fetchWeeklyStats = async () => {
    try {
      setWeeklyLoading(true);
      const stats = await metricsAPI.getThisWeekStats() as WeeklyStats[];
      setWeeklyStats(stats);
    } catch (error) {
      console.error('Failed to fetch weekly stats:', error);
      setWeeklyStats(null);
    } finally {
      setWeeklyLoading(false);
    }
  };

  return (
    <div className="relative">
      {loading && !metrics && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#09090b]/50 backdrop-blur-sm z-50">
          <div className="w-10 h-10 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div>
        </div>
      )}
      
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-6"
      >
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="w-8 h-[1px] bg-primary"></span>
            <span className="text-[10px] uppercase tracking-[0.3em] font-black text-primary opacity-80">Dashboard Overview</span>
          </div>
          <h1 className="text-4xl font-black tracking-tight text-white mb-2">
            Service <span className="text-gradient-primary">Insights</span>
          </h1>
          <p className="text-slate-400 text-sm font-medium">
            Welcome back, <span className="text-white">Alex</span>. Floor capacity is currently at <span className="text-primary font-bold">{occupancyPercentage}%</span> for <span className="text-white">{timeframe}</span>.
          </p>
        </div>
        <div className="flex gap-3">
          <button className="glass-panel hover:bg-white/10 text-slate-200 px-6 py-3 rounded-2xl font-bold text-xs uppercase tracking-widest transition-all duration-300">
            View Floor Plan
          </button>
          <button className="bg-primary hover:bg-primary-light text-[#09090b] px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-[0.15em] flex items-center gap-2 shadow-lg shadow-primary/20 hover:shadow-primary/40 hover:-translate-y-0.5 transition-all duration-300">
            <Plus className="w-4 h-4" strokeWidth={3} />
            New Order
          </button>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <DashboardCard
          index={0}
          icon={DollarSign}
          iconColor="bg-primary/10"
          trend={{ value: '+12.4%', isPositive: true }}
          label="Total Revenue"
          value={`₹${(metrics?.totalRevenue || 0).toLocaleString('en-IN', { minimumFractionDigits: 0 })}`}
        />
        <DashboardCard
          index={1}
          icon={Utensils}
          iconColor="bg-accent-orange/10"
          label="Active Orders"
          value={metrics?.activeOrders.toString() ?? '0'}
        />
        <DashboardCard
          index={2}
          icon={LayoutGrid}
          iconColor="bg-accent-blue/10"
          label="Occupancy"
          value={
            metrics
              ? `${metrics.occupiedTables}/${metrics.totalTables}`
              : '0/0'
          }
          showProgressBar
          progressValue={occupancyPercentage}
        />
        <DashboardCard
          index={3}
          icon={ShoppingBag}
          iconColor="bg-accent-purple/10"
          trend={{ value: '+8%', isPositive: true }}
          label="Daily Sales"
          value={metrics?.salesCount.toString() ?? '0'}
        />
      </div>

      <div className="grid grid-cols-12 gap-6 mb-10">
        <WeeklyChart 
          data={weeklyStats} 
          onTimeframeChange={onTimeframeChange}
          loading={weeklyLoading}
        />
        <PopularCategories />
      </div>

      <RecentActivity activities={activities} />
    </div>
  );
};
