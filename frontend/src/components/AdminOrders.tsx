import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  Trash2, 
  ChefHat,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface OrderItem {
  menuItemId: string;
  name: string;
  quantity: number;
  price: number;
  totalPrice: number;
}

interface Order {
  _id: string;
  orderNumber: string;
  tableId: string;
  items: OrderItem[];
  totalAmount: number;
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'served' | 'completed' | 'cancelled';
  createdAt: string;
  updatedAt: string;
}

export const AdminOrders: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  useAuth();

  const statusColors: Record<string, string> = {
    pending: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
    confirmed: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
    preparing: 'bg-orange-500/20 text-orange-300 border-orange-500/30',
    ready: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
    served: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    completed: 'bg-green-500/20 text-green-300 border-green-500/30',
    cancelled: 'bg-red-500/20 text-red-300 border-red-500/30',
  };

  const statusPriority: Record<string, number> = {
    pending: 1,
    confirmed: 2,
    preparing: 3,
    ready: 4,
    served: 5,
    completed: 0,
    cancelled: 0,
  };

  useEffect(() => {
    fetchOrders();
    // Poll for updates every 5 seconds
    const interval = setInterval(fetchOrders, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch('http://localhost:5000/api/orders/', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error('Failed to fetch orders');
      const data = await response.json();
      setOrders(data);
      setError(null);
    } catch (err) {
      console.error('Failed to fetch orders:', err);
      setError('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`http://localhost:5000/api/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) throw new Error('Failed to update order');
      
      // Update local state
      setOrders(prev => prev.map(o => 
        o._id === orderId ? { ...o, status: newStatus as any } : o
      ));
    } catch (err) {
      console.error('Failed to update order:', err);
      setError('Failed to update order status');
    }
  };

  const getNextStatus = (currentStatus: string): string | null => {
    const statusFlow: Record<string, string> = {
      pending: 'confirmed',
      confirmed: 'preparing',
      preparing: 'ready',
      ready: 'served',
      served: 'completed',
    };
    return statusFlow[currentStatus] || null;
  };

  const filteredOrders = statusFilter === 'all' 
    ? orders 
    : orders.filter(o => o.status === statusFilter);

  const sortedOrders = [...filteredOrders].sort((a, b) => {
    const priorityDiff = (statusPriority[b.status] || 0) - (statusPriority[a.status] || 0);
    if (priorityDiff !== 0) return priorityDiff;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  const activeOrdersCount = orders.filter(o => 
    !['completed', 'cancelled'].includes(o.status)
  ).length;

  return (
    <div className="flex flex-col h-full overflow-hidden p-8 animate-in fade-in duration-700">
      {/* Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between mb-6 gap-4">
        <div>
          <h2 className="text-[48px] font-black tracking-tight text-white mb-2 font-poppins leading-none">
            Orders Dashboard
          </h2>
          <p className="text-text-dim font-medium tracking-wide">
            Real-time order management and table tracking
          </p>
        </div>
        
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={fetchOrders}
          className="px-6 py-3 rounded-[16px] bg-cyan-500/20 border border-cyan-500/50 text-cyan-300 font-bold hover:bg-cyan-500/30 transition-all flex items-center gap-2"
        >
          <RefreshCw size={18} />
          Refresh
        </motion.button>
      </section>

      {/* Stats Bar */}
      <section className="mb-6 flex gap-4 flex-wrap">
        <div className="px-6 py-3 rounded-[16px] bg-cyan-500/20 border border-cyan-500/30 flex items-center gap-3 min-w-[200px]">
          <div className="w-12 h-12 rounded-full bg-cyan-500/40 flex items-center justify-center">
            <Clock className="w-6 h-6 text-cyan-300" />
          </div>
          <div>
            <p className="text-xs uppercase font-bold text-cyan-300">Active Orders</p>
            <p className="text-2xl font-bold text-white">{activeOrdersCount}</p>
          </div>
        </div>

        <div className="px-6 py-3 rounded-[16px] bg-emerald-500/20 border border-emerald-500/30 flex items-center gap-3 min-w-[200px]">
          <div className="w-12 h-12 rounded-full bg-emerald-500/40 flex items-center justify-center">
            <CheckCircle className="w-6 h-6 text-emerald-300" />
          </div>
          <div>
            <p className="text-xs uppercase font-bold text-emerald-300">Completed</p>
            <p className="text-2xl font-bold text-white">
              {orders.filter(o => o.status === 'completed').length}
            </p>
          </div>
        </div>

        <div className="px-6 py-3 rounded-[16px] bg-red-500/20 border border-red-500/30 flex items-center gap-3 min-w-[200px]">
          <div className="w-12 h-12 rounded-full bg-red-500/40 flex items-center justify-center">
            <AlertCircle className="w-6 h-6 text-red-300" />
          </div>
          <div>
            <p className="text-xs uppercase font-bold text-red-300">Total Revenue</p>
            <p className="text-2xl font-bold text-white">
              ₹{orders.reduce((sum, o) => sum + o.totalAmount, 0).toFixed(2)}
            </p>
          </div>
        </div>
      </section>

      {/* Status Filter */}
      <section className="mb-6 flex gap-2 overflow-x-auto pb-2">
        {['all', 'pending', 'confirmed', 'preparing', 'ready', 'served', 'completed'].map(status => (
          <motion.button
            key={status}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setStatusFilter(status)}
            className={`px-4 py-2 rounded-full font-bold text-sm whitespace-nowrap transition-all uppercase ${
              statusFilter === status
                ? 'bg-cyan-500 text-white'
                : 'bg-slate-800 text-gray-300 hover:bg-slate-700'
            }`}
          >
            {status === 'all' ? 'All Orders' : status.charAt(0).toUpperCase() + status.slice(1)}
          </motion.button>
        ))}
      </section>

      {/* Orders List */}
      <section className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-lg text-red-200 flex items-center gap-2">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center h-96">
            <div className="text-center">
              <ChefHat className="w-12 h-12 mx-auto mb-4 animate-pulse text-cyan-400" />
              <p className="text-text-dim">Loading orders...</p>
            </div>
          </div>
        ) : sortedOrders.length === 0 ? (
          <div className="flex items-center justify-center h-96">
            <div className="text-center">
              <ChefHat className="w-12 h-12 mx-auto mb-4 text-text-dim" />
              <p className="text-text-dim">No orders</p>
            </div>
          </div>
        ) : (
          <div className="space-y-3 pb-6">
            {sortedOrders.map(order => (
              (() => {
                const nextStatus = getNextStatus(order.status);

                return (
              <motion.div
                key={order._id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-slate-800/50 border border-slate-700/50 rounded-[16px] p-4 hover:bg-slate-800 transition-all"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="font-bold text-white text-lg">{order.orderNumber}</span>
                      <span className={`px-3 py-1 rounded-full text-xs font-bold border ${statusColors[order.status]}`}>
                        {order.status.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400">
                      {new Date(order.createdAt).toLocaleTimeString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-cyan-400">₹{order.totalAmount.toFixed(2)}</p>
                    <p className="text-xs text-gray-400">Table {order.tableId}</p>
                  </div>
                </div>

                {/* Items */}
                <div className="bg-black/20 rounded-lg p-3 mb-3 max-h-32 overflow-y-auto">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between text-sm text-gray-300 mb-1 last:mb-0">
                      <span>{item.name} × {item.quantity}</span>
                      <span>₹{item.totalPrice.toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2">
                  {nextStatus && (
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => updateOrderStatus(order._id, nextStatus)}
                      className="flex-1 px-4 py-2 bg-cyan-500/20 border border-cyan-500/50 text-cyan-300 font-bold rounded-lg hover:bg-cyan-500/30 transition-all text-sm"
                    >
                      → {nextStatus.charAt(0).toUpperCase() + nextStatus.slice(1)}
                    </motion.button>
                  )}
                  {!['completed', 'cancelled'].includes(order.status) && (
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => updateOrderStatus(order._id, 'cancelled')}
                      className="px-4 py-2 bg-red-500/20 border border-red-500/50 text-red-300 font-bold rounded-lg hover:bg-red-500/30 transition-all text-sm flex items-center gap-1"
                    >
                      <Trash2 size={16} />
                    </motion.button>
                  )}
                </div>
              </motion.div>
                );
              })()
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default AdminOrders;
