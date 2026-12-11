import type { CSSProperties } from "react";
import BrandMark, { siApplepodcasts, siInstagram, siSpotify, siTiktok, siYoutube } from "./BrandMarks";

type Service = {
  title: string;
  body: string;
  meta: string;
  logos: { name: string; icon: typeof siYoutube }[];
};

const SERVICES: Service[] = [
  {
    title: "Long-form editing",
    body: "YouTube videos, interviews and podcast episodes, structured for retention and paced for the platform. You get a clean export, captions and a cut you can publish without another look.",
    meta: "Typical turnaround: 3 days",
    logos: [{ name: "YouTube", icon: siYoutube }],
  },
  {
    title: "Short-form edits",
    body: "Hooks, captions and pacing built for the scroll. I pull the strongest moments from your long-form footage and cut them to stand alone on Shorts, Reels and TikTok.",
    meta: "Typical turnaround: 24 hours",
    logos: [
      { name: "Instagram", icon: siInstagram },
      { name: "TikTok", icon: siTiktok },
    ],
  },
  {
    title: "Podcast editing",
    body: "Audio cleanup, chapter edits and guest cuts that keep a conversation moving. For video podcasts, the same edit carries through to a polished episode and ready-made clips.",
    meta: "Audio and video",
    logos: [
      { name: "Spotify", icon: siSpotify },
      { name: "Apple Podcasts", icon: siApplepodcasts },
    ],
  },
];

export default function Services() {
  return (
    <section className="section" id="services" aria-labelledby="services-title">
      <div className="wrap">
        <div className="section-head reveal">
          <p className="eyebrow">What I do</p>
          <h2 id="services-title">Three formats. One standard.</h2>
          <p className="section-lede">
            The same retention-first thinking applies whether you’re publishing a 20-minute video, a 30-second cut or a long conversation. What changes is the pacing.
          </p>
        </div>
        <div className="service-grid">
          {SERVICES.map((service, index) => (
            <article className="service-card reveal" key={service.title} style={{ "--d": `${index * 90}ms` } as CSSProperties}>
              <div className="service-logos" aria-hidden="true">
                {service.logos.map((logo) => (
                  <span className="service-logo" key={logo.name} title={logo.name}>
                    <BrandMark icon={logo.icon} size={24} />
                  </span>
                ))}
              </div>
              <h3>{service.title}</h3>
              <p>{service.body}</p>
              <span className="service-meta">{service.meta}</span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
