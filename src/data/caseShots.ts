import type { GalleryMedia } from "@/types/database";

interface ShotSet {
  shots: GalleryMedia[];
  /** Rasmlar tayyorlangan paytda bazada turgan galereyaning birinchi fayli */
  before: string;
}

const shot = (slug: string, name: string, alt: string): GalleryMedia => ({
  type: "image",
  url: `/cases/${slug}/${name}.webp`,
  alt,
});

/** Saytning o'z uslubida tayyorlangan loyiha rasmlari, slug bo'yicha */
const SETS: Record<string, ShotSet> = {
  imperial: {
    before: "w0fl1bmng7ichhhgqiwx",
    shots: [
      shot("imperial", "apartment", "Planshetdagi Imperial saytidan ko'tarilib chiqqan xonadonning 3D rejasi"),
      shot("imperial", "floors", "Imperial saytining sahifalari bino qavatlaridek ustma-ust turibdi"),
    ],
  },
  workspace: {
    before: "lpzgvxmral4azn9nrglj",
    shots: [
      shot("workspace", "laptop-in-hands", "Qo'lda ushlab turilgan noutbukda Workspace dashboard sahifasi"),
      shot("workspace", "wall", "Zal devoridagi katta ekranda Workspace kalendari"),
      shot("workspace", "task", "Noutbukda Workspace vazifa sahifasi"),
    ],
  },
  "motion-eld": {
    before: "n5jezsvdz1mxb05qmn0o",
    shots: [
      shot("motion-eld", "tablet", "Haydovchi qo'lidagi planshetda Motion ELD ilovasi"),
      shot("motion-eld", "laptop", "Motion ELD web panelidagi Logs sahifasi noutbukda"),
      shot("motion-eld", "phone", "Haydovchi qo'lidagi telefonda Motion ELD ilovasining bosh ekrani"),
      shot("motion-eld", "close-up", "Planshetdagi ish vaqti grafigi yaqindan"),
    ],
  },
};

/**
 * Loyiha sahifasida chiqadigan rasmlar. Galereya admin paneldan hali saqlanmagan
 * bo'lsa, tayyor rasmlar uning boshiga qo'shiladi. Har bir fayl alt bilan qaytadi:
 * admin panel shu ro'yxatni saqlagach alt bazada qoladi va ro'yxat endi o'zgarmaydi.
 */
export function screensOf(slug: string, gallery?: GalleryMedia[] | null): GalleryMedia[] {
  const saved = (gallery ?? []).filter((media) => media.role !== "phone-cover");
  const set = SETS[slug];
  const untouched = set && saved[0]?.url.includes(set.before) && saved.every((media) => media.alt === undefined);
  return [...(untouched ? set.shots : []), ...saved].map((media) => ({ ...media, alt: media.alt ?? "" }));
}
