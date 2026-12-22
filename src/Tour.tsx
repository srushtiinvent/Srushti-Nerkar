import { useEffect, useRef } from 'react';
import { FiChevronLeft, FiChevronRight, FiPause, FiPlay, FiX } from 'react-icons/fi';
import { EMAIL, MORE_WORK, PROJECTS } from './data';

/* ------------------------------------------------------------------ *
 * The 30-second tour: a paper plane flies over a small map and stops
 * at each part of the story. The full page stays behind it; the tour
 * is optional and can be paused, skipped or closed at any time.
 * ------------------------------------------------------------------ */

type Stop = { x: number; y: number; label: string; k: string; t: string; p: string; big: string; links?: [string, string, string?][] };

const live = (id: string) => PROJECTS.find((p) => p.id === id)?.live ?? '';
const traceflow = MORE_WORK.find((m) => m.name === 'TraceFlow')?.url ?? '';

function stops(resumeHref: string): Stop[] {
  return [
    { x: 120, y: 180, label: 'Intro', k: 'Stop 1 · intro', t: 'Hi, I’m Srushti', p: 'Software engineer from Pune. B.Tech CSE, MNIT Jaipur (2026). Open to full-time roles and available now.', big: 'backend · full-stack · AI' },
    { x: 420, y: 135, label: 'Internship', k: 'Stop 2 · internship', t: 'Birdvision Consulting', p: 'Software Development Intern, May–Jul 2025. Built Flask REST microservices for a WhatsApp Business platform.', big: '10,000+ active users' },
    { x: 730, y: 195, label: 'LLM Gateway', k: 'Stop 3 · Go', t: 'LLM Gateway', p: 'One API in front of Gemini, Groq and OpenRouter. Falls back, retries and pauses broken providers.', big: '1,000 / 1,000 served with the primary down', links: [['Try it live', live('gateway')]] },
    { x: 1060, y: 170, label: 'Text-to-SQL', k: 'Stop 4 · Python + AI', t: 'Verified Text-to-SQL', p: 'Writes 5 candidate queries, groups them by result, lets a judge decide, and asks you when unsure.', big: '98 tests · read-only by design', links: [['Try it live', live('text2sql')]] },
    { x: 1070, y: 430, label: 'Catalog Ingest', k: 'Stop 5 · data', t: 'Catalog Ingest', p: 'Messy CSV, JSON and XML menus become one validated catalog. Every rejected row is explained.', big: 'blocks bad feeds · 84 tests', links: [['Try it live', live('catalog')]] },
    { x: 770, y: 475, label: 'Job Watcher', k: 'Stop 6 · full stack', t: 'Job Watcher', p: 'Watches 40 companies’ career pages, spots fresher roles and emails you when one opens.', big: 'syncs every 30 minutes', links: [['Try it live', live('jobwatcher')]] },
    { x: 450, y: 425, label: 'TraceFlow', k: 'Stop 7 · C++ visualiser', t: 'TraceFlow', p: 'Type C++ and watch it become a flowchart. Step through it and see every variable change.', big: 'code → picture, live', links: [['Try it live', traceflow]] },
    { x: 150, y: 490, label: 'Achievements', k: 'Stop 8 · achievements', t: 'Achievements', p: 'LeetCode Guardian (max 2,241, top 0.74%) · paper accepted at ICMLDE 2026 · 4 granted Indian patents · TEDx speaker.', big: 'LeetCode top 0.74%' },
    { x: 600, y: 598, label: 'Contact', k: 'Stop 9 · contact', t: 'Thanks for your time', p: 'The full portfolio is right behind this page. Download the résumé or get in touch.', big: 'Open to full-time roles', links: [['Résumé', resumeHref, 'pen'], ['Email me', `mailto:${EMAIL}`], ['Back to the site', '#close']] },
  ];
}

