# System Architecture

## System Diagram

```mermaid
graph TD
    A["User (Browser)"] -->|"Selects tools, plans, seats"| B["React Frontend (Vite SPA)"]
    B -->|"formData object"| C["auditEngine.js — runAudit()"]
    C -->|"Per-tool audit functions"| D["TOOLS pricing DB (in-memory)"]
    D -->|"findings[] + potentialSavings"| C
    C -->|"Cross-tool overlap detection"| C
    C -->|"auditData"| E["aiSummary.js — generateAISummary()"]
    E -->|"HTTP POST /v1/messages"| F["Anthropic API (Claude 3.5 Haiku)"]
    F -->|"Summary text"| E
    E -->|"Fallback if API fails"| G["generateFallbackSummary()"]
    E -->|"summary string"| B
    B -->|"Lead data (email, company, role)"| H["supabaseClient.js — saveLead()"]
    H -->|"INSERT into leads table"| I[("Supabase PostgreSQL")]
    B -->|"Audit data + shareId"| J["supabaseClient.js — saveAudit()"]
    J -->|"INSERT into audits table"| I
    B -->|"Renders"| K["AuditResults component"]
    K -->|"Shareable URL /audit/:id"| B
```

## Data Flow: How a User's Input Becomes an Audit Result

1. **User Input:** The user opens the SPA, scrolls to the `SpendForm` component, and selects which AI tools they use (e.g., Cursor, Claude, ChatGPT). For each enabled tool, they pick a plan, enter seat count, and monthly spend.

2. **Form Submission:** `App.jsx` calls `handleSubmit(formData)` which passes the structured form data to `runAudit()` from `auditEngine.js`.

3. **Per-Tool Audit:** `runAudit()` iterates over enabled tools and dispatches to specialized audit functions (`auditCursor`, `auditGithubCopilot`, `auditClaude`, `auditChatGPT`, `auditAPIDirects`, `auditGemini`, `auditWindsurf`). Each function compares the user's plan/seats against pricing thresholds and returns an array of `findings` (typed as `saving`, `info`, `question`, `alternative`, or `credex`) with a calculated `potentialSavings`.

4. **Cross-Tool Analysis:** After individual audits, `runAudit()` checks for coding tool overlap (e.g., Cursor + Copilot + Windsurf) and chatbot overlap (Claude Pro + ChatGPT Plus), adding additional savings entries.

5. **AI Summary Generation:** The audit result is passed to `generateAISummary()` in `aiSummary.js`, which formats a prompt and sends it to Anthropic's Claude 3.5 Haiku model. If the API call fails (no key, timeout, error), `generateFallbackSummary()` returns a deterministic template-based summary using the audit numbers.

6. **Persistence:** `saveAudit()` and `saveLead()` in `supabaseClient.js` write to Supabase PostgreSQL tables (`audits` and `leads`). These are non-blocking — failures don't break the UX.

7. **Results Display:** The `AuditResults` component renders findings, savings totals, and the AI summary. The URL updates to `/audit/:shareId` via `history.pushState` for sharing.

## Why This Stack

| Layer | Choice | Rationale |
|-------|--------|-----------|
| **Frontend** | React 19 + Vite 8 | Instant HMR, minimal config, React's ecosystem for dynamic UI |
| **Styling** | Vanilla CSS with custom properties | Premium control over aesthetics, dark/light theme via `data-theme` attribute |
| **State** | Zustand + `usePersistedState` (localStorage) | Lightweight, no Redux boilerplate, form state persists across refreshes |
| **AI** | Anthropic Claude 3.5 Haiku | Fast, cheap, excellent at structured financial summaries |
| **Database** | Supabase (PostgreSQL) | Row Level Security for anonymous inserts, simple REST API, free tier |
| **Routing** | React Router DOM v7 | Client-side routing for the SPA |
| **Export** | html2canvas + jspdf | Client-side PDF generation without a server |

## What I'd Change for 10k Audits/Day

At 10k audits/day (~7 audits/minute), the current architecture would strain in two places: the Anthropic API (rate limits, latency) and Supabase free-tier write limits.

1. **Queue AI Summaries:** Move `generateAISummary()` to a background job queue (e.g., BullMQ on Redis or Supabase Edge Functions with Deno). Return the audit results instantly, then stream the AI summary in via Server-Sent Events or poll.

2. **Cache Common Audits:** Implement a Redis caching layer keyed by a hash of `(tools, plans, seats)`. Many audits will share identical tool combinations — serve cached results in <10ms.

3. **Supabase to Dedicated PostgreSQL:** Move to a dedicated Postgres instance (e.g., Supabase Pro or self-hosted) with connection pooling via PgBouncer to handle concurrent writes.

4. **CDN + Edge:** Deploy the static frontend to a CDN (Vercel Edge or Cloudflare Pages). Move the audit engine to an Edge Function so calculations happen at the nearest PoP.

5. **Observability:** Add structured logging (e.g., Axiom or Datadog) to track audit volume, API error rates, and p95 latency so I can detect degradation before users do.
