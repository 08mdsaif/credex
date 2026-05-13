import { useState } from 'react';
import { TOOLS, USE_CASES } from '../auditEngine.js';
import './SpendForm.css';

const DEFAULT_TOOL_ENTRY = (toolKey) => ({
  enabled: false,
  plan: Object.keys(TOOLS[toolKey].plans)[1] || Object.keys(TOOLS[toolKey].plans)[0],
  seats: 1,
  monthlySpend: '',
});

const DEFAULT_FORM = {
  teamSize: '',
  useCase: 'mixed',
  tools: Object.fromEntries(
    Object.keys(TOOLS).map(k => [k, DEFAULT_TOOL_ENTRY(k)])
  ),
};

export default function SpendForm({ onSubmit, loading, savedState, onStateChange }) {
  const [form, setForm] = useState(savedState || DEFAULT_FORM);

  const updateForm = (updates) => {
    const next = { ...form, ...updates };
    setForm(next);
    onStateChange?.(next);
  };

  const updateTool = (toolKey, field, value) => {
    const next = {
      ...form,
      tools: {
        ...form.tools,
        [toolKey]: { ...form.tools[toolKey], [field]: value },
      },
    };
    setForm(next);
    onStateChange?.(next);
  };

  // Auto-calculate spend for fixed-price plans
  const autoCalcSpend = (toolKey, plan, seats) => {
    const planData = TOOLS[toolKey]?.plans[plan];
    if (!planData?.variableCost && !planData?.custom && planData?.price > 0) {
      return String(planData.price * (parseInt(seats) || 1));
    }
    return form.tools[toolKey].monthlySpend;
  };

  const handleToggle = (toolKey) => {
    const enabled = !form.tools[toolKey].enabled;
    updateTool(toolKey, 'enabled', enabled);
  };

  const handlePlanChange = (toolKey, plan) => {
    const seats = form.tools[toolKey].seats;
    const newSpend = autoCalcSpend(toolKey, plan, seats);
    const next = {
      ...form,
      tools: {
        ...form.tools,
        [toolKey]: { ...form.tools[toolKey], plan, monthlySpend: newSpend },
      },
    };
    setForm(next);
    onStateChange?.(next);
  };

  const handleSeatsChange = (toolKey, seats) => {
    const plan = form.tools[toolKey].plan;
    const newSpend = autoCalcSpend(toolKey, plan, seats);
    const next = {
      ...form,
      tools: {
        ...form.tools,
        [toolKey]: { ...form.tools[toolKey], seats, monthlySpend: newSpend },
      },
    };
    setForm(next);
    onStateChange?.(next);
  };

  const enabledCount = Object.values(form.tools).filter(t => t.enabled).length;
  const isValid = form.teamSize && enabledCount > 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isValid) return;
    onSubmit(form);
  };

  return (
    <section id="audit" className="section" aria-labelledby="form-heading">
      <div className="container">
        <div className="form-header">
          <h2 id="form-heading" className="display" style={{ fontSize: 'clamp(1.8rem,4vw,2.8rem)' }}>
            Get your free <span className="gradient-text">AI spend audit</span>
          </h2>
          <p style={{ color: 'var(--text-2)', maxWidth: 520, margin: '12px auto 0' }}>
            Select every AI tool your team pays for. We'll tell you exactly where you're overspending and what to do about it.
          </p>
        </div>

        <form id="spend-audit-form" onSubmit={handleSubmit} noValidate>
          {/* ── Team info ── */}
          <div className="card sf-meta">
            <div className="sf-meta__row">
              <div className="form-group">
                <label htmlFor="teamSize" className="form-label">Team size</label>
                <input
                  id="teamSize"
                  type="number"
                  min="1"
                  max="10000"
                  className="form-input"
                  placeholder="e.g. 12"
                  value={form.teamSize}
                  onChange={e => updateForm({ teamSize: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="useCase" className="form-label">Primary use case</label>
                <select
                  id="useCase"
                  className="form-select"
                  value={form.useCase}
                  onChange={e => updateForm({ useCase: e.target.value })}
                >
                  {USE_CASES.map(uc => (
                    <option key={uc.value} value={uc.value}>{uc.label}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* ── Tool cards ── */}
          <div className="sf-tools">
            <p className="sf-tools__hint">
              <span>✓</span> Select all tools your team currently pays for
            </p>
            <div className="sf-tools__grid">
              {Object.entries(TOOLS).map(([toolKey, tool]) => {
                const entry = form.tools[toolKey];
                const isEnabled = entry.enabled;
                const planData = tool.plans[entry.plan];

                return (
                  <div
                    key={toolKey}
                    className={`sf-tool-card card${isEnabled ? ' sf-tool-card--active' : ''}`}
                    onClick={() => !isEnabled && handleToggle(toolKey)}
                    role="group"
                    aria-labelledby={`tool-label-${toolKey}`}
                  >
                    <div className="sf-tool-card__header">
                      <div className="sf-tool-card__identity">
                        <span className="sf-tool-card__icon" aria-hidden="true">{tool.icon}</span>
                        <span id={`tool-label-${toolKey}`} className="sf-tool-card__name">{tool.name}</span>
                      </div>
                      <label className="sf-toggle" title={isEnabled ? 'Remove tool' : 'Add tool'}>
                        <input
                          type="checkbox"
                          checked={isEnabled}
                          onChange={() => handleToggle(toolKey)}
                          aria-label={`Include ${tool.name}`}
                          onClick={e => e.stopPropagation()}
                        />
                        <span className="sf-toggle__track">
                          <span className="sf-toggle__thumb" />
                        </span>
                      </label>
                    </div>

                    {isEnabled && (
                      <div className="sf-tool-card__fields" onClick={e => e.stopPropagation()}>
                        <div className="sf-fields-row">
                          <div className="form-group" style={{ flex: 2 }}>
                            <label htmlFor={`plan-${toolKey}`} className="form-label">Plan</label>
                            <select
                              id={`plan-${toolKey}`}
                              className="form-select"
                              value={entry.plan}
                              onChange={e => handlePlanChange(toolKey, e.target.value)}
                            >
                              {Object.entries(tool.plans).map(([pk, p]) => (
                                <option key={pk} value={pk}>{p.label}</option>
                              ))}
                            </select>
                          </div>

                          {!planData?.variableCost && (
                            <div className="form-group" style={{ flex: 1 }}>
                              <label htmlFor={`seats-${toolKey}`} className="form-label">Seats</label>
                              <input
                                id={`seats-${toolKey}`}
                                type="number"
                                min="1"
                                className="form-input"
                                value={entry.seats}
                                onChange={e => handleSeatsChange(toolKey, e.target.value)}
                              />
                            </div>
                          )}
                        </div>

                        <div className="form-group">
                          <label htmlFor={`spend-${toolKey}`} className="form-label">
                            Monthly spend ($)
                            {planData?.price > 0 && !planData?.custom
                              ? <span className="sf-auto-label"> · auto-calculated</span>
                              : null
                            }
                          </label>
                          <div className="input-prefix">
                            <span>$</span>
                            <input
                              id={`spend-${toolKey}`}
                              type="number"
                              min="0"
                              step="0.01"
                              className="form-input"
                              placeholder={planData?.variableCost ? 'Enter actual spend' : planData?.custom ? 'Enter negotiated price' : '0'}
                              value={entry.monthlySpend}
                              onChange={e => updateTool(toolKey, 'monthlySpend', e.target.value)}
                            />
                          </div>
                          {planData?.price > 0 && !planData?.custom && (
                            <p className="sf-price-hint">
                              List price: ${planData.price}/seat × {entry.seats} seat{entry.seats != 1 ? 's' : ''} = ${planData.price * (parseInt(entry.seats) || 1)}/mo
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* ── Submit ── */}
          <div className="sf-submit">
            {enabledCount === 0 && (
              <p className="sf-submit__hint">← Select at least one AI tool above</p>
            )}
            <button
              type="submit"
              id="run-audit-btn"
              className="btn btn-primary btn-lg"
              disabled={!isValid || loading}
              aria-busy={loading}
            >
              {loading ? (
                <><span className="spinner" aria-hidden="true" /> Analyzing your spend…</>
              ) : (
                <>⚡ Run my free audit {enabledCount > 0 ? `(${enabledCount} tool${enabledCount > 1 ? 's' : ''})` : ''}</>
              )}
            </button>
            <p className="sf-submit__note">
              No account required. Your data stays in your browser unless you choose to save the report.
            </p>
          </div>
        </form>
      </div>
    </section>
  );
}
