import { useEffect, useRef, useState } from 'react';

/**
 * The paper plane from the 30-second tour, parked in the right margin.
 * It glides along a dashed flight track to whichever section is being read,
 * points the way it is flying, and starts the tour when clicked.
 * The dots on the track jump to their section. Hidden on narrow screens.
 */
const STOPS = [
  { href: '#top', label: 'Top', sel: '.hero' },
  { href: '#work', label: 'Work', sel: '#work' },
  { href: '#proof', label: 'Proof', sel: '#proof' },
  { href: '#journey', label: 'Journey', sel: '#journey' },
  { href: '#contact', label: 'Contact', sel: '#contact' },
];
const GAP = 52; // px between stops on the track
const FLIGHT_MS = 900;

export function PlaneGuide({ onTour }: { onTour: () => void }) {
  const [at, setAt] = useState(0);
  const [heading, setHeading] = useState<'up' | 'down' | ''>('');
  const [hint, setHint] = useState(false);
  const prev = useRef(0);
  const hinted = useRef(false);

  // Track the section crossing the middle of the screen; at the very bottom, pin to the last stop.
  useEffect(() => {
    const els = STOPS.map((s) => document.querySelector(s.sel));
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { const i = els.indexOf(e.target); if (i >= 0) setAt(i); }
    }, { rootMargin: '-45% 0px -54% 0px' });
    els.forEach((el) => el && io.observe(el));
    const onScroll = () => {
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) setAt(STOPS.length - 1);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { io.disconnect(); window.removeEventListener('scroll', onScroll); };
  }, []);

  // Point the plane the way it flies, then let it settle facing the content.
  useEffect(() => {
    if (at === prev.current) return;
    setHeading(at > prev.current ? 'down' : 'up');
    prev.current = at;
    const t = window.setTimeout(() => setHeading(''), FLIGHT_MS);
    return () => window.clearTimeout(t);
  }, [at]);

  // The first time the reader leaves the hero, say once what the plane does.
  useEffect(() => {
    if (at === 0 || hinted.current) return;
    hinted.current = true;
    const show = window.setTimeout(() => setHint(true), FLIGHT_MS);
    const hide = window.setTimeout(() => setHint(false), FLIGHT_MS + 3200);
    return () => { window.clearTimeout(show); window.clearTimeout(hide); setHint(false); };
  }, [at]);

  return (
    <nav className="plane-guide" aria-label="Sections">
      <div className="pg-track" style={{ height: GAP * (STOPS.length - 1) }}>
        <span className="pg-done" style={{ height: GAP * at }} />
        {STOPS.map((s, i) => (
          <a key={s.href} href={s.href} className={`pg-dot ${i <= at ? 'past' : ''}`} style={{ top: GAP * i }}
             aria-label={s.label} aria-current={i === at ? 'location' : undefined} data-label={s.label} />
        ))}
        <button type="button" className={`pg-plane ${heading} ${hint ? 'hint' : ''}`} style={{ top: GAP * at }}
                onClick={onTour} aria-label="Take the 30-second tour">
          <span className="pg-bob">
            <svg viewBox="-28 -18 58 36" aria-hidden="true">
              <path className="body" d="M-22 -14 L26 0 L-22 14 L-12 0 Z" />
              <path className="fold" d="M-12 0 L26 0 L-16 9 Z" />
            </svg>
          </span>
          <span className="pg-tip" aria-hidden="true">take the 30-second tour</span>
        </button>
      </div>
    </nav>
  );
}
