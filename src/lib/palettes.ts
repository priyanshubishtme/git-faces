import type { AccentId, PaletteId } from "./types.ts";
import { ACCENT_TOKENS } from "./types.ts";

export type ResolvedTheme = {
  bg: string;
  bgAlt: string;
  surface: string;
  border: string;
  ink: string;
  inkSoft: string;
  inkMute: string;
  accent: string;
  accentSoft: string;
  add: string;
  heat: [string, string, string, string, string];
  isDark: boolean;
};

const PALETTES: Record<PaletteId, Omit<ResolvedTheme, "accent" | "accentSoft">> = {
  dark: {
    bg: "#0F1115",
    bgAlt: "#161A22",
    surface: "#1B2029",
    border: "#2B3240",
    ink: "#F4F6FA",
    inkSoft: "#C5CBD8",
    inkMute: "#848DA0",
    add: "#3FB950",
    heat: ["#1E2430", "#1E4629", "#286D3A", "#33964B", "#4ED06B"],
    isDark: true,
  },
  light: {
    bg: "#FFFFFF",
    bgAlt: "#F6F8FA",
    surface: "#F2F4F7",
    border: "#D8DEE6",
    ink: "#0D1117",
    inkSoft: "#3A424D",
    inkMute: "#6B7280",
    add: "#2DA44E",
    heat: ["#EBEDF0", "#9BE9A8", "#40C463", "#30A14E", "#216E39"],
    isDark: false,
  },
  terminal: {
    bg: "#090D0A",
    bgAlt: "#0F1611",
    surface: "#121C15",
    border: "#233C29",
    ink: "#D9FFE1",
    inkSoft: "#8FD49E",
    inkMute: "#548A62",
    add: "#39FF6F",
    heat: ["#121D15", "#194326", "#236B39", "#2DA652", "#4CFF7F"],
    isDark: true,
  },
  jewel: {
    bg: "#100D1B",
    bgAlt: "#19132B",
    surface: "#221A3A",
    border: "#382B5E",
    ink: "#F8F5FF",
    inkSoft: "#CEC2EE",
    inkMute: "#8E80BA",
    add: "#32D296",
    heat: ["#1E1833", "#3A2766", "#5E39A1", "#8C54DF", "#C292FF"],
    isDark: true,
  },
  warm: {
    bg: "#FBF6EC",
    bgAlt: "#F3EBDC",
    surface: "#EFE6D2",
    border: "#DDD2C3",
    ink: "#0A0A0A",
    inkSoft: "#3A352E",
    inkMute: "#6F685F",
    add: "#2F8F4E",
    heat: ["#E7DEC9", "#C5D7B2", "#7EB476", "#3E9254", "#1F6B36"],
    isDark: false,
  },
};

export function resolveAccentHex(accent: AccentId | string | undefined): string {
  const found = ACCENT_TOKENS.find((t) => t.id === accent);
  if (found) return found.hex;
  if (accent && /^#[0-9a-fA-F]{6}$/.test(accent)) return accent;
  return "#C4572B";
}

export function resolveTheme(
  palette: PaletteId | string | undefined,
  accent: AccentId | string | undefined,
): ResolvedTheme {
  const key = (palette && Object.hasOwn(PALETTES,palette) ? palette : "dark") as PaletteId;
  const base = PALETTES[key];
  const accentHex = resolveAccentHex(accent);
  return {
    ...base,
    accent: accentHex,
    accentSoft: `${accentHex}29`,
  };
}
