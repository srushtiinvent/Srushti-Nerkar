import { useEffect, useRef } from 'react';

/* ------------------------------------------------------------------ *
 * Animated "how it works" diagrams for the four project cards, drawn
 * in the notebook style: ink boxes, dashed wires, requests as dots,
 * red-pen marks and handwritten notes. They are illustrations of each
 * design, not live data. Each one only runs while its card is on
 * screen; with reduced motion it shows one still frame instead.
 * ------------------------------------------------------------------ */

const NS = 'http://www.w3.org/2000/svg';
const fmt = (n: number) => n.toLocaleString('en-IN');

type Box = SVGGElement & { label: SVGTextElement; sub?: SVGTextElement };
type Diagram = { start: () => void; reset: () => void; still: () => void };

function el<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number>, parent?: Element) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, String(attrs[k]));
  parent?.appendChild(e);
  return e;
}

/** Drawing helpers plus bookkeeping, so a diagram can be stopped cleanly when it scrolls away. */
function makeKit(svg: SVGSVGElement) {
  let timers: number[] = [];
  let intervals: number[] = [];
  const live = new Map<SVGCircleElement, number>();
  const boxes: Box[] = [];
  const notes: SVGElement[] = [];

  const kit = {
    svg,
    wire: (d: string) => el('path', { d, class: 'dg-wire' }, svg),
    box(x: number, y: number, w: number, label: string, sub?: string, cls = '', h = 38) {
      const g = el('g', { class: `dg-box ${cls}`, transform: `translate(${x} ${y})` }, svg) as Box;
      el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 7 }, g);
      g.label = el('text', { y: sub ? -2 : 4 }, g);
      g.label.textContent = label;
      if (sub) { g.sub = el('text', { y: 12, class: 'dg-sub' }, g); g.sub.textContent = sub; }
      boxes.push(g);
      return g;
    },
    /** A handwritten margin note, hidden until shown. */
    note(x: number, y: number, text: string, cls = '') {
      const t = el('text', { x, y, class: `dg-note ${cls}` }, svg);
      t.textContent = text;
      notes.push(t);
      return t;
    },
    small: (x: number, y: number, text = '') => { const t = el('text', { x, y, class: 'dg-count' }, svg); t.textContent = text; return t; },
    flash(g: Element, cls = 'ok', ms = 320) { g.classList.add(cls); window.setTimeout(() => g.classList.remove(cls), ms); },
    after(ms: number, fn: () => void) { timers.push(window.setTimeout(fn, ms)); },
    every(ms: number, fn: () => void) { fn(); intervals.push(window.setInterval(() => { if (!document.hidden) fn(); }, ms)); },
    /** Move a dot along a wire, then call done. */
    packet(path: SVGPathElement, dur: number, cls = 'dg-pk', done?: () => void) {
      const p0 = path.getPointAtLength(0); // start on the wire so it never flashes at the SVG origin
      const c = el('circle', { r: 4, class: cls, cx: p0.x, cy: p0.y }, svg);
      const len = path.getTotalLength();
      const t0 = performance.now();
      const step = (t: number) => {
        if (!c.isConnected) return;
        const k = Math.min(1, (t - t0) / dur);
        const e = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
        const p = path.getPointAtLength(len * e);
        c.setAttribute('cx', String(p.x)); c.setAttribute('cy', String(p.y));
        if (k < 1) live.set(c, requestAnimationFrame(step));
        else { c.remove(); live.delete(c); done?.(); }
      };
      live.set(c, requestAnimationFrame(step));
    },
    clear() {
      timers.forEach((t) => window.clearTimeout(t)); timers = [];
      intervals.forEach((t) => window.clearInterval(t)); intervals = [];
      live.forEach((id, c) => { cancelAnimationFrame(id); c.remove(); }); live.clear();
      boxes.forEach((b) => b.classList.remove('ok', 'bad', 'lit', 'agree', 'dim', 'down'));
      notes.forEach((n) => n.classList.remove('show'));
    },
  };
  return kit;
}
type Kit = ReturnType<typeof makeKit>;

/** Show a note for a while. */
const pop = (k: Kit, n: SVGElement, ms = 2600) => { n.classList.add('show'); k.after(ms, () => n.classList.remove('show')); };

/* ======================= LLM Gateway: failover ======================= */
const G = { cycle: 20000, hopIn: 800, hopOut: 1000, every: 1000, fail: 7000, recover: 17000 };

