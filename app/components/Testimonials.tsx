import testimonialsJson from "../data/testimonials.json";

type Testimonial = {
  id: string;
  quote: string;
  name: string;
  role?: string;
  source?: string;
  date?: string;
};

const TESTIMONIALS = testimonialsJson as unknown as Testimonial[];

export default function Testimonials() {
  return (
    <section className="section testimonials-section" id="testimonials" aria-labelledby="testimonials-title">
      <div className="wrap">
        <div className="section-head reveal">
          <p className="eyebrow">What clients say</p>
          <h2 id="testimonials-title">A good edit shows up in the numbers.</h2>
          <p className="section-lede">4.9 on Fiverr across 30+ reviews. 100% Job Success on Upwork. Recommendations below.</p>
        </div>
        <div className="testimonial-grid">
          {TESTIMONIALS.map((item) => (
            <figure className="testimonial-card reveal" key={item.id}>
              <blockquote>{item.quote}</blockquote>
              <figcaption>
                <div>
                  {item.name ? <p className="testimonial-name">{item.name}</p> : null}
                  {item.role ? <p className="testimonial-role">{item.role}</p> : null}
                </div>
                {item.source ? <p className="testimonial-source">{item.source}{item.date ? ` · ${item.date}` : ""}</p> : null}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
