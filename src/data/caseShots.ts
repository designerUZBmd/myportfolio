export interface CaseShot {
  src: string;
  srcSet: string;
  alt: string;
}

const shot = (slug: string, name: string, alt: string): CaseShot => {
  const path = `/cases/${slug}/${name}`;
  return { src: `${path}.webp`, srcSet: `${path}-1120.webp 1120w, ${path}.webp 2240w`, alt };
};

/**
 * Saytning o'z uslubida tayyorlangan loyiha rasmlari, slug bo'yicha.
 * Loyiha sahifasida admin paneldagi galereyadan oldin chiqadi.
 */
const SHOTS: Record<string, CaseShot[]> = {
  "motion-eld": [
    shot("motion-eld", "devices", "Motion ELD haydovchi ilovasi planshet va telefonda"),
    shot("motion-eld", "laptop", "Motion ELD web panelidagi Logs sahifasi noutbukda"),
    shot("motion-eld", "phones", "Motion ELD ilovasining bosh ekrani va menyusi telefonda"),
    shot("motion-eld", "close-up", "Planshetdagi ish vaqti grafigi yaqindan"),
  ],
};

export const shotsOf = (slug: string): CaseShot[] => SHOTS[slug] ?? [];
