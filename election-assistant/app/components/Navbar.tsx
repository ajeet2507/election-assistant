"use client";

import React from 'react';
import Link from 'next/link';
import { Bell, Search, Menu, User, Settings, LogOut } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { signOut } from 'firebase/auth';
import { auth } from '@/app/lib/firebase';
import { useRouter } from 'next/navigation';

interface NavbarProps {
  onMenuClick: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onMenuClick }) => {
  const [isProfileOpen, setIsProfileOpen] = React.useState(false);
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.push('/login');
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return (
    <nav className="sticky top-0 z-40 glass-nav h-20 px-6 flex items-center justify-between">
      <div className="flex items-center flex-1">
        <button 
          onClick={onMenuClick} 
          className="lg:hidden p-2 -ml-2 mr-4 text-slate-600 rounded-xl hover:bg-slate-100 transition-colors"
        >
          <Menu className="w-6 h-6" />
        </button>
        
        <div className="hidden sm:flex max-w-md w-full relative">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
            <Search className="h-5 w-5" />
          </div>
          <input
            type="text"
            className="block w-full pl-11 pr-4 py-2.5 border-none rounded-2xl bg-slate-100/50 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:bg-white text-sm transition-all duration-300 shadow-inner"
            placeholder="Search election updates..."
          />
        </div>
      </div>
      
      <div className="flex items-center space-x-4">
        <Link href="/notifications">
          <motion.button 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="p-3 text-slate-500 hover:text-indigo-600 bg-slate-100/80 rounded-2xl relative transition-all"
          >
            <span className="absolute top-2.5 right-2.5 block h-2.5 w-2.5 rounded-full bg-rose-500 ring-2 ring-white animate-pulse" />
            <Bell className="h-5 w-5" />
          </motion.button>
        </Link>

        <div className="relative">
          <motion.button 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsProfileOpen(!isProfileOpen)}
            className="flex items-center space-x-3 p-1 pr-4 bg-slate-100/80 rounded-2xl border border-slate-200 transition-all"
          >
            <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center text-white font-bold text-sm shadow-md">
              A
            </div>
            <span className="hidden md:block text-sm font-semibold text-slate-700">Ajeet Kumar</span>
          </motion.button>

          <AnimatePresence>
            {isProfileOpen && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="absolute right-0 mt-3 w-56 glass-card rounded-3xl p-2 z-50 overflow-hidden"
              >
                <div className="p-3 border-b border-slate-100 mb-1">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Account</p>
                </div>
                <button className="w-full flex items-center space-x-3 p-3 rounded-2xl text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors">
                  <User className="w-4 h-4" />
                  <span>Profile Settings</span>
                </button>
                <button className="w-full flex items-center space-x-3 p-3 rounded-2xl text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors">
                  <Settings className="w-4 h-4" />
                  <span>Preferences</span>
                </button>
                <button 
                  onClick={handleLogout}
                  className="w-full flex items-center space-x-3 p-3 rounded-2xl text-sm font-medium text-rose-600 hover:bg-rose-50 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </nav>
  );
};
