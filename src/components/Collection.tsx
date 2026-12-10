"use client";

import type { LiveState, LoadState, Moment, Note } from "@/lib/useMomentNotes";

const LIVE_LABEL: Record<LiveState, string> = {
  connecting: "Connecting…",
  live: "Live: new notes appear here",
  reconnecting: "Reconnecting…",
  offline: "Offline: showing saved notes",
};

const LIVE_DOT: Record<LiveState, string> = {
  connecting: "bg-ivory-muted",
  live: "bg-emerald-400",
  reconnecting: "bg-amber-400",
  offline: "bg-red-400",
};

function timeAgo(iso: string) {
  const seconds = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  return new Date(iso).toLocaleDateString();
}

type Props = {
  moment: Moment | null;
  notes: Note[];
  count: number;
  loadState: LoadState;
  liveState: LiveState;
  freshIds: Set<string>;
  reload: () => void;
};

export function Collection({ moment, notes, count, loadState, liveState, freshIds, reload }: Props) {
  return (
    <section
      id="notes"
      aria-labelledby="notes-title"
      className="scroll-mt-20 border-t border-line/60"
    >
      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-coral">
            Collection
          </p>
          <h2 id="notes-title" className="mt-4 font-serif text-4xl leading-tight sm:text-5xl">
            {moment?.title ?? "Before your first hackathon"}
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-ivory-muted">
            {moment?.prompt ?? "What do you wish you’d known before your first hackathon?"}
          </p>

          {loadState === "ready" && (
            <>
              <p className="mt-8 text-ivory">
                <span className="font-serif text-3xl tabular-nums">{count}</span>{" "}
                {count === 1 ? "note" : "notes"} from people who&rsquo;ve been there
              </p>
              <p
                role="status"
                className="mt-3 flex items-center gap-2 text-sm text-ivory-muted"
              >
                <span aria-hidden className={`h-2 w-2 rounded-full ${LIVE_DOT[liveState]}`} />
                {LIVE_LABEL[liveState]}
                {(liveState === "offline" || liveState === "reconnecting") && (
                  <button
                    type="button"
                    onClick={reload}
                    className="ml-1 underline underline-offset-4 hover:text-ivory"
                  >
                    Refresh
                  </button>
                )}
              </p>
            </>
          )}

          <a
            href="#contribute"
            className="mt-8 inline-flex min-h-12 items-center justify-center rounded-full border border-ivory/40 px-6 font-medium transition-colors hover:border-ivory hover:bg-ivory/5"
          >
            Leave a note
          </a>
        </div>

        <div aria-busy={loadState === "loading"}>
          {loadState === "loading" && (
            <ul aria-label="Loading notes" className="space-y-10">
              {[0, 1, 2].map((i) => (
                <li key={i} className="space-y-3 border-l border-line pl-8">
                  <div className="h-5 w-11/12 animate-pulse rounded bg-ivory/10 motion-reduce:animate-none" />
                  <div className="h-5 w-3/4 animate-pulse rounded bg-ivory/10 motion-reduce:animate-none" />
                </li>
              ))}
              <li className="sr-only">Loading notes…</li>
            </ul>
          )}

          {loadState === "error" && (
            <div className="rounded-2xl border border-line bg-ink-raised p-8">
              <p className="font-serif text-2xl">We couldn&rsquo;t load the notes.</p>
              <p className="mt-2 text-ivory-muted">
                Check your connection and try again. Nothing you wrote is lost.
              </p>
              <button
                type="button"
                onClick={reload}
                className="mt-6 inline-flex min-h-12 items-center rounded-full bg-coral px-6 font-medium text-ink hover:bg-coral-deep"
              >
                Try again
              </button>
            </div>
          )}

          {loadState === "missing" && (
            <div className="rounded-2xl border border-line bg-ink-raised p-8">
              <p className="font-serif text-2xl">This collection isn&rsquo;t open.</p>
              <p className="mt-2 text-ivory-muted">Check back soon.</p>
            </div>
          )}

          {loadState === "ready" && notes.length === 0 && (
            <div className="border-l border-dashed border-line pl-8">
              <p className="font-serif text-3xl leading-snug">No notes yet.</p>
              <p className="mt-3 max-w-md leading-relaxed text-ivory-muted">
                Be the first. What&rsquo;s one thing you wish someone had told you
                before your first hackathon?
              </p>
            </div>
          )}

          {loadState === "ready" && notes.length > 0 && (
            <ol className="relative border-l border-line">
              {notes.map((note) => (
                <li
                  key={note.id}
                  className={`relative pb-12 pl-8 last:pb-0 ${freshIds.has(note.id) ? "note-arrive" : ""}`}
                >
                  <span
                    aria-hidden
                    className={`note-dot absolute -left-[5px] top-3 h-[9px] w-[9px] rounded-full ${
                      freshIds.has(note.id) ? "bg-coral" : "bg-ivory-muted"
                    }`}
                  />
                  <figure>
                    <blockquote className="whitespace-pre-line break-words font-serif text-2xl leading-snug sm:text-[1.7rem]">
                      {note.body}
                    </blockquote>
                    <figcaption className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ivory-muted">
                      {note.category && (
                        <span className="rounded-full border border-line px-2.5 py-0.5 text-xs uppercase tracking-wider">
                          {note.category}
                        </span>
                      )}
                      <time dateTime={note.created_at}>{timeAgo(note.created_at)}</time>
                      {freshIds.has(note.id) && <span className="text-coral">New</span>}
                    </figcaption>
                  </figure>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </section>
  );
}
