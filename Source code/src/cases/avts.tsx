import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowRight, Pause, Play, X } from 'lucide-react';
import { BoutiqueScene, EffortScene, FitScene, GapMeasure, GapScene, HomeScene, LiftScene, OwnScene, SafetyScene, TipScene, ToolScene } from './avtsScenes';

/* The Adaptive Vehicle Transfer System. Short on purpose: pictures play by themselves and each idea gets a line or two.
   Colours come from the chair (rose, porcelain, steel); marigold is kept for the safety straps. */

const STAGES = ['The problem', 'Research', 'Ideas', 'Design', 'Results'];
const stageId = (i: number) => `case-stage-${i + 1}`;
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Pieces ---------- */
/** True while the block is on screen. */
function useShown<E extends Element>() {
  const ref = useRef<E>(null), [shown, setShown] = useState(false);
  useEffect(() => { const io = new IntersectionObserver(([e]) => setShown(e.isIntersecting), { threshold: 0.25 }); io.observe(ref.current!); return () => io.disconnect(); }, []);
  return [ref, shown] as const;
}
/** Steps through `n` states on its own while on screen. With reduced motion it rests on the last one. */
function useLoop(n: number, ms: number, shown: boolean) {
  const [at, setAt] = useState(() => (still() ? n - 1 : 0));
  useEffect(() => { if (!shown || still()) return; const t = setInterval(() => setAt((v) => (v + 1) % n), ms); return () => clearInterval(t); }, [n, ms, shown]);
  return at;
}
/** Two versions of one drawing that swap by themselves, with the name of the one showing. */
function Compare({ names, draw, ms = 3000 }: { names: [string, string]; draw: (second: boolean) => ReactNode; ms?: number }) {
  const [ref, shown] = useShown<HTMLElement>(), at = useLoop(2, ms, shown);
  return <figure ref={ref} className="compare">{draw(at === 1)}<figcaption>{names.map((n, i) => <span key={n} className={i === at ? 'on' : ''}>{n}</span>)}</figcaption></figure>;
}
function Seen({ className, children, label }: { className: string; children: ReactNode; label?: string }) {
  const ref = useRef<HTMLElement>(null), [seen, setSeen] = useState(false);
  useEffect(() => { const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { rootMargin: '0px 0px -25% 0px' }); io.observe(ref.current!); return () => io.disconnect(); }, []);
  return <section ref={ref} aria-label={label} className={`${className} ${seen ? 'seen' : ''}`}>{children}</section>;
}
const Src = ({ href, children }: { href: string; children: ReactNode }) => <a href={href} target="_blank" rel="noreferrer">{children}</a>;

/* ---------- Banner ---------- */
function Banner() {
  const video = useRef<HTMLVideoElement>(null), stopped = useRef(still()), [playing, setPlaying] = useState(false);
  useEffect(() => {
    const v = video.current!, io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) v.pause(); else if (!stopped.current) v.play().catch(() => {}); }, { threshold: 0.2 });
    io.observe(v); return () => io.disconnect();
  }, []);
  return (
    <header className="case-hero">
      <div className="case-banner">
        <video ref={video} src="./film/chair.mp4" poster="./film/chair.webp" muted loop playsInline preload="auto" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
          aria-label="Film of the wheelchair reaching a car seat: the seat rises, the armrest flips up, two legs come out, and a bench slides across to the car" />
        <div className="case-hero-title">
          <h2 id="project-title">Adaptive Vehicle Transfer System</h2>
          <p>A wheelchair-to-vehicle assistive device concept designed to make one of the most stressful moments in everyday mobility feel safer, clearer, and more independent.</p>
        </div>
        <button type="button" aria-label={playing ? 'Pause the film' : 'Play the film'} onClick={() => { const v = video.current!; stopped.current = !v.paused; if (v.paused) v.play().catch(() => {}); else v.pause(); }}>{playing ? <Pause size={20} aria-hidden="true" /> : <Play size={20} aria-hidden="true" />}</button>
      </div>
      <dl className="findings case-wrap">
        <div><dt>12 in</dt><dd><b>The gap is covered.</b> The bench reaches 12 in. The average gap to a driver’s seat is 11.8 in.</dd></div>
        <div><dt>0</dt><dd><b>No changes to the car.</b> Everything that moves is built into the wheelchair, so it goes where the person goes.</dd></div>
      </dl>
    </header>
  );
}

