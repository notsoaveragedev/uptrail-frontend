import { describe, expect, it } from "vitest";
import { errorBudgetLeft, sampleEvery } from "./overview";

describe("errorBudgetLeft", () => {
  it("is the unused share of the allowed downtime", () => {
    expect(errorBudgetLeft(99.94, 99.9)).toBe(40);
    expect(errorBudgetLeft(100, 99.9)).toBe(100);
  });

  it("stops at zero when the target is missed", () => {
    expect(errorBudgetLeft(99.5, 99.9)).toBe(0);
  });
});

describe("sampleEvery", () => {
  it("keeps the first and last values", () => {
    expect(sampleEvery([1, 2, 3, 4, 5], 3)).toEqual([1, 3, 5]);
    expect(sampleEvery([1, 2], 5)).toEqual([1, 2]);
  });
});
