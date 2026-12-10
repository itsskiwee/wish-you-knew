"use client";

import { useMomentNotes } from "@/lib/useMomentNotes";
import { Collection } from "./Collection";
import { Contribute } from "./Contribute";

export function WishYouKnew({ slug }: { slug: string }) {
  const data = useMomentNotes(slug);
  const { moment, count, loadState } = data;

  return (
    <div id="top" className="relative">
      <a
        href="#notes"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-ivory focus:px-4 focus:py-2 focus:text-ink"
      >
        Skip to notes
      </a>

      <header className="sticky top-0 z-40 border-b border-line/60 bg-ink/85 backdrop-blur">
        <nav
          aria-label="Main"
          className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8"
        >
          <a href="#top" className="font-serif text-2xl leading-none tracking-tight">
            Wish You Knew
          </a>
          <a
            href="#how"
            className="text-sm text-ivory-muted underline-offset-4 transition-colors hover:text-ivory hover:underline"
          >
            How it works
          </a>
        </nav>
      </header>

      <main>
        {/* Welcome */}
        <section
          aria-labelledby="welcome-title"
          className="mx-auto flex min-h-[82svh] max-w-6xl flex-col justify-center px-5 py-20 sm:px-8"
        >
          <p className="mb-6 text-xs font-medium uppercase tracking-[0.2em] text-coral">
            A human-made library
          </p>
          <h1
            id="welcome-title"
            className="max-w-4xl font-serif text-6xl leading-[0.95] tracking-tight sm:text-8xl"
          >
            What do you wish you&rsquo;d <em className="text-coral">known</em>?
          </h1>
          <p className="mt-8 max-w-xl text-lg leading-relaxed text-ivory-muted sm:text-xl">
            Short, honest notes from people who have already been there. Lived
            experience, not advice. Left for the next person.
          </p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <a
              href="#notes"
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-coral px-7 font-medium text-ink transition-colors hover:bg-coral-deep"
            >
              Read the notes
            </a>
            <a
              href="#contribute"
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-ivory/40 px-7 font-medium transition-colors hover:border-ivory hover:bg-ivory/5"
            >
              Leave one
            </a>
          </div>
          {loadState === "ready" && moment && (
            <p className="mt-10 text-sm text-ivory-muted">
              Now collecting:{" "}
              <span className="text-ivory">{moment.title}</span> ·{" "}
              {count === 1 ? "1 note" : `${count} notes`} so far
            </p>
          )}
        </section>

        <Collection {...data} />
        <Contribute moment={moment} loadState={loadState} addNote={data.addNote} />

        {/* How it works */}
        <section
          id="how"
          aria-labelledby="how-title"
          className="scroll-mt-20 border-t border-line/60"
        >
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
            <h2 id="how-title" className="font-serif text-4xl sm:text-5xl">
              How it works
            </h2>
            <ol className="mt-10 grid gap-8 sm:grid-cols-3">
              {[
                ["Choose a moment", "Each collection is one life moment. Today's is your first hackathon."],
                ["Read real notes", "Every note is written by a person who lived it. Nothing is generated or invented."],
                ["Leave one", "Answer one question for the next person. It appears for everyone, live."],
              ].map(([title, text], i) => (
                <li key={title} className="border-t border-line pt-5">
                  <span className="font-serif text-2xl text-coral">{i + 1}</span>
                  <h3 className="mt-2 text-lg font-medium">{title}</h3>
                  <p className="mt-2 leading-relaxed text-ivory-muted">{text}</p>
                </li>
              ))}
            </ol>
            <p className="mt-12 max-w-2xl text-sm leading-relaxed text-ivory-muted">
              These are personal perspectives, not professional advice. The count
              is the real number of notes, and a handful of notes doesn&rsquo;t
              speak for everyone. Notes are anonymous and public.
            </p>
          </div>
        </section>
      </main>

      <footer className="border-t border-line/60">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-8 text-sm text-ivory-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>Built at Supabase Builder Day with Database and Realtime.</p>
          <a href="#top" className="underline-offset-4 hover:text-ivory hover:underline">
            Back to top ↑
          </a>
        </div>
      </footer>
    </div>
  );
}
