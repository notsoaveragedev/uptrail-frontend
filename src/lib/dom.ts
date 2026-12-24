export function isTypingTarget(target: EventTarget | null) {
  const element = target as HTMLElement | null;
  if (element instanceof HTMLInputElement && ["checkbox", "radio"].includes(element.type)) return false;
  return !!element && (element.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(element.tagName));
}

export function isInsideDialog(target: EventTarget | null) {
  return !!(target as HTMLElement | null)?.closest?.("[role=dialog]");
}

export function focusFirstError(root: ParentNode | null = document.querySelector("main")) {
  requestAnimationFrame(() => root?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
}

export function readCssVar(name: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

export function rootFontSize() {
  return parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
}

export function isRowControl(target: EventTarget | null) {
  return !!(target as HTMLElement | null)?.closest(
    "a, button, input, label, .ant-dropdown, .ant-table-selection-column",
  );
}

export function scrollToElement(element: HTMLElement) {
  const isReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  element.scrollIntoView({ behavior: isReducedMotion ? "auto" : "smooth", block: "center" });
}

export function flashElement(element: HTMLElement) {
  element.animate([{ backgroundColor: "var(--accent-soft)" }, { backgroundColor: "transparent" }], 1600);
}
