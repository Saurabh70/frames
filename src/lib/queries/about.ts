import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { About } from "@/lib/types";
import { safeQuery } from "./guard";

export function getAbout(): Promise<About | null> {
  return safeQuery<About | null>("about", null, async () => {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("about")
      .select("*")
      .limit(1)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ?? null;
  });
}
