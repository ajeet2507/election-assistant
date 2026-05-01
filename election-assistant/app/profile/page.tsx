"use client";

import React, { useState } from 'react';
import { Sidebar } from '../components/Sidebar';
import { Navbar } from '../components/Navbar';
import { ProtectedRoute } from "@/app/components/ProtectedRoute";
import { useAuth } from "@/app/context/AuthContext";
import { auth } from "@/app/lib/firebase";
import { updateProfile, updatePassword, EmailAuthProvider, reauthenticateWithCredential } from "firebase/auth";
import { User, Mail, Lock, Save, CheckCircle, AlertCircle, Camera } from 'lucide-react';
import { motion } from 'framer-motion';
import Toast from "@/app/components/common/Toast";

export default function ProfilePage() {
    const { user } = useAuth();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [displayName, setDisplayName] = useState(user?.displayName || "");
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [saving, setSaving] = useState(false);
    const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

    const handleProfileUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!auth.currentUser) return;
        setSaving(true);
        try {
            await updateProfile(auth.currentUser, { displayName });
            setToast({ message: "Profile updated successfully!", type: "success" });
        } catch (err: any) {
            setToast({ message: err.message || "Failed to update profile", type: "error" });
        } finally {
            setSaving(false);
        }
    };

    const handlePasswordUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!auth.currentUser || !user?.email) return;
        if (newPassword !== confirmPassword) {
            setToast({ message: "Passwords do not match", type: "error" });
            return;
        }
        if (newPassword.length < 6) {
            setToast({ message: "Password must be at least 6 characters", type: "error" });
            return;
        }
        setSaving(true);
        try {
            const credential = EmailAuthProvider.credential(user.email, currentPassword);
            await reauthenticateWithCredential(auth.currentUser, credential);
            await updatePassword(auth.currentUser, newPassword);
            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");
            setToast({ message: "Password changed successfully!", type: "success" });
        } catch (err: any) {
            const msg = err.code === "auth/wrong-password"
                ? "Current password is incorrect"
                : err.message || "Failed to update password";
            setToast({ message: msg, type: "error" });
        } finally {
            setSaving(false);
        }
    };

    const inputClass = "w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition-all text-sm font-medium";

    return (
        <ProtectedRoute>
            <div className="min-h-screen bg-slate-50 flex font-sans overflow-hidden">
                <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />
                <div className="flex-1 flex flex-col lg:pl-72 h-screen overflow-y-auto transition-all duration-300 relative z-10">
                    <Navbar onMenuClick={() => setSidebarOpen(true)} />
                    <main className="flex-1 p-6 lg:p-10">
                        <div className="max-w-2xl mx-auto space-y-8">

                            {/* Page Header */}
                            <div>
                                <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Profile Settings</h1>
                                <p className="text-slate-500 mt-1 font-medium">Manage your account information and security</p>
                            </div>

                            {/* Avatar Section */}
                            <div className="glass-card rounded-3xl p-6 flex items-center gap-5">
                                <div className="relative">
                                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center text-white text-3xl font-bold shadow-lg">
                                        {(displayName || user?.email || "A")[0].toUpperCase()}
                                    </div>
                                    <div className="absolute -bottom-1 -right-1 w-7 h-7 bg-white rounded-xl flex items-center justify-center shadow border border-slate-100 cursor-pointer hover:bg-slate-50 transition-colors">
                                        <Camera size={14} className="text-slate-500" />
                                    </div>
                                </div>
                                <div>
                                    <p className="text-lg font-bold text-slate-900">{displayName || "No name set"}</p>
                                    <p className="text-sm text-slate-400 font-medium">{user?.email}</p>
                                    <div className="flex items-center gap-1.5 mt-1">
                                        <CheckCircle size={13} className="text-emerald-500" />
                                        <span className="text-xs font-semibold text-emerald-600">Verified Account</span>
                                    </div>
                                </div>
                            </div>

                            {/* Profile Info Form */}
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

                                <form onSubmit={handleProfileUpdate} className="space-y-4">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5" htmlFor="displayName">
                                            Display Name
                                        </label>
                                        <input
                                            id="displayName"
                                            type="text"
                                            value={displayName}
                                            onChange={(e) => setDisplayName(e.target.value)}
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
                                                value={user?.email || ""}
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

                            {/* Password Form */}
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

                                <form onSubmit={handlePasswordUpdate} className="space-y-4">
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

                        </div>
                    </main>
                </div>
            </div>
            {toast && (
                <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
            )}
        </ProtectedRoute>
    );
}
