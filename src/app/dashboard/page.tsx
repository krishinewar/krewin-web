"use client";

import { useMemo, useState } from "react";
import {
  BadgeCheck,
  Bookmark,
  Check,
  Copy,
  Plus,
  ShieldCheck,
  TrendingUp,
  Users,
  WalletCards,
  X,
} from "lucide-react";
import { Navbar } from "@/components/navbar";
import { squads } from "@/lib/data";
import { createClient } from "@/lib/supabase/client";

const formatInr = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

const createSquadSlug = (name: string, suffix: number) => {
  const base = name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  return `${base || "squad"}-${suffix}`;
};

type MilestoneState = "Pending" | "In Review" | "Released";

const initialMilestones = [
  { id: 1, title: "Architecture & UI", share: 25, amount: 15000, status: "Released" as MilestoneState },
  { id: 2, title: "Core MVP & API", share: 50, amount: 30000, status: "In Review" as MilestoneState },
  { id: 3, title: "Testing & Handoff", share: 25, amount: 15000, status: "Pending" as MilestoneState },
];

export default function DashboardPage() {
  const [role, setRole] = useState<"founder" | "builder">("founder");
  const [milestones, setMilestones] = useState(initialMilestones);
  const [modalOpen, setModalOpen] = useState(false);
  const [squadName, setSquadName] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [copied, setCopied] = useState(false);
  const [splits, setSplits] = useState([40, 35, 25]);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");

  const splitTotal = useMemo(() => splits.reduce((total, split) => total + split, 0), [splits]);

  const releaseMilestone = (id: number) => {
    setMilestones((current) =>
      current.map((milestone) =>
        milestone.id === id ? { ...milestone, status: "Released" } : milestone,
      ),
    );
  };

  const createSquad = async () => {
    setCreating(true);
    setCreateError("");

    const suffix = Math.floor(1000 + Math.random() * 9000);
    const code = `KREW-${suffix}`;
    const slug = createSquadSlug(squadName.trim(), suffix);
    const supabase = createClient();
    const { error } = await supabase
      .from("squads")
      .insert({
        name: squadName.trim(),
        invite_code: code,
        slug,
      });

    if (error) {
      setCreateError(error.message);
    } else {
      setInviteCode(code);
    }

    setCreating(false);
  };

  const copyCode = async () => {
    await navigator.clipboard.writeText(inviteCode);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const updateSplit = (index: number, value: number) => {
    setSplits((current) => current.map((split, splitIndex) => splitIndex === index ? value : split));
  };

  return (
    <main className="min-h-screen bg-[var(--bg-root)]">
      <Navbar />
      <div className="mx-auto max-w-[1240px] px-5 py-10 sm:px-8 sm:py-14">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-indigo-400">Workspace</p>
            <h1 className="text-3xl font-semibold tracking-[-0.04em]">Your build command center</h1>
            <p className="mt-2 text-sm text-zinc-500">Track sprints, milestones and earnings in one place.</p>
          </div>
          <div className="inline-flex rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] p-1">
            {(["founder", "builder"] as const).map((item) => (
              <button key={item} onClick={() => setRole(item)} className={`rounded-full px-4 py-2 text-xs font-medium ${role === item ? "bg-[var(--accent-primary)] text-white" : "text-zinc-500"}`}>
                {item === "founder" ? "Founder Dashboard" : "Builder / Squad"}
              </button>
            ))}
          </div>
        </div>

        {role === "founder" ? (
          <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_340px]">
            <section>
              <div className="mb-5 flex items-center justify-between"><h2 className="text-lg font-semibold">Active sprints</h2><span className="text-xs text-zinc-500">1 active · 3 milestones</span></div>
              <article className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 sm:p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div><div className="flex items-center gap-2"><h3 className="font-semibold">NullPointers · AI SaaS MVP</h3><BadgeCheck size={15} className="text-emerald-400" /></div><p className="mt-1 text-xs text-zinc-500">Started 8 Dec · 2 week sprint</p></div>
                  <span className="mono rounded-full bg-emerald-500/10 px-3 py-1 text-xs text-emerald-400">In progress</span>
                </div>
                <div className="mt-7 space-y-4">
                  {milestones.map((milestone) => (
                    <div key={milestone.id} className="rounded-lg border border-[var(--border-subtle)] p-4">
                      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                        <div><div className="flex items-center gap-2"><span className="mono text-xs text-zinc-600">0{milestone.id}</span><h4 className="text-sm font-medium">{milestone.title}</h4></div><div className="mt-1 flex items-center gap-2 text-xs text-zinc-500"><span className="mono">{formatInr(milestone.amount)}</span><span>· {milestone.share}%</span></div></div>
                        {milestone.status === "Released" ? (
                          <span className="flex items-center gap-1.5 text-xs text-emerald-400"><Check size={14} /> Released</span>
                        ) : (
                          <button onClick={() => releaseMilestone(milestone.id)} className="rounded-md bg-[var(--accent-primary)] px-3 py-2 text-xs font-semibold">Approve &amp; Release {formatInr(milestone.amount)}</button>
                        )}
                      </div>
                      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-zinc-800"><div className={`h-full ${milestone.status === "Released" ? "bg-emerald-500" : milestone.status === "In Review" ? "bg-indigo-500" : "bg-zinc-700"}`} style={{ width: milestone.status === "Released" ? "100%" : milestone.status === "In Review" ? "68%" : "8%" }} /></div>
                    </div>
                  ))}
                </div>
              </article>
            </section>

            <aside>
              <div className="mb-5 flex items-center justify-between"><h2 className="text-lg font-semibold">Saved squads</h2><Bookmark size={16} className="text-zinc-500" /></div>
              <div className="space-y-3">
                {squads.slice(0, 3).map((squad) => (
                  <a key={squad.slug} href={`/pods/${squad.slug}`} className="block rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 hover:border-zinc-600">
                    <div className="flex items-center justify-between"><div><h3 className="text-sm font-semibold">{squad.name}</h3><p className="mt-1 text-xs text-zinc-500">{squad.duration} sprint</p></div><span className="mono text-xs text-emerald-400">{squad.synergy}/100</span></div>
                  </a>
                ))}
              </div>
              <div className="mt-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
                <ShieldCheck size={19} className="text-emerald-400" />
                <h3 className="mt-3 text-sm font-semibold">Escrow protected</h3>
                <p className="mt-1 text-xs leading-5 text-zinc-500">Payouts remain locked until you approve each milestone.</p>
              </div>
            </aside>
          </div>
        ) : (
          <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_340px]">
            <section>
              <div className="grid grid-cols-3 gap-3">
                {[
                  ["Escrow Locked", 45000, "text-amber-400"],
                  ["Available", 32000, "text-indigo-400"],
                  ["Total Paid", 186000, "text-emerald-400"],
                ].map(([label, amount, color]) => (
                  <div key={String(label)} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 sm:p-5"><WalletCards size={16} className={String(color)} /><p className="mt-4 text-[11px] text-zinc-500">{String(label)}</p><div className="mono mt-1 text-lg font-semibold sm:text-xl">{formatInr(Number(amount))}</div></div>
                ))}
              </div>

              <div className="mt-8 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 sm:p-6">
                <div className="flex items-start justify-between"><div><h2 className="font-semibold">Revenue split</h2><p className="mt-1 text-xs text-zinc-500">Adjust each member’s share. Total must equal 100%.</p></div><span className={`mono rounded-md px-2 py-1 text-xs ${splitTotal === 100 ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400"}`}>{splitTotal}%</span></div>
                <div className="mt-6 space-y-5">
                  {[
                    ["Aarav Shah", "Full-Stack"],
                    ["Riya Kapoor", "UI/UX"],
                    ["Kabir Iyer", "AI/ML"],
                  ].map(([name, roleName], index) => (
                    <div key={name}>
                      <div className="mb-2 flex items-center justify-between"><div><span className="text-sm">{name}</span><span className="ml-2 text-[11px] text-zinc-600">{roleName}</span></div><span className="mono text-sm">{splits[index]}%</span></div>
                      <input type="range" min="1" max="98" value={splits[index]} onChange={(event) => updateSplit(index, Number(event.target.value))} className="w-full accent-[var(--accent-primary)]" />
                    </div>
                  ))}
                </div>
                {splitTotal !== 100 && <p className="mt-5 rounded-lg bg-rose-500/10 p-3 text-xs text-rose-400">Split must total exactly 100%. Adjust the sliders before saving.</p>}
                <button disabled={splitTotal !== 100} className="mt-5 rounded-lg bg-[var(--accent-primary)] px-4 py-2.5 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-40">Save revenue split</button>
              </div>

              <div className="mt-8 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 sm:p-6">
                <div className="mb-5 flex items-center justify-between"><h2 className="font-semibold">INR earnings ledger</h2><TrendingUp size={16} className="text-emerald-400" /></div>
                {[
                  ["AI SaaS MVP", "NullPointers", "Released", 45000],
                  ["Fintech platform", "Shipyard", "Escrow", 30000],
                  ["Commerce redesign", "PixelPushers", "Released", 38000],
                ].map(([title, squad, status, amount]) => (
                  <div key={String(title)} className="flex items-center justify-between border-t border-[var(--border-subtle)] py-4 first:border-t-0">
                    <div><p className="text-sm">{String(title)}</p><p className="mt-1 text-xs text-zinc-600">{String(squad)}</p></div><div className="text-right"><div className="mono text-sm">{formatInr(Number(amount))}</div><p className={`mt-1 text-[10px] ${status === "Released" ? "text-emerald-400" : "text-amber-400"}`}>{String(status)}</p></div>
                  </div>
                ))}
              </div>
            </section>

            <aside>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
                <Users size={19} className="text-indigo-400" />
                <h2 className="mt-4 font-semibold">Create a new squad</h2>
                <p className="mt-2 text-xs leading-5 text-zinc-500">Invite teammates with a shareable KrewIN code and start accepting sprint work.</p>
                <button onClick={() => { setInviteCode(""); setModalOpen(true); }} className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent-primary)] py-3 text-sm font-semibold"><Plus size={16} /> Create squad</button>
              </div>
            </aside>
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-[100] grid place-items-center bg-black/75 p-5 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6">
            <div className="flex items-start justify-between"><div><p className="text-xs text-indigo-400">Squad workspace</p><h2 className="mt-1 text-xl font-semibold">{inviteCode ? "Your squad is ready" : "Create a squad"}</h2></div><button onClick={() => setModalOpen(false)} aria-label="Close"><X size={19} /></button></div>
            {!inviteCode ? (
              <>
                <label className="mt-6 block text-xs text-zinc-500">Squad name<input autoFocus value={squadName} onChange={(event) => setSquadName(event.target.value)} placeholder="e.g. ShipCrew" className="mt-2 w-full rounded-lg border border-[var(--border-subtle)] bg-transparent px-3 py-3 text-sm outline-none focus:border-indigo-500" /></label>
                {createError && <p className="mt-4 rounded-lg bg-rose-500/10 p-3 text-xs text-rose-400">{createError}</p>}
                <button onClick={createSquad} disabled={!squadName.trim() || creating} className="mt-5 w-full rounded-lg bg-[var(--accent-primary)] py-3 text-sm font-semibold disabled:opacity-40">{creating ? "Creating..." : "Generate invite code"}</button>
              </>
            ) : (
              <>
                <p className="mt-5 text-sm text-zinc-500">Share this code with teammates to join <strong className="text-zinc-200">{squadName}</strong>.</p>
                <div className="mt-4 flex items-center justify-between rounded-lg border border-indigo-500/30 bg-indigo-500/10 p-4"><span className="mono text-xl font-semibold text-indigo-300">{inviteCode}</span><button onClick={copyCode} aria-label="Copy invite code">{copied ? <Check size={18} className="text-emerald-400" /> : <Copy size={18} />}</button></div>
                <button onClick={() => setModalOpen(false)} className="mt-5 w-full rounded-lg bg-[var(--accent-primary)] py-3 text-sm font-semibold">Done</button>
              </>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
