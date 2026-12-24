import { describe, expect, it } from "vitest";
import { BILLING_BY_ORG } from "@/mocks/billing";
import {
  downgradeLosses,
  formatExpiryInput,
  groupCardNumber,
  isFutureExpiry,
  isLuhnValid,
  isOverFreeLimits,
  invoicesCsv,
  limitWarning,
  nextChargeCents,
  nextInvoiceNumber,
  nextRenewalAt,
  planGains,
  testCard,
  planLedger,
  toPaymentMethod,
  usageLevel,
} from "./billing";

const pro = BILLING_BY_ORG.org_pixelcraft;
const free = BILLING_BY_ORG["org_meera-labs"];

describe("usageLevel", () => {
  it("is ok below 80%, near from 80% and at the limit from 100%", () => {
    expect(usageLevel(15, 20)).toBe("ok");
    expect(usageLevel(16, 20)).toBe("near");
    expect(usageLevel(20, 20)).toBe("at");
    expect(usageLevel(25, 20)).toBe("at");
  });
});

describe("card input", () => {
  it("accepts a valid test card and rejects a mistyped one", () => {
    expect(isLuhnValid("4242 4242 4242 4242")).toBe(true);
    expect(isLuhnValid("4242 4242 4242 4241")).toBe(false);
    expect(isLuhnValid("4242")).toBe(false);
  });

  it("groups card numbers and formats expiry as you type", () => {
    expect(groupCardNumber("4242424242424242")).toBe("4242 4242 4242 4242");
    expect(formatExpiryInput("0828")).toBe("08/28");
    expect(formatExpiryInput("1")).toBe("1");
  });

  it("checks expiry against the current month", () => {
    const now = new Date(2026, 9, 9);
    expect(isFutureExpiry("10/26", now)).toBe(true);
    expect(isFutureExpiry("09/26", now)).toBe(false);
    expect(isFutureExpiry("13/30", now)).toBe(false);
  });

  it("detects the card brand and last four digits", () => {
    expect(toPaymentMethod("5555 5555 5555 4444", "08/28")).toEqual({
      brand: "mastercard",
      last4: "4444",
      expMonth: 8,
      expYear: 2028,
    });
  });
});

describe("plan limits", () => {
  it("warns a Free org that has hit its member limit", () => {
    expect(limitWarning(free)?.level).toBe("at");
    expect(limitWarning(pro)).toBeNull();
  });

  it("warns about monitors when members are fine", () => {
    const nearMonitors = { ...free, usage: { ...free.usage, members: 1 } };
    expect(limitWarning(nearMonitors)?.title).toBe("You're close to your monitor limit");
  });

  it("shows what each plan would hold against what's in use", () => {
    expect(planLedger(pro)[0]).toEqual({ label: "Monitors", used: "42", pro: "200", free: "20", loss: "22 over" });
    expect(planLedger(free)[1].loss).toBeNull();
  });

  it("charges the scheduled cycle at the next renewal", () => {
    expect(nextChargeCents(pro)).toBe(1900);
    expect(nextChargeCents({ ...pro, cycle: "yearly", nextCycle: null })).toBe(19000);
    expect(nextChargeCents({ ...pro, cycle: "yearly", nextCycle: "monthly" })).toBe(1900);
  });

  it("exports invoices with plain dates and amounts", () => {
    const at = new Date(2026, 0, 1).getTime();
    const invoice = { id: "i", number: "INV-1", issuedAt: at, periodStart: at, periodEnd: at, amountCents: 1900 };
    expect(invoicesCsv([{ ...invoice, status: "paid" }]).split("\n")[1]).toBe(
      "INV-1,2026-01-01,2026-01-01,2026-01-01,19.00,paid",
    );
  });

  it("lists what a Pro org loses when it cancels", () => {
    expect(isOverFreeLimits(pro)).toBe(true);
    expect(downgradeLosses(pro)[0]).toBe("22 monitors over the Free limit are paused, newest first.");
  });
});

describe("checkout", () => {
  it("renews on the last day of a shorter month", () => {
    const jan31 = new Date(2027, 0, 31, 12).getTime();
    expect(new Date(nextRenewalAt("monthly", jan31)).toDateString()).toBe("Sun Feb 28 2027");
    const leapDay = new Date(2028, 1, 29, 12).getTime();
    expect(new Date(nextRenewalAt("yearly", leapDay)).toDateString()).toBe("Wed Feb 28 2029");
  });

  it("numbers invoices one after another", () => {
    const at = new Date(2026, 5, 1).getTime();
    expect(nextInvoiceNumber([], at)).toBe("INV-2026-1001");
    const invoice = { id: "i", number: "INV-2025-1041", issuedAt: at, periodStart: at, periodEnd: at, amountCents: 0 };
    expect(nextInvoiceNumber([{ ...invoice, status: "paid" }], at)).toBe("INV-2026-1042");
  });

  it("fills in a test card that passes validation", () => {
    expect(isLuhnValid(testCard().cardNumber)).toBe(true);
    expect(isFutureExpiry(testCard().expiry)).toBe(true);
  });

  it("draws Free limits as a share of Pro", () => {
    const [monitors, checks] = planGains(free);
    expect(monitors.freePercent).toBe(10);
    expect(checks).toMatchObject({ free: "60", pro: "120", freePercent: 50 });
  });
});
