"use client";

import { useEffect, useState } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { getSupabase } from "@/lib/supabase";

type PresenceMeta = { writing: boolean };

// Realtime Presence: how many people have this collection open right now,
// and how many of them are writing a note. Nothing is stored in the database.
// "Writing" is detected from focus on any textarea on the page, so the
// writing form needs no changes to take part.
export function usePresence(slug: string) {
  const [reading, setReading] = useState(0);
  const [writing, setWriting] = useState(0);
  const [live, setLive] = useState(false);

  useEffect(() => {
    let channel: RealtimeChannel;
    try {
      channel = getSupabase().channel(`presence:${slug}`, {
        config: { presence: { key: crypto.randomUUID() } },
      });
    } catch {
      return; // Supabase not configured: just show nothing.
    }

    let me: PresenceMeta = { writing: false };
    let subscribed = false;

    const recount = () => {
      const state = channel.presenceState<PresenceMeta>();
      const people = Object.values(state);
      setReading(people.length);
      setWriting(people.filter((metas) => metas.some((m) => m.writing)).length);
    };

    const update = (next: boolean) => {
      if (me.writing === next) return;
      me = { writing: next };
      if (subscribed) channel.track(me);
    };

    const onFocusIn = (e: FocusEvent) => {
      if (e.target instanceof HTMLTextAreaElement) update(true);
    };
    const onFocusOut = (e: FocusEvent) => {
      if (e.target instanceof HTMLTextAreaElement) update(false);
    };

    channel
      .on("presence", { event: "sync" }, recount)
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          subscribed = true;
          setLive(true);
          channel.track(me);
        } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT" || status === "CLOSED") {
          setLive(false);
        }
      });

    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);

    return () => {
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
      getSupabase().removeChannel(channel);
    };
  }, [slug]);

  return { reading, writing, live };
}
