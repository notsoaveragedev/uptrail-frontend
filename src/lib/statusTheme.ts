import type { CSSProperties } from "react";
import { palettes, type Palette } from "@/theme/palette";
import type { OverallStatus, StatusTheme } from "@/types/statusPage";
import type { Tone } from "./status";

export type ColorScheme = "light" | "dark";

type Rgb = [number, number, number];

export const MIN_TEXT_CONTRAST = 4.5;
export const MIN_PRIMARY_CONTRAST = 3;

const WHITE: Rgb = [255, 255, 255];
const BLACK: Rgb = [0, 0, 0];
const MID_LUMINANCE = 0.179;

export const OVERALL_STATUS_LABELS: Record<OverallStatus, string> = {
  operational: "Working",
  degraded: "Degraded",
  partial_outage: "Partial outage",
  major_outage: "Major outage",
  incident: "Incident open",
  maintenance: "Maintenance",
  paused: "Not monitored",
};

export const OVERALL_STATUS_TONE: Record<OverallStatus, Tone> = {
  operational: "up",
  degraded: "degraded",
  partial_outage: "down",
  major_outage: "down",
  incident: "degraded",
  maintenance: "info",
  paused: "paused",
};

function parseHex(color: string): Rgb | null {
  const match = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(color.trim());
  if (!match) return null;
  const hex = match[1].length === 3 ? [...match[1]].map((char) => char + char).join("") : match[1];
  return [0, 2, 4].map((start) => parseInt(hex.slice(start, start + 2), 16)) as Rgb;
}

function toHex(rgb: Rgb) {
  return `#${rgb.map((value) => Math.round(value).toString(16).padStart(2, "0")).join("")}`.toUpperCase();
}

function channelLuminance(value: number) {
  const srgb = value / 255;
  return srgb <= 0.03928 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
}

function luminance([red, green, blue]: Rgb) {
  return 0.2126 * channelLuminance(red) + 0.7152 * channelLuminance(green) + 0.0722 * channelLuminance(blue);
}

function ratio(a: Rgb, b: Rgb) {
  const [lighter, darker] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (lighter + 0.05) / (darker + 0.05);
}

function mix(from: Rgb, to: Rgb, amount: number): Rgb {
  return from.map((value, index) => value + (to[index] - value) * amount) as Rgb;
}

export function isHexColor(color: string) {
  return parseHex(color) !== null;
}

export function isDarkColor(color: string) {
  const rgb = parseHex(color);
  return rgb !== null && luminance(rgb) < MID_LUMINANCE;
}

export function contrastRatio(a: string, b: string) {
  const first = parseHex(a);
  const second = parseHex(b);
  return first && second ? ratio(first, second) : 1;
}

export function suggestReadable(color: string, background: string, minRatio = MIN_TEXT_CONTRAST) {
  const rgb = parseHex(color) ?? BLACK;
  const backdrop = parseHex(background) ?? WHITE;
  if (ratio(rgb, backdrop) >= minRatio) return toHex(rgb);
  const target = luminance(backdrop) > MID_LUMINANCE ? BLACK : WHITE;
  for (let step = 1; step <= 20; step++) {
    const candidate = mix(rgb, target, step / 20);
    if (ratio(candidate, backdrop) >= minRatio) return toHex(candidate);
  }
  return toHex(target);
}

export function resolveScheme(mode: StatusTheme["mode"], prefersDark = false): ColorScheme {
  if (mode === "auto") return prefersDark ? "dark" : "light";
  return mode;
}

export function readableOn(color: string) {
  return contrastRatio(color, "#FFFFFF") >= contrastRatio(color, "#000000") ? "#FFFFFF" : "#000000";
}

function blend(from: string, to: string, amount: number) {
  return toHex(mix(parseHex(from)!, parseHex(to)!, amount));
}

const STATUS_COLORS = ["up", "down", "degraded", "paused", "maintenance"] as const;

export function resolveStatusTheme(theme: StatusTheme, prefersDark = false) {
  const scheme = resolveScheme(theme.mode, prefersDark);
  const defaults = palettes[scheme];
  const fitsScheme = isHexColor(theme.background) && isDarkColor(theme.background) === (scheme === "dark");
  const background = fitsScheme ? theme.background : defaults.canvas;
  const text = fitsScheme && contrastRatio(theme.text, background) >= MIN_TEXT_CONTRAST ? theme.text : defaults.ink;
  const primary = contrastRatio(theme.primary, background) >= MIN_PRIMARY_CONTRAST ? theme.primary : defaults.accent;
  const link = suggestReadable(primary, background);
  const statusColors = Object.fromEntries(
    STATUS_COLORS.map((key) => [key, suggestReadable(defaults[key], background)]),
  ) as Pick<Palette, (typeof STATUS_COLORS)[number]>;

  const palette: Palette = {
    ...defaults,
    ...statusColors,
    canvas: background,
    card: background,
    panel: blend(background, text, 0.02),
    hover: blend(background, text, 0.05),
    line: blend(background, text, 0.14),
    lineStrong: blend(background, text, 0.3),
    ink: text,
    muted: suggestReadable(blend(background, text, 0.7), background),
    subtle: suggestReadable(blend(background, text, 0.6), background),
    faint: blend(background, text, 0.4),
    accent: link,
    accentHover: link,
    accentSoft: blend(background, link, 0.1),
  };

  return { scheme, palette, primary, primaryHover: blend(primary, text, 0.12), onPrimary: readableOn(primary) };
}

export function themeVariables(palette: Palette) {
  const softColors = STATUS_COLORS.map((key) => [`--${key}-soft`, blend(palette.canvas, palette[key], 0.12)]);
  return {
    "--canvas": palette.canvas,
    "--panel": palette.panel,
    "--card": palette.card,
    "--hover": palette.hover,
    "--line": palette.line,
    "--line-strong": palette.lineStrong,
    "--ink": palette.ink,
    "--muted": palette.muted,
    "--subtle": palette.subtle,
    "--faint": palette.faint,
    "--accent": palette.accent,
    "--accent-hover": palette.accentHover,
    "--accent-soft": palette.accentSoft,
    ...Object.fromEntries(STATUS_COLORS.map((key) => [`--${key}`, palette[key]])),
    ...Object.fromEntries(softColors),
  } as CSSProperties;
}
