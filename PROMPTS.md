# LLM Prompts

## The Prompt Used in Production

This is the exact prompt sent to Anthropic's Claude 3.5 Haiku in `src/aiSummary.js`:

```
You are a concise, financially-literate AI spend advisor. Given this team's AI tool 
audit, write a 80-100 word personalized summary paragraph. Be specific about the 
numbers. Tone: professional but friendly. Never start with "I". Focus on the most 
impactful recommendation.

Team size: {teamSize}
Primary use case: {useCase}
Total current AI spend: ${totalCurrentSpend}/mo
Total potential monthly savings: ${totalMonthlySavings}/mo

Tools in use:
- Cursor: $100/mo (business)
- ChatGPT: $20/mo (plus)
...

Write only the summary paragraph, no headings or bullets.
```

### Model Configuration
```json
{
  "model": "claude-3-5-haiku-20241022",
  "max_tokens": 200
}
```

---

## Why I Wrote It This Way

### 1. Specific persona ("financially-literate AI spend advisor")
Generic prompts like "summarize this data" produce generic outputs. Assigning a specific financial advisor persona makes Claude use business language, reference dollar amounts precisely, and prioritize actionable recommendations over vague observations.

### 2. Word limit (80-100 words)
Without a word limit, Claude writes 300+ word essays. The summary sits in a single card in the UI — anything longer than ~100 words gets skipped by users. The tight constraint forces the model to prioritize the single most impactful recommendation.

### 3. "Never start with 'I'"
Claude's default behavior is to start responses with "I'd recommend..." or "I notice that...". This sounds like a chatbot, not a professional audit tool. Banning first-person openers forces a more authoritative tone ("Your team of 5 is spending...").

### 4. "Write only the summary paragraph"
This is the single most important instruction. Without it, Claude adds headers (`## Summary`), bullet points, or closing remarks. The frontend renders the response as-is inside a styled `<p>` tag — any markdown formatting would display as raw text.

### 5. Dynamic data injection
The prompt injects the actual audit numbers (team size, spend, tools list) directly. This is more reliable than asking Claude to "analyze" a JSON blob, which sometimes causes it to focus on the data structure rather than the content.

---

## What I Tried That Didn't Work

### Attempt 1: JSON output
```
Analyze this software stack and return a JSON object:
{
  "summary": "...",
  "recommendations": ["...", "..."],
  "urgency_score": 1-10
}
```
**Problem:** Claude returned valid JSON only ~85% of the time. The other 15% included:
- Markdown fences: `` ```json { ... } ``` ``
- Conversational padding: "Here's the analysis:\n{ ... }"
- Malformed keys: `"tips"` instead of `"recommendations"`

I wrote a regex fallback `response.match(/\{[\s\S]*\}/)` to extract JSON, but it was fragile. A `try/catch` around `JSON.parse()` would catch errors, but then I'd still need a fallback — at which point, why not just use the fallback directly?

**Resolution:** Switched to plain-text paragraph output. The fallback (`generateFallbackSummary`) also produces plain text, so both paths render identically in the UI.

### Attempt 2: No word limit
```
Given this team's AI tool audit, write a personalized summary.
```
**Problem:** Responses ranged from 50 to 400 words. Short responses felt empty; long ones overwhelmed the result card and pushed other findings below the fold.

**Resolution:** Added the "80-100 word" constraint. Claude respects this ~95% of the time. The remaining 5% are 110-120 words, which is still acceptable.

### Attempt 3: Generic persona
```
You are a helpful assistant. Summarize this data.
```
**Problem:** The output read like a Wikipedia article, not a financial audit. No urgency, no specific dollar amounts, no actionable advice.

**Resolution:** Switched to the financial advisor persona with explicit instructions to "be specific about the numbers" and "focus on the most impactful recommendation."

---

## Fallback Summary System

When the API is unavailable (no key, timeout, error), `generateFallbackSummary()` in `aiSummary.js` returns a deterministic template-based summary using three paths:

1. **Optimal** (`isOptimal: true`, savings < $20/mo): "Your team is spending efficiently..."
2. **High savings** (`isHighSavings: true`, savings ≥ $500/mo): "Significant savings identified..." with Credex CTA
3. **Moderate** (default): "Our audit found $X/mo in potential savings..."

This ensures 100% of users see a result, regardless of API status.