/* ---------- The problem ---------- */
const STORY: [ReactNode, string][] = [
  [<LiftScene />, 'Growing up, I watched my uncle, who lives with cerebral palsy, navigate the everyday challenge of getting in and out of a car.'],
  [<HomeScene />, 'What struck me most wasn’t the difficulty of the transfer itself. It was the dependency it created. He often chose not to attend outings.'],
  [<OwnScene />, 'So I set out to make vehicle transfers safer, more accessible, and, most importantly, more independent.'],
];
const clamp = (v: number) => Math.min(1, Math.max(0, v)), ease = (v: number) => v * v * (3 - 2 * v);
/** One screen that stays still while the page scrolls. The scroll position itself moves the drawings. */
function Story() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = root.current!, page = el.closest('.project-page') as HTMLElement;
    if (still()) return;
    el.classList.add('pinned');
    const beats = [...el.querySelectorAll<HTMLElement>('.beat')];
    let now = -1, frame = 0, last = 0;
    const goal = () => { const b = el.getBoundingClientRect(); return clamp((64 - b.top) / (b.height - (page.clientHeight - 64))) * 3; };
    const draw = (t: number) => {
      const to = goal(), k = 1 - Math.exp(-Math.min(50, t - last || 16) / 90);
      last = t; now = now < 0 || Math.abs(to - now) < 0.0015 ? to : now + (to - now) * k;
      beats.forEach((b, i) => {
        const inn = i === 0 ? 1 : ease(clamp((now - i + 0.12) / 0.24)), out = i === 2 ? 0 : ease(clamp((now - i - 0.88) / 0.24)), on = inn * (1 - out);
        b.style.visibility = on < 0.004 ? 'hidden' : 'visible';
        const [pic, say] = [...b.children] as HTMLElement[], sayIn = i === 0 ? 1 : ease(clamp((now - i) / 0.14)), sayOut = i === 2 ? 0 : ease(clamp((now - i - 0.84) / 0.14));
        pic.style.opacity = on.toFixed(3); say.style.opacity = (sayIn * (1 - sayOut)).toFixed(3); say.style.transform = `translate3d(0, ${((1 - sayIn) * 28 - sayOut * 28).toFixed(1)}px, 0)`;
        if (on > 0.004) b.style.setProperty('--p', ease(clamp(now - i)).toFixed(4));
      });
      frame = Math.abs(goal() - now) > 0.0015 ? requestAnimationFrame(draw) : 0;
    };
    const wake = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(draw); } };
    page.addEventListener('scroll', wake, { passive: true }); addEventListener('resize', wake); wake();
    return () => { page.removeEventListener('scroll', wake); removeEventListener('resize', wake); cancelAnimationFrame(frame); };
  }, []);
  return <section className="open-story" aria-labelledby="why-title" ref={root}><div className="story-screen"><div className="case-wrap"><h3 id="why-title">Why I chose this problem</h3><div className="beats">{STORY.map(([s, t], i) => <div key={i} className="beat"><div>{s}</div><p>{t}</p></div>)}</div></div></div></section>;
}
/** A car seat that drifts between low and tall. */
function AnyCar() {
  const [ref, shown] = useShown<HTMLElement>(), [h, setH] = useState(26);
  useEffect(() => { if (!shown || still()) return; let f = 0; const t0 = performance.now(), go = (t: number) => { const k = (t - t0) / 1000; setH(23 - 6 * Math.cos(k * 0.9 + 2)); f = requestAnimationFrame(go); }; f = requestAnimationFrame(go); return () => cancelAnimationFrame(f); }, [shown]);
  return <figure ref={ref} className="compare"><FitScene inches={h} /></figure>;
}
const Problem = () => (
  <>
    <Story />
    <Seen className="gap-band" label="Problem statement"><div className="case-wrap"><p>Getting from a wheelchair into a car still takes another person, a modified vehicle, or complex equipment.</p></div><GapScene /></Seen>
    <section className="three" aria-label="Three parts of the problem"><ul className="case-wrap">
      <li><Compare names={['On your own', 'With a bridge']} draw={(on) => <SafetyScene guided={on} />} /><h3>Staying steady</h3><p>The seats sit at different heights, with little to hold on to.</p></li>
      <li><Compare names={['Lifting', 'Sliding']} draw={(on) => <EffortScene slide={on} />} /><h3>Sparing the arms</h3><p>Shoulders, arms and wrists carry the body, transfer after transfer.</p></li>
      <li><AnyCar /><h3>Fitting any car</h3><p>Seat height, door width and space change with every vehicle.</p></li>
    </ul></section>
    <section className="shop" aria-labelledby="shop-title"><div className="case-wrap"><h3 id="shop-title">Access is priced like a luxury</h3><BoutiqueScene /><p>What a <Src href="https://www.nhtsa.gov/road-safety/adapted-vehicles">new vehicle with adaptive equipment</Src> costs in the US.</p></div></section>
  </>
);

