/**
 * Cloudinary rasmlarini kerakli kenglikda va zamonaviy formatda so'raydi.
 * Boshqa manbalar (public/, Supabase) o'zgarishsiz qaytadi.
 */
export function sizedImage(url: string, width: number): string {
  if (!url.includes("res.cloudinary.com")) return url;
  return url.replace(/\/upload\/(?=v\d+\/)/, `/upload/f_auto,q_auto,c_limit,w_${width}/`);
}

export function sizedSrcSet(url: string, widths: number[]): string | undefined {
  // public/cases ichidagi rasmlar ikki o'lchamda tayyorlangan
  if (url.startsWith("/cases/")) return `${url.replace(/\.webp$/, "-1120.webp")} 1120w, ${url} 2240w`;
  if (!url.includes("res.cloudinary.com")) return undefined;
  return widths.map((w) => `${sizedImage(url, w)} ${w}w`).join(", ");
}
