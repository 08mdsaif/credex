// ============================================================
// Audit Engine — AI Spend Audit Tool
// All pricing verified from official vendor pages (see PRICING_DATA.md)
// Prices are per user/month in USD
// ============================================================

export const TOOLS = {
  cursor: {
    name: 'Cursor',
    icon: '⌨️',
    plans: {
      hobby:      { label: 'Hobby (Free)', price: 0 },
      pro:        { label: 'Pro', price: 20 },
      business:   { label: 'Business', price: 40 },
      enterprise: { label: 'Enterprise', price: 0, custom: true },
    },
    useCases: ['coding'],
  },
  github_copilot: {
    name: 'GitHub Copilot',
    icon: '🤖',
    plans: {
      individual: { label: 'Individual', price: 10 },
      business:   { label: 'Business', price: 19 },
      enterprise: { label: 'Enterprise', price: 39 },
    },
    useCases: ['coding'],
  },
  claude: {
    name: 'Claude (Anthropic)',
    icon: '🟠',
    plans: {
      free:       { label: 'Free', price: 0 },
      pro:        { label: 'Pro', price: 20 },
      max5:       { label: 'Max (5×)', price: 100 },
      max20:      { label: 'Max (20×)', price: 200 },
      team:       { label: 'Team', price: 30 },
      enterprise: { label: 'Enterprise', price: 0, custom: true },
    },
    useCases: ['coding', 'writing', 'research', 'mixed'],
  },
  chatgpt: {
    name: 'ChatGPT (OpenAI)',
    icon: '💬',
    plans: {
      plus:       { label: 'Plus', price: 20 },
      pro:        { label: 'Pro', price: 200 },
      team:       { label: 'Team', price: 30 },
      enterprise: { label: 'Enterprise', price: 0, custom: true },
    },
    useCases: ['coding', 'writing', 'data', 'research', 'mixed'],
  },
  anthropic_api: {
    name: 'Anthropic API Direct',
    icon: '🔌',
    plans: {
      payg: { label: 'Pay-as-you-go', price: 0, variableCost: true },
    },
    useCases: ['coding', 'data', 'research', 'mixed'],
  },
  openai_api: {
    name: 'OpenAI API Direct',
    icon: '🔌',
    plans: {
      payg: { label: 'Pay-as-you-go', price: 0, variableCost: true },
    },
    useCases: ['coding', 'data', 'research', 'mixed'],
  },
  gemini: {
    name: 'Google Gemini',
    icon: '✨',
    plans: {
      free:  { label: 'Free', price: 0 },
      advanced: { label: 'Advanced (Google One AI Premium)', price: 19.99 },
      api:   { label: 'API Direct (pay-as-you-go)', price: 0, variableCost: true },
    },
    useCases: ['coding', 'writing', 'data', 'research', 'mixed'],
  },
  windsurf: {
    name: 'Windsurf (Codeium)',
    icon: '🌊',
    plans: {
      free: { label: 'Free', price: 0 },
      pro:  { label: 'Pro', price: 15 },
      teams: { label: 'Teams', price: 20 },
    },
    useCases: ['coding'],
  },
};

export const USE_CASES = [
  { value: 'coding',   label: 'Software / Coding' },
  { value: 'writing',  label: 'Writing & Content' },
  { value: 'data',     label: 'Data & Analytics' },
  { value: 'research', label: 'Research' },
  { value: 'mixed',    label: 'Mixed / General' },
];

// ── Audit Logic ──────────────────────────────────────────────

function auditCursor(entry) {
  const { plan, seats, monthlySpend } = entry;
  const findings = [];
  let potentialSavings = 0;

  if (plan === 'pro' && seats <= 2) {
    findings.push({
      type: 'info',
      message: `For ${seats} developer(s), Cursor Pro at $20/seat is the right tier.`,
    });
  }

  if (plan === 'business' && seats < 5) {
    const downgrade = (40 - 20) * seats;
    findings.push({
      type: 'saving',
      message: `Business plan costs $40/seat but Pro ($20/seat) covers all features for teams under 5. Consider downgrading.`,
      monthlySaving: downgrade,
    });
    potentialSavings += downgrade;
  }

  if (plan === 'business' && seats >= 5) {
    findings.push({
      type: 'info',
      message: `Business plan at $40/seat is appropriate for your team size of ${seats}.`,
    });
  }

  // Windsurf alternative for coding
  if ((plan === 'pro' || plan === 'business') && seats >= 3) {
    const cursorCost = (plan === 'pro' ? 20 : 40) * seats;
    const windsurfCost = 15 * seats;
    const diff = cursorCost - windsurfCost;
    if (diff > 0) {
      findings.push({
        type: 'alternative',
        message: `Windsurf Pro ($15/seat) offers similar AI coding features at ${Math.round((diff/cursorCost)*100)}% less. Worth evaluating.`,
        monthlySaving: diff,
      });
      // Only count if more significant
      if (diff > 20) potentialSavings += diff;
    }
  }

  // Credex credits
  if (monthlySpend > 100) {
    findings.push({
      type: 'credex',
      message: `Credex can source Cursor Business credits at a discount — teams spending $${monthlySpend}+/mo typically save 15–30%.`,
      monthlySaving: Math.round(monthlySpend * 0.2),
    });
    potentialSavings += Math.round(monthlySpend * 0.2);
  }

  return { findings, potentialSavings };
}

