import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowRight, Check, Maximize2, Pause, Play } from 'lucide-react';
import './voyniScene';
import './voyni.css';

/* Voyni: the page wears the app's own look. It opens on the app's living valley, where the sky moves through the day.
   Sections carry the standard UX names. Boards (affinity, emotions, MoSCoW, wireframes) are Aishvi's originals, only cropped;
   persona sheets use the words on her persona cards; phone screens are captured from the working app at 402 x 874,
   with its example trip. The live phone runs the real app from public/voyni/app. */

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const STOPS = ['Start', 'The app', 'Overview', 'Problem', 'Affinity', 'Personas', 'Journey', 'MoSCoW', 'Structure', 'Wireframes', 'Style guide', 'Try it', 'Next'];
const id = (i: number) => `vy-${i}`;

/** True while the element is on screen. */
function useSeen<T extends Element>(threshold = 0.3) {
  const ref = useRef<T>(null), [on, setOn] = useState(false);
  useEffect(() => { const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { threshold }); io.observe(ref.current!); return () => io.disconnect(); }, [threshold]);
  return [ref, on] as const;
}

/** Section heading: the design-thinking stage, then the UX name. */
const Head = ({ stage, title, tid, children }: { stage: string; title: string; tid: string; children?: ReactNode }) => <header className="v-head"><p className="stage">{stage}</p><h3 id={tid}>{title}</h3>{children && <p className="lead">{children}</p>}</header>;

/** One of Aishvi's original boards. Press it to see it full size. */
function Board({ src, alt, children }: { src: string; alt: string; children?: ReactNode }) {
  const box = useRef<HTMLDialogElement>(null), url = `./voyni/board-${src}.webp`;
  return <figure className="v-board"><button type="button" aria-label={`See larger: ${alt}`} onClick={() => box.current?.showModal()}><img src={url} alt={alt} loading="lazy" decoding="async" /><Maximize2 size={20} aria-hidden="true" /></button>{children && <figcaption>{children}</figcaption>}
    <dialog ref={box} className="v-zoom" aria-label={alt} onClick={() => box.current?.close()} onCancel={(e) => e.stopPropagation()}><img src={url} alt="" loading="lazy" /><button type="button">Close</button></dialog></figure>;
}

/** An original slim phone at the iPhone 17 screen shape (402 x 874). Screens with a dark top take light status text. */
const DARK = ['ringing', 'call', 'sos', 'help', 'due', 'money', 'paste', 'spend', 'moment', 'nearby', 'nearby-night', 'today-careful', 'today-social'];
const Phone = ({ src, alt, bare }: { src: string; alt: string; bare?: boolean }) => <div className={`v-phone ${bare ? 'bare' : ''} ${DARK.includes(src) ? 'dark' : ''}`}><img src={`./voyni/${src}.webp`} alt={alt} loading="lazy" decoding="async" />{!bare && <Bar />}</div>;
const Bar = () => <svg className="bar" viewBox="0 0 402 54" aria-hidden="true"><text x="46" y="35">8:40</text><circle cx="201" cy="27" r="11" fill="#08060f" /><g fill="currentColor"><rect x="300" y="27" width="5" height="8" rx="1.500" /><rect x="308" y="22" width="5" height="13" rx="1.500" /><rect x="316" y="17" width="5" height="18" rx="1.500" /><rect x="335" y="19" width="26" height="15" rx="4.500" /></g></svg>;

/* ---------- Drawing kit ---------- */
/** The traveler. Feet at 0,0, about 84 tall, facing right. */
const Walker = () => (
  <g className="ink walker"><path className="leg" d="M-3 -28L-5 0" strokeWidth={5} /><path className="leg b" d="M4 -28L6 0" strokeWidth={5} />
    <g className="torso"><rect x={-20} y={-60} width={17} height={29} rx={7} fill="#f5a623" /><path d="M-9 -60H9L13 -26H-12Z" fill="#fff" /><path d="M7 -54L17 -40" fill="none" strokeWidth={4.500} /><circle cx={1} cy={-71} r={11} fill="#a9684a" /><path d="M-10 -69C-12 -86 13 -88 12 -72C6 -77 -4 -77 -10 -69Z" fill="#23190f" /></g></g>
);
/** The valley from the app, at four times of day. It drifts from sunrise to night while the traveller crosses. */
const HOURS: [number, number][] = [[6.6, 1], [11, 2], [18.2, 4], [21.5, 5]];
function Hero() {
  const box = useRef<HTMLDivElement>(null), [ref, on] = useSeen<HTMLElement>(0.2), [t, setT] = useState(0);
  useEffect(() => {
    const el = box.current!;
    el.innerHTML = HOURS.map(([hour, day], i) => window.scene({ hour, day, days: 5, id: `vh${i}` })).join('');
    /* wide screens see the whole valley; phones see the bridge with more sky above it */
    const fit = () => { const a = el.clientWidth / el.clientHeight, w = a > 1 ? Math.min(790, 400 * a) : 350, h = w / a; el.querySelectorAll('svg').forEach((v) => v.setAttribute('viewBox', `${200 - w / 2} ${404 - h} ${w} ${h}`)); };
    const ro = new ResizeObserver(fit); ro.observe(el); fit(); return () => ro.disconnect();
  }, []);
  useEffect(() => { [...box.current!.children].forEach((v, i) => v.classList.toggle('up', i <= t)); }, [t]);
  useEffect(() => { if (!on || still()) return; const k = setInterval(() => setT((v) => (v + 1) % HOURS.length), 4200); return () => clearInterval(k); }, [on]);
  return (
    <header id={id(0)} ref={ref} className={`vy-stop v-hero ${t > 1 ? 'late' : ''}`}>
      <div className="valley" ref={box} role="img" aria-label="A traveller with a marigold backpack crosses a hanging bridge over a river, while the sky moves from sunrise to night." />
      <div className="v-title"><div><h2 id="project-title">Voyni</h2><p>Travel on your own, with someone in your corner.</p></div></div>
    </header>
  );
}

