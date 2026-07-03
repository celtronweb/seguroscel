import { useState, useCallback, Dispatch, SetStateAction } from 'react';
import cache from '../utils/cache';

const useCachedState = <T>(
  key: string,
  initialValue: T,
  maxAgeInSeconds: number = 300 // Default 5 minutes
): [T, Dispatch<SetStateAction<T>>] => {
  
  const [state, setState] = useState<T>(() => {
    const cachedData = cache.get<T>(key, maxAgeInSeconds);
    return cachedData !== null ? cachedData : initialValue;
  });

  const setCachedState = useCallback((value: SetStateAction<T>) => {
    setState(prev => {
      const valueToStore = value instanceof Function ? value(prev) : value;
      cache.set(key, valueToStore);
      return valueToStore;
    });
  }, [key]);

  return [state, setCachedState];
};

export default useCachedState;