function auditGithubCopilot(entry) {
  const { plan, seats, monthlySpend } = entry;
  const findings = [];
  let potentialSavings = 0;

  if (plan === 'individual' && seats > 1) {
    findings.push({
      type: 'info',
      message: 'Individual plan is per-person; make sure each developer has their own seat.',
    });
  }

  if (plan === 'business' && seats === 1) {
    const saving = 19 - 10;
    findings.push({
      type: 'saving',
      message: `For a solo developer, Individual ($10/mo) vs Business ($19/mo) — you're paying $9 extra/mo for admin features you don't need.`,
      monthlySaving: saving,
    });
    potentialSavings += saving;
  }

  if (plan === 'enterprise' && seats < 10) {
    const saving = (39 - 19) * seats;
    findings.push({
      type: 'saving',
      message: `Enterprise ($39/seat) is overkill for ${seats} seats. Business ($19/seat) covers code review, security, and org policies. Save $${saving}/mo.`,
      monthlySaving: saving,
    });
    potentialSavings += saving;
  }

  // Cursor/Windsurf as alternative for code-heavy teams
  if (seats >= 3 && (plan === 'business' || plan === 'enterprise')) {
    const copilotCost = (plan === 'business' ? 19 : 39) * seats;
    const cursorCost = 20 * seats;
    if (cursorCost < copilotCost) {
      const diff = copilotCost - cursorCost;
      findings.push({
        type: 'alternative',
        message: `Cursor Pro ($20/seat) provides more agentic AI coding at lower cost than Copilot ${plan}. Net saving: $${diff}/mo for ${seats} devs.`,
        monthlySaving: diff,
      });
      potentialSavings += diff;
    }
  }

  return { findings, potentialSavings };
}

function auditClaude(entry) {
  const { plan, seats, useCase, monthlySpend } = entry;
  const findings = [];
  let potentialSavings = 0;

  if (plan === 'pro' && seats >= 5) {
    const teamCost = 30 * seats;
    const proCost = 20 * seats;
    if (teamCost < proCost) {
      // team is actually pricier per seat here — no saving
    }
    findings.push({
      type: 'info',
      message: `Team plan ($30/seat) adds centralized billing and admin. For ${seats} seats, evaluate if the admin overhead is worth it.`,
    });
  }

  if (plan === 'max5' && seats > 1) {
    findings.push({
      type: 'saving',
      message: `Claude Max is a per-person plan at $100/seat. For ${seats} people you're spending $${monthlySpend}/mo — confirm each person actually uses 5× Pro usage.`,
    });
  }

  if (plan === 'max20' && seats >= 1) {
    const downgrade = (200 - 100) * seats;
    findings.push({
      type: 'question',
      message: `Claude Max (20×) at $200/seat is the highest consumer tier. Unless you're running intensive autonomous agents, Max (5×) at $100/seat may suffice — potential saving: $${downgrade}/mo.`,
      monthlySaving: downgrade,
    });
    potentialSavings += downgrade;
  }

  if ((plan === 'pro' || plan === 'team') && useCase === 'coding' && seats >= 3) {
    findings.push({
      type: 'alternative',
      message: `For a coding team on Claude, consider Cursor Business (which includes Claude models) as an all-in-one coding IDE + AI bundle instead of separate subscriptions.`,
    });
  }

  if (monthlySpend > 200) {
    findings.push({
      type: 'credex',
      message: `Credex offers discounted Claude API credits for teams. At $${monthlySpend}/mo you could save ~20% via Credex's sourced credits.`,
      monthlySaving: Math.round(monthlySpend * 0.2),
    });
    potentialSavings += Math.round(monthlySpend * 0.2);
  }

  return { findings, potentialSavings };
}