/* ---------- Overview ---------- */
const STAGES: [string, string][] = [['Empathize', 'Talked to people, sorted 20 notes'], ['Define', 'Two personas, one journey map'], ['Ideate', 'MoSCoW list and user flow'], ['Prototype', 'Wireframes, a working app, then a full redesign'], ['Test', 'Next: a real solo trip']];
const Overview = () => (
  <section id={id(2)} className="vy-stop v-over" aria-labelledby="over-title">
    <div className="text"><h3 id="over-title">Project Overview</h3><p className="lead">A calm companion for people traveling India alone, taken from first conversations to a working app.</p>
      <dl><div><dt>For</dt><dd>First-time solo travelers</dd></div><div><dt>Platform</dt><dd>Web and Android</dd></div><div><dt>Designed in</dt><dd>Figma and FigJam</dd></div><div><dt>Built with</dt><dd>HTML, CSS, JavaScript and AI assistance</dd></div></dl></div>
    <div className="stages"><h4>Design Thinking process</h4><ol>{STAGES.map(([n, t]) => <li key={n}><b>{n}</b>{t}</li>)}</ol></div>
  </section>
);

/* ---------- Why ---------- */
const PINGS = ['Did you reach?', 'Who is with you?', 'It’s getting dark.', 'Call me.', 'Is it safe there?'];
const Why = () => {
  const [ref, on] = useSeen<HTMLElement>(0.35);
  return (
    <section ref={ref} id={id(3)} className={`vy-stop v-why ${on ? 'on' : ''}`} aria-labelledby="why-title">
      <svg viewBox="0 0 1600 800" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
        {Array.from({ length: 46 }, (_, i) => <circle key={i} className="star" style={{ animationDelay: `${(i % 9) * -0.5}s` }} cx={(i * 211) % 1600} cy={(i * 97) % 470} r={1.500 + (i % 3)} />)}
        <path className="moon" d="M1400 80a62 62 0 1 0 58 86a50 50 0 1 1 -58 -86Z" fill="#fdf0b8" />
        <path d="M-20 690C260 600 520 660 800 640S1340 580 1620 660V820H-20Z" fill="#0a2433" />
        <g transform="translate(130)"><g className="nightink"><path d="M1130 640V500H1330V640Z" fill="#1c4659" /><path d="M1100 505L1230 400L1360 505Z" fill="#8a5a2b" /><rect x="1160" y="535" width="52" height="52" fill="#ffd977" /><rect x="1248" y="535" width="52" height="52" fill="#ffd977" /></g>
        <g transform="translate(1186 588) scale(.62)"><path d="M-20 0v-22q0 -17 20 -17t20 17V0Z" fill="#1c4659" /><circle cy="-52" r="13" fill="#4a3f36" /></g></g>
      </svg>
      <div>
        <h3 id="why-title"><span>“I want to go.</span> But my mind and my family say it’s not safe.”</h3>
        <ul aria-hidden="true">{PINGS.map((p, i) => <li key={p} style={{ transitionDelay: `${0.5 + i * 0.45}s` }}>{p}</li>)}</ul>
      </div>
    </section>
  );
};
const Problem = () => (
  <section className="v-problem"><p>Problem Statement</p><h3>People in India want to travel alone, but many don’t feel safe doing it.</h3>
    <ul><li><b>70%</b>of Indian women travelers had gone solo or were open to it. <a href="https://lifestyle.inquirer.net/?p=206577" target="_blank" rel="noreferrer">Skyscanner, 2022</a></li><li><b>43%</b>of women surveyed feared harassment in public places. <a href="https://www.outlooktraveller.com/amp/story/celebrating-people/solo-women-travellers-discuss-the-challenges-of-travelling-alone" target="_blank" rel="noreferrer">Outlook Traveller</a></li></ul></section>
);

