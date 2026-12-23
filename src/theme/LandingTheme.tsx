import "@fontsource-variable/geist/wght.css";
import "@fontsource-variable/geist-mono/wght.css";
import { ConfigProvider, type ThemeConfig } from "antd";
import { useLayoutEffect, type ReactNode } from "react";
import { getAntdTheme } from "./antdTheme";
import { landingPalette } from "./palette";
import { useThemeMode } from "./ThemeContext";

const base = getAntdTheme("light", landingPalette);

const landingTheme: ThemeConfig = {
  ...base,
  token: { ...base.token, fontSizeLG: 16, borderRadius: 8 },
};

export function LandingTheme({ children }: { children: ReactNode }) {
  const { setForcedMode } = useThemeMode();

  useLayoutEffect(() => {
    setForcedMode("light");
    return () => setForcedMode(null);
  }, [setForcedMode]);

  return <ConfigProvider theme={landingTheme}>{children}</ConfigProvider>;
}
