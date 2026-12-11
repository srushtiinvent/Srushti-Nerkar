# Srushti Nerkar · Portfolio

Personal portfolio of **Srushti Nerkar**, a software engineer (MNIT Jaipur ’26) with 4 granted Indian patents. I build backends, data pipelines and LLM systems that check their own work.

🔗 **Live site:** https://srushtiinvent.github.io/Srushti-Nerkar/

## What's inside

- **"What are you hiring for?" picker.** Pick a role (Software Engineer, AI / GenAI, Full Stack, Data / Integration, Platform / SRE) and the page re-orders the projects, highlights the matching skills and swaps in that role's résumé. The choice lives in the URL (`?role=ai`), so a tailored view can be shared as a link.
- **Five role-specific résumés**, one PDF per role.
- **Live demo status.** Each project card pings its free-hosted demo while you read and shows when it's awake, so it's ready by the time you click.
- **Notebook look.** Graph paper, ink outlines, washi tape and handwritten margin notes that write themselves in as you scroll.
- **Light and dark themes.** Pastel blush by day, midnight blue by night. Switching peels the page from the corner.
- **Command bar.** Press `/` or `Ctrl+K` and type `resume ai`, `patents`, `dark`, `email`…
- **Small surprises.** Sparkles when you copy, glassy floating contact bubbles, and an easter egg for anyone who types the right word.
- **Fast.** About 190 KB on first load (it used to be about 5.7 MB): optimised photos, no UI framework, and a short loading screen that never holds the page for more than 3 seconds. Reduced-motion is respected everywhere.

## Featured projects

| Project | What it is | Demo |
|---|---|---|
| **Verified Text-to-SQL** | Plain-English questions to SQL, with several candidates cross-checked and an LLM judge that abstains instead of guessing | [live](https://text-to-sql-4bpy.onrender.com) |
| **LLM Gateway** | One OpenAI-style API over Gemini, Groq and OpenRouter, with failover, caching, rate limits and budgets | [live](https://llm-gateway-vy5j.onrender.com/) |
| **Catalog Ingest** | Turns messy CSV / JSON / XML partner feeds into one validated catalog and explains every rejected row | [live](https://catalog-ingest.onrender.com/) |
| **Job Watcher** | Watches 40 companies' career pages and emails when a fresher role opens | [live](https://job-watcher-cphi.onrender.com/) |

More work: TraceFlow, PRISM (ICMLDE 2026), Smart Sentry, ThumbCraft AI and Aspect-Based Sentiment Analysis.

## Tech stack

React 19 · TypeScript · Vite 6 · plain CSS (custom properties, View Transitions) · react-icons

## Run locally

Requires Node 22+ and [pnpm](https://pnpm.io).

```bash
pnpm install
pnpm dev
```

Then open http://localhost:5175.

## Build

```bash
BASE_PATH=/Srushti-Nerkar/ pnpm build
```

The output goes to `dist/public`. `BASE_PATH` defaults to `/` when it isn't set.

## Deployment

Pushes to `main` build and deploy to GitHub Pages automatically through `.github/workflows/deploy-pages.yml`.
In the repo, go to **Settings → Pages** and set **Source: GitHub Actions**.

## Project structure

```
src/
  data.ts      # all content: roles, projects, skills, patents, journey
  App.tsx      # page layout and sections
  fun.tsx      # demo status, command bar, sparkles, pixel mode
  styles.css   # notebook theme, light and dark palettes
public/
  resumes/     # one résumé PDF per role
  patents/     # patent documents
  images/      # profile photo (two sizes)
```

## Contact

- LinkedIn: https://www.linkedin.com/in/srushti-nerkar-58034827b/
- GitHub: https://github.com/srushtiinvent
- Email: srushti.invent@gmail.com

Feel free to take inspiration from the layout, but please don't copy my content, photo or résumés.