/* ---------- Affinity Mapping: her FigJam boards ---------- */
const GROUPS: [string, string, number, string, string][] = [
  ['Safety', 'safety-notes', 7, 'People feel unsafe in crowded and shady areas. They want to be guided somewhere comfortable, fast.', 'Help on every screen, and an honest read of the area'],
  ['Money', 'money', 5, 'People want something that calculates their spending without them stressing over it.', 'What you can spend today, and a reader for bank texts'],
  ['Memories', 'memory-notes', 3, 'People struggle to organize pictures after a trip, and want collections that form themselves.', 'Photos that sort themselves into days'],
  ['Company', 'company', 3, 'People like having company, but only at certain times.', 'An app that stays quiet until you ask'],
  ['Time', 'time', 2, 'People don’t want to waste time. They want to know the wait and the fastest route first.', 'Not in the app yet'],
];
const Affinity = () => (
  <section id={id(4)} className="vy-stop v-voices" aria-labelledby="voices-title">
    <Head stage="Empathize" title="Affinity Mapping" tid="voices-title">I asked people what would worry them about traveling alone, then sorted their 20 answers in FigJam. These are my original boards.</Head>
    <ol className="tally" aria-label="Notes in each group">{GROUPS.map(([n, , c]) => <li key={n} className={n}><i style={{ width: `${(c / 7) * 100}%` }} /><b>{n}</b><span>{c} notes</span></li>)}</ol>
    <div className="boards">{GROUPS.map(([n, src, , found, made]) => <Board key={n} src={src} alt={`Affinity map, ${n}`}><h4>{n}</h4><p>{found}</p><p className="made"><ArrowRight size={20} aria-hidden="true" /> {made}</p></Board>)}</div>
  </section>
);

