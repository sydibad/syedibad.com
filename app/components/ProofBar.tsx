"use client";

import { useEffect, useRef, useState } from "react";

const ITEMS = [
  { value: 88, suffix: "%", label: "Average audience retained until the CTA" },
  { value: 4.9, suffix: "★", label: "Fiverr rating across 30+ reviews", decimals: 1 },
  { value: 100, suffix: "%", label: "Job Success Score on Upwork" },
];

export default function ProofBar() {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) {
      setActive(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          setActive(true);
          observer.disconnect();
        });
      },
      { threshold: 0.4 },
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="proof-bar" aria-label="Proof">
      <div className="wrap proof-grid" ref={ref}>
        {ITEMS.map((item) => (
          <div className="proof-item" key={item.label}>
            <div className="proof-number">
              <span className="proof-value">
                {active
                  ? item.decimals
                    ? item.value.toFixed(item.decimals)
                    : item.value
                  : item.decimals
                    ? "0.0"
                    : "0"}
              </span>
              <span className="proof-suffix">{item.suffix}</span>
            </div>
            <p className="proof-label">{item.label}</p>
          </div>
        ))}
      </div>
      <div className="wrap proof-platforms">
        <span>Fiverr</span>
        <span className="proof-platform-rule" aria-hidden="true" />
        <span>Upwork</span>
      </div>
    </section>
  );
}
