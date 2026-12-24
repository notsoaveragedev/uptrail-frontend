import { describe, expect, it } from "vitest";
import {
  advance,
  complete,
  emptyDraft,
  firstInvalidStep,
  isIncluded,
  monitorNameFromUrl,
  skip,
  stepState,
  withoutSlackUrl,
  type OnboardingDraft,
} from "./onboarding";

const SLACK_URL = "https://hooks.slack.com/services/T0/B0/example";

function filledDraft(): OnboardingDraft {
  return {
    ...emptyDraft("a@b.co"),
    furthest: 4,
    organization: { name: "Acme", slug: "acme" },
    monitor: { url: "https://api.acme.com", name: "Acme API", intervalSec: 60 },
  };
}

describe("onboarding", () => {
  it("names a monitor from its URL", () => {
    expect(monitorNameFromUrl("https://api.acme.com/health")).toBe("Acme API");
    expect(monitorNameFromUrl("https://www.northwind-shop.io")).toBe("Northwind Shop");
    expect(monitorNameFromUrl("not a url")).toBe("");
  });

  it("remembers the furthest step reached", () => {
    const draft = advance(advance(emptyDraft("a@b.co"), 3), 1);
    expect(draft).toMatchObject({ step: 1, furthest: 3 });
  });

  it("tracks skipped steps and un-skips them when completed later", () => {
    const skipped = skip(advance(emptyDraft("a@b.co"), 2), "monitor");
    expect(isIncluded(skipped, "monitor")).toBe(false);
    expect(skipped.step).toBe(3);
    const redone = complete({ ...skipped, step: 2 }, "monitor");
    expect(isIncluded(redone, "monitor")).toBe(true);
  });

  it("only calls a step done once it was completed", () => {
    expect(stepState(emptyDraft("a@b.co"), "project", "organization")).toBe("upcoming");
    const draft: OnboardingDraft = { ...filledDraft(), furthest: 5, skipped: ["monitor"] };
    expect(stepState(draft, "project", null)).toBe("done");
    expect(stepState(draft, "monitor", null)).toBe("skipped");
    expect(stepState(draft, "status-page", null)).toBe("skipped");
  });

  it("finds the first step that still needs fixing", () => {
    const draft = filledDraft();
    expect(firstInvalidStep(draft)).toBeNull();
    expect(firstInvalidStep({ ...draft, organization: { name: "", slug: "acme" } })).toBe("organization");
    const noUrl = { ...draft, monitor: { ...draft.monitor, url: "" } };
    expect(firstInvalidStep(noUrl)).toBe("monitor");
    expect(firstInvalidStep({ ...noUrl, skipped: ["monitor"] })).toBeNull();
  });

  it("asks for the Slack URL again because it is never stored", () => {
    const draft = { ...filledDraft(), alerts: { email: "a@b.co", isSlackOn: true, slackUrl: SLACK_URL } };
    expect(firstInvalidStep(draft)).toBeNull();
    expect(JSON.stringify(withoutSlackUrl(draft))).not.toContain(SLACK_URL);
    expect(firstInvalidStep(withoutSlackUrl(draft))).toBe("alerts");
  });
});
