"use client";

import { useId, useState } from "react";
import type { Auth } from "@/lib/useAuth";

type Mode = "sign-up" | "sign-in";

const MIN_PASSWORD = 6;

/** Sign up / sign in card, shown in place of the writing surface when signed out. */
export function AuthPanel({ auth }: { auth: Auth }) {
  const [mode, setMode] = useState<Mode>("sign-up");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const ids = { email: useId(), password: useId(), hint: useId() };

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    if (!email.includes("@")) return setError("Enter a valid email address.");
    if (password.length < MIN_PASSWORD) return setError(`Passwords need at least ${MIN_PASSWORD} characters.`);
    setBusy(true);
    try {
      if (mode === "sign-up") {
        const result = await auth.signUp(email, password);
        if (result === "check-email") {
          setNotice("Almost there — confirm your email from the link we sent, then sign in.");
          setMode("sign-in");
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

  const signingUp = mode === "sign-up";

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      aria-labelledby="auth-title"
      className="bg-paper text-ink shadow-[0_30px_60px_-30px_rgb(0_0_0/0.6)]"
    >
      <div className="meta flex items-center justify-between border-b border-rule px-6 py-3 text-muted sm:px-10">
        <span>Contributor card</span>
        <span>{signingUp ? "New contributor" : "Returning contributor"}</span>
      </div>

      <div className="px-6 pt-8 sm:px-10">
        <h3 id="auth-title" className="font-display text-[2.2rem] leading-tight">
          {signingUp ? "Make an account to leave a note." : "Welcome back."}
        </h3>
        <p className="mt-3 max-w-md font-read text-lg leading-relaxed text-ink/75">
          Your account lets you leave notes and take them back later. Your email is never shown.
          Notes stay anonymous.
        </p>

        <label htmlFor={ids.email} className="meta mt-8 block text-muted">Email</label>
        <input
          id={ids.email}
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="mt-2 block w-full border-b border-ink bg-transparent py-2 font-read text-[1.2rem] focus:border-terracotta focus:outline-none"
        />

        <label htmlFor={ids.password} className="meta mt-6 block text-muted">Password</label>
        <input
          id={ids.password}
          type="password"
          autoComplete={signingUp ? "new-password" : "current-password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={MIN_PASSWORD}
          aria-describedby={ids.hint}
          className="mt-2 block w-full border-b border-ink bg-transparent py-2 font-read text-[1.2rem] focus:border-terracotta focus:outline-none"
        />
        <p id={ids.hint} className="meta mt-2 text-muted">At least {MIN_PASSWORD} characters.</p>

        {error && (
          <p role="alert" className="mt-6 border-l-2 border-terracotta pl-4 text-sm">{error}</p>
        )}
        {notice && (
          <p role="status" className="mt-6 border-l-2 border-rule pl-4 text-sm text-muted">{notice}</p>
        )}
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-rule px-6 py-5 sm:px-10">
        <button
          type="button"
          onClick={() => {
            setMode(signingUp ? "sign-in" : "sign-up");
            setError(null);
          }}
          className="ink-link pb-0.5 text-[0.95rem] font-medium"
        >
          {signingUp ? "Already have an account? Sign in" : "New here? Make an account"}
        </button>
        <button
          type="submit"
          disabled={busy || auth.state === "loading"}
          className="press inline-flex min-h-12 items-center bg-terracotta px-7 font-medium text-paper hover:bg-terracotta-deep disabled:cursor-not-allowed disabled:opacity-50"
        >
          {busy ? "One moment…" : signingUp ? "Create account" : "Sign in"}
        </button>
      </div>
    </form>
  );
}
