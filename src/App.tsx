import { useCallback, useEffect, useMemo, useState, type ComponentType } from 'react';
import { flushSync } from 'react-dom';
import { FaGithub, FaLinkedinIn } from 'react-icons/fa';
import { FiAward, FiCheck, FiChevronDown, FiList, FiMail, FiMenu, FiMoon, FiPlay, FiSun, FiX } from 'react-icons/fi';
import { SiCodechef, SiGeeksforgeeks, SiLeetcode } from 'react-icons/si';
import {
  DEFAULT_TAGLINE, EMAIL, JOURNEY, LINKS, MORE_WORK, PATENTS, PROJECTS, ROLES, SKILLS, WINS,
  type Project, type Role, type RoleId,
} from './data';
import { PlaneGuide } from './PlaneGuide';
import { DIAGRAMS, ProjectDiagram } from './ProjectDiagrams';
import { Tour } from './Tour';
import { burst, CommandBar, DemoBadge, useDemoStatus, usePixelMode, type Command, type DemoState } from './fun';

const asset = (p: string) => `${import.meta.env.BASE_URL}${p}`;

/* ---------------- hooks ---------------- */

const THEME_COLOR = { light: '#F7F9FC', dark: '#0A0E16' } as const;

function useTheme() {
  const [theme, setTheme] = useState<'light' | 'dark'>(
    () => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'),
  );
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[theme]);
    try { localStorage.setItem('sn-theme', theme); } catch { /* private mode */ }
  }, [theme]);

  // Switching themes peels the page from the top-right corner, where the theme button is (View Transitions API).
  // Browsers without it, or visitors who prefer reduced motion, get an instant switch.
  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    const apply = () => {
      document.documentElement.dataset.theme = next;
      flushSync(() => setTheme(next));
    };
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!document.startViewTransition || reduced) { apply(); return; }
    // The flap is the back of the page being turned, so it takes the old theme's paper colour.
    const flap = document.createElement('div');
    flap.className = 'page-curl';
    flap.style.background = theme === 'dark' ? '#16203A' : '#E6ECF5';
    const vt = document.startViewTransition(() => { document.body.appendChild(flap); apply(); });
    vt.finished.finally(() => flap.remove());
  };
  return [theme, toggle] as const;
}

/** Animated project diagrams can be switched off for the original step chips; the choice is remembered. */
function useAnimPref() {
  const [on, setOn] = useState(() => {
    try { return localStorage.getItem('sn-anim') !== 'off'; } catch { return true; }
  });
  const toggle = () => setOn((v) => {
    try { localStorage.setItem('sn-anim', v ? 'off' : 'on'); } catch { /* private mode */ }
    return !v;
  });
  return [on, toggle] as const;
}

/** The chosen role lives in the URL (?role=ai) so a tailored view can be shared as a link. */
function useRole() {
  const read = (): RoleId | null => {
    const r = new URLSearchParams(window.location.search).get('role');
    return ROLES.some((x) => x.id === r) ? (r as RoleId) : null;
  };
  const [role, setRole] = useState<RoleId | null>(read);
  useEffect(() => {
    const url = new URL(window.location.href);
    if (role) url.searchParams.set('role', role); else url.searchParams.delete('role');
    window.history.replaceState(null, '', url);
  }, [role]);
  return [role, setRole] as const;
}

