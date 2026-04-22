import React from 'react';
import { Clock, CheckCircle2, XCircle, Ban, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

interface ActivityItem {
  id: string;
  orderId: string;
  table: string;
  status: 'preparing' | 'pending' | 'completed' | 'cancelled' | 'ready' | 'confirmed' | 'served';
  items: number;
  amount: number;
  time: string;
  image?: string;
}

interface RecentActivityProps {
  activities?: ActivityItem[];
}

const ActivityImage: React.FC<{ item: ActivityItem }> = ({ item }) => {
  if (item.status === 'cancelled') {
    return (
      <div className="w-12 h-12 rounded-2xl overflow-hidden border border-white/5 flex items-center justify-center bg-white/5 relative">
        <Ban className="text-slate-500 w-5 h-5" />
        <div className="absolute inset-0 bg-red-500/10" />
      </div>
    );
  }

  return (
    <div className="w-12 h-12 rounded-2xl overflow-hidden border border-white/10 relative group-hover:border-primary/30 transition-all duration-500">
      <img
        alt={`Order ${item.orderId}`}
        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
        src={item.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=100&auto=format&fit=crop'}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
    </div>
  );
};

const StatusBadge: React.FC<{ status: ActivityItem['status'] }> = ({ status }) => {
  const statusConfig: Record<string, any> = {
    pending: { icon: Clock, color: 'text-accent-orange', bg: 'bg-accent-orange/10', border: 'border-accent-orange/20', pulse: false },
    confirmed: { icon: CheckCircle2, color: 'text-accent-blue', bg: 'bg-accent-blue/10', border: 'border-accent-blue/20', pulse: false },
    preparing: { icon: Clock, color: 'text-accent-blue', bg: 'bg-accent-blue/10', border: 'border-accent-blue/20', pulse: true },
    ready: { icon: CheckCircle2, color: 'text-primary', bg: 'bg-primary/10', border: 'border-primary/20', pulse: false },
    served: { icon: CheckCircle2, color: 'text-emerald-400', bg: 'bg-emerald-400/10', border: 'border-emerald-400/20', pulse: false },
    completed: { icon: CheckCircle2, color: 'text-primary', bg: 'bg-primary/10', border: 'border-primary/20', pulse: false },
    cancelled: { icon: XCircle, color: 'text-red-400', bg: 'bg-red-400/10', border: 'border-red-400/20', pulse: false },
  };

  // Safely get config with fallback
  const safeStatus = status?.toString().toLowerCase() || 'pending';
  const config = statusConfig[safeStatus] || {
    icon: Clock,
    color: 'text-slate-400',
    bg: 'bg-slate-400/10',
    border: 'border-slate-400/20',
    pulse: false,
  };
  
  const Icon = config.icon;
  const statusText = safeStatus.charAt(0).toUpperCase() + safeStatus.slice(1);

  return (
    <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded-lg border ${config.bg} ${config.border} ${config.color}`}>
      <Icon className={`w-3 h-3 ${config.pulse ? 'animate-spin-slow' : ''}`} />
      <span className="text-[10px] font-black uppercase tracking-wider">{statusText}</span>
    </div>
  );
};

export const RecentActivity: React.FC<RecentActivityProps> = ({ activities }) => {
  // Only use activities from props - no default dummy data
  const displayActivities = activities || [];

  if (displayActivities.length === 0) {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="glass-card p-8 rounded-3xl"
      >
        <div className="flex justify-between items-center mb-8">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-6 h-[1px] bg-primary"></span>
              <span className="text-[10px] uppercase tracking-[0.2em] font-black text-primary opacity-80">Live Feed</span>
            </div>
            <h2 className="text-2xl font-black text-white tracking-tight">Recent Activity</h2>
            <p className="text-slate-500 text-xs font-medium uppercase tracking-[0.1em] mt-1">Real-time order flow and updates</p>
          </div>
        </div>
        <div className="text-center py-8">
          <p className="text-slate-500 text-sm">No recent activity</p>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
      className="glass-card p-8 rounded-3xl"
    >
      <div className="flex justify-between items-center mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-6 h-[1px] bg-primary"></span>
            <span className="text-[10px] uppercase tracking-[0.2em] font-black text-primary opacity-80">Live Feed</span>
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight">Recent Activity</h2>
          <p className="text-slate-500 text-xs font-medium uppercase tracking-[0.1em] mt-1">Real-time order flow and updates</p>
        </div>
        <button className="flex items-center gap-2 text-primary text-xs font-black uppercase tracking-widest hover:text-white transition-colors group">
          View All Activity
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>

      <div className="space-y-3">
        {displayActivities.map((activity, index) => (
          <motion.div
            key={activity.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 + index * 0.1 }}
            className="flex items-center justify-between p-4 bg-white/[0.02] border border-white/5 rounded-2xl hover:bg-white/[0.05] hover:border-white/10 transition-all duration-500 group cursor-pointer relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-primary/0 via-primary/0 to-primary/0 group-hover:to-primary/5 transition-all duration-700 pointer-events-none" />
            
            <div className="flex items-center gap-4 relative z-10">
              <ActivityImage item={activity} />
              <div>
                <p className="font-black text-white tracking-tight text-sm">
                  Order <span className="text-primary">{activity.orderId}</span>
                  <span className="text-slate-500 font-bold text-[10px] uppercase tracking-widest ml-3 bg-white/5 px-2 py-0.5 rounded-md border border-white/5">
                    {activity.table}
                  </span>
                </p>
                <div className="flex items-center gap-3 mt-1.5">
                  <StatusBadge status={activity.status} />
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                    {activity.items} items
                  </span>
                </div>
              </div>
            </div>
            <div className="text-right relative z-10">
              <p className={`text-base font-black tracking-tight ${activity.status === 'cancelled' ? 'text-slate-600 line-through' : 'text-primary'}`}>
                ${activity.amount.toFixed(2)}
              </p>
              <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest mt-0.5">{activity.time}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

