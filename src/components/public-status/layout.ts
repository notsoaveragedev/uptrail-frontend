export const FRAME = "overflow-hidden rounded-lg border border-line bg-card";

export function rulerGrid(isMobile: boolean) {
  return isMobile ? "px-4" : "grid grid-cols-[12rem_minmax(0,1fr)_4.5rem_7.5rem] items-center gap-x-5 px-5";
}

export function noticeGrid(isMobile: boolean) {
  const columns = isMobile
    ? "flex flex-col gap-1.5 px-4 py-3.5"
    : "grid grid-cols-[12rem_minmax(0,1fr)_auto] items-start gap-x-5 px-5 py-4";
  return `border-t border-line ${columns}`;
}
