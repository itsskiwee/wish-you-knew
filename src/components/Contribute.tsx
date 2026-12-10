"use client";

import { useId, useRef, useState } from "react";
import {
  CATEGORIES,
  MAX_LENGTH,
  MIN_LENGTH,
  type Category,
  type LoadState,
  type Moment,
} from "@/lib/useMomentNotes";
import { refNo } from "@/lib/format";
import type { Auth } from "@/lib/useAuth";
import { AuthPanel } from "./AuthPanel";

type Props = {
  moment: Moment | null;
  loadState: LoadState;
  addNote: (body: string, category: Category | null) => Promise<unknown>;
  nextNumber: number;
  onViewCollection: () => void;
  auth: Auth;
};

type SubmitState = "idle" | "saving" | "done" | "error";

export function Contribute({ moment, loadState, addNote, nextNumber, onViewCollection, auth }: Props) {
  const [body, setBody] = useState("");
  const [category, setCategory] = useState<Category | null>(null);
  const [state, setState] = useState<SubmitState>("idle");
  const [touched, setTouched] = useState(false);
  const [savedNo, setSavedNo] = useState(0);
  const fieldRef = useRef<HTMLTextAreaElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);
  const ids = { field: useId(), hint: useId(), error: useId(), count: useId() };

  const length = body.trim().length;
  const tooShort = length < MIN_LENGTH;
  const tooLong = body.length > MAX_LENGTH;
  const invalid = tooShort || tooLong;
  const showError = touched && invalid;
  const unavailable = loadState !== "ready" || !moment;
  const nearLimit = body.length > MAX_LENGTH - 40;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setTouched(true);
    if (invalid || unavailable || state === "saving") {
      fieldRef.current?.focus();
      return;
    }
    const number = nextNumber;
    setState("saving");
    try {
      await addNote(body, category);
      setSavedNo(number);
      setBody("");
      setCategory(null);
      setTouched(false);
      setState("done");
      requestAnimationFrame(() => doneRef.current?.focus());
    } catch {
      // Keep the draft exactly as written.
      setState("error");
    }
  }

  return (
    <section
      id="contribute"
      aria-labelledby="contribute-title"
      className="scroll-mt-4 bg-night text-paper"
    >
      <div className="mx-auto grid max-w-[1320px] gap-12 px-5 py-20 sm:px-8 lg:grid-cols-12 lg:gap-8 lg:py-28">
        {/* Invitation */}
        <div data-reveal className="lg:col-span-4">
          <p className="meta text-night-muted">Contribute to Collection 001</p>
          <h2
            id="contribute-title"
            className="mt-5 font-display text-[3rem] leading-[0.98] tracking-[-0.02em] sm:text-[4.2rem]"
          >
            Leave something <em className="text-[#e07a5c]">behind.</em>
          </h2>
          <p className="mt-6 max-w-sm font-read text-lg leading-[1.6] text-paper/80">
            Somewhere, someone is about to do this for the first time. What would
            you want them to know?
          </p>
          <ul className="mt-10 space-y-3 border-t border-night-rule pt-5 text-sm leading-relaxed text-night-muted">
            <li>Anonymous. You need an account to write, but your name and email are never shown.</li>
            <li>Public. Your note appears for everyone, right away. You can delete it any time.</li>
            <li>Please leave out names or details that could identify you or anyone else.</li>
          </ul>
        </div>

        {/* Writing surface */}
        <div data-reveal style={{ ["--delay" as string]: "160ms" }} className="lg:col-span-7 lg:col-start-6">
          {auth.state !== "signed-in" ? (
            <AuthPanel auth={auth} />
          ) : state === "done" ? (
            <div
              ref={doneRef}
              tabIndex={-1}
              role="status"
              className="relative bg-paper p-8 text-ink shadow-[0_30px_60px_-30px_rgb(0_0_0/0.6)] outline-none sm:p-12"
            >
              <p
                aria-hidden
                className="stamp absolute right-6 top-6 border-2 border-terracotta px-3 py-1 font-display text-xl text-terracotta sm:right-10 sm:top-10"
              >
                Filed · {refNo(savedNo)}
              </p>
              <p className="meta text-muted">Entry {refNo(savedNo)} · {moment?.title}</p>
              <p className="mt-10 max-w-md font-display text-[2.6rem] leading-[1.02] tracking-[-0.015em] sm:text-[3.2rem]">
                Your experience now belongs to the archive.
              </p>
              <p className="mt-5 max-w-md font-read text-lg italic text-ink/75">
                Someone else might need exactly what you wrote.
              </p>
              <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-4">
                <a
                  href="#collection"
                  onClick={onViewCollection}
                  className="press inline-flex min-h-12 items-center bg-ink px-6 font-medium text-paper hover:bg-terracotta-deep"
                >
                  See it in the collection
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setState("idle");
                    requestAnimationFrame(() => fieldRef.current?.focus());
                  }}
                  className="ink-link pb-0.5 font-medium"
                >
                  Write another
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={onSubmit}
              noValidate
              className="bg-paper text-ink shadow-[0_30px_60px_-30px_rgb(0_0_0/0.6)]"
            >
              <div className="meta flex items-center justify-between border-b border-rule px-6 py-3 text-muted sm:px-10">
                <span>Draft · would become {refNo(nextNumber)}</span>
                <span>{moment?.title ?? "Before your first hackathon"}</span>
              </div>

              <div className="px-6 pt-8 sm:px-10">
                <label htmlFor={ids.field} className="block font-display text-[1.6rem] italic leading-tight">
                  {moment?.prompt ?? "What do you wish you’d known before your first hackathon?"}
                </label>
                <textarea
                  id={ids.field}
                  ref={fieldRef}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  onBlur={() => body && setTouched(true)}
                  rows={6}
                  maxLength={MAX_LENGTH}
                  required
                  disabled={unavailable}
                  aria-invalid={showError}
                  aria-describedby={`${ids.hint} ${ids.count}${showError ? ` ${ids.error}` : ""}`}
                  placeholder="I wish I’d known that…"
                  className="ruled mt-5 block min-h-[12rem] w-full resize-y bg-transparent font-read text-[1.2rem] leading-[2rem] text-ink placeholder:italic placeholder:text-muted/70 focus:outline-none disabled:opacity-60"
                />
                <div className="mt-3 flex items-start justify-between gap-6 border-t border-ink pt-3">
                  <p id={ids.hint} className="meta text-muted">
                    Short and specific is best. {MIN_LENGTH}–{MAX_LENGTH} characters.
                  </p>
                  <p
                    id={ids.count}
                    className={`meta shrink-0 ${nearLimit ? "text-terracotta" : "text-muted"}`}
                  >
                    {body.length} / {MAX_LENGTH}
                  </p>
                </div>
                {showError && (
                  <p id={ids.error} className="mt-2 text-sm font-medium text-terracotta-deep">
                    {tooShort
                      ? `A little more, please — at least ${MIN_LENGTH} characters.`
                      : `Please keep it under ${MAX_LENGTH} characters.`}
                  </p>
                )}
              </div>

              <fieldset className="mt-8 px-6 sm:px-10">
                <legend className="meta text-muted">File under (optional)</legend>
                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
                  {[null, ...CATEGORIES].map((c) => (
                    <label
                      key={c ?? "none"}
                      className="cursor-pointer py-1 text-[0.95rem] text-muted transition-colors hover:text-ink has-[:checked]:text-terracotta has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2"
                    >
                      <input
                        type="radio"
                        name="category"
                        className="sr-only"
                        checked={category === c}
                        onChange={() => setCategory(c)}
                      />
                      <span className="mr-1.5 inline-block w-3 font-display" aria-hidden>
                        {category === c ? "✓" : ""}
                      </span>
                      {c ?? "Unfiled"}
                    </label>
                  ))}
                </div>
              </fieldset>

              {state === "error" && (
                <p role="alert" className="mx-6 mt-6 border-l-2 border-terracotta pl-4 text-sm sm:mx-10">
                  Your note wasn&rsquo;t saved — the archive couldn&rsquo;t be reached.
                  Your words are still here; try again in a moment.
                </p>
              )}
              {unavailable && loadState !== "loading" && (
                <p className="mx-6 mt-6 border-l-2 border-rule pl-4 text-sm text-muted sm:mx-10">
                  Writing opens once the archive is connected.
                </p>
              )}

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-rule px-6 py-5 sm:px-10">
                <p className="meta text-muted">
                  Published anonymously ·{" "}
                  <button type="button" onClick={auth.signOut} className="ink-link">
                    Sign out
                  </button>
                </p>
                <button
                  type="submit"
                  disabled={unavailable || state === "saving"}
                  className="press inline-flex min-h-12 items-center bg-terracotta px-7 font-medium text-paper hover:bg-terracotta-deep disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {state === "saving" ? "Filing your note…" : "Leave it in the archive"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
