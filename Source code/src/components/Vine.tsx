import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from 'framer-motion';

type Leaf = { x: number; y: number; turn: number; size: number; at: number; kind: number; flip: number; tilt: number };
type Slice = { x: number; y: number; angle: number; width: number };
type Tendril = { d: string; at: number };

/** A leaf unfolds from its stalk as the branch reaches it. */
function VineLeaf({ leaf, progress }: { leaf: Leaf; progress: MotionValue<number> }) {
  const still = useReducedMotion();
  const grow = useTransform(progress, [leaf.at, leaf.at + 0.06], [0, 1]);
  const scale = useTransform(grow, (g) => (still ? 1 : g));
  const rotate = useTransform(grow, (g) => leaf.turn - (still ? 0 : 55 * (1 - g)));
  return (
    <motion.img src={`./art/leaf-${leaf.kind}.webp`} alt="" decoding="async" className="vine-leaf"
      style={{ left: leaf.x, top: leaf.y, width: leaf.size, scale, rotate, rotateX: leaf.tilt, scaleY: useTransform(scale, (s) => s * leaf.flip) }} />
  );
}

/** A thin curling tendril. */
function VineTendril({ tendril, progress }: { tendril: Tendril; progress: MotionValue<number> }) {
  const still = useReducedMotion();
  const pathLength = useTransform(progress, [tendril.at, tendril.at + 0.1], [0, 1]);
  const opacity = useTransform(progress, [tendril.at, tendril.at + 0.01], [0, 1]);
  const style = still ? undefined : { pathLength, opacity };
  return (
    <g fill="none" strokeLinecap="round">
      <motion.path d={tendril.d} stroke="#3d5f33" strokeWidth="2.4" style={style} />
      <motion.path d={tendril.d} stroke="#86a864" strokeWidth="1.1" style={style} />
    </g>
  );
}

/** One branch, winding from flower to flower and growing with the scroll.
    A photo-like bark texture (stem.webp: woody at the base, fresh green at the tip) is wrapped
    along the path in thin slices. It measures where the flowers sit, so it always meets them. */