function gateway(k: Kit): Diagram {
  const toGw = k.wire('M78 120 H130');
  const toP = [k.wire('M228 120 C 290 120, 290 48, 340 48'), k.wire('M228 120 H340'), k.wire('M228 120 C 290 120, 290 192, 340 192')];
  k.box(44, 120, 64, 'app');
  k.box(179, 120, 98, 'gateway', 'cache · route', 'hot');
  const prov = [k.box(400, 48, 120, 'gemini', 'primary'), k.box(400, 120, 120, 'groq', 'fallback'), k.box(400, 192, 120, 'openrouter', 'fallback')];
  // red-pen zigzag centred on the word "gemini"
  const zig = el('path', { d: 'M371 45 L377 38 L382 49 L389 38 L394 49 L401 38 L406 49 L413 38 L418 49 L425 38 L430 45', class: 'dg-scribble' }, k.svg);
  const down = k.note(372, 14, 'gemini down! circuit open', 'bad');
  const ok = k.note(179, 172, 'rerouted, nothing dropped');
  const counter = k.small(6, 226);

  let served = 0, isDown = false, alt = 0;
  const count = () => { counter.textContent = `served ${fmt(served)} · dropped 0`; };
  const setDown = (v: boolean) => {
    isDown = v;
    prov[0].classList.toggle('down', v);
    prov[0].sub!.textContent = v ? 'down' : 'primary';
    [zig, down, ok].forEach((e) => e.classList.toggle('show', v));
  };
  count();
  const send = () => k.packet(toGw, G.hopIn, 'dg-pk', () => {
    const i = isDown ? 1 + (alt++ % 2) : 0;
    k.packet(toP[i], G.hopOut, 'dg-pk', () => { k.flash(prov[i]); served++; count(); });
  });
  const fail = () => k.packet(toGw, G.hopIn, 'dg-pk', () =>
    k.packet(toP[0], G.hopOut, 'dg-pk bad', () => k.packet(toP[1], G.hopOut, 'dg-pk', () => { served++; count(); })));

  return {
    start() {
      k.every(G.every, send);
      const loop = () => {
        k.after(G.fail, fail);
        k.after(G.fail + G.hopIn + G.hopOut, () => setDown(true));
        k.after(G.recover, () => setDown(false));
        k.after(G.cycle, loop);
      };
      loop();
    },
    reset() { setDown(false); },
    still() { setDown(true); served = 1000; count(); },
  };
}

/* ================= Verified Text-to-SQL: verification ================= */
function textToSql(k: Kit): Diagram {
  const ys = [37, 77, 117, 157, 197];
  const toS = k.wire('M72 117 H90');
  const toC = ys.map((y) => k.wire(`M170 117 C 188 117, 186 ${y}, 204 ${y}`));
  const toJ = ys.map((y) => k.wire(`M260 ${y} C 280 ${y}, 276 117, 294 117`));
  const toA = k.wire('M382 108 C 390 90, 388 72, 396 72');
  const toQ = k.wire('M382 126 C 390 144, 388 162, 396 162');
  k.box(40, 117, 64, 'question');
  const schema = k.box(130, 117, 80, 'schema', 'find tables');
  const cands = ys.map((y, i) => k.box(232, y, 56, `SQL ${i + 1}`, undefined, '', 26));
  const judge = k.box(338, 117, 88, 'judge', 'by result', 'hot');
  const answer = k.box(428, 72, 64, 'answer');
  const ask = k.box(428, 162, 64, 'asks you');
  const agreeNote = k.note(338, 226, '3 of 5 agree, so it answers');
  const tieNote = k.note(338, 226, 'a tie, so it asks you', 'bad');
  k.small(6, 226, 'read-only · SELECT only');

  // which result each candidate returns, per round
  const CONFIDENT = ['A', 'A', 'B', 'A', 'C'];
  const TIE = ['A', 'B', 'A', 'B', 'C'];
  let round = 0;

  const resetBoxes = () => cands.forEach((c, i) => { c.label.textContent = `SQL ${i + 1}`; c.classList.remove('agree', 'dim'); });
  const finish = (sure: boolean, animate: boolean) => {
    const out = sure ? answer : ask;
    if (animate) {
      k.flash(judge, 'ok', 500);
      pop(k, sure ? agreeNote : tieNote, 3200);
      k.packet(sure ? toA : toQ, 800, sure ? 'dg-pk' : 'dg-pk bad', () => k.flash(out, sure ? 'ok' : 'bad', 1400));
    } else { (sure ? agreeNote : tieNote).classList.add('show'); out.classList.add('lit'); }
  };
  const showResults = (sure: boolean) => {
    const r = sure ? CONFIDENT : TIE;
    cands.forEach((c, i) => { c.label.textContent = `rows ${r[i]}`; c.classList.add(sure && r[i] === 'A' ? 'agree' : 'dim'); });
  };
  const run = () => {
    const sure = round++ % 3 !== 2; // two confident rounds, then a tie
    resetBoxes();
    k.packet(toS, 700, 'dg-pk', () => {
      k.flash(schema);
      ys.forEach((_, i) => k.after(i * 150, () => k.packet(toC[i], 900, 'dg-pk', () => {
        if (i !== 4) return;
        showResults(sure);
        k.after(900, () => {
          ys.forEach((__, j) => k.packet(toJ[j], 900, cands[j].classList.contains('agree') ? 'dg-pk' : 'dg-pk soft', j === 4 ? () => finish(sure, true) : undefined));
        });
      })));
    });
  };

  return {
    start() { k.every(9500, run); },
    reset() { resetBoxes(); },
    still() { showResults(true); finish(true, false); },
  };
}

