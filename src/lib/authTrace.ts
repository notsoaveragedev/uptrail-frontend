export type Lane = 0 | 1 | 2;

export type TraceStep = { from: Lane; to: Lane; label: string; detail: string };

export type TraceField = { name: string; example: string };

export type TraceFlow = {
  title: string;
  actors: [string, string, string];
  fields: TraceField[];
  steps: TraceStep[];
  failsAt: number;
};

const CLIENT = "Your browser";
const API = "Uptrail API";
const FAILED_DETAIL = "Nothing was changed";

function request(label: string, detail = "Sent with a CSRF token"): TraceStep {
  return { from: 0, to: 1, label, detail };
}

function work(label: string, detail: string): TraceStep {
  return { from: 1, to: 1, label, detail };
}

function call(label: string, detail: string): TraceStep {
  return { from: 1, to: 2, label, detail };
}

function reply(label: string, detail: string): TraceStep {
  return { from: 1, to: 0, label, detail };
}

function oauthFlow(provider: "github" | "google", name: string): TraceFlow {
  return {
    title: `What happens when you use ${name}`,
    actors: [CLIENT, API, name],
    fields: [
      { name: "code", example: "one-time code" },
      { name: "state", example: "matches this browser" },
    ],
    steps: [
      request(`GET /auth/oauth/${provider}/callback`, `${name} sends you back with a code`),
      call("Exchange the code", "Server to server, codes work once"),
      { from: 2, to: 1, label: "Verified email", detail: "We never see your password" },
      work("Match your account", "By verified email only"),
      reply("302 Found", "Session cookie set, you're in"),
    ],
    failsAt: 3,
  };
}

export const TRACE_FLOWS = {
  login: {
    title: "What happens when you sign in",
    actors: [CLIENT, API, "Session store"],
    fields: [
      { name: "email", example: "you@company.com" },
      { name: "password", example: "never shown here" },
    ],
    steps: [
      request("POST /auth/login"),
      work("Check the password", "Compared with its argon2id hash"),
      call("Create a session", "We store a hash of its ID, not the ID"),
      reply("200 OK", "Cookie is httpOnly and Secure"),
    ],
    failsAt: 1,
  },
  twoFactor: {
    title: "What happens with your code",
    actors: [CLIENT, API, "Session store"],
    fields: [{ name: "code", example: "6 digits" }],
    steps: [
      request("POST /auth/login/2fa"),
      work("Check the code", "It changes every 30 seconds"),
      call("Issue a new session ID", "The old one stops working"),
      reply("200 OK", "Both checks passed, you're in"),
    ],
    failsAt: 1,
  },
  backupCode: {
    title: "What happens with a backup code",
    actors: [CLIENT, API, "Session store"],
    fields: [{ name: "code", example: "7F3K-9QXA" }],
    steps: [
      request("POST /auth/login/2fa"),
      work("Use up the backup code", "Each one works once"),
      call("Issue a new session ID", "The old one stops working"),
      reply("200 OK", "Both checks passed, you're in"),
    ],
    failsAt: 1,
  },
  signup: {
    title: "What happens when you sign up",
    actors: [CLIENT, API, "Your inbox"],
    fields: [
      { name: "name", example: "Arjun Kapoor" },
      { name: "email", example: "you@company.com" },
      { name: "password", example: "never shown here" },
    ],
    steps: [
      request("POST /auth/register"),
      work("Hash the password", "Stored only as an argon2id hash"),
      call("Send a verification link", "Works once, for 24 hours"),
      reply("201 Created", "Your account is waiting for that click"),
    ],
    failsAt: 1,
  },
  verifyEmail: {
    title: "What happens when you verify",
    actors: [CLIENT, API, "Your account"],
    fields: [{ name: "token", example: "from your email link" }],
    steps: [
      request("POST /auth/verify-email"),
      work("Check the token", "Under 24 hours old and unused"),
      call("Mark the email verified", "The link can't be used again"),
      reply("200 OK", "You can set up your workspace"),
    ],
    failsAt: 1,
  },
  forgotPassword: {
    title: "What happens when you ask for a reset",
    actors: [CLIENT, API, "Your inbox"],
    fields: [{ name: "email", example: "you@company.com" }],
    steps: [
      request("POST /auth/forgot-password"),
      work("Look up the account", "We never say if it exists"),
      call("Send a reset link", "Only if it does. Lasts 1 hour"),
      reply("200 OK", "The same reply for every email"),
    ],
    failsAt: 1,
  },
  resetPassword: {
    title: "What happens when you reset",
    actors: [CLIENT, API, "Session store"],
    fields: [
      { name: "token", example: "from your email link" },
      { name: "password", example: "never shown here" },
    ],
    steps: [
      request("POST /auth/reset-password"),
      work("Check the reset link", "Under 1 hour old and unused"),
      work("Hash the new password", "Stored only as an argon2id hash"),
      call("End every session", "Other devices are signed out"),
      reply("200 OK", "Sign in with the new password"),
    ],
    failsAt: 1,
  },
  oauthGithub: oauthFlow("github", "GitHub"),
  oauthGoogle: oauthFlow("google", "Google"),
  invite: {
    title: "What happens when you accept",
    actors: [CLIENT, API, "Pixelcraft Studio"],
    fields: [{ name: "token", example: "from your invite link" }],
    steps: [
      request("POST /invitations/{token}/accept"),
      work("Check the invite", "Still valid, and sent to your email"),
      call("Add you as an Editor", "In 3 projects"),
      reply("200 OK", "You land in the workspace"),
    ],
    failsAt: 1,
  },
  confirmEmail: {
    title: "What happens when you confirm",
    actors: [CLIENT, API, "Your old inbox"],
    fields: [{ name: "token", example: "from your email link" }],
    steps: [
      request("POST /account/email/confirm"),
      work("Check the token", "Under 24 hours old and unused"),
      work("Switch your sign-in email", "The old one stops working"),
      call("Tell the old address", "So a takeover can't go unnoticed"),
      reply("200 OK", "Sign in with the new email"),
    ],
    failsAt: 1,
  },
} satisfies Record<string, TraceFlow>;

