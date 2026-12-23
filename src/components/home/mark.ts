/**
 * OV logotipining geometriyasi (viewBox 0 0 732 407 birliklarida).
 * "O" ichidagi qiya ellips butun sahifaning asosiy shakli: ko'z, linza va o'tish.
 */
export const MARK = {
  width: 732,
  /** Harflarning balandligi (pastki chiziqsiz) */
  letterHeight: 322,
  o: { cx: 185.33, cy: 161.02, rx: 185.33, ry: 161.02, power: 2.17 },
  /** "O" ichidagi teshik: 45 gradusga burilgan ellips */
  eye: { rx: 138.6, ry: 82.4, angle: Math.PI / 4 },
  /** V harfi, o'z chap yuqori burchagiga nisbatan; foot - pastki o'ng burchagi */
  v: { x: 361.34, y: 9.31, width: 370.66, height: 309.61, foot: 225.7 },
} as const;
