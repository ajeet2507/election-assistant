import { renderHook, act } from '@testing-library/react';
import { useApi } from '../../app/hooks/useApi';

// Mock global fetch
global.fetch = jest.fn();

// Mock local firebase lib (already in jest.setup.ts but we can override if needed)
import { auth } from '@/app/lib/firebase';

describe('useApi hook', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should initialize with correct state', () => {
    const { result } = renderHook(() => useApi('/api/test'));
    expect(result.current.data).toBeNull();
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it('should inject auth token and return data on success', async () => {
    const mockData = { id: 1, name: 'Test' };
    const mockToken = 'fake-token';
    
    // Mock getIdToken
    (auth.currentUser as any).getIdToken = jest.fn().mockResolvedValue(mockToken);
    
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true, data: mockData }),
    });

    const { result } = renderHook(() => useApi<typeof mockData>('/api/test', 'POST'));

    let response;
    await act(async () => {
      response = await result.current.request({ param: 'value' });
    });

    expect(auth.currentUser?.getIdToken).toHaveBeenCalled();
    expect(global.fetch).toHaveBeenCalledWith('/api/test', expect.objectContaining({
      method: 'POST',
      headers: expect.objectContaining({
        'Authorization': `Bearer ${mockToken}`
      }),
      body: JSON.stringify({ param: 'value' })
    }));
    
    expect(result.current.data).toEqual(mockData);
    expect(result.current.loading).toBe(false);
    expect(response).toEqual(mockData);
  });

  it('should handle API errors correctly', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 400,
      json: async () => ({ success: false, error: 'Bad Request' }),
    });

    const { result } = renderHook(() => useApi('/api/test'));

    await act(async () => {
      try {
        await result.current.request();
      } catch (e) {
        // Expected
      }
    });

    expect(result.current.error).toBe('Bad Request');
    expect(result.current.loading).toBe(false);
    expect(result.current.data).toBeNull();
  });
});
