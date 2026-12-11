"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { HOME_SLUG, momentHref, PEOPLE_SLUG } from "@/lib/useMoments";
import { categoryLabel, useMomentNotes, type Category, type Note } from "@/lib/useMomentNotes";
import { usePresence } from "@/lib/usePresence";
import { supabaseConfigured, timeAgo } from "@/lib/format";
import { DARK, pad, themeFor } from "@/lib/theme";
import { NoteText } from "./NoteText";
import { IndexView } from "./IndexView";
import { WriteView } from "./WriteView";
import { ForYouView } from "./ForYouView";
import { HomeIntro } from "./HomeIntro";
import { Aurora } from "./Aurora";

type Slide = { kind: "intro" } | { kind: "note"; note: Note } | { kind: "end" };
type Origin = { x: string; y: string };

const idOf = (s: Slide) => (s.kind === "note" ? s.note.id : s.kind);

export function WishYouKnew({ slug }: { slug: string }) {
  const data = useMomentNotes(slug);
  const presence = usePresence(slug);
  const router = useRouter();
  const { moment, notes, count, loadState, liveState, freshIds, reload } = data;

  const [filter, setFilter] = useState<Category | "All">("All");
  const [pos, setPos] = useState({ id: "intro", index: 0 });
  const [origin, setOrigin] = useState<Origin>({ x: "50%", y: "50%" });
  const [overlay, setOverlay] = useState<null | "index" | "write" | "foryou">(null);
  const [toast, setToast] = useState<string | null>(null);
  const [postedId, setPostedId] = useState<string | null>(null);

  // Arriving at /m/...#<note id> (e.g. right after posting a note to someone) opens that note.
  const [hashChecked, setHashChecked] = useState(false);
  if (loadState === "ready" && !hashChecked) {
    setHashChecked(true);
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (id && notes.some((n) => n.id === id)) {
      setPostedId(id);
      setPos({ id, index: 1 });
    }
  }
  const followerRef = useRef<HTMLDivElement>(null);
  const touchX = useRef<number | null>(null);

  // Oldest note is #001.
  const numbers = useMemo(() => new Map(notes.map((n, i) => [n.id, count - i])), [notes, count]);
  const visible = useMemo(() => (filter === "All" ? notes : notes.filter((n) => n.category === filter)), [notes, filter]);
  const slides = useMemo<Slide[]>(
    () => [{ kind: "intro" }, ...visible.map((note) => ({ kind: "note" as const, note })), ...(visible.length ? [{ kind: "end" as const }] : [])],
    [visible],
  );

  // Follow the note by id, so live inserts above it don't move you. If it was deleted, stay at the same spot.
  const found = slides.findIndex((s) => idOf(s) === pos.id);
  const index = found === -1 ? Math.min(pos.index, slides.length - 1) : found;
  const slide = slides[index];
  const theme = slide.kind === "note" ? themeFor(slide.note.category) : DARK;

  // Keep the previous colour underneath while the new one floods in.
  const [bg, setBg] = useState({ prev: DARK.bg, cur: DARK.bg, key: 0 });
  if (bg.cur !== theme.bg) setBg({ prev: bg.cur, cur: theme.bg, key: bg.key + 1 });

  // A note someone else just posted gets a toast.
  const top = notes[0]?.id;
  const [seenTop, setSeenTop] = useState<string | undefined | null>(null);
  if (loadState === "ready" && seenTop !== top) {
    setSeenTop(top);
    if (seenTop !== null && top && freshIds.has(top) && top !== postedId) setToast(top);
  }
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 9000);
    return () => clearTimeout(t);
  }, [toast]);

  function jump(i: number, from?: { clientX: number; clientY: number }, dir = 1) {
    const target = slides[Math.max(0, Math.min(slides.length - 1, i))];
    setOrigin(from ? { x: `${from.clientX}px`, y: `${from.clientY}px` } : { x: dir > 0 ? "100%" : "0%", y: "50%" });
    setPos({ id: idOf(target), index: i });
  }
  const go = (d: number, from?: { clientX: number; clientY: number }) => {
    const next = index + d;
    if (next >= 0 && next < slides.length) jump(next, from, d);
  };
  const jumpToNote = (id: string) => {
    setFilter("All");
    setOrigin({ x: "50%", y: "50%" });
    setPos({ id, index: 1 });
  };

  useEffect(() => {
    if (overlay) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "ArrowRight" || e.key === "ArrowDown" || e.key === " " || e.key === "j") {
        e.preventDefault();
        go(1);
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp" || e.key === "k") {
        e.preventDefault();
        go(-1);
      } else if (e.key === "i" || e.key === "w" || e.key === "f") {
        e.preventDefault();
        setOverlay(e.key === "i" ? "index" : e.key === "w" ? "write" : "foryou");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  function onMove(e: React.MouseEvent) {
    const el = followerRef.current;
    if (!el) return;
    const overControl = (e.target as Element).closest("button, a");
    const right = e.clientX > window.innerWidth / 2;
    const canGo = right ? index < slides.length - 1 : index > 0;
    el.style.opacity = overControl || !canGo ? "0" : "1";
    el.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%)`;
    el.textContent = right ? "Next →" : "← Back";
  }

  const prompt = moment?.prompt ?? "What’s something you wish you’d known sooner?";
  const others = presence.reading - 1;

  return (
    <div
      className="relative flex h-svh flex-col overflow-hidden"
      style={{ color: theme.fg, transition: "color 0.4s 0.25s" }}
    >
      {/* Background colour layers */}
      <div aria-hidden className="absolute inset-0" style={{ background: bg.prev }} />
      <div
        aria-hidden
        key={bg.key}
        className="wipe"
        style={{ background: bg.cur, ["--x" as string]: origin.x, ["--y" as string]: origin.y }}
      />
      <Aurora visible={theme === DARK} />

      {/* Top bar */}
      <header className="tag relative z-10 grid grid-cols-[1fr_auto_1fr] items-start gap-4 px-4 pt-4 sm:px-6">
        <button type="button" onClick={() => jump(0, undefined, -1)} className="justify-self-start text-left font-semibold">
          Wish You Knew
        </button>
        <p aria-live="off" className="tabular-nums">
          {slide.kind === "note" ? `${pad(index)} / ${pad(visible.length)}` : slide.kind === "intro" ? "Start" : "End"}
          {filter !== "All" && ` · ${filter}`}
        </p>
        <div className="flex flex-col items-end gap-1 text-right">
          {presence.live && presence.reading > 0 && (
            <p>
              <span aria-hidden className="mr-1.5 inline-block h-[7px] w-[7px] rounded-full bg-current align-[1px]" />
              {others > 0 ? `${presence.reading} reading` : "Just you"}
              {presence.writing > 0 && ` · ${presence.writing} writing`}
            </p>
          )}
          <button type="button" onClick={() => setOverlay("foryou")} className="under">
            Left for you?
          </button>
        </div>
      </header>

      {/* Toast for a note that just arrived */}
      {toast && (
        <div className="toast-in absolute inset-x-0 top-0 z-30 flex justify-center px-4 pt-3">
          <button
            type="button"
            onClick={() => {
              jumpToNote(toast);
              setToast(null);
            }}
            className="tag flex items-center gap-3 rounded-full bg-ink px-5 py-3 text-bone shadow-[0_0_0_1.5px_#f1eee6]"
          >
            <span aria-hidden className="h-2 w-2 rounded-full bg-[#e4ff3f]" />
            Someone just left a note. Read it →
          </button>
        </div>
      )}

      {/* Stage */}
      <main
        className="relative z-10 flex flex-1 select-none items-center overflow-hidden px-4 sm:px-6 [@media(pointer:fine)]:cursor-none"
        onClick={(e) => {
          if ((e.target as Element).closest("button, a")) return;
          go(e.clientX > window.innerWidth / 2 ? 1 : -1, e);
        }}
        onMouseMove={onMove}
        onMouseLeave={() => followerRef.current && (followerRef.current.style.opacity = "0")}
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          touchX.current = null;
          if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
        }}
      >
        <div key={idOf(slide)} aria-live="polite" className="w-full">
          {slide.kind === "intro" && slug === HOME_SLUG && (
            <HomeIntro
              count={visible.length}
              loadState={loadState}
              onRead={() => go(1)}
              onWrite={() => setOverlay("write")}
              onRetry={reload}
            />
          )}

          {slide.kind === "intro" && slug !== HOME_SLUG && (
            <div>
              <p className="tag mb-5 opacity-70">{moment?.title ?? "Wish You Knew"}</p>
              <NoteText as="h1" text={prompt} />
              <div className="tag mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
                {loadState === "loading" && <p>Loading notes…</p>}
                {loadState === "missing" && <p>This page isn’t open yet.</p>}
                {loadState === "error" && (
                  <p>
                    {supabaseConfigured ? "Couldn’t reach the notes. " : "No database connected. "}
                    {supabaseConfigured && <button type="button" onClick={reload} className="under">Try again</button>}
                  </p>
                )}
                {loadState === "ready" && count === 0 && <p>No notes yet. Be the first.</p>}
                {loadState === "ready" && visible.length > 0 && (
                  <button type="button" onClick={() => go(1)} className="chip bg-bone text-ink">
                    Read {visible.length} {visible.length === 1 ? "note" : "notes"} →
                  </button>
                )}
                <button type="button" onClick={() => setOverlay("write")} className="chip">
                  Write yours +
                </button>
                <button type="button" onClick={() => setOverlay("foryou")} className="chip">
                  Did someone leave you one?
                </button>
                {loadState === "ready" && visible.length > 0 && (
                  <p className="hidden opacity-60 sm:block">or press → / click anywhere</p>
                )}
              </div>
            </div>
          )}

          {slide.kind === "note" && (
            <>
              {slide.note.recipient && <p className="tag mb-5">To {slide.note.recipient}</p>}
              <NoteText as="blockquote" text={slide.note.body} />
            </>
          )}

          {slide.kind === "end" && (
            <div>
              <NoteText as="h2" text={filter === "All" ? `That’s all ${visible.length}. Now leave one for the next person.` : `That’s every note for ${filter === "Ex" ? "an ex" : `a ${filter.toLowerCase()}`}.`} />
              <div className="tag mt-8 flex flex-wrap gap-3">
                <button type="button" onClick={() => setOverlay("write")} className="chip bg-bone text-ink">
                  Write a note +
                </button>
                {filter !== "All" && (
                  <button type="button" onClick={() => { setFilter("All"); setPos({ id: "intro", index: 0 }); }} className="chip">
                    Show all notes
                  </button>
                )}
                <button type="button" onClick={() => jump(0, undefined, -1)} className="chip">
                  ← Back to the start
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Bottom bar */}
      <footer className="tag relative z-10 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 px-4 pb-5 sm:px-6">
        <div className="min-w-0">
          {slide.kind === "note" ? (
            <p>
              #{pad(numbers.get(slide.note.id) ?? 0)} · {categoryLabel(slide.note.category)} · {timeAgo(slide.note.created_at)}
              {freshIds.has(slide.note.id) && " · New"}
            </p>
          ) : (
            <p className="opacity-70">
              {liveState === "live"
                ? "Live. New notes appear as they’re posted."
                : liveState === "connecting"
                  ? "Connecting…"
                  : "Offline. "}
              {(liveState === "offline" || liveState === "reconnecting") && (
                <button type="button" onClick={reload} className="under">Refresh</button>
              )}
            </p>
          )}
        </div>
        <nav aria-label="Notes" className="flex items-center gap-2">
          <button type="button" onClick={() => setOverlay("index")} className="chip" aria-label="Index of all notes">
            Index <span aria-hidden className="opacity-60">I</span>
          </button>
          <button type="button" onClick={() => go(-1)} disabled={index === 0} className="chip w-9 justify-center px-0 disabled:opacity-30" aria-label="Previous note">
            ←
          </button>
          <button type="button" onClick={() => go(1)} disabled={index === slides.length - 1} className="chip w-9 justify-center px-0 disabled:opacity-30" aria-label="Next note">
            →
          </button>
          <button
            type="button"
            onClick={() => setOverlay("write")}
            className="chip"
            style={{ background: theme.fg, color: theme.bg, borderColor: theme.fg }}
          >
            Write +
          </button>
        </nav>
      </footer>

      {/* Progress */}
      <div aria-hidden className="absolute inset-x-0 bottom-0 z-10 h-[3px]">
        <div
          className="h-full bg-current transition-[width] duration-500"
          style={{ width: `${slides.length > 1 ? (index / (slides.length - 1)) * 100 : 0}%` }}
        />
      </div>

      {/* Cursor label */}
      <div
        ref={followerRef}
        aria-hidden
        className="tag pointer-events-none fixed left-0 top-0 z-20 rounded-full px-3 py-1.5 opacity-0 transition-opacity duration-150"
        style={{ background: theme.fg, color: theme.bg }}
      />

      {overlay === "index" && (
        <IndexView
          notes={notes}
          numbers={numbers}
          filter={filter}
          onFilter={(f) => {
            setFilter(f);
            setPos({ id: "intro", index: 0 });
          }}
          onPick={(id) => {
            setOverlay(null);
            setOrigin({ x: "50%", y: "50%" });
            setPos({ id, index: 1 });
          }}
          onClose={() => setOverlay(null)}
        />
      )}

      {overlay === "foryou" && <ForYouView onClose={() => setOverlay(null)} onWrite={() => setOverlay("write")} />}

      {overlay === "write" && (
        <WriteView
          prompt={prompt}
          ready={loadState === "ready" && !!moment}
          addNote={data.addNote}
          onClose={() => setOverlay(null)}
          onPeoplePage={slug === PEOPLE_SLUG}
          onPosted={(note) => {
            if (moment && note.moment_id !== moment.id) {
              // Posted to the people collection from another page: go there and open it.
              router.push(`${momentHref(PEOPLE_SLUG)}#${note.id}`);
              return;
            }
            setPostedId(note.id);
            setOverlay(null);
            jumpToNote(note.id);
          }}
        />
      )}
    </div>
  );
}
