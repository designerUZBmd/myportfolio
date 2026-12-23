import type { GalleryMedia } from "@/types/database";

export interface Cover {
  /** Gorizontal ekran uchun */
  wide: string;
  /** Telefon uchun tik kadr, bo'lmasa wide ishlatiladi */
  tall?: string;
  /** Loyihaga o'tishdagi halqa rangi, RGB 0..1 */
  accent?: [number, number, number];
  /** Saytning o'z uslubida tayyorlangan muqova: ekranlar kadrning yuqori qismida turadi */
  designed: boolean;
}

interface Design {
  wide: string;
  tall: string;
  accent: [number, number, number];
  /** Shu muqova o'rnini bosgan eski Cloudinary rasmi */
  replaces: string;
}

const channel = (hex: string, at: number) => parseInt(hex.slice(at, at + 2), 16) / 255;

const design = (slug: string, accent: string, replaces: string): Design => ({
  wide: `/covers/${slug}.webp`,
  tall: `/covers/${slug}-tall.webp`,
  accent: [channel(accent, 1), channel(accent, 3), channel(accent, 5)],
  replaces,
});

const DESIGNS: Record<string, Design> = {
  workspace: design("workspace", "#ffb13d", "ztu4quuycc6e4t29bk4y"),
  "motion-eld": design("motion-eld", "#0f1b3d", "zfrg2qjat5dqubvaxmgw"),
  kervanyol: design("kervanyol", "#f4502f", "sqliiahxkuo8hxq1wl8b"),
  "nrg-park": design("nrg-park", "#7bf07d", "uafiwm44lx0r2winwl0r"),
  imperial: design("imperial", "#ffb982", "zyvnmaz4o7m65scet7db"),
  "ntp-freight": design("ntp-freight", "#57e3cf", "kpqlrg4xm5bzg5mdaevm"),
};

/** Admin paneldagi "telefon uchun muqova" galereya ichida shu belgi bilan saqlanadi */
export const phoneCoverOf = (gallery?: GalleryMedia[] | null): string | undefined =>
  gallery?.find((media) => media.role === "phone-cover")?.url;

export const withPhoneCover = (gallery: GalleryMedia[], url: string): GalleryMedia[] =>
  url.trim() ? [...gallery, { type: "image", url: url.trim(), role: "phone-cover" }] : gallery;

/**
 * Admin paneldagi rasm ustun turadi. Bazada hali eski rasm turgan bo'lsa,
 * uning o'rniga saytning uslubida tayyorlangan muqova chiqadi.
 */
export function coverOf(slug: string, url?: string | null, phone?: string): Cover {
  const own = DESIGNS[slug];
  const designed = Boolean(own && (!url || url === own.wide || url.includes(own.replaces)));
  return {
    wide: designed ? own.wide : url || "/images/process1.jpg",
    tall: phone || (designed ? own.tall : undefined),
    accent: own?.accent,
    designed,
  };
}

/** Muqova rangi va uning ustidagi matn rangi. Rangi yo'q loyiha moviy fonda chiqadi. */
export function toneOf({ accent }: Cover): { background: string; theme: "light" | "dark" } {
  if (!accent) return { background: "#82d9ff", theme: "light" };
  const [r, g, b] = accent;
  return {
    background: `rgb(${accent.map((v) => Math.round(v * 255)).join(" ")})`,
    theme: 0.299 * r + 0.587 * g + 0.114 * b > 0.4 ? "light" : "dark",
  };
}
