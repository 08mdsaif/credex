import './HowItWorks.css';

const STEPS = [
  {
    num: '01',
    icon: '📋',
    title: 'Tell us your stack',
    desc: 'Select the AI tools your team pays for — Cursor, Claude, ChatGPT, Copilot, Gemini, and more. Add your plan, seats, and monthly spend.',
  },
  {
    num: '02',
    icon: '⚡',
    title: 'Instant audit',
    desc: 'Our engine checks every tool against your usage pattern. Are you on the right plan? Is there a cheaper alternative that fits? Are you overstacked?',
  },
  {
    num: '03',
    icon: '💡',
    title: 'Get actionable savings',
    desc: 'See exactly where you\'re overspending, what to switch or downgrade, and your total potential monthly and annual savings — with a 1-sentence reason for each.',
  },
  {
    num: '04',
    icon: '📤',
    title: 'Share or act on it',
    desc: 'Email the report to yourself, share the unique URL with your team, or book a Credex consultation if the savings are significant.',
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="section hiw" aria-labelledby="hiw-heading">
      <div className="container">
        <div className="hiw__header">
          <span className="badge badge-purple">How it works</span>
          <h2 id="hiw-heading" className="display hiw__title">
            From stack to savings<br />
            <span className="gradient-text">in 60 seconds</span>
          </h2>
          <p className="hiw__sub">No signup. No credit card. No dark patterns.</p>
        </div>

        <div className="hiw__steps" role="list">
          {STEPS.map((step, i) => (
            <div key={step.num} className="hiw__step card" role="listitem">
              <div className="hiw__step-num">{step.num}</div>
              <div className="hiw__step-icon" aria-hidden="true">{step.icon}</div>
              <h3 className="hiw__step-title">{step.title}</h3>
              <p className="hiw__step-desc">{step.desc}</p>
              {i < STEPS.length - 1 && <div className="hiw__connector" aria-hidden="true">→</div>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