const ICONS = [
  '<path class="mi" d="M-24 20 Q0 2 24 20 Z"/><path d="M-3 14 V-24"/><path class="pk" d="M-3 -24 L18 -17 L-3 -10 Z"/>',
  '<rect class="li" x="-24" y="-22" width="30" height="21" rx="9"/><path class="li" d="M-16 -2 l-5 8 l10 -7"/><rect class="pk" x="-4" y="-6" width="28" height="19" rx="9"/><path class="pk" d="M16 12 l5 7 l-10 -6"/><path d="M4 3.5 h.1 M10 3.5 h.1 M16 3.5 h.1"/>',
  '<path class="pk" d="M-28 -18 Q0 -28 28 -18 L26 -12 Q0 -21 -26 -12 Z"/><path d="M-20 -7 H20"/><path d="M-14 -14 V22 M14 -14 V22"/><path d="M-18 22 H-10 M10 22 H18"/>',
  '<path class="li" d="M-16 -14 V12 A16 6 0 0 0 16 12 V-14"/><ellipse class="wh" cx="0" cy="-14" rx="16" ry="6"/><path d="M-16 -1 A16 6 0 0 0 16 -1"/><circle class="wh" cx="18" cy="8" r="8"/><path d="M24 14 L30 20"/>',
  '<rect class="go" x="-24" y="0" width="22" height="20"/><rect class="go" x="2" y="0" width="22" height="20"/><rect class="go" x="-11" y="-20" width="22" height="20"/><path d="M-24 0 L-2 20 M2 0 L24 20 M-11 -20 L11 0"/>',
  '<path class="li" d="M-22 -2 L14 -22 L20 -11 L-16 9 Z"/><path class="wh" d="M14 -22 L20 -11 L24 -13 L18 -24 Z"/><path d="M-1 2 L-12 22 M-1 2 L10 22 M-1 2 V22"/><path class="pk" d="M22 -30 l1.5 4 l4 1.5 l-4 1.5 l-1.5 4 l-1.5 -4 l-4 -1.5 l4 -1.5 Z"/>',
  '<rect class="mi" x="-11" y="-24" width="22" height="11" rx="3"/><path d="M0 -13 V-8"/><path class="pk" d="M0 -8 L12 0 L0 8 L-12 0 Z"/><path d="M0 8 V13 M12 0 H20 V18 H11"/><rect class="li" x="-11" y="13" width="22" height="11" rx="3"/>',
  '<path class="go" d="M-13 -20 H13 V-8 A13 13 0 0 1 -13 -8 Z"/><path d="M-13 -16 H-20 A7 7 0 0 0 -13 -4 M13 -16 H20 A7 7 0 0 1 13 -4"/><path d="M0 5 V12"/><rect class="go" x="-10" y="12" width="20" height="8" rx="2"/><path class="wh" d="M0 -17 l2 4 l4.5 .6 l-3.3 3 l.9 4.4 l-4.1 -2.2 l-4.1 2.2 l.9 -4.4 l-3.3 -3 l4.5 -.6 Z"/>',
  '<path d="M0 6 V24"/><rect class="pk" x="-20" y="-14" width="34" height="21" rx="10"/><path class="go" d="M8 -10 V-26 L18 -22 L8 -18"/><rect class="wh" x="-28" y="-30" width="20" height="13" rx="2" transform="rotate(-12 -18 -23)"/><path d="M-27 -28 l9 6 l9 -8" transform="rotate(-12 -18 -23)"/>',
];
const HOLD = 3200, FLY = 1000;
// on phones the route is a compact snake (3 rows of 3) and the card docks at the bottom
const PHONE_POS = [[70, 110], [200, 110], [330, 110], [330, 280], [200, 280], [70, 280], [70, 450], [200, 450], [330, 450]];

