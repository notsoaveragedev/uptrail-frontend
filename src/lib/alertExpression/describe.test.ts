import { expect, it } from "vitest";
import { describeExpression } from "./describe";
import { parse } from "./parse";

function read(expression: string) {
  const result = parse(expression);
  return result.ok ? describeExpression(result.ast) : "invalid";
}

it.each([
  ["p95(latency) > 800", "p95 latency is above 800 ms"],
  ['status == "down" and region_count >= 2', "the monitor is down and the number of failing regions is at least 2"],
  ['region != "FRA" or error_rate > 2', "the region is not Frankfurt or the error rate is above 2%"],
  ["ssl_days_remaining < 14", "the certificate's remaining life is below 14 days"],
])("reads %s as a sentence", (expression, sentence) => {
  expect(read(expression)).toBe(sentence);
});

it("gives up on mixed and/or groups", () => {
  expect(read('p99(latency) > 1500 and region == "FRA" or error_rate > 2')).toBeNull();
});
