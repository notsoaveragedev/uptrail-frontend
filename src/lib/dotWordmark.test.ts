import { expect, it } from "vitest";
import { revealAt } from "./dotWordmark";

it("reveals from left to right and finishes everywhere", () => {
  expect(revealAt(0, 0)).toBe(0);
  expect(revealAt(0, 0.3)).toBeGreaterThan(revealAt(0.5, 0.3));
  expect(revealAt(1, 1)).toBe(1);
});
