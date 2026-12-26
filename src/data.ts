// Everything the site says lives here. Edit this file to update the portfolio.

export type RoleId = 'sde' | 'ai' | 'fullstack' | 'data' | 'platform';

export const EMAIL = 'srushti.invent@gmail.com';

export const LINKS = {
  github: 'https://github.com/srushtiinvent',
  linkedin: 'https://www.linkedin.com/in/srushti-nerkar-58034827b/',
  leetcode: 'https://leetcode.com/u/Srushti_1004/',
  codechef: 'https://www.codechef.com/users/srushti_2501',
  gfg: 'https://www.geeksforgeeks.org/user/srushtiel5e/',
};

export type Role = {
  id: RoleId;
  label: string;
  short: string;
  tagline: [string, string];
  resume: string;
  order: string[];
  skills: string[];
};

export const ROLES: Role[] = [
  {
    id: 'sde',
    label: 'Software Engineer',
    short: 'SDE',
    tagline: ['I build backends that', 'stay up when things break.'],
    resume: 'resumes/Srushti_Nerkar_SDE.pdf',
    order: ['gateway', 'jobwatcher', 'catalog', 'text2sql'],
    skills: ['Backend', 'Languages', 'Infra'],
  },
  {
    id: 'ai',
    label: 'AI / GenAI Engineer',
    short: 'AI',
    tagline: ['I build LLM systems that', 'know when they might be wrong.'],
    resume: 'resumes/Srushti_Nerkar_AI.pdf',
    order: ['text2sql', 'gateway', 'catalog', 'jobwatcher'],
    skills: ['AI', 'Languages', 'Data'],
  },
  {
    id: 'fullstack',
    label: 'Full Stack Developer',
    short: 'Full Stack',
    tagline: ['I build products end to end,', 'typed from database to UI.'],
    resume: 'resumes/Srushti_Nerkar_FullStack.pdf',
    order: ['jobwatcher', 'catalog', 'text2sql', 'gateway'],
    skills: ['Frontend', 'Backend', 'Data'],
  },
  {
    id: 'data',
    label: 'Data / Integration',
    short: 'Data',
    tagline: ['I turn messy data into', 'pipelines you can trust.'],
    resume: 'resumes/Srushti_Nerkar_Data.pdf',
    order: ['catalog', 'text2sql', 'jobwatcher', 'gateway'],
    skills: ['Data', 'Languages', 'Backend'],
  },
  {
    id: 'platform',
    label: 'Platform / SRE',
    short: 'Platform',
    tagline: ['I build systems that', 'fail over and keep serving.'],
    resume: 'resumes/Srushti_Nerkar_Platform.pdf',
    order: ['gateway', 'catalog', 'jobwatcher', 'text2sql'],
    skills: ['Infra', 'Backend', 'Languages'],
  },
];

export const DEFAULT_TAGLINE: [string, string] = ['I turn hard problems into', 'software that ships.'];

export type Project = {
  id: string;
  name: string;
  oneLiner: string;
  flow: string[];
  points: string[];
  stack: string[];
  roles: RoleId[];
  live?: string;
  code: string;
  date: string;
  tint: 'blue' | 'coral' | 'green' | 'gold';
};

