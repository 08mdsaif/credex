import { describe, it, expect } from 'vitest';
import { runAudit, TOOLS, USE_CASES } from './auditEngine.js';

// ─── Test 1: Correct savings calculation for Cursor Business downgrade ───
describe('runAudit — savings calculations', () => {
  it('should recommend downgrading Cursor Business to Pro for small teams', () => {
    const formData = {
      teamSize: 3,
      useCase: 'coding',
      tools: {
        cursor: { enabled: true, plan: 'business', seats: 3, monthlySpend: 120 },
      },
    };
    const result = runAudit(formData);
    expect(result.totalMonthlySavings).toBeGreaterThan(0);
    expect(result.totalCurrentSpend).toBe(120);
    expect(result.totalAnnualSavings).toBe(result.totalMonthlySavings * 12);

    const cursorResult = result.results.cursor;
    expect(cursorResult).toBeDefined();
    const savingFindings = cursorResult.findings.filter(f => f.type === 'saving');
    expect(savingFindings.length).toBeGreaterThanOrEqual(1);
    expect(savingFindings[0].monthlySaving).toBe(60); // (40-20)*3 = 60
  });

  // ─── Test 2: Empty tools input returns zero savings ───
  it('should return zero savings when no tools are enabled', () => {
    const formData = {
      teamSize: 5,
      useCase: 'coding',
      tools: {},
    };
    const result = runAudit(formData);
    expect(result.totalMonthlySavings).toBe(0);
    expect(result.totalCurrentSpend).toBe(0);
    expect(result.totalAnnualSavings).toBe(0);
    expect(Object.keys(result.results)).toHaveLength(0);
  });

  // ─── Test 3: Disabled tools are skipped ───
  it('should skip tools that are not enabled', () => {
    const formData = {
      teamSize: 2,
      useCase: 'mixed',
      tools: {
        cursor: { enabled: false, plan: 'pro', seats: 2, monthlySpend: 40 },
        chatgpt: { enabled: true, plan: 'plus', seats: 1, monthlySpend: 20 },
      },
    };
    const result = runAudit(formData);
    expect(result.results.cursor).toBeUndefined();
    expect(result.results.chatgpt).toBeDefined();
    expect(result.totalCurrentSpend).toBe(20);
  });
});

// ─── Test 4: Overlap detection for multiple coding tools ───
describe('runAudit — cross-tool overlap detection', () => {
  it('should detect overlap when multiple coding tools are enabled', () => {
    const formData = {
      teamSize: 5,
      useCase: 'coding',
      tools: {
        cursor: { enabled: true, plan: 'pro', seats: 5, monthlySpend: 100 },
        github_copilot: { enabled: true, plan: 'business', seats: 5, monthlySpend: 95 },
      },
    };
    const result = runAudit(formData);

    // Should have an overlap entry
    expect(result.results['_overlap']).toBeDefined();
    const overlapFindings = result.results['_overlap'].findings;
    expect(overlapFindings.length).toBeGreaterThanOrEqual(1);
    expect(overlapFindings[0].type).toBe('saving');
    expect(overlapFindings[0].message).toContain('paying for');
  });
});

// ─── Test 5: ChatGPT Pro downgrade suggestion ───
describe('runAudit — ChatGPT Pro downgrade', () => {
  it('should suggest downgrading ChatGPT Pro to Plus for solo users', () => {
    const formData = {
      teamSize: 1,
      useCase: 'writing',
      tools: {
        chatgpt: { enabled: true, plan: 'pro', seats: 1, monthlySpend: 200 },
      },
    };
    const result = runAudit(formData);
    const chatResult = result.results.chatgpt;
    expect(chatResult).toBeDefined();

    const questionFindings = chatResult.findings.filter(f => f.type === 'question');
    expect(questionFindings.length).toBeGreaterThanOrEqual(1);
    expect(questionFindings[0].monthlySaving).toBe(150);
  });
});

// ─── Test 6: TOOLS data structure integrity ───
describe('TOOLS constant', () => {
  it('should have valid plans with numeric prices for every tool', () => {
    for (const [key, tool] of Object.entries(TOOLS)) {
      expect(tool.name).toBeDefined();
      expect(tool.icon).toBeDefined();
      expect(typeof tool.plans).toBe('object');
      for (const [planKey, plan] of Object.entries(tool.plans)) {
        expect(typeof plan.price).toBe('number');
        expect(plan.label).toBeDefined();
      }
    }
  });
});

// ─── Test 7: USE_CASES structure ───
describe('USE_CASES constant', () => {
  it('should contain at least 4 use cases with value and label', () => {
    expect(USE_CASES.length).toBeGreaterThanOrEqual(4);
    for (const uc of USE_CASES) {
      expect(uc.value).toBeDefined();
      expect(uc.label).toBeDefined();
    }
  });
});

// ─── Test 8: Result metadata fields ───
describe('runAudit — output shape', () => {
  it('should return all expected metadata fields', () => {
    const formData = {
      teamSize: 10,
      useCase: 'mixed',
      tools: {
        claude: { enabled: true, plan: 'pro', seats: 10, monthlySpend: 200 },
      },
    };
    const result = runAudit(formData);
    expect(result).toHaveProperty('results');
    expect(result).toHaveProperty('totalCurrentSpend');
    expect(result).toHaveProperty('totalMonthlySavings');
    expect(result).toHaveProperty('totalAnnualSavings');
    expect(result).toHaveProperty('teamSize');
    expect(result).toHaveProperty('useCase');
    expect(result).toHaveProperty('isOptimal');
    expect(result).toHaveProperty('isHighSavings');
    expect(result).toHaveProperty('generatedAt');
    expect(typeof result.generatedAt).toBe('string');
  });
});
