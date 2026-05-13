import { useState } from 'react';
import './FAQ.css';

const FAQS = [
  {
    q: 'Is this actually free?',
    a: 'Yes, completely free. No account required, no credit card, no hidden tier. We built this because helping you understand your AI spend is how Credex earns trust — not by charging for the audit.',
  },
  {
    q: 'Where does my data go?',
    a: 'Your tool selections and spend data are saved only in your browser (localStorage) until you choose to submit your email. If you share a report URL, identifying information (company, email) is stripped — only the tool names and savings numbers are visible publicly.',
  },
  {
    q: 'How accurate is the pricing data?',
    a: 'Every price in the audit engine is sourced from the official vendor pricing page with a date-stamp. We update pricing when vendors change their plans. You can see all sources in the PRICING_DATA.md file on our GitHub.',
  },
  {
    q: 'What does Credex do with my audit results?',
    a: 'If you submit your email and your audit shows significant savings (>$500/mo), a Credex team member may reach out to discuss how discounted AI credits could help you capture those savings. You are never contacted without opting in.',
  },
  {
    q: 'Why is Credex building this for free?',
    a: 'Credex sells discounted AI infrastructure credits from companies that overforecast or pivoted. The audit surfaces teams who are overspending on AI — those teams are our potential customers. It\'s a genuinely useful free tool that also happens to be a great lead-generation asset for us. Win-win.',
  },
];

export default function FAQ() {
  const [open, setOpen] = useState(null);
  return (
    <section className="section faq" aria-labelledby="faq-heading">
      <div className="container faq__inner">
        <div className="faq__header">
          <h2 id="faq-heading" className="display" style={{ fontSize: 'clamp(1.8rem,4vw,2.5rem)' }}>
            Common questions
          </h2>
          <p style={{ color: 'var(--text-2)', marginTop: 10 }}>Everything you need to know before running your audit.</p>
        </div>
        <div className="faq__list">
          {FAQS.map((faq, i) => (
            <div key={i} className={`faq__item${open === i ? ' faq__item--open' : ''}`}>
              <button
                className="faq__question"
                onClick={() => setOpen(open === i ? null : i)}
                aria-expanded={open === i}
                id={`faq-q-${i}`}
                aria-controls={`faq-a-${i}`}
              >
                <span>{faq.q}</span>
                <span className="faq__icon" aria-hidden="true">{open === i ? '−' : '+'}</span>
              </button>
              <div
                id={`faq-a-${i}`}
                role="region"
                aria-labelledby={`faq-q-${i}`}
                className="faq__answer"
                hidden={open !== i}
              >
                <p>{faq.a}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
