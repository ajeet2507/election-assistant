import { useState, useCallback } from 'react';
import { auth } from '@/app/lib/firebase';

type ApiState<T> = {
  data: T | null;
  loading: boolean;
  error: string | null;
};

export function useApi<T, D = unknown>(url: string, method: 'GET' | 'POST' = 'GET') {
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
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      setState(s => ({ ...s, loading: false, error: errorMessage }));
      throw err;
    }
  }, [url, method]);

  const stream = useCallback(async (body?: D) => {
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

      if (!res.ok) {
        const result = await res.json().catch(() => ({}));
        throw new Error(result.error || 'An unexpected error occurred');
      }

      if (!res.body) {
        throw new Error('No response body');
      }

      setState(s => ({ ...s, loading: false }));
      return res.body.getReader();
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      setState(s => ({ ...s, loading: false, error: errorMessage }));
      throw err;
    }
  }, [url, method]);

  return { ...state, request, stream };
}
