import type { ReactNode } from 'react';
import { Phone, type Route } from './dentiqApp';

/* How the app was planned: what other dental apps do, the wireframes for the main job, and each sketch growing into a screen.
   Wireframes are drawn on a 200 x 416 grid with only greys, one ink and blue notes. */

/* ---------- Wireframe kit ---------- */
const INK = '#2b3350', G1 = '#eceff5', G2 = '#d3d9e6', G3 = '#aab3c8', NOTE = '#2541d8';
const Box = ({ x = 14, y, w = 172, h, r = 10, f = G1, line }: { x?: number; y: number; w?: number; h: number; r?: number; f?: string; line?: boolean }) => <rect x={x} y={y} width={w} height={h} rx={r} fill={f} stroke={line ? INK : 'none'} strokeWidth={1.6} />;
const Txt = ({ x = 14, y, s = 12, mid, c, b, children }: { x?: number; y: number; s?: number; mid?: boolean; c?: string; b?: boolean; children: ReactNode }) => <text x={mid ? 100 : x} y={y} fontSize={s} fontWeight={b ? 600 : 400} textAnchor={mid ? 'middle' : undefined} style={c ? { fill: c } : undefined}>{children}</text>;
/** Grey bars where text will go. */
const Bars = ({ x = 14, y, w }: { x?: number; y: number; w: number[] }) => <g fill={G3}>{w.map((v, i) => <rect key={i} x={x} y={y + i * 11} width={v} height={5} rx={2.5} />)}</g>;
/** A crossed box: a picture goes here. */
const Pic = ({ x, y, w, h }: { x: number; y: number; w: number; h: number }) => <g stroke={G3} strokeWidth={1.4} fill={G1}><rect x={x} y={y} width={w} height={h} rx={8} /><path d={`M${x + 3} ${y + 3}L${x + w - 3} ${y + h - 3}M${x + w - 3} ${y + 3}L${x + 3} ${y + h - 3}`} /></g>;
const Btn = ({ y, t, x = 14, w = 172, soft }: { y: number; t: string; x?: number; w?: number; soft?: boolean }) => <g><rect x={x} y={y} width={w} height={32} rx={10} fill={soft ? '#fff' : INK} stroke={INK} strokeWidth={1.6} /><text x={x + w / 2} y={y + 20.5} fontSize={12.5} fontWeight={600} textAnchor="middle" style={{ fill: soft ? INK : '#fff' }}>{t}</text></g>;
const Tabs = ({ at }: { at: number }) => <g><path d="M2 366H198" stroke={G2} strokeWidth={1.6} />{[0, 1, 2, 3, 4].map((i) => <g key={i}><circle cx={28 + i * 36} cy={i === 2 ? 374 : 384} r={i === 2 ? 15 : 8} fill={i === at ? INK : G2} /><rect x={18 + i * 36} y={396} width={20} height={4} rx={2} fill={G3} /></g>)}</g>;
const SmileArc = ({ y, n }: { y: number; n: string }) => <g>{Array.from({ length: 9 }, (_, i) => { const a = ((165 - i * 18.75) * Math.PI) / 180; return <rect key={i} x={-7} y={-10} width={14} height={20} rx={5} fill={i < 8 ? '#fff' : G2} stroke={INK} strokeWidth={1.4} transform={`translate(${100 + 62 * Math.cos(a)} ${y + 62 * Math.sin(a)}) rotate(${(a * 180) / Math.PI - 90})`} />; })}<text x={100} y={y + 32} fontSize={38} fontWeight={600} textAnchor="middle">{n}</text></g>;
const Arch = ({ y, done = 0, marks = {}, h = 1 }: { y: number; done?: number; marks?: Record<number, string>; h?: number }) => <g>{Array.from({ length: 24 }, (_, i) => { const a = ((i + 0.5) / 24) * Math.PI * 2 - Math.PI / 2, gap = Math.sin(a) > 0 ? 6 : -6; return <rect key={i} x={-6.5} y={-8} width={13} height={16} rx={4} fill={marks[i] ?? (i < done ? G3 : '#fff')} stroke={INK} strokeWidth={1.3} transform={`translate(${100 + 58 * Math.cos(a)} ${y + gap + 74 * h * Math.sin(a)}) rotate(${(a * 180) / Math.PI + 90})`} />; })}</g>;
/** A numbered design note. */
const Dot = ({ x, y, n }: { x: number; y: number; n: number }) => <g className="note"><circle cx={x} cy={y} r={10} fill={NOTE} /><text x={x} y={y + 4.3} fontSize={12} fontWeight={600} textAnchor="middle" style={{ fill: '#fff' }}>{n}</text></g>;
const Wire = ({ label, children }: { label: string; children: ReactNode }) => <svg viewBox="0 0 200 416" className="wire" role="img" aria-label={`Wireframe: ${label}`}><rect x={1.5} y={1.5} width={197} height={413} rx={24} fill="#fff" stroke={INK} strokeWidth={2.4} /><rect x={74} y={11} width={52} height={11} rx={5.5} fill={G2} />{children}</svg>;

