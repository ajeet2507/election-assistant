"use client";

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Sparkles, ArrowRight } from 'lucide-react';
import { Button } from '../Button';

interface HeroHeaderProps {
  displayName: string;
}

export const HeroHeader: React.FC<HeroHeaderProps> = ({ displayName }) => {
  return (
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
        <h1 className="text-5xl font-extrabold tracking-tight mb-4">Welcome back, {displayName} 👋</h1>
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
  );
};
