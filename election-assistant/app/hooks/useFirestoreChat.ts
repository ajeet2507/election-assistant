import { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp, getDocs, limit, doc, setDoc } from 'firebase/firestore';
import { db, auth } from '@/app/lib/firebase';
import { useApi } from './useApi';

export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: Date;
}

export function useFirestoreChat(chatId: string = 'default') {
  const [messages, setMessages] = useState<Message[]>([]);
  const { data, loading, error, request } = useApi<{ text: string }>('/api/chat', 'POST');

  useEffect(() => {
    if (!auth.currentUser) return;

    const messagesRef = collection(db, `users/${auth.currentUser.uid}/chats/${chatId}/messages`);
    const q = query(messagesRef, orderBy('timestamp', 'asc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const newMessages = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          role: data.role,
          content: data.content,
          timestamp: data.timestamp?.toDate() || new Date(),
        } as Message;
      });

      // Add a default welcome message if empty
      if (newMessages.length === 0) {
        setMessages([{
          id: 'welcome',
          role: 'model',
          content: "Hello! I'm your Election Assistant. I can help you with voting procedures, booth locations, and important dates. How can I assist you today?",
          timestamp: new Date()
        }]);
      } else {
        setMessages(newMessages);
      }
    });

    return () => unsubscribe();
  }, [chatId]);

  const sendMessage = async (content: string) => {
    if (!auth.currentUser || !content.trim()) return;

    const messagesRef = collection(db, `users/${auth.currentUser.uid}/chats/${chatId}/messages`);

    // 1. Optimistically write user message to Firestore
    await addDoc(messagesRef, {
      role: 'user',
      content,
      timestamp: serverTimestamp()
    });

    // Format history for Gemini API
    // We only take the last 10 messages for context to avoid huge payloads
    const recentHistory = messages.slice(-10).map(m => ({
      role: m.role,
      parts: [{ text: m.content }]
    }));

    // 2. Call the API
    try {
      const response = await request({ message: content, history: recentHistory });
      
      // 3. Write AI response to Firestore
      if (response?.text) {
        await addDoc(messagesRef, {
          role: 'model',
          content: response.text,
          timestamp: serverTimestamp()
        });
      }
    } catch (err) {
      console.error("Error sending message:", err);
      throw err; // Let the UI handle the error state
    }
  };

  return { messages, loading, error, sendMessage };
}
