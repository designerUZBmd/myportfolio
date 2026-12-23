"use client";

import { useImperativeHandle, useRef, useState } from "react";
import gsap from "gsap";
import { MARK } from "./mark";
import "./loader.css";

/** Ko'zning katta yarim o'qi, viewBox birligida (100 = ekranning kichik tomoni) */
const RX = 36;
const RATIO = MARK.eye.ry / MARK.eye.rx;
const TILT = (MARK.eye.angle * 180) / Math.PI;
const PUPIL = RX * RATIO * 0.62;
/** Yumuq ko'z: ingichka chiziq */
const SLIT = 0.018;
/** Keshdan darhol yuklansa ham ko'z ochilishi ko'rinib tursin, soniya */
const SHORTEST = 1.5;

export interface LoaderHandle {
  /** Haqiqiy yuklanish ulushi, 0..1 */
  progress: (value: number) => void;
  /** Ko'z butun ekranga ochiladi. Sahifa ochilishi mumkin bo'lganda hal bo'ladi */
  finish: () => Promise<void>;
}

// Sayt ichida bosh sahifaga qaytganda loader takrorlanmaydi
let played = false;

/** Birinchi kirish ekrani: logotipdagi ko'z yuklangan sari ochiladi, keyin butun ekranni egallaydi */
export default function Loader({ ref }: { ref: React.Ref<LoaderHandle> }) {
  const root = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(() => !played);

  useImperativeHandle(ref, () => {
    const el = root.current;
    if (!el) return { progress: () => {}, finish: () => Promise.resolve() };

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const count = el.querySelector<HTMLElement>(".loader__count")!;
    const pupil = el.querySelector<SVGElement>(".loader__pupil")!;
    const lids = el.querySelectorAll<SVGElement>("[data-lid]");
    const [flame, paper, sky] = el.querySelectorAll<SVGElement>(".loader__ring");
    const state = { value: 0 };
    const begun = performance.now();

    const show = () => {
      count.textContent = String(Math.round(state.value * 100));
      gsap.set(lids, { attr: { ry: RX * RATIO * Math.max(SLIT, state.value) } });
      gsap.set(pupil, { attr: { r: PUPIL * Math.min(1, state.value * 1.6) } });
    };
    const fill = (value: number, duration: number) =>
      gsap.to(state, { value, duration, ease: "power2.inOut", overwrite: true, onUpdate: show });

    return {
      progress: (value: number) => void fill(value * 0.85, 0.9),
      finish: () =>
        new Promise((resolve) => {
          const leave = () => {
            played = true;
            setShown(false);
          };
          if (still) {
            state.value = 1;
            show();
            resolve();
            gsap.to(el, { autoAlpha: 0, duration: 0.3, onComplete: leave });
            return;
          }
          const { width, height } = el.getBoundingClientRect();
          // Ellipsning kichik yarim o'qi ham ekran burchagigacha yetadigan o'lcham
          const cover = (Math.hypot(width, height) / 2 / Math.max(1, Math.min(width, height))) * 100 * 1.04;
          const wide = { rx: cover / RATIO, ry: cover };
          const spent = (performance.now() - begun) / 1000;
          const grow = { attr: wide, duration: 1.05, ease: "power4.in" };
          fill(1, Math.max(0.5, SHORTEST - spent)).then(() => {
            gsap
              .timeline({ onComplete: leave })
              .to(lids, { attr: { ry: RX * RATIO * SLIT }, duration: 0.11, ease: "power2.in" })
              .to(lids, { attr: { ry: RX * RATIO }, duration: 0.34, ease: "power3.out" })
              .set(flame, { autoAlpha: 1 })
              .to(count, { yPercent: 110, duration: 0.5, ease: "power3.in" }, "<")
              .to(pupil, { attr: { r: 0 }, duration: 0.45, ease: "power3.in" }, "<")
              .to(flame, grow, "<")
              .to(paper, grow, "<0.1")
              // Oxirgi halqa bosh sahifa foni bilan bir rangda, o'tish sezilmaydi
              .to(sky, grow, "<0.1")
              .call(() => resolve());
          });
        }),
    };
  }, []);

  if (!shown) return null;
  return (
    <div ref={root} className="loader" role="status" data-lenis-prevent="">
      <span className="sr-only">Sahifa yuklanmoqda</span>
      <svg viewBox="-50 -50 100 100" aria-hidden="true">
        <defs>
          <clipPath id="loader-eye">
            <ellipse data-lid="" rx={RX} ry={RX * RATIO * SLIT} />
          </clipPath>
        </defs>
        <g transform={`rotate(${TILT})`}>
          <ellipse className="loader__ring loader__ring--flame" rx={RX} ry={RX * RATIO} />
          <ellipse className="loader__ring loader__ring--paper" data-lid="" rx={RX} ry={RX * RATIO * SLIT} />
          <g clipPath="url(#loader-eye)">
            <circle className="loader__pupil" r={0} />
          </g>
          <ellipse className="loader__ring loader__ring--sky" rx={0} ry={0} />
        </g>
      </svg>
      <span className="loader__line" aria-hidden="true">
        <span className="loader__count">0</span>
      </span>
      <noscript>
        <style>{".loader{display:none}html{overflow:auto!important}"}</style>
      </noscript>
    </div>
  );
}
