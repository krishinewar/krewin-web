"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const signInWithGitHub = async () => {
    setError("");
    setLoading(true);

    const supabase = createClient();
    const { error: signInError } = await supabase.auth.signInWithOAuth({
      provider: "github",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (signInError) {
      setError(signInError.message);
      setLoading(false);
    }
  };

  return (
    <main className="grid min-h-screen place-items-center bg-[var(--bg-root)] px-5">
      <section className="w-full max-w-sm rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-7 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-400">KrewIN</p>
        <h1 className="mt-3 text-2xl font-semibold">Sign in to your workspace</h1>
        <p className="mt-2 text-sm leading-6 text-zinc-500">Continue with GitHub to create squads and join sprint teams.</p>
        {error && <p className="mt-4 rounded-lg bg-rose-500/10 p-3 text-xs text-rose-400">{error}</p>}
        <button
          onClick={signInWithGitHub}
          disabled={loading}
          className="mt-6 w-full rounded-lg bg-[var(--accent-primary)] py-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Connecting..." : "Continue with GitHub"}
        </button>
      </section>
    </main>
  );
}
