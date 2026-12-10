"use client";

import { usePresence } from "@/lib/usePresence";

// "3 people here now · 1 writing a note" — powered by Supabase Realtime Presence.
export function LivePresence({ slug, className = "" }: { slug: string; className?: string }) {
  const { reading, writing, live } = usePresence(slug);
  if (!live || reading === 0) return null;

  const others = reading - 1;
  const here =
    others === 0
      ? "Just you here right now"
      : `${reading} people here right now`;

  return (
    <p className={`inline-flex items-center gap-2 text-sm ${className}`} aria-live="polite">
      <span aria-hidden className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-current opacity-60" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-current" />
      </span>
      <span>
        {here}
        {writing > 0 && (
          <>
            {" · "}
            <span className="italic">
              {writing === 1 ? "someone is writing a note…" : `${writing} people are writing notes…`}
            </span>
          </>
        )}
      </span>
    </p>
  );
}