export const PROJECTS: Project[] = [
  {
    id: 'text2sql',
    name: 'Verified Text-to-SQL',
    oneLiner: 'Ask a database a question in plain English. Instead of trusting one LLM answer, it checks several against each other.',
    flow: ['Question', 'Find schema', '5 candidate SQLs', 'Run & group', 'Judge', 'Answer or ask'],
    points: [
      'When candidate queries disagree, it builds a tiny example database that shows exactly where they differ, and an LLM judge decides.',
      'Abstains and asks a clarifying question instead of guessing when confidence is low.',
      'Guardrails live in the database, not in SQL parsing: read-only SQLite authorizer, SELECT-only Postgres role, timeouts, row limits.',
      'Benchmarked on BIRD with honest baselines: 60% vs 58% for a single query; 74% of the time at least one candidate was right.',
    ],
    stack: ['Python', 'FastAPI', 'React', 'SSE', 'SQLite', 'PostgreSQL', 'Docker'],
    roles: ['ai', 'data', 'fullstack'],
    live: 'https://text-to-sql-4bpy.onrender.com',
    code: 'https://github.com/srushtiinvent/text-to-sql',
    date: 'Nov – Dec 2026',
    tint: 'blue',
  },
  {
    id: 'gateway',
    name: 'LLM Gateway',
    oneLiner: 'One OpenAI-style API in front of Gemini, Groq and OpenRouter that keeps answering when a provider goes down.',
    flow: ['Request', 'Cache', 'Quota-aware route', 'Provider', 'Fallback', 'Metrics'],
    points: [
      'Failover with jittered retries and circuit breakers: with the primary provider down, 1,000 of 1,000 mock requests succeeded.',
      'Under 1 ms gateway overhead and 0.3 ms cache hits, measured against a mock provider.',
      'Per-key rate limits, daily budgets and a bounded queue that says "busy" instead of melting down.',
      'Visitors can bring their own provider keys; they stay in the browser and are never stored.',
    ],
    stack: ['Go', 'PostgreSQL', 'React', 'Docker'],
    roles: ['sde', 'platform', 'ai'],
    live: 'https://llm-gateway-vy5j.onrender.com/',
    code: 'https://github.com/srushtiinvent/llm-gateway',
    date: 'Nov 2026',
    tint: 'coral',
  },
  {
    id: 'catalog',
    name: 'Catalog Ingest',
    oneLiner: 'Turns messy partner menus in CSV, JSON and XML into one validated catalog, and explains every row it rejects.',
    flow: ['CSV · JSON · XML', 'Map fields', 'Validate', 'Guard', 'Upsert', 'Report'],
    points: [
      'Every rejected row comes with its location and one of 11 reason codes; runs where over 50% of rows fail are blocked.',
      'Idempotent re-runs via content hashes: the second run reports 0 new, 33 unchanged.',
      '"Be the partner" sandbox: edit a feed in the browser and watch inserts, updates, removals and rejections.',
      'Runbook and a data-model gaps document; 84 tests in CI on Python 3.11 and 3.12.',
    ],
    stack: ['Python', 'Pydantic', 'FastAPI', 'SQLite', 'React', 'Docker'],
    roles: ['data', 'platform', 'sde', 'fullstack'],
    live: 'https://catalog-ingest.onrender.com/',
    code: 'https://github.com/srushtiinvent/catalog-ingest',
    date: 'Dec 2026',
    tint: 'green',
  },
  {
    id: 'jobwatcher',
    name: 'Job Watcher',
    oneLiner: 'Watches 40 companies’ career pages, filters fresher roles and emails you the moment one opens.',
    flow: ['Greenhouse · Lever · Ashby', 'Normalize', 'Dedupe', 'PostgreSQL', 'Email alert'],
    points: [
      'A 30-minute sync de-duplicates by job id, saves in batches of 50 with 3 retries and closes removed roles.',
      'API defined once in OpenAPI; typed React Query hooks and Zod validators are generated from it.',
      'Experience-level classification, Google sign-in and an Applied tracker.',
    ],
    stack: ['TypeScript', 'React', 'Tailwind', 'Express', 'PostgreSQL', 'Drizzle'],
    roles: ['fullstack', 'sde', 'data'],
    live: 'https://job-watcher-cphi.onrender.com/',
    code: 'https://github.com/srushtiinvent/job-watcher',
    date: 'Oct 2026',
    tint: 'gold',
  },
];

export type MiniProject = { name: string; what: string; stat?: string; stack: string; roles: RoleId[]; url?: string };

export const MORE_WORK: MiniProject[] = [
  { name: 'TraceFlow', what: 'Live C++ visualiser that draws your code as a flowchart while you type, with step-through and side-by-side compare.', stat: 'Live', stack: 'React · TypeScript · Monaco · React Flow · Tree-sitter', roles: ['fullstack', 'sde'], url: 'https://srushtiinvent.github.io/traceflow/' },
  { name: 'PRISM', what: 'Network intrusion detection: Isolation Forest pre-filter, a spiking neural network and a stacked ensemble. Paper accepted at ICMLDE 2026.', stat: '95.59% accuracy', stack: 'Python · PyTorch · scikit-learn', roles: ['ai', 'data'] },
  { name: 'Smart Sentry', what: 'Phase-aware anomaly detection on live streams. Baker Hughes Hackathon finalist.', stat: '0.71 anomaly F1', stack: 'Python · Kafka · Redis · PostgreSQL · Docker', roles: ['data', 'platform', 'ai'], url: 'https://github.com/srushtiinvent/Smart-Sentry' },
  { name: 'ThumbCraft AI', what: 'YouTube thumbnail studio with prompt optimisation, image generation and a CDN pipeline.', stack: 'React · Node.js · MongoDB · Gemini · OpenAI', roles: ['fullstack', 'ai'], url: 'https://github.com/srushtiinvent/ai-thumbnail' },
  { name: 'Aspect-Based Sentiment', what: 'Hybrid BERT + rule-based pipeline that finds sentiment per aspect, with clause resolution.', stat: '92.1% accuracy', stack: 'Python · BERT · PyTorch · spaCy', roles: ['ai'], url: 'https://github.com/srushtiinvent/Aspect-based-sentiment-analysis' },
];

