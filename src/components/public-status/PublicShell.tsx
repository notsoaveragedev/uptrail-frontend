import type { ReactNode } from "react";
import { DEFAULT_STATUS_THEME } from "@/lib/publicStatus";
import type { StatusTheme } from "@/types/statusPage";
import { StatusThemeScope } from "./StatusThemeScope";

type PublicShellProps = {
  theme?: StatusTheme;
  isNarrow?: boolean;
  children: ReactNode;
};

export function PublicShell({ theme = DEFAULT_STATUS_THEME, isNarrow = false, children }: PublicShellProps) {
  return (
    <StatusThemeScope theme={theme} className="min-h-dvh">
      <main
        className={`mx-auto flex w-full flex-col gap-6 px-4 py-6 md:px-6 md:py-12 ${isNarrow ? "max-w-132" : "max-w-240"}`}
      >
        {children}
      </main>
    </StatusThemeScope>
  );
}
