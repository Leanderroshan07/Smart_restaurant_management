import React from 'react';
import { 
  LayoutDashboard, 
  Table2, 
  ClipboardList, 
  UtensilsCrossed, 
  CreditCard, 
  BarChart3, 
  Settings,
  ChefHat
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, onTabChange }) => {
  const { user } = useAuth();
  
  const allMenuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'tables', label: 'Tables', icon: Table2 },
    { id: 'orders', label: 'Orders', icon: ClipboardList },
    { id: 'menu', label: 'Menu', icon: UtensilsCrossed },
    { id: 'billing', label: 'Billing', icon: CreditCard },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  ];

  // Filter menu items based on user role
  const menuItems = user?.role === 'user' 
    ? allMenuItems.filter(item => item.id === 'menu' || item.id === 'billing')
    : allMenuItems;

  return (
    <motion.aside 
      initial={{ x: -100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-col h-[calc(100vh-2rem)] w-64 fixed left-4 top-4 bg-[#111C34] rounded-[20px] shadow-2xl z-50 py-8 overflow-hidden border border-white/5"
    >
      <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent pointer-events-none" />
      
      {/* Logo */}
      <div className="px-6 mb-10 flex items-center gap-3 relative">
        <div className="w-12 h-12 bg-primary/20 rounded-[14px] flex items-center justify-center border border-primary/20 shadow-lg shadow-primary/10 group">
          <ChefHat className="text-primary w-6 h-6 group-hover:scale-110 transition-transform duration-500" />
        </div>
        <div>
          <div className="text-lg font-bold tracking-tight text-text-primary leading-tight font-poppins">The Culinary</div>
          <div className="text-lg font-bold tracking-tight text-text-primary leading-tight font-poppins">Architect</div>
          <div className="text-[8px] uppercase tracking-[0.2em] text-primary font-bold opacity-80 mt-0.5 font-poppins">Premium Management</div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 space-y-2 relative">
        {menuItems.map((item, index) => (
          <motion.button
            key={item.id}
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.1 + index * 0.05 }}
            onClick={() => onTabChange(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-[14px] transition-all duration-300 group relative overflow-hidden ${
              activeTab === item.id
                ? 'text-white'
                : 'text-text-dim hover:text-text-primary'
            }`}
          >
            {activeTab === item.id && (
              <motion.div 
                layoutId="activeTab"
                className="absolute inset-0 bg-primary/10 border border-primary/20 rounded-[14px]"
                transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
              />
            )}
            
            <item.icon className={`w-5 h-5 relative z-10 transition-transform duration-300 group-hover:scale-110 ${
              activeTab === item.id ? 'text-primary' : 'text-text-dim group-hover:text-text-secondary'
            }`} />
            
            <span className="text-[14px] font-medium tracking-wide relative z-10 font-poppins">{item.label}</span>
            
            {activeTab === item.id && (
              <motion.div 
                layoutId="activeTabDot"
                className="absolute right-4 w-1.5 h-1.5 bg-primary rounded-full shadow-[0_0_10px_rgba(34,197,94,0.6)]"
              />
            )}
          </motion.button>
        ))}
      </nav>

      {/* Settings */}
      <div className="px-3 mt-auto relative">
        <button className="w-full h-[48px] flex items-center gap-3 px-4 rounded-[14px] transition-all duration-300 text-text-dim hover:text-text-primary group hover:bg-white/5 font-poppins">
          <Settings className="w-5 h-5 group-hover:rotate-45 transition-transform duration-700" />
          <span className="text-[14px] font-medium tracking-wide">Settings</span>
        </button>
      </div>
    </motion.aside>
  );
};
