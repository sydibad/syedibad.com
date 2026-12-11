"use client";

import { useEffect, useRef, useState } from "react";

const SIZE = 240;
const RADIUS = 92;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const TICKS = 72;

export default function Gauge({
  value,
  max = 100,
  display,
  unit,
  label,
  note,
}: {
  value: number;
  max?: number;
  display: string;
  unit?: string;
  label: string;
  note?: string;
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

  const ratio = Math.min(Math.max(value / max, 0), 1);

  return (
    <div className="gauge" ref={ref}>
      <svg className="gauge-svg" viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={`${display}${unit ? ` ${unit}` : ""} — ${label}`}>
        <circle className="gauge-track" cx={SIZE / 2} cy={SIZE / 2} r={RADIUS} />
        <circle
          className="gauge-arc"
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE * (1 - ratio * progress)}
        />
        {[...Array(TICKS)].map((_, index) => {
          const angle = (index / TICKS) * Math.PI * 2;
          const major = index % 6 === 0;
          const inner = RADIUS + 12;
          const outer = RADIUS + (major ? 26 : 18);
          return (
            <line
              key={index}
              className={`gauge-tick ${major ? "is-major" : ""}`}
              x1={SIZE / 2 + Math.cos(angle) * inner}
              y1={SIZE / 2 + Math.sin(angle) * inner}
              x2={SIZE / 2 + Math.cos(angle) * outer}
              y2={SIZE / 2 + Math.sin(angle) * outer}
            />
          );
        })}
      </svg>
      <div className="gauge-center">
        <span className="gauge-value">{display}</span>
        {unit ? <span className="gauge-unit">{unit}</span> : null}
      </div>
      <div className="gauge-caption">
        <p className="gauge-label">{label}</p>
        {note ? <p className="gauge-note">{note}</p> : null}
      </div>
    </div>
  );
}
