"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Bell, Search, Menu, User, Settings, LogOut } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { signOut } from 'firebase/auth';
import { auth } from '@/app/lib/firebase';
import { useRouter } from 'next/navigation';
import { useDebounce } from '@/app/hooks/useDebounce';
import { useLanguage } from '@/app/context/LanguageContext';
import { Globe, Check } from 'lucide-react';

interface NavbarProps {
  onMenuClick: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onMenuClick }) => {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLangOpen, setIsLangOpen] = useState(false);
  const debouncedSearch = useDebounce(searchQuery, 500);
  const router = useRouter();
  const { language, setLanguage } = useLanguage();

  const handleMenuClick = () => {
    setIsMobileMenuOpen(prev => !prev);
    onMenuClick();
  };

  useEffect(() => {
    if (debouncedSearch) {
        // Here you would integrate with your global search context or API
    }
  }, [debouncedSearch]);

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
          onClick={handleMenuClick} 
          aria-label={isMobileMenuOpen ? "Close sidebar menu" : "Open sidebar menu"}
          aria-expanded={isMobileMenuOpen}
          aria-controls="sidebar-nav"
          className="lg:hidden p-2 -ml-2 mr-4 text-slate-600 rounded-xl hover:bg-slate-100 transition-colors focus:ring-2 focus:ring-indigo-500 focus:outline-none"
        >
          <Menu className="w-6 h-6" aria-hidden="true" />
        </button>
        
        <div className="hidden sm:flex max-w-md w-full relative">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
            <Search className="h-5 w-5" />
          </div>
          <input
            type="text"
            id="navbar-search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="block w-full pl-11 pr-4 py-2.5 border-none rounded-2xl bg-slate-100/50 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:bg-white text-sm transition-all duration-300 shadow-inner"
            placeholder="Search election updates..."
            aria-label="Search election updates"
          />
        </div>
      </div>
      
      <div className="flex items-center space-x-4">
        <Link href="/notifications">
          <motion.button 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="p-3 text-slate-600 hover:text-indigo-600 bg-slate-100/80 rounded-2xl relative transition-all focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            aria-label="View notifications"
          >
            <span className="absolute top-2.5 right-2.5 block h-2.5 w-2.5 rounded-full bg-rose-500 ring-2 ring-white animate-pulse" aria-hidden="true" />
            <Bell className="h-5 w-5" aria-hidden="true" />
          </motion.button>
        </Link>

        {/* Language Switcher */}
        <div className="relative">
          <motion.button 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsLangOpen(!isLangOpen)}
            aria-expanded={isLangOpen}
            aria-haspopup="true"
            aria-label="Change language"
            className="p-3 text-slate-600 hover:text-indigo-600 bg-slate-100/80 rounded-2xl transition-all focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          >
            <Globe className="h-5 w-5" aria-hidden="true" />
          </motion.button>

          <AnimatePresence>
            {isLangOpen && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="absolute right-0 mt-3 w-40 glass-card rounded-3xl p-2 z-50 overflow-hidden shadow-xl shadow-slate-200/50"
                role="menu"
              >
                {(['English', 'Spanish', 'Hindi'] as const).map((lang) => (
                  <button
                    key={lang}
                    onClick={() => {
                      setLanguage(lang);
                      setIsLangOpen(false);
                    }}
                    className={`w-full flex items-center justify-between p-3 rounded-2xl text-sm font-medium transition-colors focus:outline-none ${
                      language === lang ? 'bg-indigo-50 text-indigo-600' : 'text-slate-600 hover:bg-slate-50'
                    }`}
                    role="menuitem"
                  >
                    <span>{lang}</span>
                    {language === lang && <Check className="w-4 h-4" />}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="relative">
          <motion.button 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsProfileOpen(!isProfileOpen)}
            aria-expanded={isProfileOpen}
            aria-haspopup="true"
            aria-label="Open user menu"
            className="flex items-center space-x-3 p-1 pr-4 bg-slate-100/80 rounded-2xl border border-slate-200 transition-all"
          >
            <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center text-white font-bold text-sm shadow-md" aria-hidden="true">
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
                className="absolute right-0 mt-3 w-56 glass-card rounded-3xl p-2 z-50 overflow-hidden shadow-xl shadow-slate-200/50"
                role="menu"
                aria-orientation="vertical"
              >
                <div className="p-3 border-b border-slate-100 mb-1" role="presentation">
                  <p className="text-xs font-bold text-slate-600 uppercase tracking-widest">Account</p>
                </div>
                <Link href="/profile" className="w-full flex items-center space-x-3 p-3 rounded-2xl text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors focus:ring-2 focus:ring-indigo-500 focus:outline-none" role="menuitem">
                  <User className="w-4 h-4" aria-hidden="true" />
                  <span>Profile Settings</span>
                </Link>
                <Link href="/profile" className="w-full flex items-center space-x-3 p-3 rounded-2xl text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors focus:ring-2 focus:ring-indigo-500 focus:outline-none" role="menuitem">
                  <Settings className="w-4 h-4" aria-hidden="true" />
                  <span>Preferences</span>
                </Link>
                <button 
                  onClick={handleLogout}
                  className="w-full flex items-center space-x-3 p-3 rounded-2xl text-sm font-medium text-rose-600 hover:bg-rose-50 transition-colors focus:ring-2 focus:ring-rose-500 focus:outline-none"
                  role="menuitem"
                >
                  <LogOut className="w-4 h-4" aria-hidden="true" />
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
