/** Bosh sahifadagi loyihalar soni, qolganlari Portfolio sahifasida */
export const HOME_LIMIT = 4;

/** Adminda hech narsa belgilanmaganda bosh sahifada chiqmaydigan loyiha va uning o'rnidagisi */
const HIDDEN = "kervanyol";
const INSTEAD = "imperial";

interface Candidate {
  slug: string;
  is_featured?: boolean | null;
}

/**
 * Yangisidan eskisiga tartiblangan ro'yxatdan bosh sahifa uchun loyihalarni tanlaydi.
 * Adminda "Bosh sahifada" deb belgilanganlar bo'lsa, faqat o'shalar chiqadi.
 */
export function homeSlugs(cases: Candidate[]): string[] {
  const marked = cases.filter((item) => item.is_featured).map((item) => item.slug);
  if (marked.length > 0) return marked.slice(0, HOME_LIMIT);

  const slugs = cases.map((item) => item.slug);
  if (!slugs.includes(INSTEAD)) return slugs.filter((slug) => slug !== HIDDEN).slice(0, HOME_LIMIT);
  const swapped = slugs.map((slug) => (slug === HIDDEN ? INSTEAD : slug));
  return [...new Set(swapped)].slice(0, HOME_LIMIT);
}
