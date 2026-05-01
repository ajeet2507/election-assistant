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
  ChevronRight,
  BarChart3,
  Clock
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
import Skeleton from '../components/common/Skeleton';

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
                    <Sparkles size={14} className="animate-pulse" />
                    <span>AI-Powered Election Guide</span>
                  </motion.div>
                  <h1 className="text-5xl font-extrabold tracking-tight mb-4">Welcome back, Ajeet 👋</h1>
                  <p className="text-xl text-slate-400 font-medium leading-relaxed mb-8">
                    Your voter command center is ready. November 5th is 45 days away.
                  </p>
                  <div className="flex flex-wrap gap-4">
                    <Link href="/chat">
                      <Button size="lg" className="!rounded-2xl group flex items-center gap-2">
                        Ask AI Assistant
                        <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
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

              {/* Stats Grid */}
              <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <DashboardCard 
                  title="Election Countdown"
                  value="45 Days"
                  subtitle="Until Nov 5, 2026"
                  icon={<Calendar className="text-indigo-600" />}
                />
                <DashboardCard 
                  title="Voter Status"
                  value="Verified"
                  subtitle="ID: #V-42901"
                  icon={<CheckCircle2 className="text-green-600" />}
                />
                <DashboardCard 
                  title="Chat Memory"
                  value="Active"
                  subtitle="Context enabled"
                  icon={<BarChart3 className="text-blue-600" />}
                />
                <DashboardCard 
                  title="Alerts"
                  value={unreadCount}
                  subtitle="Unread notifications"
                  icon={<Zap className="text-amber-600" />}
                />
              </section>

              {/* Hub Layout */}
              <section className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                
                {/* Live Activity Feed */}
                <div className="lg:col-span-2 flex flex-col space-y-5">
                  <div className="flex items-center justify-between px-1">
                    <h3 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
                      <span className="w-8 h-8 rounded-xl bg-indigo-50 flex items-center justify-center">
                        <Clock className="text-indigo-600" size={16} />
                      </span>
                      Recent Activity
                    </h3>
                    <Button variant="ghost" size="sm" className="font-bold text-indigo-600 uppercase tracking-widest text-xs">View All</Button>
                  </div>
                  
                  <div className="glass-card rounded-3xl overflow-hidden border border-slate-100">
                    <div className="divide-y divide-slate-50">
                      {isLoading ? (
                        [1, 2, 3].map((i) => (
                          <div key={i} className="p-6 flex items-center space-x-4" aria-hidden="true">
                            <Skeleton className="w-10 h-10 rounded-2xl flex-shrink-0" />
                            <div className="space-y-2 flex-1">
                              <Skeleton className="h-4 w-[55%]" />
                              <Skeleton className="h-3 w-[25%]" />
                            </div>
                            <Skeleton className="w-5 h-5 rounded-full flex-shrink-0" />
                          </div>
                        ))
                      ) : recentUpdates.length > 0 ? (
                        recentUpdates.map((update) => (
                          <motion.div 
                            key={update.id}
                            whileHover={{ x: 6, backgroundColor: 'rgba(248,250,252,0.8)' }}
                            className="p-6 flex items-center gap-4 cursor-pointer group transition-all"
                          >
                            <div className={`w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0 ${
                              update.urgent ? 'bg-rose-50' : 'bg-indigo-50'
                            }`}>
                              <div className={`w-2.5 h-2.5 rounded-full ${
                                update.urgent ? 'bg-rose-500' : 'bg-indigo-500'
                              }`} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-bold text-slate-800 group-hover:text-indigo-600 transition-colors truncate">{update.title}</p>
                              <p className="text-sm text-slate-400 font-medium mt-0.5">{update.date}</p>
                            </div>
                            <ChevronRight className="text-slate-300 group-hover:text-indigo-500 group-hover:translate-x-1 transition-all flex-shrink-0" size={18} />
                          </motion.div>
                        ))
                      ) : (
                        <div className="py-16 text-center space-y-3">
                          <div className="w-14 h-14 bg-slate-50 rounded-2xl mx-auto flex items-center justify-center">
                            <Zap size={24} className="text-slate-300" />
                          </div>
                          <p className="text-slate-400 font-semibold text-sm">No recent activity</p>
                          <p className="text-slate-300 text-xs">Check back once notifications are posted</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* AI Hub Card */}
                <div className="flex flex-col space-y-5">
                  <div className="flex items-center justify-between px-1">
                    <h3 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
                      <span className="w-8 h-8 rounded-xl bg-indigo-50 flex items-center justify-center">
                        <Sparkles className="text-indigo-600" size={16} />
                      </span>
                      AI Hub
                    </h3>
                  </div>

                  <div className="rounded-3xl overflow-hidden bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-700 shadow-xl shadow-indigo-200/60 relative">
                    {/* Decorative orbs */}
                    <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/4 blur-2xl pointer-events-none" />
                    <div className="absolute bottom-0 left-0 w-32 h-32 bg-violet-400/20 rounded-full translate-y-1/2 -translate-x-1/4 blur-xl pointer-events-none" />

                    <div className="relative z-10 p-6 space-y-5">
                      {/* Header */}
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-white/15 backdrop-blur-sm rounded-2xl flex items-center justify-center border border-white/20">
                          <MessageSquare size={22} className="text-white" />
                        </div>
                        <div>
                          <h4 className="text-white font-bold text-base leading-tight">AI Assistant</h4>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            <span className="text-indigo-200 text-xs font-medium">Online & Ready</span>
                          </div>
                        </div>
                      </div>

                      {/* Description */}
                      <p className="text-indigo-100 text-sm leading-relaxed font-medium">
                        Ask anything about elections, booths, deadlines, and voter rights. Powered by Gemini AI with memory.
                      </p>

                      {/* Quick Action Chips */}
                      <div className="flex flex-wrap gap-2">
                        {["Register to vote", "Find my booth", "Check deadline"].map((chip) => (
                          <Link key={chip} href={`/chat`}>
                            <span className="inline-flex items-center px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 text-white text-xs font-semibold cursor-pointer transition-colors">
                              {chip}
                            </span>
                          </Link>
                        ))}
                      </div>

                      {/* Divider */}
                      <div className="border-t border-white/15" />

                      {/* CTA Button */}
                      <Link href="/chat" className="block">
                        <motion.div
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          className="w-full bg-white text-indigo-700 rounded-2xl py-3 px-4 font-bold text-sm text-center flex items-center justify-center gap-2 shadow-lg shadow-black/10 cursor-pointer"
                        >
                          <MessageSquare size={16} />
                          Open Chat Assistant
                          <ArrowRight size={15} className="ml-auto" />
                        </motion.div>
                      </Link>

                      {/* Secondary links */}
                      <div className="grid grid-cols-2 gap-2">
                        <Link href="/map">
                          <div className="bg-white/10 hover:bg-white/20 border border-white/15 rounded-xl p-3 text-center transition-colors cursor-pointer">
                            <MapPin size={16} className="text-white mx-auto mb-1" />
                            <p className="text-white text-xs font-semibold">Find Booth</p>
                          </div>
                        </Link>
                        <Link href="/timeline">
                          <div className="bg-white/10 hover:bg-white/20 border border-white/15 rounded-xl p-3 text-center transition-colors cursor-pointer">
                            <Calendar size={16} className="text-white mx-auto mb-1" />
                            <p className="text-white text-xs font-semibold">Timeline</p>
                          </div>
                        </Link>
                      </div>
                    </div>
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
