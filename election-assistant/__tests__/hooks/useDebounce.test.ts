import { renderHook, act } from '@testing-library/react';
import { useDebounce } from '../../app/hooks/useDebounce';

describe('useDebounce hook', () => {
  jest.useFakeTimers();

  afterEach(() => {
    jest.useRealTimers();
    jest.useFakeTimers();
  });

  it('should return the initial value immediately', () => {
    const { result } = renderHook(() => useDebounce('initial', 500));
    expect(result.current).toBe('initial');
  });

  it('should debounce the value change', () => {
    const { result, rerender } = renderHook(
      ({ value, delay }) => useDebounce(value, delay),
      {
        initialProps: { value: 'initial', delay: 500 },
      }
    );

    // Update value
    rerender({ value: 'updated', delay: 500 });

    // Should still be initial immediately
    expect(result.current).toBe('initial');

    // Advance time by 250ms
    act(() => {
      jest.advanceTimersByTime(250);
    });
    expect(result.current).toBe('initial');

    // Advance time by another 250ms
    act(() => {
      jest.advanceTimersByTime(250);
    });
    expect(result.current).toBe('updated');
  });

  it('should reset timer if value changes before delay', () => {
    const { result, rerender } = renderHook(
      ({ value, delay }) => useDebounce(value, delay),
      {
        initialProps: { value: 'initial', delay: 500 },
      }
    );

    rerender({ value: 'change 1', delay: 500 });
    
    act(() => {
      jest.advanceTimersByTime(300);
    });
    
    rerender({ value: 'change 2', delay: 500 });

    act(() => {
      jest.advanceTimersByTime(300);
    });
    
    // Total 600ms passed, but only 300ms since last change
    expect(result.current).toBe('initial');

    act(() => {
      jest.advanceTimersByTime(200);
    });
    expect(result.current).toBe('change 2');
  });
});
