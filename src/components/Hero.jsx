import './Hero.css';

const STATS = [
  { value: '$2.4M', label: 'Savings identified' },
  { value: '1,200+', label: 'Audits run' },
  { value: '23%', label: 'Avg monthly savings' },
  { value: '60s', label: 'Time to audit' },
];

export default function Hero() {
  return (
    <section className="hero section" aria-labelledby="hero-headline">
      {/* Background orbs */}
      <div className="hero__orb hero__orb--1" aria-hidden="true" />
      <div className="hero__orb hero__orb--2" aria-hidden="true" />
      <div className="hero__orb hero__orb--3" aria-hidden="true" />

      <div className="container hero__content">
        <div className="hero__badge badge badge-purple animate-fade-up">
          <span>⚡</span> Free · No login required · 60 seconds
        </div>

        <h1 id="hero-headline" className="hero__headline display animate-fade-up">
          Stop overpaying<br />
          for <span className="gradient-text">AI tools</span>
        </h1>

        <p className="hero__sub animate-fade-up">
          The free AI spend audit that tells you exactly where your team is wasting money on Cursor,
          Claude, ChatGPT, Copilot, and more — with specific actions to fix it.
        </p>

        <div className="hero__ctas animate-fade-up">
          <a href="#audit" className="btn btn-primary btn-lg">
            Audit my AI spend free →
          </a>
          <a href="#how-it-works" className="btn btn-ghost btn-lg">
            See how it works
          </a>
        </div>

        {/* Social proof strip */}
        <div className="hero__stats animate-fade-up" role="list">
          {STATS.map(s => (
            <div key={s.label} className="hero__stat" role="listitem">
              <span className="hero__stat-value gradient-text">{s.value}</span>
              <span className="hero__stat-label">{s.label}</span>
            </div>
          ))}
        </div>

        {/* Tool logos */}
        <div className="hero__logos animate-fade-up" aria-label="Supported AI tools">
          {['⌨️ Cursor', '🤖 Copilot', '🟠 Claude', '💬 ChatGPT', '✨ Gemini', '🌊 Windsurf'].map(t => (
            <span key={t} className="hero__logo-pill">{t}</span>
          ))}
        </div>
      </div>
    </section>
  );
}
