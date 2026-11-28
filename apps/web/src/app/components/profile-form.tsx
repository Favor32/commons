"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Profile = {
  id: string;
  wallet_address: string;
  display_name: string | null;
  bio: string | null;
};

export function ProfileForm() {
  const [state, setState] = useState<"loading" | "signedOut" | "ready">("loading");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session) {
      setProfile(null);
      setState("signedOut");
      return;
    }
    const { data, error } = await supabase.rpc("ensure_profile");
    if (error) {
      setError(error.message);
      setState("ready");
      return;
    }
    const p = data as Profile;
    setProfile(p);
    setName(p.display_name ?? "");
    setBio(p.bio ?? "");
    setError(null);
    setState("ready");
  }

  useEffect(() => {
    void load();
    const { data: listener } = supabase.auth.onAuthStateChange(() => {
      void load();
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!profile) return;
    setMessage(null);
    setError(null);
    const { error } = await supabase
      .from("profiles")
      .update({ display_name: name.trim() || null, bio: bio.trim() || null })
      .eq("id", profile.id);
    if (error) setError(error.message);
    else setMessage("Saved.");
  }

  if (state === "loading") {
    return <p className="text-ink/60">Loading your profile…</p>;
  }

  if (state === "signedOut") {
    return (
      <p className="max-w-md leading-7 text-ink/75">
        Connect your wallet and press <strong>Sign in</strong> at the top of the
        page to see and edit your profile.
      </p>
    );
  }

  return (
    <div className="grid gap-12 lg:grid-cols-12">
      <div className="lg:col-span-4">
        <p className="text-xs uppercase tracking-widest text-saffron">
          Your account address
        </p>
        <p className="mt-2 break-all font-mono text-sm text-ink">
          {profile?.wallet_address ?? "Not available"}
        </p>
        <p className="mt-3 text-sm leading-6 text-ink/65">
          This is like your account number. It is safe to share, and it cannot
          be changed.
        </p>
      </div>

      <form onSubmit={save} className="space-y-6 lg:col-span-6">
        <div>
          <label htmlFor="name" className="text-xs uppercase tracking-widest text-ink/60">
            Display name
          </label>
          <input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={60}
            placeholder="How people will see you"
            className="mt-2 w-full rounded-[10px] border border-rule bg-paper px-4 py-3 text-sm focus:border-amethyst focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="bio" className="text-xs uppercase tracking-widest text-ink/60">
            About you
          </label>
          <textarea
            id="bio"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            maxLength={300}
            rows={4}
            placeholder="What you do, in a sentence or two"
            className="mt-2 w-full rounded-[10px] border border-rule bg-paper px-4 py-3 text-sm focus:border-amethyst focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="rounded-[10px] bg-amethyst px-7 py-3 text-sm font-medium text-paper hover:bg-plum"
        >
          Save profile
        </button>
        {message && <p className="text-sm text-amethyst">{message}</p>}
        {error && <p className="text-sm text-red-700">{error}</p>}
      </form>
    </div>
  );
}