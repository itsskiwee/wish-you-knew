"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CATEGORIES, categoryLabel, MAX_LENGTH, MAX_RECIPIENT, MIN_LENGTH, type Category, type Note } from "@/lib/useMomentNotes";
import { sizeFor, themeFor, THEMES, UNFILED } from "@/lib/theme";

type Props = {
  prompt: string;
  /** True on the people collection, where notes to someone already live. */
  onPeoplePage: boolean;
  ready: boolean;
  addNote: (body: string, category: Category | null, recipient: string) => Promise<Note>;
  onClose: () => void;
  onPosted: (note: Note) => void;
};

/** A full-screen canvas. What you type is set as the poster it will become. Always anonymous. */
export function WriteView({ prompt, onPeoplePage, ready, addNote, onClose, onPosted }: Props) {
  const [category, setCategory] = useState<Category | null>(null);
  const [recipient, setRecipient] = useState("");
  const [body, setBody] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const ids = { to: useId(), field: useId(), hint: useId() };
  useEffect(() => bodyRef.current?.focus(), []);

  const theme = themeFor(category);
  const to = recipient.trim().replace(/\s+/g, " ");
  const length = body.trim().length;
  const s = sizeFor(Math.max(length, 30));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (length < MIN_LENGTH) return setError(`A bit more, please. At least ${MIN_LENGTH} characters.`);
    if (!ready || saving) return;
    setSaving(true);
    setError(null);
    try {
      onPosted(await addNote(body, category, to));
    } catch {
      setError("Couldn’t post that. Your text is still here, so try again.");
      setSaving(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Write a note"
      onKeyDown={(e) => e.key === "Escape" && onClose()}
      className="overlay-in fixed inset-0 z-50 flex flex-col overflow-y-auto"
      style={{ background: theme.bg, color: theme.fg, transition: "background-color 0.45s, color 0.45s" }}
    >
      <div className="tag flex items-start justify-between gap-4 px-4 pt-4 sm:px-6">
        <p className="font-semibold">{to ? `A note for ${to}` : "New note"}</p>
        <button type="button" onClick={onClose} className="under">Close (Esc)</button>
      </div>

      <form onSubmit={submit} noValidate className="flex flex-1 flex-col px-4 sm:px-6">
        <p className="tag mt-6 max-w-xl opacity-70">
          {to ? "Say the thing you never got to say." : prompt}
        </p>

        <div className="mt-5 flex max-w-2xl items-baseline gap-3 border-b-2 border-current pb-1">
          <label htmlFor={ids.to} className="tag shrink-0 opacity-70">To</label>
          <input
            id={ids.to}
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            maxLength={MAX_RECIPIENT}
            autoComplete="off"
            spellCheck={false}
            placeholder="anyone (or a first name)"
            className="w-full min-w-0 bg-transparent text-[clamp(1.5rem,3.6vw,2.75rem)] font-extrabold tracking-[-0.03em] placeholder:text-current placeholder:opacity-30 focus:outline-none"
            style={{ fontVariationSettings: '"wdth" 112' }}
          />
        </div>

        <label htmlFor={ids.field} className="sr-only">Your note</label>
        <textarea
          id={ids.field}
          ref={bodyRef}
          value={body}
          onChange={(e) => {
            setBody(e.target.value);
            if (error) setError(null);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submit(e);
          }}
          maxLength={MAX_LENGTH}
          aria-describedby={ids.hint}
          aria-invalid={!!error}
          placeholder={to ? "I wish you knew…" : "I wish I’d known that…"}
          className="mt-6 min-h-[36svh] w-full flex-1 resize-none bg-transparent font-extrabold placeholder:text-current placeholder:opacity-30 focus:outline-none"
          style={{
            fontSize: s.fontSize,
            lineHeight: s.lineHeight,
            letterSpacing: "-0.035em",
            fontVariationSettings: `"wdth" ${s.wdth}`,
            transition: "font-size 0.3s, font-variation-settings 0.3s",
          }}
        />

        <div className="tag flex flex-wrap items-end justify-between gap-x-6 gap-y-4 pb-5 pt-4">
          <fieldset>
            <legend className="mb-2 opacity-70">Who are they to you? (sets the colour)</legend>
            <div className="flex flex-wrap gap-2">
              {[null, ...CATEGORIES].map((c) => {
                const active = category === c;
                const swatch = c ? THEMES[c].bg : UNFILED.bg;
                return (
                  <label key={c ?? "none"} className="chip has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2" style={active ? { background: theme.fg, color: theme.bg, borderColor: theme.fg } : undefined}>
                    <input type="radio" name="category" className="sr-only" checked={active} onChange={() => setCategory(c)} />
                    <span aria-hidden className="h-2.5 w-2.5 rounded-full ring-1 ring-current" style={{ background: swatch }} />
                    {categoryLabel(c)}
                  </label>
                );
              })}
            </div>
          </fieldset>
          <div className="flex items-center gap-4">
            <p id={ids.hint} className="text-right opacity-70">
              <span className={body.length > MAX_LENGTH - 40 ? "opacity-100" : ""}>{body.length}/{MAX_LENGTH}</span>
              <br />
              Anonymous. Your name is never shown.
            </p>
            <button
              type="submit"
              disabled={!ready || saving}
              className="chip min-h-12 px-6 text-[0.8rem] disabled:opacity-40"
              style={{ background: theme.fg, color: theme.bg, borderColor: theme.fg }}
            >
              {saving ? "Posting…" : to ? `Send to ${to.length > 14 ? "them" : to} →` : "Post it →"}
            </button>
          </div>
          {to && (
            <p className="w-full opacity-70">
              {!onPeoplePage && "Notes to someone go in “Never said out loud”, not this collection. "}
              Anyone who looks up “{to}” can read this, so first names only, and be kind.
            </p>
          )}
          {error && <p role="alert" className="w-full font-semibold">{error}</p>}
          {!ready && <p className="w-full opacity-70">You can post once the notes have loaded.</p>}
        </div>
      </form>
    </div>
  );
}
