const WORDS = ["Retention", "Growth", "Framework", "Leads", "Social Media", "AVD"];

export default function GlassKeywords() {
  return (
    <div className="keyword-glass">
      <p className="sr-only">
        {WORDS.join(" · ")}
      </p>
      <div className="keyword-track" aria-hidden="true">
        {[0, 1].map((copy) => (
          <ul className="keyword-list" key={copy}>
            {WORDS.map((word) => (
              <li key={word}>{word}</li>
            ))}
          </ul>
        ))}
      </div>
      <span className="keyword-label" aria-hidden="true">What the work is built on</span>
    </div>
  );
}
