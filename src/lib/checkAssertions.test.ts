import { describe, expect, it } from "vitest";
import { runFakeTest } from "@/mocks/monitorTest";
import { checkAssertions, readJsonPath, resultStatus } from "./checkAssertions";
import { hasBlankSecrets, withoutSecrets } from "./monitorDraft";
import { DEFAULT_VALUES, newHeaderRow, stepErrors, type MonitorFormValues } from "./monitorForm";
import { monitorSentence } from "./monitorSentence";

const URL = "https://api.example.com/health";

function form(patch: Partial<MonitorFormValues>): MonitorFormValues {
  return { ...DEFAULT_VALUES, name: "API", url: URL, ...patch };
}

function run(values: MonitorFormValues) {
  const { url, method, type } = values;
  return runFakeTest({ url, method, type, timeoutMs: 10_000, region: "BOM" });
}

function isHealthy(patch: Partial<MonitorFormValues>) {
  const values = form(patch);
  return checkAssertions(values, run(values)).every((assertion) => assertion.isOk);
}

describe("check assertions", () => {
  it("compares the status with codes and ranges", () => {
    expect(isHealthy({ expectedStatus: "200-299" })).toBe(true);
    expect(isHealthy({ expectedStatus: "301, 200" })).toBe(true);
    expect(isHealthy({ expectedStatus: "500" })).toBe(false);
  });

  it("looks for the keyword in the body", () => {
    expect(isHealthy({ type: "keyword", keyword: "Get started" })).toBe(true);
    expect(isHealthy({ type: "keyword", keyword: "Maintenance" })).toBe(false);
    expect(isHealthy({ type: "keyword", keyword: "Maintenance", keywordMode: "absent" })).toBe(true);
    expect(isHealthy({ type: "keyword", keyword: "", keywordMode: "absent" })).toBe(false);
  });

  it("reads and compares JSON values", () => {
    expect(readJsonPath('{"items":[{"id":7}]}', "$.items[0].id")).toBe(7);
    expect(isHealthy({ type: "json", jsonPath: "$.checks.db", jsonValue: '"ok"' })).toBe(true);
    expect(isHealthy({ type: "json", jsonPath: "$.checks.db", jsonValue: "ok" })).toBe(true);
    expect(isHealthy({ type: "json", jsonPath: "$.missing", jsonValue: '"ok"' })).toBe(false);
    expect(isHealthy({ type: "json", jsonPath: "$.uptime_s", jsonOperator: "gt", jsonValue: "100" })).toBe(true);
  });

  it("calls a slow response degraded and a failed one down", () => {
    const slow = form({ type: "response_time", maxLatencyMs: "50" });
    expect(resultStatus(slow, run(slow))).toBe("degraded");
    const failing = form({ url: "https://fail.example.com" });
    expect(resultStatus(failing, run(failing))).toBe("down");
  });
});

describe("request step", () => {
  it("needs https for certificate checks and ignores hidden fields", () => {
    const headers = [{ ...newHeaderRow(), value: "no name" }];
    expect(stepErrors("request", form({ type: "ssl", headers }))).toEqual({});
    expect(stepErrors("request", form({ type: "ssl", url: "http://example.com" }))).toHaveProperty("url");
  });

  it("rejects HEAD when the body is checked", () => {
    expect(stepErrors("request", form({ type: "json", method: "HEAD" }))).toHaveProperty("method");
    expect(stepErrors("request", form({ method: "HEAD" }))).toEqual({});
  });

  it("rejects a backwards status range", () => {
    expect(stepErrors("assertions", form({ expectedStatus: "299-200" }))).toHaveProperty("expectedStatus");
  });
});

describe("drafts and the sentence", () => {
  it("never stores secret header values", () => {
    const stored = withoutSecrets(form({ headers: [newHeaderRow("Authorization", "Bearer x", true)] }));
    expect(JSON.stringify(stored)).not.toContain("Bearer x");
    expect(hasBlankSecrets(stored)).toBe(true);
  });

  it("describes the monitor and marks what is missing", () => {
    const text = (values: MonitorFormValues) =>
      monitorSentence(values)
        .map((part) => part.text)
        .join("");
    expect(text(form({ channels: ["slack"] }))).toBe(
      "Every 1m from BOM, FRA and IAD, send GET to api.example.com/health. It's healthy when the status is 200-299. When it isn't, open an incident and tell #oncall on Slack.",
    );
    expect(monitorSentence(form({ url: "" })).some((part) => part.isMissing)).toBe(true);
  });
});
