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

import { AvatarSection } from '../components/profile/AvatarSection';
import { ProfileForm } from '../components/profile/ProfileForm';
import { PasswordForm } from '../components/profile/PasswordForm';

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
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : "Failed to update profile";
            setToast({ message: errorMessage, type: "error" });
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
        } catch (err) {
            const error = err as { code?: string; message?: string };
            const msg = error.code === "auth/wrong-password"
                ? "Current password is incorrect"
                : error.message || "Failed to update password";
            setToast({ message: msg, type: "error" });
        } finally {
            setSaving(false);
        }
    };

    return (
        <ProtectedRoute>
            <div className="min-h-screen bg-slate-50 flex font-sans overflow-hidden">
                <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />
                <div className="flex-1 flex flex-col lg:pl-72 h-screen overflow-y-auto transition-all duration-300 relative z-10">
                    <header>
                        <Navbar onMenuClick={() => setSidebarOpen(true)} />
                    </header>
                    <main className="flex-1 p-6 lg:p-10">
                        <div className="max-w-2xl mx-auto space-y-8">

                            {/* Page Header */}
                            <div>
                                <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Profile Settings</h1>
                                <p className="text-slate-500 mt-1 font-medium">Manage your account information and security</p>
                            </div>

                            <AvatarSection displayName={displayName} email={user?.email || ""} />

                            <ProfileForm 
                                displayName={displayName} 
                                email={user?.email || ""} 
                                saving={saving} 
                                onDisplayNameChange={setDisplayName} 
                                onSubmit={handleProfileUpdate} 
                            />

                            <PasswordForm 
                                saving={saving} 
                                onPasswordUpdate={handlePasswordUpdate} 
                                currentPassword={currentPassword} 
                                setCurrentPassword={setCurrentPassword} 
                                newPassword={newPassword} 
                                setNewPassword={setNewPassword} 
                                confirmPassword={confirmPassword} 
                                setConfirmPassword={setConfirmPassword} 
                            />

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
