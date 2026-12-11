"use client";

import metrics from "../data/metrics.json";
import { useEffect, useRef, useState } from "react";

const RADIUS = 74;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function Results() {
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
      { threshold: 0.3 },
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const retention = metrics.retention;
  const fiverr = metrics.fiverr;
  const upwork = metrics.upwork;

  return (
    <section className="section results" id="results" aria-labelledby="results-title">
      <div className="wrap" ref={ref}>
        <div className="section-head reveal">
          <p className="eyebrow">The number that matters</p>
          <h2 id="results-title">Views get people in the door.<br />Retention decides whether they stay.</h2>
          <p className="section-lede">
            On average, {retention}% of the audience is still watching when the call to action arrives in my edits.
          </p>
        </div>
        <div className="results-grid">
          <article className="result-card result-dial reveal">
            <svg className="result-gauge" viewBox="0 0 220 220" role="img" aria-label={`${retention} percent average audience retained until the CTA`}>
              <defs>
                <linearGradient id="dialGradient" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#eae9ef" />
                  <stop offset="100%" stopColor="#b9b8c2" />
                </linearGradient>
                <filter id="dialGlow" x="-40%" y="-40%" width="180%" height="180%">
                  <feGaussianBlur stdDeviation="6" result="blur" />
                  <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
                </filter>
              </defs>
              <circle className="result-track" cx="110" cy="110" r={RADIUS} />
              <circle
                className="result-progress"
                cx="110" cy="110" r={RADIUS}
                stroke="url(#dialGradient)"
                filter="url(#dialGlow)"
                strokeDasharray={CIRCUMFERENCE}
                strokeDashoffset={CIRCUMFERENCE * (1 - (retention / 100) * (visible ? 1 : 0))}
              />
              {[...Array(72)].map((_, index) => {
                const angle = (index / 72) * Math.PI * 2;
                const outer = RADIUS + 14;
                const inner = RADIUS + (index % 6 === 0 ? 4 : 7);
                return (
                  <line key={index} className="result-tick" x1={110 + Math.cos(angle) * inner} y1={110 + Math.sin(angle) * inner} x2={110 + Math.cos(angle) * outer} y2={110 + Math.sin(angle) * outer} />
                );
              })}
              <text x="110" y="104" className="result-value" textAnchor="middle">{retention}<tspan className="result-unit">%</tspan></text>
              <text x="110" y="134" className="result-caption" textAnchor="middle">retained</text>
            </svg>
            <p className="result-label">{metrics.retentionLabel}</p>
          </article>

          <article className="result-card result-arc reveal">
            <svg className="result-gauge result-gauge-arc" viewBox="0 0 220 150" role="img" aria-label={`${fiverr} out of 5 Fiverr rating`}>
              <defs>
                <linearGradient id="arcGradient" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#eae9ef" />
                  <stop offset="100%" stopColor="#b9b8c2" />
                </linearGradient>
              </defs>
              <path className="result-track" d="M 30 130 A 80 80 0 0 1 190 130" />
              <path
                className="result-progress"
                d="M 30 130 A 80 80 0 0 1 190 130"
                stroke="url(#arcGradient)"
                strokeDasharray="251.3"
                strokeDashoffset={251.3 * (1 - (fiverr / 5) * (visible ? 1 : 0))}
              />
              <text x="110" y="104" className="result-value" textAnchor="middle">{fiverr.toFixed(1)}<tspan className="result-unit"> / 5</tspan></text>
            </svg>
            <p className="result-label">{metrics.fiverrLabel}</p>
          </article>

          <article className="result-card result-bar reveal">
            <div className="result-bar-head">
              <span className="result-bar-value">{upwork}<span>%</span></span>
              <span className="result-bar-label">{metrics.upworkLabel}</span>
            </div>
            <div className="result-bar-track">
              <div className="result-bar-fill" style={{ width: `${visible ? upwork : 0}%` }} />
            </div>
            <p className="result-caption">Job Success Score on Upwork</p>
          </article>
        </div>
        <p className="result-footnote reveal">Retention figure is the average across client videos at the point the CTA appears.</p>
      </div>
    </section>
  );
}
