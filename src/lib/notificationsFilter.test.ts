import { describe, expect, it } from "vitest";
import type { AppNotification } from "@/types/workspace";
import { addDays, startOfDay } from "./dates";
import { dayParam, dayStacks, filterNotifications, readNotificationFilters, STRIP_DAYS } from "./notifications";

const NOW = new Date(2026, 2, 10, 15, 30).getTime();

function notification(id: string, at: number, isUnread = false): AppNotification {
  return { id, type: "monitor_down", title: id, detail: "", project: "shopnest", href: null, at, isUnread };
}

const TODAY = notification("today", NOW);
const YESTERDAY = notification("yesterday", addDays(NOW, -1), true);
const OLD = notification("old", addDays(NOW, -STRIP_DAYS));

describe("notification days", () => {
  it("puts each notification on its local day and leaves older ones out", () => {
    const stacks = dayStacks([TODAY, YESTERDAY, OLD], NOW);
    expect(stacks).toHaveLength(STRIP_DAYS);
    expect(stacks.at(-1)?.items).toEqual([TODAY]);
    expect(stacks.at(-2)?.items).toEqual([YESTERDAY]);
    expect(stacks.flatMap((stack) => stack.items)).not.toContain(OLD);
  });

  it("filters by the day in the URL", () => {
    const params = new URLSearchParams({ day: dayParam(startOfDay(YESTERDAY.at)) });
    expect(filterNotifications([TODAY, YESTERDAY], readNotificationFilters(params))).toEqual([YESTERDAY]);
  });

  it("ignores a day that isn't a date", () => {
    for (const day of ["soon", "2026-99-99"]) {
      expect(readNotificationFilters(new URLSearchParams({ day })).day).toBeNull();
    }
  });
});
