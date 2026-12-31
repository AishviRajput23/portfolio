import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { ArrowRight, X } from 'lucide-react';
import Flower3D from './Flower3D';
import GuitarVideo from './GuitarVideo';
import { STORY } from '../content';

function Snap({ name }: { name: keyof typeof STORY.photos }) {
  const { src, alt, caption } = STORY.photos[name];
  return <figure className={`snap snap-${name}`}><img src={src} alt={alt} decoding="async" /><figcaption>{caption}</figcaption></figure>;
}

/** The About me page: its own full screen, opened by any link to #about, the way a project opens. */
export default function AboutPage() {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(() => location.hash === '#about');
  const from = useRef({ x: innerWidth / 2, y: innerHeight / 2 });
  const calm = useReducedMotion();
  const circle = (r: number) => `circle(${r}px at ${from.current.x}px ${from.current.y}px)`;
  const reach = () => Math.hypot(Math.max(from.current.x, innerWidth - from.current.x), Math.max(from.current.y, innerHeight - from.current.y));

  useEffect(() => {
    const press = (e: MouseEvent) => { if ((e.target as Element).closest?.('a[href="#about"]') && e.detail) from.current = { x: e.clientX, y: e.clientY }; };
    const follow = () => setOpen(location.hash === '#about');
    addEventListener('click', press, true);
    addEventListener('hashchange', follow);
    return () => { removeEventListener('click', press, true); removeEventListener('hashchange', follow); };
  }, []);

  useEffect(() => {
    const page = ref.current;
    if (!open || !page) return;
    if (!page.open) page.showModal();
    page.scrollTop = 0;
    page.focus({ preventScroll: true });
    document.documentElement.style.overflow = 'hidden';
    if (!calm) page.animate({ clipPath: [circle(0), circle(reach())] }, { duration: 750, easing: 'cubic-bezier(.5,.05,.2,1)' });
    return () => { document.documentElement.style.overflow = ''; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const close = async (then?: string) => {
    const page = ref.current;
    if (page && !calm) await page.animate({ clipPath: [circle(reach()), circle(0)] }, { duration: 450, easing: 'cubic-bezier(.5,0,.6,1)', fill: 'forwards' }).finished.catch(() => {});
    page?.close();
    try { history.replaceState(null, '', location.pathname + location.search); } catch { /* the address bar is a nicety */ }
    setOpen(false);
    if (then) requestAnimationFrame(() => document.getElementById(then)?.scrollIntoView());
  };

  if (!open) return null;
  return (
    <dialog ref={ref} tabIndex={-1} aria-labelledby="about-title" className="project-page about-page" onCancel={(e) => { if (e.target === e.currentTarget) { e.preventDefault(); close(); } }}>
      <h2 id="about-title" className="hero-heading text-center font-black uppercase leading-none tracking-tight">About me</h2>
      <div className="story">
        <Snap name="yellow" />
        <div className="story-text one"><h3>{STORY.title}</h3><p>{STORY.text}</p></div>
        <GuitarVideo />
        <div className="story-text two"><h3>{STORY.learnTitle}</h3><p>{STORY.learnText}</p><ul>{STORY.hobbies.map((x) => <li key={x}>{x}</li>)}</ul></div>
        <Snap name="rangoli" />
        <Snap name="balloon" />
        <span className="story-flower a"><Flower3D flower="gold" speed={0.04} /></span>
        <span className="story-flower b"><Flower3D flower="purple" speed={-0.04} /></span>
      </div>
      <button type="button" className="about-link" onClick={() => close('projects')}>See my projects <ArrowRight size={20} aria-hidden="true" /></button>
      <button type="button" className="project-close" onClick={() => close()}><X size={20} aria-hidden="true" /> Back</button>
    </dialog>
  );
}
