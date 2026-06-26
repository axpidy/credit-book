"use client";

import { useState, useEffect, useCallback, useRef } from "react";

/**
 * Client-side cache untuk data yang di-fetch dari server actions.
 * Menyimpan data di memory cache sehingga navigasi antar halaman 
 * tidak perlu re-fetch dari server (instant).
 * 
 * Cache akan di-reset setelah 5 menit atau bisa di-invalidate manual.
 */

interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

const clientCache = new Map<string, CacheEntry<any>>();
const CACHE_TTL = 30 * 1000; // 30 detik saja, biar data selalu segar

/**
 * Hook untuk fetch data dengan client-side caching.
 * 
 * @param key - Unique cache key
 * @param fetcher - Function to fetch data (server action)
 * @param options.prefetch - Prefetch data on mount
 * @param options.ttl - Custom TTL in ms
 */
export function useClientData<T>(
  key: string,
  fetcher: () => Promise<T>,
  options?: { prefetch?: boolean; ttl?: number }
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const fetchData = useCallback(async (useCache = true) => {
    if (useCache) {
      const cached = clientCache.get(key);
      if (cached && Date.now() - cached.timestamp < (options?.ttl || CACHE_TTL)) {
        setData(cached.data);
        setLoading(false);
        return;
      }
    }
    setLoading(true);
    setError(null);
    try {
      const result = await fetcherRef.current();
      clientCache.set(key, { data: result, timestamp: Date.now() });
      setData(result);
    } catch (err: any) {
      setError(err.message || "Gagal memuat data");
    } finally {
      setLoading(false);
    }
  }, [key, options?.ttl]);

  useEffect(() => {
    fetchData(true);
  }, [key, fetchData]);

  const refresh = useCallback(() => {
    clientCache.delete(key);
    fetchData(false);
  }, [key, fetchData]);

  const updateCache = useCallback(
    (newData: T) => {
      clientCache.set(key, { data: newData, timestamp: Date.now() });
      setData(newData);
    },
    [key]
  );

  return { data, loading, error, refresh, updateCache };
}

/**
 * Prefetch data into client cache (for hover prefetching).
 * Call this in Link's onMouseEnter handler.
 */
export function prefetchData<T>(key: string, fetcher: () => Promise<T>) {
  const cached = clientCache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) return;

  // Fire and forget - just cache it
  fetcher().then((data) => {
    clientCache.set(key, { data, timestamp: Date.now() });
  }).catch(() => {
    // Silent fail for prefetch
  });
}

/**
 * Invalidate cache entries by key prefix
 */
export function invalidateClientCache(prefix: string) {
  const keys = Array.from(clientCache.keys());
  for (const key of keys) {
    if (key.startsWith(prefix)) {
      clientCache.delete(key);
    }
  }
}