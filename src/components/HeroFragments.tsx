"use client";

import type { LoadState, Note } from "@/lib/useMomentNotes";
import { refNo, supabaseConfigured } from "@/lib/format";

const TILTS = ["-2.2deg", "1.6deg", "-0.6deg"];
const OFFSETS = [
  "lg:ml-0 lg:mr-10",
  "-mt-6 ml-6 sm:ml-14 lg:ml-16 lg:-mr-2",
  "-mt-4 ml-2 mr-6 sm:ml-6 lg:ml-4",
];

function clip(text: string, max = 150) {
  return text.length > max ? `${text.slice(0, max).trimEnd()}…` : text;
}

/** Real notes as overlapping paper fragments. Never placeholder testimonials. */
export function HeroFragments({
  notes,
  numbers,
  loadState,
}: {
  notes: Note[];
  numbers: Map<string, number>;
  loadState: LoadState;
}) {
  if (loadState === "ready" && notes.length > 0) {
    return (
      <figure aria-label="Latest entries in the archive" className="relative">
        <ul className="relative">
          {notes.map((note, i) => (
            <li
              key={note.id}
              style={{ ["--tilt" as string]: TILTS[i], animationDelay: `${200 + i * 140}ms`, transform: `rotate(${TILTS[i]})` }}
              className={`fragment relative ${OFFSETS[i]} border border-rule bg-[#faf7f1] p-6 shadow-[0_1px_0_rgb(33_31_27/0.06),0_14px_30px_-18px_rgb(33_31_27/0.35)]`}
            >
              <div className="meta flex items-center justify-between text-muted">
                <span>{refNo(numbers.get(note.id) ?? 0)}</span>
                <span>{note.category ?? "Unfiled"}</span>
              </div>
              <blockquote className="mt-4 font-read text-[1.15rem] leading-[1.5]">
                {clip(note.body)}
              </blockquote>
            </li>
          ))}
        </ul>
        <figcaption className="mt-6 font-display text-xl italic text-terracotta lg:ml-16">
          — the latest, left by real people
        </figcaption>
      </figure>
    );
  }

  // Empty, loading, or unavailable: an honest, clearly labelled blank card.
  const message =
    loadState === "loading"
      ? "Opening the archive…"
      : loadState === "ready"
        ? "This page is waiting for the first entry. It could be yours."
        : !supabaseConfigured
          ? "The archive isn’t connected yet."
          : "The archive can’t be reached right now.";

  return (
    <div
      style={{ ["--tilt" as string]: "-1.2deg", transform: "rotate(-1.2deg)" }}
      className="fragment ruled relative border border-dashed border-ink/40 bg-[#faf7f1] p-8 pb-10"
    >
      <div className="meta flex justify-between text-muted">
        <span>No. 001</span>
        <span>Unwritten</span>
      </div>
      <p className="mt-8 font-display text-[2rem] leading-[1.1]">{message}</p>
      {loadState === "ready" && (
        <a href="#contribute" className="ink-link mt-6 inline-block pb-0.5 font-medium">
          Write the first note →
        </a>
      )}
    </div>
  );
}
