import type { CSSProperties } from "react";
import Link from "next/link";
import workJson from "../data/work.json";

type WorkItem = {
  title: string;
  description: string;
  result?: string;
  href?: string;
  videoUrl?: string;
  poster?: string;
};

export default function Work() {
  const work = workJson as unknown as WorkItem[];
  if (!Array.isArray(work) || work.length === 0) return null;
  return (
    <section className="section" id="work" aria-labelledby="work-title">
      <div className="wrap">
        <div className="section-head reveal">
          <p className="eyebrow">Selected work</p>
          <h2 id="work-title">A few recent cuts.</h2>
          <p className="section-lede">Across all three formats, the same attention goes to structure, pacing and the moment the viewer decides to stay.</p>
        </div>
        <div className="work-grid">
          {work.map((item, index) => {
            const inner = (
              <article className="work-card reveal" style={{ "--d": `${index * 90}ms` } as CSSProperties}>
                <div className="work-media">
                  {item.videoUrl ? (
                    <video className="work-video" src={item.videoUrl} muted loop playsInline poster={item.poster} />
                  ) : (
                    <span className="work-poster" aria-hidden="true" />
                  )}
                  {item.href ? <span className="work-open" aria-hidden="true">↗</span> : null}
                </div>
                <div className="work-body">
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                  {item.result ? <p className="work-result">{item.result}</p> : null}
                </div>
              </article>
            );
            return item.href ? (
              <Link key={item.title} href={item.href} className="work-link" target="_blank" rel="noopener noreferrer">
                {inner}
              </Link>
            ) : (
              <div key={item.title}>{inner}</div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
