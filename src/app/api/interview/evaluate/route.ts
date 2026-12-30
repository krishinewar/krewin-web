import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

type EvaluationInput = {
  code?: unknown;
  language?: unknown;
  stack?: unknown;
  squadCode?: unknown;
  githubHandle?: unknown;
  scratchpad?: unknown;
};

type NormalizedEvaluationInput = {
  code: string;
  language: string;
  stack: string;
  squadCode: string;
  githubHandle: string;
  scratchpad: string;
};

type Scores = {
  technicalDepth: number;
  problemSolving: number;
  codeQuality: number;
  communication: number;
  squadSynergy: number;
};

type Evaluation = Scores & {
  overall: number;
  status: "verified" | "needs_more_signal";
  verified: boolean;
  summary: string;
  feedback: string[];
  source: "llm" | "static-analysis";
};

const clampScore = (value: number) => Math.max(0, Math.min(100, Math.round(value)));

const codeExcerpt = (code: string) => {
  const line = code
    .split("\n")
    .find((candidate) => candidate.trim().length > 0)
    ?.trim();
  return line ? `Submitted code begins with: "${line.slice(0, 120)}"` : "No executable code was submitted.";
};

const isTrivialSubmission = (code: string) => {
  const normalized = code
    .replace(/\/\/.*|#.*|\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->/g, "")
    .replace(/\b(?:console\.(?:log|write)|print|puts|echo)\b/g, "")
    .replace(/[{}[\]();"'`,.:]/g, "")
    .trim()
    .toLowerCase();

  const compact = normalized.replace(/\s+/g, " ");
  const helloWorld = /^(?:hello world|hello|world|hi|test|input|return input|return items|return text)?$/;
  const starterOnly = /^(?:async function solve input string return input|def solve items return items|class solution public string solve string input return input|select from users where active true)$/;

  return (
    normalized.length < 40 ||
    compact.split(/\s+/).filter(Boolean).length < 5 ||
    helloWorld.test(compact) ||
    starterOnly.test(compact)
  );
};

const staticAnalysisFallback = (
  code: string,
  language: string,
  stack: string,
  squadCode: string,
): Evaluation => {
  const trivial = isTrivialSubmission(code);
  if (trivial) {
    return {
      technicalDepth: 18,
      problemSolving: 15,
      codeQuality: 20,
      communication: 25,
      squadSynergy: squadCode ? 30 : 0,
      overall: 20,
      status: "needs_more_signal",
      verified: false,
      summary: "Needs more signal",
      feedback: [
        "Submission is empty, too short, or only a hello-world/starter implementation.",
        "Add a substantive implementation and explain the tradeoffs behind it.",
        codeExcerpt(code),
      ],
      source: "static-analysis",
    };
  }

  const lines = code.split("\n").filter((line) => line.trim()).length;
  const keywords = [
    "async", "await", "return", "class", "function", "interface", "type",
    "try", "catch", "map", "filter", "reduce", "select", "join", "where",
  ];
  const keywordCount = keywords.filter((keyword) =>
    new RegExp(`\\b${keyword}\\b`, "i").test(code),
  ).length;
  const complexitySignals = (code.match(/\b(if|else|for|while|switch|catch|map|reduce|join|group by|index)\b/gi) ?? []).length;
  const technicalDepth = clampScore(35 + lines * 1.5 + keywordCount * 3 + complexitySignals * 2);
  const problemSolving = clampScore(30 + lines * 1.3 + complexitySignals * 3);
  const codeQuality = clampScore(42 + Math.min(lines, 30) + keywordCount * 2);
  const communication = clampScore(45 + Math.min(stack.length, 20) + Math.min(lines, 20));
  const squadSynergy = squadCode ? clampScore(55 + Math.min(lines, 25)) : 0;
  const overall = clampScore(
    technicalDepth * 0.28 +
    problemSolving * 0.24 +
    codeQuality * 0.22 +
    communication * 0.16 +
    (squadCode ? squadSynergy * 0.10 : 0),
  );

  return {
    technicalDepth,
    problemSolving,
    codeQuality,
    communication,
    squadSynergy,
    overall,
    status: overall >= 80 ? "verified" : "needs_more_signal",
    verified: overall >= 80,
    summary: overall >= 80
      ? "Strong production-ready signals"
      : "Needs more signal",
    feedback: [
      `Static analysis reviewed ${language} submission complexity across ${lines} non-empty lines.`,
      overall >= 80
        ? "Add a human-reviewed explanation to strengthen communication evidence."
        : "Expand the implementation with edge-case handling and clearer design decisions.",
      codeExcerpt(code),
    ],
    source: "static-analysis",
  };
};

const buildPrompt = (input: NormalizedEvaluationInput) =>
  `Evaluate this technical interview submission as a strict JSON object.

Grade 0-100:
- technicalDepth
- problemSolving
- codeQuality
- communication
- squadSynergy

Return JSON only with these keys plus overall (0-100), status ("verified" or "needs_more_signal"), summary, and feedback (string array).
Every feedback line must cite a concrete line or construct from the submitted code; do not give generic praise.
Use needs_more_signal and a low overall (below 50) for empty, starter-only, trivial, or hello-world code.
Award verified only when overall is at least 80 and the submission demonstrates substantive implementation.

Language: ${input.language}
Stack: ${input.stack}
Squad code: ${input.squadCode || "none"}
GitHub handle: ${input.githubHandle || "not provided"}
Submission:
\`\`\`
${input.code}
\`\`\``;

async function evaluateWithLlm(input: NormalizedEvaluationInput): Promise<Evaluation | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "You are a rigorous technical interview evaluator. Respond with valid JSON only.",
        },
        { role: "user", content: buildPrompt(input) },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "interview_evaluation",
          strict: true,
          schema: {
            type: "object",
            additionalProperties: false,
            required: [
              "technicalDepth",
              "problemSolving",
              "codeQuality",
              "communication",
              "squadSynergy",
              "overall",
              "status",
              "summary",
              "feedback",
            ],
            properties: {
              technicalDepth: { type: "integer", minimum: 0, maximum: 100 },
              problemSolving: { type: "integer", minimum: 0, maximum: 100 },
              codeQuality: { type: "integer", minimum: 0, maximum: 100 },
              communication: { type: "integer", minimum: 0, maximum: 100 },
              squadSynergy: { type: "integer", minimum: 0, maximum: 100 },
              overall: { type: "integer", minimum: 0, maximum: 100 },
              status: { type: "string", enum: ["verified", "needs_more_signal"] },
              summary: { type: "string" },
              feedback: { type: "array", items: { type: "string" } },
            },
          },
        },
      },
    }),
  });

  if (!response.ok) return null;

  const payload = await response.json();
  const content = payload.choices?.[0]?.message?.content;
  if (typeof content !== "string") return null;

  const parsed = JSON.parse(content) as Omit<Evaluation, "verified" | "source">;
  const scores = {
    technicalDepth: clampScore(parsed.technicalDepth),
    problemSolving: clampScore(parsed.problemSolving),
    codeQuality: clampScore(parsed.codeQuality),
    communication: clampScore(parsed.communication),
    squadSynergy: clampScore(parsed.squadSynergy),
  };
  const overall = clampScore(parsed.overall);

  return {
    ...scores,
    overall,
    status: overall >= 80 ? "verified" : "needs_more_signal",
    verified: overall >= 80,
    summary: parsed.summary,
    feedback: [
      ...parsed.feedback,
      codeExcerpt(input.code),
    ],
    source: "llm",
  };
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as EvaluationInput;
  const input = {
    code: typeof body.code === "string" ? body.code : "",
    language: typeof body.language === "string" ? body.language : "TypeScript",
    stack: typeof body.stack === "string" ? body.stack : "",
    squadCode: typeof body.squadCode === "string" ? body.squadCode : "",
    githubHandle: typeof body.githubHandle === "string" ? body.githubHandle : "",
    scratchpad: typeof body.scratchpad === "string" ? body.scratchpad : "",
  };

  let evaluation: Evaluation;
  if (isTrivialSubmission(input.code)) {
    evaluation = staticAnalysisFallback(
      input.code,
      input.language,
      input.stack,
      input.squadCode,
    );
  } else {
  try {
    evaluation = (await evaluateWithLlm(input)) ?? staticAnalysisFallback(
      input.code,
      input.language,
      input.stack,
      input.squadCode,
    );
  } catch {
    evaluation = staticAnalysisFallback(
      input.code,
      input.language,
      input.stack,
      input.squadCode,
    );
  }
  }

  const supabase = await createClient();
  const { error } = await supabase.from("interview_evaluations").insert({
    code: input.code,
    language: input.language,
    stack: input.stack,
    squad_code: input.squadCode || null,
    github_handle: input.githubHandle || null,
    scratchpad: input.scratchpad,
    technical_depth: evaluation.technicalDepth,
    problem_solving: evaluation.problemSolving,
    code_quality: evaluation.codeQuality,
    communication: evaluation.communication,
    squad_synergy: evaluation.squadSynergy,
    overall: evaluation.overall,
    status: evaluation.status,
    verified: evaluation.verified,
    summary: evaluation.summary,
    feedback: evaluation.feedback,
    source: evaluation.source,
  });

  if (error) {
    return NextResponse.json({ error: "Unable to persist evaluation", detail: error.message }, { status: 500 });
  }

  return NextResponse.json(evaluation);
}
