import type { ReactNode } from 'react';

/* Hand-drawn SVG scenes for the opening of the transfer system case study.
   People and objects are built from a few shared pieces so every scene matches. */

const C = {
  skin: '#a9714d', skinB: '#96603f', hair: '#2b211d', shirt: '#6b3557', trousers: '#474c5e', shoe: '#2b211d',
  olive: '#7d8aa0', oliveDark: '#66728a', car: '#b9bfcc', carDark: '#949bab', glass: '#e9eef5', seat: '#8b909d', seatDark: '#70758a',
  metal: '#8a8f9b', tyre: '#2b2833', cushion: '#cf8090', ground: '#c9cad6', pale: '#ffffff', clay: '#8f2f4d',
};
type Pt = [number, number];
const pts = (p: Pt[]) => p.map((q) => q.join(',')).join(' ');
/** A rounded limb through a few joints. */
const Limb = ({ p, w, c }: { p: Pt[]; w: number; c: string }) => <polyline points={pts(p)} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
const At = ({ x, y, children, className, style }: { x: number; y: number; children: ReactNode; className?: string; style?: React.CSSProperties }) => (
  <g transform={`translate(${x} ${y})`}><g className={className} style={style}>{children}</g></g>
);

/* ---------- Seen from the front ---------- */

/** An ordinary wheelchair. The origin is the middle of the seat; the ground is `h` below. */
export function ChairFront({ h = 100 }: { h?: number }) {
  return (
    <g>
      <rect x="-46" y="-98" width="92" height="92" rx="9" fill={C.cushion} />
      <path d="M-46 -84V-112h-9M46 -84V-112h9" fill="none" stroke={C.metal} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M-42 6V${h - 14}M42 6V${h - 14}M-42 ${h * 0.45}L42 ${h * 0.75}M42 ${h * 0.45}L-42 ${h * 0.75}`} stroke={C.metal} strokeWidth="5" strokeLinecap="round" />
      <rect x="-70" y={h - 118} width="13" height="118" rx="6.5" fill={C.tyre} /><rect x="57" y={h - 118} width="13" height="118" rx="6.5" fill={C.tyre} />
      <rect x="-47" y={h - 26} width="9" height="26" rx="4.5" fill={C.tyre} /><rect x="38" y={h - 26} width="9" height="26" rx="4.5" fill={C.tyre} />
      <rect x="-52" y="-8" width="104" height="16" rx="7" fill={C.metal} />
    </g>
  );
}
/** Someone sitting, facing us. The origin is where they sit. `arms` moves the hands: down to push, or resting. */
export function Sitter({ arms = 'rest', shirt = C.shirt }: { arms?: 'rest' | 'push' | 'reach'; shirt?: string }) {
  const L: Pt[] = arms === 'push' ? [[-31, -80], [-47, -46], [-45, -4]] : arms === 'reach' ? [[-31, -80], [-60, -60], [-84, -36]] : [[-31, -80], [-41, -46], [-20, -14]];
  const R: Pt[] = arms === 'push' ? [[31, -80], [47, -46], [45, -4]] : arms === 'reach' ? [[31, -80], [62, -62], [90, -44]] : [[31, -80], [41, -46], [20, -14]];
  return (
    <g>
      <rect x="-9" y="-108" width="18" height="24" fill={C.skinB} />
      <path d="M-34 -78q0 -16 20 -17h28q20 1 20 17L29 0h-58Z" fill={shirt} />
      <Limb p={[[-14, -8], [-21, 16], [-21, 74]]} w={24} c={C.trousers} /><Limb p={[[14, -8], [21, 16], [21, 74]]} w={24} c={C.trousers} />
      <rect x="-37" y="78" width="29" height="14" rx="7" fill={C.shoe} /><rect x="8" y="78" width="29" height="14" rx="7" fill={C.shoe} />
      <Limb p={L} w={15} c={shirt} /><Limb p={R} w={15} c={shirt} />
      <circle cx={L[2][0]} cy={L[2][1]} r="9" fill={C.skin} /><circle cx={R[2][0]} cy={R[2][1]} r="9" fill={C.skin} />
      <circle cx="0" cy="-125" r="23" fill={C.skin} />
      <path d="M-24 -122q-3 -29 24 -30q27 1 24 30q-7 -13 -20 -14q-18 0 -28 14Z" fill={C.hair} />
    </g>
  );
}
/** A car cut open at the door. The origin is the middle of its seat; the ground is `h` below. */
export function CarCut({ h }: { h: number }) {
  return (
    <g>
      <path d={`M-92 ${h - 34}V-70Q-88 -178 -22 -184H210V${h - 34}Z`} fill={C.glass} />
      <path d={`M-92 ${h - 34}V-70Q-88 -178 -22 -184H210`} fill="none" stroke={C.carDark} strokeWidth="13" strokeLinejoin="round" />
      <path d={`M-104 30h26v14H210V${h - 20}H-92q-12 0 -12 -12Z`} fill={C.car} />
      <rect x="-24" y="-152" width="48" height="30" rx="11" fill={C.seat} /><path d="M-7 -124h14v10h-14Z" fill={C.seatDark} />
      <rect x="-45" y="-116" width="90" height="116" rx="20" fill={C.seat} /><rect x="-27" y="-102" width="54" height="84" rx="12" fill={C.seatDark} opacity=".45" />
      <rect x="-54" y="-8" width="108" height="30" rx="13" fill={C.seat} /><rect x="-34" y="20" width="68" height="26" fill={C.seatDark} />
    </g>
  );
}
const Ground = ({ y, a = 0, b = 720 }: { y: number; a?: number; b?: number }) => <line x1={a} x2={b} y1={y} y2={y} stroke={C.ground} strokeWidth="4" strokeLinecap="round" />;
const Bench = ({ x, y, w, on }: { x: number; y: number; w: number; on: boolean }) => (
  <g className="grow-x" style={{ transform: `scaleX(${on ? 1 : 0})`, transformOrigin: `${x}px ${y}px` }}>
    <rect x={x} y={y} width={w} height="13" rx="6" fill={C.clay} />
  </g>
);

/* ---------- Seen from the side ---------- */

const ChairSide = () => (
  <g>
    <path d="M-34 -64V-128h-14M-34 -52H36L52 -8h16" fill="none" stroke={C.metal} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
    <rect x="-37" y="-122" width="12" height="58" rx="5" fill={C.cushion} /><rect x="-34" y="-64" width="72" height="13" rx="5" fill={C.cushion} />
    <path d="M-30 -86H18" stroke={C.metal} strokeWidth="7" strokeLinecap="round" />
    <circle cx="-14" cy="-34" r="32" fill="none" stroke={C.tyre} strokeWidth="6" /><circle cx="-14" cy="-34" r="5" fill={C.tyre} />
    <path d="M-14 -62V-6M-42 -34H14M-34 -54L6 -14M6 -54L-34 -14" stroke={C.metal} strokeWidth="1.6" />
    <circle cx="40" cy="-11" r="9" fill="none" stroke={C.tyre} strokeWidth="5" />
  </g>
);
const CarSide = ({ open = false, body = C.car }: { open?: boolean; body?: string }) => (
  <g>
    <path d="M-168 -34V-72q0 -20 24 -24l34 -8l42 -50q8 -9 20 -9H52q16 0 26 10l44 48l36 8q18 5 18 24v41q0 10 -10 10H-158q-10 0 -10 -10Z" fill={body} />
    <path d="M-92 -103l34 -41q4 -5 11 -5H-6v46Z M8 -149H50q10 0 17 7l36 39H8Z" fill={C.glass} />
    {open && <><path d="M-92 -103l34 -41q4 -5 11 -5H-6V-30H-92Z" fill="#5b5f70" /><path d="M-78 -36v-34h16v-38h18v50h24v22Z" fill={C.seat} /></>}
    <circle cx="-104" cy="-25" r="25" fill={C.tyre} /><circle cx="-104" cy="-25" r="10" fill={C.pale} /><circle cx="112" cy="-25" r="25" fill={C.tyre} /><circle cx="112" cy="-25" r="10" fill={C.pale} />
    <rect x="160" y="-72" width="14" height="15" rx="6" fill="#ffe3a0" />
  </g>
);
/** Someone sitting, seen from the side, facing right. The origin is the hip. */
const SitSide = ({ shirt = C.shirt, hand = [30, -22] as Pt }) => (
  <g>
    <Limb p={[[0, -8], [44, -8], [52, 40]]} w={20} c={C.trousers} /><rect x="42" y="43" width="32" height="13" rx="6" fill={C.shoe} />
    <Limb p={[[-2, -12], [2, -58]]} w={34} c={shirt} />
    <Limb p={[[2, -60], [6, -30], hand]} w={13} c="#5a2a48" /><circle cx={hand[0]} cy={hand[1]} r="7.5" fill={C.skin} />
    <rect x="-4" y="-88" width="14" height="18" fill={C.skinB} /><circle cx="6" cy="-101" r="19" fill={C.skin} />
    <path d="M-13 -96q-6 -27 18 -28q18 0 20 15q-13 1 -20 -1q-3 10 -10 16q-6 2 -8 -2Z" fill={C.hair} />
  </g>
);
const Girl = () => (
  <g>
    <Limb p={[[-6, -40], [-6, -10]]} w={11} c={C.skinB} /><Limb p={[[8, -40], [8, -10]]} w={11} c={C.skin} />
    <rect x="-13" y="-10" width="17" height="10" rx="5" fill={C.shoe} /><rect x="2" y="-10" width="17" height="10" rx="5" fill={C.shoe} />
    <path d="M-13 -88h28l8 52h-44Z" fill="#dcae6c" /><Limb p={[[-10, -82], [-18, -60], [-4, -48]]} w={9} c={C.skin} /><Limb p={[[12, -82], [20, -62], [4, -48]]} w={9} c={C.skin} />
    <circle cx="1" cy="-106" r="18" fill={C.skin} /><path d="M-18 -98q-5 -27 19 -28q20 0 19 17q-16 1 -24 -4q0 14 -5 17l-3 32q-7 4 -10 -2Z" fill={C.hair} />
  </g>
);

export const LiftScene = () => (
  <svg viewBox="0 0 720 460" role="img" aria-label="A helper holds a man under his arms and lifts him from his wheelchair toward an open car door, while a girl watches">
    <circle cx="350" cy="215" r="205" fill="#f3e7ec" /><Ground y={400} a={30} b={700} />
    <At x={545} y={400}><g transform="scale(1.22)"><CarSide open /></g></At>
    <At x={190} y={400}><g transform="scale(1.12)"><ChairSide /></g></At>
    {/* the helper, bent over him */}
    <Limb p={[[352, 292], [342, 342], [346, 386]]} w={23} c={C.oliveDark} /><Limb p={[[356, 292], [382, 338], [384, 386]]} w={23} c={C.trousers} />
    <rect x="330" y="386" width="36" height="14" rx="7" fill={C.shoe} /><rect x="370" y="386" width="36" height="14" rx="7" fill={C.shoe} />
    <g className="scrub-lift">
      <Limb p={[[352, 284], [330, 204]]} w={42} c={C.olive} />
      <rect x="308" y="156" width="16" height="26" transform="rotate(-18 316 170)" fill={C.skinB} /><circle cx="309" cy="149" r="22" fill={C.skin} />
      <path d="M296 131q14 -14 30 1q10 13 3 31q-8 1 -10 -10q-10 -4 -13 -13q-10 1 -10 -9Z" fill={C.hair} />
      {/* him */}
      <Limb p={[[264, 296], [304, 322], [292, 372]]} w={22} c={C.trousers} /><rect x="278" y="373" width="34" height="14" rx="7" fill={C.shoe} transform="rotate(12 295 380)" />
      <Limb p={[[262, 290], [262, 230]]} w={38} c={C.shirt} />
      <rect x="254" y="188" width="16" height="22" fill={C.skinB} /><circle cx="262" cy="172" r="22" fill={C.skin} />
      <path d="M240 176q-6 -30 22 -31q22 0 23 17q-15 1 -23 -2q-3 12 -11 18q-8 3 -11 -2Z" fill={C.hair} />
      <Limb p={[[272, 222], [312, 214], [344, 226]]} w={14} c="#5a2a48" /><circle cx="346" cy="227" r="8" fill={C.skin} />
      <Limb p={[[324, 206], [296, 250], [250, 246]]} w={16} c={C.oliveDark} /><circle cx="248" cy="246" r="9" fill={C.skin} />
    </g>
    <At x={70} y={400}><Girl /></At>
  </svg>
);
export const HomeScene = () => (
  <svg viewBox="0 0 720 460" role="img" aria-label="The man sits in his wheelchair inside at a window, while the family car drives away without him">
    <circle cx="350" cy="215" r="205" fill="#e3e5ec" /><Ground y={400} a={30} b={700} />
    <path d="M58 400V150L214 62L370 150V400Z" fill="#fbf4f7" /><path d="M36 162L214 60L392 162" fill="none" stroke={C.clay} strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" />
    <rect x="106" y="178" width="216" height="206" rx="8" fill="#ead8e0" /><path d="M106 384h216" stroke={C.carDark} strokeWidth="8" />
    <At x={196} y={380}><ChairSide /></At><At x={184} y={312}><SitSide /></At>
    <path d="M106 178h216v206H106Z" fill="none" stroke={C.pale} strokeWidth="9" />
    <g className="scrub-drive"><At x={560} y={400}><g transform="scale(.66)"><CarSide body={C.olive} /><circle cx="-34" cy="-122" r="15" fill={C.hair} /><circle cx="36" cy="-122" r="15" fill={C.hair} /></g></At></g>
    <path d="M400 432h36M456 432h36M512 432h36M568 432h36M624 432h36" stroke={C.ground} strokeWidth="5" strokeLinecap="round" />
  </svg>
);
export const OwnScene = () => (
  <svg viewBox="0 0 720 460" role="img" aria-label="The man slides across a bench from his wheelchair to the car seat on his own">
    <circle cx="350" cy="215" r="205" fill="#f3e7ec" /><Ground y={400} a={30} b={700} />
    <At x={520} y={270}><CarCut h={130} /></At><At x={190} y={272}><ChairFront h={128} /></At>
    <rect x="216" y="262" width="272" height="13" rx="6" fill={C.clay} />
    <At x={300} y={262} className="scrub-cross"><Sitter arms="reach" /></At>
  </svg>
);

/** The gap itself: chair, car, and the space between. */
export const GapScene = () => (
  <svg viewBox="0 0 1200 250" role="img" aria-label="A wheelchair and a car with a gap between them">
    <line x1="0" x2="1200" y1="236" y2="236" stroke="#a9607a" strokeWidth="3" />
    <At x={250} y={236}><g transform="scale(1.35)"><g fill="none" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M-34 -64V-128h-14M-34 -52H36L52 -8h16M-34 -66H38" /><circle cx="-14" cy="-34" r="32" /><circle cx="40" cy="-11" r="9" /><path d="M-30 -88H18" /></g></g></At>
    <At x={900} y={236}><g transform="scale(1.35)"><g fill="none" stroke="#ffffff" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round"><path d="M-130 -24H-158q-10 0 -10 -10V-72q0 -20 24 -24l34 -8l42 -50q8 -9 20 -9H52q16 0 26 10l44 48l36 8q18 5 18 24v41q0 10 -10 10H140M-78 -24H86M-92 -103H103M0 -160V-26" /><circle cx="-104" cy="-25" r="25" /><circle cx="112" cy="-25" r="25" /></g></g></At>
    <path className="march" d="M352 150H650" stroke="#f6c25a" strokeWidth="5" strokeDasharray="4 16" strokeLinecap="round" />
    <path d="M352 134v32M650 134v32" stroke="#f6c25a" strokeWidth="5" strokeLinecap="round" />
  </svg>
);

/* ---------- The three parts of the problem ---------- */

/** Crossing the gap, unsupported or guided. */
export const SafetyScene = ({ guided }: { guided: boolean }) => (
  <svg viewBox="0 0 720 440" role="img" aria-label={guided ? 'The person sits level on a bench that joins the wheelchair to the car seat' : 'The person tips over the gap between the wheelchair and a higher car seat'}>
    <Ground y={400} a={20} b={700} />
    <At x={545} y={250}><CarCut h={150} /></At>
    <g className="ease" style={{ transform: `translateY(${guided ? -26 : 0}px)` }}><At x={170} y={280}><ChairFront h={guided ? 146 : 120} /></At></g>
    <Bench x={196} y={246} w={310} on={guided} />
    <g transform="translate(352 246)"><g className="ease" style={{ transform: guided ? 'translate(0,0) rotate(0deg)' : 'translate(-6px, 22px) rotate(-15deg)' }}><g className={guided ? '' : 'wobble'}><Sitter arms="reach" /></g></g></g>
    <g className="fade" style={{ opacity: guided ? 0 : 1 }} fill="none" stroke={C.clay} strokeWidth="5" strokeLinecap="round"><path d="M300 92q-22 10 -26 32M280 74q-34 14 -38 48M420 124q16 10 18 28" /><path d="M318 372v18M342 372v18M366 372v18M390 372v18" strokeDasharray="2 12" /></g>
  </svg>
);
/** Lifting the body with the arms, or sliding across. */
export const EffortScene = ({ slide }: { slide: boolean }) => {
  const hot = slide ? 0 : 1;
  const J: [number, number, string][] = [[-31, -80, 'Shoulders'], [-47, -46, 'Arms'], [-45, -4, 'Wrists']];
  return (
    <svg viewBox="0 0 560 460" role="img" aria-label={slide ? 'The person slides along a bench with relaxed arms' : 'The person holds up their whole body on straight arms, with shoulders, arms and wrists marked'}>
      <circle cx="280" cy="225" r="205" fill="#ffffff" /><Ground y={428} a={60} b={500} />
      <rect x="110" y="300" width="340" height="20" rx="9" fill={slide ? C.clay : C.metal} style={{ transition: 'fill .4s' }} /><path d="M150 320V426M410 320V426" stroke={C.metal} strokeWidth="9" strokeLinecap="round" />
      <g transform="translate(280 300) scale(1.42)">
        <g className="ease" style={{ transform: slide ? 'translate(0,0)' : 'translateY(-24px)' }}><g className={slide ? 'glide' : 'tremble'}>
          <Sitter arms={slide ? 'rest' : 'push'} />
          <g className="fade" style={{ opacity: hot }}>{J.flatMap(([x, y]) => [x, -x].map((k) => <circle key={`${k}${y}`} className="throb" cx={k} cy={y} r="11" fill={C.clay} fillOpacity=".25" stroke={C.clay} strokeWidth="4" />))}</g>
        </g></g>
      </g>
      <g className="fade" style={{ opacity: hot }} fontSize="21" fontWeight="700" fill="#8f2f4d">
        {J.map(([, y, name], i) => { const Y = 300 + (y - 24) * 1.42; return <g key={name}><path d={`M${i ? 366 : 344} ${Y}H428`} stroke={C.clay} strokeWidth="2.5" /><text x="434" y={Y + 7}>{name}</text></g>; })}
      </g>
    </svg>
  );
};
/** A 20 in wheelchair seat beside a car seat of any height. 1 inch is 7.4 units. */
export const FitScene = ({ inches }: { inches: number }) => {
  const IN = 7.4, G = 400, seat = G - inches * IN, chair = G - 20 * IN, diff = Math.round(Math.abs(inches - 20));
  return (
    <svg viewBox="0 0 720 440" role="img" aria-label="A car seat moving between 17 and 29 inches high beside a 20 inch wheelchair seat">
      <Ground y={G} a={20} b={700} />
      <g transform={`translate(545 ${seat})`}><CarCut h={G - seat} /></g>
      <At x={170} y={chair}><ChairFront h={G - chair} /></At>
      <g stroke={C.clay} strokeWidth="3.5" strokeDasharray="7 7"><path d={`M226 ${chair - 6}H400`} /><path d={`M300 ${seat - 8}H486`} /></g>
      {diff > 0 && <path d={`M350 ${chair - 6}V${seat - 8}`} stroke={C.clay} strokeWidth="6" strokeLinecap="round" />}
      <g transform={`translate(350 ${Math.min(chair, seat) - 34})`}><rect x="-72" y="-28" width="144" height="44" rx="8" fill={C.clay} /><text y="2" textAnchor="middle" fontSize="22" fontWeight="700" fill="#fff">{diff === 0 ? 'Level' : `${diff} in ${inches > 20 ? 'up' : 'down'}`}</text></g>
    </svg>
  );
};
/** A transfer board, a swivel seat, or a vehicle lift at work. */
export const ToolScene = ({ tool }: { tool: number }) => (
  <svg viewBox="0 0 720 440" role="img" aria-label={['A person slides along a loose board between a wheelchair and a car seat', 'A car seat turns to face out of the door', 'A platform lifts a wheelchair up to a tall van'][tool]}>
    <Ground y={400} a={20} b={700} />
    {tool === 0 && <><At x={545} y={262}><CarCut h={138} /></At><At x={170} y={274}><ChairFront h={126} /></At><rect x="206" y="262" width="296" height="12" rx="6" fill="#dcae6c" /><At x={318} y={262} className="glide"><Sitter arms="push" /></At></>}
    {tool === 1 && <><g transform="translate(470 262)"><path d="M-150 104V-70Q-146 -178 -80 -184H210V104Z" fill={C.glass} /><path d="M-150 104V-70Q-146 -178 -80 -184H210" fill="none" stroke={C.carDark} strokeWidth="13" strokeLinejoin="round" /><path d="M-162 56H210V118H-150q-12 0 -12 -12Z" fill={C.car} />
      <g className="swivel"><rect x="-24" y="-150" width="48" height="30" rx="11" fill={C.seat} /><rect x="-45" y="-116" width="90" height="116" rx="20" fill={C.seat} /><rect x="-54" y="-8" width="108" height="30" rx="13" fill={C.seat} /></g><rect x="-10" y="22" width="20" height="34" fill={C.metal} /><path d="M-78 34q78 40 156 0m0 0l-5 -20m5 20l-20 5" fill="none" stroke={C.clay} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" /></g><At x={150} y={280}><ChairFront h={120} /></At></>}
    {tool === 2 && <><path d="M330 366V96q0 -34 34 -34H700V366Z" fill={C.car} /><rect x="350" y="96" width="150" height="230" rx="10" fill="#5b5f70" /><rect x="530" y="104" width="150" height="86" rx="10" fill={C.glass} /><circle cx="600" cy="366" r="36" fill={C.tyre} /><circle cx="600" cy="366" r="14" fill={C.pale} />
      <path d="M312 110V384" stroke={C.metal} strokeWidth="13" strokeLinecap="round" /><g className="raise"><rect x="70" y="384" width="244" height="14" rx="5" fill={C.olive} /><g transform="translate(200 384)"><ChairSide /><g transform="translate(-12 -68)"><SitSide /></g></g></g></>}
  </svg>
);

/** The rider's weight at the end of the bench, with and without the legs underneath. */
export const TipScene = ({ legs }: { legs: boolean }) => (
  <svg viewBox="0 0 720 440" role="img" aria-label={legs ? 'The chair stands level, held by a leg under the bench' : 'The chair tips over towards the bench'}>
    <Ground y={400} a={20} b={700} />
    <g className="ease" style={{ transform: `rotate(${legs ? 0 : 17}deg)`, transformOrigin: '330px 400px' }}>
      <At x={266} y={262}><ChairFront h={138} /></At>
      <g className="ease" style={{ transform: `scaleX(${legs ? 1 : 0})`, transformOrigin: '300px 380px' }}><rect x="300" y="374" width="190" height="13" rx="5" fill="#6a6f7d" /><rect x="474" y="366" width="11" height="28" rx="4" fill={C.metal} /><rect x="462" y="391" width="35" height="9" rx="4" fill={C.clay} /></g>
      <rect x="310" y="250" width="176" height="13" rx="6" fill={C.clay} />
      <At x={430} y={250}><Sitter arms={legs ? 'rest' : 'reach'} /></At>
    </g>
    <g className="fade" style={{ opacity: legs ? 0 : 1 }}><path d="M560 120q46 40 50 100m0 0l-19 -15m19 15l12 -22" fill="none" stroke={C.clay} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" /></g>
  </svg>
);


/** The wheelchair, the car, and the average gap between their seats. */
export const GapMeasure = () => (
  <svg viewBox="0 0 620 400" role="img" aria-label="A gap of 11.8 inches between a wheelchair seat and a car seat">
    <Ground y={372} a={20} b={600} />
    <g transform="translate(450 256)"><CarCut h={116} /></g><g transform="translate(140 256)"><ChairFront h={116} /></g>
    <path d="M212 226v44M346 226v44" stroke={C.clay} strokeWidth="5" strokeLinecap="round" /><path className="march" d="M220 248H340" stroke={C.clay} strokeWidth="6" strokeDasharray="4 12" strokeLinecap="round" />
    <text x="279" y="206" textAnchor="middle" fontSize="38" fontWeight="600" fill={C.clay}>11.8 in</text>
  </svg>
);

/** Access, sold as a luxury: a boutique window at night, with its price tag, and someone on the pavement outside. */
export const BoutiqueScene = () => {
  const spark = (x: number, y: number, s: number, d: number) => <g key={`${x}${y}`} transform={`translate(${x} ${y}) scale(${s})`}><path className="spark" style={{ animationDelay: `${d}s` }} d="M0 -14Q2 -2 14 0Q2 2 0 14Q-2 2 -14 0Q-2 -2 0 -14Z" fill="#ffe7ae" /></g>;
  const dome = (x: number, inside: ReactNode) => (
    <g transform={`translate(${x} 0)`}><path d="M-48 372h96l10 62h-116Z" fill="#7a2742" /><rect x="-58" y="362" width="116" height="13" rx="6" fill="#d9a441" />{inside}
      <path d="M-50 362V262a50 50 0 0 1 100 0V362Z" fill="#fff" fillOpacity=".2" stroke="#fff" strokeOpacity=".75" strokeWidth="3" /><path d="M-34 344V262q2 -22 16 -30" fill="none" stroke="#fff" strokeOpacity=".8" strokeWidth="5" strokeLinecap="round" /><circle cy="207" r="7" fill="#d9a441" /></g>);
  return (
    <svg viewBox="0 0 1000 540" role="img" aria-label="A luxury boutique called Access. In its window a car seat, a platform lift and a van sit under glass domes with a price tag of 20,000 to 80,000 dollars, behind a velvet rope. A man in a wheelchair looks in from outside. A tag on his chair says under 5,000 dollars.">
      <defs><linearGradient id="shop-glow" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#ffe9b8" /><stop offset="1" stopColor="#f3b8a8" /></linearGradient><linearGradient id="shop-beam" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".75" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient></defs>
      <path d="M330 40H975V492H330Z" fill="#5a1f38" /><path d="M318 28H987V50H318Z" fill="#d9a441" />
      <text x="652" y="105" textAnchor="middle" fontSize="60" className="shop-sign" fill="#ffe7ae">Access</text>
      <rect x="362" y="150" width="581" height="300" fill="url(#shop-glow)" />
      {[455, 652, 850].map((x, i) => <path key={x} className="beam" style={{ animationDelay: `${i * -1.3}s`, transformOrigin: `${x}px 150px` }} d={`M${x - 14} 150h28L${x + 74} 440H${x - 74}Z`} fill="url(#shop-beam)" />)}
      {dome(455, <g transform="translate(0 362) scale(.62)"><rect x="-20" y="-150" width="40" height="26" rx="10" fill="#70758a" /><rect x="-40" y="-122" width="80" height="92" rx="16" fill="#8b909d" /><rect x="-48" y="-38" width="96" height="26" rx="12" fill="#8b909d" /><rect x="-10" y="-14" width="20" height="14" fill="#5b5f70" /></g>)}
      {dome(652, <g transform="translate(0 362)"><path d="M26 0V-92" stroke="#5b5f70" strokeWidth="8" strokeLinecap="round" /><rect className="hoist" x="-34" y="-26" width="62" height="9" rx="3" fill="#8f2f4d" /><path d="M-6 -40v-30m0 0l-10 11m10 -11l10 11" fill="none" stroke="#8f2f4d" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /></g>)}
      {dome(850, <g transform="translate(0 354)"><path d="M-42 -8V-44q0 -10 10 -10H22q8 0 11 7l9 19V-8Z" fill="#8b909d" /><path d="M-32 -45h20v15h-20ZM-5 -45H18l8 15H-5Z" fill="#e9eef5" /><circle cx="-23" cy="-6" r="9" fill="#2b2833" /><circle cx="24" cy="-6" r="9" fill="#2b2833" /></g>)}
      <path d="M350 124H955L985 176H320Z" fill="#fff" />{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${350 + i * 101} 124h50.5l${(i * 11 - 27) * 0.5} 52h-${55.5}Z`} fill="#cf8090" />)}
      {spark(410, 215, 1, 0)}{spark(498, 330, 0.7, 0.9)}{spark(610, 330, 0.8, 1.6)}{spark(815, 208, 0.9, 0.5)}{spark(905, 318, 1.1, 1.2)}{spark(730, 340, 0.6, 2)}
      <path d="M0 492H1000" stroke="#a9607a" strokeWidth="4" />
      <path d="M352 420q74 54 148 0M500 420q152 60 304 0M804 420q74 54 148 0" fill="none" stroke="#b3123f" strokeWidth="13" strokeLinecap="round" />{[352, 500, 804, 952].map((x) => <g key={x}><path d={`M${x} 412V486M${x - 17} 490h34`} stroke="#d9a441" strokeWidth="9" strokeLinecap="round" /><circle cx={x} cy="404" r="10" fill="#f0c46a" /></g>)}
      <g className="tag" style={{ transformOrigin: '652px 450px' }}><path d="M560 452L652 440L744 452" fill="none" stroke="#fffaf0" strokeWidth="3" /><path d="M515 452H789V512H515Z" fill="#fffaf0" stroke="#d9a441" strokeWidth="4" /><text x="652" y="493" textAnchor="middle" fontSize="31" fontWeight="600" fill="#2a1322">$20,000 to $80,000</text></g>
      <circle cx="160" cy="352" r="138" fill="#6a3a54" /><g transform="translate(172 492) scale(1.5)"><ChairSide /><g transform="translate(-12 -68)"><SitSide shirt="#cf8090" /></g></g>
      <g className="tag" style={{ transformOrigin: '96px 322px' }}><path d="M96 322V352" stroke="#f6c25a" strokeWidth="3" /><path d="M14 352H178V428H14Z" fill="#f0a51e" /><text x="96" y="381" textAnchor="middle" fontSize="23" fontWeight="600" fill="#2a1322">My aim: under</text><text x="96" y="414" textAnchor="middle" fontSize="32" fontWeight="600" fill="#2a1322">$5,000</text></g>
    </svg>
  );
};
