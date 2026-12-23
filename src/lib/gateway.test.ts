import { describe, expect, it } from "vitest";
import { gatewayRequest, REQUEST_KINDS, STAGES, stageStates, type RequestKind } from "./gateway";

function finalStates(kind: RequestKind) {
  const { steps } = gatewayRequest(kind);
  return stageStates(steps, steps.length);
}

function header(kind: RequestKind, name: string) {
  return gatewayRequest(kind).headers.find((item) => item.name === name)?.value;
}

describe("gatewayRequest", () => {
  it.each(REQUEST_KINDS)("authenticates first and always leaves a trace: %s", (kind) => {
    const { steps } = gatewayRequest(kind);
    expect(steps[0].stage).toBe("auth");
    expect(steps.at(-1)?.stage).toBe("trace");
  });

  it("runs every stage for a normal request", () => {
    expect(Object.values(finalStates("normal")).every((state) => state.status === "done")).toBe(true);
  });

  it("skips the route and the provider on a cache hit", () => {
    const states = finalStates("repeat");
    expect(states.route.status).toBe("skipped");
    expect(states.provider.status).toBe("skipped");
    expect(header("repeat", "x-uptrail-cache")).toBe("hit");
    expect(header("repeat", "x-uptrail-provider")).toBeUndefined();
  });

  it("masks the email before anything is sent", () => {
    const request = gatewayRequest("email");
    expect(request.prompt).toContain("@");
    expect(request.sent).toContain("<EMAIL_1>");
    expect(request.sent).not.toContain("@");
  });

  it("retries, opens the breaker, then falls back", () => {
    const { steps } = gatewayRequest("down");
    const tail = steps.slice(5, 9).map((item) => [item.stage, item.tone]);
    expect(tail).toEqual([
      ["provider", "fail"],
      ["provider", "fail"],
      ["route", "notice"],
      ["provider", "ok"],
    ]);
    expect(header("down", "x-uptrail-fallback")).toBe("1");
  });
});

describe("stageStates", () => {
  const { steps } = gatewayRequest("down");

  it("starts with every stage idle", () => {
    const states = stageStates(steps, 0);
    expect(STAGES.every(({ id }) => states[id].status === "idle")).toBe(true);
  });

  it("marks only the latest step as active", () => {
    const states = stageStates(steps, 6);
    expect(states.provider).toMatchObject({ status: "active", tone: "fail" });
    expect(states.route.status).toBe("done");
    expect(states.trace.status).toBe("idle");
  });

  it("can go back to a stage it already passed", () => {
    expect(stageStates(steps, 8).route.status).toBe("active");
  });
});
