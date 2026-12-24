import { listText } from "./list";
import type { ChannelId, MonitorFormValues, StepKey } from "./monitorForm";
import { isHttpUrl } from "./monitorForm";
import { displayUrl, formatInterval } from "./monitors";

export type SentencePart = { text: string; step?: StepKey; isMissing?: boolean };

const CHANNEL_WORDS: Record<ChannelId, string> = {
  email: "the team by email",
  slack: "#oncall on Slack",
  discord: "the Discord webhook",
};

function blank(value: string, placeholder: string, step: StepKey, format = (text: string) => text): SentencePart {
  return value.trim() ? { text: format(value.trim()), step } : { text: placeholder, step, isMissing: true };
}

function targetParts(values: MonitorFormValues): SentencePart[] {
  const url = isHttpUrl(values.url) ? values.url : "";
  const target = blank(url, "a URL", "request", displayUrl);
  if (values.type === "ssl") return [{ text: ", check the certificate of " }, target];
  return [{ text: ", send " }, { text: values.method, step: "request" }, { text: " to " }, target];
}

function healthyParts(values: MonitorFormValues): SentencePart[] {
  const step = "assertions";
  if (values.type === "ssl") {
    return [
      { text: "the certificate has more than " },
      blank(values.sslWarnDays, "some", step),
      { text: " days left" },
    ];
  }

  const status = [{ text: "the status is " }, blank(values.expectedStatus, "a code", step)];
  if (values.type === "keyword") {
    const verb = values.keywordMode === "present" ? " and the page contains " : " and the page doesn't contain ";
    return [...status, { text: verb }, blank(values.keyword, "a word", step, (text) => `"${text}"`)];
  }
  if (values.type === "json") {
    const words = { eq: "is", neq: "isn't", contains: "contains", gt: "is above", lt: "is below" }[values.jsonOperator];
    return [
      ...status,
      { text: " and " },
      blank(values.jsonPath, "a path", step),
      { text: ` ${words} ` },
      blank(values.jsonValue, "a value", step),
    ];
  }
  if (values.type === "response_time") {
    return [...status, { text: " in under " }, blank(values.maxLatencyMs, "some", step), { text: " ms" }];
  }
  return status;
}

function alertParts(values: MonitorFormValues): SentencePart[] {
  if (!values.createAlertRule) return [{ text: " When it isn't, " }, { text: "nobody is told", step: "alerts" }];
  const intro = { text: " When it isn't, open an incident and tell " };
  if (values.channels.length === 0) return [intro, { text: "someone", step: "alerts", isMissing: true }];
  const channels = values.channels.flatMap((channel, index): SentencePart[] => [
    ...(index > 0 ? [{ text: index === values.channels.length - 1 ? " and " : ", " }] : []),
    { text: CHANNEL_WORDS[channel], step: "alerts" },
  ]);
  return [intro, ...channels];
}

export function monitorSentence(values: MonitorFormValues): SentencePart[] {
  return [
    { text: "Every " },
    { text: formatInterval(values.intervalSec), step: "schedule" },
    { text: " from " },
    blank(listText(values.regions), "a region", "schedule"),
    ...targetParts(values),
    { text: ". It's healthy when " },
    ...healthyParts(values),
    { text: "." },
    ...alertParts(values),
    { text: "." },
  ];
}
