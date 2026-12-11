type Props = {
  href?: string;
  className?: string;
  children: React.ReactNode;
  ariaLabel?: string;
  onClick?: (event: React.MouseEvent<HTMLAnchorElement>) => void;
};

export default function BookingLink({ href = "#book", className, children, ariaLabel, onClick }: Props) {
  return (
    <a className={className} href={href} aria-label={ariaLabel} onClick={onClick}>
      {children}
    </a>
  );
}
