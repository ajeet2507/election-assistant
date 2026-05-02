"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { Clock, Zap, ChevronRight } from 'lucide-react';
import { Button } from '../Button';
import Skeleton from '../common/Skeleton';

interface Notification {
  id: string;
  title: string;
  date: string;
  urgent?: boolean;
}

interface ActivityFeedProps {
  isLoading: boolean;
  updates: Notification[];
}

export const ActivityFeed: React.FC<ActivityFeedProps> = ({ isLoading, updates }) => {
  return (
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
          ) : updates.length > 0 ? (
            updates.map((update) => (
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
  );
};
