"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import testimonialsJson from "../data/testimonials.json";

type Testimonial = {
  id: string;
  quote: string;
  name: string;
  role?: string;
};

const TESTIMONIALS = testimonialsJson as unknown as Testimonial[];

export default function Testimonials() {
  const [index, setIndex] = useState(0);
  const viewportRef = useRef<HTMLDivElement>(null);
  const drag = useRef({ startX: 0, delta: 0, active: false });
  const count = TESTIMONIALS.length;

  const goTo = (next: number) => setIndex(((next % count) + count) % count);
  const next = () => setIndex((value) => (value + 1) % count);
  const prev = () => setIndex((value) => (value - 1 + count) % count);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      next();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      prev();
    } else if (event.key === "Home") {
      event.preventDefault();
      goTo(0);
    } else if (event.key === "End") {
      event.preventDefault();
      goTo(count - 1);
    }
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    drag.current = { startX: event.clientX, delta: 0, active: true };
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!drag.current.active) return;
    drag.current.delta = event.clientX - drag.current.startX;
  };

  const onPointerUp = () => {
    if (!drag.current.active) return;
    drag.current.active = false;
    if (drag.current.delta < -48) next();
    if (drag.current.delta > 48) prev();
    drag.current.delta = 0;
  };

  return (
    <section className="section testimonials-section" id="testimonials" aria-labelledby="testimonials-title">
      <div className="wrap">
        <div className="section-head reveal">
          <p className="eyebrow">What clients say</p>
          <h2 id="testimonials-title">What it’s like working together.</h2>
          <p className="section-lede">Three clients, in their own words — the kind of things that don’t fit into a case study.</p>
        </div>
        <div className="testimonial-shell">
          <button className="testimonial-nav" type="button" aria-label="Previous recommendation" onClick={prev}>
            <span aria-hidden="true">←</span>
          </button>
          <div
            className="testimonial-viewport"
            ref={viewportRef}
            role="region"
            aria-roledescription="carousel"
            aria-label="Client recommendations"
            tabIndex={0}
            onKeyDown={onKeyDown}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          >
            <div className="testimonial-track" style={{ transform: `translateX(-${index * 100}%)` }}>
              {TESTIMONIALS.map((item, slide) => (
                <figure className="testimonial-card" key={item.id} aria-hidden={slide !== index}>
                  <span className="quote-mark" aria-hidden="true">“</span>
                  <blockquote>{item.quote}</blockquote>
                  <div className="testimonial-meta">
                    <p className="testimonial-name">{item.name}</p>
                    {item.role ? <p className="testimonial-role">{item.role}</p> : null}
                  </div>
                </figure>
              ))}
            </div>
          </div>
          <button className="testimonial-nav" type="button" aria-label="Next recommendation" onClick={next}>
            <span aria-hidden="true">→</span>
          </button>
        </div>
        <div className="testimonial-dots" role="tablist" aria-label="Choose a recommendation">
          {TESTIMONIALS.map((item, slide) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={slide === index}
              aria-label={`Show recommendation from ${item.name}`}
              className={slide === index ? "is-active" : ""}
              onClick={() => goTo(slide)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
