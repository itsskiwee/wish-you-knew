"use client";

import {
  CATEGORIES,
  type Category,
  type LiveState,
  type LoadState,
  type Moment,
  type Note,
} from "@/lib/useMomentNotes";
import { refNo, supabaseConfigured, timeAgo } from "@/lib/format";

const LIVE_TEXT: Record<LiveState, string> = {
  connecting: "Connecting to the archive",
  live: "Live — new entries appear as they’re written",
  reconnecting: "Reconnecting",
  offline: "Offline — showing the entries already loaded",
};

type Props = {
  moment: Moment | null;
  notes: Note[];
  count: number;
  loadState: LoadState;
  liveState: LiveState;
  freshIds: Set<string>;
  reload: () => void;
  numbers: Map<string, number>;
  filter: Category | "All";
  setFilter: (f: Category | "All") => void;
  userId: string | null;
  deleteNote: (id: string) => Promise<void>;
};

export function Collection({
  moment,
  notes,
  count,
  loadState,
  liveState,
  freshIds,
  reload,
  numbers,
  filter,
  setFilter,
  userId,
  deleteNote,
}: Props) {
  const tally = new Map<string, number>();
  notes.forEach((n) => n.category && tally.set(n.category, (tally.get(n.category) ?? 0) + 1));
  const visible = filter === "All" ? notes : notes.filter((n) => n.category === filter);

  return (
    <section
      id="collection"
      aria-labelledby="collection-title"
      className="scroll-mt-4 border-b border-rule bg-surface"
    >
      <div className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 lg:py-24">
        {/* Collection header */}
        <div data-reveal className="grid gap-8 border-b border-ink pb-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="meta text-muted">Collection 001</p>
            <h2
              id="collection-title"
              className="mt-3 font-display text-[2.8rem] leading-[0.98] tracking-[-0.02em] sm:text-[4.4rem]"
            >
              {moment?.title ?? "Before your first hackathon"}
            </h2>
            <p className="mt-4 max-w-xl font-read text-lg italic text-ink/80">
              Experiences from people who have already been there.
            </p>
          </div>
          <div className="lg:col-span-4 lg:text-right">
            {loadState === "ready" && (
              <>
                <p className="font-display text-6xl leading-none tabular-nums">{count}</p>
                <p className="meta mt-2 text-muted">
                  published {count === 1 ? "entry" : "entries"}
                </p>
                <p role="status" className="meta mt-3 inline-flex items-center gap-2 text-muted">
                  <span
                    aria-hidden
                    className={`inline-block h-1.5 w-1.5 rounded-full ${liveState === "live" ? "bg-terracotta" : "bg-muted"}`}
                  />
                  {LIVE_TEXT[liveState]}
                  {(liveState === "offline" || liveState === "reconnecting") && (
                    <button type="button" onClick={reload} className="ink-link ml-1 text-ink">
                      Refresh
                    </button>
                  )}
                </p>
              </>
            )}
          </div>
        </div>

        {/* Filing index */}
        {loadState === "ready" && notes.length > 0 && (
          <nav aria-label="Filter by category" className="border-b border-rule py-4">
            <ul className="flex flex-wrap gap-x-7 gap-y-2">
              {(["All", ...CATEGORIES] as const).map((c) => {
                const n = c === "All" ? notes.length : (tally.get(c) ?? 0);
                const active = filter === c;
                return (
                  <li key={c}>
                    <button
                      type="button"
                      aria-pressed={active}
                      onClick={() => setFilter(c)}
                      className={`group flex items-baseline gap-1.5 py-1 text-[0.95rem] transition-colors ${
                        active ? "text-ink" : "text-muted hover:text-ink"
                      }`}
                    >
                      <span className={`ink-link ${active ? "text-terracotta" : ""}`} aria-current={active}>
                        {c === "All" ? "Everything" : c}
                      </span>
                      <sup className="meta text-[0.65rem] text-muted">{n}</sup>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}

        {/* States */}
        {loadState === "loading" && (
          <div aria-busy className="grid gap-10 py-12 md:grid-cols-2">
            {[0, 1].map((i) => (
              <div key={i} className="space-y-3 border-t border-rule pt-5">
                <div className="h-3 w-24 bg-ink/10 motion-safe:animate-pulse" />
                <div className="h-5 w-11/12 bg-ink/10 motion-safe:animate-pulse" />
                <div className="h-5 w-2/3 bg-ink/10 motion-safe:animate-pulse" />
              </div>
            ))}
            <p className="sr-only">Loading the collection…</p>
          </div>
        )}

        {(loadState === "error" || loadState === "missing") && (
          <div className="max-w-2xl py-14">
            <p className="font-display text-[2.2rem] leading-tight">
              {loadState === "missing"
                ? "This collection isn’t open yet."
                : supabaseConfigured
                  ? "The archive can’t be reached right now."
                  : "The archive isn’t connected yet."}
            </p>
            <p className="mt-3 font-read text-lg text-ink/75">
              {loadState === "missing"
                ? "Check back soon."
                : supabaseConfigured
                  ? "Check your connection and try again. Nothing you’ve written is lost."
                  : "This deployment is missing its Supabase URL and publishable key."}
            </p>
            {loadState === "error" && supabaseConfigured && (
              <button
                type="button"
                onClick={reload}
                className="press mt-6 inline-flex min-h-12 items-center bg-ink px-6 font-medium text-paper hover:bg-terracotta-deep"
              >
                Try again
              </button>
            )}
          </div>
        )}

        {loadState === "ready" && notes.length === 0 && (
          <div className="grid gap-6 py-14 lg:grid-cols-12">
            <p className="font-display text-[2.4rem] leading-tight lg:col-span-7">
              The first page of this collection is still blank.
            </p>
            <div className="lg:col-span-4 lg:col-start-9">
              <p className="font-read text-lg leading-relaxed text-ink/80">
                If you&rsquo;ve been to a hackathon, you know something a first-timer
                doesn&rsquo;t yet. Be the one who writes it down.
              </p>
              <a href="#contribute" className="ink-link mt-4 inline-block pb-0.5 font-medium">
                Write entry No. 001 →
              </a>
            </div>
          </div>
        )}

        {/* Entries */}
        {loadState === "ready" && notes.length > 0 && (
          <div key={filter} className="filter-swap">
            {visible.length === 0 ? (
              <p className="py-14 font-read text-lg italic text-muted">
                Nothing has been filed under {filter} yet.
              </p>
            ) : (
              <ol className="columns-1 gap-x-14 md:columns-2 xl:columns-3">
                {visible.map((note, i) => {
                  const short = note.body.length < 110;
                  const fresh = freshIds.has(note.id);
                  return (
                    <li
                      key={note.id}
                      data-reveal
                      style={{ ["--delay" as string]: `${(i % 3) * 120}ms` }}
                      className={`mb-2 break-inside-avoid border-t border-ink/70 pb-10 pt-4 ${fresh ? "note-arrive" : ""}`}
                    >
                      <article aria-label={refNo(numbers.get(note.id) ?? 0)}>
                        <header className="meta flex items-baseline justify-between gap-4 text-muted">
                          <span className={fresh ? "text-terracotta" : ""}>
                            {refNo(numbers.get(note.id) ?? 0)}
                            {fresh && " · just arrived"}
                          </span>
                          <span>{note.category ?? "Unfiled"}</span>
                        </header>
                        <blockquote
                          className={`mt-4 whitespace-pre-line break-words ${
                            short
                              ? "font-display text-[1.9rem] leading-[1.12] tracking-[-0.01em]"
                              : "font-read text-[1.15rem] leading-[1.6]"
                          }`}
                        >
                          {note.body}
                        </blockquote>
                        <footer className="meta mt-4 text-muted">
                          <time dateTime={note.created_at}>{timeAgo(note.created_at)}</time>
                          {" · "}Anonymous
                          {userId && note.user_id === userId && (
                            <>
                              {" · "}
                              <span className="text-terracotta">Yours</span>
                              {" · "}
                              <button
                                type="button"
                                onClick={async () => {
                                  if (!window.confirm("Delete this note? It can't be undone.")) return;
                                  try {
                                    await deleteNote(note.id);
                                  } catch {
                                    window.alert("That note couldn't be deleted. Try again.");
                                  }
                                }}
                                className="ink-link text-ink"
                              >
                                Delete
                              </button>
                            </>
                          )}
                        </footer>
                      </article>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
