import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Minus, ShoppingCart, X, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface MenuItem {
  _id: string;
  name: string;
  description: string;
  price: number;
  image?: string;
  category: string;
}

interface Table {
  _id: string;
  tableNumber: number;
  capacity: number;
  status: 'available' | 'reserved' | 'occupied';
}

interface OrderModalProps {
  isOpen: boolean;
  item: MenuItem | null;
  onClose: () => void;
  onSuccess?: () => void;
}

export const OrderModal: React.FC<OrderModalProps> = ({ isOpen, item, onClose, onSuccess }) => {
  const [quantity, setQuantity] = useState(1);
  const [tables, setTables] = useState<Table[]>([]);
  const [selectedTable, setSelectedTable] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    if (isOpen) {
      fetchAvailableTables();
      setQuantity(1);
      setSelectedTable(null);
      setError(null);
    }
  }, [isOpen]);

  const fetchAvailableTables = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/tables');
      const data = await response.json();
      const available = data.filter((t: Table) => t.status === 'available');
      setTables(available);
      if (available.length > 0) {
        setSelectedTable(available[0]._id);
      }
    } catch (err) {
      console.error('Failed to fetch tables:', err);
      setError('Failed to load available tables');
    }
  };

  const handleQuantityChange = (delta: number) => {
    const newQuantity = quantity + delta;
    if (newQuantity > 0 && newQuantity <= 99) {
      setQuantity(newQuantity);
    }
  };

  const handleOrder = async () => {
    if (!item || !selectedTable) {
      setError('Please select a table');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem('authToken');
      
      const orderData = {
        items: [
          {
            menuItemId: item._id,
            quantity,
          }
        ],
        tableId: selectedTable,
        notes: '',
      };

      const response = await fetch('http://localhost:5000/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(orderData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create order');
      }

      const order = await response.json();
      
      // Show success and close
      onClose();
      onSuccess?.();
      
      // Optional: Show success toast/notification
      alert(`✅ Order placed! Order ID: ${order.orderNumber}`);
    } catch (err: any) {
      console.error('Order error:', err);
      setError(err.message || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && item && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel border border-cyan-500/30 rounded-2xl w-full max-w-md"
          >
            {/* Header */}
            <div className="flex justify-between items-center p-6 border-b border-cyan-500/10 bg-slate-900/50 backdrop-blur">
              <h2 className="text-2xl font-bold text-cyan-300 flex items-center gap-2">
                <ShoppingCart size={24} />
                Order Food
              </h2>
              <motion.button
                whileHover={{ rotate: 90 }}
                onClick={onClose}
                className="p-2 hover:bg-white/10 rounded-lg transition-all"
              >
                <X size={24} className="text-gray-400" />
              </motion.button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6 max-h-[calc(90vh-200px)] overflow-y-auto">
              {/* Food Item Display */}
              <div className="space-y-3">
                <div className="relative w-full bg-slate-900 rounded-lg overflow-hidden border border-cyan-500/20">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-48 object-cover"
                    />
                  ) : (
                    <div className="w-full h-48 bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center">
                      <div className="text-gray-600">No image</div>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <h3 className="text-lg font-bold text-white">{item.name}</h3>
                  <p className="text-sm text-gray-400">{item.description}</p>
                  <div className="flex justify-between items-center pt-2">
                    <span className="text-2xl font-bold text-cyan-400">₹{item.price.toFixed(2)}</span>
                    <span className="text-xs bg-cyan-500/20 text-cyan-300 px-3 py-1 rounded-full">
                      {item.category}
                    </span>
                  </div>
                </div>
              </div>

              {/* Quantity Selector */}
              <div className="space-y-3">
                <label className="text-sm font-semibold text-gray-300">Quantity</label>
                <div className="flex items-center gap-4 bg-slate-800/50 p-4 rounded-lg border border-slate-700/50">
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleQuantityChange(-1)}
                    disabled={quantity <= 1}
                    className="p-2 hover:bg-cyan-500/20 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Minus size={20} className="text-cyan-400" />
                  </motion.button>

                  <input
                    type="number"
                    min="1"
                    max="99"
                    value={quantity}
                    onChange={(e) => {
                      const val = Math.max(1, Math.min(99, parseInt(e.target.value) || 1));
                      setQuantity(val);
                    }}
                    className="flex-1 text-center text-2xl font-bold text-white bg-slate-900/50 rounded px-3 py-2 border border-slate-600 focus:border-cyan-500/50 focus:outline-none"
                  />

                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleQuantityChange(1)}
                    disabled={quantity >= 99}
                    className="p-2 hover:bg-cyan-500/20 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Plus size={20} className="text-cyan-400" />
                  </motion.button>
                </div>
              </div>

              {/* Table Selection */}
              <div className="space-y-3">
                <label className="text-sm font-semibold text-gray-300">
                  Select Table ({tables.length} available)
                </label>

                {tables.length === 0 ? (
                  <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-3">
                    <AlertCircle size={20} className="text-red-400" />
                    <span className="text-red-300 text-sm">No tables available</span>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-2 max-h-32 overflow-y-auto">
                    {tables.map((table) => (
                      <motion.button
                        key={table._id}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setSelectedTable(table._id)}
                        className={`p-3 rounded-lg font-semibold transition-all border-2 ${
                          selectedTable === table._id
                            ? 'bg-cyan-500/30 border-cyan-400 text-cyan-300'
                            : 'bg-slate-800/50 border-slate-700 text-gray-400 hover:border-cyan-500/50'
                        }`}
                      >
                        <div className="text-sm">Table {table.tableNumber}</div>
                        <div className="text-xs opacity-75">({table.capacity} seats)</div>
                      </motion.button>
                    ))}
                  </div>
                )}
              </div>

              {/* Order Summary */}
              <div className="space-y-2 p-4 bg-slate-800/30 rounded-lg border border-cyan-500/20">
                <div className="flex justify-between text-gray-300">
                  <span>Item Price:</span>
                  <span>₹{item.price.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-300">
                  <span>Quantity:</span>
                  <span>{quantity}</span>
                </div>
                <div className="flex justify-between text-lg font-bold text-cyan-400 pt-2 border-t border-cyan-500/10">
                  <span>Total:</span>
                  <span>₹{(item.price * quantity).toFixed(2)}</span>
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-2">
                  <AlertCircle size={18} className="text-red-400" />
                  <span className="text-red-300 text-sm">{error}</span>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-3 pt-4 border-t border-cyan-500/10 sticky bottom-0 bg-slate-900/50 backdrop-blur -m-6 p-6 mt-auto">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={onClose}
                  className="flex-1 px-4 py-3 bg-slate-700/50 hover:bg-slate-700 border border-slate-600 rounded-lg text-gray-300 font-semibold transition-all"
                >
                  Cancel
                </motion.button>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleOrder}
                  disabled={loading || !selectedTable || tables.length === 0}
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-cyan-500/50 to-emerald-500/50 hover:from-cyan-500/70 hover:to-emerald-500/70 border border-cyan-400/50 rounded-lg text-white font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                      Ordering...
                    </>
                  ) : (
                    <>
                      <ShoppingCart size={18} />
                      Place Order
                    </>
                  )}
                </motion.button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default OrderModal;
