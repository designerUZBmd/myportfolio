"use client";

import { Fragment, useRef } from "react";
import Lens from "./Lens";
import { useScene, SceneFrame } from "./useScene";

function draw({ rect }: SceneFrame, el: HTMLElement) {
  const vh = window.innerHeight;
  const words = el.querySelectorAll<HTMLElement>("[data-word]");
  const text = el.querySelector<HTMLElement>(".statement__text")!;
  const box = text.getBoundingClientRect();
  const p = (vh * 0.86 - box.top) / (box.height + vh * 0.32);
  words.forEach((word, i) => {
    const local = Math.min(1, Math.max(0, p * (words.length + 5) - i) / 5);
    word.style.setProperty(word.dataset.word === "lens" ? "--open" : "--ink", local.toFixed(3));
  });
  const open = Math.min(1, Math.max(0, (vh * 0.95 - rect.top) / (vh * 0.75)));
  el.style.setProperty("--portrait", (1 - Math.pow(1 - open, 3)).toFixed(3));
}

export default function HomeStatement({
  text,
  images,
  portrait,
}: {
  text: string;
  images: string[];
  portrait: string;
}) {
  const root = useRef<HTMLElement>(null);
  useScene(root, draw);

  const words = text.split(/\s+/);
  const every = Math.max(3, Math.round(words.length / (images.length + 1)));

  return (
    <section ref={root} className="statement" data-nav-theme="light">
      <Lens className="statement__portrait" src={portrait} alt="Muhammad Obloqulov" sizes="(max-width: 992px) 80vw, 36vw" />
      <p className="statement__text">
        {words.map((word, i) => {
          const slot = (i + 1) % every === 0 ? (i + 1) / every - 1 : -1;
          return (
            <Fragment key={i}>
              <span data-word="text">{word}</span>{" "}
              {slot >= 0 && slot < images.length && (
                <span data-word="lens" className="statement__lens">
                  <Lens src={images[slot]} sizes="12vw" />
                </span>
              )}
            </Fragment>
          );
        })}
      </p>
    </section>
  );
}
