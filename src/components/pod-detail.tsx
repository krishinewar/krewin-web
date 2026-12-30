"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  Check,
  Clock3,
  Code2,
  LockKeyhole,
  ShieldCheck,
  Users,
  X,
  Zap,
} from "lucide-react";
import { Navbar } from "@/components/navbar";
import type { Squad } from "@/lib/data";

const formatInr = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

const quotes = [
  "Explained PostgreSQL indexing and RLS trade-offs clearly under time pressure.",
  "Communicated scope risks early and proposed a practical, testable fallback.",
  "Turned a vague product brief into a clean component and API architecture.",
];

const splitPercentages = [40, 35, 25];

export function PodDetail({ squad }: { squad: Squad }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [step, setStep] = useState<"fund" | "confirmed">("fund");
  const [paymentMethod, setPaymentMethod] = useState<"UPI" | "Card">("UPI");
  const [amount, setAmount] = useState(squad.sprintPrice);

  useEffect(() => {
    if (!modalOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [modalOpen]);

  const openModal = (fundAmount: number) => {
    setAmount(fundAmount);
    setStep("fund");
    setModalOpen(true);
  };

  return (
    <main className="min-h-screen bg-[var(--bg-root)]">
      <Navbar />
      <div className="mx-auto max-w-[1240px] px-5 py-10 sm:px-8 sm:py-14">
        <Link href="/explore" className="mb-8 inline-flex items-center gap-2 text-xs text-zinc-500 hover:text-zinc-300"><ArrowLeft size={14} /> Back to marketplace</Link>

        <div className="relative overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 sm:p-8">
          <div className="pointer-events-none absolute right-0 top-0 h-64 w-64 bg-[radial-gradient(circle,rgba(79,70,229,.18),transparent_68%)]" />
          <div className="relative flex flex-col justify-between gap-8 lg:flex-row">
            <div>
              <div className="mb-3 flex items-center gap-2">
                <h1 className="text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">{squad.name}</h1>
                <BadgeCheck size={22} className="text-[var(--accent-emerald)]" />
              </div>
              <p className="max-w-xl text-sm leading-6 text-zinc-400">{squad.tagline}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                {squad.stack.map((skill) => <span key={skill} className="rounded-md bg-white/[0.04] px-2.5 py-1.5 text-[11px] text-zinc-400">{skill}</span>)}
              </div>
            </div>
            <div className="flex flex-wrap gap-3 lg:justify-end">
              <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 px-4 py-3"><div className="mono text-xl font-semibold text-emerald-400">{squad.synergy}/100</div><div className="text-[11px] text-zinc-500">Squad synergy</div></div>
              <div className="rounded-lg border border-[var(--border-subtle)] px-4 py-3"><div className="mono text-xl font-semibold">{squad.completedSprints}</div><div className="text-[11px] text-zinc-500">Completed sprints</div></div>
            </div>
          </div>
          <div className="relative mt-8 flex flex-wrap gap-x-6 gap-y-3 border-t border-[var(--border-subtle)] pt-5 text-xs text-zinc-500">
            <span className="flex items-center gap-2"><Zap size={14} className="text-emerald-400" /> {squad.availability}</span>
            <span className="flex items-center gap-2"><Clock3 size={14} /> {squad.responseTime} response</span>
            <span className="flex items-center gap-2"><Users size={14} /> {squad.members.length} verified builders</span>
            <span className="flex items-center gap-2"><ShieldCheck size={14} className="text-emerald-400" /> AI Interview Verified</span>
          </div>
        </div>

        <section className="mt-12">
          <div className="mb-6 flex items-end justify-between">
            <div><p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-indigo-400">The team</p><h2 className="text-2xl font-semibold tracking-tight">Individual interview breakdown</h2></div>
            <span className="hidden text-xs text-zinc-500 sm:block">Live AI evaluation · GitHub synced</span>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {squad.members.map((member, index) => {
              const scores = [94 - index * 2, 91 - index, 96 - index * 3, 93 - index];
              return (
                <article key={member.name} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
                  <div className="flex items-center gap-3">
                    <span className="grid h-11 w-11 place-items-center rounded-full bg-zinc-800 text-xs font-semibold">{member.initials}</span>
                    <div><h3 className="font-semibold">{member.name}</h3><p className="text-xs text-zinc-500">{member.role}</p></div>
                  </div>
                  <div className="mt-6 space-y-3">
                    {["Technical Depth", "Problem Solving", "Code Quality", "Communication"].map((label, scoreIndex) => (
                      <div key={label}>
                        <div className="mb-1.5 flex justify-between text-[11px]"><span className="text-zinc-500">{label}</span><span className="mono text-zinc-300">{scores[scoreIndex]}</span></div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-zinc-800"><div className="h-full rounded-full bg-[var(--accent-primary)]" style={{ width: `${scores[scoreIndex]}%` }} /></div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-5 border-t border-[var(--border-subtle)] pt-4">
                    <p className="text-xs leading-5 text-zinc-400">“{quotes[index % quotes.length]}”</p>
                    <span className="mt-3 inline-flex items-center gap-1.5 text-[11px] text-zinc-500"><Code2 size={13} /> GitHub proof synced</span>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section className="mt-12 grid gap-8 lg:grid-cols-[1fr_360px]">
          <div>
            <div className="mb-6"><p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-indigo-400">Milestones</p><h2 className="text-2xl font-semibold tracking-tight">Transparent INR escrow</h2></div>
            <div className="overflow-hidden rounded-xl border border-[var(--border-subtle)]">
              <div className="grid grid-cols-[1fr_90px_110px] border-b border-[var(--border-subtle)] bg-[var(--bg-card)] px-5 py-3 text-[11px] uppercase tracking-wider text-zinc-600">
                <span>Deliverable</span><span className="text-right">Share</span><span className="text-right">Amount</span>
              </div>
              {[
                ["Architecture, DB schema & UI", 25, squad.sprintPrice * 0.25],
                ["Core MVP & API integration", 50, squad.sprintPrice * 0.5],
                ["Testing, deployment & handoff", 25, squad.sprintPrice * 0.25],
              ].map(([title, share, value], index) => (
                <div key={String(title)} className="grid grid-cols-[1fr_90px_110px] items-center border-b border-[var(--border-subtle)] px-5 py-5 last:border-b-0">
                  <div className="flex items-center gap-3"><span className="grid h-7 w-7 place-items-center rounded-full bg-indigo-500/10 text-[11px] text-indigo-300">{index + 1}</span><span className="text-sm">{String(title)}</span></div>
                  <span className="mono text-right text-xs text-zinc-400">{share}%</span><span className="mono text-right text-sm font-semibold">{formatInr(Number(value))}</span>
                </div>
              ))}
            </div>

            <div className="mt-6 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
              <div className="flex items-center justify-between"><div><h3 className="text-sm font-semibold">Razorpay Route Auto-Split</h3><p className="mt-1 text-xs text-zinc-500">Every milestone is split directly to each member.</p></div><LockKeyhole size={17} className="text-emerald-400" /></div>
              <div className="mt-5 flex h-3 overflow-hidden rounded-full">
                {splitPercentages.map((share, index) => <div key={share} style={{ width: `${share}%`, background: ["#4f46e5", "#6366f1", "#10b981"][index] }} />)}
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {squad.members.map((member, index) => (
                  <div key={member.name} className="rounded-lg bg-white/[0.025] p-3"><div className="text-xs text-zinc-400">{member.name}</div><div className="mt-1 flex items-end justify-between"><span className="mono text-sm font-semibold">{formatInr(squad.sprintPrice * splitPercentages[index] / 100)}</span><span className="mono text-[10px] text-zinc-600">{splitPercentages[index]}%</span></div></div>
                ))}
              </div>
            </div>
          </div>

          <aside className="h-fit rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 lg:sticky lg:top-24">
            <p className="text-xs text-zinc-500">Full sprint booking</p>
            <div className="mt-2 mono text-3xl font-semibold">{formatInr(squad.sprintPrice)}</div>
            <p className="mt-1 text-xs text-zinc-500">/ {squad.duration} · milestone protected</p>
            <div className="mt-6 space-y-3 border-t border-[var(--border-subtle)] pt-5 text-xs text-zinc-400">
              <p className="flex items-center gap-2"><Check size={14} className="text-emerald-400" /> Verified AI interview scores</p>
              <p className="flex items-center gap-2"><Check size={14} className="text-emerald-400" /> INR escrow with Route split</p>
              <p className="flex items-center gap-2"><Check size={14} className="text-emerald-400" /> GitHub and milestone tracking</p>
            </div>
            <button onClick={() => openModal(squad.sprintPrice)} className="mt-6 w-full rounded-lg bg-[var(--accent-primary)] py-3 text-sm font-semibold text-white">Book squad & fund escrow</button>
            <button onClick={() => openModal(5000)} className="mt-2 w-full rounded-lg border border-[var(--border-subtle)] py-3 text-sm">Start ₹5,000 trial task</button>
          </aside>
        </section>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-[100] grid place-items-center bg-black/75 p-5 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Fund escrow">
          <div className="w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 shadow-2xl">
            {step === "fund" ? (
              <>
                <div className="flex items-start justify-between"><div><p className="text-xs text-emerald-400">Secure INR escrow</p><h2 className="mt-1 text-xl font-semibold">Fund your sprint</h2></div><button onClick={() => setModalOpen(false)} aria-label="Close"><X size={19} /></button></div>
                <div className="mt-6 rounded-xl border border-[var(--border-subtle)] p-4"><span className="text-xs text-zinc-500">Deposit amount</span><div className="mt-1 mono text-2xl font-semibold">{formatInr(amount)}</div></div>
                <div className="mt-5 grid grid-cols-2 gap-2">
                  {(["UPI", "Card"] as const).map((method) => <button key={method} onClick={() => setPaymentMethod(method)} className={`rounded-lg border py-3 text-sm ${paymentMethod === method ? "border-indigo-500 bg-indigo-500/10 text-indigo-300" : "border-[var(--border-subtle)] text-zinc-500"}`}>{method}</button>)}
                </div>
                {paymentMethod === "UPI" ? <label className="mt-4 block text-xs text-zinc-500">UPI ID<input autoFocus placeholder="name@upi" className="mt-2 w-full rounded-lg border border-[var(--border-subtle)] bg-transparent px-3 py-3 text-sm text-white outline-none focus:border-indigo-500" /></label> : <label className="mt-4 block text-xs text-zinc-500">Card ending in 4242<input readOnly value="•••• •••• •••• 4242" className="mt-2 w-full rounded-lg border border-[var(--border-subtle)] bg-transparent px-3 py-3 text-sm text-white" /></label>}
                <button onClick={() => setStep("confirmed")} className="mt-6 w-full rounded-lg bg-[var(--accent-primary)] py-3 text-sm font-semibold">Authorize {formatInr(amount)} deposit</button>
                <p className="mt-3 text-center text-[10px] text-zinc-600">Simulation only — no real payment is processed.</p>
              </>
            ) : (
              <div className="py-6 text-center">
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-500/10 text-emerald-400"><Check size={28} /></span>
                <h2 className="mt-5 text-xl font-semibold">Escrow funded</h2>
                <p className="mt-2 text-sm leading-6 text-zinc-500">{formatInr(amount)} is locked in simulation escrow for {squad.name}. The squad can now begin.</p>
                <button onClick={() => setModalOpen(false)} className="mt-6 w-full rounded-lg bg-[var(--accent-primary)] py-3 text-sm font-semibold">Done</button>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
