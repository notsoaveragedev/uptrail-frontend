import { useLayoutEffect, type ReactNode } from "react";
import { useThemeMode } from "./ThemeContext";

export function LightOnly({ children }: { children: ReactNode }) {
  const { setForcedMode } = useThemeMode();

  useLayoutEffect(() => {
    setForcedMode("light");
    return () => setForcedMode(null);
  }, [setForcedMode]);

  return children;
}
