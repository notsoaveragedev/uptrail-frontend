import type { TestResult } from "@/mocks/monitorTest";
import type { MonitorStatus } from "@/types/monitor";
import { JSON_OPERATORS, type MonitorFormValues } from "./monitorForm";

export type Assertion = { label: string; actual: string; isOk: boolean };

function matchesStatus(expected: string, code: number) {
  return expected.split(",").some((part) => {
    const [from, to = from] = part.split("-").map((item) => Number(item.trim()));
    return code >= from && code <= to;
  });
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

export function readJsonPath(body: string, path: string): unknown {
  const keys = [...path.matchAll(/\.([A-Za-z_][\w-]*)|\[(\d+)\]/g)].map((match) => match[1] ?? match[2]);
  return keys.reduce<unknown>(
    (value, key) => (value && typeof value === "object" ? (value as Record<string, unknown>)[key] : undefined),
    parseJson(body),
  );
}

function compareJson(actual: unknown, { jsonOperator, jsonValue }: MonitorFormValues) {
  const expected = parseJson(jsonValue);
  if (jsonOperator === "eq") return actual === expected;
  if (jsonOperator === "neq") return actual !== expected;
  if (jsonOperator === "gt") return Number(actual) > Number(expected);
  if (jsonOperator === "lt") return Number(actual) < Number(expected);
  return actual !== undefined && JSON.stringify(actual).includes(String(expected));
}

function typeAssertion(values: MonitorFormValues, result: TestResult): Assertion | null {
  if (values.type === "keyword") {
    const isFound = values.keyword.trim() !== "" && result.body.includes(values.keyword.trim());
    return {
      label: values.keyword.trim() ? `"${values.keyword.trim()}" is ${values.keywordMode}` : "Keyword not set yet",
      actual: isFound ? "found" : "not found",
      isOk: values.keyword.trim() !== "" && isFound === (values.keywordMode === "present"),
    };
  }
  if (values.type === "json") {
    const actual = readJsonPath(result.body, values.jsonPath);
    const symbol = JSON_OPERATORS.find((operator) => operator.value === values.jsonOperator)?.symbol;
    return {
      label: values.jsonValue.trim()
        ? `${values.jsonPath} ${symbol} ${values.jsonValue}`
        : "Expected value not set yet",
      actual: actual === undefined ? "missing" : JSON.stringify(actual),
      isOk: values.jsonValue.trim() !== "" && compareJson(actual, values),
    };
  }
  if (values.type === "response_time") {
    return {
      label: `Faster than ${values.maxLatencyMs} ms`,
      actual: `${result.totalMs} ms`,
      isOk: result.totalMs <= Number(values.maxLatencyMs),
    };
  }
  return null;
}

export function checkAssertions(values: MonitorFormValues, result: TestResult): Assertion[] {
  if (result.statusCode === null) return [{ label: "Responds in time", actual: "timed out", isOk: false }];
  if (values.type === "ssl") {
    const days = result.sslDaysLeft;
    return [
      {
        label: `Certificate valid for more than ${values.sslWarnDays} days`,
        actual: days === null ? "no certificate" : `${days} days left`,
        isOk: days !== null && days > Number(values.sslWarnDays),
      },
    ];
  }

  const status = {
    label: `Status is ${values.expectedStatus}`,
    actual: String(result.statusCode),
    isOk: matchesStatus(values.expectedStatus, result.statusCode),
  };
  const extra = typeAssertion(values, result);
  return extra ? [status, extra] : [status];
}

export function resultStatus(values: MonitorFormValues, result: TestResult): MonitorStatus {
  const failed = checkAssertions(values, result).filter((assertion) => !assertion.isOk);
  if (failed.length === 0) return "up";
  const isOnlySlow = values.type === "response_time" && failed.length === 1 && failed[0].label.startsWith("Faster");
  return isOnlySlow ? "degraded" : "down";
}
