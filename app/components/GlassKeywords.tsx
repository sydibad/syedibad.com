const WORDS = ["Retention", "Growth", "Framework", "Leads", "Social Media", "AVD"];

export default function GlassKeywords() {
  return (
    <div className="keyword-glass">
      <p className="sr-only">{WORDS.join(" · ")}</p>
      <span className="keyword-label" aria-hidden="true">Built on</span>
      <div className="keyword-viewport" aria-hidden="true">
        <div className="keyword-track">
          {[0, 1].map((copy) => (
            <ul className="keyword-list" key={copy}>
              {WORDS.map((word) => (
                <li key={word}>{word}</li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </div>
  );
}
