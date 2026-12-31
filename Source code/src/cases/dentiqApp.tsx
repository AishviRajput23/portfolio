import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowRight, BatteryMedium, Bell, Bluetooth, CalendarDays, Check, ChevronLeft, ChevronRight, FileHeart, Lock, Pause, Play, RotateCcw, ScanLine, ShieldCheck, Smile, Sparkles, TrendingUp, Users, Zap } from 'lucide-react';

/* The DentIQ app: one working prototype. Every screen is live and shares the same state.
   Scores, names and dates are sample data. From her sketch: smile score, tooth map, recharge station, parent controls.
   Learned from other dental apps: touch up, week strip, brush-head wear, saving without the phone. */

export type Route = 'splash' | 'pair' | 'today' | 'brush' | 'result' | 'touch' | 'map' | 'progress' | 'report' | 'supplies' | 'family' | 'child' | 'settings';
type Kid = 'Sam' | 'Lia';
type App = { route: Route; go: (r: Route) => void; back: () => void; evening: number | null; finish: (score: number, then?: Route) => void; tooth: number; setTooth: (n: number) => void; kid: Kid; setKid: (k: Kid) => void; on: Record<string, boolean>; flip: (k: string) => void; still: boolean };

/* ---------- Teeth ---------- */
const KIND = ['front tooth', 'side front tooth', 'canine', 'first premolar', 'second premolar', 'first molar', 'second molar'], WIDE = [21, 18, 20, 21, 22, 28, 27];
type T = { x: number; y: number; r: number; w: number; name: string; zone: number };
const TEETH: T[] = (() => {
  const out: T[] = [];
  for (const top of [true, false]) for (const right of [true, false]) {
    let run = 0;
    for (let k = 0; k < 7; k++) { // walk outwards from the middle along half an oval
      const mid = run + WIDE[k] / 2; run += WIDE[k] + 1.5; let a = 0, len = 0; while (len < mid) { a += 0.004; len += 0.004 * Math.hypot(88 * Math.cos(a), 118 * Math.sin(a)); }
      const s = right ? 1 : -1, v = top ? -1 : 1; out.push({ x: 130 + s * 88 * Math.sin(a), y: (top ? 142 : 178) + v * 118 * Math.cos(a), r: (s * a * 180) / Math.PI * (top ? 1 : -1) + (top ? 0 : 180), w: WIDE[k], name: `${top ? 'Upper' : 'Lower'} ${right ? 'left' : 'right'} ${KIND[k]}`, zone: top ? (right ? 1 : 0) : right ? 2 : 3 });
    }
  }
  return out;
})();
const CAVITY = 5, FLOSS = [17, 18], MISSED = [19, 20];
const toneOf = (i: number) => (i === CAVITY ? 'bad' : FLOSS.includes(i) ? 'floss' : MISSED.includes(i) ? 'miss' : 'ok');
function Mouth({ tone, at, pick, label }: { tone: (i: number) => string; at?: number; pick?: (i: number) => void; label: string }) {
  return (
    <svg viewBox="0 0 260 320" className="mouth" role="img" aria-label={label}>
      <path d="M130 8C210 8 246 70 246 150H14C14 70 50 8 130 8ZM130 312C210 312 246 250 246 170H14C14 250 50 312 130 312Z" className="gum" />
      {TEETH.map((t, i) => <g key={i} transform={`translate(${t.x} ${t.y}) rotate(${t.r})`} className={`${tone(i)} ${i === at ? 'at' : ''}`} onClick={pick && (() => pick(i))}><rect x={-t.w / 2} y={-14} width={t.w} height={28} rx={9.5} /><path d={t.w > 24 ? `M${-t.w / 4} -5q${t.w / 4} 6 ${t.w / 2} 0M0 -7v14` : 'M-4 1h8'} /></g>)}
    </svg>
  );
}

