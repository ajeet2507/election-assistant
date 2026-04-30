"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Sidebar } from '../components/Sidebar';
import { Navbar } from '../components/Navbar';
import { DashboardCard } from '../components/DashboardCard';
import { Button } from '../components/Button';
import { ProtectedRoute } from "@/app/components/ProtectedRoute";
import { 
  Sparkles, 
  MapPin, 
  Calendar, 
  CheckCircle2, 
  ArrowRight,
  TrendingUp,
  MessageSquare,
  Zap,
  ChevronRight
} from 'lucide-react';
import { motion } from 'framer-motion';
import { db } from '../lib/firebase';
import { 
  collection, 
  query, 
  orderBy, 
  limit, 
  onSnapshot,
  Timestamp 
} from 'firebase/firestore';

interface Notification {
  id: string;
  title: string;
  date: string;
  urgent?: boolean;
}

export default function DashboardPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [recentUpdates, setRecentUpdates] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, "notifications"), orderBy("createdAt", "desc"), limit(3));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const updates = snapshot.docs.map(doc => {
        const data = doc.data();
        const createdAt = data.createdAt as Timestamp;
        let timeStr = "Recently";
        if (createdAt) {
          const diff = Math.floor((new Date().getTime() - createdAt.toDate().getTime()) / (1000 * 60 * 60));
          timeStr = diff < 1 ? "Just now" : diff < 24 ? `${diff}h ago` : createdAt.toDate().toLocaleDateString();
        }
        return { 
          id: doc.id, 
          title: data.title as string, 
          date: timeStr, 
          urgent: data.type === 'alert' 
        };
      });
      setRecentUpdates(updates);
      setIsLoading(false);
      
      const unreadQ = query(collection(db, "notifications"));
      onSnapshot(unreadQ, (fullSnapshot) => {
        setUnreadCount(fullSnapshot.docs.filter(d => !d.data().isRead).length);
      });
    });
    return () => unsubscribe();
  }, []);

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-slate-50 flex font-sans overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-[500px] bg-mesh -z-10 pointer-events-none opacity-40"></div>
        
        <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />
        
        <div className="flex-1 flex flex-col lg:pl-72 h-screen overflow-y-auto scroll-smooth transition-all duration-300 relative z-10">
          <Navbar onMenuClick={() => setSidebarOpen(true)} />
          
          <main className="flex-1 p-6 lg:p-10">
            <div className="max-w-7xl mx-auto space-y-10">
              
              {/* Hero Header */}
              <header className="relative py-12 px-10 rounded-[3rem] bg-slate-900 text-white overflow-hidden shadow-2xl">
                <div className="absolute top-0 right-0 -mt-20 -mr-20 w-[500px] h-[500px] bg-indigo-600 rounded-full blur-[120px] opacity-20 animate-pulse" />
                <div className="relative z-10 max-w-2xl">
                  <motion.div 
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-400/20 text-indigo-400 text-xs font-bold uppercase tracking-widest mb-6"
                  >
                    <svg width="8" height="8" viewBox="0 0 8 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <circle cx="4" cy="4" r="3" className="fill-indigo-400 animate-pulse" />
                    </svg>
                    <Sparkles size={14} />
                    <span>AI-Powered Election Guide</span>
                  </motion.div>
                  <h1 className="text-5xl font-extrabold tracking-tight mb-4">Hello, Ajeet 👋</h1>
                  <p className="text-xl text-slate-400 font-medium leading-relaxed mb-8">
                    Welcome to your unified election command center. Your voter ID is verified and you are ready for November 5th.
                  </p>
                  <div className="flex flex-wrap gap-4">
                    <Link href="/chat">
                      <Button size="lg" className="!rounded-2xl group">
                        <span>Ask AI Assistant</span>
                        <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                      </Button>
                    </Link>
                    <Link href="/map">
                      <Button variant="secondary" size="lg" className="!rounded-2xl !bg-white/10 !border-white/10 !text-white hover:!bg-white/20">
                        Find My Booth
                      </Button>
                    </Link>
                  </div>
                </div>
              </header>

              {/* Quick Stats */}
              <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <DashboardCard 
                  title="Next Election"
                  value="Nov 5, 2026"
                  subtitle="General Election"
                  icon={<Calendar />}
                  trend={{ value: "45 Days", isPositive: false }}
                />
                <DashboardCard 
                  title="Status"
                  value="Verified"
                  subtitle="Voter ID: #V-42901"
                  icon={<CheckCircle2 />}
                  trend={{ value: "Valid", isPositive: true }}
                />
                <DashboardCard 
                  title="Polling Booth"
                  value="PS 42"
                  subtitle="Mumbai Central Wing B"
                  icon={<MapPin />}
                />
                <DashboardCard 
                  title="Alerts"
                  value={unreadCount}
                  subtitle="Unread notifications"
                  icon={<Zap />}
                  trend={{ value: "New", isPositive: true }}
                />
              </section>

              {/* Hub Section */}
              <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* Activity Feed */}
                <div className="lg:col-span-2 space-y-6">
                  <div className="flex items-center justify-between px-2">
                    <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center">
                      <TrendingUp className="mr-3 text-indigo-600" />
                      Live Activity
                    </h3>
                    <Button variant="ghost" size="sm" className="font-bold uppercase tracking-widest text-indigo-600">View All</Button>
                  </div>
                  
                  <div className="glass-card rounded-[2.5rem] overflow-hidden min-h-[300px]">
                    <div className="divide-y divide-slate-100">
                      {isLoading ? (
                        [1, 2, 3].map((i) => (
                          <div key={i} className="p-8 flex items-center justify-between animate-pulse">
                            <div className="flex items-center space-x-6">
                              <div className="w-3 h-3 rounded-full bg-slate-200" />
                              <div className="space-y-3">
                                <div className="h-4 w-48 bg-slate-200 rounded-full" />
                                <div className="h-3 w-24 bg-slate-100 rounded-full" />
                              </div>
                            </div>
                            <div className="w-5 h-5 bg-slate-100 rounded-full" />
                          </div>
                        ))
                      ) : recentUpdates.length > 0 ? (
                        recentUpdates.map((update) => (
                          <motion.div 
                            key={update.id}
                            whileHover={{ x: 10 }}
                            className="p-8 flex items-center justify-between cursor-pointer group"
                          >
                            <div className="flex items-center space-x-6">
                              <div className={`w-3 h-3 rounded-full ${update.urgent ? 'bg-rose-500 shadow-lg shadow-rose-200' : 'bg-indigo-400 shadow-lg shadow-indigo-100'}`} />
                              <div>
                                <p className="text-lg font-bold text-slate-800 group-hover:text-indigo-600 transition-colors">{update.title}</p>
                                <p className="text-sm text-slate-400 font-semibold">{update.date}</p>
                              </div>
                            </div>
                            <ChevronRight className="text-slate-300 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all" />
                          </motion.div>
                        ))
                      ) : (
                        <div className="p-20 text-center space-y-4">
                          <div className="w-16 h-16 bg-slate-50 rounded-2xl mx-auto flex items-center justify-center text-slate-300">
                            <Zap size={32} />
                          </div>
                          <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">No Recent Updates</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Chat Quick Access */}
                <div className="space-y-6">
                  <div className="px-2">
                    <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight">AI Assistant</h3>
                  </div>
                  <div className="glass-card rounded-[2.5rem] p-8 space-y-6 bg-gradient-to-br from-indigo-600 to-indigo-700 text-white shadow-xl shadow-indigo-200">
                    <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center">
                      <MessageSquare size={28} />
                    </div>
                    <div>
                      <h4 className="text-xl font-bold">Ask anything</h4>
                      <p className="text-indigo-100 mt-2 font-medium">Get instant answers about voting rules, locations, and deadlines.</p>
                    </div>
                    <Link href="/chat" className="block w-full">
                      <Button className="w-full !bg-white !text-indigo-600 !rounded-2xl !py-4 font-bold">
                        Start Chat
                      </Button>
                    </Link>
                  </div>
                </div>

              </section>

            </div>
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
