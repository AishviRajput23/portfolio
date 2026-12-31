import { useEffect, useRef, useState, type CSSProperties } from 'react';
import FadeIn from '../components/FadeIn';
import Flower3D from '../components/Flower3D';
import Vine from '../components/Vine';
import ProjectPage, { type Origin } from '../components/ProjectPage';
import { PROJECTS, type Project } from '../content';

/** A flower on the vine with a picture card beside it. The flower opens when it scrolls into view. */
function Plant({ project, onOpen }: { project: Project; onOpen: (project: Project, from: Origin) => void }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => setOpen(e.isIntersecting && e.intersectionRatio > 0.3), { threshold: [0, 0.3, 0.35] });
    if (ref.current) watch.observe(ref.current);
    return () => watch.disconnect();
  }, []);
  return (
    <a ref={ref} href={`#${project.id}`} className={`plant ${open ? 'is-open' : ''}`} style={{ '--tone': project.tone } as CSSProperties}
      onClick={(e) => {
        const b = e.currentTarget.querySelector('.plant-flower')!.getBoundingClientRect();
        onOpen(project, { x: b.left + b.width / 2, y: b.top + b.height / 2 });
      }}>
      <span className="plant-flower"><Flower3D flower={project.flower} open={open} speed={0.05} /></span>
      <div className={`plant-card card-${project.id}`}>
        <img src={project.cover} alt="" loading="lazy" decoding="async" />
        <h3>{project.name}</h3>
        <p>{project.line}</p>
      </div>
    </a>
  );
}

const fromHash = () => PROJECTS.find((p) => `#${p.id}` === location.hash) ?? null;

export default function ProjectsSection() {
  const [active, setActive] = useState<Project | null>(fromHash);
  const [origin, setOrigin] = useState<Origin | null>(null);
  const garden = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const follow = () => setActive(fromHash());
    addEventListener('hashchange', follow);
    return () => removeEventListener('hashchange', follow);
  }, []);

  const close = () => {
    try { history.replaceState(null, '', '#projects'); } catch { /* the address bar is a nicety */ }
    setActive(null);
  };

  return (
    <section id="projects" className="relative bg-[#0C0C0C] px-5 py-20 sm:px-8 sm:py-24 md:px-10 md:py-32">
      <FadeIn as="h2" delay={0} y={40} className="hero-heading text-center font-black uppercase leading-none tracking-tight" style={{ fontSize: 'clamp(3rem, 12vw, 160px)' }}>Projects</FadeIn>
      <p className="mt-4 text-center font-light text-[#D7E2EA] opacity-80 md:text-lg">Follow the vine and pick a project to open.</p>
      <div ref={garden} className="garden">
        <Vine garden={garden} />
        {PROJECTS.map((p) => <Plant key={p.id} project={p} onOpen={(project, from) => { setOrigin(from); setActive(project); }} />)}
      </div>
      {active && <ProjectPage project={active} origin={origin} onClose={close}
        onNext={(next, from) => { setOrigin(from); location.hash = next.id; setActive(next); }} />}
    </section>
  );
}
