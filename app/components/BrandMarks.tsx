import {
  siApplepodcasts,
  siFiverr,
  siInstagram,
  siSpotify,
  siTiktok,
  siUpwork,
  siYoutube,
} from "simple-icons";
import type { SimpleIcon } from "simple-icons";

type Props = {
  icon: SimpleIcon;
  size?: number;
  className?: string;
};

export default function BrandMark({ icon, size = 22, className }: Props) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path d={icon.path} />
    </svg>
  );
}

export { siApplepodcasts, siFiverr, siInstagram, siSpotify, siTiktok, siUpwork, siYoutube };
