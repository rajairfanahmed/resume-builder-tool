# Deploying ResumeForge to Vercel

ResumeForge is a static Vite + React single-page app — no server, no database.
Deployment is a one-click affair.

## 1. Push to GitHub / GitLab / Bitbucket

Make sure the repo contains:

- `package.json`
- `vite.config.js`
- `vercel.json` (included — sets the SPA fallback and cache headers)

## 2. Import the project in Vercel

In the Vercel dashboard → **Add New Project** → **Import** your repo.

Vercel will auto-detect Vite. The settings should already be correct, but
double-check:

| Setting           | Value         |
| ----------------- | ------------- |
| Framework Preset  | Vite          |
| Build Command     | `npm run build` |
| Output Directory  | `dist`        |
| Install Command   | `npm install` |

Hit **Deploy**. That's it — the first build takes ~1 minute.

## 3. (Optional) Environment variables

ResumeForge is BYOK (Bring Your Own Key) for AI — users paste their own
OpenAI / Groq / Ollama key in the AI settings modal. Nothing ships server
side, which means **your Vercel deploy costs $0** even with AI on.

If you want to pre-fill the default provider for everyone, set these in
Vercel → Project → Settings → Environment Variables:

```
VITE_AI_DEFAULT_BASE_URL=https://api.groq.com/openai/v1
VITE_AI_DEFAULT_MODEL=llama-3.3-70b-versatile
```

(`.env.example` lists the same variables.)

## 4. Custom domain

Vercel → Project → Domains → add your domain. DNS instructions are shown
in the UI. SSL is automatic.

## Notes

- The AI key never leaves the user's browser — requests go straight to the
  provider they chose (OpenAI, Groq, OpenRouter, Ollama, …).
- All resume data is persisted in `localStorage` only.
- The site is fully client-side — no API routes, edge functions, or
  serverless workloads are used.
