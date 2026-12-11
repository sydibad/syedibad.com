import type { CSSProperties } from "react";

const SERVICES = [
  {
    title: "Long-form editing",
    body: "YouTube videos, podcasts and interviews. Structured for retention, paced for the platform, and finished to a standard you can publish without another look.",
    meta: "Turnaround: 3 days",
    icon: "M4 5v14M9 5v14M14 5v14M19 5v14",
  },
  {
    title: "Shorts and Reels",
    body: "Hooks, captions and pacing built for the scroll. I pull the right moments from your long-form and cut them to stand alone on YouTube Shorts, Reels and TikTok.",
    meta: "Turnaround: 24 hours",
    icon: "M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Zm2 2v10h10V6H7Zm0 2h10v8H7V8Z",
  },
  {
    title: "Motion and animation",
    body: "Graphics, callouts and animation that explain a point faster than words, designed so they don't pull focus from the speaker.",
    meta: "Included where useful",
    icon: "M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8",
  },
  {
    title: "Strategy and creative direction",
    body: "Script feedback, structure, pacing, tone and visual direction. This is where the thinking happens, and it's what makes the edits perform.",
    meta: "Before the timeline",
    icon: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-2a7 7 0 1 0 0-14 7 7 0 0 0 0 14Z",
  },
];

export default function Services() {
  return (
    <section className="section" id="services" aria-labelledby="services-title">
      <div className="wrap">
        <div className="section-head reveal">
          <p className="eyebrow">What I do</p>
          <h2 id="services-title">One person handles the strategy and the edit.</h2>
          <p className="section-lede">No account managers and no handoffs. You work with the person doing the work.</p>
        </div>
        <div className="service-grid">
          {SERVICES.map((service, index) => (
            <article className="service-card reveal" key={service.title} style={{ "--d": `${index * 80}ms` } as CSSProperties}>
              <span className="service-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d={service.icon} />
                </svg>
              </span>
              <h3>{service.title}</h3>
              <p>{service.body}</p>
              <span className="service-meta">{service.meta}</span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
