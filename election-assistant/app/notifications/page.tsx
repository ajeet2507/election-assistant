"use client";

import React, { useState, useEffect } from 'react';
import { Sidebar } from '../components/Sidebar';
import { Navbar } from '../components/Navbar';
import { NotificationTabs } from '../components/NotificationTabs';
import { db } from '../lib/firebase';
import { 
  collection, 
  onSnapshot, 
  query, 
  orderBy, 
  updateDoc, 
  doc,
  Timestamp 
} from 'firebase/firestore';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Info, AlertTriangle, MapPin, CheckCircle2, MoreVertical } from 'lucide-react';
import { ProtectedRoute } from "@/app/components/ProtectedRoute";

interface Notification {
  id: string;
  title: string;
  description: string;
  type: string;
  isRead: boolean;
  time: string;
  isImportant?: boolean;
}

export default function NotificationsPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('all');
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, "notifications"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetched = snapshot.docs.map(doc => {
        const data = doc.data();
        const createdAt = data.createdAt as Timestamp;
        let timeStr = "Recently";
        if (createdAt) {
          const date = createdAt.toDate();
          timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ", " + date.toLocaleDateString([], { month: 'short', day: 'numeric' });
        }
        return {
          id: doc.id,
          title: data.title,
          description: data.description,
          type: data.type || 'info',
          isRead: data.isRead,
          time: timeStr,
          isImportant: data.type === 'alert' || data.type === 'important'
        };
      });
      setNotifications(fetched);
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const filteredNotifications = notifications.filter(n => {
    if (activeTab === 'unread') return !n.isRead;
    if (activeTab === 'important') return n.isImportant;
    return true;
  });

  const markAsRead = async (id: string) => {
    const docRef = doc(db, "notifications", id);
    await updateDoc(docRef, { isRead: true });
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'alert': return <AlertTriangle className="text-rose-500" />;
      case 'booth': return <MapPin className="text-indigo-500" />;
      case 'success': return <CheckCircle2 className="text-emerald-500" />;
      default: return <Info className="text-blue-500" />;
    }
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-slate-50 flex font-sans overflow-hidden">
        <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />
        
        <div className="flex-1 flex flex-col lg:pl-72 h-screen relative z-10 transition-all duration-300">
          <header>
            <Navbar onMenuClick={() => setSidebarOpen(true)} />
          </header>
          
          <main className="flex-1 overflow-y-auto p-6 lg:p-10 relative">
            <div className="max-w-4xl mx-auto">
              
              {/* Header */}
              <div className="mb-10 space-y-6">
                <div>
                  <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Notifications</h1>
                  <p className="mt-2 text-lg text-slate-600 font-medium">Manage your election alerts and personal updates.</p>
                </div>
                
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-3 rounded-[2rem] border border-slate-100 shadow-sm">
                  <NotificationTabs 
                    activeTab={activeTab} 
                    setActiveTab={setActiveTab} 
                    unreadCount={unreadCount} 
                  />
                  <button className="text-sm font-bold text-indigo-600 hover:text-indigo-700 px-6 py-2 rounded-xl hover:bg-indigo-50 transition-all">
                    Mark all as read
                  </button>
                </div>
              </div>

              {/* List */}
              <div className="space-y-4">
                <AnimatePresence mode="popLayout">
                  {isLoading ? (
                    <div className="flex justify-center py-20">
                      <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                  ) : filteredNotifications.length > 0 ? (
                    filteredNotifications.map((notif, idx) => (
                      <motion.div
                        layout
                        key={notif.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ delay: idx * 0.05 }}
                        onClick={() => markAsRead(notif.id)}
                        className={`group relative glass-card p-6 rounded-[2.5rem] cursor-pointer transition-all duration-300 ${
                          !notif.isRead ? 'border-indigo-100 shadow-xl shadow-indigo-50 bg-white' : 'opacity-70 grayscale-[0.5]'
                        }`}
                      >
                        <div className="flex items-start space-x-6">
                          <div className={`flex-shrink-0 p-4 rounded-2xl ${
                            !notif.isRead ? 'bg-indigo-50' : 'bg-slate-100'
                          }`}>
                            {getTypeIcon(notif.type)}
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-1">
                              <h3 className={`text-lg font-bold truncate ${!notif.isRead ? 'text-slate-900' : 'text-slate-600'}`}>
                                {notif.title}
                              </h3>
                              <span className="text-xs font-bold text-slate-600 uppercase tracking-widest">{notif.time}</span>
                            </div>
                            <p className="text-slate-600 font-medium leading-relaxed line-clamp-2">
                              {notif.description}
                            </p>
                          </div>

                          <div className="flex-shrink-0 flex items-center space-x-2">
                            <button className="p-2 text-slate-300 hover:text-slate-500 hover:bg-slate-50 rounded-xl transition-all">
                              <MoreVertical size={20} />
                            </button>
                          </div>
                        </div>
                        
                        {!notif.isRead && (
                          <div className="absolute top-6 right-6 w-2.5 h-2.5 bg-indigo-600 rounded-full ring-4 ring-indigo-50 animate-pulse" />
                        )}
                      </motion.div>
                    ))
                  ) : (
                    <div className="py-32 text-center space-y-6 glass-card rounded-[3rem]">
                      <div className="w-24 h-24 bg-slate-50 rounded-[2rem] mx-auto flex items-center justify-center text-slate-300">
                        <Bell size={48} />
                      </div>
                      <div>
                        <h2 className="text-2xl font-extrabold text-slate-900">Quiet for now</h2>
                        <p className="text-slate-600 font-medium mt-2">We&apos;ll notify you when there are new updates.</p>
                      </div>
                    </div>
                  )}
                </AnimatePresence>
              </div>

            </div>
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
