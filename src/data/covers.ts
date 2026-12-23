export interface Cover {
  /** Gorizontal ekran uchun */
  wide: string;
  /** Telefon uchun, tik kadr */
  tall: string;
  /** Loyihaga o'tishdagi halqa rangi, RGB 0..1 */
  accent: [number, number, number];
}

const rgb = (hex: string): Cover["accent"] => [
  parseInt(hex.slice(1, 3), 16) / 255,
  parseInt(hex.slice(3, 5), 16) / 255,
  parseInt(hex.slice(5, 7), 16) / 255,
];

const cover = (slug: string, accent: string): Cover => ({
  wide: `/covers/${slug}.webp`,
  tall: `/covers/${slug}-tall.webp`,
  accent: rgb(accent),
});

/**
 * Bitta 3D sahnada render qilingan muqovalar, loyiha slug'i bo'yicha.
 * Ro'yxatda yo'q loyiha o'zining admin paneldagi rasmi bilan chiqadi.
 */
const COVERS: Record<string, Cover> = {
  workspace: cover("workspace", "#ffb13d"),
  "motion-eld": cover("motion-eld", "#0f1b3d"),
  kervanyol: cover("kervanyol", "#f4502f"),
  "nrg-park": cover("nrg-park", "#7bf07d"),
  imperial: cover("imperial", "#ffb982"),
  "ntp-freight": cover("ntp-freight", "#57e3cf"),
};

export const coverOf = (project: { href: string }): Cover | undefined =>
  COVERS[project.href.split("/").pop() ?? ""];

/** Muqova rangi va uning ustidagi matn rangi. Muqovasi yo'q loyiha moviy fonda chiqadi. */
export function toneOf(cover: Cover | undefined): { background: string; theme: "light" | "dark" } {
  if (!cover) return { background: "#82d9ff", theme: "light" };
  const [r, g, b] = cover.accent;
  return {
    background: `rgb(${cover.accent.map((v) => Math.round(v * 255)).join(" ")})`,
    theme: 0.299 * r + 0.587 * g + 0.114 * b > 0.4 ? "light" : "dark",
  };
}
