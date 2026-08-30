import { readFileSync } from "node:fs";
import { resolve } from "node:path";

/** Loads .env.local for the seed/reset scripts (no framework env injection here). */
export function loadEnv() {
  const path = resolve(process.cwd(), ".env.local");
  let raw = "";
  try {
    raw = readFileSync(path, "utf8");
  } catch {
    throw new Error(`Missing ${path} — copy .env.example and fill it in.`);
  }
  for (const line of raw.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const value = trimmed.slice(eq + 1).trim();
    if (!(key in process.env)) process.env[key] = value;
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const adminEmail = process.env.ADMIN_EMAIL;
  if (!url || !url.startsWith("http")) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL is missing or invalid in .env.local");
  }
  if (!serviceKey || serviceKey.length < 20) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY is missing in .env.local");
  }
  return { url, serviceKey, adminEmail };
}
