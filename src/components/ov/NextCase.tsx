"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useNavigation } from "@/hooks/useNavigation";
import { coverOf, toneOf } from "@/data/covers";
import CoverMedia from "./CoverMedia";
import { eyeClip } from "./eyeClip";
import { caseEye, titleSize } from "./caseStage";

/** Keyingi loyiha: uning sahifasi boshi bilan bir xil kadr, shuning uchun o'tish uzilmaydi */
export default function NextCase({ title, href, url }: { title: string; href: string; url: string }) {
  const root = useRef<HTMLAnchorElement>(null);
  const { handleNavigation } = useNavigation();
  const cover = coverOf({ href });
  const { background, theme } = toneOf(cover);

  useEffect(() => {
    const el = root.current!;
    const media = el.querySelector<HTMLElement>(".case-stage__cover")!;
    const state = { t: 0 };
    const apply = () => {
      const { clientWidth: w, clientHeight: h } = media;
      media.style.clipPath = eyeClip(w, h, state.t, caseEye(w, h));
    };
    const to = (t: number) => () =>
      gsap.to(state, { t, duration: 0.9, ease: "power3.out", overwrite: true, onUpdate: apply });
    const open = to(0.16);
    const close = to(0);
    apply();
    el.addEventListener("pointerenter", open);
    el.addEventListener("pointerleave", close);
    window.addEventListener("resize", apply);
    return () => {
      gsap.killTweensOf(state);
      el.removeEventListener("pointerenter", open);
      el.removeEventListener("pointerleave", close);
      window.removeEventListener("resize", apply);
    };
  }, []);

  return (
    <Link
      ref={root}
      href={href}
      onClick={handleNavigation(href)}
      className={`next-case case-stage case-stage--${theme}`}
      data-nav-theme={theme}
      style={{ "--tone": background, "--title": titleSize(title) } as React.CSSProperties}
    >
      <span className="next-case__label">Keyingi loyiha</span>
      <span className="case-stage__title">{title}</span>
      <span className="case-stage__cover" aria-hidden="true">
        <CoverMedia cover={cover} url={url} />
      </span>
    </Link>
  );
}