function smooth(pts: { x: number; y: number }[]) {
  let d = `M${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    d += ` C${p1.x + (p2.x - p0.x) / 6} ${p1.y + (p2.y - p0.y) / 6} ${p2.x - (p3.x - p1.x) / 6} ${p2.y - (p3.y - p1.y) / 6} ${p2.x} ${p2.y}`;
  }
  return d;
}

export function Tour({ open, onClose, resumeHref }: { open: boolean; onClose: () => void; resumeHref: string }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open || !root.current) return;
    const el = root.current;
    const q = <T extends Element>(s: string) => el.querySelector(s) as T;
    const phone = matchMedia('(max-width: 700px)').matches;
    const STOPS = stops(resumeHref).map((s, i) => (phone ? { ...s, x: PHONE_POS[i][0], y: PHONE_POS[i][1] } : s));
    el.classList.toggle('phone', phone);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const map = q<SVGSVGElement>('.tour-map'), route = q<SVGPathElement>('.tour-route'), done = q<SVGPathElement>('.tour-done');
    const plane = q<SVGGElement>('.tour-plane'), card = q<HTMLDivElement>('.tour-card');
    let raf = 0, cur = 0, len = 0, playing = !reduce, hold = 0;

    map.setAttribute('viewBox', phone ? '0 0 400 520' : '0 -50 1200 760');
    route.setAttribute('d', smooth(STOPS)); done.setAttribute('d', smooth(STOPS));
    const TOTAL = route.getTotalLength();
    const at = STOPS.map((s) => {
      let best = 0, bd = Infinity;
      for (let l = 0; l <= TOTAL; l += 2) { const p = route.getPointAtLength(l), d = (p.x - s.x) ** 2 + (p.y - s.y) ** 2; if (d < bd) { bd = d; best = l; } }
      return best;
    });
    at[0] = 0;

    // scenery: one simple outline icon per stop
    const layer = (cls: string) => q<SVGGElement>(cls);
    layer('.tour-marks').innerHTML = STOPS.map((s, i) => `<g class="tour-lm" transform="translate(${s.x} ${s.y - 74})"><g class="tour-lm-in">${ICONS[i]}</g></g>`).join('');
    layer('.tour-stops').innerHTML = STOPS.map((s, i) =>
      `<g class="tour-stop" data-i="${i}"><circle cx="${s.x}" cy="${s.y}" r="13"/><text class="num" x="${s.x}" y="${s.y}">${i + 1}</text><text x="${s.x}" y="${s.y + 38}">${s.label}</text></g>`).join('');
    function placePlane(l: number) {
      const p = route.getPointAtLength(l), a = route.getPointAtLength(Math.min(TOTAL, l + 1)), b = route.getPointAtLength(Math.max(0, l - 1));
      const ang = Math.atan2(a.y - b.y, a.x - b.x);
      plane.setAttribute('transform', `translate(${p.x} ${p.y - 26}) rotate(${ang * 180 / Math.PI})`);
      done.style.strokeDasharray = `${l} ${TOTAL + 10}`;
      len = l;
    }

    // put the card wherever it covers the fewest landmarks
    function placeCard(i: number) {
      if (phone) { card.style.left = ''; card.style.top = ''; return; } // docked by CSS
      const box = map.getBoundingClientRect(), k = Math.min(box.width / 1200, box.height / 760);
      const ox = box.left + (box.width - 1200 * k) / 2, oy = box.top + (box.height - 760 * k) / 2 + 50 * k;
      const s = STOPS[i], sx = ox + s.x * k, sy = oy + s.y * k, cw = card.offsetWidth, ch = card.offsetHeight;
      const busy = STOPS.map((o) => ({ x1: ox + (o.x - 55) * k, x2: ox + (o.x + 55) * k, y1: oy + (o.y - 105) * k, y2: oy + (o.y + 50) * k }));
      const cands = [
        [sx - cw / 2, sy + 60 * k], [sx - cw / 2, sy - ch - 110 * k], [sx + 60 * k, sy - ch / 2], [sx - cw - 60 * k, sy - ch / 2],
        [sx + 50 * k, sy + 50 * k], [sx - cw - 50 * k, sy + 50 * k], [sx + 50 * k, sy - ch - 90 * k], [sx - cw - 50 * k, sy - ch - 90 * k],
      ].map(([x, y]) => [Math.max(16, Math.min(innerWidth - cw - 16, x)), Math.max(70, Math.min(innerHeight - ch - 90, y))]);
      let best = cands[0], bestCost = Infinity;
      for (const [x, y] of cands) {
        let cost = 0;
        for (const b of busy) cost += Math.max(0, Math.min(x + cw, b.x2) - Math.max(x, b.x1)) * Math.max(0, Math.min(y + ch, b.y2) - Math.max(y, b.y1));
        cost += Math.hypot(x + cw / 2 - sx, y + ch / 2 - sy) * 2; // stay close to the stop
        if (cost < bestCost) { bestCost = cost; best = [x, y]; }
      }
      card.style.left = best[0] + 'px'; card.style.top = best[1] + 'px';
    }

    function showCard(i: number) {
      const s = STOPS[i];
      card.classList.remove('show');
      card.innerHTML = `<div class="k mono">${s.k}</div><h3>${s.t}</h3><p>${s.p}</p><div class="big">${s.big}</div>` +
        (s.links ? `<div class="links">${s.links.filter(([, u]) => u).map(([t, u, c]) => {
          const ext = u.startsWith('http');
          return `<a class="${c ?? ''}" href="${u}"${ext || u.endsWith('.pdf') ? ' target="_blank" rel="noopener"' : ''}>${t}${ext ? ' <span aria-hidden="true">↗</span>' : ''}</a>`;
        }).join('')}</div>` : '');
      placeCard(i);
      requestAnimationFrame(() => card.classList.add('show'));
      el.querySelectorAll('.tour-stop').forEach((g, j) => { g.classList.toggle('now', j === i); g.classList.toggle('seen', j < i); });
      el.querySelectorAll('.tour-lm').forEach((g, j) => g.classList.toggle('now', j === i));
      q<HTMLSpanElement>('.tour-count').textContent = `${i + 1} / ${STOPS.length}`;
      q<HTMLElement>('.tour-prog').style.width = `${(i / (STOPS.length - 1)) * 100}%`;
      card.querySelector('a[href="#close"]')?.addEventListener('click', (e) => { e.preventDefault(); onClose(); });
    }

    function schedule() { clearTimeout(hold); if (playing && cur < STOPS.length - 1) hold = window.setTimeout(() => go(cur + 1), HOLD); }
    function go(target: number) {
      clearTimeout(hold); cancelAnimationFrame(raf);
      const i = Math.max(0, Math.min(STOPS.length - 1, target));
      const from = len, to = at[i], t0 = performance.now();
      const dur = reduce ? 0 : Math.min(FLY * 1.6, FLY * Math.max(.5, Math.abs(to - from) / (TOTAL / 8)));
      card.classList.remove('show'); cur = i;
      const step = (t: number) => {
        const p = dur ? Math.min(1, (t - t0) / dur) : 1, e = p < .5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2;
        placePlane(from + (to - from) * e);
        if (p < 1) raf = requestAnimationFrame(step); else { showCard(i); schedule(); }
      };
      raf = requestAnimationFrame(step);
    }
    function setPlaying(v: boolean) {
      playing = v; const b = q<HTMLButtonElement>('.tour-play');
      b.classList.toggle('paused', !v); b.setAttribute('aria-label', v ? 'Pause' : 'Play');
      if (v) schedule(); else clearTimeout(hold);
    }

    const on = <K extends keyof HTMLElementEventMap>(t: Element | Window, ev: K, fn: (e: HTMLElementEventMap[K]) => void) => {
      t.addEventListener(ev, fn as EventListener); cleanups.push(() => t.removeEventListener(ev, fn as EventListener));
    };
    const cleanups: (() => void)[] = [];
    on(q('.tour-next'), 'click', () => go(cur + 1));
    on(q('.tour-prev'), 'click', () => go(cur - 1));
    on(q('.tour-play'), 'click', () => setPlaying(!playing));
    on(q('.tour-skip'), 'click', () => go(STOPS.length - 1));
    on(q('.tour-stops'), 'click', (e) => { const g = (e.target as Element).closest('.tour-stop') as HTMLElement | null; if (g) go(Number(g.dataset.i)); });
    on(card, 'pointerenter', () => clearTimeout(hold));
    on(card, 'pointerleave', () => schedule());
    on(window, 'keydown', (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') go(cur + 1);
      if (e.key === 'ArrowLeft') go(cur - 1);
      if (e.key === ' ') { e.preventDefault(); setPlaying(!playing); }
    });
    on(window, 'resize', () => placeCard(cur));

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const opener = document.activeElement as HTMLElement | null;
    q<HTMLButtonElement>('.tour-x').focus();
    placePlane(0); showCard(0); setPlaying(playing);

    return () => {
      clearTimeout(hold); cancelAnimationFrame(raf); cleanups.forEach((f) => f());
      document.body.style.overflow = prevOverflow; opener?.focus();
    };
  }, [open, onClose, resumeHref]);

  if (!open) return null;
  return (
    <div className="tour" ref={root} role="dialog" aria-modal="true" aria-label="30-second tour of Srushti’s work">
      <div className="tour-top">
        <span className="tour-title">30-second overview</span>
        <button className="tour-x" onClick={onClose} aria-label="Close tour"><FiX size={18} aria-hidden="true" /></button>
      </div>
      <svg className="tour-map" viewBox="0 -50 1200 760" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        <g className="tour-marks" />
        <path className="tour-route" /><path className="tour-done" />
        <g className="tour-stops" />
        <g className="tour-plane">
          <path className="body" d="M-22 -14 L26 0 L-22 14 L-12 0 Z" />
          <path className="fold" d="M-12 0 L26 0 L-16 9 Z" />
        </g>
      </svg>
      <div className="tour-card" aria-live="polite" />
      <div className="tour-ctrl mono">
        <button className="tour-prev" aria-label="Previous stop"><FiChevronLeft size={18} aria-hidden="true" /></button>
        <button className="tour-play" aria-label="Pause"><FiPause className="i-pause" size={16} aria-hidden="true" /><FiPlay className="i-play" size={16} aria-hidden="true" /></button>
        <button className="tour-next" aria-label="Next stop"><FiChevronRight size={18} aria-hidden="true" /></button>
        <span className="tour-bar"><i className="tour-prog" /></span>
        <span className="tour-count">1 / 9</span>
        <button className="tour-skip">Skip to résumé</button>
      </div>
    </div>
  );
}
