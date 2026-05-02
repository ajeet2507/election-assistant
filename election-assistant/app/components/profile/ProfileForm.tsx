"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Save } from 'lucide-react';

interface ProfileFormProps {
  displayName: string;
  email: string;
  saving: boolean;
  onDisplayNameChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const ProfileForm: React.FC<ProfileFormProps> = ({ 
  displayName, 
  email, 
  saving, 
  onDisplayNameChange, 
  onSubmit 
}) => {
  const inputClass = "w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition-all text-sm font-medium";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card rounded-3xl p-6 space-y-5"
    >
      <div className="flex items-center gap-3 mb-2">
        <div className="w-9 h-9 rounded-xl bg-indigo-50 flex items-center justify-center">
          <User size={16} className="text-indigo-600" />
        </div>
        <div>
          <h2 className="font-bold text-slate-800">Personal Information</h2>
          <p className="text-xs text-slate-400">Update your display name</p>
        </div>
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5" htmlFor="displayName">
            Display Name
          </label>
          <input
            id="displayName"
            type="text"
            value={displayName}
            onChange={(e) => onDisplayNameChange(e.target.value)}
            className={inputClass}
            placeholder="Enter your name"
            aria-label="Display name"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5" htmlFor="email">
            Email Address
          </label>
          <div className="relative">
            <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              id="email"
              type="email"
              value={email}
              disabled
              className={`${inputClass} pl-10 opacity-60 cursor-not-allowed`}
              aria-label="Email address (read-only)"
            />
          </div>
          <p className="text-xs text-slate-400 mt-1">Email cannot be changed</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          type="submit"
          disabled={saving}
          className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-6 rounded-2xl transition-colors disabled:opacity-60"
          aria-label="Save profile changes"
        >
          <Save size={16} />
          {saving ? "Saving..." : "Save Changes"}
        </motion.button>
      </form>
    </motion.div>
  );
};
