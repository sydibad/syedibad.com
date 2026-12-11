import type { CSSProperties } from "react";

const STEPS = [
  { number: "01", title: "We talk.", body: "A 20-minute call (or a message) to understand your channel, your audience and what the video needs to do." },
  { number: "02", title: "I plan before I cut.", body: "I go through the footage or script and send you a short structure outline, so we agree on direction before the work starts." },
  { number: "03", title: "I edit.", body: "You get a first cut with timestamped notes on the key decisions." },
  { number: "04", title: "We refine.", body: "Revision rounds until it’s right. Then final delivery in every format you need." },
];

export default function HowItWorks() {
  return (
    <section className="section" id="how-it-works" aria-labelledby="process-title">
      <div className="wrap">
        <div className="section-head reveal">
          <p className="eyebrow">How it works</p>
          <h2 id="process-title">From first message to final export.</h2>
        </div>
        <ol className="step-grid">
          {STEPS.map((step, index) => (
            <li className="step reveal" key={step.title} style={{ "--d": `${index * 90}ms` } as CSSProperties}>
              <span className="step-number">{step.number}</span>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
