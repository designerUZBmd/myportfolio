"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { WORDMARK } from "@/components/home/wordmark";

const LETTER = WORDMARK[0];
const CENTER = { x: LETTER.eye ?? 6.742, y: 10.18 };
const ORIGIN = `${CENTER.x} ${CENTER.y}`;
/** Qorachiq ko'zning uzun va qisqa o'qi bo'ylab qancha siljiydi */
const REACH = { long: 2.6, short: 0.95 };

/** Logotipdagi "O": sichqonchani kuzatadi, yozilganda matnga qaraydi, vaqti-vaqti bilan ko'z yumadi */
export default function WatchingEye({ closed = false }: { closed?: boolean }) {
  const svg = useRef<SVGSVGElement>(null);
  const lid = useRef<SVGGElement>(null);
  const shut = useRef(closed);

  useEffect(() => {
    const el = svg.current!;
    const pupil = el.querySelector("[data-pupil]")!;
    const x = gsap.quickTo(pupil, "x", { duration: 0.45, ease: "power3.out" });
    const y = gsap.quickTo(pupil, "y", { duration: 0.45, ease: "power3.out" });

    const lookAt = (px: number, py: number) => {
      const box = el.getBoundingClientRect();
      const dx = px - (box.left + box.width / 2);
      const dy = py - (box.top + box.height / 2);
      const pull = Math.min(1, Math.hypot(dx, dy) / (box.width * 0.6));
      // Ko'z 45 gradusga burilgan, shuning uchun yo'nalish ham buriladi
      const angle = Math.atan2(dy, dx) - Math.PI / 4;
      x(Math.cos(angle) * pull * REACH.long);
      y(Math.sin(angle) * pull * REACH.short);
    };
    const onMove = (e: PointerEvent) => lookAt(e.clientX, e.clientY);
    const onType = (e: Event) => {
      const field = e.target;
      if (!(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement)) return;
      const box = field.getBoundingClientRect();
      const size = parseFloat(getComputedStyle(field).fontSize);
      const written = (field.value.length * size * 0.5) % Math.max(1, box.width);
      lookAt(box.left + written, box.top + box.height / 2);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("input", onType);
    document.addEventListener("focusin", onType);
    const blink = setInterval(() => {
      if (document.hidden || shut.current) return;
      gsap.to(lid.current, { scaleY: 0.04, duration: 0.1, yoyo: true, repeat: 1, svgOrigin: ORIGIN });
    }, 3600);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("input", onType);
      document.removeEventListener("focusin", onType);
      clearInterval(blink);
    };
  }, []);

  useEffect(() => {
    shut.current = closed;
    gsap.to(lid.current, {
      scaleY: closed ? 0.06 : 1,
      duration: 0.5,
      ease: "power3.inOut",
      overwrite: true,
      svgOrigin: ORIGIN,
    });
  }, [closed]);

  return (
    <svg ref={svg} className="watching-eye" viewBox="0 4.3 13.5 11.75" aria-hidden="true">
      <defs>
        <clipPath id="eye-hole">
          <ellipse cx={CENTER.x} cy={CENTER.y} rx="5.03" ry="3" />
        </clipPath>
      </defs>
      <path d={LETTER.d} fill="currentColor" />
      <g transform={`rotate(45 ${ORIGIN})`}>
        <g ref={lid}>
          <g clipPath="url(#eye-hole)">
            <rect x="0" y="4" width="14" height="12" fill="#fff" />
            <circle data-pupil="" cx={CENTER.x} cy={CENTER.y} r="1.75" className="watching-eye__pupil" />
          </g>
        </g>
      </g>
    </svg>
  );
}
