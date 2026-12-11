import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;

// Browser Supabase client (public publishable/anon key only), created on first use
// so server pre-rendering never needs the keys.
export function getSupabase(): SupabaseClient {
  if (client) return client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error("Supabase is not configured: set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
  }
  // A path like "/sb" means the database is proxied on this same site (self-hosted), so it works on any domain.
  client = createBrowserClient(url.startsWith("/") ? window.location.origin + url : url, key);
  return client;
}
