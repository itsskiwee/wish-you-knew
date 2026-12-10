"use client";

import { useMemo, useState } from "react";
import { useMomentNotes, type Category } from "@/lib/useMomentNotes";
import { refNo } from "@/lib/format";
import { useAuth } from "@/lib/useAuth";
import { Collection } from "./Collection";
import { Contribute } from "./Contribute";
import { HeroFragments } from "./HeroFragments";
import { ColdOpen } from "./ColdOpen";
import { useReveal } from "@/lib/useReveal";

export function WishYouKnew({ slug }: { slug: string }) {
  const data = useMomentNotes(slug);
  const auth = useAuth();
  const { moment, notes, count, loadState, liveState } = data;
  const [filter, setFilter] = useState<Category | "All">("All");
  useReveal(`${loadState}-${notes.length}-${filter}`);

  // Archival numbers follow publication order: the oldest note is No. 001.
  const numbers = useMemo(() => {
    const map = new Map<string, number>();
    notes.forEach((n, i) => map.set(n.id, count - i));
    return map;
  }, [notes, count]);

  const title = moment?.title ?? "Before your first hackathon";

  return (
    <div id="top">
      <a
        href="#collection"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
      >
        Skip to the collection
      </a>

      {/* ── Masthead ─────────────────────────────────────── */}
      <div aria-hidden className="grain" />
      <ColdOpen />

      <header id="publication" className="border-b border-ink">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="hidden items-center justify-between border-b border-rule py-2 text-muted md:flex">
            <p className="meta">An archive of things learned too late</p>
            <p className="meta">
              Collection 001 · {loadState === "ready" ? `${count} ${count === 1 ? "entry" : "entries"}` : "—"} ·{" "}
              {liveState === "live" ? "Receiving notes live" : "Est. December 2026"}
            </p>
          </div>
          <nav
            aria-label="Main"
            className="grid grid-cols-[1fr_auto] items-center gap-4 py-4 md:grid-cols-[1fr_auto_1fr] md:py-5"
          >
            <ul className="meta hidden gap-6 text-[0.8rem] md:flex">
              <li><a href="#collection" className="ink-link pb-0.5">The collection</a></li>
              <li><a href="#about" className="ink-link pb-0.5">About the archive</a></li>
            </ul>
            <a href="#top" className="font-display text-[1.9rem] leading-none tracking-[-0.01em] md:text-[2.4rem]">
              Wish <em className="text-terracotta">You</em> Knew
            </a>
            <div className="flex items-center justify-end gap-4">
              {auth.user && (
                <p className="meta hidden text-[0.8rem] text-muted lg:block">
                  <span className="sr-only">Signed in as </span>
                  {auth.user.email} ·{" "}
                  <button type="button" onClick={auth.signOut} className="ink-link text-ink">
                    Sign out
                  </button>
                </p>
              )}
              <a
                href="#contribute"
                className="press meta border border-ink px-3.5 py-2 text-[0.8rem] hover:bg-ink hover:text-paper"
              >
                Leave a note <span aria-hidden>→</span>
              </a>
            </div>
          </nav>
        </div>
      </header>

      <main>
        {/* ── Hero ───────────────────────────────────────── */}
        <section aria-labelledby="hero-title" className="border-b border-rule">
          <div className="mx-auto grid max-w-[1320px] gap-12 px-5 py-14 sm:px-8 md:py-20 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-7 lg:pr-10">
              <p className="meta reveal text-muted">
                Vol. 01 — {title}
              </p>
              <h1
                id="hero-title"
                className="reveal reveal-2 mt-6 font-display text-[3.1rem] leading-[0.98] tracking-[-0.02em] sm:text-[4.6rem] lg:text-[5.6rem]"
              >
                Some things are only learned by <em className="text-terracotta">living</em> them.
              </h1>
              <p className="reveal reveal-3 mt-7 max-w-[34rem] font-read text-xl leading-[1.55] text-ink/85">
                A collection of things people wish someone had told them. Written by
                those who have been there, left for those who are about to be.
              </p>
              <div className="reveal reveal-4 mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
                <a
                  href="#collection"
                  className="press inline-flex min-h-12 items-center bg-ink px-6 text-[0.95rem] font-medium text-paper hover:bg-terracotta-deep"
                >
                  Read the collection
                </a>
                <a href="#contribute" className="ink-link pb-0.5 text-[0.95rem] font-medium">
                  Leave something behind
                </a>
              </div>
              <dl className="reveal reveal-4 mt-12 grid max-w-md grid-cols-3 border-t border-ink pt-3">
                <div>
                  <dt className="meta text-muted">Entries</dt>
                  <dd className="mt-1 font-display text-3xl tabular-nums">
                    {loadState === "ready" ? count : "—"}
                  </dd>
                </div>
                <div>
                  <dt className="meta text-muted">Collection</dt>
                  <dd className="mt-1 font-display text-3xl">001</dd>
                </div>
                <div>
                  <dt className="meta text-muted">Written by</dt>
                  <dd className="mt-1 font-display text-3xl">People</dd>
                </div>
              </dl>
            </div>

            <div className="drift lg:col-span-5">
              <HeroFragments
                notes={notes.slice(0, 3)}
                numbers={numbers}
                loadState={loadState}
              />
            </div>
          </div>
        </section>

        <Collection
          {...data}
          numbers={numbers}
          filter={filter}
          setFilter={setFilter}
          userId={auth.user?.id ?? null}
          deleteNote={data.deleteNote}
        />

        <Contribute
          moment={moment}
          loadState={loadState}
          addNote={data.addNote}
          nextNumber={count + 1}
          onViewCollection={() => setFilter("All")}
          auth={auth}
        />

        {/* ── Philosophy and method ──────────────────────── */}
        <section id="about" aria-labelledby="about-title" className="scroll-mt-4 border-b border-rule">
          <div className="mx-auto grid max-w-[1320px] gap-14 px-5 py-20 sm:px-8 lg:grid-cols-12 lg:gap-8 lg:py-28">
            <div className="lg:col-span-6">
              <p className="meta text-muted">About the archive</p>
              <h2
                data-reveal
                id="about-title"
                className="mt-6 font-display text-[2.6rem] leading-[1.02] tracking-[-0.015em] sm:text-[3.6rem]"
              >
                Not advice. Not universal truths. Just what one person learned,{" "}
                <em className="text-terracotta">passed to the next.</em>
              </h2>
              <p className="mt-8 max-w-[32rem] font-read text-lg leading-[1.6] text-ink/80">
                Every entry is written by a person who lived it. Nothing here is
                generated, edited for effect, or invented. Notes are anonymous and
                public, and a handful of them can&rsquo;t speak for everyone. Read
                them the way you&rsquo;d read a letter from a stranger: with
                curiosity, not instruction.
              </p>
            </div>

            <ol className="lg:col-span-5 lg:col-start-8">
              {[
                ["Find a moment.", "Each collection gathers one threshold in life. This one is the first hackathon."],
                ["Read what others learned.", "Short, specific, first-person notes, numbered in the order they arrived."],
                ["Leave something for the next person.", "Answer a single question. It joins the archive for everyone, the moment you send it."],
              ].map(([step, text], i) => (
                <li key={step} data-reveal style={{ ["--delay" as string]: `${i * 140}ms` }} className="grid grid-cols-[3.5rem_1fr] gap-4 border-t border-ink py-6 last:border-b">
                  <span className="font-display text-4xl leading-none text-terracotta">{["I", "II", "III"][i]}</span>
                  <div>
                    <h3 className="font-display text-[1.75rem] leading-tight">{step}</h3>
                    <p className="mt-2 text-[0.95rem] leading-relaxed text-muted">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>

      {/* ── Colophon ───────────────────────────────────────── */}
      <footer className="bg-night text-paper">
        <div className="mx-auto max-w-[1320px] px-5 pb-10 pt-16 sm:px-8">
          <p data-reveal className="font-display text-[3.4rem] leading-none tracking-[-0.02em] sm:text-[6rem]">
            Wish <em className="text-[#e07a5c]">You</em> Knew
          </p>
          <div className="mt-12 grid gap-8 border-t border-night-rule pt-6 text-sm text-night-muted md:grid-cols-3">
            <p className="leading-relaxed">
              A human-made library of things people wish they had known before a
              meaningful moment.
            </p>
            <p className="leading-relaxed">
              Set in Instrument Serif, Newsreader and Inter. Built at Supabase
              Builder Day with Postgres, Realtime and Auth.
            </p>
            <p className="md:text-right">
              <a href="#top" className="ink-link pb-0.5 text-paper">Back to the top ↑</a>
            </p>
          </div>
          <p className="meta mt-10 text-night-muted">
            Collection 001 · {title}
            {loadState === "ready" && count > 0 && ` · Latest entry ${refNo(count)}`}
          </p>
        </div>
      </footer>
    </div>
  );
}
