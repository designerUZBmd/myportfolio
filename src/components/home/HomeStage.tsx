"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useNavigation } from "@/hooks/useNavigation";
import { sizedImage } from "@/lib/imageUrl";
import { scrollToY } from "@/lib/smoothScroll";
import { coverOf } from "@/data/covers";
import Loader, { type LoaderHandle } from "./Loader";
import { MARK } from "./mark";
import { StageRenderer, StageFrame } from "./stageRenderer";
import type { HomeProject } from "./types";

/** Scroll uzunliklari, ekran balandligi birligida */
const ZOOM = 1.35;
const HOLD = 0.6;
const SWAP = 0.75;
const STEP = HOLD + SWAP;

/** Gorizontal muqovalarning tomonlar nisbati */
const COVER_ASPECT = 1.6;

const PAPER: [number, number, number] = [0.957, 0.965, 0.961];
const BANDS: [number, number, number][] = [
  [0.51, 0.851, 1.0],
  [0.086, 0.196, 0.91],
  [1.0, 0.31, 0.149],
];

const coverFor = (p: HomeProject) => coverOf(p.href.split("/").pop() ?? "", p.image, p.phone);

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);

interface Layout {
  width: number;
  height: number;
  scale: number;
  o: [number, number];
  v: [number, number];
  baseline: number;
  gutter: number;
  /** split: logotip chapda, matn uning o'ng ustunida */
  split: boolean;
}

/** O'ng ustunning eng kichik eni; logotipgacha masofa sahifa chetidagi bilan teng */
const ASIDE = 290;

/** O'ng ustundagi matn: eni (em), logotip asosidan balandligi va V dan masofasi (px) */
const BIO_EM = 15.2;
const BIO_LIFT = 18;
const BIO_CLEAR = 36;

/**
 * Matn V ning qiya cheti ochgan bo'sh joyga o'tiradi.
 * V ga tegmaydigan eng katta shrift tanlanadi.
 */
function fitBio(bio: HTMLElement, { width, height, gutter, scale, baseline }: Layout) {
  const aside = width - gutter * 2 - MARK.width * scale;
  const column = aside - gutter;
  const slope = (MARK.v.width - MARK.v.foot) / MARK.v.height;
  const largest = Math.round(clamp(Math.min(width * 0.0175, height * 0.036), 18, 44));
  bio.style.setProperty("--bio-bottom", `${height - baseline + BIO_LIFT}px`);
  for (let size = largest; size >= 16; size--) {
    // Ustun keng bo'lsa matn tugmaning chap chetidan boshlanadi
    const box = Math.max(size * BIO_EM, column);
    bio.style.setProperty("--bio-size", `${size}px`);
    bio.style.setProperty("--bio-width", `${box}px`);
    const overlap = box - aside + BIO_CLEAR;
    const top = bio.offsetHeight + BIO_LIFT;
    if (box <= column || overlap <= slope * (MARK.v.height * scale - top)) return;
  }
  bio.style.setProperty("--bio-width", `${column}px`);
}

/**
 * Harflar logotipdagi oralig'ida turadi, pastki panel esa aynan logotip enida.
 * Ekran past bo'lsa logotip balandlikka moslashadi va o'ngdagi joy matnga beriladi.
 */
function computeLayout(width: number, height: number, visible: number, bioBottom: number): Layout {
  const gutter = clamp(width * 0.025, 18, 56);
  const mobile = width <= 992;
  const bar = mobile ? 60 : 76;
  const gap = mobile ? 8 : 10;
  const baseline = visible - gutter - bar - gap;
  const room = baseline - bioBottom - 18;
  const inner = width - gutter * 2;
  const stacked = width < height * 0.8;

  let scale: number;
  let split = false;
  if (stacked) {
    scale = Math.min(inner / MARK.v.width, (room - gap) / (MARK.letterHeight * 2));
  } else {
    const full = inner / MARK.width;
    scale = Math.min(full, room / MARK.letterHeight);
    // Bir oz yetmasa V o'ng chetga suriladi, ko'proq bo'lsa o'ng ustun ochiladi
    split = !mobile && inner - scale * MARK.width > 90;
    if (split) {
      scale = Math.min((inner - Math.max(ASIDE, width * 0.155) - gutter) / MARK.width, (baseline - gutter - 52) / MARK.letterHeight);
    }
  }

  const vTop = baseline - MARK.v.height * scale;
  const oBottom = stacked ? vTop - gap : baseline;
  return {
    width,
    height,
    scale,
    baseline,
    gutter,
    split,
    o: [gutter + MARK.o.rx * scale, oBottom - MARK.o.ry * scale],
    v: [split ? gutter + MARK.v.x * scale : width - gutter - MARK.v.width * scale, vTop],
  };
}

