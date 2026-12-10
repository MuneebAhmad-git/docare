export const ACCENTS = [
  { id: "violet", label: "Violet", color: "#8b5cf6" },
  { id: "indigo", label: "Indigo", color: "#6366f1" },
  { id: "blue", label: "Blue", color: "#3b82f6" },
  { id: "emerald", label: "Emerald", color: "#10b981" },
  { id: "cyan", label: "Cyan", color: "#06b6d4" },
  { id: "amber", label: "Amber", color: "#f59e0b" },
  { id: "fuchsia", label: "Fuchsia", color: "#d946ef" },
  { id: "teal", label: "Teal", color: "#14b8a6" },
  { id: "rose", label: "Rose", color: "#f43f5e" },
  { id: "orange", label: "Orange", color: "#f97316" },
  { id: "pink", label: "Pink", color: "#ec4899" },
];

export const BACKGROUNDS = [
  { id: "mint", label: "Mint", from: "#e8f5ee", to: "#dcebe1" },
  { id: "sky", label: "Sky", from: "#e6f1fb", to: "#d5e6f5" },
  { id: "cream", label: "Cream", from: "#fbf5e9", to: "#f1e8d3" },
  { id: "lavender", label: "Lavender", from: "#f0ecfb", to: "#e2dcf5" },
  { id: "peach", label: "Peach", from: "#fdeee6", to: "#f8dccd" },
];

export const VIBES = [
  { id: "soft", label: "Soft", hint: "Calm pastel colours" },
  { id: "vivid", label: "Vivid", hint: "Brighter colours and gentle motion" },
  { id: "bold", label: "Bold", hint: "Strong, saturated colours" },
];

export type Theme = { accent: string; bg: string; vibe: string };
export const DEFAULT_THEME: Theme = { accent: "violet", bg: "mint", vibe: "soft" };
export const THEME_KEY = "docare-theme";

const pick = (list: { id: string }[], v: unknown, fallback: string) =>
  typeof v === "string" && list.some((x) => x.id === v) ? v : fallback;

// Only known values are ever applied, whatever is stored.
export function sanitizeTheme(x: unknown): Theme {
  const o = (x && typeof x === "object" ? x : {}) as Record<string, unknown>;
  return {
    accent: pick(ACCENTS, o.accent, DEFAULT_THEME.accent),
    bg: pick(BACKGROUNDS, o.bg, DEFAULT_THEME.bg),
    vibe: pick(VIBES, o.vibe, DEFAULT_THEME.vibe),
  };
}

export function applyTheme(t: Theme) {
  const el = document.documentElement;
  el.dataset.accent = t.accent;
  el.dataset.bg = t.bg;
  el.dataset.vibe = t.vibe;
}

export function readLocalTheme(): Theme {
  try {
    return sanitizeTheme(JSON.parse(localStorage.getItem(THEME_KEY) || "null"));
  } catch {
    return DEFAULT_THEME;
  }
}