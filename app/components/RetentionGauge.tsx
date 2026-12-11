"use client";

import { useEffect, useRef, useState } from "react";

const SIZE = 208;
const RADIUS = 82;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function RetentionGauge({
  value = 88,
  label = "Average audience retained until the CTA",
}: {
  value?: number;
  label?: string;
}) {
  const [progress, setProgress] = useState(0);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) {
      setProgress(1);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          setProgress(1);
          observer.disconnect();
        });
      },
      { threshold: 0.35 },
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="gauge-card reveal" ref={ref}>
      <div className="gauge-card-top">
        <span className="eyebrow">Retention</span>
        <span className="gauge-dot" aria-hidden="true" />
      </div>
      <svg className="retention-gauge" viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={`${value}% average audience retained until the CTA`}>
        <circle className="gauge-track" cx={SIZE / 2} cy={SIZE / 2} r={RADIUS} />
        <circle
          className="gauge-progress"
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE * (1 - (value / 100) * progress)}
        />
        {[...Array(48)].map((_, index) => {
          const angle = (index / 48) * Math.PI * 2;
          const outer = RADIUS + 12;
          const inner = RADIUS + (index % 4 === 0 ? 3 : 6);
          return (
            <line
              key={index}
              className={`gauge-tick ${index % 4 === 0 ? "is-major" : ""}`}
              x1={SIZE / 2 + Math.cos(angle) * inner}
              y1={SIZE / 2 + Math.sin(angle) * inner}
              x2={SIZE / 2 + Math.cos(angle) * outer}
              y2={SIZE / 2 + Math.sin(angle) * outer}
            />
          );
        })}
      </svg>
      <div className="gauge-value">
        <span className="gauge-number">{value}</span>
        <span className="gauge-percent">%</span>
      </div>
      <p className="gauge-label">{label}</p>
    </div>
  );
}
