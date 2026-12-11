"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { getSupabase } from "@/lib/supabase";
import { categoryLabel, MAX_RECIPIENT, recipientKey, type Category } from "@/lib/useMomentNotes";
import { momentHref } from "@/lib/useMoments";
import { timeAgo } from "@/lib/format";
import { themeFor } from "@/lib/theme";
import { NoteText } from "./NoteText";

type Found = {
  id: string;
  body: string;
  category: Category | null;
  created_at: string;
  recipient: string;
  moments: { title: string; slug: string } | null;
};

type Result = { name: string; notes: Found[] } | null;

/** Type a name, read every note anyone left for it, across every collection. No account: a name is just a label. */
export function ForYouView({ onClose, onWrite }: { onClose: () => void; onWrite: () => void }) {
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [result, setResult] = useState<Result>(null);
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => inputRef.current?.focus(), []);

  async function look(e: React.FormEvent) {
    e.preventDefault();
    const key = recipientKey(name);
    if (!key || busy) return;
    setBusy(true);
    setFailed(false);
    try {
      const { data, error } = await getSupabase()
        .from("notes")
        .select("id, body, category, created_at, recipient, moments(title, slug)")
        .eq("recipient_key", key)
        .order("created_at", { ascending: false })
        .limit(100);
      if (error) throw error;
      setResult({ name: name.trim().replace(/\s+/g, " "), notes: (data ?? []) as unknown as Found[] });
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  const found = result?.notes ?? [];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Notes left for you"
      onKeyDown={(e) => e.key === "Escape" && onClose()}
      className="overlay-in fixed inset-0 z-40 overflow-y-auto bg-ink text-bone"
    >
      <div className="tag flex items-start justify-between gap-4 px-4 pt-4 sm:px-6">
        <p className="font-semibold">Left for you</p>
        <button type="button" onClick={onClose} className="under">Close (Esc)</button>
      </div>

      <form onSubmit={look} className="px-4 pb-10 pt-10 sm:px-6 sm:pt-16">
        <h2
          className="max-w-[12ch] text-[clamp(2.75rem,8vw,7.5rem)] font-extrabold leading-[0.9] tracking-[-0.035em]"
          style={{ fontVariationSettings: '"wdth" 120' }}
        >
          Did someone leave you a note?
        </h2>
        <div className="mt-10 flex max-w-3xl flex-wrap items-end gap-x-5 gap-y-4">
          <div className="min-w-0 flex-1 basis-64">
            <label htmlFor={inputId} className="tag opacity-70">Your first name</label>
            <input
              id={inputId}
              ref={inputRef}
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={MAX_RECIPIENT}
              autoComplete="off"
              spellCheck={false}
              className="mt-1 block w-full border-b-2 border-current bg-transparent pb-1 text-[clamp(1.75rem,4vw,3rem)] font-extrabold tracking-[-0.03em] focus:outline-none"
            />
          </div>
          <button type="submit" disabled={!recipientKey(name) || busy} className="tag chip min-h-12 bg-bone px-6 text-ink disabled:opacity-40">
            {busy ? "Looking…" : "Look →"}
          </button>
        </div>
        <p className="tag mt-4 max-w-md opacity-50">
          Names aren’t accounts. Anyone who types a name sees the same notes.
        </p>
        {failed && <p role="alert" className="tag mt-6 font-semibold">Couldn’t look that up. Try again.</p>}
      </form>

      {result && (
        <section aria-live="polite" aria-label={`Notes for ${result.name}`}>
          <p className="tag border-t border-bone/15 px-4 py-4 sm:px-6">
            {found.length === 0
              ? `Nothing for “${result.name}” yet.`
              : `${found.length} ${found.length === 1 ? "note" : "notes"} for ${result.name}`}
          </p>
          {found.length === 0 ? (
            <div className="px-4 pb-16 sm:px-6">
              <p
                className="max-w-[16ch] text-[clamp(2rem,5vw,4.5rem)] font-extrabold leading-[0.95] tracking-[-0.035em]"
                style={{ fontVariationSettings: '"wdth" 110' }}
              >
                Maybe someone’s still working up the nerve.
              </p>
              <button type="button" onClick={onWrite} className="tag chip mt-8 bg-bone text-ink">
                Leave one for someone else +
              </button>
            </div>
          ) : (
            <ol>
              {found.map((n) => {
                const t = themeFor(n.category);
                return (
                  <li key={n.id} className="flex min-h-[70svh] flex-col justify-between gap-10 px-4 py-6 sm:px-6" style={{ background: t.bg, color: t.fg }}>
                    <p className="tag">To {n.recipient}</p>
                    <NoteText as="blockquote" text={n.body} animate={false} />
                    <p className="tag flex flex-wrap justify-between gap-2">
                      <span>{categoryLabel(n.category)} · {timeAgo(n.created_at)}</span>
                      {n.moments && (
                        <Link href={momentHref(n.moments.slug)} onClick={onClose} className="under">
                          {n.moments.title} ↗
                        </Link>
                      )}
                    </p>
                  </li>
                );
              })}
            </ol>
          )}
        </section>
      )}
    </div>
  );
}
