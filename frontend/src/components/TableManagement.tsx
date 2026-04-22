import React, { useState, useEffect } from 'react';
import { TableCard } from './TableCard';
import { OrderSidePanel } from './OrderSidePanel';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Edit2, Trash2, Users, AlertCircle, CheckCircle2 } from 'lucide-react';

interface Table {
  _id?: string;
  id: string;
  tableNumber?: number;
  capacity: number;
  status: 'available' | 'reserved' | 'occupied' | 'Available' | 'Occupied' | 'Reserved';
  currentOrderId?: string;
}

interface Reservation {
  tableId: string;
  date: string;
  status: 'Available' | 'Occupied' | 'Reserved';
}

interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

interface MenuItemData {
  id: string;
  name: string;
  price: number;
  image?: string;
}

export const TableManagement: React.FC = () => {
  const [tables, setTables] = useState<Table[]>([]);
  const [reservations, setReservations] = useState<Record<string, Reservation>>({});
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);
  const [orderStep, setOrderStep] = useState<'select-table' | 'select-food'>('select-table');
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [orders, setOrders] = useState<Record<string, OrderItem[]>>({});
  const [menu, setMenu] = useState<MenuItemData[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [editingTable, setEditingTable] = useState<Table | null>(null);
  const [newTableCapacity, setNewTableCapacity] = useState(4);
  const [blockedUsers, setBlockedUsers] = useState<string[]>([]);
  const [currentTableOrder, setCurrentTableOrder] = useState<any>(null);

  useEffect(() => {
    fetchTables();
    fetchMenu();
    const userRole = localStorage.getItem('userRole');
    setIsAdminMode(userRole === 'admin' || userRole === 'manager');
  }, []);

  const fetchTables = async () => {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch('http://localhost:5000/api/tables', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch tables');
      }

      const data: Table[] = await response.json();
      setTables(data);
      setLoading(false);
    } catch (err) {
      console.error('Failed to fetch tables:', err);
      // Create default tables if fetch fails
      const defaultTables: Table[] = [];
      for (let i = 1; i <= 12; i++) {
        defaultTables.push({
          id: String(i).padStart(2, '0'),
          capacity: 2 + Math.floor(i % 3) * 2,
          status: 'available',
        });
      }
      setTables(defaultTables);
      setLoading(false);
    }
  };

  const fetchMenu = async () => {
    try {
      // Fetch from backend or start with empty
      const defaultMenu: MenuItemData[] = [];
      setMenu(defaultMenu);
    } catch (err) {
      console.error('Failed to fetch menu:', err);
    }
  };

  const getTableStatusForDate = (table: Table): 'Available' | 'Occupied' | 'Reserved' => {
    // Normalize status from backend (lowercase) to component format (uppercase)
    const status = table.status?.toLowerCase() || 'available';
    
    // Map backend status to UI status
    if (status === 'reserved' || status === 'occupied') {
      return 'Occupied';
    }
    return 'Available';
  };

  const handleTableClick = (tableId: string) => {
    const table = tables.find(t => t.id === tableId || t.tableNumber?.toString() === tableId);
    if (!table) return;
    
    const status = getTableStatusForDate(table);
    setSelectedTableId(tableId);
    
    // If table is booked/occupied, show the current order
    if ((status === 'Occupied' || table.status?.toLowerCase() === 'occupied' || table.status?.toLowerCase() === 'reserved') && table.currentOrderId) {
      fetchTableOrder(table.currentOrderId);
      setOrderStep('select-table');
      setIsPanelOpen(true);
    } 
    // If table is available, allow placing new order
    else if (status === 'Available') {
      setCurrentTableOrder(null);
      setOrderStep('select-food');
      setIsPanelOpen(true);
    }
  };

  const fetchTableOrder = async (orderId: string) => {
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(`http://localhost:5000/api/orders/${orderId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch order');
      }
      
      const order = await response.json();
      setCurrentTableOrder(order);
    } catch (err) {
      console.error('Failed to fetch table order:', err);
      setCurrentTableOrder(null);
    }
  };

  const handleAddTable = () => {
    const newTableId = String(Math.max(...tables.map(t => parseInt(t.id) || 0)) + 1).padStart(2, '0');
    const newTable: Table = {
      id: newTableId,
      capacity: newTableCapacity,
      status: 'Available'
    };
    setTables([...tables, newTable]);
    setNewTableCapacity(4);
  };

  const handleEditTable = (table: Table) => {
    setEditingTable(table);
  };

  const handleUpdateTable = () => {
    if (!editingTable) return;
    setTables(tables.map(t => t.id === editingTable.id ? editingTable : t));
    setEditingTable(null);
  };

  const handleDeleteTable = (tableId: string) => {
    setTables(tables.filter(t => t.id !== tableId));
  };

  const handleBlockUser = (userId: string) => {
    setBlockedUsers([...blockedUsers, userId]);
  };

  const updateQuantity = (menuId: string, delta: number) => {
    if (!selectedTableId) return;

    setOrders(prev => {
      const currentItems = prev[selectedTableId] || [];
      const existingItem = currentItems.find(i => i.id === menuId);

      if (existingItem) {
        const newQuantity = existingItem.quantity + delta;
        if (newQuantity <= 0) {
          return {
            ...prev,
            [selectedTableId]: currentItems.filter(i => i.id !== menuId)
          };
        }
        return {
          ...prev,
          [selectedTableId]: currentItems.map(i => 
            i.id === menuId ? { ...i, quantity: newQuantity } : i
          )
        };
      } else if (delta > 0) {
        const menuItem = menu.find(m => m.id === menuId);
        if (!menuItem) return prev;
        return {
          ...prev,
          [selectedTableId]: [...currentItems, { ...menuItem, quantity: 1 }]
        };
      }
      return prev;
    });
  };

  const handlePlaceOrder = () => {
    if (!selectedTableId || !orders[selectedTableId]) return;
    
    // Create order for kitchen display system
    const orderId = String(Math.floor(Math.random() * 10000));
    const kitchenOrder = {
      id: orderId,
      table: selectedTableId,
      guests: 2, // Default, could be dynamic
      priority: 'Normal' as const,
      status: 'pending' as const,
      items: orders[selectedTableId].map(item => ({
        name: item.name,
        quantity: item.quantity,
      })),
      timeElapsed: 'just now',
      createdAt: new Date().toLocaleTimeString(),
    };

    // Add to kitchen display system
    if ((window as any).addKitchenOrder) {
      (window as any).addKitchenOrder(kitchenOrder);
    }

    // Mark table as Reserved (order is being prepared)
    const key = `${selectedTableId}-${selectedDate}`;
    setReservations(prev => ({
      ...prev,
      [key]: { tableId: selectedTableId, date: selectedDate, status: 'Reserved' }
    }));

    alert(`Order #${orderId} placed for Table ${selectedTableId}!`);
    setIsPanelOpen(false);
    setOrderStep('select-table');
    setSelectedTableId(null);
  };

  const handleDiscardOrder = () => {
    if (!selectedTableId) return;
    setOrders(prev => {
      const { [selectedTableId]: _, ...rest } = prev;
      return rest;
    });
    
    // Don't release table here - only released when order is completed or explicitly cancelled
    setIsPanelOpen(false);
    setOrderStep('select-table');
    setSelectedTableId(null);
  };

  const handleReserveTable = () => {
    // Mark table as Reserved without ordering
    if (!selectedTableId) return;
    const key = `${selectedTableId}-${selectedDate}`;
    setReservations(prev => ({
      ...prev,
      [key]: { tableId: selectedTableId, date: selectedDate, status: 'Reserved' }
    }));
    setSelectedTableId(null);
    setIsPanelOpen(false);
  };

  const activeOrdersForSelected = selectedTableId ? (orders[selectedTableId] || []) : [];

  if (loading) {
    return <div className="flex items-center justify-center h-screen">Loading...</div>;
  }

  return (
    <div className="flex h-screen bg-[#0B1426] p-6 gap-6 overflow-hidden">
      {/* Main Dining Floor */}
      <div className={`${isAdminMode ? 'w-[55%]' : 'w-[65%]'} flex flex-col h-full bg-[#111C34] rounded-[20px] p-8 overflow-hidden`}>
        <header className="flex justify-between items-end mb-10 shrink-0">
          <div>
            <h2 className="text-[32px] font-bold text-text-primary mb-2">
              {orderStep === 'select-table' ? 'Dining Floor' : `Table ${selectedTableId} - Order`}
            </h2>
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-status-available" />
                <p className="text-text-dim text-[12px] font-medium uppercase tracking-[0.1em]">
                  Select Date: 
                  <input 
                    type="date" 
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="ml-2 px-3 py-1 bg-white/5 border border-white/10 rounded text-text-primary text-[12px]"
                  />
                </p>
              </div>
            </div>
          </div>

          <div className="flex gap-6 items-center px-6 py-2 bg-white/[0.03] border border-white/5 rounded-full shrink-0">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-status-available" />
              <span className="text-[10px] font-bold text-text-secondary uppercase tracking-widest">Available</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-status-occupied" />
              <span className="text-[10px] font-bold text-text-secondary uppercase tracking-widest">Occupied</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-status-reserved" />
              <span className="text-[10px] font-bold text-text-secondary uppercase tracking-widest">Reserved</span>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto custom-scrollbar pr-4 -mr-4">
          <div className="grid grid-cols-4 gap-5 pb-10">
            <AnimatePresence>
              {tables.map((table) => {
                const status = getTableStatusForDate(table);
                return (
                  <div key={table.id} className="flex justify-center">
                    <TableCard
                      {...table}
                      status={status}
                      isActive={selectedTableId === table.id}
                      onClick={() => handleTableClick(table.id)}
                    />
                  </div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Right Panel */}
      <div className="w-[35%] h-full flex flex-col gap-4">
        {/* Order Panel */}
        <div className="flex-1">
          <OrderSidePanel
            tableId={selectedTableId}
            isOpen={isPanelOpen}
            onClose={() => {
              setIsPanelOpen(false);
              setOrderStep('select-table');
              setSelectedTableId(null);
              setCurrentTableOrder(null);
            }}
            items={activeOrdersForSelected}
            onUpdateQuantity={updateQuantity}
            onPlaceOrder={handlePlaceOrder}
            onDiscardOrder={handleDiscardOrder}
            availableMenu={menu}
            onReserveTable={handleReserveTable}
            currentTableOrder={currentTableOrder}
          />
        </div>

        {/* Admin Panel */}
        {isAdminMode && (
          <div className="bg-[#111C34] rounded-[20px] p-6 h-[40%] overflow-y-auto custom-scrollbar border border-white/5">
            <h3 className="text-[18px] font-bold text-text-primary mb-4 flex items-center gap-2">
              <AlertCircle size={18} />
              Admin Panel
            </h3>

            {/* Add Table */}
            <div className="mb-6 pb-6 border-b border-white/10">
              <label className="text-[12px] text-text-secondary font-bold uppercase mb-2 block">Add New Table</label>
              <div className="flex gap-2">
                <input 
                  type="number" 
                  value={newTableCapacity}
                  onChange={(e) => setNewTableCapacity(parseInt(e.target.value))}
                  min="1"
                  max="12"
                  className="flex-1 px-3 py-2 bg-white/5 border border-white/10 rounded text-text-primary text-[12px]"
                  placeholder="Capacity"
                />
                <button 
                  onClick={handleAddTable}
                  className="px-4 py-2 bg-primary text-[#0B1426] rounded font-bold text-[12px] flex items-center gap-1 hover:bg-primary/90"
                >
                  <Plus size={14} />
                  Add
                </button>
              </div>
            </div>

            {/* Manage Tables */}
            <div className="mb-6">
              <label className="text-[12px] text-text-secondary font-bold uppercase mb-2 block">manage tables</label>
              <div className="space-y-2 max-h-32 overflow-y-auto">
                {tables.map(table => (
                  <div key={table.id} className="flex items-center justify-between p-2 bg-white/[0.02] rounded border border-white/5">
                    <span className="text-text-primary text-[12px]">Table {table.id} ({table.capacity})</span>
                    <div className="flex gap-1">
                      <button 
                        onClick={() => handleEditTable(table)}
                        className="p-1 hover:bg-white/10 rounded"
                      >
                        <Edit2 size={12} className="text-text-dim" />
                      </button>
                      <button 
                        onClick={() => handleDeleteTable(table.id)}
                        className="p-1 hover:bg-red-500/20 rounded"
                      >
                        <Trash2 size={12} className="text-red-400" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Blocked Users */}
            {blockedUsers.length > 0 && (
              <div>
                <label className="text-[12px] text-text-secondary font-bold uppercase mb-2 block">Blocked Users</label>
                <div className="space-y-1 text-[12px] text-text-dim">
                  {blockedUsers.map(user => (
                    <div key={user} className="flex justify-between items-center p-1 bg-red-500/10 rounded">
                      <span>{user}</span>
                      <button className="text-[10px] text-red-400 hover:text-red-300">unblock</button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
