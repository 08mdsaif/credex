// Anthropic AI summary generation via server-side proxy or direct
// The prompt is kept lean and factual per PROMPTS.md

export async function generateAISummary(auditData) {
  const { results, totalCurrentSpend, totalMonthlySavings, teamSize, useCase } = auditData;

  // Build tool list string
  const toolLines = Object.entries(results)
    .filter(([k]) => !k.startsWith('_'))
    .map(([, r]) => `- ${r.toolName}: $${r.currentSpend}/mo (${r.plan})`)
    .join('\n');

  const prompt = `You are a concise, financially-literate AI spend advisor. Given this team's AI tool audit, write a 80-100 word personalized summary paragraph. Be specific about the numbers. Tone: professional but friendly. Never start with "I". Focus on the most impactful recommendation.

Team size: ${teamSize}
Primary use case: ${useCase}
Total current AI spend: $${totalCurrentSpend}/mo
Total potential monthly savings: $${totalMonthlySavings}/mo

Tools in use:
${toolLines}

Write only the summary paragraph, no headings or bullets.`;

  try {
    // Try Anthropic API via environment variable
    const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY;
    if (!apiKey) throw new Error('No API key');

    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
        'anthropic-dangerous-direct-browser-access': 'true',
      },
      body: JSON.stringify({
        model: 'claude-3-5-haiku-20241022',
        max_tokens: 200,
        messages: [{ role: 'user', content: prompt }],
      }),
    });

    if (!res.ok) throw new Error(`Anthropic API error: ${res.status}`);
    const data = await res.json();
    return data.content?.[0]?.text || generateFallbackSummary(auditData);
  } catch (err) {
    console.warn('AI summary fallback:', err.message);
    return generateFallbackSummary(auditData);
  }
}

// Templated fallback — always works
function generateFallbackSummary(auditData) {
  const { totalCurrentSpend, totalMonthlySavings, teamSize, useCase, isOptimal, isHighSavings } = auditData;

  if (isOptimal) {
    return `Your team of ${teamSize} is spending $${totalCurrentSpend}/mo on AI tools for ${useCase} work — and you're doing it efficiently. No major optimizations found. Your current stack appears well-matched to your usage. We'll notify you as new pricing changes or alternatives emerge that could benefit your setup.`;
  }

  if (isHighSavings) {
    return `Your team of ${teamSize} is currently spending $${totalCurrentSpend}/mo on AI tools for ${useCase}, with an estimated $${totalMonthlySavings}/mo ($${totalMonthlySavings * 12}/yr) in identifiable savings. The biggest wins come from plan right-sizing and tool consolidation. Credex can help you capture even more of these savings through discounted AI credits — this audit is a strong candidate for a consultation.`;
  }

  return `Your team of ${teamSize} spends $${totalCurrentSpend}/mo on AI tools for ${useCase}. Our audit found $${totalMonthlySavings}/mo ($${totalMonthlySavings * 12}/yr) in potential savings through plan downgrades and tool consolidation. The changes are low-risk and implementable within a week — no workflow disruption required.`;
}