export default function Vine({ garden }: { garden: RefObject<HTMLDivElement> }) {
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [stops, setStops] = useState<{ x: number; y: number; r: number; cross: number }[]>([]);
  const [leaves, setLeaves] = useState<Leaf[]>([]);
  const [tendrils, setTendrils] = useState<Tendril[]>([]);
  const canvas = useRef<HTMLCanvasElement>(null);
  const shoot = useRef<HTMLCanvasElement>(null);
  const { scrollYProgress } = useScroll({ target: garden, offset: ['start 0.8', 'end 0.85'] });
  const grown = useSpring(scrollYProgress, { stiffness: 60, damping: 20 });
  const still = useReducedMotion();

  useEffect(() => {
    const el = garden.current;
    if (!el) return;
    const measure = () => {
      const home = el.getBoundingClientRect();
      setBox({ w: Math.round(home.width), h: Math.round(home.height) });
      let above = 0;
      setStops([...el.querySelectorAll<HTMLElement>('.plant')].map((plant, i) => {
        const f = plant.querySelector('.plant-flower')!.getBoundingClientRect();
        const card = plant.querySelector<HTMLElement>('.plant-card')!;
        const top = plant.offsetTop + card.offsetTop;
        const cross = i ? (above + top) / 2 : top - 52;
        above = top + card.offsetHeight;
        return { x: f.left - home.left + f.width / 2, y: f.top - home.top + f.height / 2, r: f.width / 2, cross };
      }));
    };
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, [garden]);

  /* Upright at every flower, level where it crosses, and it only crosses in the gaps between cards. */
  const d = useMemo(() => {
    if (!stops.length) return '';
    let { x, y } = { x: box.w / 2, y: 0 };
    let path = `M${x} ${y}`;
    for (const s of stops) {
      const mid = (x + s.x) / 2, reach = (s.x - x) * 0.3, c = s.cross;
      path += `C${x} ${y + (c - y) * 0.94} ${mid - reach} ${c - 5} ${mid} ${c}C${mid + reach} ${c + 5} ${s.x} ${s.y - (s.y - c) * 0.94} ${s.x} ${s.y}`;
      ({ x, y } = s);
    }
    const way = x > box.w / 2 ? -1 : 1, left = box.h - y;
    return `${path}C${x} ${y + left * 0.75} ${x + way * 46} ${y + left} ${x + way * 84} ${y + left * 0.9}C${x + way * 112} ${y + left * 0.82} ${x + way * 98} ${y + left * 0.68} ${x + way * 80} ${y + left * 0.76}`;
  }, [stops, box]);

  useEffect(() => {
    const paper = canvas.current, tipPaper = shoot.current;
    if (!paper || !tipPaper || !d) return;
    const small = box.w < 700;
    const guide = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    guide.setAttribute('d', d);
    const total = guide.getTotalLength(), STEP = 2, count = Math.floor(total / STEP);
    const base = small ? 11 : 17, tip = small ? 3 : 4;

    /* Where leaves sprout. The branch thickens a little at each of these joints. */
    const joints: number[] = [];
    for (let at = small ? 44 : 60, i = 0; at < total * 0.95; at += (small ? 50 : 72) * (0.7 + ((i * 37) % 10) / 14), i++) joints.push(at);

    /* A real branch is never a perfect curve: it wanders, and its width swells and narrows. */
    const slices: Slice[] = [];
    for (let i = 0; i <= count; i++) {
      const at = i * STEP, t = i / count;
      const p = guide.getPointAtLength(at), q = guide.getPointAtLength(Math.min(total, at + 1.5)), o = guide.getPointAtLength(Math.max(0, at - 1.5));
      const angle = Math.atan2(q.y - o.y, q.x - o.x);
      const off = (Math.sin(at * 0.031) * 2.6 + Math.sin(at * 0.083 + 2) * 1.3) * (small ? 0.6 : 1) * Math.min(1, (1 - t) * 12);
      let swell = 1 + Math.sin(at * 0.047) * 0.07 + Math.sin(at * 0.17) * 0.04;
      for (const j of joints) if (Math.abs(j - at) < 16) swell += 0.34 * Math.exp(-(((j - at) / 6) ** 2));
      slices.push({ x: p.x - Math.sin(angle) * off, y: p.y + Math.cos(angle) * off, angle, width: (tip + (base - tip) * (1 - t) ** 0.75) * swell });
    }

    const near = (x: number, y: number, k: number) => stops.some((s) => Math.hypot(s.x - x, s.y - y) < s.r * k);
    const next: Leaf[] = [], curls: Tendril[] = [];
    joints.forEach((at, i) => {
      const s = slices[Math.min(slices.length - 1, Math.round(at / STEP))];
      if (near(s.x, s.y, 0.8)) return;
      const side = i % 2 ? 1 : -1, along = (s.angle * 180) / Math.PI;
      const size = (small ? 30 : 62) * (0.68 + ((i * 29) % 10) / 13) * (1 - (at / total) * 0.25);
      next.push({ x: s.x, y: s.y, turn: along + side * (38 + ((i * 53) % 34)), size, at: at / total + 0.006, kind: 1 + ((i * 3) % 4), flip: side, tilt: ((i * 47) % 50) - 10 });
      if (i % 3 === 0) next.push({ x: s.x, y: s.y, turn: along - side * (24 + ((i * 31) % 30)), size: size * 0.6, at: at / total + 0.014, kind: 3, flip: -side, tilt: 20 });
      if (i % 5 === 2 && !small) {
        const r = small ? 0.6 : 1, a = s.angle - side * 1.1, X = (l: number, n: number) => `${(s.x + (Math.cos(a) * l - Math.sin(a) * n * side) * r).toFixed(1)} ${(s.y + (Math.sin(a) * l + Math.cos(a) * n * side) * r).toFixed(1)}`;
        curls.push({ at: at / total, d: `M${X(0, 0)}C${X(16, -3)} ${X(30, 4)} ${X(40, -6)}C${X(50, -18)} ${X(66, -12)} ${X(62, 0)}C${X(58, 10)} ${X(46, 5)} ${X(50, -3)}C${X(53, -8)} ${X(59, -4)} ${X(56, 0)}` });
      }
    });
    setLeaves(next);
    setTendrils(curls);

    const dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(11e6 / (box.w * box.h)));
    paper.width = box.w * dpr;
    paper.height = box.h * dpr;
    const ink = paper.getContext('2d');
    const tipInk = tipPaper.getContext('2d');
    if (!ink || !tipInk) return;
    tipPaper.width = tipPaper.height = 160 * dpr;
    const bark = new Image();
    let drawn = 0, ready = false;
    const slice = (on: CanvasRenderingContext2D, i: number, x: number, y: number, thin: number) => {
      const s = slices[i], c = Math.cos(s.angle) * dpr, n = Math.sin(s.angle) * dpr, w = s.width * thin;
      on.setTransform(c, n, -n, c, (s.x - x) * dpr, (s.y - y) * dpr);
      on.drawImage(bark, (i / count) * (bark.width - 6), 0, 5, bark.height, -0.6, -w / 2, STEP + 1.6, w);
    };
    /* The settled part stays on the big canvas. The last stretch, the growing shoot, tapers to a
       point on a small canvas that travels with it. */
    const SHOOT = 34;
    const draw = (progress: number) => {
      if (!ready) return;
      const end = Math.round(Math.min(1, Math.max(0, progress)) * count), want = Math.max(0, end - SHOOT);
      if (want < drawn) { ink.setTransform(1, 0, 0, 1, 0, 0); ink.clearRect(0, 0, paper.width, paper.height); drawn = 0; }
      for (let i = drawn; i < want; i++) slice(ink, i, 0, 0, 1);
      drawn = want;
      const at = slices[want], x = at.x - 80, y = at.y - 80;
      tipPaper.style.transform = `translate(${x}px, ${y}px)`;
      tipInk.setTransform(1, 0, 0, 1, 0, 0);
      tipInk.clearRect(0, 0, tipPaper.width, tipPaper.height);
      for (let i = want; i < end; i++) slice(tipInk, i, x, y, Math.max(0.12, Math.sqrt((end - i) / SHOOT)));
    };
    bark.onload = () => { ready = true; draw(still ? 1 : grown.get()); };
    bark.src = './art/stem.webp';
    return still ? undefined : grown.on('change', draw);
  }, [d, box, stops, grown, still]);

  return (
    <div className="vine" aria-hidden="true">
      <canvas ref={canvas} style={{ width: box.w, height: box.h }} />
      <canvas ref={shoot} style={{ width: 160, height: 160 }} />
      <svg width={box.w} height={box.h}>{tendrils.map((t, i) => <VineTendril key={i} tendril={t} progress={grown} />)}</svg>
      {leaves.map((leaf, i) => <VineLeaf key={i} leaf={leaf} progress={grown} />)}
    </div>
  );
}
