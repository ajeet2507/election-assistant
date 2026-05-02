import { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '@/app/lib/firebase';
import { useApi } from './useApi';

export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: Date;
}

export function useFirestoreChat(chatId: string = 'default', language: string = 'English') {
  const [messages, setMessages] = useState<Message[]>([]);
  const [streamingMessage, setStreamingMessage] = useState<string | null>(null);
  const { loading, error, stream } = useApi<{ text: string }>('/api/chat', 'POST');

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

    // 2. Call the Stream
    try {
      const reader = await stream({ 
        message: content, 
        history: recentHistory,
        language 
      });
      const decoder = new TextDecoder();
      let fullText = '';

      setStreamingMessage(''); // Initialize stream UI

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        const chunk = decoder.decode(value, { stream: true });
        fullText += chunk;
        setStreamingMessage(fullText);
      }
      
      // 3. Write AI response to Firestore once complete
      if (fullText) {
        await addDoc(messagesRef, {
          role: 'model',
          content: fullText,
          timestamp: serverTimestamp()
        });
      }
      setStreamingMessage(null);
    } catch (err) {
      console.error("Error sending message:", err);
      setStreamingMessage(null);
      throw err;
    }
  };

  // Combine Firestore messages with the active stream
  const allMessages = [...messages];
  if (streamingMessage !== null) {
    allMessages.push({
      id: 'streaming',
      role: 'model',
      content: streamingMessage,
      timestamp: new Date(),
    });
  }

  return { messages: allMessages, loading, error, sendMessage };
}
