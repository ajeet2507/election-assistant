"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  MessageSquare, 
  MapPin, 
  Bell, 
  History, 
  X,
  Vote,
  ShieldCheck,
  ChevronRight,
  LogOut
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { signOut } from 'firebase/auth';
import { auth } from '@/app/lib/firebase';
import { useRouter } from 'next/navigation';

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, setIsOpen }) => {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.push('/login');
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
    { name: 'AI Assistant', icon: MessageSquare, path: '/chat' },
    { name: 'Map Locator', icon: MapPin, path: '/map' },
    { name: 'Election Timeline', icon: History, path: '/timeline' },
    { name: 'Notifications', icon: Bell, path: '/notifications' },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar Panel */}
      <aside
        id="sidebar-nav"
        role="navigation"
        aria-label="Main sidebar navigation"
        className={`
        fixed inset-y-0 left-0 w-72 bg-white border-r border-slate-100 z-50 transform transition-transform duration-500 ease-[cubic-bezier(0.33,1,0.68,1)]
        ${isOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0
      `}>
        <div className="h-full flex flex-col p-6">
          {/* Logo */}
          <div className="flex items-center justify-between mb-10 px-2">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 bg-indigo-600 rounded-2xl shadow-lg shadow-indigo-200">
                <Vote className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-slate-900 tracking-tight">VoteSmart</span>
            </div>
            <button 
              onClick={() => setIsOpen(false)} 
              className="lg:hidden p-2 text-slate-400 hover:text-slate-600 focus:ring-2 focus:ring-indigo-500 focus:outline-none rounded-xl"
              aria-label="Close sidebar menu"
            >
              <X className="w-6 h-6" aria-hidden="true" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-2" aria-label="Main navigation">
            {menuItems.map((item) => {
              const isActive = pathname === item.path;
              return (
                <Link 
                  key={item.name} 
                  href={item.path}
                  onClick={() => setIsOpen(false)}
                  className="block focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded-2xl"
                  aria-current={isActive ? 'page' : undefined}
                >
                  <motion.div
                    whileHover={{ x: 5 }}
                    className={`
                      flex items-center justify-between p-4 rounded-2xl transition-all duration-300 group
                      ${isActive 
                        ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-200' 
                        : 'text-slate-600 hover:bg-slate-50 hover:text-indigo-600'}
                    `}
                  >
                    <div className="flex items-center space-x-4">
                      <item.icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-indigo-600'}`} aria-hidden="true" />
                      <span className="font-semibold">{item.name}</span>
                    </div>
                    {isActive && (
                      <motion.div layoutId="active-indicator" aria-hidden="true">
                        <ChevronRight className="w-4 h-4" />
                      </motion.div>
                    )}
                  </motion.div>
                </Link>
              );
            })}
            
            {/* Logout Button */}
            <button
              onClick={handleLogout}
              className="w-full flex items-center space-x-4 p-4 mt-4 rounded-2xl text-rose-600 hover:bg-rose-50 transition-all duration-300 group focus:outline-none focus:ring-2 focus:ring-rose-500"
              aria-label="Log out of application"
            >
              <LogOut className="w-5 h-5" aria-hidden="true" />
              <span className="font-semibold">Logout</span>
            </button>
          </nav>

          {/* Bottom Card */}
          <div className="mt-auto p-6 rounded-[2rem] bg-slate-900 text-white relative overflow-hidden group">
            <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-indigo-500 rounded-full blur-2xl opacity-20 group-hover:scale-150 transition-transform duration-700" />
            <div className="relative z-10">
              <div className="p-2 bg-white/10 rounded-xl w-fit mb-4">
                <ShieldCheck className="w-5 h-5 text-indigo-400" />
              </div>
              <h3 className="font-bold mb-1">Voter ID Verified</h3>
              <p className="text-xs text-slate-400 font-medium">You are eligible to vote in the upcoming general election.</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
