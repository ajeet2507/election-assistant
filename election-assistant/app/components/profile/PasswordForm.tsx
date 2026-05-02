"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { Lock, AlertCircle } from 'lucide-react';

interface PasswordFormProps {
  saving: boolean;
  onPasswordUpdate: (e: React.FormEvent) => void;
  currentPassword: string;
  setCurrentPassword: (val: string) => void;
  newPassword: string;
  setNewPassword: (val: string) => void;
  confirmPassword: string;
  setConfirmPassword: (val: string) => void;
}

export const PasswordForm: React.FC<PasswordFormProps> = ({
  saving,
  onPasswordUpdate,
  currentPassword,
  setCurrentPassword,
  newPassword,
  setNewPassword,
  confirmPassword,
  setConfirmPassword
}) => {
  const inputClass = "w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition-all text-sm font-medium";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="glass-card rounded-3xl p-6 space-y-5"
    >
      <div className="flex items-center gap-3 mb-2">
        <div className="w-9 h-9 rounded-xl bg-rose-50 flex items-center justify-center">
          <Lock size={16} className="text-rose-600" />
        </div>
        <div>
          <h2 className="font-bold text-slate-800">Change Password</h2>
          <p className="text-xs text-slate-400">Requires your current password</p>
        </div>
      </div>

      <form onSubmit={onPasswordUpdate} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5" htmlFor="currentPassword">
            Current Password
          </label>
          <input
            id="currentPassword"
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className={inputClass}
            placeholder="Enter current password"
            aria-label="Current password"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5" htmlFor="newPassword">
            New Password
          </label>
          <input
            id="newPassword"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className={inputClass}
            placeholder="Min. 6 characters"
            aria-label="New password"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5" htmlFor="confirmPassword">
            Confirm New Password
          </label>
          <input
            id="confirmPassword"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className={inputClass}
            placeholder="Repeat new password"
            aria-label="Confirm new password"
          />
        </div>
        {newPassword && confirmPassword && newPassword !== confirmPassword && (
          <div className="flex items-center gap-2 text-rose-600 text-sm font-medium">
            <AlertCircle size={14} />
            Passwords do not match
          </div>
        )}
        <motion.button
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          type="submit"
          disabled={saving}
          className="w-full flex items-center justify-center gap-2 bg-rose-600 hover:bg-rose-700 text-white font-bold py-3 px-6 rounded-2xl transition-colors disabled:opacity-60"
          aria-label="Update password"
        >
          <Lock size={16} />
          {saving ? "Updating..." : "Update Password"}
        </motion.button>
      </form>
    </motion.div>
  );
};
