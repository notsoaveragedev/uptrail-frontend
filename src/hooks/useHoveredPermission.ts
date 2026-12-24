import { useState, type MouseEvent } from "react";

export function useHoveredPermission() {
  const [hovered, setHovered] = useState<string | null>(null);

  function onMouseOver(event: MouseEvent) {
    const mark = (event.target as HTMLElement).closest<HTMLElement>("[data-permission]");
    setHovered(mark?.dataset.permission ?? null);
  }

  return { hovered, hoverProps: { onMouseOver, onMouseLeave: () => setHovered(null) } };
}