/* ---------- Research ---------- */
const TOOLS: [string, string][] = [['Transfer board', 'Cheap, but it needs strong arms and careful aim.'], ['Swivel seat', 'Turns toward you, but only in one car.'], ['Vehicle lift', 'Removes the height, but needs a converted van.']];
const Research = () => (
  <>
    <Seen className="facts" label="Three facts"><ul className="case-wrap">
      <li><svg viewBox="0 0 400 400" role="img" aria-label="40 of 100 people highlighted">{Array.from({ length: 100 }, (_, i) => <g key={i} transform={`translate(${20 + (i % 10) * 40} ${20 + Math.floor(i / 10) * 40})`} className={i < 40 ? 'person home' : 'person'} style={{ transitionDelay: `${i * 22}ms` }}><circle cy="-8" r="6.5" fill="currentColor" /><path d="M-10 15q0 -14 10 -14t10 14Z" fill="currentColor" /></g>)}</svg>
        <h3>40 in 100 stayed home</h3><p>That’s adults with travel-limiting disabilities, on the day they were asked. Without a disability, it was 21.</p></li>
      <li><GapMeasure /><h3>Half can’t cross the gap</h3><p>In a lab, 49% of people who transfer on their own could cross 10.5 in. Real gaps averaged 11.8 in.</p></li>
      <li><svg viewBox="0 0 120 120" role="img" aria-label="70 percent"><circle cx="60" cy="60" r="48" fill="none" stroke="#e3cfd8" strokeWidth="9" /><circle className="ring" pathLength={100} cx="60" cy="60" r="48" fill="none" stroke="#8f2f4d" strokeWidth="9" strokeDasharray="70 100" transform="rotate(-90 60 60)" /><text x="60" y="71" textAnchor="middle" fontSize="33" fontWeight="600" fill="#2a1322">70%</text></svg>
        <h3>Shoulders pay for it</h3><p>As many as 70% of people have shoulder pain within 20 years of a spinal cord injury.</p></li></ul>
      <p className="case-note case-wrap">Sources: <Src href="https://www.bts.gov/travel-patterns-with-disabilities">Bureau of Transportation Statistics, 2022, ages 18 to 64</Src>, <Src href="https://www.corada.com/documents/transfer-setup-ph1-final-report/expert-review-on-the-current-knowledge-in-transfers">Koontz, Toro and Cooper</Src>, <Src href="https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4585017/">Haubert et al., 2015, 29 drivers</Src>.</p></Seen>
    <section className="tools" aria-labelledby="tools-title"><div className="case-wrap"><h3 id="tools-title">What’s out there, and what it misses</h3>
      <ul>{TOOLS.map(([n, t], i) => <li key={n}><ToolScene tool={i} /><h4>{n}</h4><p>{t}</p></li>)}</ul></div></section>
    <p className="insight">So I put the clever part on the wheelchair, <em>not in the car.</em></p>
  </>
);

