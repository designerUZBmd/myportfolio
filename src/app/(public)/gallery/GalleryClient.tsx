"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import type { GalleryItem } from "@/types/database";
import { useNavTheme } from "@/components/home/useNavTheme";
import { InfiniteWall } from "@/components/gallery/infiniteWall";
import Lightbox from "@/components/gallery/Lightbox";
import { eyeClip } from "@/components/ov/eyeClip";
import { sizedImage, sizedSrcSet } from "@/lib/imageUrl";
import "./gallery.css";

export interface GallerySectionWithItems {
  id: string;
  title: string;
  items: GalleryItem[];
}

const COLUMNS = 8;
/** Ustun ekrandan baland bo'lishi uchun kam ishli bo'lim takrorlanadi */
const MIN_CARDS = COLUMNS * 7;

function measured(el: HTMLImageElement | HTMLVideoElement) {
  const [w, h] =
    el instanceof HTMLVideoElement ? [el.videoWidth, el.videoHeight] : [el.naturalWidth, el.naturalHeight];
  return w > 0 ? h / w : 1;
}

/** Rasm yuklandi: haqiqiy nisbatini devorga beradi va ko'rsatadi */
function settle(wall: InfiniteWall | null, el: HTMLImageElement | HTMLVideoElement, index: number) {
  wall?.setRatio(index, measured(el));
  el.dataset.loaded = "";
}

export default function GalleryClient({ sections }: { sections: GallerySectionWithItems[] }) {
  useNavTheme({ inner: true });
  const viewport = useRef<HTMLDivElement>(null);
  const wall = useRef<InfiniteWall | null>(null);
  const [filter, setFilter] = useState("");
  const [opened, setOpened] = useState<{ index: number; origin: [number, number] } | null>(null);

  const filled = useMemo(() => sections.filter((s) => s.items.length > 0), [sections]);
  const items = useMemo(
    () => filled.filter((s) => !filter || s.id === filter).flatMap((s) => s.items),
    [filled, filter]
  );
  const total = filled.reduce((sum, s) => sum + s.items.length, 0);
  const titles = useMemo(() => new Map(filled.map((s) => [s.id, s.title])), [filled]);
  const titleOf = (item: GalleryItem) => titles.get(item.section_id) ?? "Galereya";

  const cards = useMemo(() => {
    const copies = Math.max(1, Math.ceil(MIN_CARDS / Math.max(1, items.length)));
    return Array.from({ length: copies }, () => items).flat();
  }, [items]);

  // Devor ko'zdan ochiladi, keyin tepadagi yozuvlar rasmlarga xalaqit bermasligi uchun yashirinadi
  useEffect(() => {
    const el = viewport.current!;
    const engine = new InfiniteWall(el);
    wall.current = engine;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const state = { t: still ? 1 : 0, size: still ? 1 : 0.02 };
    const apply = () => {
      const { clientWidth: w, clientHeight: h } = el;
      el.style.clipPath = eyeClip(w, h, state.t, {
        from: Math.min(w * 0.3, h * 0.36) * state.size,
        at: [w > h ? 0.74 : 0.5, 0.44],
      });
    };
    apply();
    const intro = gsap
      .timeline({
        onUpdate: apply,
        onComplete: () => document.documentElement.setAttribute("data-nav-away", ""),
      })
      .to(state, { size: 1, duration: 0.9, ease: "power4.out" }, 0.35)
      .to(state, { t: 1, duration: 1.3, ease: "power3.inOut" }, 1.15);
    return () => {
      intro.kill();
      engine.destroy();
      wall.current = null;
    };
  }, []);

  useEffect(() => {
    const elements = Array.from(viewport.current!.querySelectorAll<HTMLElement>("[data-card]"));
    wall.current?.setCards(elements, COLUMNS);
    // Server HTML'idagi rasm React ulanishidan oldin yuklanib bo'lgan bo'lishi mumkin
    elements.forEach((el, i) => {
      const img = el.querySelector("img");
      if (img?.complete && img.naturalWidth) settle(wall.current, img, i);
      const video = el.querySelector("video");
      if (video && video.readyState >= HTMLMediaElement.HAVE_METADATA) settle(wall.current, video, i);
    });
  }, [cards]);

  useEffect(() => {
    if (wall.current) wall.current.paused = opened !== null;
    if (opened) return;
    const onKey = (e: KeyboardEvent) => {
      const engine = wall.current;
      if (!engine) return;
      const actions: Record<string, () => void> = {
        "+": () => engine.zoomBy(1.2),
        "=": () => engine.zoomBy(1.2),
        "-": () => engine.zoomBy(1 / 1.2),
        ArrowDown: () => engine.panBy(0, 280),
        ArrowUp: () => engine.panBy(0, -280),
        ArrowRight: () => engine.panBy(280, 0),
        ArrowLeft: () => engine.panBy(-280, 0),
      };
      if (!actions[e.key] || e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      actions[e.key]();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [opened]);

  const open = (e: React.MouseEvent<HTMLElement>, index: number) => {
    const box = e.currentTarget.getBoundingClientRect();
    setOpened({
      index: index % items.length,
      origin: [
        (box.left + box.width / 2) / window.innerWidth,
        (box.top + box.height / 2) / window.innerHeight,
      ],
    });
  };

  const filters = [
    { id: "", title: "Hammasi", count: total },
    ...filled.map((s) => ({ id: s.id, title: s.title, count: s.items.length })),
  ];

  return (
    <main className="ov gallery" data-nav-theme="light">
      <h1 className="gallery__word">Galereya</h1>

      <div ref={viewport} className="wall">
        {cards.map((item, i) => (
            <button
              key={`${filter}-${i}`}
              type="button"
              data-card=""
              className="wall__card"
              aria-label={`${titleOf(item)}, ${(i % items.length) + 1}-ish`}
              // Takroriy nusxalar klaviatura bilan ikkinchi marta o'qilmaydi
              tabIndex={i < items.length ? 0 : -1}
              aria-hidden={i >= items.length}
              onFocus={(e) => e.currentTarget.matches(":focus-visible") && wall.current?.reveal(i)}
              onClick={(e) => open(e, i)}
            >
              {item.type === "video" ? (
                <video
                  src={item.url}
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  onLoadedMetadata={(e) => settle(wall.current, e.currentTarget, i)}
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={sizedImage(item.url, 700)}
                  srcSet={sizedSrcSet(item.url, [400, 700, 1100])}
                  sizes="(max-width: 992px) 44vw, 24vw"
                  alt=""
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  onLoad={(e) => settle(wall.current, e.currentTarget, i)}
                />
              )}
            </button>
        ))}
      </div>

      <div className="cells gallery__dock" role="group" aria-label="Galereya boshqaruvi">
        {filters.map((f) => (
          <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
            <span>{f.title}</span>
            <span>{f.count}</span>
          </button>
        ))}
        <button
          type="button"
          className="gallery__zoom"
          aria-label="Kichiklashtirish"
          onClick={() => wall.current?.zoomBy(1 / 1.25)}
        >
          −
        </button>
        <button
          type="button"
          className="gallery__zoom"
          aria-label="Kattalashtirish"
          onClick={() => wall.current?.zoomBy(1.25)}
        >
          +
        </button>
      </div>

      {opened && (
        <Lightbox
          items={items}
          index={opened.index}
          origin={opened.origin}
          titleOf={titleOf}
          onChange={(index) => setOpened((prev) => prev && { ...prev, index })}
          onClose={() => setOpened(null)}
        />
      )}
    </main>
  );
}
