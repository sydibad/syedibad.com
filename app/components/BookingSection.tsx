"use client";

import { useEffect, useRef, useState } from "react";

const SCHEDULE_ID = process.env.NEXT_PUBLIC_BOOKING_SCHEDULE_ID || "WKwpcwo9AXpLCxcp8";
const EMBED_URL = `https://calendar.google.com/calendar/appointments/schedules/${SCHEDULE_ID}?gv=true`;
const BOOKING_URL = `https://calendar.app.google/${SCHEDULE_ID}`;

export default function BookingSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [failed, setFailed] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          observer.disconnect();
          timer.current = window.setTimeout(() => setFailed(true), 20000);
        });
      },
      { threshold: 0.3 },
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  const dismissTimer = () => {
    if (timer.current !== undefined) {
      window.clearTimeout(timer.current);
      timer.current = undefined;
    }
  };

  useEffect(() => dismissTimer, []);

  return (
    <section className="section booking-section" id="book" aria-labelledby="booking-title" ref={sectionRef}>
      <div className="wrap">
        <div className="booking-grid">
          <div className="booking-copy reveal">
            <p className="eyebrow">Book a call</p>
            <h2 id="booking-title">Pick a time that works.</h2>
            <p className="booking-lede">
              A short call to understand your channel, your audience and what the video needs to do. We’ll leave with a clear next step — whether it’s a full edit or a smaller test.
            </p>
            <ul className="booking-list">
              <li>The video, the viewer and the goal</li>
              <li>A realistic turnaround and delivery date</li>
              <li>One concrete recommendation before we hang up</li>
            </ul>
            <p className="booking-note">Karachi, Pakistan · UTC+5</p>
          </div>
          <div className="booking-panel reveal">
            <div className="booking-panel-head">
              <span>20-minute intro call</span>
              <span>Google Calendar</span>
            </div>
            <div className="booking-frame-wrap">
              {failed ? (
                <div className="booking-fallback" role="status">
                  <p>The calendar could not be loaded here.</p>
                  <a href={BOOKING_URL} target="_blank" rel="noopener noreferrer">Open the booking page →</a>
                </div>
              ) : (
                <iframe
                  className="booking-frame"
                  src={EMBED_URL}
                  title="Book a call with Syed Ibad — Google Calendar"
                  loading="eager"
                  referrerPolicy="no-referrer"
                  onLoad={dismissTimer}
                  onError={() => setFailed(true)}
                />
              )}
            </div>
            <p className="booking-foot">Times are shown in your local timezone.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
