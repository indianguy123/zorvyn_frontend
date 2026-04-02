import { useState, useEffect } from 'react';

/**
 * Debounce hook — delays updating the returned value until
 * the input stops changing for `delay` ms.
 * Use this for search/filter inputs to avoid firing an API call on every keystroke.
 */
export function useDebounce<T>(value: T, delay = 400): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}
