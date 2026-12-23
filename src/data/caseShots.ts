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
    shot("motion-eld", "tablet", "Haydovchi qo'lidagi planshetda Motion ELD ilovasi"),
    shot("motion-eld", "laptop", "Motion ELD web panelidagi Logs sahifasi noutbukda"),
    shot("motion-eld", "phone", "Haydovchi qo'lidagi telefonda Motion ELD ilovasining bosh ekrani"),
    shot("motion-eld", "close-up", "Planshetdagi ish vaqti grafigi yaqindan"),
  ],
};

export const shotsOf = (slug: string): CaseShot[] => SHOTS[slug] ?? [];