/* ---------- Small parts ---------- */
/** The smile score: eleven teeth in a smile, whitened up to the score. */
export const SmileScore = ({ n, note }: { n: number; note?: string }) => (
  <div className="smile"><svg viewBox="0 0 280 172" role="img" aria-label={`Smile score ${n} out of 100`}>
    {Array.from({ length: 11 }, (_, i) => { const a = ((168 - i * 15.6) * Math.PI) / 180, on = Math.min(1, Math.max(0, (n / 100) * 11 - i)); return <g key={i} transform={`translate(${140 + 116 * Math.cos(a)} ${14 + 128 * Math.sin(a)}) rotate(${(a * 180) / Math.PI - 90})`}><rect x="-14.5" y="-19" width="29" height="38" rx="10" className="off" /><rect x="-14.5" y="-19" width="29" height="38" rx="10" className="on" style={{ opacity: on > 0.5 ? 1 : 0, animationDelay: `${i * 45}ms` }} /></g>; })}
  </svg><div><b>{n}</b>{note && <span>{note}</span>}</div></div>
);
export const Mark = () => <svg viewBox="0 0 100 104" className="mark" aria-hidden="true"><path className="m-tooth" d="M50 15C41 6 11 2 8 31c-2 21 9 27 13 45 3 14 5 23 12 23 9 0 6-25 17-25s8 25 17 25c7 0 9-9 12-23 4-18 15-24 13-45C89 2 59 6 50 15Z" /><path className="m-smile" pathLength={1} d="M28 37Q50 62 72 37" /></svg>;
const Ring = ({ n, max = 100, size = 132, children }: { n: number; max?: number; size?: number; children?: ReactNode }) => <div className="ring-wrap" style={{ width: size, height: size }}><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="51" /><circle cx="60" cy="60" r="51" pathLength={100} strokeDasharray={`${Math.max(0.01, (n / max) * 100)} 100`} transform="rotate(-90 60 60)" /></svg><div>{children ?? <b>{n}</b>}</div></div>;
const Top = ({ title, back, right }: { title: string; back?: () => void; right?: ReactNode }) => <header className="a-top">{back ? <button type="button" aria-label="Back" onClick={back}><ChevronLeft size={22} /></button> : null}<h4>{title}</h4>{right}</header>;
const Toggle = ({ on, flip, title, note }: { on: boolean; flip: () => void; title: string; note?: string }) => <button type="button" role="switch" aria-checked={on} className="a-toggle" onClick={flip}><span><b>{title}</b>{note}</span><i /></button>;
const Row = ({ icon, title, note, go }: { icon: ReactNode; title: string; note: string; go: () => void }) => <button type="button" className="a-row" onClick={go}><i>{icon}</i><span><b>{title}</b>{note}</span><ChevronRight size={18} aria-hidden="true" /></button>;