export default function HomeStage({
  projects,
  bio,
  portrait,
}: {
  projects: HomeProject[];
  bio: string;
  /** Ko'z ichida birinchi ko'rinadi, keyin loyihalar bilan almashadi */
  portrait: string;
}) {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const bioRef = useRef<HTMLDivElement>(null);
  const loader = useRef<LoaderHandle>(null);
  const [active, setActive] = useState(-1);
  const [fallback, setFallback] = useState(false);
  const { handleNavigation } = useNavigation();

  const count = projects.length;
  const total = ZOOM + count * STEP;

  useEffect(() => {
    const root = section.current;
    const surface = canvas.current;
    const bioEl = bioRef.current;
    if (!root || !surface || !bioEl) return;

    const html = document.documentElement;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const renderer = StageRenderer.create(surface);
    const covers = projects.map(coverFor);
    const shadeOf = (i: number) => (covers[i].designed ? 0.5 : 0.82);
    // Keng ekranda muqova past-balanddan kesiladi: ekranlar turgan yuqori qismi qolsin
    const focusOf = (i: number) => {
      if (!covers[i]?.designed) return 0.5;
      const shown = Math.min(1, COVER_ASPECT / (layout.width / layout.height));
      return 0.5 - ((1 - shown) / 2) * 0.8;
    };
    let disposed = false;

    const state = { riseO: 0, riseV: 0, open: 0, eye: count };
    const look = { x: 0, y: 0, tx: 0, ty: 0, seen: -10 };
    let layout: Layout;
    const loaded = new Set<number>();
    let ready = false;
    let blinking = false;
    let lastActive = -2;
    let lastWidth = 0;
    let lastHeight = 0;

    const measure = () => {
      const width = surface.clientWidth;
      const height = surface.clientHeight;
      // Telefonda manzil paneli yashiringanda logotip sakramasin
      if (width === lastWidth && Math.abs(window.innerHeight - lastHeight) < 130 && layout) return;
      lastWidth = width;
      lastHeight = window.innerHeight;
      // Matn balandligi logotip ustidagi holatida o'lchanadi
      delete root.dataset.split;
      layout = computeLayout(
        width,
        height,
        Math.min(window.innerHeight, height),
        bioEl.offsetTop + bioEl.offsetHeight
      );
      root.toggleAttribute("data-split", layout.split);
      if (layout.split) fitBio(bioEl, layout);
      const mark = MARK.width * layout.scale;
      html.style.setProperty("--mark-width", `${layout.split ? mark : width - layout.gutter * 2}px`);
      html.toggleAttribute("data-split", layout.split);
      html.style.setProperty("--aside-left", `${layout.gutter * 2 + mark}px`);
      renderer?.resize(width, height, Math.min(window.devicePixelRatio || 1, width > 992 ? 1.75 : 2));
    };
    measure();
    // Shrift yuklangach matn eni o'zgaradi
    document.fonts.ready.then(() => {
      if (!disposed && layout.split) fitBio(bioEl, layout);
    });

    const blink = (next?: number) => {
      if (blinking) return;
      blinking = true;
      gsap
        .timeline({ onComplete: () => void (blinking = false) })
        .to(state, { open: 0, duration: 0.12, ease: "power2.in" })
        .call(() => {
          if (next !== undefined) state.eye = next;
        })
        .to(state, { open: 1, duration: 0.42, ease: "power3.out" });
    };

    // Portret va loyihalar navbat bilan, faqat yuklanib bo'lganlari
    const upcoming = () => {
      for (let i = 1; i <= count; i++) {
        const slot = (state.eye + i) % (count + 1);
        if (loaded.has(slot)) return slot;
      }
      return state.eye;
    };

    const reveal = () => {
      if (disposed) return;
      ready = true;
      html.dataset.navReady = "";
      root.dataset.ready = "";
      if (reduced) {
        Object.assign(state, { riseO: 1, riseV: 1, open: 1 });
        return;
      }
      gsap
        .timeline()
        .to(state, { riseO: 1, duration: 1.1, ease: "expo.out" }, 0.05)
        .to(state, { riseV: 1, duration: 1.1, ease: "expo.out" }, 0.17)
        .to(state, { open: 1, duration: 0.7, ease: "power3.out" }, 0.8);
    };

    const open = () => void (loader.current?.finish() ?? Promise.resolve()).then(reveal);

    // Yuklanish: pastki chiziq haqiqiy progress bilan to'ladi
    let blinkTimer: ReturnType<typeof setInterval> | undefined;
    if (renderer) {
      const tall = window.innerWidth < window.innerHeight * 0.8;
      const source = (p: HomeProject) => {
        const cover = coverFor(p);
        return (tall && cover.tall) || cover.wide;
      };
      const size = window.innerWidth * Math.min(window.devicePixelRatio || 1, 1.5) > 1300 ? 2000 : 1280;
      let done = 0;
      const load = (slot: number, url: string, width: number) =>
        renderer
          .load(slot, sizedImage(url, width))
          .then(() => void loaded.add(slot))
          .catch(() => console.warn("Rasm yuklanmadi:", url));
      // Birinchi ko'rinadiganlar: portret va dastlabki ikki loyiha
      const first = [
        load(count, portrait, 1000),
        ...projects.slice(0, 2).map((p, i) => load(i, source(p), size)),
      ].map((job) =>
        job.then(() => {
          done += 1;
          html.style.setProperty("--nav-load", String(done / first.length));
          loader.current?.progress(done / first.length);
        })
      );
      const patience = new Promise((resolve) => setTimeout(resolve, 6000));
      Promise.race([Promise.all(first), patience]).then(() => {
        if (disposed) return;
        projects.slice(2).forEach((p, i) => load(i + 2, source(p), size));
        html.style.setProperty("--nav-load", "1");
        open();
      });
      if (!reduced) {
        blinkTimer = setInterval(() => {
          if (ready && scrolled() < 0.01 && !document.hidden) blink(upcoming());
        }, 2600);
      }
    } else {
      gsap.delayedCall(0, () => setFallback(true));
      html.style.setProperty("--nav-load", "1");
      open();
    }

    const scrolled = () => -root.getBoundingClientRect().top / layout.height;

    const onPointer = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      look.tx = clamp((e.clientX - layout.o[0]) / (layout.width * 0.5), -1, 1);
      look.ty = clamp((e.clientY - layout.o[1]) / (layout.height * 0.5), -1, 1);
      look.seen = gsap.ticker.time;
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("resize", measure);

    const tick = (time: number, deltaMs: number) => {
      const rect = root.getBoundingClientRect();
      html.toggleAttribute("data-nav-compact", -rect.top > layout.height * 0.12);
      if (rect.bottom < 0) return;
      const s = clamp(-rect.top / layout.height, 0, total);

      // Sichqoncha bo'lmasa ko'z o'zi atrofga qaraydi
      if (time - look.seen > 4) {
        look.tx = Math.sin(time * 0.7) * 0.7;
        look.ty = Math.sin(time * 0.43 + 1) * 0.5;
      }
      const follow = 1 - Math.exp(-deltaMs / 140);
      look.x += (look.tx - look.x) * follow;
      look.y += (look.ty - look.y) * follow;

      // Scroll boshlansa, ko'zda birinchi loyiha turishi kerak
      if (s > 0.02 && state.eye !== 0) {
        if (s > 0.4) state.eye = 0;
        else blink(0);
      }

      const { width, height } = layout;
      const z = clamp(s / ZOOM);
      const eased = smooth(z);
      const endScale = (Math.hypot(width, height) / 2 / MARK.eye.ry) * 1.12;
      const scale = layout.scale * Math.pow(endScale / layout.scale, eased);
      const centering = 1 - Math.pow(1 - eased, 3);
      const cx = mix(layout.o[0], width / 2, centering);
      const cy = mix(layout.o[1], height / 2, centering);
      const calm = 1 - eased;

      // V logotipdagi joyini "O"ga nisbatan saqlaydi
      const k = scale / layout.scale;
      const vx = cx + (layout.v[0] - layout.o[0]) * k - look.x * 5 * calm;
      const vy = cy + (layout.v[1] - layout.o[1]) * k;

      const t = Math.max(0, s - ZOOM);
      const index = Math.min(count - 1, Math.floor(t / STEP));
      const local = t - index * STEP;
      const swap = z < 1 ? 0 : clamp((local - HOLD) / SWAP);
      const last = index === count - 1;
      const e = Math.pow(swap, 1.7) * mix(1, smooth(swap), 0.4);
      const reach = (Math.hypot(width, height) / 2 / (MARK.eye.ry / MARK.eye.rx)) * 1.08;
      const side = index % 2 === 0 ? 0.78 : 0.24;

      const rise = MARK.letterHeight * layout.scale * 1.05;
      const boxO = 2 * 114 * layout.scale * 1.12;
      const aspect = width / height;
      const frame: StageFrame = {
        time,
        o: [cx - look.x * 2 * calm, cy + (1 - state.riseO) * rise, scale],
        v: [vx, vy + (1 - state.riseV) * rise, scale],
        eye: [
          cx + look.x * 15 * scale * calm,
          cy + look.y * 11 * scale * calm + (1 - state.riseO) * rise,
          MARK.eye.angle + look.x * look.y * 0.16 * calm,
          mix(state.open, 1, eased),
        ],
        look: [look.x, look.y],
        baseline: z > 0 ? height * 4 : layout.baseline,
        zoom: z >= 1 ? 1 : eased,
        a: z < 1 ? state.eye : index,
        b: last ? -1 : index + 1,
        box: [
          cx,
          cy,
          mix(boxO * clamp(aspect, 1, 1.4), width, eased),
          mix(boxO, height, eased),
        ],
        // Portretda yuz ko'z markaziga tushishi kerak
        focusA: z < 1 && state.eye === count ? 0.3 : mix(0.5, focusOf(index), eased),
        focusB: focusOf(index + 1),
        driftA: z < 1 ? 0.12 * (1 - eased) : clamp(local / STEP) * 0.08,
        driftB: 0.16 * (1 - swap),
        ring: [
          mix(width * side, width / 2, smooth(swap)),
          mix(height * 0.36, height / 2, smooth(swap)),
          swap > 0 ? Math.max(e * reach, 0.5) : 0,
          MARK.eye.angle - (1 - swap) * 1.9,
        ],
        band: Math.sin(Math.PI * Math.min(1, swap * 1.02)) * Math.min(width, height) * 0.13,
        bandColor: (!last && covers[index + 1]?.accent) || BANDS[index % BANDS.length],
        flatB: last,
        flatColor: PAPER,
        // Render muqovalar pastida bo'sh joy bor, oddiy suratga esa quyuqroq soya kerak
        scrim:
          mix(shadeOf(index), last ? shadeOf(index) : shadeOf(index + 1), swap) * clamp((z - 0.8) / 0.2),
      };
      renderer?.render(frame);

      let next = -1;
      if (z > 0.9) next = swap > 0.5 ? (last ? -1 : index + 1) : index;
      if (next !== lastActive) {
        lastActive = next;
        setActive(next);
      }

      root.style.setProperty("--leave", String(clamp(s / 0.35)));
      root.dataset.navTheme = z < 0.55 || (last && swap > 0.62) ? "light" : "dark";
    };
    gsap.ticker.add(tick);

    const onClick = (e: MouseEvent) => {
      if (scrolled() > 0.2) return;
      const r = Math.hypot(e.clientX - layout.o[0], e.clientY - layout.o[1]);
      if (r < MARK.o.ry * layout.scale) blink(upcoming());
    };
    surface.addEventListener("click", onClick);

    return () => {
      disposed = true;
      clearInterval(blinkTimer);
      gsap.ticker.remove(tick);
      gsap.killTweensOf(state);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("resize", measure);
      surface.removeEventListener("click", onClick);
      html.removeAttribute("data-nav-compact");
      html.removeAttribute("data-split");
      html.style.removeProperty("--mark-width");
      html.style.removeProperty("--aside-left");
      html.dataset.navReady = "";
      renderer?.dispose();
    };
  }, [projects, portrait, count, total]);

  const jumpTo = (i: number) => {
    const root = section.current;
    if (!root) return;
    const unit = canvas.current?.clientHeight || window.innerHeight;
    const top = root.getBoundingClientRect().top + window.scrollY;
    scrollToY(top + unit * (ZOOM + i * STEP + HOLD * 0.4));
  };

  return (
    <>
      <Loader ref={loader} />
      <section
        ref={section}
        className="stage"
        data-nav-theme="light"
        data-fallback={fallback || undefined}
        style={{ "--stage-length": total + 1 } as React.CSSProperties}
      >
        <div className="stage__sticky">
          <canvas ref={canvas} className="stage__canvas" aria-hidden="true" />

          {fallback &&
            projects.map((p, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={p.id} className="stage__still" data-on={i === active || undefined} src={sizedImage(coverFor(p).wide, 1600)} alt="" />
            ))}

          <div ref={bioRef} className="stage__bio">
            <h1 className="sr-only">Muhammad Obloqulov, digital designer va creative developer</h1>
            <p>{bio}</p>
          </div>

          <button type="button" className="stage__enter" onClick={() => jumpTo(0)}>
            <span>Loyihalarni ko‘rish</span>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 3v17M5 13l7 7 7-7" />
            </svg>
          </button>

          <div className="stage__projects" data-on={active >= 0 || undefined}>
            {projects.map((p, i) => (
              <Link
                key={p.id}
                href={p.href}
                onClick={handleNavigation(p.href)}
                className="project"
                data-state={i === active ? "on" : i < active ? "past" : "next"}
                tabIndex={i === active ? 0 : -1}
                aria-hidden={i !== active}
              >
                <span className="project__meta">
                  <span>{p.category}</span>
                  <span>{p.year}</span>
                </span>
                <span className="project__title">
                  <span>{p.title}</span>
                </span>
              </Link>
            ))}
            <div className="stage__index">
              {projects.map((p, i) => (
                <button key={p.id} type="button" data-on={i === active || undefined} onClick={() => jumpTo(i)}>
                  {p.title}
                </button>
              ))}
              <Link href="/portfolio" onClick={handleNavigation("/portfolio")} tabIndex={active >= 0 ? 0 : -1}>
                Barcha loyihalar
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
