"use client";

import { useCallback, useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { getSupabase } from "@/lib/supabase";
import { supabaseConfigured } from "@/lib/format";

export type AuthState = "loading" | "signed-out" | "signed-in";

/** Email + password accounts through Supabase Auth, all in the browser. */
export function useAuth() {
  const [session, setSession] = useState<Session | null>(null);
  const [state, setState] = useState<AuthState>("loading");

  useEffect(() => {
    if (!supabaseConfigured) {
      setState("signed-out");
      return;
    }
    const supabase = getSupabase();
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session);
      setState(data.session ? "signed-in" : "signed-out");
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      setState(next ? "signed-in" : "signed-out");
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  /** Returns "signed-in", or "check-email" if the project still requires email confirmation. */
  const signUp = useCallback(async (email: string, password: string) => {
    const { data, error } = await getSupabase().auth.signUp({ email: email.trim(), password });
    if (error) throw error;
    return data.session ? ("signed-in" as const) : ("check-email" as const);
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await getSupabase().auth.signInWithPassword({ email: email.trim(), password });
    if (error) throw error;
  }, []);

  const signOut = useCallback(async () => {
    await getSupabase().auth.signOut();
  }, []);

  return { session, user: session?.user ?? null, state, signUp, signIn, signOut };
}

export type Auth = ReturnType<typeof useAuth>;
