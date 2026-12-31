import FadeIn from '../components/FadeIn';
import Portrait from '../components/Portrait';
import { HERO, NAV } from '../content';

const Letters = ({ word }: { word: string }) => (
  <span data-look className="hero-word" aria-hidden="true">
    {[...word].map((letter, i) => <i key={i}>{letter === ' ' ? '\u00a0' : letter}</i>)}
  </span>
);

/* The words sit either side of her. data-look marks what she leans toward.
   Layout lives in index.css under "Hero". */
export default function HeroSection() {
  const [left, right] = HERO.heading;
  return (
    <section className="hero">
      <div className="hero-stage">
        <FadeIn delay={0.2} y={0} duration={1} className="hero-photo"><Portrait /></FadeIn>

        <FadeIn as="nav" delay={0} y={-20} className="hero-nav font-medium uppercase tracking-wider">
          {NAV.map(({ label, href }) => (
            <a key={label} href={href} data-look className="transition-opacity duration-200 hover:opacity-70">{label}</a>
          ))}
        </FadeIn>

        <h1 aria-label={HERO.heading.join(' ')} className="font-black uppercase leading-none tracking-tight">
          <FadeIn as="span" delay={0.15} y={40} className="hero-left"><Letters word={left} /></FadeIn>
          <FadeIn as="span" delay={0.3} y={40} className="hero-right"><Letters word={right} /></FadeIn>
        </h1>

        <FadeIn as="p" delay={0.35} y={20} className="hero-statement font-light uppercase leading-snug tracking-wide">
          <span data-look className="block">{HERO.statement}</span>
        </FadeIn>

        <FadeIn delay={0.5} y={20} className="hero-details">
          <ul data-look className="font-light leading-snug">
            {HERO.details.map((line, i) => <li key={line} className={i === 0 ? 'font-medium' : ''}>{line}</li>)}
          </ul>
        </FadeIn>
      </div>
    </section>
  );
}
