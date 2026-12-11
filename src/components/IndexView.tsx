"use client";

import { useEffect, useRef } from "react";
import { CATEGORIES, categoryLabel, type Category, type Note } from "@/lib/useMomentNotes";
import { DARK, pad, THEMES, themeFor } from "@/lib/theme";
import { ExperienceList } from "./ExperienceList";

type Props = {
  notes: Note[];
  numbers: Map<string, number>;
  filter: Category | "All";
  onFilter: (f: Category | "All") => void;
  onPick: (id: string) => void;
  onClose: () => void;
};

/** Every note at once, as a colour mosaic. */
export function IndexView({ notes, numbers, filter, onFilter, onPick, onClose }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => closeRef.current?.focus(), []);

  const tally = new Map<string, number>();
  notes.forEach((n) => n.category && tally.set(n.category, (tally.get(n.category) ?? 0) + 1));
  const shown = filter === "All" ? notes : notes.filter((n) => n.category === filter);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="All notes"
      onKeyDown={(e) => e.key === "Escape" && onClose()}
      className="overlay-in fixed inset-0 z-40 overflow-y-auto bg-ink text-bone"
    >
      <div className="sticky top-0 z-10 border-b border-bone/15 bg-ink/95 px-4 pb-4 pt-4 backdrop-blur sm:px-6">
        <div className="tag flex items-start justify-between gap-4">
          <p className="font-semibold">Index · {notes.length} {notes.length === 1 ? "note" : "notes"}</p>
          <button ref={closeRef} type="button" onClick={onClose} className="under">Close (Esc)</button>
        </div>
        <div className="tag mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter by who it’s for">
          {(["All", ...CATEGORIES] as const).map((c) => {
            const n = c === "All" ? notes.length : (tally.get(c) ?? 0);
            const active = filter === c;
            const swatch = c === "All" ? DARK.fg : THEMES[c].bg;
            return (
              <button
                key={c}
                type="button"
                aria-pressed={active}
                disabled={n === 0}
                onClick={() => onFilter(c)}
                className="chip disabled:cursor-not-allowed disabled:opacity-30"
                style={active ? { background: swatch, borderColor: swatch, color: c === "All" ? DARK.bg : THEMES[c].fg } : undefined}
              >
                {!active && <span aria-hidden className="h-2.5 w-2.5 rounded-full" style={{ background: swatch }} />}
                {c} <span className="opacity-60">{n}</span>
              </button>
            );
          })}
        </div>
      </div>

      <ExperienceList />

      {shown.length === 0 ? (
        <p className="tag px-4 py-16 opacity-70 sm:px-6">No notes yet.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-px bg-bone/15 md:grid-cols-3 xl:grid-cols-4">
          {shown.map((note) => {
            const t = themeFor(note.category);
            return (
              <li key={note.id} className="bg-ink">
                <button
                  type="button"
                  onClick={() => onPick(note.id)}
                  className="group flex aspect-[4/5] w-full flex-col justify-between overflow-hidden p-4 text-left transition-[filter] hover:brightness-110 sm:p-5"
                  style={{ background: t.bg, color: t.fg }}
                >
                  <span className="tag flex w-full justify-between gap-2">
                    <span className="min-w-0 truncate">#{pad(numbers.get(note.id) ?? 0)}{note.recipient && ` · To ${note.recipient}`}</span>
                    <span>{categoryLabel(note.category)}</span>
                  </span>
                  <span
                    className="line-clamp-6 text-[clamp(1rem,2vw,1.6rem)] font-extrabold leading-[0.98] tracking-[-0.03em]"
                    style={{ fontVariationSettings: `"wdth" ${note.body.length < 80 ? 115 : 90}` }}
                  >
                    {note.body}
                  </span>
                  <span className="tag opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">Read →</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <p className="tag px-4 py-8 opacity-50 sm:px-6">
        Built at Supabase Builder Day 2026 with Postgres, Realtime and Presence ·{" "}
        <a href="https://github.com/itsskiwee/wish-you-knew" className="under">Source ↗</a>
      </p>
    </div>
  );
}
