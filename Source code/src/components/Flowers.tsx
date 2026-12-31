import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from 'framer-motion';
import Flower3D from './Flower3D';

/** at: place and size. start: which side faces you first. turns: how many turns over the section (minus is the other way).
    lift: how far it floats, in px. */
const FLOWERS = [
  { name: 'red', at: 'left-[5%] top-[4%] w-[140px] sm:w-[210px] md:left-[3%] md:w-[clamp(220px,21vw,330px)]', start: 0, turns: 1.1, lift: 60 },
  { name: 'daisy', at: 'right-[5%] top-[3%] w-[134px] sm:w-[200px] md:right-[4%] md:w-[clamp(210px,20vw,310px)]', start: 0.6, turns: -1, lift: -70 },
  { name: 'purple', at: 'bottom-[4%] left-[6%] w-[118px] sm:w-[170px] md:left-[10%] md:w-[clamp(170px,16vw,250px)]', start: 0.3, turns: -1.2, lift: -50 },
  { name: 'red', at: 'bottom-[3%] right-[6%] w-[124px] sm:w-[176px] md:right-[9%] md:w-[clamp(170px,16vw,250px)]', start: 0.45, turns: 1.1, lift: 70 },
  { name: 'gold', at: 'right-[2%] top-[45%] hidden w-[130px] lg:block xl:w-[160px]', start: 0.15, turns: -1.2, lift: -90 },
  { name: 'daisy', at: 'bottom-[2%] left-[31%] hidden w-[110px] lg:block xl:w-[136px]', start: 0.1, turns: 1, lift: 40 },
];

function Flower({ flower, progress }: { flower: (typeof FLOWERS)[number]; progress: MotionValue<number> }) {
  const { turns, lift } = flower;
  const turn = useTransform(progress, [0, 1], [0, turns]);
  const y = useTransform(progress, [0, 1], [lift, -lift]);
  const rotate = useTransform(progress, [0, 1], [-14 * Math.sign(turns), 14 * Math.sign(turns)]);
  const still = useReducedMotion();
  return (
    <motion.div className={`absolute ${flower.at}`} style={still ? undefined : { y, rotate }}>
      <Flower3D flower={flower.name} turn={turn} start={flower.start} speed={0.025 * Math.sign(turns)} />
    </motion.div>
  );
}

/** Real flowers in 3D. They turn with the scroll, both ways. With reduced motion on, they rest. */
export default function Flowers() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const smooth = useSpring(scrollYProgress, { stiffness: 70, damping: 18, mass: 0.6 });
  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0">
      {FLOWERS.map((flower, i) => <Flower key={i} flower={flower} progress={smooth} />)}
    </div>
  );
}
