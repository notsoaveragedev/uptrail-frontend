import { useEffect, useState } from "react";
import { changeAnnouncement, changedComponentIds, FLASH_MS } from "@/lib/publicStatus";
import type { StatusSnapshot } from "@/types/statusPage";

const NO_CHANGES = new Set<string>();

export function useSnapshotChanges(snapshot: StatusSnapshot, isEnabled: boolean) {
  const [previous, setPrevious] = useState(snapshot);
  const [flashingIds, setFlashingIds] = useState(NO_CHANGES);
  const [announcement, setAnnouncement] = useState("");

  if (previous !== snapshot) {
    setPrevious(snapshot);
    if (isEnabled) {
      const ids = changedComponentIds(previous, snapshot);
      const text = changeAnnouncement(previous, snapshot);
      if (ids.size > 0) setFlashingIds(ids);
      if (text) setAnnouncement(text);
    }
  }

  useEffect(() => {
    if (flashingIds.size === 0) return;
    const timer = setTimeout(() => setFlashingIds(NO_CHANGES), FLASH_MS);
    return () => clearTimeout(timer);
  }, [flashingIds]);

  return { flashingIds, announcement };
}
