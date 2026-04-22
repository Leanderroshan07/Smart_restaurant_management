import React, { useState, useEffect } from 'react';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { DashboardOverview } from './DashboardOverview';
import { TableManagement } from './TableManagement';
import { KitchenDisplaySystem } from './KitchenDisplaySystem';
import { MenuManagement } from './MenuManagement';
import { AdminMenuManagement } from './AdminMenuManagement';
import { Billing } from './Billing';
import { ordersAPI, metricsAPI } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';

// Mock TableManagement removed as it is now implemented

interface DailyMetricsData {
  _id: string;
  totalRevenue: number;
  activeOrders: number;
  occupiedTables: number;
  totalTables: number;
  salesCount: number;
}

export const Dashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [timeframe, setTimeframe] = useState('This Week');
  const [metrics, setMetrics] = useState<DailyMetricsData | null>(null);
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    fetchMetrics();
    // Auto-refresh metrics every 5 seconds to show real-time updates
    const interval = setInterval(fetchMetrics, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchMetrics = async () => {
    try {
      setLoading(true);
      
      // Fetch today's metrics from the backend
      const todayMetrics = await metricsAPI.getTodayMetrics() as any;
      
      setMetrics({
        _id: todayMetrics._id || 'real',
        totalRevenue: todayMetrics.totalRevenue || 0,
        activeOrders: todayMetrics.activeOrders || 0,
        occupiedTables: todayMetrics.occupiedTables || 0,
        totalTables: todayMetrics.totalTables || 0,
        salesCount: todayMetrics.salesCount || 0,
      });

      // Fetch recent admin activity only if user has admin access
      if (user?.role === 'admin' || user?.role === 'manager') {
        const orders = await ordersAPI.getAll() as any[];
        const recentActivityList = orders
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
          .slice(0, 5)
          .map(order => {
            const orderTime = new Date(order.createdAt);
            const now = new Date();
            const diffMs = now.getTime() - orderTime.getTime();
            const diffMins = Math.floor(diffMs / 60000);
            const diffHours = Math.floor(diffMs / 3600000);
            
            let timeStr = 'just now';
            if (diffMins < 60) timeStr = `${diffMins}m ago`;
            else if (diffHours < 24) timeStr = `${diffHours}h ago`;
            
            const validStatuses = ['pending', 'confirmed', 'preparing', 'ready', 'served', 'completed', 'cancelled'];
            const status = validStatuses.includes(order.status?.toLowerCase()) ? order.status?.toLowerCase() : 'pending';
            
            return {
              id: order._id,
              orderId: order.orderNumber,
              table: `Table ${order.tableId}`,
              status,
              items: order.items?.length || 0,
              amount: order.totalAmount || 0,
              time: timeStr,
            };
          });

        setActivities(recentActivityList);
      } else {
        setActivities([]);
      }

      setError(null);
    } catch (err) {
      console.error('Failed to fetch metrics:', err);
      setError('Failed to load dashboard data. Using demo data.');
      setMetrics({
        _id: 'demo',
        totalRevenue: 12450,
        activeOrders: 18,
        occupiedTables: 12,
        totalTables: 20,
        salesCount: 245,
      });
      setActivities([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#0B1426] font-poppins text-[#E5E7EB] selection:bg-primary/30">
      {/* Sidebar */}
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />

      {/* TopBar */}
      <TopBar />

      {/* Main Content */}
      <main className="ml-72 pt-28 px-8 pb-12 w-[calc(100%-18rem)] relative">
        {/* Error Message */}
        {error && (
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="mb-8 p-4 glass-panel border-amber-500/20 bg-amber-500/5 rounded-2xl text-amber-200 text-xs font-bold flex items-center gap-3"
          >
            <div className="w-2 h-2 bg-amber-500 rounded-full animate-pulse"></div>
            {error}
          </motion.div>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          >
            {activeTab === 'dashboard' ? (
              <DashboardOverview 
                metrics={metrics} 
                loading={loading} 
                timeframe={timeframe}
                onTimeframeChange={setTimeframe}
                activities={activities}
              />
            ) : activeTab === 'tables' && user?.role !== 'user' ? (
              <TableManagement />
            ) : activeTab === 'orders' && user?.role !== 'user' ? (
              <KitchenDisplaySystem />
            ) : activeTab === 'menu' ? (
              user?.role === 'admin' ? (
                <AdminMenuManagement />
              ) : (
                <MenuManagement />
              )
            ) : activeTab === 'billing' ? (
              <Billing />
            ) : (
              <div className="flex flex-col items-center justify-center py-20 opacity-40">
                <span className="material-symbols-outlined text-6xl mb-4">construction</span>
                <h2 className="text-xl font-headline font-bold uppercase tracking-widest">{activeTab} View Under Development</h2>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
};

