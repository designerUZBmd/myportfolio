"use client";

import { useRef, type CSSProperties } from "react";
import { sizedImage, sizedSrcSet } from "@/lib/imageUrl";
import { useScene, SceneFrame } from "./useScene";
import type { HomeDirection } from "./types";

const O = "M185.641 0C216.27 0 242.968 4.352 265.733 13.056C288.912 21.345 308.159 32.743 323.474 47.25C339.202 61.756 350.999 78.75 358.863 98.23C366.728 117.71 370.66 138.641 370.66 161.023C370.66 183.404 366.728 204.335 358.863 223.815C350.999 243.295 339.202 260.289 323.474 274.795C308.159 289.302 288.912 300.907 265.733 309.611C242.968 317.9 216.27 322.045 185.641 322.045C155.011 322.045 128.107 317.9 104.928 309.611C81.749 300.907 62.295 289.302 46.566 274.795C31.251 260.289 19.662 243.295 11.797 223.815C3.933 204.335 0 183.404 0 161.023C0 138.641 3.933 117.71 11.797 98.23C19.662 78.75 31.251 61.756 46.566 47.25C62.295 32.743 81.749 21.345 104.928 13.056C128.107 4.352 155.011 0 185.641 0Z";
const V = "M370.66 0L224.76 309.61H145.91L0 0H85.68L185.64 212L284.98 0H370.66Z";

/**
 * O ortidagi izlar: har bir iz tashqi va ichki ellipsdan iborat, eng uzog'i birinchi chiziladi.
 * Juftlik: yig'ilgan va cho'zilgan holatdagi siljish.
 */
const TRAIL: [number, number][] = (() => {
  const edges: [number, number][] = [];
  let near = 0;
  let far = 0;
  [30, 24, 18, 12, 7].forEach((width, i) => {
    const gap = 9 + 2.5 * i;
    near += gap * 0.62;
    far += gap;
    edges.unshift([near, far]);
    near += width * 0.5;
    far += width;
    edges.unshift([near, far]);
  });
  return edges;
})();

/** Belgilar faqat logotip bo'laklaridan yig'ilgan: O, V va pastki chiziq */
function Glyph({ kind }: { kind: number }) {
  switch (kind % 4) {
    case 0: // ko'z: mahsulotga foydalanuvchi nigohi bilan qarash
      return (
        <svg viewBox="0 0 371 322" aria-hidden="true">
          <path d={O} fill="currentColor" />
          <g className="glyph__look">
            <ellipse cx="185" cy="161" rx="138.6" ry="82.4" transform="rotate(45 185 161)" className="glyph__hole" />
            <circle cx="185" cy="161" r="44" fill="currentColor" />
          </g>
        </svg>
      );
    case 1: // < / >: ikkita V va chiziq
      return (
        <svg viewBox="0 0 760 322" aria-hidden="true">
          <path d={V} fill="currentColor" transform="translate(309.6 -24) rotate(90)" className="glyph__left" />
          <path d={V} fill="currentColor" transform="translate(450.4 346) rotate(-90)" className="glyph__right" />
          <path d="M335 322L372 0H434L397 322Z" fill="currentColor" />
        </svg>
      );
    case 2: // harakatdagi O: ortida uzoqlashgan sari yupqalashadigan izlar, hajm va harakat
      return (
        <svg viewBox="0 0 423 300" aria-hidden="true">
          {TRAIL.map(([near, far], i) => (
            <ellipse
              key={i}
              cx="115"
              cy="150"
              rx="115"
              ry="150"
              fill={i % 2 ? undefined : "currentColor"}
              className={i % 2 ? "glyph__trail glyph__hole" : "glyph__trail"}
              style={{ "--near": `${near}px`, "--far": `${far}px` } as CSSProperties}
            />
          ))}
          <ellipse cx="115" cy="150" rx="115" ry="150" fill="currentColor" />
          <ellipse rx="138.6" ry="82.4" transform="translate(115 150) scale(0.62 0.93) rotate(45)" className="glyph__hole" />
        </svg>
      );
    default: // to'liq belgi
      return (
        <svg viewBox="0 0 732 407" aria-hidden="true">
          <path d={O} fill="currentColor" />
          <ellipse cx="185" cy="161" rx="138.6" ry="82.4" transform="rotate(45 185 161)" className="glyph__hole" />
          <path d={V} fill="currentColor" transform="translate(361 9.3)" />
          <path d="M0 407V344.8H716V407Z" fill="currentColor" className="glyph__bar" />
        </svg>
      );
  }
}

function draw(_: SceneFrame, el: HTMLElement) {
  const vh = window.innerHeight;
  const cards = el.querySelectorAll<HTMLElement>(".direction");
  cards.forEach((card, i) => {
    const next = cards[i + 1];
    const covered = next ? Math.min(1, Math.max(0, 1 - next.getBoundingClientRect().top / vh)) : 0;
    const enter = Math.min(1, Math.max(0, 1 - card.getBoundingClientRect().top / vh));
    card.style.setProperty("--covered", covered.toFixed(4));
    card.style.setProperty("--pan", Math.min(1, enter * 0.35 + covered * 0.65).toFixed(4));
    card.style.setProperty("--tilt", (1 - enter).toFixed(4));
  });
}

export default function HomeDirections({ items }: { items: HomeDirection[] }) {
  const root = useRef<HTMLElement>(null);
  useScene(root, draw);

  return (
    <section ref={root} className="directions">
      {items.map((item, i) => (
        <div key={item.id} className="direction" data-tone={i % 4} data-nav-theme={i % 4 === 1 || i % 4 === 3 ? "dark" : "light"}>
          <article className="direction__card">
            <div className="direction__glyph">
              <Glyph kind={i} />
            </div>
            <div className="direction__copy">
              <h2>{item.title}</h2>
              <p>{item.description}</p>
            </div>
            <div className="direction__window">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={sizedImage(item.image, 1200)}
                srcSet={sizedSrcSet(item.image, [700, 1200, 1800])}
                sizes="(max-width: 992px) 92vw, 46vw"
                alt=""
                loading="lazy"
                decoding="async"
              />
            </div>
          </article>
        </div>
      ))}
    </section>
  );
}
