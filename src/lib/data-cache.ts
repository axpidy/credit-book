import { cache } from "react";
import { unstable_cache as nextCache } from "next/cache";

/**
 * Data cache utility untuk Next.js App Router.
 * Menggabungkan React cache() (dedup in-flight requests)
 * dengan Next.js unstable_cache (persistent cache across requests).
 * 
 * Gunakan ini untuk server actions / server components yang fetch data.
 * Tidak perlu export force-dynamic — cache akan otomatis di-revalidate
 * saat ada mutasi (create/update/delete) via revalidatePath.
 */

type CacheOptions = {
  /** Cache TTL in seconds (default: 60 = 1 menit) */
  revalidate?: number;
  /** Cache tags untuk revalidation on-demand */
  tags?: string[];
};

const DEFAULT_REVALIDATE = 60; // 1 menit

/**
 * Wrapper untuk server data fetching dengan caching.
 * 
 * Contoh:
 * ```ts
 * export const getDashboardStats = cached(async () => {
 *   // ... fetch logic
 * }, ['dashboard-stats'], { revalidate: 120 })
 * ```
 */
export function cached<T>(
  fn: () => Promise<T>,
  key: string[],
  options?: CacheOptions
): () => Promise<T> {
  const { revalidate = DEFAULT_REVALIDATE, tags = [] } = options || {};

  // Pertama: dedup dengan React cache (untuk request yang sama di tree yang sama)
  const cachedFn = cache(async () => {
    // Kedua: persist dengan Next.js cache (lintas request)
    return nextCache(
      async () => {
        try {
          return await fn();
        } catch (error) {
          console.error(`[Cache] Error for key "${key.join(":")}":`, error);
          throw error;
        }
      },
      key,
      {
        revalidate,
        tags: [...tags, ...key],
      }
    )();
  });

  return cachedFn;
}

/**
 * Cache tags yang digunakan untuk revalidation.
 * Panggil revalidateTag(tag) dari server action setelah mutasi data.
 */
export const CACHE_TAGS = {
  DASHBOARD: "dashboard",
  LOANS: "loans",
  BORROWERS: "borrowers",
  PAYMENTS: "payments",
} as const;