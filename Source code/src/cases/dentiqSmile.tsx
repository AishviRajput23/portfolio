import { useEffect, useRef, useState } from 'react';
import { RotateCcw, Sparkles } from 'lucide-react';

/* The opening: a row of teeth to brush. How much gets brushed becomes the smile score, as it would in the app. */
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Widths of the lower front teeth, outside to middle to outside. */
const WIDTHS = [1.25, 1.2, 1.02, 1, 0.92, 0.98, 1.06, 1.06, 0.98, 0.92, 1, 1.02, 1.2, 1.25];
type Foam = { x: number; y: number; r: number; life: number; max: number };

export default function Smile() {
  const canvas = useRef<HTMLCanvasElement>(null), brush = useRef<HTMLImageElement>(null), stage = useRef<HTMLDivElement>(null);
  const api = useRef<{ auto: () => void; reset: () => void }>();
  const [score, setScore] = useState(0), [time, setTime] = useState(0);

  useEffect(() => {
    const cv = canvas.current!, box = stage.current!, img = brush.current!, g = cv.getContext('2d')!, film = document.createElement('canvas'), fg = film.getContext('2d')!;
    let W = 0, H = 0, dpr = 1, teeth: { x: number; w: number; path: Path2D }[] = [], cells: { x: number; y: number; done: boolean }[] = [], foam: Foam[] = [], frame = 0, last = 0, spent = 0, lastScore = -1, at = { x: 0, y: 0 }, held = false, route: { x: number; y: number }[] = [], seen = true, gone = false;
    const R = () => Math.max(30, Math.min(64, W * 0.05));
    const lay = () => {
      const b = box.getBoundingClientRect(); if (!b.width || (Math.abs(b.width - W) < 1 && Math.abs(b.height - H) < 90)) return;
      W = b.width; H = b.height; dpr = Math.min(devicePixelRatio, 2); for (const c of [cv, film]) { c.width = W * dpr; c.height = H * dpr; } cv.style.height = `${H}px`; g.setTransform(dpr, 0, 0, dpr, 0, 0); fg.setTransform(dpr, 0, 0, dpr, 0, 0);
      const list = W < 700 ? WIDTHS.slice(4, 10) : W < 1100 ? WIDTHS.slice(2, 12) : WIDTHS, unit = (W + 40) / list.reduce((a, v) => a + v, 0); let x = -20;
      teeth = list.map((k, i) => { const w = k * unit, bow = Math.abs((i + 0.5) / list.length - 0.5) * 2, top = H * (0.1 + 0.05 * Math.sin(i * 2.3) + bow * bow * 0.06), r = Math.min(w * 0.36, 60), p = new Path2D(); const l = x + 2, e = x + w - 2, floor = H * 0.86;
        p.moveTo(l + w * 0.1, floor); p.bezierCurveTo(l, H * 0.6, l, top + r * 2, l, top + r); p.quadraticCurveTo(l, top, l + r, top); p.quadraticCurveTo((l + e) / 2, top + r * 0.14, e - r, top); p.quadraticCurveTo(e, top, e, top + r); p.bezierCurveTo(e, top + r * 2, e, H * 0.6, e - w * 0.1, floor); p.closePath(); x += w; return { x: l, w, path: p }; });
      const gap = Math.max(12, W / 90); cells = []; for (const t of teeth) for (let cx = t.x + gap; cx < t.x + t.w - gap * 0.5; cx += gap) for (let cy = H * 0.12; cy < H * 0.68; cy += gap) if (cx > 6 && cx < W - 6 && g.isPointInPath(t.path, cx * dpr, cy * dpr)) cells.push({ x: cx, y: cy, done: false });
      smear(); foam = []; route = []; at = { x: W * 0.62, y: H * 0.3 }; place(); wake();
    };
    /** The film to brush away: soft yellow, with a few darker spots. */
    const smear = () => {
      fg.globalCompositeOperation = 'source-over'; fg.clearRect(0, 0, W, H); let n = 3; const rnd = () => (n = (n * 16807) % 2147483647) / 2147483647;
      for (const t of teeth) { fg.save(); fg.clip(t.path); const q = fg.createLinearGradient(0, 0, 0, H * 0.75); q.addColorStop(0, 'rgba(243,218,138,.78)'); q.addColorStop(1, 'rgba(226,182,92,.95)'); fg.fillStyle = q; fg.fillRect(t.x - 4, 0, t.w + 8, H); for (let i = 0; i < 9; i++) { fg.fillStyle = `rgba(190,138,58,${0.05 + rnd() * 0.08})`; fg.beginPath(); fg.ellipse(t.x + rnd() * t.w, H * (0.2 + rnd() * 0.5), 8 + rnd() * 30, 6 + rnd() * 18, rnd() * 3, 0, 7); fg.fill(); } fg.restore(); }
    };
    const place = () => { img.style.transform = `translate3d(${at.x}px, ${at.y}px, 0) rotate(${held || route.length ? Math.sin(performance.now() / 45) * 1.6 : 0}deg)`; };
    const scrub = (x: number, y: number) => {
      const r = R(); fg.globalCompositeOperation = 'destination-out'; fg.lineCap = 'round'; fg.lineWidth = r * 2; fg.strokeStyle = '#000'; fg.beginPath(); fg.moveTo(at.x, at.y); fg.lineTo(x, y + 0.01); fg.stroke();
      const dx = x - at.x, dy = y - at.y, L = dx * dx + dy * dy || 1; for (const c of cells) if (!c.done) { const k = Math.min(1, Math.max(0, ((c.x - at.x) * dx + (c.y - at.y) * dy) / L)); if (Math.hypot(c.x - at.x - dx * k, c.y - at.y - dy * k) < r) c.done = true; }
      if (teeth.some((t) => g.isPointInPath(t.path, x * dpr, y * dpr))) for (let i = 0; i < 2 && foam.length < 160; i++) { const a = Math.random() * 7, d = Math.random() * r; foam.push({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, r: 5 + Math.random() * r * 0.32, life: 0, max: 900 + Math.random() * 1700 }); }
      at = { x, y };
    };
    const count = () => { const s = cells.length ? Math.round((cells.filter((c) => c.done).length / cells.length) * 100) : 0, v = s >= 97 ? 100 : s; if (v === 100 && lastScore !== 100) { fg.globalCompositeOperation = 'source-over'; fg.clearRect(0, 0, W, H); } if (v !== lastScore) { lastScore = v; setScore(v); setTime(Math.round(spent / 1000)); } };
    const paint = () => {
      g.clearRect(0, 0, W, H);
      for (const t of teeth) { const q = g.createLinearGradient(t.x, 0, t.x + t.w, 0); q.addColorStop(0, '#dfeef0'); q.addColorStop(0.22, '#ffffff'); q.addColorStop(0.75, '#ffffff'); q.addColorStop(1, '#cfe2e6'); g.fillStyle = q; g.fill(t.path); g.fillStyle = 'rgba(255,255,255,.95)'; g.strokeStyle = 'rgba(20,80,78,.16)'; g.lineWidth = 2; g.stroke(t.path); }
      g.drawImage(film, 0, 0, W, H);
      for (const t of teeth) { g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(t.x + t.w * 0.24, H * 0.36, Math.min(9, t.w * 0.06), H * 0.1, 0.04, 0, 7); g.fill(); }
      g.beginPath(); g.moveTo(0, H); g.lineTo(0, H * 0.72); for (const t of teeth) { g.bezierCurveTo(t.x + t.w * 0.12, H * 0.6, t.x + t.w * 0.2, H * 0.79, t.x + t.w * 0.5, H * 0.79); g.bezierCurveTo(t.x + t.w * 0.8, H * 0.79, t.x + t.w * 0.88, H * 0.6, t.x + t.w, H * 0.6); } g.lineTo(W, H); g.closePath(); const q = g.createLinearGradient(0, H * 0.6, 0, H); q.addColorStop(0, '#ff9aa2'); q.addColorStop(1, '#f77f8b'); g.fillStyle = q; g.fill();
      for (const f of foam) { const k = f.life / f.max, s = Math.min(1, k * 8) * (k > 0.75 ? 1 - (k - 0.75) * 4 : 1); if (s <= 0) continue; g.fillStyle = 'rgba(255,255,255,.94)'; g.strokeStyle = 'rgba(90,170,190,.35)'; g.lineWidth = 1.5; g.beginPath(); g.arc(f.x, f.y, f.r * s, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(190,232,240,.8)'; g.beginPath(); g.arc(f.x + f.r * 0.28 * s, f.y + f.r * 0.3 * s, f.r * 0.32 * s, 0, 7); g.fill(); }
    };
    const loop = (t: number) => {
      const dt = Math.min(40, t - last || 16); last = t;
      if (route.length) { let step = dt * Math.max(1.1, W / 900); while (step > 0 && route.length) { const n = route[0], d = Math.hypot(n.x - at.x, n.y - at.y), k = Math.min(1, step / (d || 1)); scrub(at.x + (n.x - at.x) * k, at.y + (n.y - at.y) * k); step -= d; if (k >= 1) route.shift(); } spent += dt; count(); } else if (held) { spent += dt; count(); }
      for (const f of foam) f.life += dt; foam = foam.filter((f) => f.life < f.max); place(); paint(); frame = (foam.length || route.length || held) && seen && !gone ? requestAnimationFrame(loop) : 0;
    };
    const wake = () => { if (!frame && !gone) { last = performance.now(); frame = requestAnimationFrame(loop); } };
    const zig = (from: number, to: number) => { const o = []; let up = true; for (let x = from; x <= to; x += R() * 1.1) { o.push({ x, y: up ? H * 0.68 : H * 0.12 }, { x: x + R() * 0.5, y: up ? H * 0.68 : H * 0.12 }); up = !up; } return o; };
    const spot = (e: PointerEvent) => { const b = cv.getBoundingClientRect(); return { x: e.clientX - b.left, y: Math.min(H * 0.8, e.clientY - b.top) }; };
    const move = (e: PointerEvent) => { const p = spot(e); if (e.pointerType === 'mouse' || held) { route = []; if (!held) { held = true; at = p; } scrub(p.x, p.y); wake(); } };
    const down = (e: PointerEvent) => { route = []; held = true; at = spot(e); scrub(at.x, at.y); wake(); }, up = () => { held = false; };
    cv.addEventListener('pointermove', move); cv.addEventListener('pointerdown', down); for (const n of ['pointerup', 'pointerleave', 'pointercancel']) cv.addEventListener(n, up as EventListener);
    api.current = { auto: () => { if (still()) { cells.forEach((c) => { c.done = true; }); fg.globalCompositeOperation = 'destination-out'; fg.fillRect(0, 0, W, H); count(); wake(); return; } at = { x: 0, y: H * 0.12 }; route = zig(0, W + R()); wake(); }, reset: () => { spent = 0; lastScore = -1; cells.forEach((c) => { c.done = false; }); smear(); count(); wake(); } };
    const ro = new ResizeObserver(lay); ro.observe(box); lay();
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); }); io.observe(box);
    // One short stroke on arrival, to show what the brush does.
    const hint = still() ? 0 : window.setTimeout(() => { if (!held && lastScore < 1) { at = { x: W * 0.6, y: H * 0.14 }; route = zig(W * 0.6, W * 0.6 + R() * 2.6); wake(); } }, 1300);
    return () => { gone = true; clearTimeout(hint); cancelAnimationFrame(frame); ro.disconnect(); io.disconnect(); };
  }, []);

  const done = score >= 97;
  return (
    <header className="sm">
      <div className="sm-top">
        <div><h2 id="project-title">DentIQ</h2><p>An AI-powered sustainable toothbrush with a companion app for oral health.</p></div>
        <div className="sm-score" aria-live="off">
          <svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="50" /><circle cx="60" cy="60" r="50" pathLength={100} strokeDasharray={`${score} 100`} transform="rotate(-90 60 60)" style={{ opacity: score ? 1 : 0 }} /></svg><b>{score}</b>
          <p><strong>{done ? 'Great job!' : 'Smile score'}</strong>{done ? `Every tooth, in ${time} seconds.` : score ? 'Keep going.' : 'Brush the teeth.'}</p>
          <button type="button" onClick={() => (done ? api.current?.reset() : api.current?.auto())}>{done ? <RotateCcw size={18} aria-hidden="true" /> : <Sparkles size={18} aria-hidden="true" />}{done ? 'Again' : 'Brush for me'}</button>
        </div>
      </div>
      <div className="sm-stage" ref={stage}><canvas ref={canvas} role="img" aria-label="A row of teeth covered in a yellow film. Drag the toothbrush across them to clean them." /><img ref={brush} src="./art/dq-cursor.webp" alt="" draggable={false} /></div>
    </header>
  );
}
