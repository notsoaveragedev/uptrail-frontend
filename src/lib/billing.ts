import type { BillingCycle, Invoice, InvoiceStatus, OrgBilling, PaymentMethod, TaxIdType } from "@/types/billing";
import type { Tone } from "./status";
import { csvRow } from "./csv";
import { historyText, PLAN_LIMITS, PRO_PRICE_CENTS } from "./plans";

export type UsageLevel = "ok" | "near" | "at";

export const USAGE_FILL: Record<UsageLevel, string> = { ok: "bg-accent", near: "bg-degraded", at: "bg-down" };

export const USAGE_TEXT: Record<UsageLevel, string> = { ok: "text-ink", near: "text-degraded", at: "text-down" };

export const USAGE_LABEL: Record<UsageLevel, string> = { ok: "", near: "Near limit", at: "At limit" };

export const INVOICE_STATUS: Record<InvoiceStatus, { tone: Tone; label: string }> = {
  paid: { tone: "up", label: "Paid" },
  open: { tone: "degraded", label: "Open" },
  failed: { tone: "down", label: "Failed" },
  refunded: { tone: "paused", label: "Refunded" },
};

const BRAND_NAMES: Record<PaymentMethod["brand"], string> = { visa: "Visa", mastercard: "Mastercard", amex: "Amex" };

export const COUNTRIES = ["India", "Germany", "United States", "United Kingdom", "Singapore"];

export function usageLevel(used: number, limit: number): UsageLevel {
  const ratio = used / limit;
  if (ratio >= 1) return "at";
  return ratio >= 0.8 ? "near" : "ok";
}

export function formatCents(cents: number) {
  return `$${(cents / 100).toFixed(2)}`;
}

export function cardLabel(method: PaymentMethod) {
  return `${BRAND_NAMES[method.brand]} ending ${method.last4}`;
}

export function cardExpiry(method: PaymentMethod) {
  return `${String(method.expMonth).padStart(2, "0")}/${String(method.expYear).slice(-2)}`;
}

export function limitWarning(billing: OrgBilling) {
  if (billing.plan !== "free") return null;
  const limits = PLAN_LIMITS.free;
  const members = usageLevel(billing.usage.members, limits.members);
  const monitors = usageLevel(billing.usage.monitors, limits.monitors);
  if (members === "at") {
    return {
      level: "at" as const,
      title: "You've reached your member limit",
      description: `Free includes ${limits.members} members. Invites are blocked until you upgrade or remove someone.`,
    };
  }
  if (monitors === "at" || monitors === "near") {
    return {
      level: monitors,
      title: monitors === "at" ? "You've reached your monitor limit" : "You're close to your monitor limit",
      description: `${billing.usage.monitors} of ${limits.monitors} monitors used. Pro raises the limit to ${PLAN_LIMITS.pro.monitors}.`,
    };
  }
  return null;
}

export function downgradeLosses(billing: OrgBilling) {
  const limits = PLAN_LIMITS.free;
  const extraMonitors = billing.usage.monitors - limits.monitors;
  const extraMembers = billing.usage.members - limits.members;
  return [
    ...(extraMonitors > 0 ? [`${extraMonitors} monitors over the Free limit are paused, newest first.`] : []),
    ...(extraMembers > 0 ? [`${extraMembers} members over the limit keep access but new invites are blocked.`] : []),
    `Check history older than ${limits.historyDays} days is deleted.`,
    "Custom roles become read-only and checks slow to once a minute.",
  ];
}

export type PlanGain = {
  label: string;
  free: string;
  pro: string;
  freePercent: number;
  usedPercent: number | null;
  note: string;
};

const CHECK_HOUR_SEC = 3600;
const UNLIMITED_SCALE = 5;

export function planGains({ usage }: OrgBilling): PlanGain[] {
  const { free, pro } = PLAN_LIMITS;
  const membersScale = Math.max(free.members, usage.members) * UNLIMITED_SCALE;
  return [
    {
      label: "Monitors",
      free: String(free.monitors),
      pro: String(pro.monitors),
      freePercent: (free.monitors / pro.monitors) * 100,
      usedPercent: Math.min(100, (usage.monitors / pro.monitors) * 100),
      note: `You use ${usage.monitors}`,
    },
    {
      label: "Checks an hour",
      free: String(CHECK_HOUR_SEC / free.minIntervalSec),
      pro: String(CHECK_HOUR_SEC / pro.minIntervalSec),
      freePercent: (pro.minIntervalSec / free.minIntervalSec) * 100,
      usedPercent: null,
      note: `One every ${pro.minIntervalSec} seconds, per monitor`,
    },
    {
      label: "Check history",
      free: historyText(free.historyDays),
      pro: historyText(pro.historyDays),
      freePercent: (free.historyDays / pro.historyDays) * 100,
      usedPercent: null,
      note: "Compare this month with last year",
    },
    {
      label: "Members",
      free: String(free.members),
      pro: "Unlimited",
      freePercent: (free.members / membersScale) * 100,
      usedPercent: (usage.members / membersScale) * 100,
      note: `You have ${usage.members}`,
    },
  ];
}

export function nextChargeCents(billing: OrgBilling) {
  return PRO_PRICE_CENTS[billing.nextCycle ?? billing.cycle ?? "monthly"];
}

type LedgerRow = { label: string; used: string | null; pro: string; free: string; loss: string | null };

