/** Bosh sahifadagi loyihalar soni, qolganlari Portfolio sahifasida */
export const HOME_LIMIT = 4;

/** Bosh sahifadagi tartib, slug bo'yicha. Ro'yxatda yo'q loyihalar bulardan keyin turadi */
const ORDER = ["motion-eld", "workspace", "imperial", "chacmac"];

const rank = (slug: string) => {
  const at = ORDER.indexOf(slug);
  return at === -1 ? ORDER.length : at;
};

interface Candidate {
  slug: string;
  is_featured?: boolean | null;
}

/**
 * Yangisidan eskisiga tartiblangan ro'yxatdan bosh sahifa uchun loyihalarni tanlaydi.
 * Adminda "Bosh sahifada" deb belgilanganlar bo'lsa, faqat o'shalar chiqadi.
 */
export function homeSlugs(cases: Candidate[]): string[] {
  const marked = cases.filter((item) => item.is_featured);
  return (marked.length > 0 ? marked : cases)
    .map((item) => item.slug)
    .sort((a, b) => rank(a) - rank(b))
    .slice(0, HOME_LIMIT);
}
