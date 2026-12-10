"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CATEGORIES, MAX_LENGTH, MIN_LENGTH, type Category, type Note } from "@/lib/useMomentNotes";
import type { Auth } from "@/lib/useAuth";
import { sizeFor, themeFor, THEMES, UNFILED, type Theme } from "@/lib/theme";

type Props = {
  auth: Auth;
  prompt: string;
  ready: boolean;
  addNote: (body: string, category: Category | null) => Promise<Note>;
  onClose: () => void;
  onPosted: (note: Note) => void;
};

/** A full-screen canvas. What you type is set as the poster it will become. An account is optional. */
export function WriteView({ auth, prompt, ready, addNote, onClose, onPosted }: Props) {
  const [category, setCategory] = useState<Category | null>(null);
  const [body, setBody] = useState("");
  const [wantsAccount, setWantsAccount] = useState(false);
  const showAccount = wantsAccount && auth.state !== "signed-in";
  const theme = showAccount ? UNFILED : themeFor(category);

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
        <p className="font-semibold">{showAccount ? "Optional account" : "New note"}</p>
        <button type="button" onClick={onClose} className="under">Close (Esc)</button>
      </div>
      {showAccount ? (
        <SignIn auth={auth} onSkip={() => setWantsAccount(false)} />
      ) : (
        <Composer
          prompt={prompt}
          ready={ready}
          addNote={addNote}
          onPosted={onPosted}
          category={category}
          setCategory={setCategory}
          theme={theme}
          body={body}
          setBody={setBody}
          signedIn={auth.state === "signed-in"}
          onWantAccount={() => setWantsAccount(true)}
        />
      )}
    </div>
  );
}

function Composer({
  prompt,
  ready,
  addNote,
  onPosted,
  category,
  setCategory,
  theme,
  body,
  setBody,
  signedIn,
  onWantAccount,
}: Pick<Props, "prompt" | "ready" | "addNote" | "onPosted"> & {
  category: Category | null;
  setCategory: (c: Category | null) => void;
  theme: Theme;
  body: string;
  setBody: (b: string) => void;
  signedIn: boolean;
  onWantAccount: () => void;
}) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const ref = useRef<HTMLTextAreaElement>(null);
  const ids = { field: useId(), hint: useId() };
  useEffect(() => ref.current?.focus(), []);

  const length = body.trim().length;
  const s = sizeFor(Math.max(length, 30));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (length < MIN_LENGTH) return setError(`A bit more, please. At least ${MIN_LENGTH} characters.`);
    if (!ready || saving) return;
    setSaving(true);
    setError(null);
    try {
      onPosted(await addNote(body, category));
    } catch {
      setError("Couldn’t post that. Your text is still here, so try again.");
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-1 flex-col px-4 sm:px-6">
      <label htmlFor={ids.field} className="tag mt-6 block max-w-xl opacity-70">{prompt}</label>
      <textarea
        id={ids.field}
        ref={ref}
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
        placeholder="I wish I’d known that…"
        className="mt-4 min-h-[40svh] w-full flex-1 resize-none bg-transparent font-extrabold placeholder:text-current placeholder:opacity-30 focus:outline-none"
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
          <legend className="mb-2 opacity-70">Category (sets the colour)</legend>
          <div className="flex flex-wrap gap-2">
            {[null, ...CATEGORIES].map((c) => {
              const active = category === c;
              const swatch = c ? THEMES[c].bg : UNFILED.bg;
              return (
                <label key={c ?? "none"} className="chip has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2" style={active ? { background: theme.fg, color: theme.bg, borderColor: theme.fg } : undefined}>
                  <input type="radio" name="category" className="sr-only" checked={active} onChange={() => setCategory(c)} />
                  <span aria-hidden className="h-2.5 w-2.5 rounded-full ring-1 ring-current" style={{ background: swatch }} />
                  {c ?? "Unfiled"}
                </label>
              );
            })}
          </div>
        </fieldset>
        <div className="flex items-center gap-4">
          <p id={ids.hint} className="text-right opacity-70">
            <span className={body.length > MAX_LENGTH - 40 ? "opacity-100" : ""}>{body.length}/{MAX_LENGTH}</span>
            <br />
            Anonymous. No names, please.
          </p>
          <button
            type="submit"
            disabled={!ready || saving}
            className="chip min-h-12 px-6 text-[0.8rem] disabled:opacity-40"
            style={{ background: theme.fg, color: theme.bg, borderColor: theme.fg }}
          >
            {saving ? "Posting…" : "Post it →"}
          </button>
        </div>
        {!signedIn && (
          <p className="w-full opacity-70">
            Posting without an account, so you won’t be able to delete this later.{" "}
            <button type="button" onClick={onWantAccount} className="under opacity-100">
              Sign in or make one
            </button>
          </p>
        )}
        {error && <p role="alert" className="w-full font-semibold">{error}</p>}
        {!ready && <p className="w-full opacity-70">You can post once the notes have loaded.</p>}
      </div>
    </form>
  );
}

