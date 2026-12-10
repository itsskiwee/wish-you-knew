"use client";

import { useId, useState } from "react";
import {
  CATEGORIES,
  MAX_LENGTH,
  MIN_LENGTH,
  type Category,
  type LoadState,
  type Moment,
} from "@/lib/useMomentNotes";

type Props = {
  moment: Moment | null;
  loadState: LoadState;
  addNote: (body: string, category: Category | null) => Promise<unknown>;
};

type SubmitState = "idle" | "saving" | "done" | "error";

export function Contribute({ moment, loadState, addNote }: Props) {
  const [body, setBody] = useState("");
  const [category, setCategory] = useState<Category | null>(null);
  const [state, setState] = useState<SubmitState>("idle");
  const [touched, setTouched] = useState(false);
  const ids = { field: useId(), hint: useId(), error: useId() };

  const length = body.trim().length;
  const tooShort = length < MIN_LENGTH;
  const tooLong = body.length > MAX_LENGTH;
  const invalid = tooShort || tooLong;
  const showError = touched && invalid;
  const disabled = loadState !== "ready" || !moment || state === "saving";

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setTouched(true);
    if (invalid || disabled) {
      document.getElementById(ids.field)?.focus();
      return;
    }
    setState("saving");
    try {
      await addNote(body, category);
      setBody("");
      setCategory(null);
      setTouched(false);
      setState("done");
    } catch {
      setState("error");
    }
  }

  return (
    <section
      id="contribute"
      aria-labelledby="contribute-title"
      className="scroll-mt-20 border-t border-line/60 bg-ink-raised"
    >
      <div className="mx-auto max-w-3xl px-5 py-20 sm:px-8">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-coral">
          Leave one for the next person
        </p>
        <h2 id="contribute-title" className="mt-4 font-serif text-4xl leading-tight sm:text-5xl">
          {moment?.prompt ?? "What do you wish you’d known before your first hackathon?"}
        </h2>

        {state === "done" ? (
          <div role="status" className="mt-10 rounded-2xl border border-coral/50 p-8">
            <p className="font-serif text-3xl">Your note is live.</p>
            <p className="mt-2 leading-relaxed text-ivory-muted">
              Thank you for leaving it for the next person. Everyone reading this
              collection can see it now.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <a
                href="#notes"
                className="inline-flex min-h-12 items-center justify-center rounded-full bg-coral px-6 font-medium text-ink hover:bg-coral-deep"
              >
                See it in the notes
              </a>
              <button
                type="button"
                onClick={() => setState("idle")}
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-ivory/40 px-6 font-medium hover:border-ivory"
              >
                Leave another
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={onSubmit} noValidate className="mt-10 space-y-8">
            <div>
              <label htmlFor={ids.field} className="block text-sm font-medium">
                Your note
              </label>
              <textarea
                id={ids.field}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                onBlur={() => body && setTouched(true)}
                rows={5}
                maxLength={MAX_LENGTH}
                required
                aria-invalid={showError}
                aria-describedby={`${ids.hint}${showError ? ` ${ids.error}` : ""}`}
                placeholder="I wish I'd known that…"
                className="mt-3 block w-full resize-y rounded-xl border border-line bg-ink px-4 py-3 text-lg leading-relaxed text-ivory placeholder:text-ivory-muted/60 focus:border-ivory focus:outline-none"
              />
              <div className="mt-2 flex justify-between gap-4 text-sm text-ivory-muted">
                <p id={ids.hint}>
                  Keep it short and specific. Don&rsquo;t include names, emails, or
                  anything that identifies you or someone else. Notes are public and
                  anonymous.
                </p>
                <p className="shrink-0 tabular-nums" aria-hidden>
                  {body.length}/{MAX_LENGTH}
                </p>
              </div>
              {showError && (
                <p id={ids.error} className="mt-2 text-sm text-coral">
                  {tooShort
                    ? `Write at least ${MIN_LENGTH} characters.`
                    : `Keep it under ${MAX_LENGTH} characters.`}
                </p>
              )}
            </div>

            <fieldset>
              <legend className="text-sm font-medium">
                Tag it <span className="font-normal text-ivory-muted">(optional)</span>
              </legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {[null, ...CATEGORIES].map((c) => (
                  <label
                    key={c ?? "none"}
                    className="cursor-pointer rounded-full border border-line px-4 py-2 text-sm transition-colors has-[:checked]:border-coral has-[:checked]:bg-coral has-[:checked]:text-ink has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ivory"
                  >
                    <input
                      type="radio"
                      name="category"
                      className="sr-only"
                      checked={category === c}
                      onChange={() => setCategory(c)}
                    />
                    {c ?? "No tag"}
                  </label>
                ))}
              </div>
            </fieldset>

            {state === "error" && (
              <p role="alert" className="rounded-xl border border-coral/60 p-4 text-sm">
                Your note wasn&rsquo;t saved. Check your connection and try again.
                Your text is still here.
              </p>
            )}

            <button
              type="submit"
              disabled={disabled}
              className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-coral px-8 font-medium text-ink transition-colors hover:bg-coral-deep disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              {state === "saving" ? "Saving your note…" : "Leave this note"}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
