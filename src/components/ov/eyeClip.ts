import { MARK } from "@/components/home/mark";

const POINTS = 48;
const RATIO = MARK.eye.ry / MARK.eye.rx;

export interface EyeShape {
  /** Yopiq holatdagi yarim o'q, px */
  from: number;
  /** Yopiq holatdagi markaz, 0..1. Ochilganda kadr o'rtasiga ko'chadi */
  at?: [number, number];
}

/** Logotip "ko'zi" shaklidagi clip-path. t = 0 kichik qiya ko'z, t = 1 butun to'rtburchak. */
export function eyeClip(width: number, height: number, t: number, { from, at = [0.5, 0.5] }: EyeShape): string {
  if (t >= 1) return "none";
  const to = (Math.hypot(width, height) / 2 / RATIO) * 1.02;
  const rx = from * Math.pow(to / from, t);
  const cx = width * (at[0] + (0.5 - at[0]) * t);
  const cy = height * (at[1] + (0.5 - at[1]) * t);
  const cos = Math.cos(MARK.eye.angle);
  const sin = Math.sin(MARK.eye.angle);
  const points = Array.from({ length: POINTS }, (_, i) => {
    const a = (i / POINTS) * Math.PI * 2;
    const x = Math.cos(a) * rx;
    const y = Math.sin(a) * rx * RATIO;
    return `${(cx + x * cos - y * sin).toFixed(1)}px ${(cy + x * sin + y * cos).toFixed(1)}px`;
  });
  return `polygon(${points.join(",")})`;
}
