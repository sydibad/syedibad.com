import BrandMark, { siFiverr, siUpwork } from "./BrandMarks";
import ResultChart from "./ResultChart";

const RESULTS = [
  {
    chart: "retention" as const,
    value: "88",
    unit: "%",
    label: "Average audience retained until the CTA",
  },
  {
    chart: "rating" as const,
    value: "4.9",
    unit: "/5",
    label: "Average rating across 30+ client reviews",
    brand: "Fiverr" as const,
  },
  {
    chart: "success" as const,
    value: "100",
    unit: "%",
    label: "Job Success Score",
    brand: "Upwork" as const,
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
          {RESULTS.map((result, index) => (
            <article className="result-card reveal" key={result.label} style={{ "--d": `${index * 90}ms` } as React.CSSProperties}>
              <div className="result-chart">
                <ResultChart variant={result.chart} />
              </div>
              <div className="result-copy">
                <div className="result-value">
                  {result.value}
                  <span className="result-unit">{result.unit}</span>
                </div>
                <p className="result-label">{result.label}</p>
                {result.brand ? (
                  <p className="result-source">
                    <BrandMark icon={result.brand === "Fiverr" ? siFiverr : siUpwork} size={18} />
                    {result.brand}
                  </p>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