/* ---------- User Personas: new sheets, words from her persona cards ---------- */
const Agriti = () => (
  <svg viewBox="0 0 360 330" aria-hidden="true"><rect width="360" height="330" fill="#ffd9c7" /><circle cx="272" cy="92" r="46" fill="#f9d262" className="ink" />
    <g className="ink" fill="#f3c08f"><path d="M58 330V170H88V330ZM142 330V170H172V330Z" /><path d="M50 170V140H180V170Z" /><path d="M66 140V118H164V140ZM82 118V104H148V118Z" /><path d="M88 330V218Q115 172 142 218V330Z" fill="#fbe6c6" /></g>
    <path className="ink" d="M-10 300Q180 262 370 300V340H-10Z" fill="#8fbf99" />
    <g className="ink"><rect x="142" y="212" width="52" height="96" rx="20" fill="#e87e66" /><path d="M160 340Q158 226 232 224T306 340Z" fill="#0b4451" /><path d="M186 232L200 340M280 232L268 340" fill="none" stroke="#e87e66" strokeWidth="11" /><path d="M218 200V230Q232 244 247 230V200Z" fill="#eab98f" />
      <circle cx="222" cy="90" r="22" fill="#4a332a" /><path d="M184 162C174 96 292 90 284 164C284 190 276 200 270 204H196C188 196 185 182 184 162Z" fill="#4a332a" /><path d="M200 156Q199 214 233 216T268 156Q262 140 246 134Q230 150 200 156Z" fill="#f3c9a2" />
      <g fill="none" strokeWidth="3.500"><path d="M215 170v3M252 170v3" strokeWidth="6" /><path d="M208 158q7 -5 13 -1M246 157q7 -4 13 1M224 194q9 8 19 0" /></g></g></svg>
);
const Rohit = () => (
  <svg viewBox="0 0 360 330" aria-hidden="true"><rect width="360" height="330" fill="#cde2f1" /><path className="ink" d="M-10 196Q60 120 130 176T260 150T370 190V340H-10Z" fill="#b2d1b3" /><path className="ink" d="M-10 250Q100 206 200 240T370 226V340H-10Z" fill="#8fbf99" />
    {[62, 306].map((x, i) => <g key={x} className="ink" transform={`translate(${x} ${250 - i * 14}) scale(${1.1 - i * 0.15})`}><path d="M0 0Q8 -60 -2 -112" fill="none" strokeWidth="7" /><g fill="#6fa97c">{[-155, -115, -75, -25, 10].map((r) => <path key={r} transform={`translate(-2 -112) rotate(${r})`} d="M0 0Q30 -22 62 4Q30 2 0 0Z" />)}</g></g>)}
    <g className="ink"><path d="M104 340Q102 230 178 226T254 340Z" fill="#fffaf0" /><path d="M162 226L178 250L196 226" fill="#c98f68" /><path d="M163 200V228L178 246L194 228V200Z" fill="#c98f68" /><path d="M146 156Q145 214 179 218T212 156V120H146Z" fill="#d9a27c" /><path d="M142 158C130 92 176 78 196 92C226 90 224 134 216 160Q212 132 196 128Q166 138 150 130Q146 142 142 158Z" fill="#2f2a3d" />
      <path d="M138 164C130 74 230 74 221 164" fill="none" stroke="#0b4451" strokeWidth="8" /><rect x="128" y="154" width="20" height="36" rx="10" fill="#0b4451" /><rect x="211" y="154" width="20" height="36" rx="10" fill="#0b4451" />
      <g fill="none" strokeWidth="3.500"><path d="M158 170q7 6 13 0M187 170q7 6 13 0M170 196q9 7 18 0" /><path d="M157 156h14M187 156h14" /></g></g></svg>
);
type Persona = { name: string; key: string; pic: JSX.Element; quote: string; about: [string, string][]; bio: string; mind: [string, string][]; pain: string[]; goals: string[] };
const PEOPLE: Persona[] = [
  { name: 'Agriti Singh', key: 'agriti', pic: <Agriti />, quote: 'I love to be alone, but I want to feel protected if something goes wrong.', about: [['Age', '19'], ['Lives in', 'Delhi, India'], ['Does', 'Undergraduate student'], ['Has taken', '1–2 solo trips']],
    bio: 'Agriti is a first-year college student who began exploring solo travel after watching Instagram reels and YouTube vlogs. She enjoys planning her trips, but often feels anxious in unfamiliar places. Her protective family messages her constantly, which adds pressure rather than peace of mind. She wants to feel independent, but also safe.',
    mind: [['Personality', 'Thoughtful, emotionally sensitive, and cautious in new environments.'], ['Motivation', 'To explore independently while feeling emotionally and physically safe.'], ['Belief', 'Safety tools should support, not control.'], ['Tech habit', 'Uses Pinterest and Instagram for travel inspiration. Avoids overwhelming apps.'], ['Lifestyle', 'Loves journaling, quiet spots, and reflecting during solo trips.']],
    pain: ['Feels overwhelmed by crowded, noisy places', 'Gets anxious navigating unknown streets alone', 'Struggles to balance freedom and family pressure', 'Finds most safety apps intrusive or overbearing', 'Often pretends to be on a call to feel safe in public'], goals: ['Build confidence in traveling independently', 'Stay connected with her parents without constant updates', 'Avoid situations that feel unsafe or overwhelming', 'Make decisions based on vibe, not just directions', 'Have moments of peace and reflection'] },
  { name: 'Rohit Patel', key: 'rohit', pic: <Rohit />, quote: 'If something helps me without demanding attention, I’ll use it.', about: [['Age', '22'], ['Lives in', 'Bangalore, India'], ['Does', 'Design student'], ['Has taken', '3–4 solo trips']],
    bio: 'Rohit is a calm, reflective traveler who sees solo trips as a way to reset and connect with himself. He doesn’t enjoy overplanning or high-stimulation environments. He values effortless tools, quiet experiences, and mental clarity. He is confident in new places, but dislikes digital noise, social pressure, and having to remember every tiny task.',
    mind: [['Personality', 'Calm, reflective, and confident in new places.'], ['Motivation', 'To reset and connect with himself.'], ['Belief', 'Tools should help without demanding attention.'], ['Tech habit', 'Keeps his digital life minimal. Avoids cluttered apps.'], ['Lifestyle', 'Likes quiet experiences and loose plans.']],
    pain: ['Group chats and frequent pings feel noisy and distracting', 'Finds it hard to log memories or track expenses consistently', 'Most travel apps feel cluttered or over-functional', 'Doesn’t enjoy being pushed into overly structured plans', 'Worries he’ll forget meaningful moments'], goals: ['Have emotionally fulfilling solo travel experiences', 'Stay in touch with close ones, on his terms', 'Track expenses and memories passively', 'Discover calm, safe spaces to unwind', 'Keep his digital life minimal and intentional'] },
];
const Personas = () => (
  <section id={id(5)} className="vy-stop v-people" aria-labelledby="people-title">
    <Head stage="Define" title="User Personas" tid="people-title" />
    {PEOPLE.map((p) => <article key={p.key} className={`persona ${p.key}`} aria-label={`Persona: ${p.name}`}>
      <div className="p-who">{p.pic}<h4>{p.name}</h4><dl>{p.about.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></div>
      <div className="p-facts"><blockquote>“{p.quote}”</blockquote>
        <section><h5>Bio</h5><p>{p.bio}</p></section><section className="p-pain"><h5>Pain points</h5><ul>{p.pain.map((x) => <li key={x}>{x}</li>)}</ul></section>
        <section><h5>Psychographics</h5><dl>{p.mind.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></section><section className="p-goal"><h5>Goals</h5><ul>{p.goals.map((x) => <li key={x}>{x}</li>)}</ul></section></div>
    </article>)}
    <div className="rule"><p>Design principle</p><b>Support without overwhelming.</b></div>
  </section>
);

/* ---------- The trip as a road ---------- */
const ROAD = [[90, 238], [235, 452], [405, 372], [600, 252], [795, 96], [990, 276], [1160, 420]];
const PATH = ROAD.reduce((d, [x, y], i) => { if (!i) return `M${x} ${y}`; const [a, b] = ROAD[i - 1], m = (a + x) / 2; return `${d}C${m} ${b} ${m} ${y} ${x} ${y}`; }, '');
const LEGS: [string, string, string][] = [['Before', 'The worry hits before the bags are packed.', 'Voyni sets up in five short steps. Each one walks you further across the bridge.'], ['During', 'It lifts once you’re there, and peaks at the best moments.', 'It says how the area feels and why. Help stays one tap away.'], ['After', 'The high fades on the way home.', 'Your photos and notes are already in order, day by day.']];
function Trip() {
  const [ref, on] = useSeen<HTMLDivElement>(0.4), path = useRef<SVGPathElement>(null), who = useRef<SVGGElement>(null), done = useRef<SVGPathElement>(null), t = useRef(still() ? 0.62 : 0), [leg, setLeg] = useState(0);
  useEffect(() => {
    const p = path.current!, len = p.getTotalLength(); let frame = 0, last = performance.now();
    const place = () => { const k = Math.min(1, t.current), q = p.getPointAtLength(k * len); who.current!.setAttribute('transform', `translate(${q.x} ${q.y - 4})`); done.current!.style.strokeDashoffset = `${1 - k}`; setLeg(q.x < 500 ? 0 : q.x < 960 ? 1 : 2); };
    place(); if (!on || still()) return;
    const tick = (now: number) => { t.current += Math.min(0.05, (now - last) / 1000) / 13; last = now; if (t.current > 1.15) t.current = 0; place(); frame = requestAnimationFrame(tick); };
    frame = requestAnimationFrame(tick); return () => cancelAnimationFrame(frame);
  }, [on]);
  return (
    <section id={id(6)} className="vy-stop v-trip" aria-labelledby="trip-title">
      <Head stage="Define" title="User Journey Map" tid="trip-title">How a solo trip feels, from the first worry to the way home.</Head>
      <div className="land" ref={ref}><svg viewBox="0 0 1250 540" role="img" aria-label="A road that drops into worry before the trip, climbs to its happiest point during it, and falls again after.">
        <rect width="1250" height="180" fill="#ffdb94" /><rect y="180" width="1250" height="180" fill="#a9d6d3" /><rect y="360" width="1250" height="180" fill="#0f5261" />
        {[[90, 'M-13 6q13 14 26 0', '#4a433b'], [292, 'M-12 9h24', '#4a433b'], [497, 'M-13 13q13 -14 26 0', '#fff']].map(([y, d, c]) => <g key={y as number} transform={`translate(42 ${y})`} fill="none" stroke={c as string} strokeWidth={4} strokeLinecap="round"><circle r="26" /><path d={d as string} /><path d="M-9 -7v1M9 -7v1" strokeWidth={6} /></g>)}
        <path className="road" d={PATH} ref={path} /><path className="lane" d={PATH} /><path className="done" d={PATH} pathLength={1} ref={done} />
        {ROAD.map(([x, y], i) => <circle key={i} className="ink" cx={x} cy={y} r={11} fill="#fff" />)}
        <g ref={who}><g transform="scale(1.25)"><Walker /></g></g>
      </svg></div>
      <ol>{LEGS.map(([n, a, b], i) => <li key={n} className={i === leg ? 'now' : ''}><h4>{n}</h4><p>{a}</p><p>{b}</p></li>)}</ol>
      <div className="origin"><Board src="emotions" alt="Original emotional journey graph, seven points across before, during and after" /><p><b>My original graph</b>I plotted seven moments of a trip by how they feel. The two lowest points are before you leave and after you’re back.</p></div>
    </section>
  );
}

/* ---------- MoSCoW Framework: her original board ---------- */
const WORKS = ['One-tap location share', 'Real-time safety cues', 'Easy budget tracking', 'Relaxed family connect', 'Rest spot locator', 'Gentle reminder', 'Memory saver'];
const Moscow = () => (
  <section id={id(7)} className="vy-stop v-pack" aria-labelledby="pack-title">
    <Head stage="Ideate" title="MoSCoW Framework" tid="pack-title">What Voyni must, should, could and won’t have. A bag that holds everything is too heavy to carry.</Head>
    <Board src="moscow" alt="MoSCoW board. Must: one-tap location share, real-time safety cues, easy budget tracking, relaxed family connect. Should: rest spot locator, offline emergency kit, gentle reminder, memory saver. Could: gamified travel goals, pre-travel guidelines, match mood with music. Won’t: solo-traveler community, live interpreter, AI therapist companion." />
    <div className="works"><h4>Working in the app today</h4><ul>{WORKS.map((w) => <li key={w}><Check size={22} strokeWidth={3} aria-hidden="true" />{w}</li>)}</ul></div>
  </section>
);

/* ---------- Structure: the app's map, and why things sit where they do ---------- */
const TABS: [string, string, string[]][] = [['Today', 'Am I okay?', ['How the area feels', 'What I can spend', 'How I feel']], ['Nearby', 'What’s around me?', ['The reasons why', 'Places that suit me', 'Police and pharmacies']], ['Help', 'I need a way out.', ['Pretend call', 'Send where I am', 'SOS']], ['Money', 'Can I afford this?', ['Day by day', 'Where it goes', 'Read a bank text']], ['Journal', 'What do I keep?', ['Moments', 'Photos by day']]];
const MOVES: [string, string][] = [['Help sits in the middle, on every screen.', 'When you’re scared, you shouldn’t have to look for it. It used to be below a map and a list.'], ['It climbs from awkward to urgent.', 'First a call that gives you a reason to leave, then a message to someone you trust, then SOS.'], ['Voyni shows its reasons.', '“This area feels calm” comes with why: shops close by, lit streets, time of day. If it can’t tell, it says so.'], ['Money answers today’s question.', 'Not only what’s left, but what I can spend today. One big day adjusts the rest.']];
const Flow = () => (
  <section id={id(8)} className="vy-stop v-flow" aria-labelledby="flow-title">
    <Head stage="Ideate" title="Information Architecture" tid="flow-title">My first version grouped things by feature. I rebuilt it around the questions a traveler asks.</Head>
    <ul className="tabs">{TABS.map(([n, q, kids]) => <li key={n} className={n === 'Help' ? 'help' : ''}><b>{n}</b><em>{q}</em><ul>{kids.map((k) => <li key={k}>{k}</li>)}</ul></li>)}</ul>
    <ul className="moves">{MOVES.map(([a, b]) => <li key={a}><h4>{a}</h4><p>{b}</p></li>)}</ul>
    <div className="climb"><Phone src="ringing" alt="An incoming pretend call from Maa" /><Phone src="help" alt="The Help screen: a reason to leave, someone to know, and SOS" /><Phone src="sos" alt="The SOS screen: call 112, message your people, and a card to show a stranger" /></div>
  </section>
);

/* ---------- Drawing ---------- */
const PAIRS: [string, string, string, string][] = [['Safety', 'w-safety', 'nearby', 'The status line stayed first. Now its reasons sit right under it.'], ['Memories', 'w-memories', 'journal', 'The photo boxes stayed. Now they fill themselves, one stop per day.'], ['Budget', 'w-budget', 'money', 'The total stayed on top. Each day gets a bar, and today stands out.']];
const Drawing = () => (
  <section id={id(9)} className="vy-stop v-draw" aria-labelledby="draw-title">
    <Head stage="Prototype" title="Wireframes" tid="draw-title">My original wireframes, next to what each one became.</Head>
    <ol className="grow"><li><Phone src="w-home" alt="Grey wireframe of the home screen" bare /><b>Low fidelity</b></li><li><Phone src="w-colour" alt="First colour version of the home screen with trip cards" bare /><b>First colors</b></li><li><Phone src="today-spirit" alt="The finished Today screen: the trip as a bridge, the area, what you can spend and how you feel" /><b>High fidelity</b></li></ol>
    <p className="why">Each round, I took something away. Past trips went, because on day three in Rishikesh you need today.</p>
    <ul className="pairs">{PAIRS.map(([n, a, b, t]) => <li key={n}><div><Phone src={a} alt={`Wireframe of ${n}`} bare /><Phone src={b} alt={`Finished ${n} screen`} /></div><h4>{n}</h4><p>{t}</p></li>)}</ul>
    <div className="gone"><div><h4>What I threw out: logging in</h4><p>I designed a login, a sign-up and a password reset. Then I dropped all three. Voyni asks for your first name and your trip, and keeps them on your phone.</p></div><ul>{['old-login', 'old-register', 'old-reset'].map((s) => <li key={s}><Phone src={s} alt="Early login design, removed" bare /></li>)}</ul></div>
  </section>
);

/* ---------- Style Guide: values from the app's own stylesheet ---------- */
const COLORS: [string, string, string, boolean?][] = [['Peacock', '#0B4451', 'Headers, maps'], ['Marigold', '#F5A623', 'Every main action', true], ['Ink', '#0B2F3A', 'Text'], ['River mist', '#E8F2EF', 'Quiet areas', true], ['Lilac', '#C2B2F4', 'Calm Wanderer', true], ['Sky', '#86CBF2', 'Careful Explorer', true], ['Coral', '#FFA08C', 'Social Spark', true], ['Red', '#CF2A1E', 'Help and danger only']];
const Guide = () => (
  <section id={id(10)} className="vy-stop v-guide" aria-labelledby="guide-title">
    <Head stage="Prototype" title="Style Guide" tid="guide-title">Peacock and marigold, two colors you see all over India. Red is saved for help.</Head>
    <div className="g">
      <div className="logo"><img src="./voyni/logo.svg" alt="Voyni app icon: a marigold map pin with a V hanging inside it like a bridge" /><b>Voyni</b></div>
      <ul className="colors">{COLORS.map(([n, c, use, light]) => <li key={n} style={{ background: c, color: light ? '#0b2f3a' : '#fff' }}><b>{n}</b><span>{c}</span><span>{use}</span></li>)}</ul>
      <div className="type"><div><p className="serif">Where to today?</p><p><b>Yatra One</b> for titles and numbers. “Yatra” means journey.</p><p className="abc serif" aria-hidden="true">Aa Bb Cc Dd Ee Ff 0123</p></div><div><p className="sans">This area feels calm.</p><p><b>Anek Latin</b> for everything you read or press</p><p className="abc" aria-hidden="true">Aa Bb Cc Dd Ee Ff 0123</p></div></div>
      <div className="bits"><p className="pill"><i><Check size={16} strokeWidth={4} aria-hidden="true" /></i>Cafés and shops close by</p><div className="chips"><span className="on">Maa</span><span>Rhea</span><span>Best friend</span></div><p className="btn">Call me now</p><p className="btn soft">Send where I am</p><p className="btn sos">Call 112 now</p></div>
    </div>
  </section>
);

/* ---------- The app, playing itself ---------- */
const PLAY: { title: string; text: ReactNode; shots: [string, string] }[] = [
  { title: 'Keeps help one tap away', text: 'The red button is on every screen. It climbs from a reason to leave, to a message, to SOS.', shots: ['help', 'sos'] },
  { title: 'Makes a pretend call', text: <>Someone told me, <em>“I pretend to be on a phone call when I feel unsafe.”</em> Now the phone really rings, and a voice talks to you.</>, shots: ['ringing', 'call'] },
  { title: 'Reads the area', text: 'It says how a place feels and shows why. After dark, it stops suggesting parks and viewpoints.', shots: ['nearby', 'nearby-night'] },
  { title: 'Checks on you', text: 'Set a timer before you head out. Voyni asks if you’re okay, and help is right there if you’re not.', shots: ['today-careful', 'due'] },
  { title: 'Tells you what you can spend', text: 'Paste a bank text and it finds the amount and the shop. You check it before it’s added.', shots: ['money', 'spend'] },
  { title: 'Sorts your trip photos', text: 'Add a pile of photos at once. Voyni puts each one on the day it was taken.', shots: ['journal', 'journal2'] },
];
const MOODS: [string, string, string][] = [['Free Spirit', 'spirit', '#f5a623'], ['Calm Wanderer', 'calm', '#c2b2f4'], ['Careful Explorer', 'careful', '#86cbf2'], ['Social Spark', 'social', '#ffa08c']];
/** Every screen together, lying on a slant. The columns drift slowly, one up, one down. */
const WALL = [['where', 'today-calm', 'paste'], ['welcome', 'nearby', 'money'], ['style', 'today-spirit', 'sos'], ['today-careful', 'help', 'journal'], ['person', 'nearby-night', 'today-social'], ['call', 'spend', 'moment']];
const Wall = () => <div className="wall"><header className="v-head"><h3 id="app-title">Meet Voyni</h3><p className="lead">An app that helps solo travelers feel safe, keep track of their money, and hold on to the trip.</p></header><div className="slant" role="img" aria-label="Eighteen Voyni screens on phones, laid out at an angle"><div>{WALL.map((col, c) => <div key={c}>{col.map((n) => <Phone key={n} src={n} alt="" />)}</div>)}</div></div></div>;
function AppShow() {
  const [ref, on] = useSeen<HTMLDivElement>(0.35), [i, setI] = useState(0), [half, setHalf] = useState(false), [play, setPlay] = useState(() => !still());
  useEffect(() => { if (!on || !play) return; const k = setTimeout(() => { if (half) { setHalf(false); setI((v) => (v + 1) % PLAY.length); } else setHalf(true); }, half ? 2900 : 2300); return () => clearTimeout(k); }, [on, play, half, i]);
  const s = PLAY[i], shot = s.shots[half || !play ? 1 : 0];
  const all = [...new Set(PLAY.flatMap((p) => p.shots))];
  return (
    <section id={id(1)} className="vy-stop v-app" aria-labelledby="app-title">
      <Wall />
      <div className="show" ref={ref}>
        <div className="words"><div key={i} aria-live={play ? 'off' : 'polite'}><h4>{s.title}</h4><p>{s.text}</p></div></div>
        <div className={`v-phone big ${DARK.includes(shot) ? 'dark' : ''}`}>{all.map((n) => <img key={n} src={`./voyni/${n}.webp`} alt="" className={n === shot ? 'up' : ''} decoding="async" />)}<Bar /></div>
        <div className="list"><ol>{PLAY.map((p, n) => <li key={p.title}><button type="button" aria-current={n === i ? 'step' : undefined} onClick={() => { setI(n); setHalf(false); }}>{p.title}</button></li>)}</ol>
          <button type="button" className="hold" onClick={() => setPlay(!play)}>{play ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}{play ? 'Pause' : 'Play'}</button></div>
      </div>
      <p className="fine">These are real screens from the working app, showing its example trip.</p>
    </section>
  );
}
/** The real app, running in a phone. It loads only when you get near it. */
function Live() {
  const [ref, near] = useSeen<HTMLDivElement>(0.01), [ready, setReady] = useState(false);
  useEffect(() => { if (near) setReady(true); }, [near]);
  /* on touch screens the page keeps scrolling until you choose to use the app */
  const [locked, setLocked] = useState(() => matchMedia('(pointer: coarse)').matches);
  return <div className={`v-phone live ${locked ? 'locked' : ''}`} ref={ref}>{ready && <iframe src="./voyni/app/index.html" title="Voyni, the working app" tabIndex={locked ? -1 : 0} />}{locked && <button type="button" onClick={() => setLocked(false)}>Tap to use the app</button>}</div>;
}
const Prototype = () => (
    <section id={id(11)} className="vy-stop v-proto" aria-labelledby="proto-title">
      <div className="try"><div><Head stage="Prototype" title="High-Fidelity Prototype" tid="proto-title">This is the real app. Go on, tap around.</Head>
        <ol><li>Choose <b>Look around an example</b>.</li><li>Press the red <b>Help</b> button and get a call from Maa.</li><li>Hold <b>SOS</b> to see what happens. Nothing is sent.</li></ol><p className="fine">The sky in the app follows your clock. Here it shows example places, not your own location.</p></div><Live /></div>
      <h4 className="four">Four ways to travel, four Voynis</h4><p className="lead">Your travel style changes the color, the greeting and which places come first. The hour changes the sky.</p>
      <div className="moods"><ul>{MOODS.map(([n, k, c]) => <li key={k} style={{ background: c }}><h4>{n}</h4><Phone src={`today-${k}`} alt={`Today screen for a ${n}`} /></li>)}</ul></div>
    </section>
);

/* ---------- Next ---------- */
const Next = () => (
  <section id={id(12)} className="vy-stop v-next" aria-labelledby="next-title">
    <div><h3 id="next-title">What Voyni won’t promise</h3><p>“This area feels calm” is a hint, not a guarantee. No map can say a street is safe. When there isn’t enough data, Voyni says so.</p></div>
    <div><h3>Testing and next steps</h3><ol><li>Take it on a real solo trip, with real first-time travelers.</li><li>Send the SOS message by itself. Today you make the last tap.</li><li>Let the pretend call hold a real conversation. Today its replies are scripted.</li><li>Show the wait and the fastest route, the one theme still missing.</li></ol></div>
  </section>
);

export default function VoyniCase() {
  const [at, setAt] = useState(0), root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const all = [...root.current!.querySelectorAll('.vy-stop')];
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setAt(all.indexOf(e.target)); }), { rootMargin: '-45% 0px -50% 0px' });
    all.forEach((s) => io.observe(s)); return () => io.disconnect();
  }, []);
  return (
    <div className="case vy" ref={root}>
      <Hero /><AppShow /><Overview /><Why /><Problem /><Affinity /><Personas /><Trip /><Moscow /><Flow /><Drawing /><Guide /><Prototype /><Next />
      <nav className="vy-nav" aria-label="Page sections"><i aria-hidden="true" style={{ left: `calc(24px + (var(--road) - 48px) * ${at / (STOPS.length - 1)})` }}><svg viewBox="-24 -92 48 96"><Walker /></svg></i><ol>{STOPS.map((s, i) => <li key={s}><button type="button" aria-label={s} aria-current={i === at ? 'true' : undefined} onClick={() => document.getElementById(id(i))?.scrollIntoView({ behavior: still() ? 'auto' : 'smooth' })} /></li>)}</ol><b aria-hidden="true">{STOPS[at]}</b></nav>
    </div>
  );
}
