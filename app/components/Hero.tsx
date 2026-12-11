import type { CSSProperties } from "react";
import BookingLink from "./BookingLink";
import GlassKeywords from "./GlassKeywords";

export default function Hero() {
  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <p className="eyebrow eyebrow-chip"><span className="eyebrow-dot" aria-hidden="true" />Video editor &amp; content strategist</p>
          <h1 id="hero-title" className="reveal" style={{ "--d": "80ms" } as CSSProperties}>
            I edit videos people watch to the end.
          </h1>
          <p className="hero-lede reveal" style={{ "--d": "160ms" } as CSSProperties}>
            Most editors cut what you filmed. I work out what the viewer should feel at every second, then cut to that — so the video keeps working long after the thumbnail has done its job.
          </p>
          <div className="hero-actions reveal" style={{ "--d": "240ms" } as CSSProperties}>
            <a className="btn btn-primary" href="#contact">Start a project</a>
            <BookingLink className="btn btn-ghost" href="#book">
              Book a call
            </BookingLink>
          </div>
          <p className="hero-trust reveal" style={{ "--d": "320ms" } as CSSProperties}>
            Karachi, Pakistan · Working with creators and founders across YouTube, Instagram and TikTok.
          </p>
        </div>
        <div className="hero-figure reveal" style={{ "--d": "420ms" } as CSSProperties}>
          <img
            className="hero-portrait"
            src="/portrait.png"
            alt="Syed Ibad"
            width={819}
            height={907}
          />
          <GlassKeywords />
        </div>
      </div>
    </section>
  );
}
