import { describe, expect, it } from "vitest";
import { getFinalReply, getStepState, getTraceMode, toTraceValue, TRACE_FLOWS, type TraceMode } from "./authTrace";

const flow = TRACE_FLOWS.login;

function states(mode: TraceMode, completed = 0) {
  return flow.steps.map((_, index) => getStepState(flow, mode, completed, index));
}

describe("getTraceMode", () => {
  it("previews an empty form and waits once it has input", () => {
    expect(getTraceMode("idle", false)).toBe("preview");
    expect(getTraceMode("idle", true)).toBe("waiting");
    expect(getTraceMode("sending", true)).toBe("sending");
  });
});

describe("getStepState", () => {
  it("runs one step at a time in the preview", () => {
    expect(states("preview", 1)).toEqual(["done", "active", "todo", "todo"]);
    expect(states("preview", 4)).toEqual(["done", "done", "done", "done"]);
  });

  it("never shows the reply before it arrives", () => {
    expect(states("sending", 3)).toEqual(["done", "done", "done", "todo"]);
  });

  it("stops at the failing step and skips what follows", () => {
    expect(states("failed")).toEqual(["done", "failed", "skipped", "failed"]);
  });
});

describe("getFinalReply", () => {
  it("shows the real status when the request fails", () => {
    const trace = { flow: "login", phase: "failed", status: "401 Unauthorized" } as const;
    expect(getFinalReply(flow, trace).label).toBe("401 Unauthorized");
    expect(getFinalReply(flow, { flow: "login", phase: "done" }).label).toBe("200 OK");
  });
});

describe("toTraceValue", () => {
  it("never repeats a password or its length", () => {
    expect(toTraceValue("password", "a")).toBe(toTraceValue("password", "a much longer one"));
    expect(toTraceValue("confirmPassword", "secret")).not.toContain("secret");
    expect(toTraceValue("email", "a@b.co")).toBe("a@b.co");
    expect(toTraceValue("password", "")).toBe("");
  });
});
