import { useEffect, useRef } from 'react';
import type { MotionValue } from 'framer-motion';

/** A real 3D flower, modelled petal by petal and filmed from 48 sides, or 96 for the deep rose (public/flowers).
    Between two pictures, both are turned to the exact angle and blended, so the turn is smooth.
    turn: extra turns, for example from the scroll. open: buds open and close with it (needs a *-open sheet). */
const BUDS = 20, BUD_COLS = 5, TAU = Math.PI * 2;
const lean = (a: number) => (36.5 - 18.5 * Math.cos(a)) * (Math.PI / 180); // the same path the camera took
/* From low down, these domed flowers look like half a flower. So they sway around their open face instead of going all the way round. */
const DOMED = ['white', 'purple', 'gold', 'mint'];
const sheets = new Map<string, Promise<HTMLImageElement>>();
const load = (src: string) => {
  if (!sheets.has(src)) sheets.set(src, new Promise((done) => { const img = new Image(); img.onload = () => done(img); img.src = src; }));
  return sheets.get(src)!;
};

export default function Flower3D({ flower, turn, start = 0, speed = 0.02, open }: { flower: string; turn?: MotionValue<number>; start?: number; speed?: number; open?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const wanted = useRef(open);
  wanted.current = open;
  useEffect(() => {
    const canvas = ref.current!, ink = canvas.getContext('2d')!;
    const SIDES = flower === 'red' ? 96 : 48, COLS = flower === 'red' ? 12 : 8, still = matchMedia('(prefers-reduced-motion: reduce)').matches, buds = wanted.current !== undefined, sways = !buds && DOMED.includes(flower);
    let side: HTMLImageElement | undefined, bud: HTMLImageElement | undefined, frame = 0, last = 0, angle = start * TAU, bloom = still || !buds ? 1 : 0, gone = false;
    const size = () => { const w = Math.round(canvas.clientWidth * Math.min(devicePixelRatio || 1, 2)); if (w && w !== canvas.width) canvas.width = canvas.height = w; };
    const cell = (img: HTMLImageElement, i: number, cols: number, alpha = 1) => {
      const s = img.naturalWidth / cols, w = canvas.width; ink.globalAlpha = alpha;
      ink.drawImage(img, (i % cols) * s, Math.floor(i / cols) * s, s, s, -w / 2, -w / 2, w, w);
    };
    const draw = () => {
      const w = canvas.width; ink.setTransform(1, 0, 0, 1, 0, 0); ink.clearRect(0, 0, w, w);
      if (bloom < 1 && bud) {
        const at = bloom * (BUDS - 1), i = Math.floor(at), t = at - i; ink.setTransform(1, 0, 0, 1, w / 2, w / 2);
        cell(bud, i, BUD_COLS, 1 - t); ink.globalCompositeOperation = 'lighter'; cell(bud, Math.min(BUDS - 1, i + 1), BUD_COLS, t); ink.globalCompositeOperation = 'source-over';
        return;
      }
      if (!side) return;
      const spun = angle + (turn?.get() ?? 0) * TAU, facing = sways ? 0.9 * Math.sin(spun) : spun;
      const a = ((facing % TAU) + TAU) % TAU, step = TAU / SIDES, first = Math.floor(a / step), t = Math.min(1, Math.max(0, (a / step - first) * 1.6 - 0.3));
      const now = Math.cos(lean(a)), bend = flower === 'red' ? 0.47 + 0.28 * Math.cos(a) : 1; // a rose is deep, so it bends less
      const put = (i: number, alpha: number) => {
        const d = (a - i * step) * bend, shot = Math.cos(lean(i * step));
        ink.setTransform(Math.cos(d), -now * Math.sin(d), Math.sin(d) / shot, (now * Math.cos(d)) / shot, w / 2, w / 2);
        cell(side!, i % SIDES, COLS, alpha);
      };
      put(first, 1 - t);
      ink.globalCompositeOperation = 'lighter'; // adds the two up to exactly one whole flower
      put(first + 1, t);
      ink.globalCompositeOperation = 'source-over';
    };
    const tick = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000); last = t;
      if (buds) {
        const goal = wanted.current ? 1 : 0;
        if (bud && bloom !== goal) { if (bloom === 1) angle = 0; bloom = goal ? Math.min(1, bloom + dt / 1.7) : Math.max(0, bloom - dt / 1); }
        else if (bloom === 1) angle += dt * speed * TAU;
      } else angle += dt * speed * TAU;
      draw(); frame = requestAnimationFrame(tick);
    };
    const small = innerWidth < 768 ? '-s' : '';
    const seen = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame);
      if (!e.isIntersecting) return;
      size();
      load(`./flowers/${flower}${small}.webp`).then((img) => { side = img; if (still && !gone) draw(); });
      if (buds && !still) load(`./flowers/${flower}-open${small}.webp`).then((img) => { bud = img; });
      if (!still) { last = performance.now(); frame = requestAnimationFrame(tick); }
    }, { rootMargin: '200px' });
    const watch = new ResizeObserver(() => { size(); draw(); });
    seen.observe(canvas); watch.observe(canvas);
    return () => { gone = true; cancelAnimationFrame(frame); seen.disconnect(); watch.disconnect(); };
  }, [flower, turn, start, speed]);
  return <canvas ref={ref} className="flower-3d" aria-hidden="true" />;
}
