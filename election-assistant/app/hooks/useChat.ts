import { useApi } from './useApi';

export function useChat() {
  const { data, loading, error, request } = useApi<{ text: string }>('/api/chat', 'POST');

  const sendMessage = async (message: string, history: any[] = []) => {
    return await request({ message, history });
  };

  return { response: data?.text, loading, error, sendMessage };
}
