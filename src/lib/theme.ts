import type { Category } from "./useMomentNotes";

export type Theme = { bg: string; fg: string };

/** One flat colour per category. The whole screen takes it on. */
export const THEMES: Record<Category, Theme> = {
  Preparation: { bg: "#e4ff3f", fg: "#0d0d0d" },
  Teamwork: { bg: "#2f3bff", fg: "#f1eee6" },
  Building: { bg: "#ff5b24", fg: "#0d0d0d" },
  Pitching: { bg: "#ffa9d9", fg: "#0d0d0d" },
  Mindset: { bg: "#0f5c4b", fg: "#e4ff3f" },
};
export const UNFILED: Theme = { bg: "#f1eee6", fg: "#0d0d0d" };
export const DARK: Theme = { bg: "#0d0d0d", fg: "#f1eee6" };

export const themeFor = (c: Category | null) => (c ? THEMES[c] : UNFILED);
export const pad = (n: number) => String(Math.max(0, n)).padStart(3, "0");

/** Short notes get huge, wide type. Long ones get smaller, narrower type, so every note fills the screen. */
export function sizeFor(length: number) {
  if (length <= 50) return { fontSize: "clamp(2.75rem, 10vw, 10.5rem)", wdth: 125, lineHeight: 0.9, maxWidth: "13ch" };
  if (length <= 110) return { fontSize: "clamp(2.25rem, 6.8vw, 7.25rem)", wdth: 112, lineHeight: 0.93, maxWidth: "17ch" };
  if (length <= 220) return { fontSize: "clamp(1.85rem, 4.7vw, 5rem)", wdth: 96, lineHeight: 0.98, maxWidth: "23ch" };
  return { fontSize: "clamp(1.5rem, 3.4vw, 3.6rem)", wdth: 80, lineHeight: 1.02, maxWidth: "30ch" };
}
