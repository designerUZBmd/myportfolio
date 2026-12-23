"use client";

import { useRef } from "react";
import { useScene, SceneFrame } from "@/components/home/useScene";
import { toneOf, type Cover } from "@/data/covers";
import { eyeClip } from "./eyeClip";
import { caseEye, titleSize } from "./caseStage";

const born = new WeakMap<HTMLElement, number>();

function draw({ pinned, time }: SceneFrame, el: HTMLElement) {
  const media = el.querySelector<HTMLElement>(".opening__cover")!;
  if (!born.has(el)) born.set(el, time);
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wake = still ? 1 : 1 - Math.pow(1 - Math.min(1, (time - born.get(el)!) / 1.4), 4);
  const { clientWidth: w, clientHeight: h } = media;
  const eye = caseEye(w, h);
  // Ko'z kadrning 80 foizigacha ochiladi, qolgan yo'l to'liq kadrni ko'rish uchun
  const p = Math.min(1, pinned / 0.8);
  media.style.clipPath = eyeClip(w, h, p * p * (3 - 2 * p), { ...eye, from: eye.from * Math.max(0.02, wake) });
  el.style.setProperty("--p", p.toFixed(4));
}

/** Loyiha sahifasining boshi: loyiha rangi, ulkan nom va scroll bilan ochiladigan ko'z */
export default function CaseOpening({
  title,
  cover,
  children,
}: {
  title: string;
  cover?: Cover;
  children: React.ReactNode;
}) {
  const root = useRef<HTMLElement>(null);
  useScene(root, draw);
  const { background, theme } = toneOf(cover);

  return (
    <section
      ref={root}
      className="opening"
      data-nav-theme={theme}
      style={{ "--tone": background, "--title": titleSize(title) } as React.CSSProperties}
    >
      <div className={`opening__pin case-stage case-stage--${theme}`}>
        <h1 className="case-stage__title">{title}</h1>
        <div className="opening__cover case-stage__cover">{children}</div>
      </div>
    </section>
  );
}
