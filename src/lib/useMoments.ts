"use client";

import { useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";

export type MomentSummary = { slug: string; title: string; notes: number };

/** Every open moment with its published note count. Public read, no account needed. */
export function useMoments() {
  const [moments, setMoments] = useState<MomentSummary[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data, error } = await getSupabase()
          .from("moments")
          .select("slug, title, created_at, notes(count)")
          .order("created_at", { ascending: true });
        if (error) throw error;
        if (cancelled) return;
        setMoments(
          (data ?? []).map((m) => ({
            slug: m.slug as string,
            title: m.title as string,
            notes: (m.notes as { count: number }[] | null)?.[0]?.count ?? 0,
          })),
        );
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return { moments, failed };
}

/** The home page shows the General collection (anything you wish you'd known sooner);
 *  every other moment, the hackathon one included, lives at /m/<slug>. */
export const HOME_SLUG = "general";
/** Notes written to someone ("To Sam") always live here, whichever page they were written on. */
export const PEOPLE_SLUG = "never-said";
export const momentHref = (slug: string) => (slug === HOME_SLUG ? "/" : `/m/${slug}`);