export type FlowId = keyof typeof TRACE_FLOWS;

export type AuthTrace =
  { flow: FlowId; phase: "idle" | "sending" | "done" } | { flow: FlowId; phase: "failed"; status: string };

export type TraceMode = "preview" | "waiting" | "sending" | "done" | "failed";

export type StepState = "todo" | "active" | "done" | "failed" | "skipped";

export function getFormTrace(flow: FlowId, isPending: boolean, failure?: string | false | null): AuthTrace {
  if (isPending) return { flow, phase: "sending" };
  return failure ? { flow, phase: "failed", status: failure } : { flow, phase: "idle" };
}

export function getTraceMode(phase: AuthTrace["phase"], hasInput: boolean): TraceMode {
  if (phase !== "idle") return phase;
  return hasInput ? "waiting" : "preview";
}

export function getStepState(flow: TraceFlow, mode: TraceMode, completed: number, index: number): StepState {
  const last = flow.steps.length - 1;
  if (mode === "done") return "done";
  if (mode === "failed") {
    if (index === flow.failsAt || index === last) return "failed";
    return index < flow.failsAt ? "done" : "skipped";
  }
  if (mode === "waiting") return "todo";
  if (index < completed) return "done";
  const isAwaitingReply = mode === "sending" && index === last;
  return index === completed && !isAwaitingReply ? "active" : "todo";
}

export function getFinalReply(flow: TraceFlow, trace: AuthTrace): TraceStep {
  const last = flow.steps[flow.steps.length - 1];
  return trace.phase === "failed" ? { ...last, label: trace.status, detail: FAILED_DETAIL } : last;
}

export function toTraceValue(name: string, value: string) {
  if (!value) return "";
  return /password/i.test(name) ? "••••••••" : value;
}
