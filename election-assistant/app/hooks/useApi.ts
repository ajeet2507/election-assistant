import { useState, useCallback } from 'react';
import { auth } from '@/app/lib/firebase';

type ApiState<T> = {
  data: T | null;
  loading: boolean;
  error: string | null;
};

export function useApi<T, D = any>(url: string, method: 'GET' | 'POST' = 'GET') {
  const [state, setState] = useState<ApiState<T>>({
    data: null,
    loading: false,
    error: null,
  });

  const request = useCallback(async (body?: D) => {
    setState(s => ({ ...s, loading: true, error: null }));
    try {
      let token = null;
      if (auth.currentUser) {
        token = await auth.currentUser.getIdToken();
      }

      const res = await fetch(url, {
        method,
        headers: { 
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        body: body ? JSON.stringify(body) : undefined,
      });

      const result = await res.json();
      
      if (!res.ok || !result.success) {
        throw new Error(result.error || 'An unexpected error occurred');
      }

      setState({ data: result.data, loading: false, error: null });
      return result.data;
    } catch (err: any) {
      const errorMessage = err.message || 'An unexpected error occurred';
      setState({ data: null, loading: false, error: errorMessage });
      throw new Error(errorMessage);
    }
  }, [url, method]);

  return { ...state, request };
}
