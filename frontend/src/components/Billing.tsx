import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  CreditCard,
  QrCode,
  Banknote,
  Download,
  Printer,
  ChevronRight,
  CheckCircle2,
  Clock,
  AlertCircle,
  X,
  Trash2
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { ordersAPI } from '../lib/api';
import { useAuth } from '../context/AuthContext';

interface Table {
  _id: string;
  tableNumber: number;
  capacity: number;
  isAvailable: boolean;
}

interface OrderRecord {
  _id: string;
  orderNumber: string;
  tableId?: string;
  items: { name: string; quantity: number; price: number }[];
  totalAmount: number;
  status: string;
  createdAt: string;
}

type PaymentMethod = 'card' | 'upi' | 'cash' | null;

export const Billing: React.FC = () => {
  const { items, clearCart, getTotalPrice } = useCart();
  const { user } = useAuth();
  const [pastOrders, setPastOrders] = useState<OrderRecord[]>([]);
  const [selectedPayment, setSelectedPayment] = useState<PaymentMethod>('card');
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedTable, setSelectedTable] = useState<string | null>(null);
  const [tables, setTables] = useState<Table[]>([]);
  const [loadingTables, setLoadingTables] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    fetchAvailableTables();
    fetchPastOrders();
  }, []);

  const fetchAvailableTables = async () => {
    try {
      setLoadingTables(true);
      const response = await fetch('http://localhost:5000/api/tables/available');
      if (!response.ok) throw new Error('Failed to fetch tables');
      const data = await response.json();
      setTables(data);
    } catch (err: any) {
      console.error('❌ Failed to fetch tables:', err.message);
      setError(`Failed to load tables: ${err.message}`);
    } finally {
      setLoadingTables(false);
    }
  };

  const fetchPastOrders = async () => {
    try {
      // Admins/managers can see all orders, regular users see their own
      let data: any[] = [];
      if (user && (user.role === 'admin' || user.role === 'manager')) {
        data = await ordersAPI.getAll();
      } else {
        data = await ordersAPI.getMyOrders();
      }

      // Sort by newest first
      data = (data || []).sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setPastOrders(data);
    } catch (err) {
      console.error('Failed to fetch past orders:', err);
      setPastOrders([]);
    }
  };

  const handleCheckout = async () => {
    if (!selectedTable) {
      setError('Please select a table');
      return;
    }

    if (items.length === 0) {
      setError('Your cart is empty');
      return;
    }

    setIsProcessing(true);
    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        setError('Not authenticated. Please log in.');
        setIsProcessing(false);
        return;
      }

      const orderItems = items.map(item => ({
        menuItemId: item.menuItemId,
        quantity: item.quantity,
        price: item.price
      }));

      const totalAmount = getTotalPrice();

      const response = await fetch('http://localhost:5000/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          items: orderItems,
          tableId: selectedTable,
          totalAmount: totalAmount,
          status: 'pending'
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create order');
      }

      setSuccessMessage('Order placed successfully!');
      clearCart();
      setSelectedTable(null);
      // refresh past orders list
      await fetchPastOrders();
      
      setTimeout(() => {
        setSuccessMessage(null);
      }, 3000);
    } catch (err: any) {
      console.error('❌ Checkout error:', err.message);
      setError(err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const paymentMethods = [
    {
      id: 'card',
      icon: CreditCard,
      title: 'Card',
      description: 'Visa, Mastercard, Amex',
      color: 'text-primary bg-primary/10'
    },
    {
      id: 'upi',
      icon: QrCode,
      title: 'UPI/QR',
      description: 'Instant digital payment',
      color: 'text-tertiary bg-yellow-500/10'
    },
    {
      id: 'cash',
      icon: Banknote,
      title: 'Cash',
      description: 'Physical currency tender',
      color: 'text-green-400 bg-green-400/10'
    }
  ];

  // Note: No early return - show billing page plus past bills even if cart is empty

  const subtotal = getTotalPrice();
  const serviceTax = subtotal * 0.05;
  const vat = subtotal * 0.02;
  const total = subtotal + serviceTax + vat;

  return (
    <div className="flex flex-col h-full overflow-hidden p-8 animate-in fade-in duration-700">
      {/* Header */}
      <section className="mb-10">
        <h1 className="text-[48px] font-black tracking-tight text-white mb-2 font-poppins leading-none">
          Your Cart
        </h1>
        <p className="text-text-dim text-[14px] font-medium tracking-wide">
          {items.length} item{items.length !== 1 ? 's' : ''} • Review and checkout
        </p>
      </section>

      {/* Messages */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-lg text-red-200 flex items-center justify-between"
        >
          <div className="flex items-center gap-2">
            <AlertCircle size={18} />
            {error}
          </div>
          <button onClick={() => setError(null)} className="text-red-200/70 hover:text-red-200">
            <X size={18} />
          </button>
        </motion.div>
      )}

      {successMessage && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 p-4 bg-green-500/10 border border-green-500/30 rounded-lg text-green-200 flex items-center gap-2"
        >
          <CheckCircle2 size={18} />
          {successMessage}
        </motion.div>
      )}

      {/* Past Bills */}
      <div className="mb-8 max-w-7xl">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-[#171f33]/40 backdrop-blur-xl rounded-[24px] p-6 border border-white/5 shadow-2xl mb-6">
          <h2 className="text-[20px] font-bold text-white mb-4">Past Bills</h2>
          {pastOrders.length === 0 ? (
            <p className="text-text-dim">No past bills available.</p>
          ) : (
            <div className="space-y-3">
              {pastOrders.map(o => (
                <div key={o._id} className="flex items-center justify-between p-3 bg-white/[0.02] rounded-lg">
                  <div>
                    <p className="font-bold text-white">{o.orderNumber} • Table {o.tableId || '-'}</p>
                    <p className="text-xs text-slate-400">{new Date(o.createdAt).toLocaleString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-primary">₹{(o.totalAmount || 0).toFixed(2)}</p>
                    <p className="text-xs text-slate-400">{o.status}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>

      {/* Main Content Grid */}
      <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start max-w-7xl">
          {/* Left Section: Cart Items */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-7 space-y-6"
          >
            {/* Order Items Card */}
            <div className="bg-[#171f33]/40 backdrop-blur-xl rounded-[24px] p-8 border border-white/5 shadow-2xl relative overflow-hidden group">
              {/* Accent Glow */}
              <div className="absolute -top-20 -right-20 w-40 h-40 bg-primary/10 blur-3xl rounded-full group-hover:bg-primary/15 transition-all duration-500" />

              <h2 className="text-[24px] font-bold text-white font-poppins mb-6 relative z-10">Order Items</h2>

              {/* Cart Items List */}
              <div className="space-y-3 mb-6 relative z-10">
                {items.map((item, idx) => (
                  <motion.div
                    key={item.menuItemId + idx}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="flex items-center justify-between py-4 px-5 rounded-[16px] bg-white/[0.03] hover:bg-white/[0.08] border border-white/5 hover:border-white/10 transition-all duration-300 group/item"
                  >
                    <div className="flex items-center gap-4 flex-1">
                      <div className="w-10 h-10 rounded-[12px] bg-white/5 flex items-center justify-center text-primary font-bold text-[14px] group-hover/item:bg-primary/20 transition-colors">
                        {item.quantity}
                      </div>
                      <div>
                        <p className="font-bold text-white text-[15px]">{item.name}</p>
                        <p className="text-[12px] text-text-dim font-medium">₹{item.price.toFixed(2)} each</p>
                      </div>
                    </div>
                    <p className="font-bold text-white text-[15px] font-poppins whitespace-nowrap ml-4">
                      ₹{(item.price * item.quantity).toFixed(2)}
                    </p>
                  </motion.div>
                ))}
              </div>

              {/* Price Breakdown */}
              <div className="bg-white/[0.04] backdrop-blur-sm rounded-[20px] p-6 border border-white/5 relative z-10">
                <div className="space-y-3 mb-4">
                  <div className="flex justify-between text-[13px] text-text-dim font-medium">
                    <span>Subtotal</span>
                    <span>₹{subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-[13px] text-text-dim font-medium">
                    <span>Service Tax (5%)</span>
                    <span>₹{serviceTax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-[13px] text-text-dim font-medium">
                    <span>VAT (2%)</span>
                    <span>₹{vat.toFixed(2)}</span>
                  </div>
                </div>

                <div className="border-t border-white/10 pt-5 flex justify-between items-center">
                  <span className="text-[16px] font-bold text-white font-poppins">Total Amount</span>
                  <span className="text-[36px] font-black text-primary tracking-tight font-poppins">
                    ₹{total.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Section: Table Selection & Checkout */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-5 space-y-6"
          >
            {/* Table Selection Card */}
            <div className="bg-[#171f33]/40 backdrop-blur-xl rounded-[24px] p-8 border border-white/5 shadow-2xl">
              <h2 className="text-[24px] font-bold text-white font-poppins mb-6">Select Table</h2>

              {loadingTables ? (
                <div className="text-center py-8">
                  <Clock className="w-8 h-8 mx-auto mb-2 text-primary animate-spin" />
                  <p className="text-text-dim text-sm">Loading available tables...</p>
                </div>
              ) : tables.length === 0 ? (
                <div className="text-center py-8">
                  <AlertCircle className="w-8 h-8 mx-auto mb-2 text-red-400" />
                  <p className="text-red-300 text-sm">No available tables</p>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2 mb-6">
                  {tables.map(table => (
                    <motion.button
                      key={table._id}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setSelectedTable(table._id)}
                      className={`p-4 rounded-lg border-2 transition-all text-center font-bold ${
                        selectedTable === table._id
                          ? 'bg-primary/30 border-primary text-white shadow-[0_0_20px_rgba(75,226,119,0.3)]'
                          : 'bg-white/5 border-white/10 text-gray-300 hover:border-white/30'
                      }`}
                    >
                      <div className="text-lg">Table {table.tableNumber}</div>
                      <div className="text-xs text-gray-400 mt-1">{table.capacity} seats</div>
                    </motion.button>
                  ))}
                </div>
              )}

              {selectedTable && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-3 bg-primary/20 rounded-lg border border-primary/30 text-primary text-sm font-semibold text-center mb-6"
                >
                  ✓ Table {tables.find(t => t._id === selectedTable)?.tableNumber} selected
                </motion.div>
              )}
            </div>

            {/* Payment Methods Card */}
            <div className="bg-[#171f33]/40 backdrop-blur-xl rounded-[24px] p-8 border border-white/5 shadow-2xl">
              <h2 className="text-[24px] font-bold text-white font-poppins mb-6">Payment Method</h2>

              {/* Payment Selection Buttons */}
              <div className="space-y-3 mb-8">
                {paymentMethods.map((method) => {
                  const Icon = method.icon;
                  const isSelected = selectedPayment === method.id;

                  return (
                    <motion.button
                      key={method.id}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setSelectedPayment(method.id as PaymentMethod)}
                      className={`w-full flex items-center gap-4 p-5 rounded-[18px] border-2 transition-all duration-300 text-left group ${
                        isSelected
                          ? 'bg-primary/20 border-primary shadow-[0_0_30px_rgba(75,226,119,0.25)]'
                          : 'bg-white/[0.03] border-white/10 hover:border-white/20'
                      }`}
                    >
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center ${method.color} group-hover:scale-110 transition-transform`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="flex-1">
                        <p className="font-bold text-white text-[15px]">{method.title}</p>
                        <p className="text-[12px] text-text-dim font-medium">{method.description}</p>
                      </div>
                      {isSelected && (
                        <CheckCircle2 className="w-5 h-5 text-primary" />
                      )}
                    </motion.button>
                  );
                })}
              </div>

              {/* Action Buttons */}
              <div className="space-y-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleCheckout}
                  disabled={isProcessing || !selectedTable}
                  className="w-full h-16 bg-gradient-to-br from-primary to-green-600 rounded-[18px] text-[#0B1426] font-black text-[15px] flex items-center justify-center gap-3 shadow-[0_8px_30px_rgba(75,226,119,0.3)] hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-95"
                >
                  {isProcessing ? (
                    <>
                      <div className="w-5 h-5 border-2 border-[#0B1426] border-t-transparent rounded-full animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-5 h-5" />
                      Place Order
                    </>
                  )}
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => clearCart()}
                  className="w-full h-14 bg-white/[0.06] hover:bg-white/[0.10] rounded-[18px] text-white font-bold text-[15px] flex items-center justify-center gap-3 border border-white/10 hover:border-white/20 transition-all active:scale-95"
                >
                  <Trash2 className="w-4 h-4" />
                  Clear Cart
                </motion.button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};
