import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FoodCard } from './FoodCard';
import { X, Plus, Minus } from 'lucide-react';

interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

interface OrderSidePanelProps {
  tableId: string | null;
  isOpen: boolean;
  onClose: () => void;
  items: OrderItem[];
  onUpdateQuantity: (id: string, delta: number) => void;
  onPlaceOrder: () => void;
  onDiscardOrder: () => void;
  availableMenu: { id: string, name: string, price: number, image?: string }[];
  onReserveTable?: () => void;
  currentTableOrder?: any; // Order object for booked tables
}

export const OrderSidePanel: React.FC<OrderSidePanelProps> = ({
  tableId,
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onPlaceOrder,
  onDiscardOrder,
  availableMenu,
  onReserveTable,
  currentTableOrder
}) => {
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const isShowingExistingOrder = !!currentTableOrder;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 lg:hidden"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="fixed right-0 top-0 h-screen w-full sm:w-[400px] lg:w-[450px] bg-[#1a1f2e] border-l border-white/5 z-50 flex flex-col p-6 shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <header className="flex justify-between items-center mb-10 shrink-0">
              <div>
                <h3 className="text-[20px] font-bold text-white font-poppins">Table {tableId}</h3>
                <p className="text-[12px] text-primary font-bold font-poppins">
                  {isShowingExistingOrder ? `Order #${currentTableOrder.orderNumber}` : 'New Order'}
                </p>
              </div>
              <button 
                onClick={onClose}
                className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-white/20 transition-all shadow-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </header>

            {/* Content Area */}
            {isShowingExistingOrder ? (
              /* Show Existing Order */
              <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
                <div className="mb-4">
                  <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-[#6b7280] mb-2 font-poppins">Customer</h4>
                  <div className="bg-[#0f1724] rounded-lg p-3 border border-white/5 mb-4">
                    <div className="text-white font-bold">{currentTableOrder.customer?.name || 'Guest'}</div>
                    <div className="text-xs text-white/60">{currentTableOrder.customer?.email || currentTableOrder.telegramUserId || ''}</div>
                    {currentTableOrder.customer?.phone && <div className="text-xs text-white/60">{currentTableOrder.customer.phone}</div>}
                  </div>
                </div>
                
                <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-[#6b7280] mb-5 font-poppins">Order Items</h4>
                <div className="flex flex-col gap-3 mb-8">
                  {currentTableOrder.items && currentTableOrder.items.map((item: any, idx: number) => (
                    <div key={`${item.id || item.menuItemId || item.name || 'order-item'}-${idx}`} className="bg-[#111726] rounded-[24px] p-4 border border-white/5">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-[12px] font-bold text-white font-poppins">{item.name}</span>
                        <span className="text-[11px] font-bold text-white/70 font-poppins">₹{item.price}</span>
                      </div>
                      <div className="text-[12px] text-white/60">Qty: {item.quantity}</div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              /* Show Order Placement UI */
              <div className="flex-1 overflow-y-auto grid grid-cols-2 gap-6 pr-2 custom-scrollbar">
              
              {/* Left Column: Quick Add */}
              <div>
                <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-[#6b7280] mb-5 font-poppins">Quick Add</h4>
                <div className="flex flex-col gap-4">
                  {availableMenu.map((item, idx) => (
                    <FoodCard
                      key={`${item.id || item.name || 'menu-item'}-${idx}`}
                      {...item}
                      image={item.image || ''}
                      onAdd={() => onUpdateQuantity(item.id, 1)}
                    />
                  ))}
                </div>
              </div>

              {/* Right Column: Current Order */}
              <div>
                <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-[#6b7280] mb-5 font-poppins">Current Order</h4>
                <div className="flex flex-col gap-3">
                  {items.map((item, idx) => (
                    <div key={`${item.id || item.name || 'cart-item'}-${idx}`} className="bg-[#111726] rounded-[24px] p-4 flex flex-col gap-3 border border-white/5">
                      <div className="flex justify-between items-center">
                        <span className="text-[12px] font-bold text-white font-poppins truncate max-w-[80px]">{item.name}</span>
                        <span className="text-[11px] font-bold text-white/70 font-poppins">${item.price.toFixed(2)}</span>
                      </div>
                      <div className="flex items-center gap-2 bg-white/5 p-1 rounded-[12px] w-fit">
                        <button
                          onClick={() => onUpdateQuantity(item.id, -1)}
                          className="w-6 h-6 rounded-[8px] flex items-center justify-center text-[#6b7280] hover:text-white transition-colors"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-[12px] font-bold w-6 text-center text-white">{item.quantity.toString().padStart(2, '0')}</span>
                        <button
                          onClick={() => onUpdateQuantity(item.id, 1)}
                          className="w-6 h-6 rounded-[8px] flex items-center justify-center text-[#6b7280] hover:text-white transition-colors"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
            )}

            {/* Footer */}
            <div className="mt-8 bg-[#252c3d] rounded-[32px] p-8 -mx-2 mb-2 flex flex-col gap-6 shadow-xl border border-white/5">
              <div className="flex justify-between items-center">
                <span className="text-[14px] text-white/50 font-medium font-poppins">Order Total</span>
                <span className="text-[28px] font-bold text-[#22C55E] font-poppins">₹{isShowingExistingOrder ? currentTableOrder.totalAmount?.toFixed(2) : total.toFixed(2)}</span>
              </div>

              {isShowingExistingOrder ? (
                /* Show existing order status */
                <div className="flex flex-col gap-3">
                  <div className="text-[12px] text-white/70">
                    <span className="font-bold">Status:</span> <span className="text-cyan-400 uppercase">{currentTableOrder.status}</span>
                  </div>
                  <button 
                    onClick={onClose}
                    className="w-full h-[56px] bg-[#3B82F6] text-white font-black rounded-[24px] shadow-[0_0_30px_rgba(59,130,246,0.3)] flex items-center justify-center uppercase tracking-[0.1em] font-poppins text-[14px]"
                  >
                    Close
                  </button>
                </div>
              ) : (
                /* Show order placement buttons */
                <>
                  <div className="flex gap-4">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={onPlaceOrder}
                      className="flex-1 h-[56px] bg-[#22C55E] text-[#0B1426] font-black rounded-[24px] shadow-[0_0_30px_rgba(34,197,94,0.3)] flex items-center justify-center uppercase tracking-[0.1em] font-poppins text-[14px]"
                    >
                      PLACE ORDER
                    </motion.button>
                    
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={onReserveTable}
                      className="flex-1 h-[56px] bg-[#3B82F6] text-white font-black rounded-[24px] shadow-[0_0_30px_rgba(59,130,246,0.3)] flex items-center justify-center uppercase tracking-[0.1em] font-poppins text-[14px]"
                    >
                      RESERVE ONLY
                    </motion.button>
                  </div>
                  
                  <button 
                    onClick={onDiscardOrder}
                    className="text-center text-[10px] text-white/30 hover:text-white/60 font-bold uppercase tracking-[0.2em] font-poppins transition-colors"
                  >
                    Discard Order
                  </button>
                </>
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
