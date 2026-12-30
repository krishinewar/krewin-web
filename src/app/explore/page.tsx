"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  BadgeCheck,
  BriefcaseBusiness,
  ChevronDown,
  Filter,
  Search,
  SlidersHorizontal,
  Users,
  X,
} from "lucide-react";
import { Navbar } from "@/components/navbar";
import { openGigs, soloBuilders } from "@/lib/data";
import { createClient } from "@/lib/supabase/client";

const formatInr = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

type Tab = "pods" | "solo" | "gigs";
type SquadRow = {
  name: string;
  slug: string;
  invite_code: string;
  created_at?: string;
};
type VerifiedSquad = SquadRow & { overall: number; verified: boolean };

function ExploreContent() {
  const params = useSearchParams();
  const initialQuery = params.get("q") ?? "";
  const tabParam = params.get("tab");
  const [tab, setTab] = useState<Tab>(
    tabParam === "solo" || tabParam === "gigs"
      ? tabParam
      : /\b(solo|builder)\b/i.test(initialQuery)
      ? "solo"
      : /\b(gig|apply)\b/i.test(initialQuery)
        ? "gigs"
        : "pods",
  );
  const [query, setQuery] = useState(initialQuery);
  const [budget, setBudget] = useState(250000);
  const [roles, setRoles] = useState<string[]>([]);
  const [minimumScore, setMinimumScore] = useState(0);
  const [availability, setAvailability] = useState<string[]>([]);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [databaseSquads, setDatabaseSquads] = useState<VerifiedSquad[]>([]);
  const [loadingSquads, setLoadingSquads] = useState(true);
  const [squadsError, setSquadsError] = useState("");

  useEffect(() => {
    const loadSquads = async () => {
      const supabase = createClient();
      const [{ data: squadRows, error: squadError }, { data: evaluationRows, error: evaluationError }] =
        await Promise.all([
          supabase.from("squads").select("name, slug, invite_code, created_at").order("created_at", { ascending: false }),
          supabase.from("interview_evaluations").select("squad_code, overall, verified").eq("verified", true),
        ]);

      if (squadError) {
        setSquadsError(squadError.message);
        setLoadingSquads(false);
        return;
      }

      const evaluations = new Map(
        (evaluationRows ?? []).map((row) => [row.squad_code, row]),
      );
      setDatabaseSquads((squadRows ?? []).map((squad) => {
        const evaluation = evaluations.get(squad.invite_code);
        return {
          ...squad,
          overall: evaluation?.overall ?? 0,
          verified: evaluation?.verified ?? false,
        };
      }));
      if (evaluationError) setSquadsError(evaluationError.message);
      setLoadingSquads(false);
    };
    void loadSquads();
  }, []);

  const roleOptions = ["Full-Stack", "Backend", "Frontend", "AI / ML", "UI / UX", "DevOps", "Flutter"];

  const filteredSquads = useMemo(() => {
    const searchText = query.toLowerCase();
    return databaseSquads.filter((squad) => {
      const searchable = [
        squad.name,
        squad.slug,
        squad.invite_code,
      ].join(" ").toLowerCase();
      const keyTerms = searchText
        .replace(/(?:₹|rs\.?|inr)\s*\d[\d,]*/gi, "")
        .split(/\s+/)
        .filter((term) => term.length > 2 && !["need", "team", "build", "with", "under", "weeks", "week", "person"].includes(term))
        .map((term) => term.replace(/[₹,]/g, ""));
      const matchesSearch = keyTerms.length === 0 || keyTerms.some((term) => searchable.includes(term));
      const matchesBudget = true;
      const matchesRoles = roles.length === 0;
      const matchesScore = squad.overall >= minimumScore;
      const matchesAvailability = availability.length === 0;
      return matchesSearch && matchesBudget && matchesRoles && matchesScore && matchesAvailability;
    });
  }, [availability, databaseSquads, minimumScore, query, roles]);

  const toggleRole = (role: string) =>
    setRoles((current) => current.includes(role) ? current.filter((item) => item !== role) : [...current, role]);

  const toggleAvailability = (value: string) =>
    setAvailability((current) => current.includes(value) ? current.filter((item) => item !== value) : [...current, value]);

  const clearFilters = () => {
    setQuery("");
    setBudget(250000);
    setRoles([]);
    setMinimumScore(0);
    setAvailability([]);
  };

  const queryTokens = query
    .toLowerCase()
    .split(/\s+/)
    .filter((term) => term.length > 2 && !["need", "team", "build", "with", "under", "weeks", "week", "person", "solo"].includes(term));

  return (
    <main className="min-h-screen bg-[var(--bg-root)]">
      <Navbar />
      <div className="mx-auto max-w-[1240px] px-5 py-10 sm:px-8 sm:py-14">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <div className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-indigo-400">Verified talent marketplace</div>
            <h1 className="text-4xl font-semibold tracking-[-0.045em]">Find your next ship crew.</h1>
            <p className="mt-3 text-sm text-zinc-500">AI-vetted squads, individual builders and sprint-ready gigs — all in INR.</p>
          </div>
          <div className="relative w-full lg:w-[420px]">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search teams, skills or requirements"
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] py-3 pl-11 pr-4 text-sm outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div className="mt-8 flex items-center justify-between gap-3 border-b border-[var(--border-subtle)]">
          <div className="flex overflow-x-auto">
            {([
              ["pods", "Ready-Made Squads (Pods)", Users],
              ["solo", "Solo Builders", BadgeCheck],
              ["gigs", "Open AI & Sprint Gigs", BriefcaseBusiness],
            ] as const).map(([value, label, Icon]) => (
              <button
                key={value}
                onClick={() => setTab(value)}
                className={`flex shrink-0 items-center gap-2 border-b-2 px-4 py-4 text-sm ${tab === value ? "border-indigo-500 text-white" : "border-transparent text-zinc-500 hover:text-zinc-300"}`}
              >
                <Icon size={15} /> {label}
              </button>
            ))}
          </div>
          <button onClick={() => setFiltersOpen(!filtersOpen)} className="flex shrink-0 items-center gap-2 rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-xs lg:hidden">
            <Filter size={14} /> Filters
          </button>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[280px_1fr]">
          <aside className={`${filtersOpen ? "block" : "hidden"} rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 lg:block`}>
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-semibold"><SlidersHorizontal size={16} /> Filters</h2>
              <button onClick={clearFilters} className="text-xs text-zinc-500 hover:text-zinc-300">Reset</button>
            </div>

            <div className="mt-7">
              <div className="mb-3 flex items-center justify-between text-xs">
                <span className="text-zinc-400">Max budget</span>
                <span className="mono text-zinc-200">{formatInr(budget)}</span>
              </div>
              <input
                type="range"
                min="10000"
                max="250000"
                step="5000"
                value={budget}
                onChange={(event) => setBudget(Number(event.target.value))}
                className="w-full accent-[var(--accent-primary)]"
              />
              <div className="mt-1 flex justify-between text-[10px] text-zinc-600 mono"><span>₹10k</span><span>₹2.5L</span></div>
            </div>

            {tab === "pods" && (
              <div className="mt-7 border-t border-[var(--border-subtle)] pt-6">
                <h3 className="mb-3 text-xs font-medium text-zinc-400">Role mix</h3>
                <div className="space-y-2.5">
                  {roleOptions.map((role) => (
                    <label key={role} className="flex cursor-pointer items-center gap-2.5 text-xs text-zinc-400">
                      <input type="checkbox" checked={roles.includes(role)} onChange={() => toggleRole(role)} className="h-4 w-4 accent-[var(--accent-primary)]" />
                      {role}
                    </label>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-7 border-t border-[var(--border-subtle)] pt-6">
              <h3 className="mb-3 text-xs font-medium text-zinc-400">Minimum AI score</h3>
              <div className="grid grid-cols-4 gap-1">
                {[0, 80, 88, 92].map((score) => (
                  <button key={score} onClick={() => setMinimumScore(score)} className={`rounded-md py-2 text-xs ${minimumScore === score ? "bg-[var(--accent-primary)] text-white" : "bg-white/[0.04] text-zinc-500"}`}>
                    {score === 0 ? "All" : `${score}+`}
                  </button>
                ))}
              </div>
            </div>

            {tab === "pods" && (
              <div className="mt-7 border-t border-[var(--border-subtle)] pt-6">
                <h3 className="mb-3 text-xs font-medium text-zinc-400">Availability</h3>
                <div className="flex flex-wrap gap-2">
                  {["Immediate", "Full-Time Sprint", "Part-Time"].map((value) => (
                    <button key={value} onClick={() => toggleAvailability(value)} className={`rounded-full border px-2.5 py-1.5 text-[11px] ${availability.includes(value) ? "border-indigo-500 bg-indigo-500/10 text-indigo-300" : "border-[var(--border-subtle)] text-zinc-500"}`}>
                      {value}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </aside>

          <section>
            <div className="mb-5 flex items-center justify-between">
              <p className="text-xs text-zinc-500">
                {tab === "pods" ? `${filteredSquads.length} live squads` : tab === "solo" ? `${soloBuilders.length} verified builders` : `${openGigs.length} open gigs`}
              </p>
              <button className="flex items-center gap-1 text-xs text-zinc-400">Best match <ChevronDown size={13} /></button>
            </div>

            {tab === "pods" && (
              loadingSquads ? (
                <div className="grid gap-4 md:grid-cols-2">{[1, 2, 3, 4].map((item) => <div key={item} className="h-52 animate-pulse rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)]" />)}</div>
              ) : squadsError ? (
                <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-5 text-sm text-rose-300">Unable to load squads: {squadsError}</div>
              ) : filteredSquads.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[var(--border-subtle)] py-16 text-center"><Users className="mx-auto text-zinc-600" /><h3 className="mt-3 font-semibold">No squads found</h3><p className="mt-2 text-xs text-zinc-500">New squads will appear here as soon as they are created.</p></div>
              ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {filteredSquads.map((squad) => (
                  <Link key={squad.slug} href={`/pods/${squad.slug}`} className="group rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 hover:border-zinc-600">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2"><h2 className="font-semibold">{squad.name}</h2>{squad.verified && <BadgeCheck size={15} className="text-emerald-400" />}</div>
                        <p className="mt-1 font-mono text-xs text-zinc-500">{squad.invite_code}</p>
                      </div>
                      <span className={`mono rounded-md px-2 py-1 text-xs ${squad.verified ? "bg-emerald-400/10 text-emerald-400" : "bg-zinc-500/10 text-zinc-400"}`}>{squad.verified ? `${squad.overall}/100` : "Unverified"}</span>
                    </div>
                    <p className="mt-5 text-sm text-zinc-300">{squad.verified ? "Emerald Verified squad" : "New squad awaiting verification"}</p>
                    <div className="mt-6 flex items-center justify-between border-t border-[var(--border-subtle)] pt-4"><span className="text-xs text-zinc-500">{squad.created_at ? `Created ${new Date(squad.created_at).toLocaleDateString("en-IN")}` : "Live squad"}</span><span className="text-xs font-semibold text-indigo-300">View squad →</span></div>
                  </Link>
                ))}
              </div>
              )
            )}

            {tab === "solo" && (
              <div className="grid gap-4 md:grid-cols-2">
                {soloBuilders.filter((builder) => {
                  const searchable = [builder.name, builder.role, builder.location, ...builder.stack].join(" ").toLowerCase();
                  const matchesQuery = queryTokens.length === 0 || queryTokens.some((term) => searchable.includes(term));
                  return builder.hourlyRate <= budget && builder.score >= minimumScore && matchesQuery;
                }).map((builder) => (
                  <article key={builder.name} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
                    <div className="flex items-start justify-between"><div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-full bg-zinc-800 text-xs">{builder.initials}</span><div><h2 className="font-semibold">{builder.name}</h2><p className="text-xs text-zinc-500">{builder.role}</p></div></div><span className="mono text-xs text-emerald-400">{builder.score}/100</span></div>
                    <p className="mt-5 text-xs text-zinc-500">{builder.location} · AI Interview Verified</p>
                    <div className="mt-3 flex flex-wrap gap-1.5">{builder.stack.map((skill) => <span key={skill} className="rounded-md bg-white/[0.04] px-2 py-1 text-[10px] text-zinc-500">{skill}</span>)}</div>
                    <div className="mt-6 border-t border-[var(--border-subtle)] pt-4 mono text-lg font-semibold">{formatInr(builder.hourlyRate)}<span className="text-xs font-normal text-zinc-500"> / hr</span></div>
                  </article>
                ))}
              </div>
            )}

            {tab === "gigs" && (
              <div className="grid gap-4">
                {openGigs.filter((gig) => {
                  const searchable = [gig.title, gig.company, gig.duration, ...gig.skills].join(" ").toLowerCase();
                  const matchesQuery = queryTokens.length === 0 || queryTokens.some((term) => searchable.includes(term));
                  return gig.budget <= budget && matchesQuery;
                }).map((gig) => (
                  <article key={gig.title} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row"><div><p className="text-xs text-zinc-500">{gig.company}</p><h2 className="mt-1 font-semibold">{gig.title}</h2><div className="mt-3 flex flex-wrap gap-1.5">{gig.skills.map((skill) => <span key={skill} className="rounded-md bg-white/[0.04] px-2 py-1 text-[10px] text-zinc-500">{skill}</span>)}</div></div><div className="sm:text-right"><div className="mono text-lg font-semibold">{formatInr(gig.budget)}</div><p className="text-xs text-zinc-500">{gig.duration}</p><button className="mt-3 rounded-md bg-[var(--accent-primary)] px-3 py-2 text-xs font-semibold">Apply now</button></div></div>
                  </article>
                ))}
              </div>
            )}

            {tab === "pods" && filteredSquads.length === 0 && (
              <div className="rounded-xl border border-dashed border-[var(--border-subtle)] py-16 text-center">
                <X className="mx-auto text-zinc-600" />
                <h3 className="mt-3 font-semibold">No squads match these filters</h3>
                <button onClick={clearFilters} className="mt-3 text-sm text-indigo-400">Clear filters</button>
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

export default function ExplorePage() {
  return <Suspense fallback={<div className="min-h-screen bg-[var(--bg-root)]" />}><ExploreContent /></Suspense>;
}