/* ---------- Screens ---------- */
function Splash({ go, still }: App) {
  const ref = useRef<HTMLDivElement>(null), [play, setPlay] = useState(still);
  useEffect(() => { // waits until the phone is on screen, then plays once and opens the app
    if (still) return; let t = 0;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !t) { setPlay(true); t = window.setTimeout(() => go('today'), 3000); } }, { threshold: 0.55 });
    io.observe(ref.current!); return () => { io.disconnect(); clearTimeout(t); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [still]);
  return <div ref={ref} className={`a-splash ${play ? 'play' : ''} ${still ? 'held' : ''}`}><Mark /><h4>DentIQ</h4><p>Know what you missed.</p><div aria-hidden="true">{Array.from({ length: 16 }, (_, i) => <i key={i} style={{ left: `${((i * 37) % 100) - 8}%`, width: 54 + ((i * 29) % 58), bottom: -46 + ((i * 17) % 34), animationDelay: `${0.9 + (i % 8) * 0.07}s` }} />)}</div></div>;
}
function Pair({ go, still }: App) {
  const [step, setStep] = useState(still ? 2 : 0);
  useEffect(() => { if (step !== 1) return; const t = setTimeout(() => setStep(2), 1700); return () => clearTimeout(t); }, [step]);
  return <div className="a-pair"><div className={`a-find s${step}`}><i /><i /><img src="./art/dq-brush.webp" alt="" /></div>
    <h4>{['Let’s find your brush', 'Looking nearby', 'Found it'][step]}</h4><p>{['Take it off the charger and hold it near your phone.', 'Keep it close for a moment.', 'Battery 30%. Paste 45%.'][step]}</p>
    <button type="button" className="a-main" disabled={step === 1} onClick={() => (step === 2 ? go('today') : setStep(1))}>{step === 2 ? <>Start <ArrowRight size={19} aria-hidden="true" /></> : <><Bluetooth size={19} aria-hidden="true" /> Pair my brush</>}</button>
    <button type="button" className="a-link" onClick={() => go('today')}>{step === 2 ? 'Not my brush' : 'Skip for now'}</button></div>;
}
const DAYS = ['T', 'W', 'T', 'F', 'S', 'S', 'M'];
const Tooth = ({ fill }: { fill: number }) => <svg viewBox="0 0 24 25" aria-hidden="true"><path className="off" d={TOOTH} /><path className="on" d={TOOTH} style={{ clipPath: `inset(${(1 - fill) * 100}% 0 0 0)` }} /></svg>;
const TOOTH = 'M12 4C9.800 2 2.500 1 2 7.500c-.4 5 2 6.500 3 11 .8 3.400 1.200 5.500 2.900 5.500 2.200 0 1.500-6 4.100-6s1.900 6 4.100 6c1.700 0 2.100-2.100 2.900-5.500 1-4.500 3.400-6 3-11C21.500 1 14.200 2 12 4Z';
function Today({ go, evening, setTooth }: App) {
  const score = evening ?? 88;
  return <><section className="a-band"><header className="a-hello"><h4>Hi, Maya</h4><button type="button" aria-label="Reminders and settings" onClick={() => go('settings')}><Bell size={21} /></button></header>
      <SmileScore n={score} note="Smile score" />
      <ul className="a-week" aria-label="This week">{DAYS.map((d, i) => <li key={i} className={i === 6 ? 'now' : ''}><Tooth fill={i === 5 ? 0.5 : i === 6 && !evening ? 0.5 : 1} />{d}</li>)}</ul></section>
    <section className="a-next">{evening ? <><div><h5>Done for today</h5><p>Morning 2:04, evening 2:00</p></div><Check size={30} aria-hidden="true" /></> : <><div><h5>Tonight’s brush</h5><p>Lower left first</p></div><button type="button" className="a-go" onClick={() => go('brush')}><Play size={18} aria-hidden="true" /> Start</button></>}</section>
    <div className="a-tiles"><button type="button" className="miss" onClick={() => { setTooth(MISSED[0]); go('map'); }}><Tooth fill={0.35} /><b>Lower left molars</b>Missed 3 times this week</button>
      <button type="button" className="paste" onClick={() => go('supplies')}><i style={{ height: '45%' }} /><span>45%</span><b>Paste</b>About 12 days left</button></div>
    <p className="a-fine"><RotateCcw size={14} aria-hidden="true" /> Morning synced from your brush</p></>;
}
const ZONES = ['Upper right', 'Upper left', 'Lower left', 'Lower right'];
function Brushing({ finish, back, still }: App) {
  const [t, setT] = useState(still ? 68 : 0), [run, setRun] = useState(!still); // two minutes, played eight times faster
  useEffect(() => { if (!run) return; const i = setInterval(() => setT((v) => Math.min(120, v + 1)), 125); return () => clearInterval(i); }, [run]);
  useEffect(() => { if (t >= 120) { const k = setTimeout(() => finish(94), 700); return () => clearTimeout(k); } }, [t, finish]);
  const z = Math.min(3, Math.floor(t / 30)), hard = z === 2 && t % 30 > 10 && t % 30 < 20, left = 120 - t, force = hard ? 88 : 46 + Math.sin(t / 3) * 9;
  return <div className={`a-live ${hard ? 'hard' : ''}`}><Top title={t >= 120 ? 'All done' : ZONES[z]} back={back} right={<span><Bluetooth size={14} aria-hidden="true" />Live</span>} />
    <div className="a-brush"><Mouth label="Mouth map filling in as you brush" tone={(i) => { const w = TEETH[i].zone, k = i % 7; return w < z || t >= 120 || (w === z && (t % 30) / 30 > k / 7) ? (MISSED[1] === i ? 'miss' : 'clean') : w === z ? 'now' : 'idle'; }} /><div className="a-clock"><b>{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</b></div></div>
    <p className="a-press" aria-live="polite">{hard ? 'Ease off, that’s too hard' : 'Pressure is just right'}</p>
    <div className="a-force" aria-hidden="true"><i /><i /><i /><u style={{ left: `${force}%` }} /></div>
    <div className="a-two"><button type="button" className="a-soft" onClick={() => setRun(!run)}>{run ? <><Pause size={18} aria-hidden="true" /> Pause</> : <><Play size={18} aria-hidden="true" /> {t ? 'Resume' : 'Start'}</>}</button><button type="button" className="a-soft" onClick={() => finish(Math.max(40, Math.round(40 + t * 0.45)))}>Finish</button></div></div>;
}
const Result = ({ go, evening, setTooth }: App) => <><section className="a-band sun"><h4>Great job!</h4><SmileScore n={evening ?? 94} note="Smile score" /></section>
  <dl className="a-meters"><div><dt>Time</dt><dd>2:00</dd><i><u style={{ width: '100%' }} /></i></div><div><dt>Coverage</dt><dd>96%</dd><i><u style={{ width: '96%' }} /></i></div><div><dt>Pressure</dt><dd>Good, too hard once</dd><i><u style={{ width: '90%' }} /></i></div></dl>
  <section className="a-spot"><Tooth fill={0.35} /><div><h5>One tooth left</h5><p>Lower left second molar</p></div></section>
  <button type="button" className="a-main" onClick={() => { setTooth(MISSED[1]); go('touch'); }}>Touch up, 10 seconds</button><button type="button" className="a-link" onClick={() => go('today')}>Not tonight</button></>;
function TouchUp({ finish, go, still }: App) {
  const [t, setT] = useState(still ? 6 : 0);
  useEffect(() => { if (still) return; const i = setInterval(() => setT((v) => Math.min(10, v + 0.1)), 60); return () => clearInterval(i); }, [still]);
  const done = t >= 10;
  return <div className="a-touch"><Top title="Touch up" back={() => go('result')} /><div className="a-one"><Ring n={t} max={10} size={270}><Tooth fill={0.25 + t * 0.075} /></Ring></div><h4>{done ? 'All clean' : 'Lower left, far back'}</h4><p>{done ? 'Your smile score is now 97.' : 'Tilt the head up and make small circles.'}</p>
    <button type="button" className="a-main" disabled={!done} onClick={() => finish(97, 'today')}>{done ? 'Finish' : `${Math.ceil(10 - t)} seconds`}</button></div>;
}
const SAY: Record<string, [string, string]> = { ok: ['Healthy', 'Brushed well all week.'], bad: ['Potential cavity', 'The sensor saw a change here twice. This isn’t a diagnosis. Ask your dentist to look.'], floss: ['Floss here', 'Brushing can’t reach this gap.'], miss: ['Often missed', 'Tilt the head and give it 5 more seconds.'] };
function ToothMap({ tooth, setTooth, go }: App) {
  const k = toneOf(tooth), jump: [string, number, string][] = [['bad', CAVITY, 'Check'], ['floss', FLOSS[0], 'Floss'], ['miss', MISSED[0], 'Missed']];
  return <><Top title="Tooth map" /><div className="a-chips">{jump.map(([n, i, l]) => <button key={n} type="button" className={n} aria-pressed={k === n} onClick={() => setTooth(i)}><i />{l}</button>)}</div>
    <Mouth label="Map of 28 teeth. Tap a tooth for details." tone={toneOf} at={tooth} pick={setTooth} />
    <section className={`a-sheet ${k}`} aria-live="polite"><p>{TEETH[tooth].name}</p><h5>{SAY[k][0]}</h5><p>{SAY[k][1]}</p>{k === 'bad' && <button type="button" onClick={() => go('report')}>Add to dentist report <ArrowRight size={16} aria-hidden="true" /></button>}</section></>;
}
const WEEK = [79, 84, 82, 90, 86, 74, 88], MONTH = [76, 79, 84, 88];
function Progress({ go, evening }: App) {
  const [m, setM] = useState(false), d = m ? MONTH : [...WEEK.slice(0, 6), evening ?? 88], names = m ? ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4'] : DAYS;
  return <><Top title="Progress" /><div className="a-seg"><button type="button" aria-pressed={!m} onClick={() => setM(false)}>Week</button><button type="button" aria-pressed={m} onClick={() => setM(true)}>Month</button></div>
    <section className="a-card"><p>Average score</p><b className="a-big">{Math.round(d.reduce((a, b) => a + b, 0) / d.length)}</b><div className="a-bars" key={String(m)}>{d.map((v, i) => <div key={i}><span>{v}</span><i style={{ height: `${(v - 50) * 2.1}px` }} className={v < 78 ? 'low' : ''} />{names[i]}</div>)}</div></section>
    <div className="a-stats"><p><b>1:52</b>Average time</p><p><b>91%</b>Coverage</p><p><b>5 of 7</b>Flossed</p></div>
    <p className="a-tip"><TrendingUp size={19} aria-hidden="true" /> You rush on Sunday nights. Try starting ten minutes earlier.</p><Row icon={<FileHeart size={20} />} title="Dentist report" note="Ready for your next visit" go={() => go('report')} /></>;
}
function Report({ back, on, flip }: App) {
  const [sent, setSent] = useState(false);
  return <><Top title="Dentist report" back={back} /><section className="a-card a-doc"><p>28 days of brushing</p><b className="a-big">82</b><p>1 tooth to check, 2 gaps to floss</p></section><h5>You choose what to share</h5>
    <Toggle on={on.r1} flip={() => flip('r1')} title="Tooth map" note="With the flagged tooth" /><Toggle on={on.r2} flip={() => flip('r2')} title="Brushing history" note="Times and scores" /><Toggle on={on.r3} flip={() => flip('r3')} title="Family scores" note="Sam and Lia" />
    <button type="button" className="a-main" disabled={sent} onClick={() => setSent(true)}>{sent ? <><Check size={19} aria-hidden="true" /> Shared</> : 'Share with my dentist'}</button><p className="a-fine"><Lock size={14} aria-hidden="true" /> Nothing is sent until you press share.</p></>;
}
function Supplies({ back, on, flip }: App) {
  const [ordered, setOrdered] = useState(false);
  return <><Top title="Recharge station" back={back} /><div className="a-station"><div className="pod"><span><i style={{ height: '45%' }} /></span><b>45%</b><p>Paste pod</p></div><div className="cell"><span><img src="./art/dq-brush.webp" alt="" /></span><b><Zap size={22} aria-hidden="true" />30%</b><p>Battery</p></div></div>
    <section className="a-card a-line"><span><b>Refill pod</b>Runs out in about 12 days</span><button type="button" onClick={() => setOrdered(!ordered)}>{ordered ? 'Undo' : 'Order'}</button></section>{ordered && <p className="a-tip" role="status"><Check size={19} aria-hidden="true" /> A pod is on its way.</p>}
    <section className="a-card a-wear"><span><b>Brush head</b>5 weeks of wear left</span><i><u style={{ width: '42%' }} /></i></section>
    <Toggle on={on.low} flip={() => flip('low')} title="Tell me at 20%" note="For paste and battery" /></>;
}
const KIDS: Record<Kid, { score: number; time: string; tip: string }> = { Sam: { score: 76, time: '1:20', tip: 'Skips the back teeth.' }, Lia: { score: 82, time: '1:48', tip: 'Presses a little too hard.' } };
const Family = ({ go, setKid, on, flip }: App) => <><Top title="Parent controls" /><div className="a-kids">{(Object.keys(KIDS) as Kid[]).map((k) => <button key={k} type="button" onClick={() => { setKid(k); go('child'); }}><span><b>{k}</b>{KIDS[k].tip}</span><Ring n={KIDS[k].score} size={92} /></button>)}</div>
  <h5>For both</h5><Toggle on={on.two} flip={() => flip('two')} title="Two-minute goal" note="The timer won’t finish early" /><Toggle on={on.bed} flip={() => flip('bed')} title="Bedtime nudge" note="8:00 pm, on the brush light" /></>;
const Child = ({ kid, back, on, flip }: App) => <><Top title={kid} back={back} /><div className="a-mid"><Ring n={KIDS[kid].score} size={140} /></div><div className="a-stats"><p><b>{KIDS[kid].time}</b>Tonight</p><p><b>{kid === 'Sam' ? '9 of 14' : '12 of 14'}</b>This week</p></div><p className="a-tip"><Sparkles size={19} aria-hidden="true" /> {KIDS[kid].tip} {kid === 'Sam' ? 'Brush them together tonight?' : 'Show a lighter grip.'}</p><h5>Reward</h5><Toggle on={on[`win${kid}`]} flip={() => flip(`win${kid}`)} title="Pick the bedtime story" note="After 10 good brushes in a week" /></>;
const Setup = ({ back, on, flip, go }: App) => <><Top title="Reminders" back={back} /><Toggle on={on.am} flip={() => flip('am')} title="Morning" note="7:30 am" /><Toggle on={on.pm} flip={() => flip('pm')} title="Evening" note="9:30 pm" /><h5>Easier to use</h5><Toggle on={on.big} flip={() => flip('big')} title="Larger text" note="Try it" /><Toggle on={on.dark} flip={() => flip('dark')} title="Night colours" note="Kinder at bedtime" /><Toggle on={on.buzz} flip={() => flip('buzz')} title="Guide by vibration" note="No need to look at the phone" /><h5>Your brush and data</h5><Row icon={<Bluetooth size={20} />} title="Pair another brush" note="Connected: Maya’s brush" go={() => go('pair')} /><p className="a-fine"><ShieldCheck size={15} aria-hidden="true" /> Your data stays on this phone</p></>;

const VIEW: Record<Route, (a: App) => ReactNode> = { splash: (a) => <Splash {...a} />, touch: (a) => <TouchUp {...a} />, pair: (a) => <Pair {...a} />, today: (a) => <Today {...a} />, brush: (a) => <Brushing {...a} />, result: (a) => <Result {...a} />, map: (a) => <ToothMap {...a} />, progress: (a) => <Progress {...a} />, report: (a) => <Report {...a} />, supplies: (a) => <Supplies {...a} />, family: (a) => <Family {...a} />, child: (a) => <Child {...a} />, settings: (a) => <Setup {...a} /> };
const TABS: [Route, string, typeof Smile][] = [['today', 'Home', Smile], ['map', 'Map', ScanLine], ['brush', 'Brush', Play], ['progress', 'Progress', CalendarDays], ['family', 'Family', Users]];
const UNDER: Partial<Record<Route, Route>> = { result: 'today', supplies: 'today', settings: 'today', report: 'progress', child: 'family' };
/** Full-screen moments: no tab bar. */
const FULL: Route[] = ['splash', 'pair', 'brush', 'touch'];
const START = { r1: true, r2: true, r3: false, low: true, two: true, bed: true, winSam: true, winLia: false, am: true, pm: true, big: false, dark: false, buzz: true };

/** One phone. `fixed` shows a single screen as a still picture. */
export function Phone({ route, go, fixed }: { route: Route; go: (r: Route) => void; fixed?: boolean }) {
  const [evening, setEvening] = useState<number | null>(null), [tooth, setTooth] = useState(CAVITY), [kid, setKid] = useState<Kid>('Sam'), [on, setOn] = useState<Record<string, boolean>>(START), body = useRef<HTMLDivElement>(null);
  useEffect(() => { body.current?.scrollTo(0, 0); }, [route]);
  const live = useRef(go); live.current = go;
  const done = useRef((n: number, then: Route = 'result') => { setEvening(n); live.current(then); }).current;
  const app: App = { route, go, back: () => go(UNDER[route] ?? 'today'), evening, finish: done, tooth, setTooth, kid, setKid, on, flip: (k) => setOn((v) => ({ ...v, [k]: !v[k] })), still: !!fixed };
  const tab = UNDER[route] ?? route;
  return (
    <div className={`dq-phone ${on.big ? 'big' : ''} ${on.dark ? 'dark' : ''}`}><div className={`a-screen at-${route}`}>
      <div className="a-status" aria-hidden="true"><span>9:28</span><i /><span><BatteryMedium size={18} /></span></div>
      <div className="a-body" ref={body} key={route}>{VIEW[route](app)}</div>
      {!FULL.includes(route) && <nav aria-label={fixed ? undefined : 'App'}>{TABS.map(([r, n, I]) => <button key={r} type="button" className={r === 'brush' ? 'go' : ''} aria-current={tab === r ? 'page' : undefined} onClick={() => go(r)}><I size={r === 'brush' ? 24 : 22} aria-hidden="true" /><span>{n}</span></button>)}</nav>}
    </div></div>
  );
}

const WHY: Record<Route, [string, string]> = {
  splash: ['A quick hello', 'The tooth smiles, the foam rises, and you’re in.'], pair: ['Set up in one step', 'Hold the brush near the phone. Skipping is always allowed.'], today: ['One clear next step', 'The score is a smile that fills up. Below it is the one thing to do next.'], brush: ['Easy to read mid-brush', 'Big, simple and full screen. It turns coral when you press too hard.'],
  result: ['It ends with a fix', 'You see the one tooth you missed while the brush is still in your hand.'], touch: ['Ten more seconds', 'Clean the missed tooth, and the score goes up straight away.'], map: ['One tooth, not an area', 'Every tooth has its own notes. A flagged tooth is a reason to ask, not a diagnosis.'], progress: ['Habits, not just numbers', 'It finds the pattern, then suggests one small change.'],
  report: ['You stay in control', 'You pick what your dentist sees, and nothing leaves until you press share.'], supplies: ['Never run out', 'Paste, battery and brush head, all in one place.'], family: ['Parents can help', 'A score for each child, and gentle rules for both.'], child: ['Kind to children', 'One tip and one reward, never a telling-off.'], settings: ['Works for more people', 'Larger text, night colours, and vibration if you can’t watch a screen.'],
};
const LIST: [Route, string][] = [['splash', 'Splash'], ['pair', 'Pair the brush'], ['today', 'Home'], ['brush', 'Live brushing'], ['result', 'Result'], ['touch', 'Touch up'], ['map', 'Tooth map'], ['progress', 'Progress'], ['report', 'Dentist report'], ['supplies', 'Recharge station'], ['family', 'Parent controls'], ['settings', 'Reminders and access']];

export default function AppDemo() {
  const [route, setRoute] = useState<Route>(() => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'today' : 'splash'));
  const [name, why] = WHY[route];
  return (
    <>
      <div className="ph-demo">
        <div className="ph-say" aria-live="polite"><h3 id="ph-title">The final app</h3><div key={route}><h4>{name}</h4><p>{why}</p></div><small>It’s a working prototype. Tap anything. Names and scores are samples.</small></div>
        <Phone route={route} go={setRoute} />
        <ul className="ph-list" aria-label="Jump to a screen">{LIST.map(([r, n]) => <li key={r}><button type="button" aria-pressed={r === route || (r === 'family' && route === 'child')} onClick={() => setRoute(r)}>{n}</button></li>)}</ul>
      </div>
      <h4 className="ph-all">Every screen at a glance</h4>
      <ul className="ph-row" tabIndex={0} aria-label="All screens">{LIST.map(([r, n]) => <li key={r}><button type="button" aria-label={`Open ${n}`} onClick={() => { setRoute(r); document.querySelector('.ph-demo')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }} /><div {...{ inert: '' }} aria-hidden="true"><Phone route={r} go={() => {}} fixed /></div><p>{n}</p></li>)}</ul>
    </>
  );
}