function SignIn({ auth, onSkip }: { auth: Auth; onSkip: () => void }) {
  const [signingUp, setSigningUp] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const ids = { email: useId(), password: useId() };
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => ref.current?.focus(), []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    if (!email.includes("@")) return setError("That email doesn’t look right.");
    if (password.length < 6) return setError("Password needs at least 6 characters.");
    setBusy(true);
    try {
      if (signingUp) {
        if ((await auth.signUp(email, password)) === "check-email") {
          setNotice("Check your inbox for a confirmation link, then sign in here.");
          setSigningUp(false);
        }
      } else {
        await auth.signIn(email, password);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  }

  const input =
    "mt-1 block w-full border-b-2 border-current bg-transparent pb-1 text-[clamp(1.75rem,4vw,3rem)] font-extrabold tracking-[-0.03em] focus:outline-none";

  return (
    <form onSubmit={submit} noValidate className="flex flex-1 flex-col justify-center px-4 py-10 sm:px-6">
      <h2 className="max-w-[14ch] text-[clamp(2.5rem,7vw,6.5rem)] font-extrabold leading-[0.92] tracking-[-0.035em]" style={{ fontVariationSettings: '"wdth" 118' }}>
        {signingUp ? "Want to delete it later?" : "Welcome back."}
      </h2>
      <p className="tag mt-4 max-w-md opacity-70">
        {signingUp
          ? "Make an account and your notes stay linked to you, so you can take them down any time. Your email is never shown."
          : "Sign in and your note stays linked to you, so you can delete it later."}
      </p>
      <div className="mt-10 grid max-w-3xl gap-8 sm:grid-cols-2">
        <div>
          <label htmlFor={ids.email} className="tag opacity-70">Email</label>
          <input id={ids.email} ref={ref} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={input} />
        </div>
        <div>
          <label htmlFor={ids.password} className="tag opacity-70">Password (6+ characters)</label>
          <input
            id={ids.password}
            type="password"
            autoComplete={signingUp ? "new-password" : "current-password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={input}
          />
        </div>
      </div>
      {error && <p role="alert" className="tag mt-6 font-semibold">{error}</p>}
      {notice && <p role="status" className="tag mt-6">{notice}</p>}
      <div className="tag mt-10 flex flex-wrap items-center gap-5">
        <button type="submit" disabled={busy} className="chip min-h-12 bg-ink px-6 text-bone disabled:opacity-40" style={{ borderColor: "#0d0d0d" }}>
          {busy ? "One sec…" : signingUp ? "Create account →" : "Sign in →"}
        </button>
        <button
          type="button"
          onClick={() => {
            setSigningUp(!signingUp);
            setError(null);
          }}
          className="under"
        >
          {signingUp ? "I already have an account" : "I need an account"}
        </button>
        <button type="button" onClick={onSkip} className="under">
          ← Skip, post without one
        </button>
      </div>
    </form>
  );
}
