"use client";

import { useRef } from "react";
import { useScene, SceneFrame } from "@/components/home/useScene";
import { eyeClip } from "./eyeClip";

/** Ramka birinchi ko'ringan vaqt: sahifa boshidagi rasm ham sekin ochilsin */
const born = new WeakMap<HTMLElement, number>();
const OPENING = 1.3;

const smooth = (v: number) => {
  const t = Math.min(1, Math.max(0, v));
  return t * t * (3 - 2 * t);
};

function draw({ rect, time }: SceneFrame, el: HTMLElement) {
  const media = el.firstElementChild as HTMLElement;
  const vh = window.innerHeight;
  if (!born.has(el) && rect.top < vh) born.set(el, time);
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const age = (time - (born.get(el) ?? time)) / OPENING;
  const scrolled = (vh * 0.96 - rect.top) / Math.min(vh * 0.62, rect.height * 0.9);
  const t = still ? 1 : Math.min(smooth(scrolled), smooth(age));
  media.style.clipPath = eyeClip(rect.width, rect.height, t, {
    from: Math.min(rect.width, rect.height) * 0.42,
  });
  const pass = Math.min(1, Math.max(0, (vh - rect.top) / (vh + rect.height)));
  el.style.setProperty("--drift", (1.12 - pass * 0.1).toFixed(4));
}

/** Ekranga kirganda logotip ko'zidan ochiladigan rasm yoki video ramkasi */
export default function EyeReveal({
  children,
  className = "",
  ring,
}: {
  children: React.ReactNode;
  className?: string;
  /** Ko'z atrofidagi rang */
  ring?: string;
}) {
  const root = useRef<HTMLSpanElement>(null);
  useScene(root, draw);
  return (
    <span
      ref={root}
      className={`eye-reveal ${className}`}
      style={ring ? ({ "--ring": ring } as React.CSSProperties) : undefined}
    >
      <span className="eye-reveal__media">{children}</span>
    </span>
  );
}
