"use client";

import { useEffect, RefObject } from "react";
import gsap from "gsap";

export interface SceneFrame {
  /** Bo'lim ekranga kirgandan chiqquncha: 0..1 */
  progress: number;
  /** Bo'lim tepasi ekran tepasiga yetgandan pasti yetguncha: 0..1 (sticky uchun) */
  pinned: number;
  time: number;
  rect: DOMRect;
}

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/** Bo'lim ekranda bo'lgandagina har kadrda chaqiriladi. */
export function useScene(ref: RefObject<HTMLElement | null>, draw: (f: SceneFrame, el: HTMLElement) => void) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let visible = false;
    const observer = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting), {
      rootMargin: "10% 0px",
    });
    observer.observe(el);
    const tick = (time: number) => {
      if (!visible) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      draw(
        {
          progress: clamp((vh - rect.top) / (vh + rect.height)),
          pinned: clamp(-rect.top / Math.max(1, rect.height - vh)),
          time,
          rect,
        },
        el
      );
    };
    gsap.ticker.add(tick);
    return () => {
      observer.disconnect();
      gsap.ticker.remove(tick);
    };
    // draw barqaror funksiya: komponentdan tashqarida e'lon qilinadi
  }, [ref, draw]);
}
