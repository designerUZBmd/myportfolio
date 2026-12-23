"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import saved from "@/data/contacts.json";
import { WORDMARK } from "./wordmark";

/** Yozuvdagi uchta "O" kursorni kuzatadi, vaqti-vaqti bilan ko'z yumadi */
function useEyes(ref: React.RefObject<SVGSVGElement | null>) {
  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    const eyes = Array.from(svg.querySelectorAll<SVGGElement>("[data-eye]"));
    const movers = eyes.map((eye) => ({
      eye,
      x: gsap.quickTo(eye, "x", { duration: 0.5, ease: "power3.out" }),
      y: gsap.quickTo(eye, "y", { duration: 0.5, ease: "power3.out" }),
    }));
    const onMove = (e: PointerEvent) => {
      const box = svg.getBoundingClientRect();
      if (box.top > window.innerHeight) return;
      movers.forEach((m) => {
        const cx = box.left + (Number(m.eye.dataset.eye) / 106) * box.width;
        const cy = box.top + box.height * 0.51;
        const dx = e.clientX - cx;
        const dy = e.clientY - cy;
        const len = Math.hypot(dx, dy) || 1;
        const pull = Math.min(1, len / (box.width * 0.15));
        m.x((dx / len) * pull * 0.75);
        m.y((dy / len) * pull * 0.6);
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    const timer = setInterval(() => {
      if (document.hidden) return;
      const lids = svg.querySelectorAll("[data-lid]");
      gsap.to(lids, {
        scaleY: 0.02,
        duration: 0.1,
        yoyo: true,
        repeat: 1,
        stagger: 0.05,
        transformOrigin: "50% 50%",
      });
    }, 3400);
    return () => {
      window.removeEventListener("pointermove", onMove);
      clearInterval(timer);
    };
  }, [ref]);
}

type Contacts = typeof saved;

export default function HomeFooter({
  statement,
  contacts = saved,
}: {
  statement: string;
  /** Admin paneldagi qiymatlar, berilmasa saqlangan nusxa */
  contacts?: Contacts;
}) {
  const mark = useRef<SVGSVGElement>(null);
  useEyes(mark);

  return (
    <footer className="outro" data-nav-theme="light" data-nav-hide="">
      <div className="outro__top">
        <p className="outro__text">{statement}</p>
        <div className="outro__links">
          <a href={`mailto:${contacts.email}`}>{contacts.email}</a>
          <a href={contacts.resume_url} target="_blank" rel="noopener">Rezyume (PDF)</a>
        </div>
      </div>
      <svg ref={mark} className="outro__mark" viewBox="0 0 106 20" role="img" aria-label="obloqulov">
        {WORDMARK.map((letter, i) => (
          <g key={i}>
            <path d={letter.d} fill="currentColor" fillRule="evenodd" />
            {letter.eye !== undefined && (
              <g data-eye={letter.eye}>
                <g transform={`rotate(45 ${letter.eye} 10.18)`}>
                  <ellipse data-lid="" cx={letter.eye} cy="10.18" rx="5.03" ry="3" className="outro__eye" />
                </g>
              </g>
            )}
          </g>
        ))}
      </svg>
      <a className="outro__bar" href={contacts.telegram_url} target="_blank" rel="noopener">
        <span>Telegramda yozish</span>
        <span>{contacts.telegram_handle}</span>
      </a>
    </footer>
  );
}
