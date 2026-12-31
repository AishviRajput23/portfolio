import { useState } from 'react';
import { ArrowUp, Check, Copy } from 'lucide-react';
import FadeIn from '../components/FadeIn';
import Flower3D from '../components/Flower3D';
import { ContactButton } from '../components/Buttons';
import { CONTACT, EMAIL, LINKEDIN, NAV, PROJECTS, RESUME } from '../content';

/** Her bouquet, planted along the bottom of the page. */
const BED = ['red', 'white', 'gold', 'purple', 'daisy', 'mint', 'red'];

export default function ContactSection() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(EMAIL); setCopied(true); setTimeout(() => setCopied(false), 2500); } catch { /* the address is written out beside the button */ }
  };
  return (
    <footer id="contact" className="contact">
      <FadeIn as="h2" delay={0} y={40} className="hero-heading text-center font-black uppercase leading-none tracking-tight" style={{ fontSize: 'clamp(3rem, 12vw, 160px)' }}>{CONTACT.heading}</FadeIn>
      <p className="contact-text">{CONTACT.text}</p>
      <div className="contact-mail">
        <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
        <button type="button" onClick={copy}>{copied ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}<span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span></button>
      </div>
      <div className="contact-links">
        <ContactButton />
        {RESUME && <a className="ghost" href={RESUME} target="_blank" rel="noreferrer">Resume</a>}
        {LINKEDIN && <a className="ghost" href={LINKEDIN} target="_blank" rel="noreferrer">LinkedIn</a>}
      </div>
      <div className="bed" aria-hidden="true">{BED.map((f, i) => <span key={i}><Flower3D flower={f} start={i * 0.17} speed={i % 2 ? -0.03 : 0.03} /></span>)}</div>
      <div className="foot">
        <div><strong>Aishvi Rajput</strong><p>UX/UI Designer<br />{CONTACT.place}</p></div>
        <nav aria-label="Projects"><ul>{PROJECTS.map((p) => <li key={p.id}><a href={`#${p.id}`}>{p.name}</a></li>)}</ul></nav>
        <nav aria-label="Page"><ul>{NAV.filter((n) => n.href !== '#contact').map((n) => <li key={n.href}><a href={n.href}>{n.label}</a></li>)}</ul></nav>
        <a className="top" href="#top" onClick={(e) => { e.preventDefault(); scrollTo({ top: 0 }); }}>Back to top <ArrowUp size={18} aria-hidden="true" /></a>
        <small>© {new Date().getFullYear()} Aishvi Rajput</small>
      </div>
    </footer>
  );
}
