"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  Camera,
  ChevronRight,
  Code2,
  Mic,
  Play,
  UploadCloud,
  Users,
  Volume2,
} from "lucide-react";
import { Navbar } from "@/components/navbar";
import { createClient } from "@/lib/supabase/client";

type Step = "setup" | "live" | "result";
type Mode = "solo" | "squad";
type Evaluation = {
  technicalDepth: number;
  problemSolving: number;
  codeQuality: number;
  communication: number;
  squadSynergy: number;
  overall: number;
  status: "verified" | "needs_more_signal";
  verified: boolean;
  summary: string;
  feedback: string[];
  source: "llm" | "static-analysis";
};

const interviewQuestions = [
  "Walk me through the architecture of your most recent GitHub repository.",
  "How would you handle database migrations while the app is serving live traffic?",
  "Optimize this API: it is doing repeated queries inside a nested loop.",
];

const starterCode: Record<string, string> = {
  TypeScript: "// Build a type-safe solution here\nasync function solve(input: string[]) {\n  return input;\n}",
  Python: "# Build a practical solution here\ndef solve(items):\n    return items",
  Java: "// Build a practical solution here\nclass Solution {\n  public String solve(String input) {\n    return input;\n  }\n}",
  SQL: "-- Find the slowest active users\nSELECT *\nFROM users\nWHERE active = true;",
};

const formatTime = (seconds: number) =>
  `${Math.floor(seconds / 60).toString().padStart(2, "0")}:${(seconds % 60).toString().padStart(2, "0")}`;

