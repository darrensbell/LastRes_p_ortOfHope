interface CacheEntry<T> {
  data: T;
  timestamp: number;
  expiry: number;
}

const cacheStorage = new Map<string, CacheEntry<any>>();
const pendingRequests = new Map<string, Promise<any>>();

// Default TTL: 5 minutes
const DEFAULT_TTL = 5 * 60 * 1000;

export const requestCache = {
  get: <T>(key: string): T | null => {
    const entry = cacheStorage.get(key);
    if (!entry) return null;
    return entry.data;
  },

  set: <T>(key: string, data: T, ttl: number = DEFAULT_TTL): void => {
    cacheStorage.set(key, {
      data,
      timestamp: Date.now(),
      expiry: Date.now() + ttl,
    });
  },

  clear: (): void => {
    cacheStorage.clear();
    pendingRequests.clear();
  },

  /**
   * [05] Request Deduplication & [06] Stale-While-Revalidate
   *
   * @param key Unique cache key
   * @param fetcher Async function to fetch data
   * @param ttl Time to live in ms
   * @returns Promise<T>
   */
  wrap: async <T>(
    key: string,
    fetcher: () => Promise<T>,
    ttl: number = DEFAULT_TTL,
  ): Promise<T> => {
    const cached = cacheStorage.get(key);
    const now = Date.now();

    // 1. Fresh Cache: Return immediately
    if (cached && now < cached.expiry) {
      return cached.data;
    }

    // 2. Dedup: Return existing promise if in flight
    if (pendingRequests.has(key)) {
      return pendingRequests.get(key) as Promise<T>;
    }

    // 3. Prepare Fetch Operation
    const fetchPromise = fetcher()
      .then((data) => {
        requestCache.set(key, data, ttl);
        pendingRequests.delete(key);
        return data;
      })
      .catch((err) => {
        pendingRequests.delete(key);
        throw err;
      });

    // 4. SWR: If we have stale data (expired), return it immediately
    // while the fetchPromise runs in the background to update the cache.
    // The UI gets the stale data now. The NEXT read will be fresh.
    if (cached) {
      // Ensure other callers join this background fetch
      pendingRequests.set(key, fetchPromise);
      return Promise.resolve(cached.data);
    }

    // 5. No cache: Return the fetch promise (Wait for network)
    pendingRequests.set(key, fetchPromise);
    return fetchPromise;
  },
};