/* ===================== Catalog Ingest: an ingest run ===================== */
function catalog(k: Kit): Diagram {
  const fy = [57, 117, 177];
  const toMap = fy.map((y) => k.wire(`M69 ${y} C 80 ${y}, 78 117, 88 117`));
  const toVal = k.wire('M172 117 H190');
  const toGuard = k.wire('M260 117 H276');
  const toCat = k.wire('M360 108 C 372 90, 372 72, 384 72');
  const toRej = k.wire('M225 136 C 225 182, 300 182, 384 182');
  const feeds = [k.box(40, 57, 58, 'CSV'), k.box(40, 117, 58, 'JSON'), k.box(40, 177, 58, 'XML')];
  const map = k.box(130, 117, 84, 'map fields');
  const val = k.box(225, 117, 70, 'validate', undefined, 'hot');
  const guard = k.box(318, 117, 84, 'guard', 'blocks >50%');
  const cat = k.box(424, 72, 80, 'catalog', 'upsert');
  const rej = k.box(424, 182, 80, 'rejected', 'row + reason');
  const rejNote = k.note(300, 224, 'bad row: kept out, with a reason', 'bad');
  const rerunNote = k.note(300, 16, 're-run: 0 new, 33 unchanged');
  const counter = k.small(6, 226);

  let up = 0, bad = 0, n = 0, rerun = false;
  const count = () => { counter.textContent = rerun ? 're-run · hashes match' : `upserted ${fmt(up)} · rejected ${fmt(bad)}`; };
  const row = () => {
    const f = n % 3, isBad = n % 4 === 3; n++;
    k.flash(feeds[f]);
    k.packet(toMap[f], 800, 'dg-pk', () => k.packet(toVal, 600, 'dg-pk', () => {
      if (isBad) {
        k.packet(toRej, 1000, 'dg-pk bad', () => { k.flash(rej, 'bad', 900); if (!rerun) { bad++; count(); } pop(k, rejNote); });
      } else {
        k.packet(toGuard, 500, 'dg-pk', () => k.packet(toCat, 800, rerun ? 'dg-pk soft' : 'dg-pk', () => { k.flash(cat); if (!rerun) { up++; count(); } }));
      }
    }));
  };
  const setRerun = (v: boolean) => {
    rerun = v;
    cat.sub!.textContent = v ? 'unchanged' : 'upsert';
    rerunNote.classList.toggle('show', v);
    count();
  };
  count();

  return {
    start() {
      k.every(1300, row);
      const loop = () => {
        k.after(11000, () => setRerun(true));
        k.after(20000, () => { setRerun(false); up = 0; bad = 0; count(); loop(); });
      };
      loop();
    },
    reset() { setRerun(false); up = 0; bad = 0; n = 0; count(); },
    still() { up = 33; bad = 3; count(); rejNote.classList.add('show'); rej.classList.add('lit'); cat.classList.add('lit'); },
  };
}

