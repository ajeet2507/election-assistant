import { useApi } from './useApi';

interface ChatHistoryItem {
  role: 'user' | 'model';
  parts: { text: string }[];
}

export function useChat() {
  const { data, loading, error, request } = useApi<{ text: string }>('/api/chat', 'POST');

  const sendMessage = async (message: string, history: ChatHistoryItem[] = []) => {
    return await request({ message, history });
  };

  return { response: data?.text, loading, error, sendMessage };
}
