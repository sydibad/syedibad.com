"use client";

import testimonialsJson from "../data/testimonials.json";
import { useCallback, useRef, useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from "react";

type Testimonial = {
  id: string;
  quote: string;
  name?: string;
  role?: string;
  source?: string;
  date?: string;
  videoUrl?: string;
  showName?: boolean;
};

const testimonials = testimonialsJson as unknown as Testimonial[];

function youtubeId(url?: string) {
  if (!url) return "";
  const match = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([\w-]+)/);
  return match ? match[1] : "";
}

export default function Testimonials() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [activeVideo, setActiveVideo] = useState<string | null>(null);

  const count = testimonials.length;
  const go = useCallback((next: number) => {
    setIndex(((next % count) + count) % count);
  }, [count]);

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse") return;
    setDragging(true);
    setStartX(event.clientX);
  };
  const onPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    const delta = event.clientX - startX;
    if (Math.abs(delta) > 40) go(index + (delta < 0 ? 1 : -1));
    setDragging(false);
  };

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      go(index + 1);
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      go(index - 1);
    }
  };

  return (
    <section className="section testimonials-section" id="testimonials" aria-labelledby="testimonials-title">
      <div className="wrap">
        <div className="section-head reveal">
          <p className="eyebrow">What clients say</p>
          <h2 id="testimonials-title">A good edit is visible in the numbers.</h2>
          <p className="section-lede">4.9 on Fiverr across 30+ reviews. 100% Job Success on Upwork.</p>
        </div>
        <div className="testimonial-shell">
          <button className="testimonial-nav" onClick={() => go(index - 1)} aria-label="Previous testimonial">←</button>
          <div
            className={`testimonial-track ${dragging ? "is-dragging" : ""}`}
            ref={trackRef}
            style={{ transform: `translateX(-${index * 100}%)` }}
            role="region"
            aria-roledescription="carousel"
            aria-label="Client testimonials"
            tabIndex={0}
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
            onKeyDown={onKeyDown}
          >
            {testimonials.map((item) => {
              const videoId = youtubeId(item.videoUrl);
              return (
                <article className="testimonial-card reveal" key={item.id}>
                  <span className="quote-mark" aria-hidden="true">“</span>
                  <blockquote>{item.quote}</blockquote>
                  <footer>
                    <div>
                      {item.name && (item.showName === false ? null : <h3>{item.name}</h3>)}
                      {item.role ? <p>{item.role}</p> : null}
                    </div>
                    <p className="testimonial-source">{item.source}{item.date ? ` · ${item.date}` : ""}</p>
                  </footer>
                  {videoId ? (
                    <button className="testimonial-play" onClick={() => setActiveVideo(videoId)} aria-label="Play testimonial video">
                      <span aria-hidden="true">▶</span>
                    </button>
                  ) : null}
                </article>
              );
            })}
          </div>
          <button className="testimonial-nav testimonial-nav-next" onClick={() => go(index + 1)} aria-label="Next testimonial">→</button>
        </div>
        <div className="testimonial-dots" role="tablist" aria-label="Choose testimonial">
          {testimonials.map((item, i) => (
            <button key={item.id} role="tab" aria-selected={i === index} aria-label={`Testimonial ${i + 1}`} onClick={() => go(i)} className={i === index ? "is-active" : ""} />
          ))}
        </div>
      </div>
      {activeVideo ? (
        <div className="video-modal" role="dialog" aria-modal="true" aria-label="Testimonial video" onClick={() => setActiveVideo(null)}>
          <div className="video-modal-inner" onClick={(event) => event.stopPropagation()}>
            <iframe src={`https://www.youtube.com/embed/${activeVideo}?rel=0`} title="Testimonial video" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
            <button className="modal-close" onClick={() => setActiveVideo(null)} aria-label="Close video">×</button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