function auditChatGPT(entry) {
  const { plan, seats, useCase, monthlySpend } = entry;
  const findings = [];
  let potentialSavings = 0;

  if (plan === 'plus' && seats === 1) {
    findings.push({
      type: 'info',
      message: 'ChatGPT Plus at $20/mo for solo use is the right personal tier.',
    });
  }

  if (plan === 'plus' && seats > 1) {
    findings.push({
      type: 'info',
      message: 'Note: ChatGPT Plus is a per-person plan. Verify each person has a separate subscription.',
    });
  }

  if (plan === 'pro' && seats === 1 && monthlySpend === 200) {
    findings.push({
      type: 'question',
      message: `ChatGPT Pro ($200/mo) gives unlimited access. Unless you're a heavy power user (data science, legal, creative heavy), Plus ($20/mo) + API credits may serve you better at a fraction of the cost.`,
      monthlySaving: 150,
    });
    potentialSavings += 150;
  }

  if (plan === 'team' && seats < 3) {
    const saving = (30 - 20) * seats;
    findings.push({
      type: 'saving',
      message: `Team plan ($30/seat) requires minimum 2 seats. For ${seats} seat(s), Plus ($20) is cheaper. Save $${saving}/mo.`,
      monthlySaving: saving,
    });
    potentialSavings += saving;
  }

  if (useCase === 'coding' && (plan === 'plus' || plan === 'team') && seats >= 2) {
    findings.push({
      type: 'alternative',
      message: `For coding teams, Cursor Pro ($20/seat) or GitHub Copilot Business ($19/seat) offer IDE-native AI that outperforms ChatGPT for code tasks — consider consolidating.`,
    });
  }

  return { findings, potentialSavings };
}

function auditAPIDirects(toolKey, entry) {
  const { monthlySpend } = entry;
  const findings = [];
  let potentialSavings = 0;
  const name = toolKey === 'anthropic_api' ? 'Anthropic' : 'OpenAI';

  if (monthlySpend < 50) {
    findings.push({
      type: 'info',
      message: `Your ${name} API spend of $${monthlySpend}/mo is low. No optimization needed — pay-as-you-go is the right choice.`,
    });
  } else if (monthlySpend >= 50 && monthlySpend < 500) {
    findings.push({
      type: 'info',
      message: `$${monthlySpend}/mo on ${name} API is moderate. Explore prompt caching and batching to reduce cost by 20–40%.`,
      monthlySaving: Math.round(monthlySpend * 0.25),
    });
    potentialSavings += Math.round(monthlySpend * 0.2);
  } else {
    const credexSaving = Math.round(monthlySpend * 0.22);
    findings.push({
      type: 'credex',
      message: `At $${monthlySpend}/mo on ${name} API, Credex's discounted API credits could save you ~22% ($${credexSaving}/mo). This is exactly where Credex is built to help.`,
      monthlySaving: credexSaving,
    });
    potentialSavings += credexSaving;
  }

  return { findings, potentialSavings };
}

function auditGemini(entry) {
  const { plan, seats, monthlySpend } = entry;
  const findings = [];
  let potentialSavings = 0;

  if (plan === 'advanced' && seats === 1) {
    findings.push({
      type: 'info',
      message: `Gemini Advanced ($19.99/mo via Google One AI Premium) is solid value if you're in the Google Workspace ecosystem.`,
    });
  }

  if (plan === 'advanced' && seats >= 3) {
    findings.push({
      type: 'alternative',
      message: `For ${seats} users on Gemini Advanced, Google Workspace Business plans bundle Gemini at lower per-seat cost. Check workspace.google.com/pricing.`,
      monthlySaving: Math.round(monthlySpend * 0.15),
    });
    potentialSavings += Math.round(monthlySpend * 0.15);
  }

  return { findings, potentialSavings };
}

function auditWindsurf(entry) {
  const { plan, seats, monthlySpend } = entry;
  const findings = [];
  let potentialSavings = 0;

  if (plan === 'free') {
    findings.push({ type: 'info', message: 'Windsurf Free — great for light use. No spend to optimize.' });
  }

  if (plan === 'teams' && seats < 4) {
    const saving = (20 - 15) * seats;
    findings.push({
      type: 'saving',
      message: `Windsurf Teams ($20/seat) vs Pro ($15/seat) — for ${seats} seats, Pro saves $${saving}/mo with similar individual features.`,
      monthlySaving: saving,
    });
    potentialSavings += saving;
  }

  return { findings, potentialSavings };
}

// ── Main audit function ──────────────────────────────────────

