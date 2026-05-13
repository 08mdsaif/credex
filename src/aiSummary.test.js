import { describe, it, expect, vi } from 'vitest';

// We test the fallback summary logic which is deterministic and doesn't need API keys.
// The generateAISummary function uses import.meta.env which works under Vitest.

// ─── Mock the module to expose the fallback function ───
// Since generateFallbackSummary is not exported, we test it through generateAISummary
// by ensuring the API key is not set (triggering the fallback path).

describe('AI Summary — fallback behavior', () => {
  it('should return an optimal summary when savings are low', async () => {
    // Dynamically import so Vitest env is set
    const { generateAISummary } = await import('./aiSummary.js');

    const auditData = {
      results: {
        cursor: { toolName: 'Cursor', currentSpend: 20, plan: 'pro' },
      },
      totalCurrentSpend: 20,
      totalMonthlySavings: 5,
      teamSize: 1,
      useCase: 'coding',
      isOptimal: true,
      isHighSavings: false,
    };

    const summary = await generateAISummary(auditData);
    expect(typeof summary).toBe('string');
    expect(summary.length).toBeGreaterThan(20);
    expect(summary).toContain('efficiently');
  });

  it('should return a high-savings summary when savings are significant', async () => {
    const { generateAISummary } = await import('./aiSummary.js');

    const auditData = {
      results: {
        cursor: { toolName: 'Cursor', currentSpend: 400, plan: 'business' },
        chatgpt: { toolName: 'ChatGPT', currentSpend: 600, plan: 'team' },
      },
      totalCurrentSpend: 1000,
      totalMonthlySavings: 600,
      teamSize: 10,
      useCase: 'mixed',
      isOptimal: false,
      isHighSavings: true,
    };

    const summary = await generateAISummary(auditData);
    expect(typeof summary).toBe('string');
    expect(summary).toContain('$600');
    expect(summary).toContain('$7200');
  });

  it('should return a moderate summary for mid-range savings', async () => {
    const { generateAISummary } = await import('./aiSummary.js');

    const auditData = {
      results: {
        claude: { toolName: 'Claude', currentSpend: 100, plan: 'pro' },
      },
      totalCurrentSpend: 100,
      totalMonthlySavings: 30,
      teamSize: 3,
      useCase: 'research',
      isOptimal: false,
      isHighSavings: false,
    };

    const summary = await generateAISummary(auditData);
    expect(typeof summary).toBe('string');
    expect(summary).toContain('$30');
    expect(summary).toContain('$360');
  });
});
