import type { CSSProperties } from "react";

export default function Philosophy() {
  return (
    <section className="section" id="philosophy" aria-labelledby="philosophy-title">
      <div className="wrap">
        <div className="section-head reveal">
          <p className="eyebrow">The approach</p>
          <h2 id="philosophy-title">Editing is half the job.<br />The other half is thinking.</h2>
          <p className="section-lede">
            Anyone can cut footage. What separates a video people finish from one they abandon at 0:40 is the thinking behind the cuts: what to open with, what to remove, where to let the viewer breathe, and where to ask for the click.
          </p>
        </div>
        <div className="philosophy-grid">
          <article className="pillar reveal">
            <span className="pillar-index">01</span>
            <h3>Hook</h3>
            <p>The first 15 seconds decide the rest. I design them on purpose.</p>
          </article>
          <article className="pillar reveal" style={{ "--d": "80ms" } as CSSProperties}>
            <span className="pillar-index">02</span>
            <h3>Flow</h3>
            <p>Every second either earns the next one or gets cut.</p>
          </article>
          <article className="pillar reveal" style={{ "--d": "160ms" } as CSSProperties}>
            <span className="pillar-index">03</span>
            <h3>Finish</h3>
            <p>The viewer arrives at your CTA still paying attention.</p>
          </article>
        </div>
        <div className="philosophy-note reveal">
          <p>I’m a video editor first. But I don’t take a timeline without taking a view on it. Before I edit, I read your script or transcript and decide on the structure. Then I cut, and I’ll tell you why I cut it that way.</p>
        </div>
      </div>
    </section>
  );
}
