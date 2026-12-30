"use client";

import { Menu, X } from "lucide-react";
import { useState } from "react";
import Link from "next/link";

export function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border-subtle)] bg-[color-mix(in_srgb,var(--bg-root)_82%,transparent)] backdrop-blur-xl">
      <nav className="mx-auto flex h-18 max-w-[1240px] items-center justify-between px-5 sm:px-8">
        <Link href="/" className="flex items-center gap-2.5" aria-label="KrewIN home">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-[var(--accent-primary)] text-sm font-bold text-white">
            K
          </span>
          <span className="text-lg font-semibold tracking-tight">KrewIN</span>
        </Link>

        <div className="hidden items-center gap-7 text-sm text-zinc-400 md:flex">
          <Link className="hover:text-white" href="/explore">Explore Squads</Link>
          <Link className="hover:text-white" href="/explore?tab=solo">Solo Talent</Link>
          <Link className="hover:text-white" href="/explore?tab=gigs">Open Gigs</Link>
          <Link className="hover:text-white" href="/#how-it-works">How It Works</Link>
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <Link href="/interview" className="rounded-lg px-4 py-2.5 text-sm font-medium hover:bg-white/5">Start AI Interview</Link>
          <Link href="/explore" className="rounded-lg bg-[var(--accent-primary)] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_8px_30px_rgba(79,70,229,.28)] hover:bg-indigo-500">
            Hire a Squad
          </Link>
        </div>

        <button className="text-zinc-300 md:hidden" onClick={() => setOpen(!open)} aria-label="Toggle navigation">
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>
      {open && (
        <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-root)] px-5 py-5 md:hidden">
          <div className="flex flex-col gap-4 text-sm text-zinc-300">
            <Link href="/explore">Explore Squads</Link>
            <Link href="/explore?tab=solo">Solo Talent</Link>
            <Link href="/explore?tab=gigs">Open Gigs</Link>
            <Link href="/#how-it-works">How It Works</Link>
            <Link href="/interview" className="rounded-lg border border-[var(--border-subtle)] py-3 text-center">Start AI Interview</Link>
            <Link href="/explore" className="rounded-lg bg-[var(--accent-primary)] py-3 text-center font-semibold">Hire a Squad</Link>
          </div>
        </div>
      )}
    </header>
  );
}
