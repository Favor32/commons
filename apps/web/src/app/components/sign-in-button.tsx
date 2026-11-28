"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

async function ensureProfile() {
  const { error } = await supabase.rpc("ensure_profile");
  if (error) console.error("ensure_profile failed:", error.message);
}

export function SignInButton() {
  const [signedIn, setSignedIn] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSignedIn(Boolean(data.session));
      if (data.session) void ensureProfile();
    });
    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => setSignedIn(Boolean(session)),
    );
    return () => listener.subscription.unsubscribe();
  }, []);

  async function signIn() {
    setBusy(true);
    setError(null);
    try {
      const { error } = await supabase.auth.signInWithWeb3({
        chain: "solana",
        statement:
          "Sign in to COMMONS. This only proves you own this wallet. It does not move any money.",
      });
      if (error) throw error;
      await ensureProfile();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign in failed");
    } finally {
      setBusy(false);
    }
  }

  if (signedIn) {
    return (
      <button
        type="button"
        onClick={() => void supabase.auth.signOut()}
        className="rounded-[10px] border border-amethyst px-5 py-2.5 text-sm text-amethyst hover:bg-lilac"
      >
        Sign out
      </button>
    );
  }

  return (
    <div className="flex flex-col items-end">
      <button
        type="button"
        onClick={() => void signIn()}
        disabled={busy}
        className="rounded-[10px] border border-amethyst px-3 py-2 text-xs sm:px-5 sm:py-2.5 sm:text-sm text-amethyst hover:bg-lilac disabled:opacity-50"
      >
        {busy ? "Check your wallet…" : "Sign in"}
      </button>
      {error && <p className="mt-1 max-w-56 text-xs text-red-700">{error}</p>}
    </div>
  );
}