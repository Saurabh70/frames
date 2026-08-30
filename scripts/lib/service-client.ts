import { createClient } from "@supabase/supabase-js";
import type { Database } from "../../src/lib/types/database";
import { loadEnv } from "./env";

/**
 * Service-role Supabase client — bypasses RLS. ONLY for scripts/ (seed, reset).
 * Never import this from anything under src/.
 */
export function serviceClient() {
  const { url, serviceKey, adminEmail } = loadEnv();
  const client = createClient<Database>(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return { client, adminEmail };
}
