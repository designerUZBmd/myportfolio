import type { HomeProject } from "@/components/home/types";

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
 * Bosh sahifa uchun bitta 3D sahnada render qilingan muqovalar, loyiha slug'i bo'yicha.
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

export const coverOf = (project: HomeProject): Cover | undefined =>
  COVERS[project.href.split("/").pop() ?? ""];