/* ---------- Ideas ---------- */
const SKETCHES: [string, string, string][] = [
  ['sk-side', 'One column lifts the seat.', 'Pencil sketch of a wheelchair on a single telescoping column, from the side and the front'],
  ['sk-reach', 'A rail and a board reach for the car.', 'Pencil sketch of the raised wheelchair with one armrest up, and a bar and a board reaching out to a car seat'],
  ['avts-transfer', 'Working out reach and angle.', 'Pencil sketch of the bench reaching from the wheelchair to a car seat'],
  ['avts-ink', 'The bench becomes a drawer.', 'Ink sketch of the wheelchair with its bench slid out to the side'],
  ['avts-page', 'Every part, named.', 'Pencil sketches of the wheelchair from the front and the side, with handwritten labels for each part'],
];
function Ideas() {
  const dialog = useRef<HTMLDialogElement>(null), [large, setLarge] = useState(SKETCHES[0]);
  const flip = (n: string) => (n.startsWith('avts') ? 'negative' : '');
  return (
    <section className="ideas" aria-labelledby="ideas-title"><div className="case-wrap">
      <h3 id="ideas-title">It started with two drawings</h3>
      <div className="two-drawings">
        <figure><img src="./art/sk-carry.webp" alt="Pencil drawing of one person carrying another from a wheelchair toward a car seat, both looking unhappy" loading="lazy" /><figcaption>How it was</figcaption></figure>
        <ArrowRight aria-hidden="true" size={34} />
        <figure><img src="./art/sk-want.webp" alt="Pencil drawing of a smiling person in a wheelchair, with an arrow from the chair to a car seat" loading="lazy" /><figcaption>What I wanted</figcaption></figure>
      </div>
      <ol className="strip">{SKETCHES.map((s) => <li key={s[0]}><button type="button" aria-label={`View larger: ${s[1]}`} onClick={() => { setLarge(s); dialog.current?.showModal(); }}><img className={flip(s[0])} src={`./art/${s[0]}.webp`} alt={s[2]} loading="lazy" /></button><p>{s[1]}</p></li>)}</ol>
      <dialog ref={dialog} className="case-large" aria-label="Sketch" onClick={() => dialog.current?.close()}><img className={flip(large[0])} src={`./art/${large[0]}.webp`} alt={large[2]} /><button type="button" aria-label="Close"><X size={24} aria-hidden="true" /></button></dialog>
    </div></section>
  );
}

type Rough = { set: (s: Record<string, number>) => void; turn: (d: number) => void; stop: () => void };
declare global { interface Window { roughChair?: (c: HTMLCanvasElement, onMove?: () => void) => Rough } }
const TRY: [string, Record<string, number>][] = [
  ['The first idea: one column.', { lift: 0, arm: 0, board: 0, weight: 0, tip: 0 }], ['The seat rises.', { lift: 1.2, arm: 0, board: 0, weight: 0, tip: 0 }],
  ['A bar and a board reach out.', { lift: 1.2, arm: 1, board: 1, weight: 0, tip: 0 }], ['Then someone leans on it, and it tips.', { lift: 1.2, arm: 1, board: 1, weight: 1, tip: 1 }],
];
const LEARNED: [string, string][] = [['It needed legs', 'So two slide out on the car side to stop it tipping.'], ['It had to lift before it slid', 'Or the bench would hit the wheel.'], ['It had to be slippery', 'So the bench has a PTFE top, and the rider slides instead of lifting.']];
/** The rough model runs through its short life by itself. It can still be turned by dragging. */
function RoughModel() {
  const canvas = useRef<HTMLCanvasElement>(null), model = useRef<Rough>(), [box, shown] = useShown<HTMLElement>(), [state, setState] = useState<'wait' | 'ready' | 'none'>('wait'), at = useLoop(TRY.length, 2600, shown);
  useEffect(() => {
    let gone = false;
    const start = () => { if (gone) return; try { model.current = window.roughChair!(canvas.current!); setState('ready'); } catch { setState('none'); } };
    const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; io.disconnect(); if (window.roughChair) return start(); const s = document.createElement('script'); s.src = './rough.js'; s.onload = start; s.onerror = () => setState('none'); document.head.append(s); }, { rootMargin: '900px' });
    io.observe(canvas.current!); return () => { gone = true; io.disconnect(); model.current?.stop(); };
  }, []);
  useEffect(() => { model.current?.set(TRY[at][1]); }, [at, state]);
  return (
    <section className="rough" aria-labelledby="rough-title"><div className="case-wrap split">
      <figure ref={box} className={state}><canvas ref={canvas} role="img" aria-label="Rough 3D model of the first idea. Its seat rises, a board reaches out, and it tips when someone leans on it." />{state === 'none' && <img src="./art/rough.webp" alt="" />}<figcaption>{TRY[at][0]}</figcaption></figure>
      <div><h3 id="rough-title">The first version fell over</h3><dl>{LEARNED.map(([h, t]) => <div key={h}><dt>{h}</dt><dd>{t}</dd></div>)}</dl></div>
    </div></section>
  );
}

