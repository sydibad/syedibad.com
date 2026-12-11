"use client";

import { useEffect, useRef, useState } from "react";

export default function ReelityMoment() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          setVisible(true);
          observer.disconnect();
        });
      },
      { threshold: 0.4 },
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="reelity-moment" aria-labelledby="reelity-title">
      <div className="wrap reelity-inner" ref={ref}>
        <p className="reelity-line" id="reelity-title">Need a full team?</p>
        <svg
          className={`reelity-arrow ${visible ? "is-drawn" : ""}`}
          viewBox="0 0 120 90"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M8 12 C 64 12, 88 34, 92 58 C 95 76, 72 84, 54 76"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            pathLength="100"
          />
          <path
            d="M54 76 L 44 69 M54 76 L 57 64"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
        <a className="reelity-btn" href="https://reelity.io" aria-label="Reelity — Syed’s studio" target="_blank" rel="noopener noreferrer">
          <span className="reelity-btn-label">Reelity</span>
          <span className="reelity-btn-icon" aria-hidden="true">↗</span>
        </a>
      </div>
    </section>
  );
}
