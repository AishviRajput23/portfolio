import { useEffect, useRef, useState } from 'react';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';

/** Plays by itself without sound while it is on screen. Two buttons: pause, and sound. */
export default function GuitarVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false), [muted, setMuted] = useState(true);
  const paused = useRef(matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const v = ref.current!;
    v.muted = true;
    const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting && !paused.current) v.play().catch(() => {}); else v.pause(); }, { threshold: 0.3 });
    seen.observe(v);
    return () => seen.disconnect();
  }, []);
  const toggle = () => { const v = ref.current!; paused.current = !v.paused; if (v.paused) v.play().catch(() => {}); else v.pause(); };
  const sound = () => { const v = ref.current!; v.muted = !v.muted; setMuted(v.muted); if (!v.muted) { paused.current = false; v.play().catch(() => {}); } };
  return (
    <figure className="snap snap-guitar">
      <video ref={ref} src="./me/guitar.mp4" poster="./me/guitar.webp" muted loop playsInline preload="none" aria-label="Aishvi playing an acoustic guitar"
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      <div className="snap-controls">
        <button type="button" onClick={sound}>{muted ? <VolumeX size={20} aria-hidden="true" /> : <Volume2 size={20} aria-hidden="true" />}{muted ? 'Hear me play' : 'Mute'}</button>
        <button type="button" onClick={toggle} aria-label={playing ? 'Pause video' : 'Play video'}>{playing ? <Pause size={20} aria-hidden="true" /> : <Play size={20} aria-hidden="true" />}</button>
      </div>
    </figure>
  );
}
