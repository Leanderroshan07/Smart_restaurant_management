import React, { useState } from 'react';
import { Search, Bell, ChevronDown, LogOut } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';

export const TopBar: React.FC = () => {
  const { user, logout } = useAuth();
  const [showLogout, setShowLogout] = useState(false);

  const roleEmoji = {
    user: '👤',
    manager: '👨‍💼',
    admin: '👑',
  };

  return (
    <motion.header 
      initial={{ y: -50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className="flex items-center justify-between px-8 z-40 fixed top-4 right-4 w-[calc(100%-19rem)] h-16 bg-[#111C34] rounded-[20px] shadow-2xl border border-white/5"
    >
      {/* Search Bar */}
      <div className="flex items-center bg-white/5 rounded-[12px] px-4 py-2 w-96 border border-white/5 group focus-within:border-primary/30 transition-all duration-300">
        <Search className="text-text-dim w-4 h-4 group-focus-within:text-primary transition-colors" />
        <input
          className="bg-transparent border-none focus:ring-0 text-[14px] text-text-primary w-full placeholder:text-text-dim outline-none ml-2 font-poppins"
          placeholder="Search tables or reservations..."
          type="text"
        />
        <div className="flex gap-1">
          <kbd className="hidden sm:inline-flex h-5 items-center gap-1 rounded border border-white/10 bg-white/5 px-1.5 font-mono text-[10px] font-medium text-text-dim opacity-100">
            <span className="text-xs">⌘</span>K
          </kbd>
        </div>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-4">
        {/* Notifications */}
        <button className="relative p-2 rounded-[12px] hover:bg-white/5 transition-all group">
          <Bell className="text-text-dim w-5 h-5 group-hover:text-primary transition-colors" />
          <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-primary rounded-full ring-4 ring-[#0B1426]/50 animate-pulse"></span>
        </button>

        <div className="h-8 w-[1px] bg-white/10 mx-2" />

        {/* User Profile with Logout Menu */}
        <div className="relative">
          <button 
            onClick={() => setShowLogout(!showLogout)}
            className="flex items-center gap-3 p-1.5 rounded-[12px] hover:bg-white/5 transition-all group"
          >
            <div className="text-right hidden sm:block">
              <p className="text-[12px] font-bold text-text-primary group-hover:text-primary transition-colors font-poppins">
                {user?.name || 'User'}
              </p>
              <p className="text-[10px] text-primary/70 font-bold uppercase tracking-wider font-poppins text-right">
                {roleEmoji[user?.role as keyof typeof roleEmoji]} {user?.role}
              </p>
            </div>
            <div className="relative">
              <div className="w-10 h-10 rounded-[10px] bg-gradient-to-br from-cyan-400 to-emerald-400 flex items-center justify-center border border-white/10 group-hover:border-primary/30 transition-all font-bold text-cyan-900">
                {user?.name?.charAt(0).toUpperCase() || 'U'}
              </div>
              <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-primary border-2 border-[#0B1426] rounded-full" />
            </div>
            <ChevronDown className="text-text-dim w-4 h-4 group-hover:text-primary transition-colors" />
          </button>

          {/* Logout Menu */}
          {showLogout && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute top-full right-0 mt-2 w-48 bg-[#111C34] rounded-lg border border-white/10 shadow-lg"
            >
              <button
                onClick={() => {
                  logout();
                  setShowLogout(false);
                }}
                className="w-full flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-red-500/10 transition-all rounded-lg first:rounded-t-lg"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </motion.div>
          )}
        </div>
      </div>
    </motion.header>
  );
};
