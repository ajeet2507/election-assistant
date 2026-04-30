"use client";

import React, { useState, useEffect, useRef } from 'react';
import { Sidebar } from '../components/Sidebar';
import { Navbar } from '../components/Navbar';
import { Button } from '../components/Button';
import { Send, Bot, User, Plus, Image as ImageIcon, MapPin } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ProtectedRoute } from "@/app/components/ProtectedRoute";

interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: Date;
}

const SUGGESTED_PROMPTS = [
  "How do I register to vote?",
  "Find polling booths near Mumbai",
  "Election timeline 2026",
  "What documents do I need?"
];

export default function ChatPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'model',
      content: "Hello! I'm your Election Assistant. I can help you with voting procedures, booth locations, and important dates. How can I assist you today?",
      timestamp: new Date()
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date()
    };

    setMessages((prev) => [...prev, userMessage]);
    const currentInput = input;
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          message: currentInput,
          history: messages.map(m => ({
            role: m.role,
            parts: [{ text: m.content }]
          }))
        }),
      });

      const data = await response.json();
      
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: data.text || "I'm sorry, I encountered an error. Please try again.",
        timestamp: new Date()
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error("Chat Error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-slate-50 flex font-sans overflow-hidden">
        <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />
        
        <div className="flex-1 flex flex-col lg:pl-72 h-screen relative z-10 transition-all duration-300">
          <Navbar onMenuClick={() => setSidebarOpen(true)} />
          
          <main className="flex-1 flex flex-col max-w-5xl mx-auto w-full p-4 lg:p-8 overflow-hidden relative">
            
            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto pr-2 space-y-8 pb-10 scrollbar-hide">
              <AnimatePresence initial={false}>
                {messages.map((msg) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`flex max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'} items-end space-x-2`}>
                      <div className={`flex-shrink-0 w-10 h-10 rounded-2xl flex items-center justify-center shadow-md ${
                        msg.role === 'user' ? 'bg-indigo-600 text-white ml-3' : 'bg-white text-indigo-600 mr-3'
                      }`}>
                        {msg.role === 'user' ? <User size={20} /> : <Bot size={20} />}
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
              
              {isLoading && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
                  <div className="flex items-center space-x-2 bg-white px-6 py-4 rounded-[2rem] rounded-tl-sm border border-slate-100 shadow-sm">
                    <div className="flex space-x-1">
                      <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6 }} className="w-2 h-2 bg-indigo-300 rounded-full" />
                      <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.1 }} className="w-2 h-2 bg-indigo-400 rounded-full" />
                      <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }} className="w-2 h-2 bg-indigo-500 rounded-full" />
                    </div>
                  </div>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="mt-auto pt-4 relative z-10">
              {/* Suggested Prompts */}
              {messages.length === 1 && (
                <div className="flex flex-wrap gap-2 mb-6 justify-center">
                  {SUGGESTED_PROMPTS.map((prompt) => (
                    <Button 
                      key={prompt} 
                      variant="secondary" 
                      size="sm"
                      className="!rounded-full border-none bg-white hover:bg-indigo-50 hover:text-indigo-600 transition-all shadow-sm"
                      onClick={() => { setInput(prompt); }}
                    >
                      {prompt}
                    </Button>
                  ))}
                </div>
              )}

              <form 
                onSubmit={handleSubmit}
                className="glass-card !bg-white p-2 rounded-[2.5rem] flex items-center space-x-2 shadow-2xl shadow-indigo-100"
              >
                <div className="flex space-x-1 pl-2">
                  <button type="button" className="p-3 text-slate-400 hover:text-indigo-600 hover:bg-slate-50 rounded-full transition-all">
                    <Plus size={22} />
                  </button>
                  <button type="button" className="hidden sm:block p-3 text-slate-400 hover:text-indigo-600 hover:bg-slate-50 rounded-full transition-all">
                    <ImageIcon size={22} />
                  </button>
                  <button type="button" className="hidden sm:block p-3 text-slate-400 hover:text-indigo-600 hover:bg-slate-50 rounded-full transition-all">
                    <MapPin size={22} />
                  </button>
                </div>

                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask me anything about the election..."
                  className="flex-1 bg-transparent border-none focus:outline-none focus:ring-0 text-slate-700 placeholder-slate-400 py-4 text-base"
                  disabled={isLoading}
                />

                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  type="submit"
                  disabled={!input.trim() || isLoading}
                  className="bg-indigo-600 text-white p-4 rounded-[2rem] shadow-lg shadow-indigo-200 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center space-x-2"
                >
                  <span className="hidden sm:block font-bold pl-1">Send</span>
                  <Send size={20} />
                </motion.button>
              </form>
              
              <p className="text-center text-[10px] text-slate-400 mt-4 font-bold uppercase tracking-widest">
                AI-Powered Election Intelligence • November 2026
              </p>
            </div>

          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
