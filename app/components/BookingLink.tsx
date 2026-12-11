"use client";

import { BookingModal, useBookingModal } from "./BookingModal";

type Props = {
  href?: string;
  className?: string;
  children: React.ReactNode;
  ariaLabel?: string;
  onClick?: (event: React.MouseEvent<HTMLAnchorElement>) => void;
};

export default function BookingLink({ href, className, children, ariaLabel, onClick }: Props) {
  const { open, openModal, closeModal, closeRef } = useBookingModal();
  return (
    <>
      <a
        className={className}
        href={href}
        onClick={(event) => {
          onClick?.(event);
          if (event.defaultPrevented || !href) return;
          event.preventDefault();
          openModal(event);
        }}
        aria-label={ariaLabel}
      >
        {children}
      </a>
      <BookingModal open={open} closeModal={closeModal} closeRef={closeRef} />
    </>
  );
}