/* ---------- Design ---------- */
function RideFilm() {
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = video.current!; if (still()) return; let played = false;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !played) { played = true; v.play().catch(() => {}); } else if (!e.isIntersecting) v.pause(); }, { threshold: 0.5 });
    io.observe(v); return () => io.disconnect();
  }, []);
  return <video ref={video} src="./film/transfer.mp4" poster="./film/transfer.webp" muted playsInline controls preload="metadata"
    aria-label="Animated film of a man with paralysed legs moving from the wheelchair to a car seat. Labels name each part of the chair. He straps into a chest and waist harness and a leg strap, locks the wheels, raises the seat and flips the armrest up. The stand slides out and he pushes the bench across. He slides over it on his arms while a safety tether runs from his harness to the chair. He lifts his legs over by hand using the loop on the leg strap, slides onto the car seat, buckles the car’s belt and unclips the tether." />;
}
const STRAPS: [string, string][] = [['Harness', 'Holds the chest and waist before anything rises.'], ['Tether', 'Joins the harness to the chair, and is meant to lock on a slip like a car seat belt.'], ['Leg strap', 'Keeps the legs together, with a loop to lift them by hand.']];
const Design = () => (
  <>
    <section className="film" aria-labelledby="film-title"><div className="case-wrap"><h3 id="film-title">How the transfer works</h3><p>The arms and the bench do the work. The legs don’t have to.</p><RideFilm /></div></section>
    <section className="straps" aria-labelledby="straps-title"><div className="case-wrap split"><img src="./art/straps.webp" alt="The rider wearing the yellow harness and leg strap, with a yellow reel on the back of the chair" loading="lazy" />
      <div><h3 id="straps-title">Strapped in before it moves</h3><p>For safety, and for anyone uneasy about heights. The seat rises 7 in at most.</p><dl>{STRAPS.map(([h, t]) => <div key={h}><dt>{h}</dt><dd>{t}</dd></div>)}</dl></div></div></section>
  </>
);

