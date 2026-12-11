"use client";

import { useEffect, useRef, useState } from "react";

const BOOKING_URL =
  process.env.NEXT_PUBLIC_BOOKING_URL ||
  "https://calendar.app.google/WKwpcwo9AXpLCxcp8";

export function useBookingModal() {
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  const openModal = (event: React.MouseEvent) => {
    openerRef.current = event.currentTarget as HTMLElement;
    setOpen(true);
  };

  const closeModal = () => {
    setOpen(false);
    openerRef.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeModal();
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open]);

  return { open, openModal, closeModal, closeRef };
}

export function BookingModal({
  open,
  closeModal,
  closeRef,
}: {
  open: boolean;
  closeModal: () => void;
  closeRef: React.RefObject<HTMLButtonElement | null>;
}) {
  if (!open) return null;
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closeModal();
      }}
    >
      <div
        className="booking-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-title"
      >
        <div className="booking-modal-head">
          <div>
            <p className="eyebrow">Book a call</p>
            <h2 id="booking-title">Pick a time that works.</h2>
          </div>
          <button ref={closeRef} className="modal-close" onClick={closeModal} aria-label="Close booking dialog">
            <span aria-hidden="true">×</span>
          </button>
        </div>
        <p className="booking-modal-lede">
          A 20-minute call to understand your channel, your audience and what the video needs to do.
        </p>
        <iframe
          className="booking-frame"
          src={BOOKING_URL}
          title="Google Calendar appointment scheduling"
          loading="lazy"
        />
        <a className="booking-fallback" href={BOOKING_URL} target="_blank" rel="noopener noreferrer">
          Open the scheduler in a new tab →
        </a>
      </div>
    </div>
  );
}
