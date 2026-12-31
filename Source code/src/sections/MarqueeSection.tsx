import { useEffect, useRef } from 'react';
import { STRIPS } from '../content';

export default function MarqueeSection() {
  const section = useRef<HTMLElement>(null);
  const rows = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const move = () => {
      if (!section.current) return;
      const top = section.current.getBoundingClientRect().top + scrollY;
      const offset = (scrollY - top + innerHeight) * 0.3;
      if (rows.current[0]) rows.current[0].style.transform = `translateX(${offset - 200}px)`;
      if (rows.current[1]) rows.current[1].style.transform = `translateX(${-(offset - 200)}px)`;
    };
    move();
    addEventListener('scroll', move, { passive: true });
    addEventListener('resize', move);
    return () => { removeEventListener('scroll', move); removeEventListener('resize', move); };
  }, []);

  return (
    <section ref={section} className="flex flex-col gap-3 bg-[#0C0C0C] pb-10 pt-24 sm:pt-32 md:pt-40" style={{ overflowX: 'clip' }}>
      <p className="sr-only">{STRIPS.flat().join('. ')}</p>
      {STRIPS.map((words, r) => (
        <div key={r} ref={(el) => { rows.current[r] = el; }} aria-hidden="true"
          className="flex w-max gap-[0.45em] whitespace-nowrap font-black uppercase leading-none tracking-tight"
          style={{ fontSize: 'clamp(3.5rem, 11vw, 170px)', willChange: 'transform', marginLeft: r === 0 ? '-60vw' : 0 }}>
          {Array.from({ length: 12 }, (_, i) => (
            <span key={i} className={i % 2 === r ? 'strip-fill' : 'strip-line'}>{words[i % words.length]}</span>
          ))}
        </div>
      ))}
    </section>
  );
}
