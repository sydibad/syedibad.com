"use client";

import type { CSSProperties } from "react";
import { useEffect, useRef, useState } from "react";
import BookingLink from "./BookingLink";

type FormState = {
  name: string;
  email: string;
  channel: string;
  service: string;
  volume: string;
  message: string;
  honeypot: string;
};

const INITIAL: FormState = {
  name: "",
  email: "",
  channel: "",
  service: "",
  volume: "",
  message: "",
  honeypot: "",
};

export default function CtaCard() {
  const [form, setForm] = useState<FormState>(INITIAL);
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [error, setError] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const key = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
    const host = document.getElementById("cf-turnstile");
    if (!key || !host || (window as unknown as { turnstile?: unknown }).turnstile) return;
    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.onload = () => {
      (window as unknown as { turnstile: { render: (el: HTMLElement, opts: unknown) => void } }).turnstile.render(host, {
        sitekey: key,
        callback: (token: string) => {
          (window as unknown as { __turnstileToken?: string }).__turnstileToken = token;
        },
      });
    };
    document.head.appendChild(script);
  }, []);

  const update = (key: keyof FormState) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm((value) => ({ ...value, [key]: event.target.value }));
  };

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (form.honeypot) return;
    if (!form.name.trim() || !form.email.trim()) {
      setError("Add your name and an email address so I can reply.");
      return;
    }
    setStatus("sending");
    setError("");
    try {
      const token = (window as unknown as { __turnstileToken?: string }).__turnstileToken;
      const response = await fetch("/api/inquiry", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { "x-turnstile-token": token } : {}),
        },
        body: JSON.stringify(form),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.message || "Submission failed");
      }
      setStatus("success");
      setForm(INITIAL);
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error && err.message ? err.message : "Something went wrong on my end. Please email hello@syedibad.com.");
    }
  };

  return (
    <section className="section cta-section" id="contact" aria-labelledby="cta-title">
      <div className="wrap">
        <div className={`cta-card reveal ${status === "success" ? "is-success" : ""}`}>
          <div className="cta-visual">
            <div className="showreel-poster">
              <span className="showreel-label">Showreel 2026</span>
              <span className="showreel-play" aria-hidden="true">▶</span>
              <p>Edits for creators and founders.</p>
            </div>
          </div>
          <div className="cta-form-panel">
            <p className="eyebrow">Let’s work</p>
            <h2 id="cta-title">Want all this for yourself?</h2>
            <p className="cta-lede">Tell me about the channel and the video. I’ll reply personally, usually within a day.</p>
            {status === "success" ? (
              <div className="form-success" role="status">
                <strong>Got it.</strong>
                <p>I’ll read this properly and reply within 24 hours. If it’s urgent, book a call and we’ll talk this week.</p>
              </div>
            ) : (
              <form ref={formRef} onSubmit={onSubmit} noValidate>
                <div className="field-row">
                  <label className="field">
                    <span>Name</span>
                    <input name="name" value={form.name} onChange={update("name")} autoComplete="name" required />
                  </label>
                  <label className="field">
                    <span>Email</span>
                    <input name="email" type="email" value={form.email} onChange={update("email")} autoComplete="email" required />
                  </label>
                </div>
                <label className="field">
                  <span>Your channel or website <em>(optional)</em></span>
                  <input name="channel" value={form.channel} onChange={update("channel")} placeholder="https://…" />
                </label>
                <div className="field-row">
                  <label className="field">
                    <span>What do you need?</span>
                    <select name="service" value={form.service} onChange={update("service")}>
                      <option value="">Select a service</option>
                      <option>Long-form editing</option>
                      <option>Shorts and Reels</option>
                      <option>Podcast editing</option>
                      <option>Motion and animation</option>
                      <option>Strategy and creative direction</option>
                      <option>Not sure yet</option>
                    </select>
                  </label>
                  <label className="field">
                    <span>Videos per month</span>
                    <select name="volume" value={form.volume} onChange={update("volume")}>
                      <option value="">Select volume</option>
                      <option>Just one</option>
                      <option>2 to 4</option>
                      <option>5 to 10</option>
                      <option>10+</option>
                    </select>
                  </label>
                </div>
                <label className="field">
                  <span>Tell me about the project</span>
                  <textarea name="message" rows={5} value={form.message} onChange={update("message")} placeholder="Channel, audience, goal, timeline…" />
                </label>
                <div className="form-foot">
                  <button className="btn btn-primary" type="submit" disabled={status === "sending"}>
                    {status === "sending" ? "Sending…" : "Send inquiry"}
                  </button>
                  <BookingLink className="btn btn-ghost" href="#book">
                    Book a call
                  </BookingLink>
                  <p>I reply to every inquiry personally, usually within a day.</p>
                </div>
                <p className="form-error" role="alert">{error}</p>
                <div id="cf-turnstile" className="cf-turnstile" aria-hidden="true" />
                <div className="form-honeypot" aria-hidden="true">
                  <label>Website<input name="honeypot" value={form.honeypot} onChange={update("honeypot")} tabIndex={-1} autoComplete="off" /></label>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
