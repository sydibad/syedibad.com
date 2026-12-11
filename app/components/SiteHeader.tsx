"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import BookingLink from "./BookingLink";

const NAV = [
  { href: "#work", label: "Work" },
  { href: "#services", label: "Services" },
  { href: "#philosophy", label: "Approach" },
  { href: "#results", label: "Results" },
  { href: "#testimonials", label: "Reviews" },
];

export default function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <header className={`site-header ${scrolled ? "is-scrolled" : ""}`}>
        <div className="header-inner">
          <Link href="/" className="brand" aria-label="Syed Ibad — home">
            <img src="/logo.png" alt="Syed Ibad" width={1600} height={523} />
          </Link>

          <nav className="main-nav" aria-label="Primary">
            {NAV.map((item) => (
              <a key={item.href} href={item.href}>
                {item.label}
              </a>
            ))}
          </nav>

          <div className="header-actions">
            <BookingLink className="btn btn-primary btn-sm" href="#book">
              Book a call
            </BookingLink>
            <button
              className="menu-toggle"
              type="button"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mobileMenu"
              onClick={() => setMenuOpen((value) => !value)}
            >
              <span />
              <span />
            </button>
          </div>
        </div>

        <div className={`mobile-menu ${menuOpen ? "is-open" : ""}`} id="mobileMenu">
          <nav aria-label="Mobile">
            {NAV.map((item) => (
              <a key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>
                {item.label}
              </a>
            ))}
            <BookingLink className="mobile-menu-link" href="#book" onClick={() => setMenuOpen(false)}>
              Work with me
            </BookingLink>
          </nav>
          <div className="mobile-menu-foot">
            <BookingLink className="btn btn-primary" href="#book">
              Book a call
            </BookingLink>
            <p>Karachi, Pakistan · UTC+5</p>
          </div>
        </div>
      </header>
    </>
  );
}
