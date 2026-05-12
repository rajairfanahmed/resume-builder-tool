# ResumeForge — ATS-Friendly Resume Builder

A free, open-source resume builder that helps you write a one-page, ATS-safe
resume in minutes. Live ATS scoring, click-to-fix suggestions, job-description
keyword matching, and optional AI-assisted writing — all running in your
browser, with no server, no signup, and your data stored only in
`localStorage`.

> **Status:** active development. Built with React 19 + Vite + Tailwind. Ships
> a single carefully-designed Classic template that mirrors the layout used
> by senior engineers at top tech companies.

---

## Highlights

| Area | What it does |
| --- | --- |
| **ATS scoring** | Six-category engine (Content · Sections · ATS Essentials · HR Red Flags · Seniority · Tailoring) with weighted sub-checks |
| **Click-to-Fix** | Every issue has a one-click fix — strip credentials from name, normalise LinkedIn URLs, ASCII-fold smart quotes, correct common misspellings, or jump-and-highlight the field that needs your attention |
| **JD tailoring** | Paste a job description, see your match %, per-experience keyword usage, missing keywords as chips, and one-click "Add to Skills" |
| **AI assistant (BYOK)** | Bring your own key from Google AI Studio, Groq, OpenAI, OpenRouter, or local Ollama. Generates Summary drafts, rewrites weak bullets, and tailors bullets for missing JD keywords. Every suggestion is a *proposal* — Accept / Reject, never auto-applied |
| **Single ATS-safe template** | One-page Classic layout with subtle accent colour (Navy / Charcoal / Blue / Teal / Maroon / Slate) — body stays black, only the name and section underlines pick up colour |
| **One-page PDF export** | `@react-pdf/renderer`, real text (selectable, ATS-parseable), filename auto-formatted `Name_TargetTitle_Resume.pdf` |
| **Live UX polish** | Autosave (debounced) with "Saved 2s ago" pill · live word/char/reading-time meter on Summary · phone country-code picker with browser-locale auto-detect · mobile-first layout with bottom nav |
| **Privacy** | Zero analytics, zero cookies, zero server. Resume data and your AI key both live in `localStorage` only |

---

## Quick start

```bash
git clone https://github.com/rajairfanahmed/resume-builder-tool.git
cd resume-builder-tool
npm install
npm run dev
```

Open `http://localhost:5173/` and you're in.

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Vite dev server with HMR |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | ESLint over the whole project |

---

## Connect AI (optional)

ResumeForge is **BYOK** (Bring Your Own Key). Nothing ever leaves your
browser except the request you make to the AI provider you choose.

1. Click **AI off** in the top-right of the header.
2. Pick a provider preset (Gemini is the recommended free tier).
3. Paste your API key.
4. Click **Test** to verify your key + model work.
5. **Save** — the header flips to green **AI on**.

### Supported providers (all OpenAI-compatible)

