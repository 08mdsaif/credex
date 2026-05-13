# SoftSell — AI Spend Audit Tool

## Summary
SoftSell is an AI-powered SaaS spend audit tool that helps teams instantly analyze their AI tool subscriptions (Cursor, Claude, ChatGPT, GitHub Copilot, Gemini, Windsurf, and more) and uncover cost-saving opportunities through plan downgrades, tool consolidation, and alternative suggestions. It generates personalized AI summaries via Anthropic's Claude API, captures leads through Supabase, and produces shareable audit reports — designed for budget-conscious founders, engineering managers, and IT procurement teams.

## Screenshots

> **Note:** Replace these paths with actual screenshots from your deployed app or local dev server.

![Hero Section](public/screenshot-hero.png)
![Audit Form](public/screenshot-form.png)
![Results Dashboard](public/screenshot-results.png)

## Quick Start

```bash
# 1. Clone the repo
git clone https://github.com/your-username/softsell.git
cd softsell

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env
# Edit .env with your Supabase URL/Key and Anthropic API key

# 4. Run locally
npm run dev

# 5. Run tests
npm test

# 6. Lint
npm run lint
```

### Deploy
Deploy to **Vercel** or **Netlify** by connecting your GitHub repo. The app is a static Vite/React SPA — no server-side rendering required. Set the environment variables (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_ANTHROPIC_API_KEY`) in your hosting provider's dashboard.

## Decisions (5 Trade-offs)

| # | Decision | Trade-off | Why |
|---|----------|-----------|-----|
| 1 | **Vite + React SPA** over Next.js SSR | No server-side rendering means weaker SEO, but this is a lead-capture tool, not a content site. | Faster dev velocity, simpler deployment, no server costs. |
| 2 | **Supabase** over Firebase | Locked into PostgreSQL vs flexible NoSQL. | Structured relational data fits audit/lead storage better; Row Level Security is excellent for anonymous inserts. |
| 3 | **Vanilla CSS** with CSS custom properties over Tailwind | More verbose, requires manual responsive breakpoints. | Full design control for premium aesthetics; no build-time utility class overhead. |
| 4 | **Anthropic Claude 3.5 Haiku** over GPT-4o-mini | Slightly higher per-token cost. | Better financial reasoning tone in summaries; the `generateFallbackSummary` function ensures the app works even without an API key. |
| 5 | **Client-side audit engine** over server-side | All pricing logic is visible in the browser bundle. | Zero latency for calculations, instant results UX. The AI summary is the only server call, and it gracefully degrades to a template fallback. |

## Deployed URL
[https://softsell-audit.vercel.app](https://softsell-audit.vercel.app)
