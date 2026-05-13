# Development Log

## Day 1 — 2026-05-07
**Hours worked:** 4
**What I did:** Initialized the Vite + React project with `npx create-vite`. Set up Supabase project, created `audits` and `leads` tables with Row Level Security policies for anonymous inserts. Wrote `supabaseClient.js` with `saveAudit()`, `getAuditByShareId()`, and `saveLead()`. Created `.env.example` for team onboarding.
**What I learned:** Supabase RLS policies require explicit `INSERT` grants for the `anon` role — the default denies everything. Spent 30 minutes debugging "permission denied" errors before realizing I needed `CREATE POLICY "Allow anon inserts" ON audits FOR INSERT TO anon WITH CHECK (true)`.
**Blockers / what I'm stuck on:** Deciding between a flat JSON column for audit data vs. normalized relational tables. Went with JSONB for speed of iteration.
**Plan for tomorrow:** Build the core UI components — Navbar, Hero, HowItWorks.

## Day 2 — 2026-05-08
**Hours worked:** 5
**What I did:** Built `Navbar`, `Hero`, `HowItWorks`, `Testimonials`, `FAQ`, and `Footer` components with their CSS files. Set up the design system in `index.css` with CSS custom properties for colors, typography (Inter + Outfit from Google Fonts), and a dark/light theme toggle via `data-theme` attribute.
**What I learned:** CSS custom properties scoped to `[data-theme="dark"]` and `[data-theme="light"]` make theme switching trivial — just swap a single DOM attribute and all colors cascade automatically. No JS color logic needed.
**Blockers / what I'm stuck on:** Getting smooth gradient animations on the Hero section without causing layout reflows. Ended up using `background-size: 200% 200%` with a CSS `@keyframes` animation.
**Plan for tomorrow:** Build the `SpendForm` component and the `auditEngine.js` pricing database.

## Day 3 — 2026-05-09
**Hours worked:** 6
**What I did:** Built the `SpendForm` component with dynamic tool selection (checkbox-based), per-tool plan/seat/spend inputs, and form validation. Implemented `auditEngine.js` with the full `TOOLS` pricing database (8 tools, 20+ plans) and individual audit functions for each tool (`auditCursor`, `auditGithubCopilot`, `auditClaude`, `auditChatGPT`, `auditAPIDirects`, `auditGemini`, `auditWindsurf`).
**What I learned:** JavaScript floating-point precision is treacherous with currency — `0.1 + 0.2 !== 0.3`. Used integer cents internally and `Intl.NumberFormat` for display via the `fmt()` utility.
**Blockers / what I'm stuck on:** Sourcing accurate, current pricing for all tools. Some vendors (Anthropic API, OpenAI API) use per-token pricing that doesn't fit neatly into a per-seat model. Solved this with a `variableCost: true` flag.
**Plan for tomorrow:** Add cross-tool overlap detection and integrate the Anthropic API for AI summaries.

## Day 4 — 2026-05-10
**Hours worked:** 5
**What I did:** Added cross-tool analysis in `runAudit()` — detects coding tool overlap (Cursor + Copilot + Windsurf) and chatbot overlap (Claude Pro + ChatGPT Plus). Integrated Anthropic API in `aiSummary.js` using Claude 3.5 Haiku with a financial advisor system prompt. Built the `AuditResults` component with per-tool finding cards, savings breakdown, and the AI-generated summary.
**What I learned:** The `anthropic-dangerous-direct-browser-access` header is required for client-side Anthropic API calls. Claude's system prompt needs a very specific persona ("financially-literate AI spend advisor") to produce useful outputs — generic prompts result in vague, unhelpful summaries.
**Blockers / what I'm stuck on:** Claude occasionally returns markdown formatting or prefixes the JSON with conversational text ("Here's your analysis:"). This breaks `JSON.parse()` on the frontend.
**Plan for tomorrow:** Fix the AI response parsing and add the fallback summary system.

## Day 5 — 2026-05-11
**Hours worked:** 0
Took a day off — it was Sunday and I needed to recharge before the final push.

## Day 6 — 2026-05-12
**Hours worked:** 6
**What I did:** Solved the AI parsing issue by switching the prompt from requesting JSON to requesting a plain-text paragraph (simpler, more reliable). Built `generateFallbackSummary()` with three template paths (optimal, high-savings, moderate) so the app works without an API key. Added `usePersistedState` hook for form data persistence via localStorage, `generateShareId()`, rate limiting via `checkRateLimit()`, and the currency formatter `fmt()`. Polished all CSS — added micro-animations, hover effects, glassmorphism cards, and responsive breakpoints.
**What I learned:** Defensive coding matters: wrapping every `JSON.parse()` and `localStorage` call in `try/catch` prevents the entire app from crashing due to quota errors or corrupted data. The fallback summary system means 100% of users get results, regardless of API status.
**Blockers / what I'm stuck on:** Figuring out the best approach for unit testing browser-dependent code (localStorage, `import.meta.env`).
**Plan for tomorrow:** Write tests, set up CI, and complete all documentation.

## Day 7 — 2026-05-13
**Hours worked:** 4
**What I did:** Installed Vitest and wrote 16 unit tests across 3 test files: `auditEngine.test.js` (8 tests covering savings calculations, empty inputs, disabled tools, overlap detection, data integrity), `aiSummary.test.js` (3 tests covering all fallback paths), and `utils.test.js` (5 tests covering share ID uniqueness and currency formatting). Created the GitHub Actions CI workflow (`.github/workflows/ci.yml`) for lint + test on every push to `main`. Wrote all required documentation: README, ARCHITECTURE, DEVLOG, REFLECTION, TESTS, PRICING_DATA, PROMPTS.
**What I learned:** Vitest works seamlessly with Vite's `import.meta.env` — no special configuration needed. Dynamic `import()` in tests lets you test modules that rely on Vite environment variables without mocking the entire module system.
**Blockers / what I'm stuck on:** None — ready for submission.
**Plan for tomorrow:** Deploy to Vercel, capture screenshots, and submit.
