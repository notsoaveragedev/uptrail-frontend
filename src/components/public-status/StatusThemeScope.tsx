import { ConfigProvider, type ThemeConfig } from "antd";
import { useMemo, useRef, type ReactNode } from "react";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { resolveStatusTheme, themeVariables } from "@/lib/statusTheme";
import { getAntdTheme } from "@/theme/antdTheme";
import type { StatusTheme } from "@/types/statusPage";

type StatusThemeScopeProps = {
  theme: StatusTheme;
  className?: string;
  children: ReactNode;
};

function brandTheme(resolved: ReturnType<typeof resolveStatusTheme>): ThemeConfig {
  const { scheme, palette, primary, primaryHover, onPrimary } = resolved;
  const base = getAntdTheme(scheme, palette);
  return {
    ...base,
    token: {
      ...base.token,
      colorPrimary: primary,
      colorPrimaryHover: primaryHover,
      colorPrimaryActive: primaryHover,
    },
    components: { ...base.components, Button: { ...base.components?.Button, primaryColor: onPrimary } },
  };
}

export function StatusThemeScope({ theme, className = "", children }: StatusThemeScopeProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const prefersDark = useMediaQuery("(prefers-color-scheme: dark)");
  const resolved = useMemo(() => resolveStatusTheme(theme, prefersDark), [theme, prefersDark]);
  const antdTheme = useMemo(() => brandTheme(resolved), [resolved]);

  return (
    <div
      ref={rootRef}
      data-theme={resolved.scheme}
      style={themeVariables(resolved.palette)}
      className={`relative bg-canvas font-sans text-sm text-ink ${className}`}
    >
      <ConfigProvider theme={antdTheme} getPopupContainer={() => rootRef.current ?? document.body}>
        {children}
      </ConfigProvider>
    </div>
  );
}
