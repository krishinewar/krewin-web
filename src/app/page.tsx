"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BadgeCheck,
  ChevronRight,
  Code2,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  Zap,
} from "lucide-react";
import { Navbar } from "@/components/navbar";
import { squads } from "@/lib/data";

const formatInr = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

export default function Home() {
  const router = useRouter();
  const [audience, setAudience] = useState<"founders" | "builders">("founders");
  const [featuredIndex, setFeaturedIndex] = useState(0);
  const [search, setSearch] = useState("");
  const [placeholderIndex, setPlaceholderIndex] = useState(0);

  const placeholders = [
    "Need a 3-person team to build an AI SaaS MVP in 3 weeks under ₹60,000",
    "Need a solo Next.js + Supabase dev at ₹500/hr for 2 weeks",
  ];

  useEffect(() => {
    const timer = window.setInterval(() => {
      setFeaturedIndex((index) => (index + 1) % squads.length);
      setPlaceholderIndex((index) => (index + 1) % placeholders.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [placeholders.length]);

  const featured = useMemo(
    () => Array.from({ length: 3 }, (_, offset) => squads[(featuredIndex + offset) % squads.length]),
    [featuredIndex],
  );

  const handleSearch = (event: React.FormEvent) => {
    event.preventDefault();
    const query = search.trim();
    router.push(query ? `/explore?q=${encodeURIComponent(query)}` : "/explore");
  };

  return (
    <main className="min-h-screen overflow-hidden bg-[var(--bg-root)]">
      <Navbar />

      <section className="relative">
        <div className="pointer-events-none absolute left-1/2 top-0 h-[520px] w-[900px] -translate-x-1/2 bg-[radial-gradient(circle,rgba(79,70,229,.16),transparent_68%)]" />
        <div className="relative mx-auto max-w-[1240px] px-5 pb-20 pt-16 sm:px-8 sm:pt-24 lg:pb-28">
          <div className="mx-auto max-w-4xl text-center">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-400/10 px-3.5 py-1.5 text-xs text-indigo-200">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-emerald)]" />
              <span className="mono">420+ AI-Vetted Indian Squads Live</span>
              <span className="text-indigo-300">· Escrow in ₹</span>
            </div>
            <h1 className="text-[clamp(2.65rem,6vw,4.8rem)] font-semibold leading-[1.02] tracking-[-0.055em]">
              Hire AI-vetted builders
              <span className="block bg-gradient-to-r from-indigo-300 via-indigo-400 to-violet-300 bg-clip-text text-transparent">
                &amp; ready-made teams in ₹
              </span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-[15px] leading-7 text-zinc-400 sm:text-base">
              Skip resumes and unreliable freelancers. Hire individual engineers vetted by live AI interviews—or deploy
              a pre-formed startup squad that already ships together.
            </p>
          </div>

          <form onSubmit={handleSearch} className="mx-auto mt-10 max-w-3xl">
            <div className="group flex items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-2.5 shadow-2xl shadow-black/40 focus-within:border-indigo-500/70 focus-within:ring-4 focus-within:ring-indigo-500/10">
              <Search className="ml-2 shrink-0 text-zinc-500" size={20} />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="min-w-0 flex-1 bg-transparent py-2 text-sm text-zinc-100 outline-none placeholder:text-zinc-600"
                placeholder={placeholders[placeholderIndex]}
                aria-label="Describe the team you want to hire"
              />
              <button type="submit" className="flex shrink-0 items-center gap-2 rounded-lg bg-[var(--accent-primary)] px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-500">
                <span className="hidden sm:inline">Find my team</span>
                <ArrowRight size={17} />
              </button>
            </div>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {["MVP in 2 Weeks", "AI / LLM Agents", "Hackathon Squads", "Under ₹30,000"].map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setSearch(filter)}
                  className="rounded-full border border-[var(--border-subtle)] bg-white/[0.025] px-3 py-1.5 text-xs text-zinc-400 hover:border-zinc-600 hover:text-zinc-200"
                >
                  {filter}
                </button>
              ))}
            </div>
          </form>

          <div className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--border-subtle)] sm:grid-cols-4">
            {[
              ["₹1.4 Cr+", "Escrowed & paid"],
              ["8.5 mins", "Avg. time to match"],
              ["91.2/100", "Avg. squad synergy"],
              ["0%", "Fake profiles"],
            ].map(([value, label]) => (
              <div key={label} className="bg-[var(--bg-root)] px-5 py-5 text-center">
                <div className="mono text-lg font-semibold text-zinc-100 sm:text-xl">{value}</div>
                <div className="mt-1 text-xs text-zinc-500">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="featured" className="border-y border-[var(--border-subtle)] bg-[#0d0d10] py-20">
        <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
          <div className="mb-9 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-indigo-400">
                <Sparkles size={14} /> Live marketplace
              </div>
              <h2 className="text-3xl font-semibold tracking-[-0.035em]">Teams ready to ship.</h2>
            </div>
            <Link href="/explore" className="flex items-center gap-1.5 text-sm text-zinc-400 hover:text-white">
              Explore all talent <ChevronRight size={16} />
            </Link>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {featured.map((squad, index) => (
              <article key={squad.slug} className="group rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 hover:border-zinc-600">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="mb-1 flex items-center gap-2">
                      <h3 className="font-semibold">{squad.name}</h3>
                      <BadgeCheck size={16} className="text-[var(--accent-emerald)]" />
                    </div>
                    <p className="text-xs text-zinc-500">{squad.location}</p>
                  </div>
                  <span className="mono rounded-md bg-emerald-400/10 px-2 py-1 text-xs text-emerald-400">{squad.synergy}/100</span>
                </div>
                <div className="mt-5 flex -space-x-2">
                  {squad.members.map((member) => (
                    <div key={member.name} className="grid h-9 w-9 place-items-center rounded-full border-2 border-[var(--bg-card)] bg-zinc-800 text-[10px] font-semibold" title={`${member.name} · ${member.role}`}>
                      {member.initials}
                    </div>
                  ))}
                  <div className="grid h-9 place-items-center rounded-full border-2 border-[var(--bg-card)] bg-zinc-800 px-2 text-[9px] text-zinc-400">
                    {squad.members.map((member) => member.role).join(" · ")}
                  </div>
                </div>
                <p className="mt-5 min-h-10 text-sm leading-5 text-zinc-300">{squad.tagline}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {squad.stack.map((skill) => (
                    <span key={skill} className="rounded-md bg-white/[0.04] px-2 py-1 text-[11px] text-zinc-400">{skill}</span>
                  ))}
                </div>
                <div className="mt-6 flex items-end justify-between border-t border-[var(--border-subtle)] pt-4">
                  <div>
                    <div className="mono text-lg font-semibold">{formatInr(squad.sprintPrice)}</div>
                    <div className="text-[11px] text-zinc-500">/ {squad.duration} sprint</div>
                  </div>
                  <Link href={`/pods/${squad.slug}`} className="flex items-center gap-1 text-xs font-semibold text-indigo-300 group-hover:text-indigo-200">
                    View squad <ArrowRight size={13} />
                  </Link>
                </div>
                <div className="mt-3 h-0.5 overflow-hidden rounded-full bg-zinc-800">
                  <div className="h-full bg-[var(--accent-primary)] transition-all duration-700" style={{ width: `${(index + 1) * 33}%` }} />
                </div>
              </article>
            ))}
          </div>
          <div className="mt-6 flex items-center justify-center gap-2">
            {squads.map((squad, index) => (
              <button
                key={squad.slug}
                onClick={() => setFeaturedIndex(index)}
                className={`h-1.5 rounded-full ${featuredIndex === index ? "w-6 bg-indigo-500" : "w-1.5 bg-zinc-700"}`}
                aria-label={`Show featured squad ${squad.name}`}
              />
            ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="mx-auto max-w-[1240px] px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto mb-12 max-w-xl text-center">
          <div className="mb-4 inline-flex rounded-full border border-[var(--border-subtle)] p-1">
            <button onClick={() => setAudience("founders")} className={`rounded-full px-4 py-2 text-sm ${audience === "founders" ? "bg-[var(--accent-primary)] text-white" : "text-zinc-400"}`}>
              For founders
            </button>
            <button onClick={() => setAudience("builders")} className={`rounded-full px-4 py-2 text-sm ${audience === "builders" ? "bg-[var(--accent-primary)] text-white" : "text-zinc-400"}`}>
              For builders &amp; squads
            </button>
          </div>
          <h2 className="text-3xl font-semibold tracking-[-0.035em]">
            {audience === "founders" ? "From brief to build, without the noise." : "Turn your team chemistry into an unfair advantage."}
          </h2>
        </div>

        <div className="grid gap-px overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--border-subtle)] md:grid-cols-4">
          {(audience === "founders"
            ? [
                [Search, "01", "Describe", "Tell us what you need in plain English."],
                [Users, "02", "Match", "Get ranked solo builders or ready-made Pods."],
                [ShieldCheck, "03", "Escrow", "Fund milestones securely in INR."],
                [Zap, "04", "Ship", "Track progress and release payouts."],
              ]
            : [
                [Code2, "01", "Sync GitHub", "Connect your best shipped work."],
                [Star, "02", "Get vetted", "Complete a live adaptive AI interview."],
                [Users, "03", "Form your Pod", "Invite teammates and set role splits."],
                [Zap, "04", "Start earning", "Receive direct INR payouts per milestone."],
              ]
          ).map(([Icon, number, title, description]) => (
            <div key={String(title)} className="bg-[var(--bg-card)] p-6">
              <div className="mb-8 flex items-center justify-between">
                <Icon size={20} className="text-indigo-400" />
                <span className="mono text-xs text-zinc-600">{String(number)}</span>
              </div>
              <h3 className="font-semibold">{String(title)}</h3>
              <p className="mt-2 text-sm leading-6 text-zinc-500">{String(description)}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-[var(--border-subtle)] bg-[var(--bg-card)]">
        <div className="mx-auto flex max-w-[1240px] flex-col items-start justify-between gap-8 px-5 py-16 sm:px-8 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">Your next great build starts with the right team.</h2>
            <p className="mt-2 text-sm text-zinc-500">Verified, matched, escrowed and ready in minutes.</p>
          </div>
          <div className="flex gap-3">
            <Link href="/explore" className="rounded-lg bg-[var(--accent-primary)] px-5 py-3 text-sm font-semibold">Find my team</Link>
            <Link href="/interview" className="rounded-lg border border-[var(--border-subtle)] px-5 py-3 text-sm">Join as a builder</Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-[var(--border-subtle)]">
        <div className="mx-auto flex max-w-[1240px] flex-col gap-5 px-5 py-8 text-xs text-zinc-600 sm:px-8 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-2 text-zinc-400"><span className="grid h-6 w-6 place-items-center rounded bg-[var(--accent-primary)] text-[10px] font-bold text-white">K</span> KrewIN</div>
          <div className="flex gap-5"><Link href="/explore">Marketplace</Link><Link href="/interview">AI Interview</Link><Link href="/dashboard">Dashboard</Link></div>
          <span>© 2026 KrewIN. Built for India.</span>
        </div>
      </footer>
    </main>
  );
}
