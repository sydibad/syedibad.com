import workJson from "../data/work.json";

type WorkItem = {
  title: string;
  description: string;
  videoUrl?: string;
  poster?: string;
  result?: string;
};

export default function Work() {
  const work = workJson as unknown as WorkItem[];
  if (!Array.isArray(work) || work.length === 0) return null;
  return (
    <section className="section" id="work" aria-labelledby="work-title">
      <div className="wrap">
        <div className="section-head reveal">
          <p className="eyebrow">The work</p>
          <h2 id="work-title">Edits for creators and founders.</h2>
          <p className="section-lede">Press play.</p>
        </div>
        <div className="work-grid">
          {work.map((item, index) => (
            <article className="work-card reveal" key={item.title} style={{ "--d": `${index * 90}ms` } as React.CSSProperties}>
              <div className="work-media">
                {item.videoUrl ? (
                  <video className="work-video" src={item.videoUrl} muted loop playsInline poster={item.poster} />
                ) : (
                  <span className="work-poster" aria-hidden="true" />
                )}
              </div>
              <div className="work-body">
                <h3>{item.title}</h3>
                <p>{item.description}</p>
                {item.result ? <p className="work-result">{item.result}</p> : null}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
