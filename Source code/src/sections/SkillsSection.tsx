import FadeIn from '../components/FadeIn';
import Flower3D from '../components/Flower3D';
import { HANDMADE, SKILLS, TOOLS } from '../content';

/** What each card shows: pieces of her own work. */
const PICTURES: Record<string, JSX.Element> = {
  research: <img src="./art/skill-notes.webp" alt="Sticky notes from interviews about traveling alone" loading="lazy" />,
  access: <img src="./art/straps.webp" alt="A person strapped in safely, moving from the wheelchair across the bench to a car seat" loading="lazy" />,
  proto: <><img src="./voyni/w-home.webp" alt="Gray wireframe of the Voyni home screen" loading="lazy" /><img src="./voyni/today-spirit.webp" alt="The finished Voyni home screen" loading="lazy" /></>,
  concept: <img src="./art/skill-sketch.webp" alt="Pencil sketch of the DentIQ toothbrush twisting apart, with its push mechanism" loading="lazy" />,
};

export default function SkillsSection() {
  return (
    <section id="skills" className="skills relative bg-[#0C0C0C] px-5 py-20 text-[#D7E2EA] sm:px-8 md:px-10 md:py-24">
      <FadeIn as="h2" delay={0} y={40} className="hero-heading text-center font-black uppercase leading-none tracking-tight" style={{ fontSize: 'clamp(3rem, 12vw, 160px)' }}>Skills</FadeIn>
      <div className="skill-wall">
        <span className="skill-flower one"><Flower3D flower="purple" speed={0.04} /></span>
        <span className="skill-flower two"><Flower3D flower="daisy" speed={-0.04} /></span>
        {SKILLS.map((s) => (
          <a key={s.id} href={`#${s.project}`} className={`skill skill-${s.id}`} aria-label={`${s.name}. ${s.text} See it in ${s.from}.`}>
            <div className="skill-pic">{PICTURES[s.id]}</div>
            <h3>{s.name}</h3>
            <p>{s.text}</p>
          </a>
        ))}
        <div className="skill skill-hand">
          <h3>Made by hand</h3>
          <ul>{HANDMADE.map((h) => <li key={h.what}><b>{h.big}</b><strong>{h.what}</strong><span>{h.how}</span></li>)}</ul>
        </div>
      </div>
      <h3 className="sr-only">Tools</h3>
      <ul className="tools">{TOOLS.map((t) => <li key={t}>{t}</li>)}</ul>
    </section>
  );
}
