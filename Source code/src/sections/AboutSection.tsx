import { ArrowRight } from 'lucide-react';
import AboutPage from '../components/AboutPage';
import AnimatedText from '../components/AnimatedText';
import FadeIn from '../components/FadeIn';
import Flowers from '../components/Flowers';
import { ABOUT_TEXT } from '../content';

/** A short hello. The story, photos and video are on the About me page (components/AboutPage.tsx). */
export default function AboutSection() {
  return (
    <section className="relative flex min-h-screen flex-col items-center justify-center px-5 py-20 sm:px-8 md:px-10">
      <Flowers />
      <div className="relative z-10 flex flex-col items-center gap-10 sm:gap-14 md:gap-16">
        <FadeIn as="h2" delay={0} y={40} className="hero-heading text-center font-black uppercase leading-none tracking-tight" style={{ fontSize: 'clamp(2.75rem, 6.6vw, 100px)', textWrap: 'balance' }}>Nice to meet you</FadeIn>
        <AnimatedText text={ABOUT_TEXT} className="max-w-[560px] text-center font-medium leading-relaxed text-[#D7E2EA]" style={{ fontSize: 'clamp(1rem, 2vw, 1.35rem)' }} />
        <a className="about-link" href="#about">More about me <ArrowRight size={20} aria-hidden="true" /></a>
      </div>
      <AboutPage />
    </section>
  );
}
