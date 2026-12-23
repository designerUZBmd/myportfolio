"use client";

import { useEffect } from "react";
import gsap from "gsap";

/**
 * Navbar ostida turgan bo'limga qarab rangini moslaydi.
 * Bo'limlar data-nav-theme="light | dark" bilan o'z fonini bildiradi.
 * inner: ichki sahifa, panel boshidan ixcham, tepadagi yozuvlar scroll'da yashirinadi.
 */
export function useNavTheme({ inner = false }: { inner?: boolean } = {}) {
  useEffect(() => {
    const html = document.documentElement;
    const read = () => {
      const at = (y: number) => {
        let found: HTMLElement | null = null;
        document.querySelectorAll<HTMLElement>("[data-nav-theme]").forEach((el) => {
          const box = el.getBoundingClientRect();
          if (box.top <= y && box.bottom > y) found = el;
        });
        return found as HTMLElement | null;
      };
      const top = at(48);
      const bottom = at(window.innerHeight - 60);
      if (top) html.dataset.navTop = top.dataset.navTheme;
      if (bottom) html.dataset.navBar = bottom.dataset.navTheme;
      html.toggleAttribute("data-nav-hidden", bottom?.dataset.navHide !== undefined);
    };
    if (inner) {
      html.dataset.navCompact = "";
      html.dataset.navReady = "";
      html.style.setProperty("--nav-load", "1");
    }
    let last = -1;
    const tick = () => {
      // Har kadrda emas, faqat sahifa siljiganda
      if (window.scrollY === last) return;
      // Oqim matni ustida logotip xalaqit bermasin: pastga scroll qilinganda yashirinadi
      const flowing = inner
        ? window.scrollY > 40
        : Boolean(document.elementFromPoint(window.innerWidth / 2, 2)?.closest(".statement, .brands"));
      html.toggleAttribute("data-nav-away", flowing && window.scrollY > last);
      last = window.scrollY;
      read();
    };
    read();
    gsap.ticker.add(tick);
    window.addEventListener("resize", read);
    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener("resize", read);
      delete html.dataset.navTop;
      delete html.dataset.navBar;
      html.removeAttribute("data-nav-hidden");
      html.removeAttribute("data-nav-away");
      if (inner) html.removeAttribute("data-nav-compact");
    };
  }, [inner]);
}
