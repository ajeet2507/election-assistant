"use client";

import React, { useState } from 'react';
import { Sidebar } from '../components/Sidebar';
import { Navbar } from '../components/Navbar';
import { motion } from 'framer-motion';
import { 
  Calendar, 
  MapPin, 
  Vote, 
  FileCheck, 
  Flag, 
  ChevronRight,
  Sparkles,
  ArrowRight
} from 'lucide-react';

const TIMELINE_EVENTS = [
  {
    date: "Sep 15, 2026",
    title: "Voter Registration Opens",
    description: "Official portal opens for new voter registrations and address updates.",
    icon: FileCheck,
    color: "bg-blue-500",
    completed: true
  },
  {
    date: "Oct 10, 2026",
    title: "Voter ID Distribution",
    description: "Physical and digital voter ID cards distributed to all registered users.",
    icon: Vote,
    color: "bg-indigo-500",
    completed: true
  },
  {
    date: "Oct 25, 2026",
    title: "Final Polling Station List",
    description: "The Election Commission publishes the final list of polling booths across districts.",
    icon: MapPin,
    color: "bg-violet-500",
    completed: false
  },
  {
    date: "Nov 5, 2026",
    title: "General Election Day",
    description: "Polls open from 7:00 AM to 6:00 PM. Don't forget your ID!",
    icon: Flag,
    color: "bg-emerald-500",
    completed: false
  }
];

import { ProtectedRoute } from "@/app/components/ProtectedRoute";

export default function TimelinePage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleAddCalendar = () => {
    const baseUrl = 'https://calendar.google.com/calendar/render?action=TEMPLATE';
    const text = encodeURIComponent('General Election Day 2026');
    const dates = '20261105/20261106'; // All day event on Nov 5, 2026
    const details = encodeURIComponent('Polls open from 7:00 AM to 6:00 PM. Remember to bring your Voter ID!');
    
    const url = `${baseUrl}&text=${text}&dates=${dates}&details=${details}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-slate-50 flex font-sans overflow-hidden">
        <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />
        
        <div className="flex-1 flex flex-col lg:pl-72 h-screen relative z-10 transition-all duration-300">
          <Navbar onMenuClick={() => setSidebarOpen(true)} />
          
          <main className="flex-1 overflow-y-auto p-6 lg:p-10 relative">
            <div className="max-w-4xl mx-auto pb-20">
              
              {/* Header */}
              <div className="mb-16">
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-emerald-50 text-emerald-600 text-xs font-bold uppercase tracking-widest mb-4"
                >
                  <Sparkles size={14} />
                  <span>Election Schedule 2026</span>
                </motion.div>
                <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Your Election Journey</h1>
                <p className="mt-2 text-lg text-slate-500 font-medium">Keep track of every milestone leading up to the vote.</p>
              </div>

              {/* Timeline Wrapper */}
              <div className="relative">
                {/* Vertical Line */}
                <div className="absolute left-8 top-0 bottom-0 w-1 bg-slate-200 rounded-full" />
                
                {/* Events */}
                <div className="space-y-12">
                  {TIMELINE_EVENTS.map((event, idx) => (
                    <motion.div 
                      key={idx}
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: idx * 0.1 }}
                      className="relative flex items-start space-x-12 group"
                    >
                      {/* Icon Bubble */}
                      <div className={`relative z-10 flex-shrink-0 w-16 h-16 rounded-3xl flex items-center justify-center shadow-xl transition-all duration-500 group-hover:scale-110 ${
                        event.completed ? 'bg-indigo-600 text-white' : 'bg-white text-slate-400 border border-slate-200'
                      }`}>
                        <event.icon size={28} />
                        {event.completed && (
                          <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-emerald-500 rounded-full border-4 border-white flex items-center justify-center">
                            <CheckCircle className="w-3 h-3 text-white" />
                          </div>
                        )}
                      </div>

                      {/* Content Card */}
                      <div className={`flex-1 glass-card p-8 rounded-[2.5rem] border-slate-100 transition-all duration-300 group-hover:shadow-2xl group-hover:shadow-indigo-50 ${
                        event.completed ? 'bg-white opacity-100' : 'bg-white/50 opacity-80'
                      }`}>
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-2">
                          <span className={`text-xs font-bold uppercase tracking-widest ${event.completed ? 'text-indigo-600' : 'text-slate-400'}`}>
                            {event.date}
                          </span>
                          {event.completed && (
                            <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full uppercase tracking-widest">
                              Completed
                            </span>
                          )}
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-2">{event.title}</h3>
                        <p className="text-slate-500 font-medium leading-relaxed">{event.description}</p>
                        
                        {!event.completed && (
                          <div className="mt-6 flex items-center text-sm font-bold text-indigo-600 cursor-pointer hover:underline group/link">
                            <span>Learn more</span>
                            <ArrowRight className="ml-2 w-4 h-4 group-hover/link:translate-x-1 transition-transform" />
                          </div>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Reminder Card */}
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                className="mt-20 p-10 rounded-[3rem] bg-slate-900 text-white text-center relative overflow-hidden"
              >
                <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-tr from-indigo-600/20 to-transparent pointer-events-none" />
                <div className="relative z-10 space-y-6">
                  <Calendar className="w-12 h-12 mx-auto text-indigo-400" />
                  <h2 className="text-3xl font-extrabold tracking-tight">Sync to your calendar</h2>
                  <p className="text-slate-400 font-medium max-w-md mx-auto">Never miss an election deadline. Get automated reminders for every milestone.</p>
                  <div className="pt-4 flex justify-center">
                    <button 
                      onClick={handleAddCalendar}
                      className="bg-white text-slate-900 px-8 py-4 rounded-2xl font-bold hover:bg-slate-50 transition-all flex items-center space-x-2 shadow-lg hover:shadow-xl hover:-translate-y-1 active:scale-[0.98]"
                    >
                      <span>Add to Google Calendar</span>
                      <ChevronRight size={20} />
                    </button>
                  </div>
                </div>
              </motion.div>

            </div>
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}

function CheckCircle({ className }: { className?: string }) {
  return (
    <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 6 9 17l-5-5"/>
    </svg>
  );
}
