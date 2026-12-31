import { useEffect, useRef } from 'react';
import { PORTRAIT } from '../content';

/** Her photo. On hover, and as the page scrolls, the flowers turn to
    colour (see "Hero" in index.css). She also leans toward any data-look text under the cursor. */
export default function Portrait() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const hero = el?.closest('section');
    if (!el || !hero || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const lean = (n: number) => el.style.setProperty('--lean', n.toFixed(2));
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const onText = (e.target as Element).closest('[data-look]');
      const box = hero.getBoundingClientRect();
      lean(onText ? Math.max(-1, Math.min(1, ((e.clientX - box.left) / box.width - 0.5) * 2.4)) : 0);
    };
    const leave = () => lean(0);
    let queued = 0;
    const scroll = () => {
      queued ||= requestAnimationFrame(() => {
        queued = 0;
        el.style.setProperty('--p', Math.min(1, scrollY / (hero.offsetHeight * 0.5)).toFixed(3));
      });
    };
    scroll();
    hero.addEventListener('pointermove', move);
    hero.addEventListener('pointerleave', leave);
    addEventListener('scroll', scroll, { passive: true });
    return () => {
      cancelAnimationFrame(queued);
      hero.removeEventListener('pointermove', move);
      hero.removeEventListener('pointerleave', leave);
      removeEventListener('scroll', scroll);
    };
  }, []);

  return (
    <div ref={ref} className="portrait">
      <div className="portrait-figure">
        <img src={PORTRAIT.muted} alt={PORTRAIT.alt} width={2200} height={1238} />
        <img src={PORTRAIT.flowers} alt="" width={2200} height={1238} className="in-colour" />
      </div>
      <div className="portrait-touch" />
    </div>
  );
}
