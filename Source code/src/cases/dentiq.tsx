import { useEffect, useRef, useState, type PointerEvent as PE, type ReactNode } from 'react';
import AppDemo from './dentiqApp';
import Wires from './dentiqWires';
import Smile from './dentiqSmile';
import './dentiq.css';

/* DentIQ. The page behaves like the product: you brush, you get a score, you take the brush apart, you pump it.
   The product comes from her three sketches and her own description. */

const STOPS = ['Brush', 'The idea', 'Take apart', 'Pump', 'Wireframes', 'App', 'Sketches'];
const id = (i: number) => `dq-${i}`;
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
type Pose = { turn: number; apart: number; cut: number; stroke: number; foam: number; lean: number; y: number; len: number; wide: number; side: number;
  /** Slow motion: every stage of the pump set by hand, 0 to 1. clock is in seconds. */
  slow: number; drip: number; air: number; fizz: number; sip: number; clock: number };
type Points = Record<string, [number, number]>;
type Brush = { set: (s: Partial<Pose>) => void; jump: (s: Partial<Pose>) => void; spin: (v: number) => void; stop: () => void };
declare global { interface Window { brushModel?: (c: HTMLCanvasElement, onDraw?: (p: Points, now: Pose, unit: number) => void) => Brush } }

let loading: Promise<void> | undefined;
const load = () => (window.brushModel ? Promise.resolve() : (loading ??= new Promise<void>((ok, no) => { const s = document.createElement('script'); s.src = './rough.js'; s.onload = () => ok(); s.onerror = () => { loading = undefined; no(); }; document.head.append(s); })));
function useBrush(ready: (b: Brush) => void, onDraw?: (p: Points, now: Pose, unit: number) => void) {
  const canvas = useRef<HTMLCanvasElement>(null), brush = useRef<Brush>(), [failed, setFailed] = useState(false);
  useEffect(() => {
    let gone = false;
    load().then(() => { if (gone) return; brush.current = window.brushModel!(canvas.current!, onDraw); ready(brush.current); }).catch(() => setFailed(true));
    return () => { gone = true; brush.current?.stop(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return { canvas, brush, failed };
}

/* ---------- Take apart ---------- */
const PARTS: [string, string, string][] = [
  ['base', 'Floss spool', 'Wound up in the cap'], ['shell', 'Metal handle', 'Light, with a ribbed grip'], ['pod', 'Paste pod', 'Holds the foam paste'], ['dip', 'Dip tube', 'Draws the paste up'], ['valve', 'One-way valve', 'Stops it running back'],
  ['spring', 'Spring', 'Pushes the pump back up'], ['piston', 'Piston', 'Squeezes the paste'], ['mesh', 'Mesh', 'Turns it into foam'], ['top', 'Neck', 'Twists off'], ['head', 'Brush head', 'Foam comes out here'], ['chip', 'AI sensor chip', 'Tracks your brushing'],
];
function Apart() {
  const tags = useRef<Record<string, HTMLLIElement | null>>({}), box = useRef<HTMLDivElement>(null), tall = () => innerWidth < 900;
  const [k, setK] = useState(0), touched = useRef(false);
  const pose = (v: number): Partial<Pose> => (tall() ? { lean: 0, apart: v, len: 26 + 27 * v, y: 9.6 + 0.6 * v, wide: 10, side: 0.16 } : { lean: -Math.PI / 2, apart: v, len: 28 + 28 * v, y: 9.3 + 1.6 * v, wide: 8, side: 0 });
  const { canvas, brush, failed } = useBrush((b) => b.jump({ ...pose(0), turn: 0.45 }), (p, now, unit) => PARTS.forEach(([n], i) => {
    const el = tags.current[n]; if (!el) return; const up = tall(), o = Math.min(1, Math.max(0, now.apart * 3 - 2));
    el.style.opacity = String(o); el.style.visibility = o < 0.02 ? 'hidden' : 'visible'; const [x, y] = p[n];
    if (up) { el.style.transform = `translate(${x}px, ${y}px)`; el.style.setProperty('--reach', `${Math.round(unit * 2.4)}px`); } else { el.style.transform = `translate(${x}px, ${y}px)`; el.style.setProperty('--reach', `${Math.round(unit * 2.2 + (i % 4 > 1 ? 78 : 14))}px`); }
  }));
  const go = (v: number) => { setK(v); brush.current?.set(pose(v / 100)); };
  useEffect(() => { // comes apart by itself the first time it is seen
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !touched.current) { touched.current = true; setTimeout(() => go(100), 500); io.disconnect(); } }, { threshold: 0.6 }); io.observe(box.current!); return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <section id={id(2)} className="dq-stop ap" aria-labelledby="ap-title">
      <div className="ap-head"><h3 id="ap-title">Everything in one brush</h3><p>A lightweight metal body holds the paste, the pump, the floss and the sensor.</p></div>
      <div className="ap-stage" ref={box}>{failed ? <img src="./art/dq-brush.webp" alt="" /> : <canvas ref={canvas} role="img" aria-label="3D model of the toothbrush, pulled apart into eleven parts" />}
        <ul>{PARTS.map(([n, h, t], i) => <li key={n} ref={(el) => { tags.current[n] = el; }} className={i % 2 ? 'low' : 'high'}><span><b>{h}</b>{t}</span></li>)}</ul></div>
      <label className="ap-pull"><span>Together</span><input id="ap-pull" type="range" min={0} max={100} value={k} aria-label="Pull the brush apart" onChange={(e) => { touched.current = true; go(+e.target.value); }} /><span>Apart</span></label>
    </section>
  );
}

/* ---------- Pump ---------- */
/** Each step sits beside the part that does it. [side, part it points to, title, line] */
/** One press in slow motion. [name, seconds, side the words sit on, part they point at, title, words, camera height, how much fits in view] */
type Step = { name: string; secs: number; side: 'l' | 'r'; part: string; dy: number; ring: number; title: string; text: ReactNode; y: number; len: number };
const STEPS: Step[] = [
  { name: 'Push', secs: 3.4, side: 'r', part: 'spring', dy: 0, ring: 1.15, title: 'You push down', text: <>The top slides into the handle and squeezes out one dose of <em className="paste">paste</em>.</>, y: 9.3, len: 9 },
  { name: 'Air', secs: 3.4, side: 'l', part: 'mesh', dy: -0.6, ring: 0, title: 'Air rushes in', text: <><em className="air">Air</em> comes in through the sides and meets the <em className="paste">paste</em>.</>, y: 10.6, len: 7.4 },
  { name: 'Mesh', secs: 3.4, side: 'r', part: 'mesh', dy: 0, ring: 1.5, title: 'The mesh makes foam', text: <><em className="paste">Paste</em> and <em className="air">air</em> squeeze through tiny holes and turn into <em className="foam">foam</em>.</>, y: 11.2, len: 6.6 },
  { name: 'Foam', secs: 3.6, side: 'l', part: 'head', dy: 0, ring: 1.75, title: 'Foam reaches the bristles', text: <>The <em className="foam">foam</em> climbs the hollow neck and comes out, ready to brush.</>, y: 15.4, len: 11.4 },
  { name: 'Refill', secs: 3.6, side: 'r', part: 'spring', dy: 0, ring: 1.15, title: 'You let go', text: <>The spring lifts the top back up, and that pulls in the next dose of <em className="paste">paste</em>.</>, y: 8.1, len: 9.6 },
];
const smooth = (x: number) => { const c = Math.min(1, Math.max(0, x)); return c * c * (3 - 2 * c); };
/** What the brush looks like t seconds into step i. The part moves for about two seconds, then rests so you can read. */
function scene(i: number, t: number, clock: number): Partial<Pose> {
  const k = smooth((t - 0.45) / 1.9), from = STEPS[(i + STEPS.length - 1) % STEPS.length], to = STEPS[i], pan = smooth(t / 0.8);
  return {
    slow: 1, clock, turn: -Math.PI / 2, cut: 1, lean: 0, side: 0, apart: 0, wide: innerWidth < 900 ? 5.6 : 6,
    y: from.y + (to.y - from.y) * pan, len: from.len + (to.len - from.len) * pan,
    stroke: i === 0 ? k : i === 4 ? 1 - k : 1, drip: i === 0 ? smooth((t - 0.65) / 1.9) : i === 4 ? 0 : 1, air: i === 0 || i === 4 ? 0 : i === 1 ? k : 1,
    fizz: i < 2 ? 0 : i === 2 ? k * 0.8 : i === 3 ? 0.8 + 0.2 * k : 1, foam: i < 2 ? 0 : i === 2 ? 0.15 * k : i === 3 ? 0.15 + 0.85 * k : 1, sip: i === 4 ? smooth((t - 0.4) / 0.3) * (1 - smooth((t - 2.3) / 0.4)) : 0,
  };
}
function Pump() {
  const [step, setStep] = useState(0), [playing, setPlaying] = useState(() => !still());
  const box = useRef<HTMLDivElement>(null), say = useRef<HTMLDivElement>(null), wire = useRef<SVGPathElement>(null), ring = useRef<SVGCircleElement>(null), arrows = useRef<SVGGElement>(null), bars = useRef<(HTMLElement | null)[]>([]);
  const at = useRef({ i: 0, t: still() ? 5 : 0, clock: 0, wrap: false }), on = useRef(playing); on.current = playing;
  const { canvas, brush, failed } = useBrush((b) => b.jump(scene(0, at.current.t, 0)), (p, _n, unit) => {
    const s = STEPS[at.current.i], el = say.current, [px, py] = p[s.part], y = py - s.dy * unit, way = s.side === 'l' ? -1 : 1, wide = innerWidth >= 900;
    if (!el || !box.current) return;
    const w = box.current.clientWidth, h = box.current.clientHeight, bx = p.mesh[0];
    if (wide) { // the words stand level with the part that is working
      const goal = h / Math.max(s.len, (6 * h) / w), gap = goal * 1.95 + (s.name === 'Air' ? goal * 1.75 : 76), room = w / 2 - gap - 30, half = el.offsetHeight / 2;
      el.style.width = `${Math.min(440, room)}px`; el.style.left = way > 0 ? `${bx + gap}px` : 'auto'; el.style.right = way < 0 ? `${w - bx + gap}px` : 'auto';
      const top = Math.min(h - half - 40, Math.max(half, y)); el.style.top = `${top}px`;
      const x1 = bx + way * (gap - 18), x2 = s.ring ? px + way * unit * s.ring : bx + way * unit * 3.45; wire.current!.setAttribute('d', Math.abs(x1 - x2) > 12 ? `M${x1} ${top}L${x2} ${y}` : '');
    } else { el.removeAttribute('style'); wire.current!.setAttribute('d', ''); }
    ring.current!.setAttribute('cx', `${px}`); ring.current!.setAttribute('cy', `${y}`); ring.current!.setAttribute('r', `${unit * s.ring}`);
    const my = p.mesh[1], spots: [number, number, number][] = [[bx - unit * 2.75, my - unit * 0.1, 90], [0, my + unit * 1.25, 0], [0, 0, 0], [p.top[0] + unit * 1.5, p.top[1], -90], [bx - unit * 2.75, my + unit * 0.2, -90]];
    const [ax, ay, turn] = spots[at.current.i], big = Math.max(0.55, Math.min(1.25, unit / 62)), both = at.current.i === 1;
    arrows.current!.innerHTML = at.current.i === 2 ? '' : (both ? [[bx - unit * 2.75, 0], [bx + unit * 2.75, 180]] : [[ax, turn]]).map(([x, r]) => `<g transform="translate(${x} ${ay}) rotate(${r}) scale(${big})"><path class="${both ? 'air' : ''}" d="M-46 -13H6V-34L48 0L6 34V13H-46Z"/></g>`).join('');
  });
  const show = (i: number) => { at.current = { i, t: still() ? 5 : 0, clock: at.current.clock, wrap: false }; setStep(i); brush.current?.jump(scene(i, at.current.t, at.current.clock)); };
  useEffect(() => {
    let frame = 0, last = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000), a = at.current; last = now; frame = requestAnimationFrame(tick);
      if (!brush.current || !on.current) return;
      a.t += dt; a.clock += dt;
      if (a.t >= STEPS[a.i].secs) { a.t = 0; a.i = (a.i + 1) % STEPS.length; a.wrap = a.i === 0; setStep(a.i); }
      const s = STEPS[a.i]; bars.current.forEach((b, i) => { if (b) b.style.transform = `scaleX(${i < a.i ? 1 : i === a.i ? a.t / s.secs : 0})`; });
      if (canvas.current) canvas.current.style.opacity = `${a.i === 4 ? 1 - smooth((a.t - s.secs + 0.3) / 0.3) : a.wrap ? smooth(a.t / 0.3) : 1}`; // a soft blink, then the next press starts
      brush.current.jump(scene(a.i, a.t, a.clock));
    };
    const io = new IntersectionObserver(([e]) => { cancelAnimationFrame(frame); if (e.isIntersecting) { last = performance.now(); frame = requestAnimationFrame(tick); } }, { threshold: 0.35 });
    io.observe(box.current!); return () => { io.disconnect(); cancelAnimationFrame(frame); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const s = STEPS[step];
  return (
    <section id={id(3)} className="dq-stop pu" aria-labelledby="pu-title">
      <h3 id="pu-title">Paste goes in. Foam comes out.</h3>
      <p className="pu-sub">One press, in slow motion.</p>
      <div className="pu-steps"><ol>{STEPS.map((x, i) => <li key={x.name}><button type="button" aria-current={i === step ? 'step' : undefined} onClick={() => show(i)}><span>{i + 1}</span> {x.name}<i aria-hidden="true"><u ref={(el) => { bars.current[i] = el; }} /></i></button></li>)}</ol>
        <button type="button" className="pu-play" aria-label={playing ? 'Pause' : 'Play'} onClick={() => setPlaying(!playing)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={playing ? 'M7 4h4v16H7zM13 4h4v16h-4z' : 'M7 4l13 8-13 8z'} /></svg></button></div>
      <div className="pu-view" ref={box}>
        <div className="pu-say" ref={say} key={step}><b aria-hidden="true">{step + 1}</b><h4>{s.title}</h4><p>{s.text}</p></div>
        {failed ? <img src="./art/dq-brush.webp" alt="" /> : <canvas ref={canvas} role="img" aria-label="The brush cut in half. Paste rises through the pump, meets air, becomes foam at the mesh, and climbs the neck to the bristles." />}
        <svg className="pu-ink" aria-hidden="true"><path ref={wire} className="wire" /><circle ref={ring} className={s.ring ? '' : 'off'} key={step} /><g ref={arrows} className={`go go-${step}`} /></svg>
      </div>
    </section>
  );
}

/* ---------- The idea ---------- */
const Paste = () => <g><path d="M-34 0L-26 -150H26L34 0Z" fill="#2f74e0" /><path d="M-34 0L-31 -52H31L34 0Z" fill="#fff" /><rect x="-20" y="-178" width="40" height="30" rx="6" fill="#0b3b3e" /><path d="M-15 -132L-19 -66" stroke="#fff" strokeOpacity=".55" strokeWidth="7" strokeLinecap="round" /></g>;
const Plain = () => <g><rect x="-10" y="-190" width="20" height="190" rx="10" fill="#ff7f89" /><path d="M10 -184h20v48H10Z" fill="#fff" stroke="#a9cdd0" strokeWidth="2" /><path d="M10 -172h20M10 -160h20M10 -148h20" stroke="#a9cdd0" strokeWidth="2" /></g>;
const Floss = () => <g><rect x="-36" y="-64" width="72" height="64" rx="16" fill="#ffc145" /><circle cy="-32" r="17" fill="#fff" /><circle cy="-32" r="7" fill="#ffc145" /><path d="M30 -58q34 -10 28 26t20 30" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" /></g>;
function Idea() {
  return (
    <section id={id(1)} className="dq-stop idea" aria-labelledby="idea-title">
      <div className="id-shelf"><div><h3 id="idea-title">It starts at the sink</h3><p>Three things for one job. Floss gets skipped most: only about <Src href="https://stacks.cdc.gov/view/cdc/77006/cdc_77006_DS1.pdf">1 in 3 adults</Src> use it every day.</p><p>And none of them tells you how you did. People brush for about <Src href="https://onlinelibrary.wiley.com/doi/full/10.1111/idh.12840">half the two minutes</Src> dentists advise.</p></div>
        <svg viewBox="0 0 620 520" role="img" aria-label="A bathroom shelf with a tube of toothpaste, a toothbrush and a box of floss under a mirror. The mirror shows a smile with a question mark.">
          <rect x="130" y="14" width="360" height="236" rx="118" fill="#e9fbf8" stroke="#fff" strokeWidth="12" /><path d="M190 60L250 40M176 92L292 52" stroke="#fff" strokeWidth="9" strokeLinecap="round" />
          <path d="M206 104H414Q408 212 310 212T206 104Z" fill="#0b3b3e" /><path d="M222 104H398Q397 136 386 150H234Q223 136 222 104Z" fill="#fff" /><path d="M251 104v45M280 104v46M310 104v46M340 104v46M369 104v45" stroke="#cfe4e6" strokeWidth="3" /><path d="M256 194Q310 158 364 194Q340 212 310 212T256 194Z" fill="#ff9aa2" /><g className="ask"><circle cx="446" cy="62" r="36" fill="#ff7f89" /><text x="446" y="80" textAnchor="middle" fontSize="50" fill="#fff">?</text></g>
          <rect x="40" y="478" width="540" height="22" rx="11" fill="#fff" /><g className="hop"><g transform="translate(160 478)"><Paste /></g></g><g className="hop" style={{ animationDelay: '.25s' }}><g transform="translate(306 478)"><Plain /></g></g><g className="hop" style={{ animationDelay: '.5s' }}><g transform="translate(446 478)"><Floss /></g></g>
        </svg></div>
      <div className="id-problem"><p>The problem</p><blockquote>People brush and floss without knowing what they miss, until a dentist finds it.</blockquote></div>
      <ol className="id-ask">
        <li><h3>What if one brush carried it all?</h3><figure><img src="./art/dq-parts.webp" alt="My pencil sketch of a toothbrush that twists apart, with paste and a pump inside" loading="lazy" /></figure><p>So the paste moved into the handle and the floss moved into the cap.</p></li>
        <li><h3>What if it told you what you missed?</h3><figure><img src="./art/dq-app.webp" alt="My pencil sketch of the toothbrush sending its readings to four app screens" loading="lazy" /></figure><p>So a sensor went into the head, and an app turned it into a map.</p></li>
      </ol>
    </section>
  );
}
const Src = ({ href, children }: { href: string; children: ReactNode }) => <a href={href} target="_blank" rel="noreferrer">{children}</a>;

/* ---------- Sketches, seen through a dentist's mirror ---------- */
const SKETCHES: [string, string, string, number, number][] = [
  ['dq-marker', 'Cut open, with the paste in blue', 'Marker drawing of the toothbrush cut open, with the paste pod and tube in blue', 58, 27],
  ['dq-parts', 'Twisting apart, and the pump', 'Pencil sketch of the toothbrush twisting apart, with a close-up of the pump', 53, 13],
  ['dq-app', 'Talking to the app', 'Pencil sketch of the toothbrush with AI sensors, linked by arrows to four app screens', 72, 14],
];
function Mirror({ s: [src, text, alt, x0, y0] }: { s: (typeof SKETCHES)[number] }) {
  const [p, setP] = useState([x0, y0]);
  const move = (e: PE<HTMLDivElement>) => { if (e.pointerType !== 'mouse' && !e.buttons) return; const b = e.currentTarget.getBoundingClientRect(); setP([((e.clientX - b.left) / b.width) * 100, ((e.clientY - b.top) / b.height) * 100].map((v) => Math.min(100, Math.max(0, v)))); };
  return <figure><div onPointerMove={move} onPointerDown={move}><img src={`./art/${src}.webp`} alt={alt} loading="lazy" draggable={false} /><span className="mirror" aria-hidden="true" style={{ left: `${p[0]}%`, top: `${p[1]}%` }}><i style={{ backgroundImage: `url(./art/${src}.webp)`, backgroundPosition: `${p[0]}% ${p[1]}%` }} /></span></div><figcaption>{text}</figcaption></figure>;
}

export default function DentiqCase() {
  const [at, setAt] = useState(0), [been, setBeen] = useState(1), root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const all = [...root.current!.querySelectorAll('.dq-stop')];
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { const i = all.indexOf(e.target); setAt(i); setBeen((b) => Math.max(b, i + 1)); } }), { rootMargin: '-45% 0px -50% 0px' });
    all.forEach((s) => io.observe(s)); return () => io.disconnect();
  }, []);
  return (
    <div className="case dq" ref={root}>
      <div id={id(0)} className="dq-stop"><Smile /></div>
      <Idea /><Apart /><Pump />
      <section id={id(4)} className="dq-stop wf" aria-labelledby="wf-title"><Wires /></section>
      <section id={id(5)} className="dq-stop ph" aria-labelledby="ph-title"><AppDemo /></section>
      <section id={id(6)} className="dq-stop sk" aria-labelledby="sk-title"><h3 id="sk-title">First drawings</h3><p>Move the dentist’s mirror over my sketches to look closer.</p><div>{SKETCHES.map((s) => <Mirror key={s[0]} s={s} />)}</div></section>
      <nav className={`dq-nav ${at === 5 ? 'away' : ''}`} aria-label="Page sections"><ol>{STOPS.map((s, i) => <li key={s}><button type="button" className={i < been ? 'clean' : ''} aria-current={i === at ? 'true' : undefined} aria-label={s} onClick={() => document.getElementById(id(i))?.scrollIntoView({ behavior: still() ? 'auto' : 'smooth' })}><svg viewBox="-16 -20 32 40" aria-hidden="true"><path d="M-13 -7q0 -10 8 -10q5 0 5 2q0 -2 5 -2q8 0 8 10q0 23 -7 23q-3 0 -6 -9q-3 9 -6 9q-7 0 -7 -23Z" fill="currentColor" stroke="#a9cdd0" strokeWidth="1.5" /></svg><span>{s}</span></button></li>)}</ol></nav>
    </div>
  );
}