/* ===================== Job Watcher: a sync ===================== */
function jobWatcher(k: Kit): Diagram {
  const sy = [57, 117, 177];
  const toNorm = sy.map((y) => k.wire(`M88 ${y} C 100 ${y}, 100 117, 111 117`));
  const toDedupe = k.wire('M189 117 H211');
  const toDb = k.wire('M279 117 H296');
  const toMail = k.wire('M380 117 H398');
  const toSkip = k.wire('M245 136 V173');
  const src = [k.box(46, 57, 84, 'greenhouse'), k.box(46, 117, 84, 'lever'), k.box(46, 177, 84, 'ashby')];
  const norm = k.box(150, 117, 78, 'normalize');
  const dedupe = k.box(245, 117, 68, 'dedupe', 'by job id', 'hot');
  const db = k.box(338, 117, 84, 'postgres', 'batches of 50');
  const mail = k.box(430, 117, 64, 'email', 'alert');
  const skip = k.box(245, 192, 68, 'skipped', 'duplicate');
  const dupNote = k.note(362, 200, 'seen before, skipped');
  const mailNote = k.note(380, 80, 'fresher role! email sent');
  k.small(6, 14, 'sync every 30 min');
  const counter = k.small(6, 226);

  let saved = 0, dups = 0, alerts = 0, n = 0;
  const count = () => { counter.textContent = `saved ${fmt(saved)} · duplicates ${fmt(dups)} · alerts ${fmt(alerts)}`; };
  const job = () => {
    const s = n % 3, isDup = n % 3 === 2, fresher = n % 4 === 1; n++;
    k.flash(src[s]);
    k.packet(toNorm[s], 800, 'dg-pk', () => k.packet(toDedupe, 600, 'dg-pk', () => {
      if (isDup) {
        k.packet(toSkip, 700, 'dg-pk soft', () => { k.flash(skip, 'ok', 600); dups++; count(); pop(k, dupNote, 2000); });
      } else {
        k.packet(toDb, 600, 'dg-pk', () => {
          k.flash(db); saved++; count();
          if (fresher) k.packet(toMail, 700, 'dg-pk', () => { k.flash(mail, 'ok', 1200); alerts++; count(); pop(k, mailNote); });
        });
      }
    }));
  };
  count();

  return {
    start() { k.every(1400, job); },
    reset() { saved = 0; dups = 0; alerts = 0; n = 0; count(); },
    still() { saved = 12; dups = 4; alerts = 3; count(); mailNote.classList.add('show'); mail.classList.add('lit'); },
  };
}

/* ======================= registry + component ======================= */
type Spec = { tag: string; aria: string; setup: (k: Kit) => Diagram };

export const DIAGRAMS: Record<string, Spec> = {
  gateway: {
    tag: 'failover, illustrated',
    aria: 'Illustration: requests go from the app through the gateway to Gemini. When Gemini fails, the gateway opens its circuit and reroutes to Groq and OpenRouter, and no request is dropped.',
    setup: gateway,
  },
  text2sql: {
    tag: 'verification, illustrated',
    aria: 'Illustration: a question goes to schema lookup, then five candidate SQL queries. Their results are grouped; when three of five agree the judge answers, and when the groups tie it asks the user a clarifying question.',
    setup: textToSql,
  },
  catalog: {
    tag: 'ingest run, illustrated',
    aria: 'Illustration: rows from CSV, JSON and XML feeds are mapped and validated. Bad rows are rejected with a reason, good rows pass the guard and are upserted into the catalog. A re-run finds 0 new and 33 unchanged rows.',
    setup: catalog,
  },
  jobwatcher: {
    tag: 'sync, illustrated',
    aria: 'Illustration: jobs from Greenhouse, Lever and Ashby are normalized and de-duplicated by job id, saved to PostgreSQL, and fresher roles trigger an email alert.',
    setup: jobWatcher,
  },
};

export function ProjectDiagram({ id }: { id: string }) {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const svg = ref.current;
    const spec = DIAGRAMS[id];
    if (!svg || !spec) return;
    svg.innerHTML = '';
    const kit = makeKit(svg);
    const d = spec.setup(kit);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { d.still(); return; }
    let running = false;
    const io = new IntersectionObserver(([en]) => {
      if (en.isIntersecting && !running) { running = true; d.start(); }
      else if (!en.isIntersecting && running) { running = false; kit.clear(); d.reset(); }
    }, { threshold: 0.3 });
    io.observe(svg);
    return () => { io.disconnect(); kit.clear(); };
  }, [id]);

  return (
    <div className="dg">
      <svg ref={ref} viewBox="0 0 470 234" role="img" aria-label={DIAGRAMS[id]?.aria} />
    </div>
  );
}