/** Fade elements in as they scroll into view. Cheap: one observer, CSS does the animation. */
function useReveal(deps: unknown[]) {
  useEffect(() => {
    const els = [...document.querySelectorAll<HTMLElement>('[data-reveal]:not([data-shown]), [data-write]:not([data-shown])')];
    const show = (e: HTMLElement) => { e.dataset.shown = ''; };
    if (!('IntersectionObserver' in window)) { els.forEach(show); return; }
    // A [data-write] note starts clipped to zero width, which the observer counts as
    // "not visible", so watch its parent instead and mark the note itself.
    const owner = new Map<Element, HTMLElement[]>();
    els.forEach((e) => {
      const watch = e.hasAttribute('data-write') ? (e.parentElement ?? e) : e;
      owner.set(watch, [...(owner.get(watch) ?? []), e]);
    });
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        (owner.get(en.target) ?? []).forEach(show);
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    owner.forEach((_, watch) => io.observe(watch));
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/* ---------------- small pieces ---------------- */

const Arrow = () => <span aria-hidden="true" className="arrow">↗</span>;

type Bubble = { label: string; href: string; Icon: ComponentType<{ size?: number }>; size: number; x: string; y: string; dur: number; delay: number };

const BUBBLES: Bubble[] = [
  { label: 'GitHub', href: LINKS.github, Icon: FaGithub, size: 104, x: '8%', y: '4%', dur: 7, delay: 0 },
  { label: 'LinkedIn', href: LINKS.linkedin, Icon: FaLinkedinIn, size: 86, x: '62%', y: '10%', dur: 6, delay: .8 },
  { label: 'LeetCode', href: LINKS.leetcode, Icon: SiLeetcode, size: 118, x: '36%', y: '34%', dur: 8, delay: .3 },
  { label: 'CodeChef', href: LINKS.codechef, Icon: SiCodechef, size: 80, x: '76%', y: '44%', dur: 6.5, delay: 1.2 },
  { label: 'GeeksforGeeks', href: LINKS.gfg, Icon: SiGeeksforgeeks, size: 72, x: '4%', y: '52%', dur: 7.5, delay: .5 },
  { label: 'Email', href: `mailto:${EMAIL}`, Icon: FiMail, size: 92, x: '50%', y: '72%', dur: 6.8, delay: 1.6 },
];

function BubbleCloud() {
  return (
    <div className="bubbles" aria-label="Find me online">
      {BUBBLES.map((b) => (
        <a
          key={b.label}
          className="bubble"
          href={b.href}
          target={b.href.startsWith('mailto:') ? undefined : '_blank'}
          rel="noreferrer"
          aria-label={b.label}
          style={{ width: b.size, height: b.size, left: b.x, top: b.y, ['--dur' as string]: `${b.dur}s`, ['--delay' as string]: `${b.delay}s` }}
        >
          <b.Icon size={Math.round(b.size * 0.36)} />
          <span className="bubble-label">{b.label}</span>
        </a>
      ))}
    </div>
  );
}

function Flow({ steps, tint }: { steps: string[]; tint: Project['tint'] }) {
  return (
    <div className={`flow tint-${tint}`} aria-label={`How it works: ${steps.join(', then ')}`}>
      {steps.map((s, i) => (
        <span key={s} className="flow-step" style={{ ['--i' as string]: i }}>
          {s}
        </span>
      ))}
    </div>
  );
}

function ProjectCard({ p, role, rank, demo, onWake, anim, onToggleAnim }: { p: Project; role: Role | null; rank: number; demo?: DemoState; onWake: () => void; anim: boolean; onToggleAnim: () => void }) {
  const match = role ? p.roles.includes(role.id) : false;
  const best = role && rank < 2;
  return (
    <article className={`card tint-${p.tint} ${role && !match ? 'dim' : ''}`} data-reveal>
      <header className="card-top">
        <span className="card-meta"><span className="mono card-date">{p.date}</span>{p.live && demo && <DemoBadge state={demo} onWake={onWake} />}</span>
        {best && <span className="badge">Top pick for {role!.short}</span>}
        {!best && match && <span className="badge soft">Relevant to {role!.short}</span>}
      </header>
      <h3 className="card-title">{p.name}</h3>
      <p className="card-line">{p.oneLiner}</p>
      {DIAGRAMS[p.id] ? (
        <div className="how">
          <div className="how-head">
            <span className="mono">{anim ? DIAGRAMS[p.id].tag : 'how it works'}</span>
            <button type="button" className="how-toggle" onClick={onToggleAnim} aria-pressed={anim}>
              {anim ? <><FiList size={12} aria-hidden="true" /> Show steps</> : <><FiPlay size={12} aria-hidden="true" /> Animate</>}
            </button>
          </div>
          {anim ? <ProjectDiagram id={p.id} /> : <Flow steps={p.flow} tint={p.tint} />}
        </div>
      ) : <Flow steps={p.flow} tint={p.tint} />}
      <ul className="card-points">
        {p.points.map((pt) => <li key={pt}>{pt}</li>)}
      </ul>
      <footer className="card-foot">
        <div className="chips">{p.stack.map((s) => <span key={s} className="chip">{s}</span>)}</div>
        <div className="card-links">
          {p.live && <a className="btn small solid" href={p.live} target="_blank" rel="noreferrer" onClick={onWake}>Try it live <Arrow /></a>}
          <a className="btn small" href={p.code} target="_blank" rel="noreferrer">Code <Arrow /></a>
        </div>
      </footer>
    </article>
  );
}

/* ---------------- page ---------------- */

export default function App() {
  const [theme, toggleTheme] = useTheme();
  const [tourOpen, setTourOpen] = useState(false);
  const closeTour = useCallback(() => setTourOpen(false), []);
  const [roleId, setRoleId] = useRole();
  const role = ROLES.find((r) => r.id === roleId) ?? null;
  const [patentsOpen, setPatentsOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [cmdOpen, setCmdOpen] = useState(false);
  const [anim, toggleAnim] = useAnimPref();
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuOpen(false); };
    const onResize = () => { if (window.innerWidth > 860) setMenuOpen(false); };
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('resize', onResize); };
  }, [menuOpen]);
  const { state: demos, wake, wakeAll } = useDemoStatus(PROJECTS.flatMap((p) => (p.live ? [p.live] : [])));

  const demoStates = Object.values(demos);
  const allUp = demoStates.every((d) => d === 'awake');
  const anyWaking = demoStates.some((d) => d === 'waking');

  const projects = useMemo(() => {
    if (!role) return PROJECTS;
    return [...PROJECTS].sort((a, b) => role.order.indexOf(a.id) - role.order.indexOf(b.id));
  }, [role]);

  const more = useMemo(() => {
    if (!role) return MORE_WORK;
    return [...MORE_WORK].sort((a, b) => Number(b.roles.includes(role.id)) - Number(a.roles.includes(role.id)));
  }, [role]);

  useReveal([roleId]);

  const flash = (msg: string) => { setToast(msg); window.setTimeout(() => setToast(''), 1800); };
  const copy = async (text: string, msg: string) => {
    try { await navigator.clipboard.writeText(text); flash(msg); } catch { flash('Copy failed: ' + text); }
  };

  const [, togglePixel] = usePixelMode((on) => flash(on ? 'Pixel mode on. Type “pixel” again to exit' : 'Pixel mode off'));

  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  // Opening the patents lands a little lower than the header links, with more room above the heading.
  const showPatents = () => {
    setPatentsOpen(true);
    const head = document.querySelector('#proof .eyebrow');
    if (!head) return go('proof');
    const target = () => head.getBoundingClientRect().top + window.scrollY - 134;
    window.scrollTo({ top: target(), behavior: 'smooth' });
    // Content above can shift while the page scrolls, so settle on the exact spot once it stops.
    const settle = () => { if (Math.abs(target() - window.scrollY) > 2) window.scrollTo({ top: target(), behavior: 'smooth' }); };
    if ('onscrollend' in window) window.addEventListener('scrollend', settle, { once: true });
    else setTimeout(settle, 1200);
  };
  const commands: Command[] = [
    ...ROLES.map((r) => ({ id: `resume-${r.id}`, label: `Open the ${r.label} résumé`, group: 'résumé', keys: `resume cv pdf ${r.id} ${r.short}`, run: () => window.open(asset(r.resume), '_blank') })),
    ...ROLES.map((r) => ({ id: `role-${r.id}`, label: `Hiring for ${r.label}: tailor the page`, group: 'view', keys: `role hire tailor ${r.id} ${r.short}`, run: () => { setRoleId(r.id); window.scrollTo({ top: 0, behavior: 'smooth' }); } })),
    { id: 'tour', label: 'Take the 30-second tour', group: 'view', keys: 'tour quick summary plane short 30 seconds', run: () => setTourOpen(true) },
    { id: 'wake', label: 'Wake up the live demos', group: 'view', keys: 'wake demo live render sleep', run: () => { wakeAll(); go('work'); } },
    { id: 'reset', label: 'Reset the view', group: 'view', keys: 'clear all default', run: () => setRoleId(null) },
    { id: 'theme', label: `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`, group: 'look', keys: 'theme dark light mode night day', run: toggleTheme },
    { id: 'anim', label: anim ? 'Show project steps instead of animations' : 'Turn project animations back on', group: 'look', keys: 'animation motion diagram steps static still', run: toggleAnim },
    { id: 'pixel', label: 'Toggle pixel mode', group: 'look', keys: 'pixel game retro 8bit', run: togglePixel },
    { id: 'email', label: `Copy my email (${EMAIL})`, group: 'contact', keys: 'mail email copy contact', run: () => copy(EMAIL, 'Email copied') },
    { id: 'patents', label: 'Show the 4 granted patents', group: 'proof', keys: 'patents ip invention', run: showPatents },
    { id: 'work', label: 'Go to projects', group: 'go', keys: 'work projects', run: () => go('work') },
    { id: 'proof', label: 'Go to proof', group: 'go', keys: 'awards wins', run: () => go('proof') },
    { id: 'journey', label: 'Go to skills & journey', group: 'go', keys: 'skills toolbox experience', run: () => go('journey') },
    { id: 'contact', label: 'Go to contact', group: 'go', keys: 'hire talk', run: () => go('contact') },
    { id: 'github', label: 'Open GitHub', group: 'links', keys: 'code repos', run: () => window.open(LINKS.github, '_blank') },
    { id: 'linkedin', label: 'Open LinkedIn', group: 'links', keys: 'profile', run: () => window.open(LINKS.linkedin, '_blank') },
    { id: 'leetcode', label: 'Open LeetCode (Guardian, 2,241)', group: 'links', keys: 'dsa contest', run: () => window.open(LINKS.leetcode, '_blank') },
  ];

  const tagline = role ? role.tagline : DEFAULT_TAGLINE;
  const resumeHref = asset(role ? role.resume : 'resumes/Srushti_Nerkar_SDE.pdf');

  return (
    <>
      <a href="#work" className="skip">Skip to projects</a>

      <nav className="nav">
        <a href="#top" className="logo" aria-label="Back to top">
          <span className="logo-mark">SN</span>
          <span className="logo-name">Srushti Nerkar</span>
        </a>
        <div id="nav-links" className={`nav-links ${menuOpen ? 'open' : ''}`} onClick={(e) => { if ((e.target as Element).closest('a')) setMenuOpen(false); }}>
          <a href="#work">Work</a>
          <a href="#proof">Proof</a>
          <a href="#journey">Journey</a>
          <a href="#contact">Contact</a>
        </div>
        <div className="nav-actions">
          <a className="btn small solid" href={resumeHref} target="_blank" rel="noreferrer">
            Résumé{role ? ` · ${role.short}` : ''}
          </a>
          <button className="theme-btn menu-btn" onClick={() => setMenuOpen((v) => !v)} aria-expanded={menuOpen} aria-controls="nav-links" aria-label={menuOpen ? 'Close menu' : 'Open menu'}>
            {menuOpen ? <FiX size={18} aria-hidden="true" /> : <FiMenu size={18} aria-hidden="true" />}
          </button>
          <button className="theme-btn" onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}>
            {theme === 'dark' ? <FiSun size={17} aria-hidden="true" /> : <FiMoon size={17} aria-hidden="true" />}
          </button>
        </div>
      </nav>

      <main id="top">
        {/* ---------- hero ---------- */}
        <section className="hero">
          <div className="hero-text">
            <p className="kicker mono"><span className="dot" /> Open to full-time roles · MNIT Jaipur ’26</p>
            <h1 className="hero-title">
              Hi, I’m <span className="name">Srushti</span>.
              <span key={roleId ?? 'none'} className="tagline">
                <span>{tagline[0]}</span>
                <span><span className="hl">{tagline[1]}</span></span>
              </span>
            </h1>

            <div className="hero-proof">
              <button className="proof-pill star" onClick={showPatents}>
                <FiAward className="pill-icon" size={16} aria-hidden="true" /> <b>4 granted Indian patents</b> <span className="arrow" aria-hidden="true">→</span>
              </button>
            </div>

            <div className="picker" role="group" aria-label="What are you hiring for?">
              <p className="picker-q mono">What are you hiring for? <span className="hand note-pick" aria-hidden="true" data-write style={{ ['--wd' as string]: '1.7s' }}>← pick one, watch the page change!</span></p>
              <div className="picker-row">
                {ROLES.map((r) => (
                  <button
                    key={r.id}
                    className={`pick ${roleId === r.id ? 'on' : ''}`}
                    aria-pressed={roleId === r.id}
                    onClick={() => setRoleId(roleId === r.id ? null : r.id)}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
              <p className="picker-hint">
                {role
                  ? <>Projects re-ordered for <b>{role.label}</b> roles. <button className="linkish" onClick={(e) => { copy(window.location.href, 'Link copied: it opens in this view'); burst(e.currentTarget); }}>Copy this view</button> · <button className="linkish" onClick={() => setRoleId(null)}>Reset</button></>
                  : 'Pick one and the page re-arranges itself around it, résumé included.'}
              </p>
            </div>

            <div className="hero-cta">
              <a className="btn solid big" href={resumeHref} target="_blank" rel="noreferrer">
                {role ? `${role.short} résumé` : 'Résumé'} <span aria-hidden="true">↓</span>
              </a>
              <a className="btn big" href="#work">See the work</a>
            </div>
            <button className="tour-link" onClick={() => setTourOpen(true)}>Short on time? Take the 30-second tour <span className="arrow" aria-hidden="true">→</span></button>
          </div>

          <div className="hero-photo">
            <div className="photo-frame">
              <span className="tape t1" aria-hidden="true" /><span className="tape t2" aria-hidden="true" />
              <img
                src={asset('images/srushti.jpg')}
                srcSet={`${asset('images/srushti-480.jpg')} 480w, ${asset('images/srushti.jpg')} 672w`}
                sizes="(max-width: 700px) 70vw, 380px"
                width={672}
                height={900}
                alt="Srushti Nerkar"
                fetchPriority="high"
              />
            </div>
          </div>
        </section>

        {/* ---------- strip ---------- */}
        <div className="strip" aria-hidden="true">
          <div className="strip-track">
            {[0, 1].map((k) => (
              <span key={k}>
                {['Fault tolerance', 'LLM evaluation', 'Data pipelines', 'Guardrails', 'Typed APIs', 'Idempotency', 'Circuit breakers', 'RAG', 'Full stack'].map((w) => (
                  <span key={w}>{w}<em aria-hidden="true" /></span>
                ))}
              </span>
            ))}
          </div>
        </div>

        {/* ---------- work ---------- */}
        <section id="work" className="section">
          <div className="section-head" data-reveal>
            <p className="eyebrow mono">01 · Selected work</p>
            <h2>Four things I built, <span className="soft">all live and clickable.</span></h2>
            <p className="note">Free hosting naps when idle, so the demos sleep until someone wants them. <button type="button" className="wake-all" onClick={wakeAll} disabled={allUp}>{allUp ? <><FiCheck size={13} aria-hidden="true" /> All awake</> : anyWaking ? 'Waking them up…' : 'Wake them up while I read'}</button> <span className="hand note-live" aria-hidden="true" data-write>takes ~30s ↓</span></p>
          </div>
          <div className="cards">
            {projects.map((p, i) => <ProjectCard key={p.id} p={p} role={role} rank={i} demo={p.live ? demos[p.live] : undefined} onWake={() => p.live && wake(p.live)} anim={anim} onToggleAnim={toggleAnim} />)}
          </div>

          <div className="more" data-reveal>
            <h3 className="more-title">More work</h3>
            <ul>
              {more.map((m) => {
                const dim = role && !m.roles.includes(role.id);
                const Row = (
                  <>
                    <span className="more-name">{m.name}</span>
                    <span className="more-what">{m.what}<span className="more-stack mono">{m.stack}</span></span>
                    <span className="more-stat mono">{m.stat ?? ''}{m.url && <Arrow />}</span>
                  </>
                );
                return (
                  <li key={m.name} className={dim ? 'dim' : ''}>
                    {m.url ? <a href={m.url} target="_blank" rel="noreferrer" className="more-row">{Row}</a> : <div className="more-row">{Row}</div>}
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* ---------- proof ---------- */}
        <section id="proof" className="section alt">
          <div className="section-head" data-reveal>
            <p className="eyebrow mono">02 · Proof</p>
            <h2>Off the IDE, <span className="soft">on the record.</span></h2>
          </div>
          <div className="proof">
            <div className={`patent-card ${patentsOpen ? 'open' : ''}`} data-reveal>
              <p className="big-num">4</p>
              <p className="proof-label">Granted Indian patents</p>
              <p className="proof-detail">Hardware and safety inventions, from a hearing aid to a two-wheeler accident alert.</p>
              <button className="patent-toggle" onClick={() => setPatentsOpen((v) => !v)} aria-expanded={patentsOpen} aria-controls="patent-list">
                <span>{patentsOpen ? 'Hide the patents' : 'Show the 4 patents'}</span>
                <FiChevronDown className={`chev ${patentsOpen ? 'up' : ''}`} size={18} aria-hidden="true" />
              </button>
            </div>
            {/* The list opens as its own full-width row under the cards, so the cards beside it never stretch. */}
            <div id="patent-list" className={`patents-wrap patent-drawer ${patentsOpen ? 'open' : ''}`}>
                <ul className="patents">
                  {PATENTS.map((pt, i) => (
                    <li key={pt.file}>
                      <a href={asset(pt.file)} target="_blank" rel="noreferrer" tabIndex={patentsOpen ? 0 : -1}>
                        <span className="pnum">0{i + 1}</span>{pt.title} <Arrow />
                      </a>
                    </li>
                  ))}
                </ul>
            </div>
            {WINS.map((w) => {
              const inner = (<><p className="big-num">{w.big}</p><p className="proof-label">{w.label}</p><p className="proof-detail">{w.detail}</p>{w.url && <span className="proof-go"><Arrow /></span>}</>);
              return w.url
                ? <a key={w.label} className="win" href={w.url} target="_blank" rel="noreferrer" data-reveal>{inner}</a>
                : <div key={w.label} className="win" data-reveal>{inner}</div>;
            })}
          </div>
        </section>

        {/* ---------- skills + journey ---------- */}
        <section id="journey" className="section">
          <div className="split">
            <div data-reveal>
              <p className="eyebrow mono">03 · Toolbox</p>
              <h2 className="h2-sm">What I reach for{role ? <span className="soft"> as {role.short}</span> : null}.</h2>
              <div className="skills">
                {SKILLS.map((g) => {
                  const hot = role?.skills.includes(g.group);
                  return (
                    <div key={g.group} className={`skill-group ${role && !hot ? 'dim' : ''} ${hot ? 'hot' : ''}`}>
                      <p className="skill-name mono">{g.group}</p>
                      <div className="chips">{g.items.map((s) => <span key={s} className="chip">{s}</span>)}</div>
                    </div>
                  );
                })}
              </div>
            </div>
            <div data-reveal>
              <p className="eyebrow mono">04 · Journey</p>
              <h2 className="h2-sm">How I got here.</h2>
              <ol className="timeline">
                {JOURNEY.map((j) => (
                  <li key={j.what}>
                    <span className="mono when">{j.when}</span>
                    <p className="what">{j.what} <span className="where">· {j.where}</span></p>
                    <p className="tl-note">{j.note}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* ---------- contact ---------- */}
        <section id="contact" className="section contact">
          <div data-reveal>
            <p className="eyebrow mono">05 · Contact</p>
            <h2 className="contact-title">Got a hard problem?<br /><span className="hl">Let’s talk.</span></h2>
            <div className="email-row">
              <a className="email" href={`mailto:${EMAIL}`}>{EMAIL}</a>
              <button className="btn small" onClick={(e) => { copy(EMAIL, 'Email copied'); burst(e.currentTarget); }}>Copy</button>
            </div>
            <div className="resumes" id="resume">
              <p className="mono resumes-title">Résumés, one per role</p>
              {ROLES.map((r) => (
                <a key={r.id} href={asset(r.resume)} target="_blank" rel="noreferrer" className={`resume-row ${roleId === r.id ? 'on' : ''}`}>
                  <span>{r.label}</span><span className="mono">PDF <Arrow /></span>
                </a>
              ))}
            </div>
          </div>
          <div className="bubble-side" data-reveal>
            <p className="hand bubble-hint" data-write>find me around the internet ↓</p>
            <BubbleCloud />
          </div>
        </section>
      </main>

      <footer className="footer">
        <span>Srushti Nerkar</span>
        <button className="cmd-hint" onClick={() => setCmdOpen(true)}>press <kbd>/</kbd> for shortcuts</button>
        <a href="#top">Back to top ↑</a>
      </footer>

      <CommandBar commands={commands} open={cmdOpen} setOpen={setCmdOpen} />
      <PlaneGuide onTour={() => setTourOpen(true)} />
      <Tour open={tourOpen} onClose={closeTour} resumeHref={resumeHref} />
      <div className={`toast ${toast ? 'show' : ''}`} role="status" aria-live="polite">{toast}</div>
    </>
  );
}
