"use client";

import { Fragment, useEffect, useRef } from "react";
import type { AboutSection } from "@/types/database";
import Lens from "@/components/home/Lens";
import { useScene, SceneFrame } from "@/components/home/useScene";
import EyeReveal from "@/components/ov/EyeReveal";
import { parseAboutText, type TextToken } from "@/lib/aboutParser";
import { sizedImage, sizedSrcSet } from "@/lib/imageUrl";

/** Nechta so'z bir vaqtda yorishadi */
const WAVE = 6;

function draw(_frame: SceneFrame, el: HTMLElement) {
  const vh = window.innerHeight;
  const text = el.querySelector<HTMLElement>(".chapter__text")!;
  const words = text.querySelectorAll<HTMLElement>("[data-word]");
  const box = text.getBoundingClientRect();
  const p = (vh * 0.88 - box.top) / (box.height + vh * 0.24);
  words.forEach((word, i) => {
    const lit = Math.min(1, Math.max(0, p * (words.length + WAVE) - i) / WAVE);
    word.style.setProperty("--lit", lit.toFixed(3));
  });
}

/** Matn so'zlarga bo'linadi, orasidagi rasm va belgilar bitta "so'z" hisoblanadi */
function wordsOf(raw: string): TextToken[] {
  return parseAboutText(raw.replaceAll("**", "")).flatMap((token) =>
    token.type === "text"
      ? token.content
          .split(/\s+/)
          .filter(Boolean)
          .map((content) => ({ type: "text" as const, content }))
      : token
  );
}

/** Bazadagi rasm o'chirilgan bo'lsa, matn orasida singan belgi qolmasin */
function dropBroken(img: HTMLImageElement) {
  const lens = img.closest<HTMLElement>(".chapter__lens");
  if (lens) lens.hidden = true;
}

export type ChapterTone = "paper" | "cobalt" | "flame" | "ink" | "sky";

export default function AboutChapter({ section, tone }: { section: AboutSection; tone: ChapterTone }) {
  const root = useRef<HTMLElement>(null);
  useScene(root, draw);
  // Rasm xatosi React ulanishidan oldin yuz bergan bo'lishi ham mumkin
  useEffect(() => {
    root.current!.querySelectorAll("img").forEach((img) => {
      if (img.complete && img.currentSrc && img.naturalWidth === 0) dropBroken(img);
    });
  }, []);
  const cards = section.floating_cards.filter((card) => card.image_url).slice(0, 3);
  const dark = tone === "cobalt" || tone === "ink";

  return (
    <section
      ref={root}
      className={`chapter chapter--${tone}`}
      data-nav-theme={dark ? "dark" : "light"}
      onErrorCapture={(e) => e.target instanceof HTMLImageElement && dropBroken(e.target)}
    >
      <p className="chapter__text">
        {wordsOf(section.text).map((word, i) => (
          <Fragment key={i}>
            {word.type === "image" ? (
              <span data-word="" className="chapter__lens">
                <Lens src={word.content} sizes="14vw" />
              </span>
            ) : (
              <span data-word="" className={word.type === "badge" ? "chapter__badge" : undefined}>
                {word.content}
              </span>
            )}{" "}
          </Fragment>
        ))}
      </p>
      {cards.length > 0 && (
        <div className={`chapter__images chapter__images--${cards.length}`}>
          {cards.map((card) => (
            <EyeReveal key={card.id} className="chapter__image" ring="var(--ring-tone)">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={sizedImage(card.image_url, 1200)}
                srcSet={sizedSrcSet(card.image_url, [600, 1200, 1800])}
                sizes="(max-width: 992px) 100vw, 45vw"
                alt=""
                loading="lazy"
                decoding="async"
              />
            </EyeReveal>
          ))}
        </div>
      )}
    </section>
  );
}
