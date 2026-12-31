import { useRef, type CSSProperties } from 'react';
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion';

function Char({ char, range, progress }: { char: string; range: [number, number]; progress: MotionValue<number> }) {
  const opacity = useTransform(progress, range, [0.2, 1]);
  return (
    <span className="relative inline-block">
      <span className="opacity-0">{char}</span>
      <motion.span className="absolute left-0 top-0" style={{ opacity }}>{char}</motion.span>
    </span>
  );
}

export default function AnimatedText({ text, className, style }: { text: string; className?: string; style?: CSSProperties }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.8', 'end 0.2'] });
  let at = 0;
  return (
    <p ref={ref} className={className} style={style}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.split(' ').map((word, w) => {
          const start = at;
          at += word.length + 1;
          return (
            <span key={w}>
              <span className="inline-block whitespace-nowrap">
                {[...word].map((char, i) => (
                  <Char key={i} char={char} progress={scrollYProgress} range={[(start + i) / text.length, (start + i + 1) / text.length]} />
                ))}
              </span>{' '}
            </span>
          );
        })}
      </span>
    </p>
  );
}
