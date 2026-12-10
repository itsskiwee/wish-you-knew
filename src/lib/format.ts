/** Archival reference, e.g. 7 -> "No. 007". */
export function refNo(n: number) {
  return `No. ${String(Math.max(n, 0)).padStart(3, "0")}`;
}

export function timeAgo(iso: string) {
  const seconds = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  return new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

/** True when the public Supabase env vars are present at build time. */
export const supabaseConfigured =
  !!process.env.NEXT_PUBLIC_SUPABASE_URL &&
  !process.env.NEXT_PUBLIC_SUPABASE_URL.includes("YOUR-PROJECT") &&
  !!process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
