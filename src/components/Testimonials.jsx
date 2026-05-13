import './Testimonials.css';

// Mocked social proof — indicated as mocked per assignment spec
const TESTIMONIALS = [
  {
    quote: "Found $340/mo in savings in literally 90 seconds. We were paying for Copilot Enterprise for 8 devs when Business would've covered everything we actually used.",
    name: "Sarah K.",
    role: "CTO",
    company: "Fintech startup, 22 people",
    avatar: "SK",
    saving: "$340/mo",
  },
  {
    quote: "We had Claude Pro and ChatGPT Plus running in parallel for the same use case. The audit caught it immediately. Cancelled one, saved $20/seat across the team.",
    name: "Marcus R.",
    role: "Engineering Manager",
    company: "B2B SaaS, Series A",
    avatar: "MR",
    saving: "$200/mo",
  },
  {
    quote: "The AI summary nailed exactly why we were overstacked. Cursor Business + Copilot Enterprise for 6 devs was total overkill. Down to Cursor Pro now, happy.",
    name: "Priya S.",
    role: "Founder",
    company: "Dev tools startup, 8 people",
    avatar: "PS",
    saving: "$120/mo",
  },
];

export default function Testimonials() {
  return (
    <section id="testimonials" className="section" aria-labelledby="testimonials-heading">
      <div className="container">
        <div className="tm__header">
          <span className="badge badge-green">Social proof (mocked)</span>
          <h2 id="testimonials-heading" className="display tm__title">
            Teams saving real money
          </h2>
          <p className="tm__sub">Illustrative examples of the kinds of savings the audit typically finds.</p>
        </div>

        <div className="tm__grid" role="list">
          {TESTIMONIALS.map((t, i) => (
            <article key={i} className="tm__card card" role="listitem">
              <div className="tm__saving">{t.saving} found</div>
              <blockquote className="tm__quote">"{t.quote}"</blockquote>
              <div className="tm__author">
                <div className="tm__avatar" aria-hidden="true">{t.avatar}</div>
                <div>
                  <div className="tm__name">{t.name} · <span style={{ color: 'var(--text-3)' }}>{t.role}</span></div>
                  <div className="tm__company">{t.company}</div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
