import { useEffect, useRef } from "react";
import { isInsideDialog, isTypingTarget } from "@/lib/dom";
import type { AppNotification } from "@/types/workspace";
import { useWindowKeydown } from "./useWindowKeydown";

function focusRow(id: string) {
  const row = document.querySelector<HTMLElement>(`[data-notification="${id}"]`);
  row?.focus();
  row?.scrollIntoView({ block: "nearest" });
}

function focusedId() {
  const row = document.activeElement?.closest("li")?.querySelector<HTMLElement>("[data-notification]");
  return row?.dataset.notification;
}

export function useNotificationKeys(items: AppNotification[], onToggleRead: (item: AppNotification) => void) {
  const nextIdRef = useRef<string | null>(null);

  useEffect(() => {
    const nextId = nextIdRef.current;
    nextIdRef.current = null;
    if (nextId && document.activeElement === document.body) focusRow(nextId);
  }, [items.length]);

  useWindowKeydown((event) => {
    if (event.metaKey || event.ctrlKey || event.altKey || event.defaultPrevented) return;
    if (isTypingTarget(event.target) || isInsideDialog(event.target)) return;

    const key = event.key.toLowerCase();
    const index = items.findIndex((item) => item.id === focusedId());
    if (key === "j" || key === "k") {
      const next = items[key === "j" ? index + 1 : Math.max(index - 1, 0)];
      if (next) focusRow(next.id);
    } else if (key === "e" && index >= 0) {
      nextIdRef.current = (items[index + 1] ?? items[index - 1])?.id ?? null;
      onToggleRead(items[index]);
    }
  });
}
