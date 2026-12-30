/**
 * Fallback de build: o @supabase/ssr lanca se URL ou anon key estiverem vazias,
 * o que impede `next build` de prerenderizar paginas publicas sem .env.local.
 * Em producao as variaveis reais sempre tem precedencia.
 */
export function getSupabaseAnonEnv() {
  return {
    url: process.env.NEXT_PUBLIC_SUPABASE_URL || "http://localhost:54321",
    anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder-anon-key",
  };
}