/* ---------- Results ---------- */
const SCORE: [string, string, string, string][] = [['✓', 'yes', 'Reaches the car', '12 in of bench. The goal was 8 to 14.'], ['✓', 'yes', 'Leaves the car alone', 'Nothing is fitted to it.'], ['✕', 'no', 'Rises high enough', '7 in of lift. The goal was 10 to 12, so tall cars are out of reach.'], ['?', 'ask', 'Costs under $5,000', 'Not priced yet.']];
/** What could change for people, and how sure I can be: 3 = checked against measurements, 2 = supported by other people's research, 1 = still a guess. */
const CHANGE: [number, string, ReactNode][] = [
  [3, 'More people could cross the gap', <>In a lab, <Src href="https://www.corada.com/documents/transfer-setup-ph1-final-report/expert-review-on-the-current-knowledge-in-transfers">only 49% crossed 10.5 in</Src>. The bench covers 12.</>],
  [2, 'Less strain on shoulders', <>Level transfers strain the arms less. It’s a reason Medicare gave when it <Src href="https://www.cms.gov/medicare-coverage-database/view/ncacal-decision-memo.aspx?proposed=N&ncaid=309">began covering seat lifts</Src> on some power wheelchairs in 2023.</>],
  [2, 'A safer ride', <>Passengers who stayed in their wheelchair were <Src href="https://pmc.ncbi.nlm.nih.gov/articles/PMC3217423/">hurt more often in rides without a crash</Src>: 16.7%, against 7% in a car seat.</>],
  [1, 'Leaving without waiting for help', 'This is the main goal, but I can’t claim it until people try it.'],
];
const SURE = ['', 'Still a guess', 'Backed by research', 'Checked by numbers'];
const LIMITS: [string, string, string][] = [
  ['Reach tall cars', 'Only 7 in of lift fits under a 20 in seat.', 'Try a two-stage lift.'],
  ['Test it with people', 'It exists only as a digital model, and it isn’t safe to sit on yet.', 'Start with interviews and a cardboard mock-up on the floor.'],
  ['Prove the straps', 'I haven’t worked out the loads they must hold.', 'Ask an engineer to size and test them.'],
  ['Make it light', 'The frame, two lifting motors and the stand add up to 69 kg.', 'Slim the frame, or make a kit that fits a chair people own.'],
];
const LESSONS = ['Standing firm comes before reaching far.', 'A transfer isn’t one move. It’s ten small ones.', 'Feeling safe has to be designed too.'];
const Results = () => (
  <>
    <section className="score" aria-labelledby="score-title"><div className="case-wrap split">
      <Compare names={['Without its legs, it tips', 'With them, it stays up']} draw={(on) => <TipScene legs={on} />} />
      <div><h3 id="score-title">Did it work?</h3><ul>{SCORE.map(([m, k, h, t]) => <li key={h} className={k}><b aria-hidden="true">{m}</b><div><h4>{h}</h4><p>{t}</p></div></li>)}</ul></div>
    </div><p className="case-note case-wrap">Tested on a digital model for a 120 kg rider. Nothing has been built yet.</p></section>
    <Seen className="reach" label="Who could use it"><div className="case-wrap split"><div><h3>Who could use it?</h3><p className="big">About 2 million</p><p>people in the US, by my rough estimate.</p></div>
      <ol><li><i style={{ width: '100%' }} /><p><b>5.5 million</b> adults use a wheelchair.</p></li><li><i style={{ width: '87%' }} /><p><b>87%</b> of those surveyed ride in private vehicles.</p></li><li><i style={{ width: '38%' }} /><p><b>44%</b> of those riders move into a car seat. That’s about 2 in 5 of everyone.</p></li></ol></div>
      <p className="case-note case-wrap">Sources: <Src href="https://www.census.gov/history/pdf/p70-152.pdf">US Census Bureau, 2014</Src>, and a <Src href="https://pmc.ncbi.nlm.nih.gov/articles/PMC3217423/">2004 survey of 596 people who mainly get around by wheelchair</Src>. It’s a ceiling: some of them won’t have the arm strength this needs.</p></Seen>
    <section className="change" aria-labelledby="change-title"><div className="case-wrap"><h3 id="change-title">What difference could it make?</h3>
      <ul>{CHANGE.map(([n, h, t]) => <li key={h}><p className="sure"><span aria-hidden="true">{[1, 2, 3].map((k) => <i key={k} className={k <= n ? 'on' : ''} />)}</span>{SURE[n]}</p><h4>{h}</h4><p>{t}</p></li>)}</ul></div></section>
    <section className="limits" aria-labelledby="limits-title"><div className="case-wrap"><h3 id="limits-title">What I couldn’t do, and why</h3>
      <ul>{LIMITS.map(([h, why, next]) => <li key={h}><h4>{h}</h4><p>{why}</p><p><b>Next:</b> {next}</p></li>)}</ul></div></section>
    <section className="lessons" aria-labelledby="lessons-title"><div className="case-wrap"><h3 id="lessons-title">What I learned</h3><ol>{LESSONS.map((t) => <li key={t}>{t}</li>)}</ol></div></section>
  </>
);

export default function AvtsCase() {
  const [at, setAt] = useState(0), root = useRef<HTMLDivElement>(null), nav = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const stages = [...root.current!.querySelectorAll('.case-stage')], io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setAt(stages.indexOf(e.target))), { rootMargin: '-30% 0px -65% 0px' });
    stages.forEach((s) => io.observe(s)); return () => io.disconnect();
  }, []);
  useEffect(() => { // drawings only move while they are on screen
    const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('live', e.isIntersecting)), { rootMargin: '80px' });
    root.current!.querySelectorAll('svg').forEach((v) => io.observe(v)); return () => io.disconnect();
  }, []);
  useEffect(() => { const li = nav.current?.children[at] as HTMLElement | undefined; if (li) nav.current!.scrollTo({ left: li.offsetLeft - 20 }); }, [at]);
  return (
    <div className="case" ref={root}>
      <Banner />
      <div className="case-body">
        <nav aria-label="Case study sections"><ol ref={nav}>{STAGES.map((s, i) => <li key={s}><button type="button" aria-current={at === i ? 'true' : undefined} onClick={() => document.getElementById(stageId(i))?.scrollIntoView({ behavior: still() ? 'auto' : 'smooth' })}>{s}</button></li>)}</ol></nav>
        {[<Problem />, <Research />, <><Ideas /><RoughModel /></>, <Design />, <Results />].map((s, i) => <section key={i} id={stageId(i)} className="case-stage" aria-label={STAGES[i]}>{s}</section>)}
      </div>
      <p className="case-close">Designing warm, useful things for access, independence, and everyday dignity.</p>
    </div>
  );
}