export function runAudit(formData) {
  const { tools, teamSize, useCase } = formData;
  const results = {};
  let totalMonthlySavings = 0;
  let totalCurrentSpend = 0;

  for (const [toolKey, entry] of Object.entries(tools)) {
    if (!entry.enabled || (!entry.monthlySpend && entry.plan === 'payg')) continue;

    const spend = parseFloat(entry.monthlySpend) || 0;
    totalCurrentSpend += spend;

    let auditResult = { findings: [], potentialSavings: 0 };

    switch (toolKey) {
      case 'cursor':         auditResult = auditCursor({ ...entry, monthlySpend: spend, useCase }); break;
      case 'github_copilot': auditResult = auditGithubCopilot({ ...entry, monthlySpend: spend, useCase }); break;
      case 'claude':         auditResult = auditClaude({ ...entry, monthlySpend: spend, useCase }); break;
      case 'chatgpt':        auditResult = auditChatGPT({ ...entry, monthlySpend: spend, useCase }); break;
      case 'anthropic_api':  auditResult = auditAPIDirects('anthropic_api', { ...entry, monthlySpend: spend }); break;
      case 'openai_api':     auditResult = auditAPIDirects('openai_api', { ...entry, monthlySpend: spend }); break;
      case 'gemini':         auditResult = auditGemini({ ...entry, monthlySpend: spend, useCase }); break;
      case 'windsurf':       auditResult = auditWindsurf({ ...entry, monthlySpend: spend, useCase }); break;
      default: break;
    }

    results[toolKey] = {
      toolName: TOOLS[toolKey]?.name || toolKey,
      icon: TOOLS[toolKey]?.icon || '🔧',
      currentSpend: spend,
      plan: entry.plan,
      seats: parseInt(entry.seats) || 1,
      ...auditResult,
    };
    totalMonthlySavings += auditResult.potentialSavings;
  }

  // Cross-tool analysis
  const enabledKeys = Object.keys(tools).filter(k => tools[k].enabled);

  // Duplicate coding tools
  const codingTools = enabledKeys.filter(k =>
    ['cursor', 'github_copilot', 'windsurf'].includes(k) && tools[k].enabled
  );
  if (codingTools.length >= 2) {
    const overlap = codingTools.map(k => TOOLS[k].name).join(' + ');
    const overlapSpend = codingTools.reduce((acc, k) => acc + (parseFloat(tools[k].monthlySpend) || 0), 0);
    const saving = Math.round(overlapSpend * 0.5);
    if (!results['_overlap']) results['_overlap'] = { findings: [], potentialSavings: 0 };
    results['_overlap'] = {
      toolName: '⚠️ Overlap Detected',
      icon: '⚠️',
      currentSpend: overlapSpend,
      plan: 'multiple',
      seats: parseInt(tools[codingTools[0]]?.seats) || 1,
      findings: [{
        type: 'saving',
        message: `You're paying for ${overlap} — all provide AI coding assistance. Pick one primary tool and potentially save ~$${saving}/mo by eliminating redundancy.`,
        monthlySaving: saving,
      }],
      potentialSavings: saving,
    };
    totalMonthlySavings += saving;
  }

  // Both Claude Pro + ChatGPT Plus
  if (
    tools.claude?.enabled && tools.chatgpt?.enabled &&
    ['pro','team'].includes(tools.claude?.plan) &&
    ['plus','team'].includes(tools.chatgpt?.plan)
  ) {
    const dupeSaving = 20;
    if (!results['_chat_overlap']) {
      results['_chat_overlap'] = {
        toolName: '⚠️ Chatbot Overlap',
        icon: '⚠️',
        currentSpend: 40,
        plan: 'multiple',
        seats: 1,
        findings: [{
          type: 'saving',
          message: `You're paying for both Claude Pro ($20) and ChatGPT Plus ($20). They have significant capability overlap. Most users find one sufficient — evaluate which fits your use case better and cancel the other.`,
          monthlySaving: dupeSaving,
        }],
        potentialSavings: dupeSaving,
      };
      totalMonthlySavings += dupeSaving;
    }
  }

  const isOptimal = totalMonthlySavings < 20;
  const isHighSavings = totalMonthlySavings >= 500;

  return {
    results,
    totalCurrentSpend,
    totalMonthlySavings,
    totalAnnualSavings: totalMonthlySavings * 12,
    teamSize: parseInt(teamSize) || 1,
    useCase,
    isOptimal,
    isHighSavings,
    generatedAt: new Date().toISOString(),
  };
}
