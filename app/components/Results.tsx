import Gauge from "./Gauge";

const RESULTS = [
  {
    value: 88,
    display: "88",
    unit: "%",
    label: "Average audience retained until the CTA",
  },
  {
    value: 4.9,
    max: 5,
    display: "4.9",
    unit: "/5",
    label: "Average rating across 30+ client reviews",
    note: "Fiverr",
  },
  {
    value: 100,
    display: "100",
    unit: "%",
    label: "Job Success Score",
    note: "Upwork",
  },
];

export default function Results() {
  return (
    <section className="section results" id="results" aria-labelledby="results-title">
      <div className="wrap">
        <div className="section-head reveal">
          <p className="eyebrow">The number that matters</p>
          <h2 id="results-title">Views get people in the door.<br />Retention decides whether they stay.</h2>
          <p className="section-lede">
            On average, 88% of the audience is still watching when the call to action arrives in my edits.
          </p>
        </div>
        <div className="results-grid">
          {RESULTS.map((result) => (
            <article className="result-card reveal" key={result.label}>
              <Gauge
                value={result.value}
                max={result.max}
                display={result.display}
                unit={result.unit}
                label={result.label}
              />
              {result.note ? <p className="result-brand">{result.note}</p> : null}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
