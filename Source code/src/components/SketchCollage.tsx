import { useRef, useState } from 'react';
import { X } from 'lucide-react';
import type { Sketch } from '../content';

/** Overlapping sheets that flip on hover (tap on a phone) and open large on click.
    Placement and motion live in index.css under "Sketch collage". */
export default function SketchCollage({ sketches }: { sketches: Sketch[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [large, setLarge] = useState<Sketch | null>(null);
  const [flipped, setFlipped] = useState(-1);
  const enlarge = (sketch: Sketch) => { setLarge(sketch); dialog.current?.showModal(); };

  return (
    <div className={`collage ${sketches.length > 3 ? `collage-${sketches.length}` : ''}`}>
      {sketches.map((sketch, i) => (
        <div key={sketch.src} className={`sheet sheet-${i + 1} ${flipped === i ? 'is-flipped' : ''}`}
          onClick={() => (matchMedia('(hover: none)').matches ? setFlipped(flipped === i ? -1 : i) : enlarge(sketch))}>
          <div className="sheet-inner">
            <div className="sheet-face"><img src={sketch.src} alt={sketch.alt} loading="lazy" decoding="async" /></div>
            <div className="sheet-face sheet-back">
              {Array.isArray(sketch.back)
                ? <ul>{sketch.back.map((line) => <li key={line}>{line}</li>)}</ul>
                : <p>{sketch.back}</p>}
              <button type="button" onClick={(e) => { e.stopPropagation(); enlarge(sketch); }}>View larger</button>
            </div>
          </div>
        </div>
      ))}
      <dialog ref={dialog} className="sketch-dialog" aria-label="Sketch" onClick={() => dialog.current?.close()}>
        {large && <img src={large.src} alt={large.alt} />}
        <button type="button" aria-label="Close" className="sketch-close"><X size={24} aria-hidden="true" /></button>
      </dialog>
    </div>
  );
}
