"use client";

import React from 'react';
import { Camera, CheckCircle } from 'lucide-react';

interface AvatarSectionProps {
  displayName: string;
  email: string;
}

export const AvatarSection: React.FC<AvatarSectionProps> = ({ displayName, email }) => {
  return (
    <div className="glass-card rounded-3xl p-6 flex items-center gap-5">
      <div className="relative">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center text-white text-3xl font-bold shadow-lg">
          {(displayName || email || "A")[0].toUpperCase()}
        </div>
        <div className="absolute -bottom-1 -right-1 w-7 h-7 bg-white rounded-xl flex items-center justify-center shadow border border-slate-100 cursor-pointer hover:bg-slate-50 transition-colors">
          <Camera size={14} className="text-slate-600" />
        </div>
      </div>
      <div>
        <p className="text-lg font-bold text-slate-900">{displayName || "No name set"}</p>
        <p className="text-sm text-slate-600 font-medium">{email}</p>
        <div className="flex items-center gap-1.5 mt-1">
          <CheckCircle size={13} className="text-emerald-500" />
          <span className="text-xs font-semibold text-emerald-600">Verified Account</span>
        </div>
      </div>
    </div>
  );
};