/* ---------- The main job ---------- */
const FLOW: [string, string, ReactNode][] = [
  ['Splash', '1. The name and the promise, then straight in.', <><Pic x={66} y={132} w={68} h={74} /><Txt y={236} s={22} mid b>DentIQ</Txt><Bars x={50} y={248} w={[100]} /><path d="M3 382q16-22 32 0q16-22 32 0q16-22 33 0q16-22 32 0q16-22 32 0q16-22 33 0" fill={G2} /><Dot x={152} y={228} n={1} /></>],
  ['Home', '1. Score first. 2. One big next step. 3. Only what needs attention.', <><Txt y={48} s={14} b>Hi, Maya</Txt><circle cx={176} cy={43} r={10} fill={G2} /><SmileArc y={84} n="88" /><g>{[0, 1, 2, 3, 4, 5, 6].map((i) => <circle key={i} cx={34 + i * 22} cy={180} r={6} fill={i < 5 ? G3 : '#fff'} stroke={G3} />)}</g><Box y={204} h={52} line f="#fff" /><Txt x={24} y={227} b>Tonight</Txt><Bars x={24} y={236} w={[52]} /><Btn y={214} t="Start" x={112} w={64} /><Box y={268} w={81} h={74} /><Bars x={24} y={306} w={[56, 40]} /><Box x={105} y={268} w={81} h={74} /><Bars x={115} y={306} w={[50, 58]} /><Tabs at={0} /><Dot x={152} y={76} n={1} /><Dot x={186} y={206} n={2} /><Dot x={14} y={270} n={3} /></>],
  ['Live brushing', '1. Full screen, so you can read it from a distance. 2. Pressure in words and colour.', <><Txt y={50} s={15} b>Lower left</Txt><Arch y={152} done={14} /><Txt y={164} s={32} mid b>0:52</Txt><Txt y={268} s={13} mid b>Pressure is just right</Txt><Box y={280} w={48} h={9} r={5} f={G2} /><Box x={66} y={280} w={68} h={9} r={5} f={G3} /><Box x={138} y={280} w={48} h={9} r={5} f={G2} /><circle cx={92} cy={284.5} r={9} fill="#fff" stroke={INK} strokeWidth={2.4} /><Btn y={352} t="Pause" w={81} soft /><Btn y={352} t="Finish" x={105} w={81} soft /><Dot x={176} y={70} n={1} /><Dot x={18} y={262} n={2} /></>],
  ['Result', '1. It names one missed tooth. 2. The main button fixes it, not “Done”.', <><Txt y={48} s={16} mid b>Great job!</Txt><SmileArc y={78} n="94" />{['Time', 'Coverage', 'Pressure'].map((t, i) => <g key={t}><Txt y={184 + i * 26} s={10.5}>{t}</Txt><Box y={189 + i * 26} h={6} r={3} f={G2} /><Box y={189 + i * 26} w={[172, 162, 148][i]} h={6} r={3} f={G3} /></g>)}<Box y={266} h={40} line f="#fff" /><circle cx={34} cy={286} r={9} fill={G3} /><Txt x={52} y={290} b>One tooth left</Txt><Btn y={316} t="Touch up, 10 seconds" /><Tabs at={0} /><Dot x={186} y={266} n={1} /><Dot x={16} y={334} n={2} /></>],
  ['Touch up', '1. One tooth, one tip, ten seconds. The score rises straight away.', <><Txt y={50} s={15} b>Touch up</Txt><circle cx={100} cy={160} r={68} fill="none" stroke={G2} strokeWidth={9} /><path d="M100 92A68 68 0 1 1 35 181" fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" /><Pic x={72} y={128} w={56} h={64} /><Txt y={268} s={15} mid b>Lower left, far back</Txt><Bars x={42} y={282} w={[116, 84]} /><Btn y={352} t="4 seconds" soft /><Dot x={166} y={100} n={1} /></>],
];

/* ---------- Sketch, wireframe, screen ---------- */
const GROW: [string, string, string, Route, ReactNode][] = [
  ['Smile score', 'score', 'Pencil sketch of the score screen: 88, duration, coverage and teeth', 'result', FLOW[3][2]],
  ['Tooth map', 'map', 'Pencil sketch of the tooth map with potential cavity and flossing notes', 'map', <><Txt y={50} s={15} b>Tooth map</Txt>{['Check', 'Floss', 'Missed'].map((t, i) => <g key={t}><Box x={14 + i * 59} y={62} w={54} h={24} r={8} f={i ? '#fff' : G2} line /><text x={41 + i * 59} y={78} fontSize={11} textAnchor="middle">{t}</text></g>)}<Arch y={182} h={0.98} marks={{ 4: INK, 7: G3, 8: G3, 9: G2, 10: G2 }} /><Box y={282} h={74} line f="#fff" /><Bars x={26} y={294} w={[70]} /><Txt x={26} y={320} b>Potential cavity</Txt><Bars x={26} y={330} w={[140, 96]} /><Tabs at={1} /></>],
  ['Recharge station', 'station', 'Pencil sketch of the recharge station: paste at 45% and battery at 30%', 'supplies', <><Txt y={50} s={15} b>Recharge station</Txt><Box y={64} w={81} h={132} /><rect x={36} y={76} width={37} height={78} rx={14} fill="#fff" stroke={INK} strokeWidth={1.6} /><path d="M37 118h35v22q0 13-13 13h-9q-13 0-13-13Z" fill={G3} /><text x={54.5} y={180} fontSize={19} fontWeight={600} textAnchor="middle">45%</text><Box x={105} y={64} w={81} h={132} /><Pic x={128} y={76} w={35} h={78} /><text x={145.500} y={180} fontSize={19} fontWeight={600} textAnchor="middle">30%</text><Box y={208} h={44} line f="#fff" /><Txt x={24} y={226} b>Refill pod</Txt><Bars x={24} y={234} w={[66]} /><Btn y={214} t="Order" x={122} w={56} /><Box y={262} h={44} line f="#fff" /><Txt x={24} y={280} b>Brush head</Txt><Box x={24} y={290} w={152} h={6} r={3} f={G2} /><Box x={24} y={290} w={64} h={6} r={3} f={INK} /><Tabs at={0} /></>],
  ['Parent controls', 'parents', 'Pencil sketch of parent controls: Sam 76 and Lia 82', 'family', <><Txt y={50} s={15} b>Parent controls</Txt>{[['Sam', '76', '#0', 118], ['Lia', '82', '#1', 128]].map(([n, v, k, d], i) => <g key={k as string}><Box y={64 + i * 80} h={70} /><Txt x={28} y={96 + i * 80} s={17} b>{n}</Txt><Bars x={28} y={106 + i * 80} w={[62]} /><circle cx={150} cy={99 + i * 80} r={25} fill="#fff" stroke={G2} strokeWidth={6} /><circle cx={150} cy={99 + i * 80} r={25} fill="none" stroke={INK} strokeWidth={6} strokeDasharray={`${d} 200`} transform={`rotate(-90 150 ${99 + i * 80})`} /><text x={150} y={105 + i * 80} fontSize={17} fontWeight={600} textAnchor="middle">{v}</text></g>)}<Txt y={246} b>For both</Txt>{[0, 1].map((i) => <g key={i}><Box y={256 + i * 46} h={38} line f="#fff" /><Bars x={26} y={268 + i * 46} w={[72, 96]} /><rect x={146} y={266 + i * 46} width={30} height={18} rx={9} fill={INK} /><circle cx={167} cy={275 + i * 46} r={6.500} fill="#fff" /></g>)}<Tabs at={4} /></>],
];

/* From app store listings, product pages and public reviews, read December 2026. */
const APPS: [string, string, string, string][] = [
  ['Oral-B', 'https://apps.apple.com/gb/app/id698092608', 'A score after every brush. But one reviewer says it shows the area, not the exact teeth.', 'Point to the single tooth.'],
  ['Philips Sonicare', 'https://www.philips.com/sonicareconnected', 'TouchUp sends you back to the spots you missed.', 'Make that the main button on the result screen.'],
  ['quip', 'https://apps.apple.com/us/app/id1524567776', 'Points and prizes keep people coming back.', 'Keep the weekly habit, skip the shop.'],
  ['Willo', 'https://willo.com/pages/willo-app', 'Parents see when and how well a child brushed.', 'Add one kind tip for each child.'],
  ['Colgate Connect', 'https://apps.apple.com/us/app/id1505852279', 'The brush keeps tracking when the app is closed.', 'Brush without the phone, sync later.'],
];

export default function Wires() {
  return (
    <>
      <h3 id="wf-title">Planning the app</h3>
      <h4 style={{ marginTop: 40 }}>What other dental apps taught us</h4>
      <ul className="wf-apps">{APPS.map(([n, url, good, ours]) => <li key={n}><a href={url} target="_blank" rel="noreferrer">{n}</a><p><b>What it does</b>{good}</p><p><b>What DentIQ does</b>{ours}</p></li>)}</ul>
      <h4>The main job: brush, see what you missed, fix it</h4>
      <ol className="wf-flow" tabIndex={0} aria-label="Wireframes of the main job, in order">{FLOW.map(([n, note, art]) => <li key={n}><Wire label={n}>{art}</Wire><b>{n}</b><p>{note}</p></li>)}</ol>
      <h4>From sketch, to wireframe, to screen</h4>
      <ul className="wf-grow" tabIndex={0} aria-label="Four screens at three stages">{GROW.map(([n, img, alt, r, art]) => <li key={n}><b>{n}</b><img src={`./art/dq-crop-${img}.webp`} alt={alt} loading="lazy" /><Wire label={n}>{art}</Wire><div {...{ inert: '' }} aria-hidden="true"><Phone route={r} go={() => {}} fixed /></div></li>)}</ul>
    </>
  );
}
