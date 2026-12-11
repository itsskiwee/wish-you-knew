"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { getSupabase } from "@/lib/supabase";
import { PEOPLE_SLUG } from "@/lib/useMoments";

/** Who the note is for. No pick shows as "Someone". */
export const CATEGORIES = ["Crush", "Friend", "Family", "Ex", "Stranger"] as const;
export type Category = (typeof CATEGORIES)[number];
export const categoryLabel = (c: Category | null) => c ?? "Someone";

export const MIN_LENGTH = 10;
export const MAX_LENGTH = 400;

export type Moment = {
  id: string;
  slug: string;
  title: string;
  prompt: string;
};

export type Note = {
  id: string;
  moment_id: string;
  body: string;
  category: Category | null;
  status: "published" | "hidden";
  created_at: string;
  recipient: string | null;
};

export type LoadState = "loading" | "ready" | "missing" | "error";
export type LiveState = "connecting" | "live" | "reconnecting" | "offline";

export const NOTE_COLUMNS = "id, moment_id, body, category, status, created_at, recipient";
export const MAX_RECIPIENT = 40;

/** Same rule as the database's recipient_key: trimmed, single spaces, lower-case. */
export const recipientKey = (name: string) => name.trim().replace(/\s+/g, " ").toLowerCase();

export function useMomentNotes(slug: string) {
  const [moment, setMoment] = useState<Moment | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [count, setCount] = useState(0);
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [liveState, setLiveState] = useState<LiveState>("connecting");
  const [freshIds, setFreshIds] = useState<Set<string>>(() => new Set());
  const hasSubscribed = useRef(false);
  const knownIds = useRef<Set<string>>(new Set());

  const mergeNote = useCallback((note: Note, fresh: boolean) => {
    if (note.status !== "published" || knownIds.current.has(note.id)) return;
    knownIds.current.add(note.id);
    setNotes((current) => [note, ...current]);
    setCount((c) => c + 1);
    if (fresh) {
      setFreshIds((ids) => new Set(ids).add(note.id));
    }
  }, []);

  const loadNotes = useCallback(
    async (momentId: string) => {
      const { data, count: total, error } = await getSupabase()
        .from("notes")
        .select(NOTE_COLUMNS, { count: "exact" })
        .eq("moment_id", momentId)
        .order("created_at", { ascending: false })
        .limit(200);
      if (error) throw error;
      const rows = (data ?? []) as Note[];
      knownIds.current = new Set(rows.map((n) => n.id));
      setNotes(rows);
      setCount(total ?? data?.length ?? 0);
    },
    [],
  );

  const load = useCallback(async () => {
    setLoadState("loading");
    try {
      const { data, error } = await getSupabase()
        .from("moments")
        .select("id, slug, title, prompt")
        .eq("slug", slug)
        .maybeSingle();
      if (error) throw error;
      if (!data) {
        setLoadState("missing");
        return;
      }
      setMoment(data as Moment);
      await loadNotes(data.id);
      setLoadState("ready");
    } catch {
      setLoadState("error");
    }
  }, [slug, loadNotes]);

  // Initial load.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!cancelled) await load();
    })();
    return () => {
      cancelled = true;
    };
  }, [load]);

  // Realtime: new published notes for this moment only.
  const momentId = moment?.id;
  useEffect(() => {
    if (!momentId) return;
    let channel: RealtimeChannel | null = getSupabase()
      .channel(`notes:${momentId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notes",
          filter: `moment_id=eq.${momentId}`,
        },
        (payload) => mergeNote(payload.new as Note, true),
      )
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          // After a reconnect, reload so nothing published meanwhile is missed.
          if (hasSubscribed.current) {
            loadNotes(momentId).catch(() => setLoadState("error"));
          }
          hasSubscribed.current = true;
          setLiveState("live");
        } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          setLiveState("reconnecting");
        } else if (status === "CLOSED") {
          setLiveState("offline");
        }
      });

    const goOffline = () => setLiveState("offline");
    const goOnline = () => setLiveState("reconnecting");
    window.addEventListener("offline", goOffline);
    window.addEventListener("online", goOnline);

    return () => {
      window.removeEventListener("offline", goOffline);
      window.removeEventListener("online", goOnline);
      if (channel) getSupabase().removeChannel(channel);
      channel = null;
      hasSubscribed.current = false;
    };
  }, [momentId, mergeNote, loadNotes]);

  const addNote = useCallback(
    async (body: string, category: Category | null, recipient: string) => {
      if (!moment) throw new Error("Collection not loaded");
      const to = recipient.trim().replace(/\s+/g, " ");
      // A note to someone belongs in the people collection, not the life moment it was written from.
      let momentId = moment.id;
      if (to && slug !== PEOPLE_SLUG) {
        const { data: people, error: lookupError } = await getSupabase()
          .from("moments")
          .select("id")
          .eq("slug", PEOPLE_SLUG)
          .maybeSingle();
        if (lookupError) throw lookupError;
        if (!people) throw new Error("People collection missing");
        momentId = people.id as string;
      }
      const { data, error } = await getSupabase()
        .from("notes")
        .insert({ moment_id: momentId, body: body.trim(), category, recipient: to || null })
        .select(NOTE_COLUMNS)
        .single();
      if (error) throw error;
      if (momentId === moment.id) mergeNote(data as Note, true);
      return data as Note;
    },
    [moment, mergeNote, slug],
  );

  return { moment, notes, count, loadState, liveState, freshIds, addNote, reload: load };
}
