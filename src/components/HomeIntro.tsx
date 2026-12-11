"use client";

import Link from "next/link";
import { HOME_SLUG, momentHref, useMoments } from "@/lib/useMoments";
import type { LoadState } from "@/lib/useMomentNotes";
import { supabaseConfigured } from "@/lib/format";

type Props = {
  count: number;
  loadState: LoadState;
  onRead: () => void;
  onWrite: () => void;
  onRetry: () => void;
};

/** Words rise out of their own line, one after another, starting at `from`. */
function Rise({ text, from = 0, step = 55 }: { text: string; from?: number; step?: number }) {
  return text.split(" ").map((w, i) => (
    <span key={i}>
      <span className="w">
        <span style={{ animationDelay: `${from + i * step}ms` }}>{w}</span>
      </span>{" "}
    </span>
  ));
}

/** The front page: the open question, and every other life moment drifting past underneath. */
export function HomeIntro({ count, loadState, onRead, onWrite, onRetry }: Props) {
  const ready = loadState === "ready";
  const hasNotes = ready && count > 0;

  return (
    <div className="flex flex-col">
      <p className="tag fade-up mb-6 opacity-60 sm:mb-8" style={{ animationDelay: "0ms" }}>
        Anonymous notes from people who learned it the hard way
      </p>

      <h1
        className="font-extrabold"
        style={{
          fontSize: "clamp(2.6rem, 8.4vw, 9.25rem)",
          lineHeight: 0.9,
          letterSpacing: "-0.045em",
          fontVariationSettings: '"wdth" 108',
          maxWidth: "12.5ch",
        }}
      >
        <Rise text="What’s something you wish you’d" />
        <span className="w">
          <span className="serif-accent" style={{ animationDelay: "380ms" }}>
            known sooner?
          </span>
        </span>
      </h1>

      <p
        className="fade-up mt-6 max-w-[34ch] font-serif text-[clamp(1.2rem,2.2vw,1.65rem)] leading-[1.25] opacity-75 sm:mt-8"
        style={{ animationDelay: "650ms" }}
      >
        Leave the thing you’d tell your younger self. Someone out there needs it today.
      </p>

      <div className="tag fade-up mt-8 flex flex-wrap items-center gap-3" style={{ animationDelay: "800ms" }}>
        {loadState === "loading" && <p className="opacity-70">Loading notes…</p>}
        {loadState === "missing" && <p>This page isn’t open yet.</p>}
        {loadState === "error" && (
          <p>
            {supabaseConfigured ? "Couldn’t reach the notes. " : "No database connected. "}
            {supabaseConfigured && <button type="button" onClick={onRetry} className="under">Try again</button>}
          </p>
        )}
        <button
          type="button"
          onClick={onWrite}
          className={`chip ${hasNotes ? "" : "border-bone bg-bone text-ink hover:bg-transparent hover:text-bone"}`}
        >
          {ready && count === 0 ? "Be the first to write one +" : "Write yours +"}
        </button>
        {hasNotes && (
          <button type="button" onClick={onRead} className="chip border-bone bg-bone text-ink hover:bg-transparent hover:text-bone">
            Read {count} {count === 1 ? "note" : "notes"} →
          </button>
        )}
        {hasNotes && <p className="hidden opacity-50 sm:block">or press →</p>}
      </div>

      <MomentDrift />
    </div>
  );
}

/** Every specific life moment, scrolling slowly past. Hover to stop it; each one is a link. */
function MomentDrift() {
  const { moments } = useMoments();
  const others = (moments ?? []).filter((m) => m.slug !== HOME_SLUG);
  if (others.length === 0) return <div className="mt-12 h-10 sm:mt-16" />;

  const label = (title: string) => title.replace(/^Before /, "");
  const row = (copy: number) =>
    others.map((m) => (
      <li key={`${copy}-${m.slug}`} className="flex items-center gap-6 pr-6" aria-hidden={copy > 0 || undefined}>
        <Link
          href={momentHref(m.slug)}
          tabIndex={copy > 0 ? -1 : undefined}
          className="cursor-pointer whitespace-nowrap font-serif text-[clamp(1.35rem,2.6vw,2.1rem)] italic opacity-55 transition-opacity hover:opacity-100 focus-visible:opacity-100"
        >
          {label(m.title)}
          {m.notes > 0 && <sup className="tag ml-1 not-italic opacity-70">{m.notes}</sup>}
        </Link>
        <span aria-hidden className="text-[0.7rem] opacity-30">✦</span>
      </li>
    ));

  return (
    <nav
      aria-label="Other moments"
      className="fade-up -mx-4 mt-12 sm:-mx-6 sm:mt-16"
      style={{ animationDelay: "1000ms" }}
      onTouchStart={(e) => e.stopPropagation()}
      onTouchEnd={(e) => e.stopPropagation()}
    >
      <p className="tag mb-3 px-4 opacity-50 sm:px-6">Or something more specific. Before…</p>
      <div className="drift-mask overflow-hidden">
        <ul className="drift flex w-max">
          {row(0)}
          {row(1)}
        </ul>
      </div>
    </nav>
  );
}
