import { MotionConfig } from 'framer-motion';
import HeroSection from './sections/HeroSection';
import MarqueeSection from './sections/MarqueeSection';
import AboutSection from './sections/AboutSection';
import SkillsSection from './sections/SkillsSection';
import ContactSection from './sections/ContactSection';
import ProjectsSection from './sections/ProjectsSection';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <main className="bg-[#0C0C0C]" style={{ overflowX: 'clip' }}>
        <HeroSection />
        <MarqueeSection />
        <AboutSection />
        <ProjectsSection />
        <SkillsSection />
      </main>
      <ContactSection />
    </MotionConfig>
  );
}