export default function InterviewPage() {
  const [step, setStep] = useState<Step>("setup");
  const [mode, setMode] = useState<Mode>("solo");
  const [github, setGithub] = useState("");
  const [resume, setResume] = useState("");
  const [role, setRole] = useState("Next.js + Supabase");
  const [cameraReady, setCameraReady] = useState(false);
  const [micReady, setMicReady] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [micError, setMicError] = useState("");
  const [checkingCamera, setCheckingCamera] = useState(false);
  const [checkingMic, setCheckingMic] = useState(false);
  const [seconds, setSeconds] = useState(20 * 60);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [language, setLanguage] = useState("TypeScript");
  const [code, setCode] = useState(starterCode.TypeScript);
  const [submitted, setSubmitted] = useState(false);
  const [squadCode, setSquadCode] = useState("");
  const [squadName, setSquadName] = useState("");
  const [squadLookupError, setSquadLookupError] = useState("");
  const [lookingUpSquad, setLookingUpSquad] = useState(false);
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [evaluationError, setEvaluationError] = useState("");
  const [evaluating, setEvaluating] = useState(false);
  const checkCamera = async () => {
    setCheckingCamera(true);
    setCameraError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      stream.getTracks().forEach((track) => track.stop());
      setCameraReady(true);
    } catch {
      setCameraReady(false);
      setCameraError("Camera permission was denied or unavailable.");
    } finally {
      setCheckingCamera(false);
    }
  };

  const checkMicrophone = async () => {
    setCheckingMic(true);
    setMicError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((track) => track.stop());
      setMicReady(true);
    } catch {
      setMicReady(false);
      setMicError("Microphone permission was denied or unavailable.");
    } finally {
      setCheckingMic(false);
    }
  };

  const questions = useMemo(
    () => mode === "squad"
      ? [...interviewQuestions, "Squad scenario: one teammate is blocked at the deadline. How would you communicate, re-scope and keep the sprint moving?"]
      : interviewQuestions,
    [mode],
  );

  useEffect(() => {
    if (step !== "live") return;
    const timer = window.setInterval(() => {
      setSeconds((current) => {
        if (current <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return current - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [step]);

  useEffect(() => {
    if (step !== "live") return;
    const timer = window.setInterval(
      () => setQuestionIndex((current) => (current + 1) % questions.length),
      9000,
    );
    return () => window.clearInterval(timer);
  }, [questions.length, step]);

  const beginInterview = () => {
    setSeconds(20 * 60);
    setQuestionIndex(0);
    setStep("live");
  };

  const finishInterview = async () => {
    setEvaluating(true);
    setEvaluationError("");

    try {
      const response = await fetch("/api/interview/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          language,
          stack: role,
          squadCode: mode === "squad" ? squadCode.trim().toUpperCase() : "",
          githubHandle: github,
          scratchpad: code,
        }),
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || result.error || "Evaluation failed");
      }

      setEvaluation(result);
      setSubmitted(true);
      setStep("result");
    } catch (error) {
      setEvaluationError(error instanceof Error ? error.message : "Evaluation failed");
    } finally {
      setEvaluating(false);
    }
  };

  const changeLanguage = (value: string) => {
    setLanguage(value);
    setCode(starterCode[value]);
  };

  const lookupSquad = async () => {
    setLookingUpSquad(true);
    setSquadLookupError("");
    setSquadName("");

    const supabase = createClient();
    const { data, error } = await supabase
      .from("squads")
      .select("name")
      .eq("invite_code", squadCode.trim().toUpperCase())
      .maybeSingle();

    if (error) {
      setSquadLookupError(error.message);
    } else if (!data) {
      setSquadLookupError("No squad found for that invite code.");
    } else {
      setSquadName(data.name);
    }

    setLookingUpSquad(false);
  };

  return (
    <main className="min-h-screen bg-[var(--bg-root)]">
      <Navbar />
      <div className="mx-auto max-w-[1240px] px-5 py-10 sm:px-8 sm:py-14">
        <div className="mb-9 flex items-center justify-between">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-indigo-400">AI technical interview</p>
            <h1 className="text-3xl font-semibold tracking-[-0.04em]">
              {step === "setup" ? "Prepare for your interview" : step === "live" ? "Live interview room" : "Interview scorecard"}
            </h1>
          </div>
          <div className="mono hidden items-center gap-2 text-xs text-zinc-500 sm:flex">
            {(["setup", "live", "result"] as Step[]).map((item, index) => (
              <span key={item} className="flex items-center gap-2">
                <span className={`grid h-6 w-6 place-items-center rounded-full ${step === item ? "bg-[var(--accent-primary)] text-white" : "border border-[var(--border-subtle)]"}`}>{index + 1}</span>
                {index < 2 && <ChevronRight size={13} />}
              </span>
            ))}
          </div>
        </div>

        {step === "setup" && (
          <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
            <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 sm:p-7">
              <h2 className="font-semibold">Choose your interview mode</h2>
              <div className="mt-4 grid grid-cols-2 gap-3">
                {(["solo", "squad"] as Mode[]).map((item) => (
                  <button key={item} onClick={() => setMode(item)} className={`flex items-center gap-3 rounded-lg border p-4 text-left ${mode === item ? "border-indigo-500 bg-indigo-500/10" : "border-[var(--border-subtle)]"}`}>
                    {item === "solo" ? <Code2 size={18} className={mode === item ? "text-indigo-400" : "text-zinc-500"} /> : <Users size={18} className={mode === item ? "text-indigo-400" : "text-zinc-500"} />}
                    <span><strong className="block text-sm">{item === "solo" ? "Solo Builder" : "Join Squad via Code"}</strong><span className="mt-0.5 block text-[11px] text-zinc-500">{item === "solo" ? "Individual AI-vetted profile" : "Squad synergy evaluation"}</span></span>
                  </button>
                ))}
              </div>

              {mode === "squad" && (
                <div className="mt-5">
                  <label className="block text-xs text-zinc-400">Squad invite code
                    <input
                      value={squadCode}
                      onChange={(event) => {
                        setSquadCode(event.target.value);
                        setSquadName("");
                        setSquadLookupError("");
                      }}
                      placeholder="KREW-8842"
                      className="mt-2 w-full rounded-lg border border-[var(--border-subtle)] bg-transparent px-3 py-3 font-mono text-sm uppercase outline-none focus:border-indigo-500"
                    />
                  </label>
                  <button onClick={lookupSquad} disabled={!/^KREW-\d{4}$/.test(squadCode.trim().toUpperCase()) || lookingUpSquad} className="mt-3 rounded-lg border border-[var(--border-subtle)] px-4 py-2 text-xs font-semibold disabled:opacity-40">{lookingUpSquad ? "Looking up..." : "Look up squad"}</button>
                  {squadName && <p className="mt-3 text-xs text-emerald-400">Squad found: {squadName}</p>}
                  {squadLookupError && <p className="mt-3 text-xs text-rose-400">{squadLookupError}</p>}
                </div>
              )}

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <label className="text-xs text-zinc-400">GitHub username
                  <div className="mt-2 flex items-center rounded-lg border border-[var(--border-subtle)] focus-within:border-indigo-500"><span className="pl-3 text-zinc-600">github.com/</span><input value={github} onChange={(event) => setGithub(event.target.value)} placeholder="yourhandle" className="w-full bg-transparent px-2 py-3 text-sm outline-none" /></div>
                </label>
                <label className="text-xs text-zinc-400">Primary role / stack
                  <select value={role} onChange={(event) => setRole(event.target.value)} className="mt-2 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-3 text-sm outline-none"><option>Next.js + Supabase</option><option>Python + AI/ML</option><option>Flutter + Firebase</option><option>UI/UX + React</option><option>DevOps + AWS</option></select>
                </label>
              </div>

              <label className="mt-6 block cursor-pointer rounded-xl border border-dashed border-zinc-700 p-6 text-center hover:border-indigo-500/60">
                <input type="file" accept=".pdf" className="hidden" onChange={(event) => setResume(event.target.files?.[0]?.name ?? "")} />
                <UploadCloud className="mx-auto text-zinc-500" size={24} />
                <p className="mt-3 text-sm">{resume || "Drop your resume PDF or browse"}</p>
                <p className="mt-1 text-[11px] text-zinc-600">Simulated upload · PDF, up to 10 MB</p>
              </label>
            </section>

            <aside className="h-fit rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6">
              <h2 className="font-semibold">Hardware readiness</h2>
              <p className="mt-1 text-xs text-zinc-500">Confirm your camera and microphone.</p>
              <div className="mt-6 space-y-3">
                {[
                  { label: "Camera", ready: cameraReady, checking: checkingCamera, error: cameraError, check: checkCamera, Icon: Camera },
                  { label: "Microphone", ready: micReady, checking: checkingMic, error: micError, check: checkMicrophone, Icon: Mic },
                ].map(({ label, ready, checking, error, check, Icon }) => (
                  <div key={label}>
                    <button onClick={check} disabled={checking} className="flex w-full items-center justify-between rounded-lg border border-[var(--border-subtle)] p-3 disabled:opacity-50">
                      <span className="flex items-center gap-3 text-sm"><Icon size={17} className="text-zinc-500" />{label}</span>
                      <span className={`text-xs ${ready ? "text-emerald-400" : "text-zinc-600"}`}>{checking ? "Checking..." : ready ? "Ready" : "Check"}</span>
                    </button>
                    {error && <p className="mt-2 text-[11px] text-rose-400">{error}</p>}
                  </div>
                ))}
              </div>
              <div className="mt-5 rounded-lg bg-indigo-500/10 p-3 text-xs leading-5 text-indigo-200">20 minutes · adaptive GitHub questions · up to 3 retakes</div>
              <button onClick={beginInterview} disabled={!cameraReady || !micReady} className="mt-5 w-full rounded-lg bg-[var(--accent-primary)] py-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40">Begin interview <Play className="inline ml-1" size={14} /></button>
              <p className="mt-3 text-center text-[10px] text-zinc-600">Permissions are checked using your browser device settings.</p>
            </aside>
          </div>
        )}

        {step === "live" && (
          <div className="grid overflow-hidden rounded-xl border border-[var(--border-subtle)] lg:grid-cols-[42%_58%]">
            <section className="flex min-h-[620px] flex-col border-b border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 lg:border-b-0 lg:border-r">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-xs text-emerald-400"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Interview live</span>
                <span className="mono text-lg">{formatTime(seconds)}</span>
              </div>
              <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
                <div className="voice-orb relative grid h-28 w-28 place-items-center rounded-full bg-indigo-500/20">
                  <div className="absolute inset-3 rounded-full bg-[var(--accent-primary)] opacity-80" />
                  <Volume2 className="relative text-white" size={32} />
                </div>
                <p className="mt-7 text-xs uppercase tracking-[0.16em] text-zinc-500">AI interviewer</p>
                <p className="mt-4 max-w-md text-lg leading-7 text-zinc-200">{questions[questionIndex]}</p>
              </div>
              <div className="rounded-lg border border-[var(--border-subtle)] p-4">
                <p className="mb-3 text-[11px] uppercase tracking-wider text-zinc-600">Live transcript</p>
                <div className="max-h-32 space-y-2 overflow-hidden text-xs leading-5 text-zinc-400">
                  {questions.slice(0, questionIndex + 1).map((question) => <p key={question}><span className="mr-2 text-indigo-400">AI</span>{question}</p>)}
                </div>
              </div>
            </section>

            <section className="bg-[#0c0c0f] p-5 sm:p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2"><Code2 size={17} className="text-indigo-400" /><span className="text-sm font-medium">Code scratchpad</span></div>
                <select value={language} onChange={(event) => changeLanguage(event.target.value)} className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs outline-none">{Object.keys(starterCode).map((item) => <option key={item}>{item}</option>)}</select>
              </div>
              <textarea value={code} onChange={(event) => setCode(event.target.value)} spellCheck={false} className="mt-5 h-[430px] w-full resize-none rounded-lg border border-[var(--border-subtle)] bg-[#08080a] p-4 font-mono text-sm leading-6 text-zinc-300 outline-none focus:border-indigo-500" aria-label="Code scratchpad" />
              <div className="mt-4 flex items-center justify-between">
                <span className="text-[11px] text-zinc-600">Changes are kept only for this interview.</span>
                <button onClick={finishInterview} disabled={evaluating} className="rounded-lg bg-[var(--accent-primary)] px-5 py-3 text-sm font-semibold disabled:opacity-50">{evaluating ? "Evaluating..." : "Finish &amp; Score Interview"}</button>
              </div>
              {evaluationError && <p className="mt-3 text-xs text-rose-400">{evaluationError}</p>}
            </section>
          </div>
        )}

        {step === "result" && evaluation && (
          <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
            <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 sm:p-8">
              <div className="flex items-start justify-between">
                <div><p className="text-xs text-zinc-500">{evaluation.source === "llm" ? "LLM evaluation complete" : "Static analysis complete"}</p><h2 className="mt-2 text-2xl font-semibold">{evaluation.summary}</h2></div>
                {evaluation.verified && <span className="flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-400"><BadgeCheck size={15} /> Verified</span>}
              </div>
              <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {[
                  ["Overall Score", evaluation.overall],
                  ["Technical Depth", evaluation.technicalDepth],
                  ["Problem Solving", evaluation.problemSolving],
                  ["Code Quality", evaluation.codeQuality],
                  ["Communication", evaluation.communication],
                  ["Squad Synergy", evaluation.squadSynergy],
                ].map(([label, score]) => (
                  <div key={String(label)} className="rounded-lg border border-[var(--border-subtle)] p-4"><div className="mono text-2xl font-semibold">{score}<span className="text-xs text-zinc-600">/100</span></div><p className="mt-1 text-xs text-zinc-500">{String(label)}</p></div>
                ))}
              </div>
              <div className="mt-7 space-y-2 rounded-lg border border-[var(--border-subtle)] p-4">
                {evaluation.feedback.map((item) => <p key={item} className="text-sm leading-6 text-zinc-400">• {item}</p>)}
              </div>
              {evaluation.verified && evaluation.overall >= 80 && (
                <div className="mt-7 rounded-lg bg-emerald-500/5 p-4 text-sm leading-6 text-zinc-300"><strong className="text-emerald-400">Unlocked: Emerald Verified Badge</strong><p className="mt-1 text-zinc-500">Your profile is now eligible for publication on the KrewIN marketplace.</p></div>
              )}
              {submitted && <p className="mt-4 text-xs text-zinc-600">Your scratchpad was submitted with this evaluation.</p>}
            </section>
            <aside className="h-fit rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6">
              <span className={`mx-auto grid h-16 w-16 place-items-center rounded-full ${evaluation.verified ? "bg-emerald-500/10" : "bg-amber-500/10"}`}><BadgeCheck size={34} className={evaluation.verified ? "text-emerald-400" : "text-amber-400"} /></span>
              <h2 className="mt-5 text-center text-xl font-semibold">{evaluation.verified ? "Verified & ready" : evaluation.summary}</h2>
              <p className="mt-2 text-center text-sm leading-6 text-zinc-500">{evaluation.verified ? "Your AI interview score is available to verified founders." : "Improve the submission and try again to earn verification."}</p>
              <Link href="/explore" className="mt-6 block rounded-lg bg-[var(--accent-primary)] py-3 text-center text-sm font-semibold">Explore marketplace</Link>
              <button onClick={() => setStep("setup")} className="mt-2 w-full rounded-lg border border-[var(--border-subtle)] py-3 text-sm">Retake interview</button>
            </aside>
          </div>
        )}
      </div>

      <style jsx>{`
        .voice-orb::before,
        .voice-orb::after {
          content: "";
          position: absolute;
          inset: -18px;
          border: 1px solid rgba(79, 70, 229, 0.35);
          border-radius: 9999px;
          animation: pulse-orb 2.2s ease-out infinite;
        }
        .voice-orb::after {
          animation-delay: 1.1s;
        }
        @keyframes pulse-orb {
          0% { transform: scale(0.75); opacity: 0.9; }
          100% { transform: scale(1.35); opacity: 0; }
        }
      `}</style>
    </main>
  );
}
