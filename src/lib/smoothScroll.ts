import type Lenis from "lenis";

let instance: Lenis | null = null;

export function setLenis(lenis: Lenis | null) {
  instance = lenis;
}

export function scrollToY(top: number) {
  if (instance) instance.scrollTo(top, { duration: 1.4 });
  else window.scrollTo({ top });
}
