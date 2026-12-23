"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import type { GalleryItem } from "@/types/database";
import { eyeClip } from "@/components/ov/eyeClip";
import { sizedImage, sizedSrcSet } from "@/lib/imageUrl";

const SWIPE = 48;

/** Tanlangan ish bosilgan nuqtadagi ko'zdan to'liq ekranga ochiladi */
export default function Lightbox({
  items,
  index,
  origin,
  titleOf,
  onChange,
  onClose,
}: {
  items: GalleryItem[];
  index: number;
  /** Bosilgan nuqta, 0..1 */
  origin: [number, number];
  titleOf: (item: GalleryItem) => string;
  onChange: (index: number) => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const touchX = useRef(0);
  const item = items[index];
  const step = (by: number) => onChange((index + by + items.length) % items.length);

  useEffect(() => {
    const el = dialog.current!;
    const state = { t: 0 };
    el.showModal();
    const apply = () => {
      el.style.clipPath = eyeClip(el.clientWidth, el.clientHeight, state.t, { from: 40, at: origin });
    };
    apply();
    const tween = gsap.to(state, { t: 1, duration: 0.9, ease: "power3.inOut", onUpdate: apply });
    return () => {
      tween.kill();
      el.close();
    };
  }, [origin]);

  return (
    <dialog
      ref={dialog}
      className="lightbox"
      aria-label={titleOf(item)}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") step(1);
        if (e.key === "ArrowLeft") step(-1);
      }}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        const moved = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(moved) > SWIPE) step(moved < 0 ? 1 : -1);
      }}
    >
      <div className="lightbox__stage" onClick={(e) => e.target === e.currentTarget && onClose()}>
        {item.type === "video" ? (
          <video key={item.id} src={item.url} controls autoPlay playsInline />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={item.id}
            src={sizedImage(item.url, 1920)}
            srcSet={sizedSrcSet(item.url, [900, 1920, 2880])}
            sizes="100vw"
            alt={titleOf(item)}
          />
        )}
      </div>
      <div className="cells lightbox__bar">
        <button type="button" onClick={() => step(-1)}>
          Oldingi
        </button>
        <p>
          <span>{titleOf(item)}</span>
          <span>
            {index + 1} / {items.length}
          </span>
        </p>
        <button type="button" onClick={() => step(1)}>
          Keyingi
        </button>
        <button type="button" onClick={onClose}>
          Yopish
        </button>
      </div>
    </dialog>
  );
}
