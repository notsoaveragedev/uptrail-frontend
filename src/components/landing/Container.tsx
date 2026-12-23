import type { ReactNode } from "react";

export function Container({ className = "", children }: { className?: string; children: ReactNode }) {
  return <div className={`mx-auto w-full max-w-360 px-5 sm:px-8 lg:px-16 xl:px-22 ${className}`}>{children}</div>;
}