| Provider | Free tier? | Best for | Get a key |
| --- | --- | --- | --- |
| **Google Gemini** | Yes — generous | Default, free, fast | [aistudio.google.com/apikey](https://aistudio.google.com/apikey) |
| **Groq** | Yes — fast | Lightning-fast inference | [console.groq.com/keys](https://console.groq.com/keys) |
| **OpenAI** | No (pay-as-you-go) | Highest quality | [platform.openai.com/api-keys](https://platform.openai.com/api-keys) |
| **OpenRouter** | Yes (free models) | Aggregator, hundreds of models | [openrouter.ai/keys](https://openrouter.ai/keys) |
| **Ollama** | Yes — local | 100% offline, fully private | [ollama.com/download](https://ollama.com/download) |

Default model when you pick Gemini: `gemini-2.0-flash` (free, fast, GA).

### What AI can do (and what it won't)

It **can**: draft a 3-4 sentence summary from your role + experience, rewrite
a weak bullet point with a strong verb + `[X%]` metric placeholder, generate
2 tailored bullets per missing JD keyword.

It **won't**: invent numbers, claim work you didn't do, or auto-apply
anything. Every output is a proposal you Accept or Reject in a diff card.

---

## Deploy to Vercel

The project ships with a `vercel.json` and `.env.example`. The full guide
lives in **[DEPLOY.md](./DEPLOY.md)**, but the short version:

1. Push this repo to GitHub.
2. Vercel → New Project → import the repo → **Deploy**.

That's it. Build cost: $0. AI inference cost: $0 (users pay their own
provider). No server runtime, no edge functions required.

If you ever want to ship a hosted demo with a default AI provider baked
in, set these in Vercel → Project → Settings → Environment Variables:

```
VITE_AI_DEFAULT_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai
VITE_AI_DEFAULT_MODEL=gemini-2.0-flash
```

---

## Project structure

```
src/
├── App.jsx                          # Root layout (header, sidebar, panels)
├── components/
│   ├── ai/                          # AI Settings modal, Proposal card
│   ├── ats/                         # ATS Score panel, Keyword Gap panel
│   ├── form/                        # All form sections (Personal, Summary, ...)
│   ├── onboarding/                  # First-load chooser
│   ├── pdf/                         # @react-pdf Document + Download button
│   ├── preview/
│   │   ├── ResumePreview.jsx        # Preview shell (zoom, accent picker)
│   │   └── templates/
│   │       ├── ClassicTemplate.jsx  # The one ATS-safe template
│   │       └── sharedSections.jsx   # Reusable section renderers (HTML)
│   └── ui/                          # Button, Input, TextArea, HelpHint, SectionCard
├── constants/                       # Defaults, sample data, templates, accents, countries
├── context/                         # ResumeContext (React reducer)
├── hooks/                           # Persistence, AI settings, field highlight
├── utils/
│   ├── aiClient.js                  # OpenAI-compatible streaming client
│   ├── aiPrompts.js                 # Prompt templates (summary, bullet, JD)
│   ├── aiSettings.js                # BYOK localStorage + provider presets
│   ├── atsRules.js                  # Six-category ATS scoring engine
│   ├── autoFixes.js                 # Deterministic click-to-fix utilities
│   ├── contentChecks.js             # Content quality checks (metrics, generics, ...)
│   ├── keywordMatcher.js            # JD ↔ resume keyword diff
│   ├── pdfSections.jsx              # PDF section renderers
│   ├── pdfStyles.js                 # Shared PDF style constants
│   └── tailorSuggestions.js         # Static bullet scaffolds (no-AI fallback)
└── index.css                        # All styling (Tailwind v4 + custom CSS variables)
```

---

## Tech stack

- **React 19** + **Vite 8** (Rolldown-powered)
- **Tailwind CSS v4** (via `@tailwindcss/vite`)
- **lucide-react** for icons
- **@react-pdf/renderer** for PDF generation
- **nanoid** for stable IDs
- **State**: React Context + `useReducer` (no Redux), `localStorage` persistence
- **AI**: vanilla `fetch` + Server-Sent-Events (no SDK dependency)

---

## Roadmap

Things on deck for the next iterations:

- [ ] Lazy-split `@react-pdf/renderer` to drop initial JS from 1.7 MB → ~250 KB
- [ ] LinkedIn profile import (paste a public URL → prefill)
- [ ] Cover letter generator that reuses resume data
- [ ] "Recruiter 6-second view" — overlay showing what's visible in the first scan
- [ ] Dark mode toggle for the builder UI (preview stays light)
- [ ] More templates (when needed — Classic covers 95% of ATS cases today)
- [ ] Optional Vercel Edge proxy for an "AI free quota" tier (5 requests/day per IP)

---

## Contributing

Issues and PRs welcome. If you'd like to add a feature, please open an issue
first to discuss the approach — the codebase prioritises ATS safety, real
text in the PDF, and tight bundle size.

---

## License

MIT — do whatever you want, just don't blame me if your resume doesn't get
you the job. (It will. Probably.)
