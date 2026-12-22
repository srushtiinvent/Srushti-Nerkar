import { useEffect, useMemo, useRef, useState } from 'react';

/* ------------------------------------------------------------------ *
 * 1. Demo status: free hosting puts the demos to sleep when idle.
 *    Nothing is pinged on page load (so just having the tab open never
 *    keeps them awake). A demo wakes only when the visitor asks: the
 *    "wake the demos" button, a badge, the command bar, or "Try it live".
 * ------------------------------------------------------------------ */
export type DemoState = 'idle' | 'waking' | 'awake' | 'asleep';

export function useDemoStatus(urls: string[]) {
  const [state, setState] = useState<Record<string, DemoState>>(
    () => Object.fromEntries(urls.map((u) => [u, 'idle'])),
  );
  const ctrl = useRef(new AbortController());
  useEffect(() => {
    ctrl.current = new AbortController();
    return () => ctrl.current.abort();
  }, []);

  const started = useRef(new Set<string>());
  const set = (url: string, v: DemoState) => setState((t) => ({ ...t, [url]: v }));

  const wake = (url: string) => {
    if (started.current.has(url)) return;
    started.current.add(url);
    set(url, 'waking');
    const timeout = window.setTimeout(() => { started.current.delete(url); set(url, 'asleep'); }, 75_000);
    // no-cors: we only need to know the server answered, not read the page.
    fetch(url, { mode: 'no-cors', cache: 'no-store', signal: ctrl.current.signal })
      .then(() => set(url, 'awake'))
      .catch(() => { if (!ctrl.current.signal.aborted) { started.current.delete(url); set(url, 'asleep'); } })
      .finally(() => window.clearTimeout(timeout));
  };
  const wakeAll = () => urls.forEach(wake);
  return { state, wake, wakeAll };
}

export function DemoBadge({ state, onWake }: { state: DemoState; onWake: () => void }) {
  const text = { idle: 'napping · tap to wake', waking: 'waking up…', awake: 'demo awake', asleep: 'still napping · retry' }[state];
  const clickable = state === 'idle' || state === 'asleep';
  return (
    <button type="button" className={`demo-status ${state}`} onClick={onWake} disabled={!clickable}
      title="Free hosting naps when idle. Tap to wake it (about 30 seconds).">
      <i aria-hidden="true" />{text}
    </button>
  );
}

/* ------------------------------------------------------------------ *
 * 2. Confetti burst (used when something is copied).
 * ------------------------------------------------------------------ */
export function burst(from: Element | null) {
  if (!from || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const r = from.getBoundingClientRect();
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height / 2;
  for (let i = 0; i < 14; i++) {
    const s = document.createElement('span');
    const angle = (Math.PI * 2 * i) / 14 + Math.random() * 0.4;
    const dist = 38 + Math.random() * 34;
    s.className = `spark ${i % 3 === 0 ? 'alt' : ''}`;
    s.style.left = `${cx}px`;
    s.style.top = `${cy}px`;
    s.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
    s.style.setProperty('--dy', `${Math.sin(angle) * dist}px`);
    s.style.setProperty('--rot', `${Math.random() * 180 - 90}deg`);
    const size = 5 + Math.random() * 6;
    s.style.width = `${size}px`;
    s.style.height = `${size}px`;
    document.body.appendChild(s);
    window.setTimeout(() => s.remove(), 900);
  }
}

/* ------------------------------------------------------------------ *
 * 3. Pixel mode easter egg: type "pixel" (or the Konami code).
 * ------------------------------------------------------------------ */
const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
const isTyping = (t: EventTarget | null) =>
  t instanceof HTMLElement && (t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName));

export function usePixelMode(onChange: (on: boolean) => void) {
  const [on, setOn] = useState(false);
  const cb = useRef(onChange);
  cb.current = onChange;

  const toggle = () => setOn((v) => {
    const next = !v;
    if (next && !document.getElementById('pixel-font')) {
      const l = document.createElement('link');
      l.id = 'pixel-font';
      l.rel = 'stylesheet';
      l.href = 'https://fonts.googleapis.com/css2?family=Pixelify+Sans:wght@500;700&display=swap';
      document.head.appendChild(l);
    }
    document.documentElement.classList.toggle('pixel', next);
    cb.current(next);
    return next;
  });

  useEffect(() => {
    let typed = '';
    let k = 0;
    const onKey = (e: KeyboardEvent) => {
      if (isTyping(e.target) || e.metaKey || e.ctrlKey || e.altKey) return;
      k = e.key === KONAMI[k] ? k + 1 : e.key === KONAMI[0] ? 1 : 0;
      if (k === KONAMI.length) { k = 0; toggle(); return; }
      if (e.key.length === 1) {
        typed = (typed + e.key.toLowerCase()).slice(-5);
        if (typed === 'pixel') { typed = ''; toggle(); }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return [on, toggle] as const;
}

/* ------------------------------------------------------------------ *
 * 4. Command bar: press "/" or Ctrl/⌘ + K.
 * ------------------------------------------------------------------ */
export type Command = { id: string; label: string; group: string; keys?: string; run: () => void };

export function CommandBar({ commands, open, setOpen }: { commands: Command[]; open: boolean; setOpen: (v: boolean) => void }) {
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const back = useRef<Element | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const combo = (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k';
      if (combo || (e.key === '/' && !isTyping(e.target))) {
        e.preventDefault();
        setOpen(!open);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, setOpen]);

  useEffect(() => {
    if (open) {
      back.current = document.activeElement;
      setQ(''); setSel(0);
      window.setTimeout(() => input.current?.focus(), 10);
    } else if (back.current instanceof HTMLElement) {
      back.current.focus();
    }
  }, [open]);

  const list = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    return commands.filter((c) => {
      const hay = `${c.label} ${c.group} ${c.keys ?? ''}`.toLowerCase();
      return words.every((w) => hay.includes(w));
    });
  }, [q, commands]);

  if (!open) return null;
  const run = (c?: Command) => { if (!c) return; setOpen(false); window.setTimeout(c.run, 60); };

  return (
    <div className="cmd-backdrop" onMouseDown={() => setOpen(false)}>
      <div className="cmd" role="dialog" aria-modal="true" aria-label="Command bar" onMouseDown={(e) => e.stopPropagation()}>
        <label className="cmd-input">
          <span className="mono" aria-hidden="true">›</span>
          <input
            ref={input}
            value={q}
            placeholder="type a command: resume ai, dark, patents, email…"
            onChange={(e) => { setQ(e.target.value); setSel(0); }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') { e.preventDefault(); setOpen(false); }
              if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(s + 1, list.length - 1)); }
              if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)); }
              if (e.key === 'Enter') { e.preventDefault(); run(list[sel]); }
            }}
            aria-controls="cmd-list"
            aria-activedescendant={list[sel] ? `cmd-${list[sel].id}` : undefined}
          />
          <kbd>esc</kbd>
        </label>
        <ul id="cmd-list" className="cmd-list" role="listbox">
          {list.length === 0 && <li className="cmd-empty hand">hmm, nothing by that name. try “resume”</li>}
          {list.map((c, i) => (
            <li
              key={c.id}
              id={`cmd-${c.id}`}
              role="option"
              aria-selected={i === sel}
              className={i === sel ? 'on' : ''}
              onMouseEnter={() => setSel(i)}
              onClick={() => run(c)}
            >
              <span>{c.label}</span>
              <span className="mono cmd-group">{c.group}</span>
            </li>
          ))}
        </ul>
        <p className="cmd-foot mono">↑↓ to move · enter to run · psst, try typing “pixel” on the page</p>
      </div>
    </div>
  );
}
