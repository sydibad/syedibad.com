import type { CSSProperties } from "react";
import BookingLink from "./BookingLink";
import RetentionGauge from "./RetentionGauge";

export default function Hero() {
  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <p className="eyebrow reveal"><span className="mark" aria-hidden="true" />Video editor &amp; content strategist</p>
          <h1 id="hero-title" className="reveal" style={{ "--d": "80ms" } as CSSProperties}>
            I edit videos <br />people watch <br />to the end.
          </h1>
          <p className="hero-lede reveal" style={{ "--d": "160ms" } as CSSProperties}>
            Most editors cut what you filmed. I work out what the viewer should feel at every second, then cut to that. On average, 88% of the audience is still watching when the call to action arrives.
          </p>
          <div className="hero-actions reveal" style={{ "--d": "240ms" } as CSSProperties}>
            <a className="btn btn-primary" href="#contact">Start a project</a>
            <BookingLink className="btn btn-ghost" href="#book">
              Book a call
            </BookingLink>
          </div>
          <p className="hero-trust reveal" style={{ "--d": "320ms" } as CSSProperties}>
            Edited for creators, personal brands and fast-growing businesses across YouTube, Instagram and TikTok.
          </p>
        </div>
        <div className="hero-visual reveal" style={{ "--d": "420ms" } as CSSProperties}>
          <RetentionGauge />
        </div>
      </div>
    </section>
  );
}
