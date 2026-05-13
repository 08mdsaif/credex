# Pricing Data Sources

Every price used in `src/auditEngine.js` is sourced from the vendor's official pricing page. All prices are per user/month in USD unless noted.

---

## Cursor
- Hobby (Free): $0/user/month — https://www.cursor.com/pricing — verified 2026-05-09
- Pro: $20/user/month — https://www.cursor.com/pricing — verified 2026-05-09
- Business: $40/user/month — https://www.cursor.com/pricing — verified 2026-05-09
- Enterprise: Custom pricing — https://www.cursor.com/pricing — verified 2026-05-09

## GitHub Copilot
- Individual: $10/user/month — https://github.com/features/copilot#pricing — verified 2026-05-09
- Business: $19/user/month — https://github.com/features/copilot#pricing — verified 2026-05-09
- Enterprise: $39/user/month — https://github.com/features/copilot#pricing — verified 2026-05-09

## Claude (Anthropic)
- Free: $0/user/month — https://www.anthropic.com/pricing — verified 2026-05-10
- Pro: $20/user/month — https://www.anthropic.com/pricing — verified 2026-05-10
- Max (5×): $100/user/month — https://www.anthropic.com/pricing — verified 2026-05-10
- Max (20×): $200/user/month — https://www.anthropic.com/pricing — verified 2026-05-10
- Team: $30/user/month — https://www.anthropic.com/pricing — verified 2026-05-10
- Enterprise: Custom pricing — https://www.anthropic.com/pricing — verified 2026-05-10

## ChatGPT (OpenAI)
- Plus: $20/user/month — https://openai.com/chatgpt/pricing/ — verified 2026-05-10
- Pro: $200/user/month — https://openai.com/chatgpt/pricing/ — verified 2026-05-10
- Team: $30/user/month — https://openai.com/chatgpt/pricing/ — verified 2026-05-10
- Enterprise: Custom pricing — https://openai.com/chatgpt/pricing/ — verified 2026-05-10

## Anthropic API Direct
- Pay-as-you-go (variable cost, per-token pricing) — https://www.anthropic.com/pricing#702e4f3d-9fcf-4be2-b2de-2e62fd0d0dba — verified 2026-05-10

## OpenAI API Direct
- Pay-as-you-go (variable cost, per-token pricing) — https://openai.com/api/pricing/ — verified 2026-05-10

## Google Gemini
- Free: $0/user/month — https://gemini.google.com/ — verified 2026-05-11
- Advanced (Google One AI Premium): $19.99/user/month — https://one.google.com/about/plans — verified 2026-05-11
- API Direct: Pay-as-you-go — https://ai.google.dev/pricing — verified 2026-05-11

## Windsurf (Codeium)
- Free: $0/user/month — https://windsurf.com/pricing — verified 2026-05-11
- Pro: $15/user/month — https://windsurf.com/pricing — verified 2026-05-11
- Teams: $20/user/month — https://windsurf.com/pricing — verified 2026-05-11

---

### Notes
- "Enterprise" plans are listed as `custom: true` in the engine and are flagged for manual review, not included in automated savings calculations.
- API-direct tools (Anthropic API, OpenAI API, Gemini API) use `variableCost: true` since pricing is per-token, not per-seat. Monthly spend is user-entered.
- All prices verified during the development week (2026-05-07 to 2026-05-13). Prices may change; the engine should be re-verified quarterly.
