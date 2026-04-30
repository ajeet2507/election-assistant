"use client";

import React from "react";
import Link from "next/link";
import { Button } from "@/app/components/Button";
import { motion } from "framer-motion";
import { 
  Sparkles, 
  ShieldCheck, 
  Calendar, 
  MapPin, 
  ArrowRight, 
  Vote,
  MessageSquare,
  Zap
} from "lucide-react";
import { useAuth } from '@/app/context/AuthContext';

export default function Home() {
  const { user, loading } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50 font-sans overflow-hidden">
      {/* Mesh Background */}
      <div className="absolute top-0 left-0 w-full h-[800px] bg-mesh -z-10 opacity-60"></div>
      
      {/* Navigation */}
      <nav className="max-w-7xl mx-auto px-6 h-24 flex items-center justify-between relative z-20">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-indigo-600 rounded-2xl shadow-xl shadow-indigo-200">
            <Vote className="w-6 h-6 text-white" />
          </div>
          <span className="text-2xl font-bold text-slate-900 tracking-tight">VoteSmart</span>
        </div>
        <div className="flex items-center space-x-4">
          {!loading && user ? (
            <Link href="/dashboard">
              <Button size="sm" className="!rounded-xl shadow-md">Dashboard</Button>
            </Link>
          ) : (
            <>
              <Link href="/login" className="hidden sm:block text-sm font-bold text-slate-600 hover:text-indigo-600 px-4">Login</Link>
              <Link href="/signup">
                <Button size="sm" className="!rounded-xl shadow-md">Sign Up Free</Button>
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-6 pt-20 pb-32 relative">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-8 text-center lg:text-left relative z-10">
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-indigo-50 text-indigo-600 text-[10px] font-bold uppercase tracking-widest"
            >
              <Sparkles size={14} />
              <span>AI-Powered Citizen Intelligence</span>
            </motion.div>
            
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-6xl lg:text-8xl font-black text-slate-900 tracking-tight leading-[0.9]"
            >
              Your Vote. <br />
              <span className="text-indigo-600">Simplified.</span>
            </motion.h1>
            
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-xl text-slate-500 font-medium max-w-xl mx-auto lg:mx-0 leading-relaxed"
            >
              Navigate the 2026 General Election with confidence. Get real-time updates, find polling booths, and chat with our AI assistant for instant guidance.
            </motion.p>
            
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4"
            >
              <Link href={!loading && user ? "/dashboard" : "/signup"} className="w-full sm:w-auto">
                <Button size="lg" className="w-full sm:w-auto group shadow-2xl shadow-indigo-200">
                  <span>{!loading && user ? "Go to Dashboard" : "Start Your Journey"}</span>
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Link href="/timeline" className="w-full sm:w-auto">
                <Button variant="secondary" size="lg" className="w-full sm:w-auto !border-slate-200 !rounded-2xl">
                  View Timeline
                </Button>
              </Link>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="flex items-center justify-center lg:justify-start space-x-8 pt-8 border-t border-slate-100"
            >
              <div className="flex -space-x-3">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="w-10 h-10 rounded-full border-2 border-white bg-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-500">
                    {i}
                  </div>
                ))}
              </div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Joined by 10k+ Citizens</p>
            </motion.div>
          </div>

          {/* Right Side: Visual Element */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="relative hidden lg:block"
          >
            <div className="relative z-10 glass-card p-4 rounded-[3rem] shadow-2xl border-white rotate-3 group hover:rotate-0 transition-transform duration-700">
               <div className="bg-slate-900 rounded-[2.5rem] p-10 text-white space-y-8">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                       <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center">
                          <MessageSquare size={20} />
                       </div>
                       <div>
                          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Assistant</p>
                          <p className="font-bold">Chatbot AI</p>
                       </div>
                    </div>
                    <div className="w-3 h-3 bg-emerald-500 rounded-full animate-pulse" />
                  </div>
                  
                  <div className="space-y-4">
                     <div className="bg-white/10 p-4 rounded-2xl rounded-tl-sm text-sm font-medium border border-white/5">
                        Hi! I can help you find your polling booth. Where are you located?
                     </div>
                     <div className="bg-indigo-600 p-4 rounded-2xl rounded-tr-sm text-sm font-medium border border-indigo-500 ml-auto max-w-[80%]">
                        I am in Mumbai Central.
                     </div>
                  </div>

                  <div className="pt-6 border-t border-white/10 flex items-center justify-between">
                     <div className="flex items-center space-x-4">
                        <Zap className="text-indigo-400" />
                        <span className="text-sm font-bold uppercase tracking-widest">Fast & Accurate</span>
                     </div>
                     <ArrowRight className="text-slate-500" />
                  </div>
               </div>
            </div>
            
            {/* Decor Circles */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] border border-slate-200 rounded-full -z-10 pointer-events-none opacity-40"></div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[100%] h-[100%] border border-slate-200 rounded-full -z-10 pointer-events-none opacity-20"></div>
          </motion.div>
        </div>

        {/* Features Grid */}
        <section className="mt-40 grid grid-cols-1 md:grid-cols-3 gap-8">
          <FeatureCard 
            icon={<ShieldCheck className="w-8 h-8" />}
            title="Verified Data"
            desc="Directly integrated with official election commission APIs for 100% accuracy."
          />
          <FeatureCard 
            icon={<MapPin className="w-8 h-8" />}
            title="Booth Finder"
            desc="Interactive maps to locate your assigned polling station and get directions."
          />
          <FeatureCard 
            icon={<Calendar className="w-8 h-8" />}
            title="Live Updates"
            desc="Instant push notifications for deadlines, ballot measures, and results."
          />
        </section>
      </main>

      <footer className="max-w-7xl mx-auto px-6 py-12 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-6">
        <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">© 2026 VoteSmart Intelligence</p>
        <div className="flex items-center space-x-8 text-sm font-bold text-slate-500 uppercase tracking-widest">
           <Link href="#" className="hover:text-indigo-600 transition-colors">Privacy</Link>
           <Link href="#" className="hover:text-indigo-600 transition-colors">Terms</Link>
           <Link href="#" className="hover:text-indigo-600 transition-colors">Contact</Link>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
  return (
    <motion.div 
      whileHover={{ y: -10 }}
      className="glass-card p-10 rounded-[3rem] border-slate-100 space-y-6 group cursor-pointer"
    >
      <div className="p-4 bg-indigo-50 text-indigo-600 rounded-2xl w-fit group-hover:bg-indigo-600 group-hover:text-white transition-colors duration-500">
        {icon}
      </div>
      <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight">{title}</h3>
      <p className="text-slate-500 font-medium leading-relaxed">{desc}</p>
    </motion.div>
  );
}
