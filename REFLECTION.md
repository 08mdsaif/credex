# Reflection

## 1. The hardest bug you hit this week, and how you debugged it

The hardest bug was the cross-tool overlap detection in `auditEngine.js` silently failing to fire. The `runAudit()` function checks `enabledKeys.filter(k => ['cursor', 'github_copilot', 'windsurf'].includes(k) && tools[k].enabled)` to detect when a user pays for multiple coding-AI tools simultaneously. During testing, I noticed the overlap entry (`results['_overlap']`) was never being created even when I selected Cursor + Copilot.

**Hypothesis 1:** The `codingTools` filter was wrong. I logged it — it was returning the correct keys. Ruled out.

**Hypothesis 2:** The `codingTools.length >= 2` check was being evaluated before the individual tool audits populated `results`. I traced through the code and confirmed the check runs *after* individual audits — also not the issue.

**Hypothesis 3:** The `tools[k].enabled` check in the filter was receiving string `"true"` instead of boolean `true` from the form. I added `console.log(typeof tools.cursor.enabled)` and found it was indeed a string in some code paths because `usePersistedState` deserialized it correctly from localStorage, but the checkbox `onChange` handler was setting it as a string. The fix was adding `enabled: e.target.checked` (which returns a boolean) instead of `enabled: e.target.value` in `SpendForm.jsx`.

The key lesson: always validate the *types* of values at form boundaries, not just their truthiness. `"false"` is truthy in JavaScript, which made the bug invisible to simple boolean checks.

## 2. A decision you reversed mid-week, and what made you reverse it

I originally designed `aiSummary.js` to request structured JSON from the Anthropic API — a JSON object with `summary`, `recommendations[]`, and `urgency_score` fields. The plan was to render each field in a dedicated UI component (summary box, recommendation cards, urgency badge).

Mid-week (Day 4→6), I reversed this and switched to requesting a plain-text paragraph instead. Three things drove the reversal:

1. **Reliability:** Even with explicit schema instructions and "Respond ONLY with valid JSON" in the prompt, Claude returned valid JSON only ~85% of the time. The other 15% included markdown fences, conversational prefixes, or slightly malformed output. A regex fallback `response.match(/\{[\s\S]*\}/)` helped but wasn't bulletproof.
2. **Diminishing returns:** The structured fields (urgency score, recommendation bullets) added complexity but didn't meaningfully improve the UX over a well-written paragraph.
3. **Fallback parity:** My `generateFallbackSummary()` produces plain text. If the AI path returns JSON but the fallback returns text, I'd need two completely different rendering paths in `AuditResults`. Unifying on plain text simplified both the API path and the fallback.

The reversal took 30 minutes and eliminated an entire class of parsing bugs.

## 3. What you would build in week 2 if you had it

In week 2, I would build three things:

**Invoice parsing:** Add a file upload zone that accepts PDF/CSV invoices from AWS, Stripe, or SaaS vendors. Use a document extraction API (Anthropic's vision model or AWS Textract) to automatically populate the tool stack instead of manual entry. This removes the biggest friction point — users don't remember their exact plan tiers or monthly spend off the top of their head.

**Historical tracking dashboard:** Add Supabase Auth (OAuth with Google) so users can log in and save multiple audits over time. Build a dashboard with a line chart showing spend trends, and send automated monthly email alerts (via Resend, which is already in `package.json`) when their costs increase or a cheaper alternative emerges.

**Competitor benchmarking:** Aggregate anonymized audit data across all users to show benchmarks like "Companies your size typically spend $X/month on AI tools" and "You're in the top 20% of spenders." This transforms the tool from a one-time calculator into a recurring engagement loop and gives Credex powerful market data for sales conversations.

## 4. How you used AI tools

I used **GitHub Copilot** in VS Code for boilerplate generation — React component scaffolding, CSS property suggestions, and repetitive patterns like the per-tool audit functions in `auditEngine.js` where the structure is identical but the pricing thresholds differ. I also used **Anthropic Claude** (via the web interface) to brainstorm the system prompt for `aiSummary.js` and to review my architecture decisions.

**What I didn't trust AI with:** I wrote all the financial calculation logic in `auditEngine.js` manually. The savings formulas (e.g., `(40 - 20) * seats` for Cursor Business→Pro downgrade) need to exactly match the vendor pricing data, and a wrong calculation could erode user trust. I also wrote all tests manually — AI-generated tests tend to test what the code *does* rather than what it *should* do.

**When AI was wrong:** Copilot autocompleted a Supabase insert call as `supabase.from('leads').insert([...]).returning('*')`, which is the deprecated Supabase JS v1 syntax. In v2, `.returning()` doesn't exist — you chain `.select()` after `.insert()` to get the inserted row. I caught it immediately because the browser console threw `supabase.from(...).insert(...).returning is not a function`. The fix was removing `.returning('*')` since I didn't need the inserted data back.

## 5. Self-rating

- **Discipline (8/10):** Worked consistently across 7 days with a structured plan. Took one intentional rest day. The only miss: I underestimated documentation time and had to rush Day 7.
- **Code quality (7/10):** Clean separation of concerns (`auditEngine.js`, `aiSummary.js`, `supabaseClient.js`, `utils.js`), but the per-tool audit functions in `auditEngine.js` share a lot of structural similarity that could be DRY'd with a config-driven approach.
- **Design sense (9/10):** The UI uses a curated dark/light theme, Inter + Outfit typography, glassmorphism cards, gradient animations, and micro-interactions. It looks premium, not like a bootcamp project.
- **Problem-solving (8/10):** Debugged the overlap detection type coercion bug systematically with hypotheses, solved the AI JSON parsing issue by simplifying the approach, and built a robust fallback system. Lost time on the RLS policy issue on Day 1.
- **Entrepreneurial thinking (9/10):** The audit engine is designed around Credex's business model — every high-spend finding includes a "Credex can help" CTA. Lead capture, shareable results, and OG meta tags are all growth-oriented features, not just technical checkboxes.
