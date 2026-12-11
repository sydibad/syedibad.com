"use client";

import { useState } from "react";

const ITEMS = [
  {
    q: "How fast is the turnaround?",
    a: "Long-form in about 3 days, Shorts and Reels in 24 hours.",
  },
  {
    q: "How many revisions do I get?",
    a: "Several rounds are included, so we get it right.",
  },
  {
    q: "Do you work with my existing brand and style?",
    a: "Yes. Send me your references and I’ll match them, or I can build a style with you.",
  },
  {
    q: "What do you need from me?",
    a: "Raw footage or a link, any brand assets, and a sentence about what the video should achieve.",
  },
  {
    q: "What time zone are you in?",
    a: "Karachi (UTC+5). I overlap well with Europe, and US clients get a morning delivery.",
  },
];

export default function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="section faq-section" id="faq" aria-labelledby="faq-title">
      <div className="wrap faq-grid">
        <div className="faq-intro reveal">
          <p className="eyebrow">Questions</p>
          <h2 id="faq-title">The practical bits.</h2>
          <p className="section-lede">If yours isn’t here, ask on the call — it’s usually quicker than email.</p>
        </div>
        <div className="faq-list">
          {ITEMS.map((item, index) => {
            const isOpen = open === index;
            return (
              <div className={`faq-item ${isOpen ? "is-open" : ""}`} key={item.q}>
                <button
                  className="faq-q"
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`faq-a-${index}`}
                  id={`faq-q-${index}`}
                  onClick={() => setOpen(isOpen ? null : index)}
                >
                  <span>{item.q}</span>
                  <span className="faq-icon" aria-hidden="true" />
                </button>
                <div
                  className={`faq-a ${isOpen ? "is-open" : ""}`}
                  id={`faq-a-${index}`}
                  role="region"
                  aria-labelledby={`faq-q-${index}`}
                >
                  <div className="faq-a-inner"><p>{item.a}</p></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
