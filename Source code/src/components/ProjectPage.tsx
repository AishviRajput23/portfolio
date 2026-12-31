import { useEffect, useRef, type CSSProperties } from 'react';
import { useReducedMotion } from 'framer-motion';
import { ArrowRight, X } from 'lucide-react';
import AvtsCase from '../cases/avts';
import DentiqCase from '../cases/dentiq';
import VoyniCase from '../cases/voyni';
import SketchCollage from './SketchCollage';
import { LiveProjectButton } from './Buttons';
import { PROJECTS, type Project } from '../content';

/** Where the opening circle grows from, in px on screen. */
export type Origin = { x: number; y: number };

/** A circle that grows from where the visitor pressed. */
const circle = ({ x, y }: Origin, radius: number) => `circle(${radius}px at ${x}px ${y}px)`;

/** Projects with a full case study. Each brings its own look; the others use their colour. */
const CASES: Partial<Record<string, () => JSX.Element>> = { avts: AvtsCase, dentiq: DentiqCase, voyni: VoyniCase };

/** One project, full screen, entirely in its own colour. */
export default function ProjectPage({ project, origin, onClose, onNext }: {
  project: Project; origin: Origin | null; onClose: () => void; onNext: (next: Project, from: Origin) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const next = PROJECTS[(PROJECTS.indexOf(project) + 1) % PROJECTS.length];
  const Case = CASES[project.id];
  const calm = useReducedMotion();
  const from = origin ?? { x: innerWidth / 2, y: innerHeight / 2 };
  const reach = Math.hypot(Math.max(from.x, innerWidth - from.x), Math.max(from.y, innerHeight - from.y));

  useEffect(() => {
    const page = ref.current;
    if (!page) return;
    if (!page.open) page.showModal();
    page.scrollTop = 0;
    page.focus({ preventScroll: true });
    document.documentElement.style.overflow = 'hidden';
    if (!calm) page.animate({ clipPath: [circle(from, 0), circle(from, reach)] }, { duration: 750, easing: 'cubic-bezier(.5,.05,.2,1)' });
    return () => { document.documentElement.style.overflow = ''; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project]);

  const close = async () => {
    const page = ref.current;
    if (page && !calm) {
      const fold = page.animate({ clipPath: [circle(from, reach), circle(from, 0)] }, { duration: 450, easing: 'cubic-bezier(.5,0,.6,1)', fill: 'forwards' });
      await fold.finished.catch(() => {});
    }
    page?.close();
    onClose();
  };

  const onward = (
    <button type="button" className="next-project" onClick={(e) => { const b = e.currentTarget.getBoundingClientRect(); onNext(next, { x: b.left + b.width / 2, y: b.top + b.height / 2 }); }}>
      <small>Next project</small>{next.name} <ArrowRight aria-hidden="true" />
    </button>
  );

  return (
    <dialog ref={ref} tabIndex={-1} aria-labelledby="project-title" className={`project-page toned ${Case ? `is-case case-${project.id}` : ''}`} style={{ '--tone': project.tone } as CSSProperties}
      onCancel={(e) => { if (e.target === e.currentTarget) { e.preventDefault(); close(); } }}>
      {Case ? <><Case />{onward}</> : <div className="relative min-h-full overflow-hidden px-5 pb-16 pt-24 sm:px-8 md:px-12 md:pb-24 md:pt-28">
        <div className="relative mx-auto max-w-[1240px]">
          <header className="mb-10 flex flex-col gap-3 md:mb-14 md:flex-row md:items-end md:justify-between md:gap-12">
            <div className="min-w-0">
              <p className="font-light uppercase tracking-wide opacity-80 md:text-lg">{project.category}</p>
              <h2 id="project-title" className="project-title font-black uppercase leading-[0.95] tracking-tight">{project.name}</h2>
            </div>
            <p className="max-w-[34ch] font-light leading-snug md:pb-2 md:text-xl">{project.text}</p>
          </header>
          {project.sketches && <SketchCollage sketches={project.sketches} />}
          {project.href && <p className="mt-12 text-center"><LiveProjectButton href={project.href} name={project.name} /></p>}
          {onward}
        </div>
      </div>}
      <button type="button" aria-label="All projects" className="project-close" onClick={close}><X size={20} aria-hidden="true" /> All projects</button>
    </dialog>
  );
}
