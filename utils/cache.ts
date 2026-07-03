interface CacheItem<T> {
  timestamp: number;
  data: T;
}

const get = <T>(key: string, maxAgeInSeconds: number): T | null => {
  try {
    const itemStr = sessionStorage.getItem(key);
    if (!itemStr) {
      return null;
    }

    const item: CacheItem<T> = JSON.parse(itemStr);
    const now = new Date().getTime();

    if (now - item.timestamp > maxAgeInSeconds * 1000) {
      sessionStorage.removeItem(key);
      return null;
    }

    return item.data;
  } catch (error) {
    console.warn(`Error reading from cache for key "${key}":`, error);
    sessionStorage.removeItem(key); // Clear corrupted item
    return null;
  }
};

const set = <T>(key: string, data: T): void => {
  try {
    const item: CacheItem<T> = {
      timestamp: new Date().getTime(),
      data,
    };
    sessionStorage.setItem(key, JSON.stringify(item));
  } catch (error) {
    console.error(`Error writing to cache for key "${key}":`, error);
  }
};

const clear = (key: string): void => {
  try {
    sessionStorage.removeItem(key);
  } catch (error) {
    console.error(`Error clearing cache for key "${key}":`, error);
  }
};

const cache = {
  get,
  set,
  clear,
};

export default cache;