export function planLedger({ usage }: OrgBilling): LedgerRow[] {
  const { free, pro } = PLAN_LIMITS;
  const extraMonitors = usage.monitors - free.monitors;
  const extraMembers = usage.members - free.members;
  return [
    {
      label: "Monitors",
      used: String(usage.monitors),
      pro: String(pro.monitors),
      free: String(free.monitors),
      loss: extraMonitors > 0 ? `${extraMonitors} over` : null,
    },
    {
      label: "Members",
      used: String(usage.members),
      pro: "Unlimited",
      free: String(free.members),
      loss: extraMembers > 0 ? `${extraMembers} over` : null,
    },
    {
      label: "Fastest check",
      used: `${usage.fastestIntervalSec}s`,
      pro: `${pro.minIntervalSec}s`,
      free: `${free.minIntervalSec}s`,
      loss: usage.fastestIntervalSec < free.minIntervalSec ? "slower" : null,
    },
    {
      label: "Check history",
      used: null,
      pro: historyText(pro.historyDays),
      free: historyText(free.historyDays),
      loss: null,
    },
    { label: "Custom roles and audit log", used: null, pro: "Included", free: "Not included", loss: null },
    { label: "Custom status page domain", used: null, pro: "Included", free: "Not included", loss: null },
  ];
}

export function invoicesCsv(invoices: Invoice[]) {
  const rows = invoices.map((invoice) =>
    csvRow([
      invoice.number,
      dateText(invoice.issuedAt),
      dateText(invoice.periodStart),
      dateText(invoice.periodEnd),
      (invoice.amountCents / 100).toFixed(2),
      invoice.status,
    ]),
  );
  return [csvRow(["invoice", "date", "period_start", "period_end", "amount_usd", "status"]), ...rows].join("\n");
}

function dateText(timestamp: number) {
  const date = new Date(timestamp);
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function isOverFreeLimits(billing: OrgBilling) {
  return billing.usage.monitors > PLAN_LIMITS.free.monitors || billing.usage.members > PLAN_LIMITS.free.members;
}

export function sortInvoices(invoices: Invoice[]) {
  return [...invoices].sort((a, b) => b.issuedAt - a.issuedAt);
}

const DECLINED_TEST_CARD = "4000000000000002";

export function nextRenewalAt(cycle: BillingCycle, from = Date.now()) {
  const date = new Date(from);
  const day = date.getDate();
  date.setMonth(date.getMonth() + (cycle === "yearly" ? 12 : 1));
  if (date.getDate() !== day) date.setDate(0);
  return date.getTime();
}

const FIRST_INVOICE = 1001;

export function nextInvoiceNumber(invoices: Invoice[], issuedAt: number) {
  const numbers = invoices.map((invoice) => Number(invoice.number.split("-").at(-1)));
  const next = numbers.length > 0 ? Math.max(...numbers) + 1 : FIRST_INVOICE;
  return `INV-${new Date(issuedAt).getFullYear()}-${String(next).padStart(4, "0")}`;
}

export type CardValues = { cardNumber: string; expiry: string; cvc: string; cardName: string };

export const EMPTY_CARD: CardValues = { cardNumber: "", expiry: "", cvc: "", cardName: "" };

export function testCard(): CardValues {
  const year = String(new Date().getFullYear() + 2).slice(-2);
  return { cardNumber: "4242 4242 4242 4242", expiry: `12/${year}`, cvc: "123", cardName: "Test Card" };
}

function digitsOnly(value: string) {
  return value.replace(/\D/g, "");
}

export function isDeclinedTestCard(cardNumber: string) {
  return digitsOnly(cardNumber) === DECLINED_TEST_CARD;
}

export function groupCardNumber(value: string) {
  return digitsOnly(value)
    .slice(0, 19)
    .replace(/(\d{4})(?=\d)/g, "$1 ");
}

export function formatExpiryInput(value: string) {
  const digits = digitsOnly(value).slice(0, 4);
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
}

export function isLuhnValid(value: string) {
  const digits = digitsOnly(value);
  if (digits.length < 13 || digits.length > 19) return false;
  const sum = [...digits].reverse().reduce((total, char, index) => {
    const digit = Number(char) * (index % 2 === 1 ? 2 : 1);
    return total + (digit > 9 ? digit - 9 : digit);
  }, 0);
  return sum % 10 === 0;
}

export function parseExpiry(value: string) {
  const match = /^(\d{2})\/(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const month = Number(match[1]);
  return month >= 1 && month <= 12 ? { month, year: 2000 + Number(match[2]) } : null;
}

export function isFutureExpiry(value: string, now = new Date()) {
  const expiry = parseExpiry(value);
  if (!expiry) return false;
  return expiry.year > now.getFullYear() || (expiry.year === now.getFullYear() && expiry.month >= now.getMonth() + 1);
}

export function toPaymentMethod(cardNumber: string, expiry: string): PaymentMethod {
  const digits = digitsOnly(cardNumber);
  const parsed = parseExpiry(expiry);
  const brand = digits.startsWith("3") ? "amex" : digits.startsWith("5") ? "mastercard" : "visa";
  return { brand, last4: digits.slice(-4), expMonth: parsed?.month ?? 1, expYear: parsed?.year ?? 2030 };
}

export function taxTypeFor(country: string): TaxIdType {
  if (country === "India") return "GSTIN";
  return country === "United States" ? "EIN" : "VAT";
}
