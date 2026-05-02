"use client";

import React, { useState, useEffect, useRef } from 'react';
import { Sidebar } from '../components/Sidebar';
import { Navbar } from '../components/Navbar';
import { Button } from '../components/Button';
import { Send, Bot, User, Plus, MapPin, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ProtectedRoute } from "@/app/components/ProtectedRoute";
import { useFirestoreChat, Message } from "@/app/hooks/useFirestoreChat";
import Skeleton from "@/app/components/common/Skeleton";
import Toast from "@/app/components/common/Toast";
import ChatSuggestions from "@/app/components/ChatSuggestions";
import { auth } from "@/app/lib/firebase";
import { useLanguage } from "@/app/context/LanguageContext";

export default function ChatPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [input, setInput] = useState('');
  const [toast, setToast] = useState<{ message: string, type: 'success' | 'error' } | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  
  const { language } = useLanguage();
  const { messages, loading, error, sendMessage } = useFirestoreChat('default', language);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => {
        setToast({ message: error, type: 'error' });
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [error]);

  const handleSubmit = async (e?: React.FormEvent, overrideInput?: string) => {
    e?.preventDefault();
    const finalInput = overrideInput || input;
    if (!finalInput.trim() || loading) return;

    if (!overrideInput) setInput('');
    
    try {
      await sendMessage(finalInput);
    } catch (err) {
      setToast({ 
        message: err instanceof Error ? err.message : "Failed to send message", 
        type: 'error' 
      });
    } finally {
        inputRef.current?.focus();
    }
  };

  const handleRetry = () => {
    const lastUserMessage = [...messages].reverse().find(m => m.role === 'user');
    if (lastUserMessage) {
        handleSubmit(undefined, lastUserMessage.content);
    }
  };

  const handleShareLocation = () => {
    setIsLocating(true);
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          try {
            const token = auth.currentUser ? await auth.currentUser.getIdToken() : null;
            // Use server-side proxy — key never exposed to client
            const response = await fetch("/api/geocode", {
              method: "POST",
              headers: { 
                "Content-Type": "application/json",
                ...(token ? { 'Authorization': `Bearer ${token}` } : {})
              },
              body: JSON.stringify({ lat, lng }),
            });
            const data = await response.json();
            const address = data.address || `${lat}, ${lng}`;

            const locationMessage = `My current location is: ${address}. Can you tell me where the nearest polling station is?`;
            await sendMessage(locationMessage);
          } catch (e) {
            console.error("Geocoding failed", e);
            setToast({ message: "Failed to determine address.", type: 'error' });
          } finally {
            setIsLocating(false);
          }
        },
        () => {
          setIsLocating(false);
          setToast({ message: "Location access denied.", type: 'error' });
        }
      );
    } else {
      setIsLocating(false);
    }
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-slate-50 flex font-sans overflow-hidden">
        <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />
        
        <div className="flex-1 flex flex-col lg:pl-72 h-screen relative z-10 transition-all duration-300">
          <Navbar onMenuClick={() => setSidebarOpen(true)} />
          
          <main className="flex-1 flex flex-col max-w-5xl mx-auto w-full p-4 lg:p-8 overflow-hidden relative">
            <h1 className="sr-only">AI Election Assistant Chat</h1>
            
            {/* Chat Messages */}
            <div 
              className="flex-1 overflow-y-auto pr-2 space-y-8 pb-10 scrollbar-hide"
              aria-live="polite"
              aria-relevant="additions"
              role="log"
            >
              <AnimatePresence initial={false}>
                {messages.map((msg) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`flex max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'} items-end`}>
                      <div className={`flex-shrink-0 w-10 h-10 rounded-2xl flex items-center justify-center shadow-md ${
                        msg.role === 'user' ? 'bg-indigo-600 text-white ml-3' : 'bg-white text-indigo-600 mr-3'
                      }`}>
                        {msg.role === 'user' ? <User size={20} /> : <Bot size={20} />}
                        <span className="sr-only">{msg.role === 'user' ? 'You' : 'AI Assistant'}</span>
                      </div>
                      
                      <div className={`relative px-6 py-4 rounded-[2rem] shadow-sm text-sm lg:text-base leading-relaxed ${
                        msg.role === 'user' 
                          ? 'bg-indigo-600 text-white rounded-tr-sm' 
                          : 'bg-white text-slate-700 rounded-tl-sm border border-slate-100'
                      }`}>
                        {msg.content}
                        <span className={`block mt-2 text-[10px] font-bold uppercase tracking-widest opacity-40 ${
                          msg.role === 'user' ? 'text-right' : 'text-left'
                        }`}>
                          {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              
              {loading && (
                <div className="flex justify-start" aria-label="AI is thinking...">
                  <div className="flex flex-col space-y-2 max-w-[70%]">
                    <Skeleton className="h-6 w-48" />
                    <Skeleton className="h-6 w-64" />
                    <Skeleton className="h-6 w-32" />
                  </div>
                </div>
              )}

              {error && !loading && (
                <motion.div 
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    className="flex flex-col items-center justify-center p-6 bg-red-50 rounded-2xl border border-red-100 text-red-600 gap-3"
                >
                    <p className="text-sm font-medium">Failed to get a response</p>
                    <Button variant="secondary" size="sm" onClick={handleRetry} className="flex items-center gap-2">
                        <RefreshCw size={14} /> Retry
                    </Button>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="mt-auto pt-4 relative z-10">
              {messages.length === 1 && !loading && (
                <ChatSuggestions onSelect={(text) => handleSubmit(undefined, text)} />
              )}

              <form 
                onSubmit={handleSubmit}
                className="glass-card !bg-white p-2 rounded-[2.5rem] flex items-center space-x-2 shadow-2xl shadow-indigo-100 border border-slate-100 focus-within:border-indigo-300 transition-colors"
              >
                <div className="flex space-x-1 pl-2">
                  <button 
                    type="button" 
                    onClick={() => setToast({ message: 'File attachments coming soon!', type: 'success' })}
                    className="p-3 text-slate-400 hover:text-indigo-600 hover:bg-slate-50 rounded-full transition-all" 
                    aria-label="Add attachment"
                  >
                    <Plus size={22} />
                  </button>
                  <button 
                    type="button" 
                    onClick={handleShareLocation}
                    disabled={isLocating || loading}
                    className="hidden sm:block p-3 text-slate-400 hover:text-indigo-600 hover:bg-slate-50 rounded-full transition-all disabled:opacity-50" 
                    aria-label="Share location"
                    title="Ask AI about nearby booths"
                  >
                    {isLocating ? (
                       <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                         <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                         <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                       </svg>
                    ) : (
                      <MapPin size={22} />
                    )}
                  </button>
                </div>

                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask me anything about the election..."
                  className="flex-1 bg-transparent border-none focus:outline-none focus:ring-0 text-slate-700 placeholder-slate-400 py-4 text-base"
                  disabled={loading}
                  aria-label="Chat input"
                />

                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  type="submit"
                  disabled={!input.trim() || loading}
                  className="bg-indigo-600 text-white p-4 rounded-[2rem] shadow-lg shadow-indigo-200 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center space-x-2"
                  aria-label="Send message"
                >
                  <span className="hidden sm:block font-bold pl-1 text-sm uppercase tracking-wider">Send</span>
                  <Send size={20} />
                </motion.button>
              </form>
              
              <p className="text-center text-[10px] text-slate-500 mt-4 font-bold uppercase tracking-widest">
                AI-Powered Election Intelligence • November 2026
              </p>
            </div>
          </main>
        </div>

        {toast && (
            <Toast 
                message={toast.message} 
                type={toast.type} 
                onClose={() => setToast(null)} 
            />
        )}
      </div>
    </ProtectedRoute>
  );
}
