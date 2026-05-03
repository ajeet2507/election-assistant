"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Sidebar } from '../components/Sidebar';
import { Navbar } from '../components/Navbar';
import { DashboardCard } from '../components/DashboardCard';
import { Button } from '../components/Button';
import { ProtectedRoute } from "@/app/components/ProtectedRoute";
import { HeroHeader } from '../components/dashboard/HeroHeader';
import { ActivityFeed } from '../components/dashboard/ActivityFeed';
import { AiHub } from '../components/dashboard/AiHub';
import { Calendar, CheckCircle2, BarChart3, Zap } from 'lucide-react';
import { db } from '@/app/lib/firebase';
import { collection, query, orderBy, limit, onSnapshot, Timestamp } from 'firebase/firestore';

interface Notification {
  id: string;
  title: string;
  date: string;
  urgent: boolean;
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
          <header>
            <Navbar onMenuClick={() => setSidebarOpen(true)} />
          </header>
          
          <main className="flex-1 p-6 lg:p-10">
            <div className="max-w-7xl mx-auto space-y-10">
              
              <HeroHeader displayName="Ajeet" />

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

              <section className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                <ActivityFeed isLoading={isLoading} updates={recentUpdates} />
                <AiHub />
              </section>
            </div>
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
