export type ThemeMode = "dark" | "light";

export type Palette = {
  canvas: string;
  panel: string;
  card: string;
  hover: string;
  line: string;
  lineStrong: string;
  ink: string;
  muted: string;
  subtle: string;
  faint: string;
  grid: string;
  tooltip: string;
  accent: string;
  accentHover: string;
  accentSoft: string;
  onAccent: string;
  up: string;
  down: string;
  degraded: string;
  paused: string;
  maintenance: string;
  mask: string;
  overlayShadow: string;
};

export const palettes: Record<ThemeMode, Palette> = {
  dark: {
    canvas: "#0A0C0D",
    panel: "#0E1112",
    card: "#121617",
    hover: "#1A1F21",
    line: "#212729",
    lineStrong: "#394144",
    ink: "#F1F4F4",
    muted: "#A1A9AC",
    subtle: "#808A8E",
    faint: "#4B5356",
    grid: "#171B1D",
    tooltip: "#1C2224",
    accent: "#FF7A3D",
    accentHover: "#FF9563",
    accentSoft: "#2C1A10",
    onAccent: "#1A0D05",
    up: "#3DD68C",
    down: "#FF5C7C",
    degraded: "#EBC23F",
    paused: "#8D979A",
    maintenance: "#8EA6DB",
    mask: "rgba(0, 0, 0, 0.6)",
    overlayShadow: "0 0.5rem 1.5rem rgba(0, 0, 0, 0.5)",
  },
  light: {
    canvas: "#FAFBFC",
    panel: "#F4F6F9",
    card: "#FFFFFF",
    hover: "#EEF1F5",
    line: "#DCE3EB",
    lineStrong: "#B5C1CE",
    ink: "#0E1114",
    muted: "#4A5159",
    subtle: "#636C76",
    faint: "#A3ACB6",
    grid: "#E9EDF2",
    tooltip: "#0E1114",
    accent: "#B0370A",
    accentHover: "#942D07",
    accentSoft: "#FCECE3",
    onAccent: "#FFFFFF",
    up: "#0F7040",
    down: "#BD1F2D",
    degraded: "#855000",
    paused: "#59626C",
    maintenance: "#4059A0",
    mask: "rgba(14, 17, 20, 0.35)",
    overlayShadow: "0 0.5rem 1.5rem rgba(14, 17, 20, 0.12)",
  },
};

export const landingPalette: Palette = {
  ...palettes.light,
  canvas: "#FFFFFF",
  panel: "#FAFBFC",
  accent: "#1677A1",
  accentHover: "#136A8F",
  accentSoft: "#F2FAFE",
};
