"use client";

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Sparkles, MessageSquare, ArrowRight, MapPin, Calendar } from 'lucide-react';

export const AiHub: React.FC = () => {
  return (
    <div className="flex flex-col space-y-5">
      <div className="flex items-center justify-between px-1">
        <h2 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-xl bg-indigo-50 flex items-center justify-center">
            <Sparkles className="text-indigo-600" size={16} />
          </span>
          AI Hub
        </h2>
      </div>

      <div className="rounded-3xl overflow-hidden bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-700 shadow-xl shadow-indigo-200/60 relative">
        <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/4 blur-2xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-violet-400/20 rounded-full translate-y-1/2 -translate-x-1/4 blur-xl pointer-events-none" />

        <div className="relative z-10 p-6 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white/15 backdrop-blur-sm rounded-2xl flex items-center justify-center border border-white/20">
              <MessageSquare size={22} className="text-white" />
            </div>
            <div>
              <h3 className="text-white font-bold text-base leading-tight">AI Assistant</h3>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-indigo-200 text-xs font-medium">Online & Ready</span>
              </div>
            </div>
          </div>

          <p className="text-indigo-100 text-sm leading-relaxed font-medium">
            Ask anything about elections, booths, deadlines, and voter rights. Powered by Gemini AI with memory.
          </p>

          <div className="flex flex-wrap gap-2">
            {["Register to vote", "Find my booth", "Check deadline"].map((chip) => (
              <Link key={chip} href={`/chat`}>
                <span className="inline-flex items-center px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 text-white text-xs font-semibold cursor-pointer transition-colors">
                  {chip}
                </span>
              </Link>
            ))}
          </div>

          <div className="border-t border-white/15" />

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
  );
};