export const SKILLS: { group: string; items: string[] }[] = [
  { group: 'Languages', items: ['Python', 'Go', 'TypeScript', 'JavaScript', 'SQL', 'Java', 'C++'] },
  { group: 'Backend', items: ['FastAPI', 'Flask', 'Node.js', 'Express', 'REST', 'OpenAPI', 'Microservices'] },
  { group: 'Frontend', items: ['React', 'Tailwind CSS', 'TanStack Query', 'Vite'] },
  { group: 'Data', items: ['PostgreSQL', 'SQLite', 'Drizzle', 'Pydantic', 'XML · JSON · CSV', 'ETL'] },
  { group: 'AI', items: ['LLM agents', 'RAG', 'LLM-as-judge eval', 'Guardrails', 'scikit-learn', 'PyTorch'] },
  { group: 'Infra', items: ['Docker', 'GitHub Actions', 'Linux', 'Circuit breakers', 'Rate limiting', 'Caching'] },
];

export const PATENTS = [
  { title: 'Water Conservative Shower', file: 'patents/water conservative shower.pdf' },
  { title: 'Audito: Low-Cost Hearing Aid', file: 'patents/Audito Low Cost Hearing Aid for Deaf Persons.pdf' },
  { title: 'Life Saver: Two-Wheeler Accident Safety Device', file: 'patents/Life saver - Saftey Device in Two Wheeler to Save of User in Accidents.pdf' },
  { title: 'Safety Helmet for Vehicular Safety', file: 'patents/Saftey Helmet for Vehicular Saftey.pdf' },
];

export type Win = { big: string; label: string; detail: string; url?: string };

export const WINS: Win[] = [
  { big: '2,241', label: 'LeetCode Guardian', detail: 'Max rating 2,241 · top 0.74% · global rank 120 in Biweekly 196', url: LINKS.leetcode },
  { big: 'Paper', label: 'ICMLDE 2026', detail: 'PRISM: progressive routing for intrusion detection via spiking networks, accepted' },
  { big: 'TEDx', label: 'Speaker, TEDx MITAOE', detail: 'Invited talk', url: 'https://www.youtube.com/watch?v=Mv2EraAPgdc' },
  { big: 'IWD', label: "Women's Day speaker", detail: 'With WTM and GDG Pune', url: 'https://drive.google.com/file/d/1oJb2xyFkgrPzHtE-w8_ulxUZeCF_IDA6/view?usp=sharing' },
  { big: 'Final', label: 'Baker Hughes Hackathon', detail: 'Finalist, 2025, with Smart Sentry', url: 'https://github.com/srushtiinvent/Smart-Sentry' },
  { big: '1,756', label: 'CodeChef & GfG, 3 star', detail: 'GfG max 1,756 · CodeChef max 1,725 (rank 180, Starters 257)', url: LINKS.codechef },
];

export const JOURNEY = [
  { when: 'May – Jul 2025', what: 'Software Development Intern', where: 'Birdvision Consulting, Pune', note: 'Flask REST microservices for messaging, routing and state workflows in a WhatsApp Business platform serving 10,000+ active users.' },
  { when: '2023 – 2024', what: 'Technical Executive', where: 'GDSC MNIT, Jaipur', note: 'Led a hands-on machine learning workshop for 150+ students; designed the lab modules and published reference code.' },
  { when: '2022 – 2026', what: 'B.Tech, Computer Science', where: 'MNIT Jaipur', note: 'Four granted patents and a research paper along the way.' },
];
