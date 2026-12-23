import gsap from "gsap";

interface Card {
  el: HTMLElement;
  column: number;
  /** Balandlik / en */
  ratio: number;
  /** Ustun ichidagi o'rni, dunyo birligida */
  y: number;
}

/** Qo'shni ustunlar turli tezlikda yuradi, shunda devor chuqurroq ko'rinadi */
const SPEEDS = [1, 0.82, 1.14, 0.92, 1.08, 0.86];
const ZOOM = { min: 0.55, max: 1.6 };
/** Hech kim tegmaganda sekin oqish, px/s */
const DRIFT = 14;

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
/** v ni [-size/2, size/2) oralig'iga keltiradi */
const wrap = (v: number, size: number) => ((((v + size / 2) % size) + size) % size) - size / 2;

/**
 * To'rt tomonga cheksiz rasm devori. Har rasm DOM'da bir marta turadi va
 * ekrandan chiqqach qarama-qarshi tomondan qayta kiradi.
 */
export class InfiniteWall {
  private cards: Card[] = [];
  private columns = 1;
  private heights: number[] = [];
  private width = 0;
  private gap = 0;
  private now = { x: 0, y: 0, zoom: 1 };
  private goal = { x: 0, y: 0, zoom: 1 };
  private pointers = new Map<number, { x: number; y: number }>();
  private travelled = 0;
  private pinch = 0;
  private velocity = { x: 0, y: 0 };
  private still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  private abort = new AbortController();
  paused = false;

  constructor(private viewport: HTMLElement) {
    const { signal } = this.abort;
    viewport.addEventListener("pointerdown", this.onDown, { signal });
    window.addEventListener("pointermove", this.onMove, { signal });
    window.addEventListener("pointerup", this.onUp, { signal });
    window.addEventListener("pointercancel", this.onUp, { signal });
    viewport.addEventListener("wheel", this.onWheel, { passive: false, signal });
    // Sudrab qo'yib yuborilganda rasm ochilib ketmasin
    viewport.addEventListener(
      "click",
      (e) => {
        if (this.travelled > 6) {
          e.stopPropagation();
          e.preventDefault();
        }
      },
      { capture: true, signal }
    );
    window.addEventListener("resize", this.measure, { signal });
    gsap.ticker.add(this.tick);
  }

  destroy() {
    this.abort.abort();
    gsap.ticker.remove(this.tick);
  }

  setCards(elements: HTMLElement[], columns: number) {
    this.columns = columns;
    this.cards = elements.map((el, i) => ({
      el,
      column: i % columns,
      ratio: Number(el.dataset.ratio) || 1,
      y: 0,
    }));
    this.measure();
  }

  setRatio(index: number, ratio: number) {
    const card = this.cards[index];
    if (!card || Math.abs(card.ratio - ratio) < 0.001) return;
    card.ratio = ratio;
    this.stack();
  }

  zoomBy(factor: number) {
    this.goal.zoom = clamp(this.goal.zoom * factor, ZOOM.min, ZOOM.max);
  }

  panBy(x: number, y: number) {
    this.goal.x += x / this.now.zoom;
    this.goal.y += y / this.now.zoom;
  }

  /** Klaviatura bilan tanlangan rasmni ekran o'rtasiga olib keladi */
  reveal(index: number) {
    const card = this.cards[index];
    if (!card) return;
    const speed = SPEEDS[card.column % SPEEDS.length];
    const pitch = this.width + this.gap;
    this.goal.x += wrap(card.column * pitch - this.goal.x, this.columns * pitch);
    const middle = card.y + (card.ratio * this.width) / 2;
    this.goal.y += wrap(middle - this.goal.y * speed, this.heights[card.column]) / speed;
  }

  private measure = () => {
    const vw = this.viewport.clientWidth;
    this.width = vw > 992 ? vw * 0.235 : vw * 0.44;
    this.gap = vw > 992 ? vw * 0.02 : vw * 0.035;
    this.stack();
  };

  private stack() {
    this.heights = new Array(this.columns).fill(0);
    for (const card of this.cards) {
      card.y = this.heights[card.column];
      this.heights[card.column] += card.ratio * this.width + this.gap;
      card.el.style.width = `${this.width}px`;
      card.el.style.height = `${card.ratio * this.width}px`;
    }
  }

  private onDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (this.pointers.size === 1) this.travelled = 0;
    this.pinch = this.pinchSize();
    this.velocity = { x: 0, y: 0 };
  };

  private onMove = (e: PointerEvent) => {
    const last = this.pointers.get(e.pointerId);
    if (!last) return;
    const dx = e.clientX - last.x;
    const dy = e.clientY - last.y;
    this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    this.travelled += Math.hypot(dx, dy);
    if (this.pointers.size === 2) {
      const size = this.pinchSize();
      if (this.pinch > 0) this.zoomBy(size / this.pinch);
      this.pinch = size;
      return;
    }
    if (this.travelled <= 6) return;
    this.viewport.classList.add("is-dragging");
    this.panBy(-dx, -dy);
    this.velocity = { x: this.velocity.x * 0.6 - dx * 0.4, y: this.velocity.y * 0.6 - dy * 0.4 };
  };

  private onUp = (e: PointerEvent) => {
    if (!this.pointers.delete(e.pointerId) || this.pointers.size > 0) return;
    this.viewport.classList.remove("is-dragging");
    if (this.travelled > 6) this.panBy(this.velocity.x * 14, this.velocity.y * 14);
  };

  private onWheel = (e: WheelEvent) => {
    e.preventDefault();
    if (e.ctrlKey) this.zoomBy(Math.exp(-e.deltaY * 0.004));
    else if (e.shiftKey && !e.deltaX) this.panBy(e.deltaY, 0);
    else this.panBy(e.deltaX, e.deltaY);
  };

  private pinchSize() {
    const [a, b] = [...this.pointers.values()];
    return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
  }

  private tick = (_time: number, delta: number) => {
    if (this.paused || this.cards.length === 0) return;
    const dt = Math.min(delta, 50) / 1000;
    if (!this.still && this.pointers.size === 0) this.goal.y += DRIFT * dt;
    const ease = 1 - Math.exp(-dt * 9);
    this.now.x += (this.goal.x - this.now.x) * ease;
    this.now.y += (this.goal.y - this.now.y) * ease;
    this.now.zoom += (this.goal.zoom - this.now.zoom) * ease;

    const { x, y, zoom } = this.now;
    const vw = this.viewport.clientWidth;
    const vh = this.viewport.clientHeight;
    const pitch = this.width + this.gap;
    const span = this.columns * pitch;
    for (const card of this.cards) {
      const height = card.ratio * this.width;
      const cx = wrap(card.column * pitch - x, span) * zoom;
      const middle = card.y + height / 2 - y * SPEEDS[card.column % SPEEDS.length];
      const cy = wrap(middle, this.heights[card.column]) * zoom;
      // Bir ekran zaxira: rasm kirishidan oldin yuklanib ulgursin
      const near = Math.abs(cx) < vw + this.width && Math.abs(cy) < vh * 1.5 + (height * zoom) / 2;
      card.el.style.visibility = near ? "" : "hidden";
      if (!near) continue;
      card.el.style.transform =
        `translate3d(${(vw / 2 + cx - this.width / 2).toFixed(2)}px, ` +
        `${(vh / 2 + cy - height / 2).toFixed(2)}px, 0) scale(${zoom.toFixed(4)})`;
    }
  };
}
