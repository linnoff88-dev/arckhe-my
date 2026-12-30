import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@/types/database";
import { getSupabaseAnonEnv } from "./env";

export function createClient() {
  const { url, anonKey } = getSupabaseAnonEnv();
  return createBrowserClient<Database>(url, anonKey);
}
