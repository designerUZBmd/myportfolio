"use client";

import { useRef } from "react";
import { sizedImage, sizedSrcSet } from "@/lib/imageUrl";
import { useScene, SceneFrame } from "./useScene";

/** Rasmlar logotipdagi qiya ellips yo'lidan, matnning oldi va orqasidan aylanadi */
function draw({ pinned, progress, time }: SceneFrame, el: HTMLElement) {
  const stage = el.querySelector<HTMLElement>(".orbit__stage")!;
  const items = el.querySelectorAll<HTMLElement>(".orbit__item");
  const w = stage.clientWidth;
  const h = stage.clientHeight;
  const portrait = w < h;
  const rx = portrait ? w * 0.6 : w * 0.43;
  const ry = portrait ? h * 0.38 : h * 0.41;
  const tilt = portrait ? 0.24 : 0.16;
  const cos = Math.cos(tilt);
  const sin = Math.sin(tilt);
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const turn = pinned * Math.PI * 1.9 + (still ? 0 : time * 0.06);
  const spread = Math.min(1, progress * 2.4);
  const grow = 1 - Math.pow(1 - spread, 3);

  items.forEach((item, i) => {
    const a = turn + (i / items.length) * Math.PI * 2;
    const x = Math.cos(a) * rx * grow;
    const y = Math.sin(a) * ry * grow;
    const depth = (Math.sin(a) + 1) / 2;
    const scale = (0.5 + depth * 0.5) * (0.4 + grow * 0.6);
    item.style.transform = `translate3d(${(x * cos - y * sin).toFixed(1)}px, ${(x * sin + y * cos).toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(4)})`;
    item.style.zIndex = depth > 0.5 ? String(20 + Math.round(depth * 20)) : String(Math.round(depth * 18));
    item.style.setProperty("--far", (1 - depth).toFixed(3));
  });
}

export default function HomeOrbit({ text, images }: { text: string; images: string[] }) {
  const root = useRef<HTMLElement>(null);
  useScene(root, draw);

  return (
    <section ref={root} className="orbit" data-nav-theme="dark">
      <div className="orbit__stage">
        <p className="orbit__text">{text}</p>
        {images.map((src, i) => (
          <div key={`${src}-${i}`} className="orbit__item">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={sizedImage(src, 700)} srcSet={sizedSrcSet(src, [360, 700, 1000])} sizes="(max-width: 992px) 46vw, 24vw" alt="" loading="lazy" decoding="async" />
          </div>
        ))}
      </div>
    </section>
  );
}
