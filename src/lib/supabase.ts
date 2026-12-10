import { createBrowserClient } from "@supabase/ssr";

// Browser Supabase client. Uses the public (publishable/anon) key only.
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}
