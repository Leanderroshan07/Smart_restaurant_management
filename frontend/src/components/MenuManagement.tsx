import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  CheckCircle2, 
  AlertCircle, 
  TrendingUp,
  ChefHat,
  Eye,
  ShoppingCart,
  X
} from 'lucide-react';
import { useCart } from '../context/CartContext';

interface MenuItem {
  _id?: string;
  name: string;
  price: number;
  description: string;
  image?: string;
  category: string;
  badge?: string;
  isAvailable: boolean;
  performance?: string;
}

const CATEGORIES = ['All Items', 'Appetizers', 'Mains', 'Sides', 'Desserts', 'Beverages', 'Cocktails'];

export const MenuManagement: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState('All Items');
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [addToCartModalOpen, setAddToCartModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [cartQuantity, setCartQuantity] = useState(1);
  const { addToCart } = useCart();

  useEffect(() => {
    fetchMenuItems();
  }, []);

  const fetchMenuItems = async () => {
    try {
      setLoading(true);
      console.log('🍽️ Fetching menu items from http://localhost:5000/api/menu/items');
      const response = await fetch('http://localhost:5000/api/menu/items');
      console.log('📦 Response status:', response.status);
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`API Error: ${response.status} - ${errorData.error || 'Unknown error'}`);
      }
      
      const data = await response.json();
      console.log(`✅ Loaded ${data.length} menu items`);
      setItems(data);
      setError(null);
    } catch (err: any) {
      console.error('❌ Failed to fetch menu items:', err.message);
      setError(`Failed to load menu items: ${err.message}`);
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  const toggleStock = (id: string) => {
    setItems(prev => prev.map(item => 
      item._id === id ? { ...item, isAvailable: !item.isAvailable } : item
    ));
  };

  const handleOrderClick = (item: MenuItem) => {
    setSelectedItem(item);
    setCartQuantity(1);
    setAddToCartModalOpen(true);
  };

  const handleAddToCart = () => {
    if (!selectedItem) return;
    if (!selectedItem._id) {
      setError('Selected menu item is missing an ID');
      return;
    }

    addToCart({
      menuItemId: selectedItem._id,
      name: selectedItem.name,
      price: selectedItem.price,
      quantity: cartQuantity,
      image: selectedItem.image,
      category: selectedItem.category,
    });

    setAddToCartModalOpen(false);
    setSelectedItem(null);
  };

  const filteredItems = activeCategory === 'All Items' 
    ? items 
    : items.filter(item => item.category === activeCategory);

  return (
    <div className="flex flex-col h-full overflow-hidden p-8 animate-in fade-in duration-700">
      {/* Header Section */}
      <section className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6">
        <div>
          <h2 className="text-[48px] font-black tracking-tight text-white mb-2 font-poppins leading-none">Menu Management</h2>
          <p className="text-text-dim font-medium tracking-wide">Curation and inventory control for the Autumn 2024 collection.</p>
        </div>
        <div className="flex gap-4">
          <button className="px-6 py-3.5 rounded-[16px] bg-[#171f33] text-white font-bold text-[13px] flex items-center hover:bg-white/5 border border-white/5 transition-all group">
            <span className="material-symbols-outlined mr-2 text-[18px] opacity-60 group-hover:opacity-100" data-icon="picture_as_pdf">picture_as_pdf</span>
            Export PDF
          </button>
          <button className="px-8 py-3.5 rounded-[16px] bg-gradient-to-br from-primary to-primary/80 text-[#0B1426] font-black text-[13px] flex items-center shadow-[0_8px_30px_rgba(34,197,94,0.3)] active:scale-95 transition-all hover:brightness-110">
            Publish Menu
          </button>
        </div>
      </section>

      {/* Category Tabs */}
      <section className="mb-10">
        <div className="flex items-center space-x-3 overflow-x-auto pb-4 custom-scrollbar-horizontal shrink-0">
          {CATEGORIES.map(cat => (
            <button 
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-7 py-2.5 rounded-full font-black text-[11px] uppercase tracking-widest whitespace-nowrap transition-all duration-300 ${
                activeCategory === cat 
                  ? 'bg-primary text-[#0B1426]' 
                  : 'bg-[#171f33] text-text-dim hover:text-white hover:bg-white/5'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {/* Menu Item Grid */}
      <section className="flex-1 overflow-y-auto pr-2 custom-scrollbar pb-10">
        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-lg text-red-200 flex items-center gap-2">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center h-96">
            <div className="text-center">
              <ChefHat className="w-12 h-12 mx-auto mb-4 animate-pulse text-primary" />
              <p className="text-text-dim">Loading menu items...</p>
            </div>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="flex items-center justify-center h-96">
            <div className="text-center">
              <ChefHat className="w-12 h-12 mx-auto mb-4 text-text-dim" />
              <p className="text-text-dim">No menu items available</p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-8">
            {filteredItems.map((item, index) => (
              <motion.div 
                layout
                key={item._id || `${item.name}-${index}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="group bg-[#171f33]/40 backdrop-blur-xl rounded-[24px] overflow-hidden flex flex-col border border-white/5 transition-all duration-500 hover:translate-y-[-10px] hover:shadow-[0_20px_50px_rgba(0,0,0,0.4)]"
              >
                <div className="h-56 w-full relative overflow-hidden bg-slate-800">
                  {item.image ? (
                    <>
                      <img 
                        src={item.image} 
                        alt={item.name}
                        className="h-full w-full object-cover transition-transform duration-1000 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0B1426]/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    </>
                  ) : (
                    <div className="h-full w-full flex items-center justify-center bg-slate-700 text-slate-500">
                      <ChefHat size={40} />
                    </div>
                  )}
                  
                  {item.badge && (
                    <div className="absolute top-4 left-4">
                      <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-tighter backdrop-blur-md border border-white/10 ${
                        item.badge === 'Premium Selection' ? 'bg-primary/90 text-[#0B1426]' : 'bg-tertiary-container/90 text-white'
                      }`}>
                        {item.badge}
                      </span>
                    </div>
                  )}
                </div>

                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-[20px] font-bold text-white leading-tight font-poppins">{item.name}</h3>
                    <span className="text-primary font-bold text-[18px] font-poppins">${item.price.toFixed(2)}</span>
                  </div>
                  <p className="text-text-dim text-[13px] font-medium mb-6 line-clamp-2 leading-relaxed">{item.description}</p>
                  
                  <div className="mt-auto flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={item.isAvailable} 
                          onChange={() => item._id && toggleStock(item._id)}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-white/5 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-[#6b7280] after:border-white after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary/80 peer-checked:after:bg-white"></div>
                      </label>
                      <span className={`text-[10px] font-black uppercase tracking-widest ${item.isAvailable ? 'text-primary' : 'text-text-dim'}`}>
                        {item.isAvailable ? 'In Stock' : 'Out of Stock'}
                      </span>
                    </div>
                    
                    <div className="flex gap-2">
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleOrderClick(item)}
                        disabled={!item.isAvailable}
                        className="p-2.5 rounded-[12px] bg-primary/20 hover:bg-primary/40 transition-colors text-primary hover:text-white border border-primary/50 group/btn disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                        title={item.isAvailable ? 'Order this item' : 'Item unavailable'}
                      >
                        <ShoppingCart className="w-4.5 h-4.5 group-hover/btn:scale-110 transition-transform" />
                      </motion.button>
                      <button className="p-2.5 rounded-[12px] bg-white/5 hover:bg-white/10 transition-colors text-text-dim hover:text-white border border-white/5 group/btn">
                        <Eye className="w-4.5 h-4.5 group-hover/btn:scale-110 transition-transform" />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* Stats Overview */}
      <section className="mt-12 flex flex-wrap gap-4 pt-10 border-t border-white/5">
        {[
          { label: 'Active Items', value: '124', icon: CheckCircle2, color: 'text-primary', bg: 'bg-primary/20' },
          { label: 'Low Stock Alert', value: '12', icon: AlertCircle, color: 'text-error', bg: 'bg-error/20' },
          { label: 'Menu Performance', value: '+18.4%', icon: TrendingUp, color: 'text-primary/100', bg: 'bg-primary/20' },
        ].map((stat, i) => (
          <div key={i} className="px-8 py-5 rounded-[24px] bg-[#171f33] border border-white/5 flex items-center min-w-[280px] shadow-xl">
            <div className={`w-12 h-12 rounded-full ${stat.bg} flex items-center justify-center mr-5`}>
              <stat.icon className={`w-6 h-6 ${stat.color}`} />
            </div>
            <div>
              <p className="text-[10px] uppercase font-black text-text-dim tracking-[0.2em] mb-1 font-poppins">{stat.label}</p>
              <p className="text-[28px] font-black text-white font-poppins leading-none">{stat.value}</p>
            </div>
          </div>
        ))}
      </section>

      {/* Add to Cart Modal */}
      <AnimatePresence>
        {addToCartModalOpen && selectedItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setAddToCartModalOpen(false)}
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
                  Add to Cart
                </h2>
                <motion.button
                  whileHover={{ rotate: 90 }}
                  onClick={() => setAddToCartModalOpen(false)}
                  className="p-2 hover:bg-white/10 rounded-lg transition-all"
                >
                  <X size={24} className="text-gray-400" />
                </motion.button>
              </div>

              <div className="p-6 space-y-4">
                {/* Food Image */}
                {selectedItem.image && (
                  <div className="relative w-full bg-slate-900 rounded-lg overflow-hidden border border-cyan-500/20">
                    <img
                      src={selectedItem.image}
                      alt={selectedItem.name}
                      className="w-full h-40 object-cover"
                    />
                  </div>
                )}

                {/* Food Details */}
                <div>
                  <h3 className="text-lg font-bold text-white">{selectedItem.name}</h3>
                  <p className="text-sm text-gray-400 mt-1">{selectedItem.description}</p>
                  <div className="flex justify-between items-center mt-3">
                    <span className="text-2xl font-bold text-cyan-400">₹{selectedItem.price.toFixed(2)}</span>
                    <span className="text-xs bg-cyan-500/20 text-cyan-300 px-3 py-1 rounded-full">
                      {selectedItem.category}
                    </span>
                  </div>
                </div>

                {/* Quantity */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-300">Quantity</label>
                  <div className="flex items-center gap-3 bg-slate-800/50 p-3 rounded-lg border border-slate-700/50">
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setCartQuantity(Math.max(1, cartQuantity - 1))}
                      className="p-2 hover:bg-cyan-500/20 rounded-lg transition-all"
                    >
                      <Plus className="rotate-45" size={18} />
                    </motion.button>
                    <input
                      type="number"
                      min="1"
                      value={cartQuantity}
                      onChange={(e) => setCartQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                      className="flex-1 text-center text-xl font-bold text-white bg-slate-900/50 rounded px-2 py-1 border border-slate-600 focus:border-cyan-500/50 focus:outline-none"
                    />
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setCartQuantity(cartQuantity + 1)}
                      className="p-2 hover:bg-cyan-500/20 rounded-lg transition-all"
                    >
                      <Plus size={18} />
                    </motion.button>
                  </div>
                </div>

                {/* Summary */}
                <div className="p-3 bg-slate-800/30 rounded-lg border border-cyan-500/20">
                  <div className="flex justify-between text-gray-300 text-sm">
                    <span>Subtotal:</span>
                    <span>₹{(selectedItem.price * cartQuantity).toFixed(2)}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-4">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setAddToCartModalOpen(false)}
                    className="flex-1 px-4 py-2 bg-slate-700/50 hover:bg-slate-700 border border-slate-600 rounded-lg text-gray-300 font-semibold"
                  >
                    Cancel
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleAddToCart}
                    className="flex-1 px-4 py-2 bg-gradient-to-r from-cyan-500/50 to-emerald-500/50 hover:from-cyan-500/70 hover:to-emerald-500/70 border border-cyan-400/50 rounded-lg text-white font-bold shadow-lg flex items-center justify-center gap-2"
                  >
                    <ShoppingCart size={18} />
                    Add to Cart
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
