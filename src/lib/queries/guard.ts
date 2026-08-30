import "server-only";
import { isSupabaseConfigured } from "@/lib/supabase/env";

/**
 * Runs a public read query, returning `fallback` if Supabase isn't configured
 * yet or the query throws. Keeps the public site rendering an empty state
 * instead of a 500 during first-time setup or a transient outage.
 */
export async function safeQuery<T>(
  label: string,
  fallback: T,
  fn: () => Promise<T>,
): Promise<T> {
  if (!isSupabaseConfigured) return fallback;
  try {
    return await fn();
  } catch (error) {
    console.error(
      `[query:${label}]`,
      error instanceof Error ? error.message : error,
    );
    return fallback;
  }
}
