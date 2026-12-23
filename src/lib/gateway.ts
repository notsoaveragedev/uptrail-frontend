export const STAGES = [
  { id: "auth", label: "Auth" },
  { id: "limits", label: "Limits" },
  { id: "guards", label: "Guards" },
  { id: "cache", label: "Cache" },
  { id: "route", label: "Route" },
  { id: "provider", label: "Provider" },
  { id: "trace", label: "Trace" },
] as const;

export type StageId = (typeof STAGES)[number]["id"];

export type StepTone = "ok" | "notice" | "fail";

export type GatewayStep = { stage: StageId; tone: StepTone; note: string; text: string };

export type StageState = { status: "idle" | "active" | "done" | "skipped"; tone: StepTone; note: string };

export type RequestKind = "normal" | "repeat" | "email" | "down";

export type GatewayRequest = {
  label: string;
  hint: string;
  prompt: string;
  sent: string | null;
  outcome: string;
  mask?: { from: string; to: string };
  steps: GatewayStep[];
  headers: { name: string; value: string; isKey?: boolean }[];
};

const step = (stage: StageId, note: string, text: string, tone: StepTone = "ok"): GatewayStep => ({
  stage,
  tone,
  note,
  text,
});

const AUTH = step("auth", "key accepted", "Virtual key ut_live_… belongs to shopnest");
const LIMITS = step("limits", "under budget", "Inside the rate limit and the monthly budget");
const GUARDS = step("guards", "nothing found", "No personal data, secrets or injection");
const MISS = step("cache", "miss", "No earlier question means the same thing");
const ROUTE = step("route", "anthropic first", "support-bot tries anthropic, then ollama");
const ANSWER = step("provider", "streaming", "anthropic streams the answer back");
const TRACE = step("trace", "saved", "Tokens, cost, timing and scores recorded");

const headers = (requestId: string, cache: string, provider: string | null, fallback: number) => [
  { name: "x-uptrail-request-id", value: requestId },
  { name: "x-uptrail-cache", value: cache, isKey: cache === "hit" },
  ...(provider ? [{ name: "x-uptrail-provider", value: provider, isKey: fallback > 0 }] : []),
  { name: "x-uptrail-fallback", value: String(fallback), isKey: fallback > 0 },
];

const REQUESTS: Record<RequestKind, GatewayRequest> = {
  normal: {
    label: "A normal question",
    hint: "Runs every stage",
    prompt: "How do I return a pair of shoes?",
    sent: "How do I return a pair of shoes?",
    outcome: "Answered by the first provider, with a full trace.",
    steps: [AUTH, LIMITS, GUARDS, MISS, ROUTE, ANSWER, TRACE],
    headers: headers("req_7f21", "miss", "anthropic", 0),
  },
  repeat: {
    label: "The same question, reworded",
    hint: "Hits the semantic cache",
    prompt: "What's the way to send shoes back?",
    sent: null,
    outcome: "Answered from cache. No provider call, no token bill.",
    steps: [
      AUTH,
      LIMITS,
      GUARDS,
      step("cache", "same meaning", "Same meaning as an earlier question, answer found", "notice"),
      step("cache", "answer reused", "Route and provider are skipped", "notice"),
      TRACE,
    ],
    headers: headers("req_7f22", "hit", null, 0),
  },
  email: {
    label: "One with an email in it",
    hint: "Gets masked first",
    prompt: "Email my refund slip to priya@shopnest.in",
    sent: "Email my refund slip to <EMAIL_1>",
    mask: { from: "priya@shopnest.in", to: "<EMAIL_1>" },
    outcome: "The provider never saw the address.",
    steps: [
      AUTH,
      LIMITS,
      step("guards", "1 email masked", "priya@shopnest.in becomes <EMAIL_1>", "notice"),
      step("cache", "exact only", "Personal data found, so semantic cache is off"),
      ROUTE,
      ANSWER,
      TRACE,
    ],
    headers: headers("req_7f23", "miss", "anthropic", 0),
  },
  down: {
    label: "Provider is down",
    hint: "Falls back on its own",
    prompt: "Where is order 4471?",
    sent: "Where is order 4471?",
    outcome: "Still answered. The backup model picked it up.",
    steps: [
      AUTH,
      LIMITS,
      GUARDS,
      MISS,
      ROUTE,
      step("provider", "anthropic 503", "anthropic answers 503", "fail"),
      step("provider", "retry, 503", "Retried after a short wait, 503 again", "fail"),
      step("route", "breaker open", "Too many recent failures, breaker opens", "notice"),
      step("provider", "ollama answers", "ollama streams the answer instead"),
      TRACE,
    ],
    headers: headers("req_7f24", "miss", "ollama", 1),
  },
};

export const REQUEST_KINDS = Object.keys(REQUESTS) as RequestKind[];

export function gatewayRequest(kind: RequestKind) {
  return REQUESTS[kind];
}

export function stageStates(steps: GatewayStep[], shownCount: number): Record<StageId, StageState> {
  const shown = steps.slice(0, shownCount);
  const isFinished = shownCount >= steps.length;
  const furthest = Math.max(-1, ...shown.map((item) => STAGES.findIndex((stage) => stage.id === item.stage)));

  const entries = STAGES.map(({ id }, index): [StageId, StageState] => {
    const latest = shown.findLast((item) => item.stage === id);
    if (!latest) return [id, { status: index < furthest ? "skipped" : "idle", tone: "ok", note: "" }];
    const isActive = !isFinished && latest === shown.at(-1);
    return [id, { status: isActive ? "active" : "done", tone: latest.tone, note: latest.note }];
  });

  return Object.fromEntries(entries) as Record<StageId, StageState>;
}
