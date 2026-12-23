/** Bosh sahifadagi loyihalar soni, qolganlari Portfolio sahifasida */
const LIMIT = 4;

/** Bosh sahifada chiqmaydigan loyiha va uning o'rnida turadigani, slug bo'yicha */
const HIDDEN = "kervanyol";
const INSTEAD = "imperial";

/** Yangisidan eskisiga tartiblangan ro'yxatdan bosh sahifa uchun loyihalarni tanlaydi */
export function homeSlugs(slugs: string[]): string[] {
  if (!slugs.includes(INSTEAD)) return slugs.filter((slug) => slug !== HIDDEN).slice(0, LIMIT);
  const swapped = slugs.map((slug) => (slug === HIDDEN ? INSTEAD : slug));
  return [...new Set(swapped)].slice(0, LIMIT);
}
