import type { EyeShape } from "./eyeClip";

/** Loyiha boshidagi va "keyingi loyiha"dagi ko'zning yopiq holati */
export const caseEye = (width: number, height: number): EyeShape =>
  width > height
    ? { from: Math.min(width * 0.2, height * 0.38), at: [0.76, 0.38] }
    : { from: width * 0.4, at: [0.5, 0.36] };

/** Nom bir qatorga sig'adigan shrift o'lchami, vw. O'rtacha harf eni 0.56em */
export const titleSize = (title: string) => Math.min(24, 92 / (title.length * 0.56)).toFixed(2);
