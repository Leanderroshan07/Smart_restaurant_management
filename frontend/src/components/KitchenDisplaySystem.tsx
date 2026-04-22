import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Clock, 
  AlertCircle,
  RefreshCw,
  ChefHat
} from 'lucide-react';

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

const statusColors: Record<string, string> = {
  pending: 'bg-red-500/20 text-red-300 border-red-500/30',
  confirmed: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  preparing: 'bg-orange-500/20 text-orange-300 border-orange-500/30',
  ready: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  served: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
  completed: 'bg-green-500/20 text-green-300 border-green-500/30',
  cancelled: 'bg-gray-500/20 text-gray-300 border-gray-500/30',
};

const statusFlow: Record<string, string> = {
  pending: 'confirmed',
  confirmed: 'preparing',
  preparing: 'ready',
  ready: 'served',
  served: 'completed',
};

export const KitchenDisplaySystem: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchOrders();
    // Poll for updates every 3 seconds
    const interval = setInterval(fetchOrders, 3000);
    return () => clearInterval(interval);
  }, []);

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch('http://localhost:5000/api/orders', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch orders');
      }

      const data: Order[] = await response.json();
      
      // Filter to only show active orders (not completed/cancelled/served)
      const activeOrders = data.filter(o => 
        !['served', 'completed', 'cancelled'].includes(o.status)
      );
      
      setOrders(activeOrders);
      setError(null);
    } catch (err: any) {
      console.error('Failed to fetch orders:', err);
      setError(`Failed to load orders: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      const token = localStorage.getItem('authToken');
      
      // Update order status
      const response = await fetch(`http://localhost:5000/api/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        throw new Error('Failed to update order status');
      }

      const updatedOrder = await response.json();

      // If order is marked as "served", release the table
      if (newStatus === 'served' && updatedOrder.tableId) {
        try {
          await fetch(`http://localhost:5000/api/tables/${updatedOrder.tableId}/release`, {
            method: 'PATCH',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`,
            },
          });
        } catch (tableErr) {
          console.warn('Failed to release table:', tableErr);
          // Don't fail the order status update if table release fails
        }
      }

      // Optimistically update local state
      setOrders(prev => prev.map(o =>
        o._id === orderId ? { ...o, status: newStatus as any } : o
      ));
    } catch (err: any) {
      console.error('Failed to update order:', err);
      setError(`Failed to update order: ${err.message}`);
    }
  };

  const getNextStatus = (currentStatus: string): string | null => {
    return statusFlow[currentStatus] || null;
  };

  // Group orders by status
  const ordersByStatus = {
    pending: orders.filter(o => o.status === 'pending'),
    confirmed: orders.filter(o => o.status === 'confirmed'),
    preparing: orders.filter(o => o.status === 'preparing'),
    ready: orders.filter(o => o.status === 'ready'),
  };

  const statusColumns = [
    { key: 'pending', label: 'Pending', count: ordersByStatus.pending.length },
    { key: 'confirmed', label: 'Confirmed', count: ordersByStatus.confirmed.length },
    { key: 'preparing', label: 'Preparing', count: ordersByStatus.preparing.length },
    { key: 'ready', label: 'Ready For Pickup', count: ordersByStatus.ready.length },
  ];

  return (
    <div className="flex flex-col h-full overflow-hidden p-8 animate-in fade-in duration-500 bg-gradient-to-br from-slate-900 to-slate-950">
      {/* Header */}
      <section className="flex items-end justify-between mb-8 shrink-0">
        <div>
          <p className="text-cyan-400 uppercase tracking-widest text-xs font-bold mb-2">Kitchen Display System</p>
          <h2 className="text-4xl font-black tracking-tight text-white mb-2">Active Service Floor</h2>
          <p className="text-gray-400 text-sm">Real-time order management</p>
        </div>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={fetchOrders}
          className="px-4 py-2 bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/50 text-cyan-300 font-bold rounded-lg flex items-center gap-2 transition-all"
        >
          <RefreshCw size={18} />
          Refresh
        </motion.button>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-4 gap-4 mb-8 shrink-0">
        {statusColumns.map(col => (
          <div key={col.key} className="bg-slate-800/50 border border-slate-700/50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-400 uppercase font-bold mb-1">{col.label}</p>
                <p className="text-2xl font-bold text-white">{col.count}</p>
              </div>
              <Clock className="w-8 h-8 text-cyan-400/40" />
            </div>
          </div>
        ))}
      </section>

      {/* Error Message */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-lg text-red-200 flex items-center gap-2"
        >
          <AlertCircle size={18} />
          {error}
        </motion.div>
      )}

      {/* Loading State */}
      {loading ? (
        <div className="flex items-center justify-center flex-1">
          <div className="text-center">
            <ChefHat className="w-12 h-12 mx-auto mb-4 animate-pulse text-cyan-400" />
            <p className="text-gray-400">Loading orders...</p>
          </div>
        </div>
      ) : (
        /* Kanban Board */
        <div className="flex-1 grid grid-cols-4 gap-4 min-h-0 overflow-hidden">
          {statusColumns.map(col => (
            <motion.div
              key={col.key}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex flex-col bg-slate-800/30 border border-slate-700/30 rounded-lg overflow-hidden"
            >
              {/* Column Header */}
              <div className="px-4 py-3 border-b border-slate-700/50 bg-slate-800/50 shrink-0">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  {col.label} ({col.count})
                </h3>
              </div>

              {/* Orders List */}
              <div className="flex-1 overflow-y-auto space-y-3 p-4">
                <AnimatePresence mode="wait">
                  {(ordersByStatus[col.key as keyof typeof ordersByStatus] || []).length === 0 ? (
                    <motion.div
                      key={`${col.key}-empty`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="text-center py-8 text-gray-500 text-sm"
                    >
                      No orders
                    </motion.div>
                  ) : (
                    (ordersByStatus[col.key as keyof typeof ordersByStatus] || []).map((order, index) => (
                      <motion.div
                        key={`${order._id}-${col.key}-${index}`}
                        layout
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="bg-slate-700/40 border border-slate-600/50 rounded-lg p-3 hover:border-slate-500 transition-all"
                      >
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex-1">
                            <p className="font-bold text-white text-sm">{order.orderNumber}</p>
                            <p className="text-xs text-gray-400">Table #{order.tableId}</p>
                          </div>
                          <span className={`text-xs px-2 py-1 rounded font-bold border ${statusColors[order.status]}`}>
                            {order.status.toUpperCase()}
                          </span>
                        </div>

                        {/* Items */}
                        <div className="bg-black/20 rounded p-2 mb-3 max-h-20 overflow-y-auto">
                          {order.items.map((item, itemIdx) => (
                            <div key={`${order._id}-item-${itemIdx}`} className="flex justify-between text-xs text-gray-300 mb-1 last:mb-0">
                              <span>{item.quantity}x {item.name}</span>
                              <span>₹{(item.price * item.quantity).toFixed(2)}</span>
                            </div>
                          ))}
                        </div>

                        {/* Total */}
                        <div className="flex justify-between items-center mb-3 pb-3 border-b border-slate-600/30">
                          <p className="text-xs text-gray-400">Total</p>
                          <p className="font-bold text-cyan-400">₹{order.totalAmount.toFixed(2)}</p>
                        </div>

                        {/* Action Button */}
                        {getNextStatus(order.status) && (
                          <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => updateOrderStatus(order._id, getNextStatus(order.status)!)}
                            className="w-full px-3 py-2 bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/50 text-cyan-300 text-xs font-bold rounded transition-all"
                          >
                            → {getNextStatus(order.status)?.toUpperCase()}
                          </motion.button>
                        )}
                      </motion.div>
                    ))
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};
