type ChartProps = {
  variant: "retention" | "rating" | "success";
};

const SILVER = "#eae9ef";
const MUTED = "rgba(234, 233, 239, 0.56)";
const GRID = "rgba(234, 233, 239, 0.10)";

export default function ResultChart({ variant }: ChartProps) {
  if (variant === "retention") {
    return (
      <svg className="result-svg" viewBox="0 0 320 180" role="img" aria-label="Retention curve: audience attention starts at 100% and settles at 88% by the call to action.">
        <defs>
          <linearGradient id="retention-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={SILVER} stopOpacity="0.20" />
            <stop offset="100%" stopColor={SILVER} stopOpacity="0" />
          </linearGradient>
        </defs>
        {[26, 62, 98, 134].map((y) => (
          <line key={y} x1="24" x2="304" y1={y} y2={y} stroke={GRID} strokeWidth="1" />
        ))}
        <path
          d="M24 26 C 84 28, 118 44, 160 62 S 246 86, 304 96 L304 142 L24 142 Z"
          fill="url(#retention-area)"
        />
        <path
          d="M24 26 C 84 28, 118 44, 160 62 S 246 86, 304 96"
          fill="none"
          stroke={SILVER}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <line x1="304" x2="304" y1="18" y2="142" stroke="rgba(234, 233, 239, 0.26)" strokeWidth="1" strokeDasharray="3 4" />
        <circle cx="304" cy="96" r="9" fill="none" stroke="rgba(234, 233, 239, 0.34)" strokeWidth="1" />
        <circle cx="304" cy="96" r="4.5" fill="#eae9ef" />
        <text x="292" y="84" textAnchor="end" fill={SILVER} fontSize="15" fontWeight="600" fontFamily="Manrope, sans-serif">
          88%
        </text>
        <text x="24" y="166" fill={MUTED} fontSize="10" fontFamily="Manrope, sans-serif">
          Start
        </text>
        <text x="164" y="166" fill={MUTED} fontSize="10" fontFamily="Manrope, sans-serif">
          Mid-video
        </text>
        <text x="304" y="166" textAnchor="end" fill={MUTED} fontSize="10" fontFamily="Manrope, sans-serif">
          CTA
        </text>
      </svg>
    );
  }

  if (variant === "rating") {
    return (
      <svg className="result-svg" viewBox="0 0 320 180" role="img" aria-label="Rating bar: 4.9 out of 5 across more than 30 client reviews.">
        <defs>
          <linearGradient id="rating-fill" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="rgba(234, 233, 239, 0.55)" />
            <stop offset="100%" stopColor={SILVER} />
          </linearGradient>
        </defs>
        <line x1="24" x2="304" y1="82" y2="82" stroke="rgba(234, 233, 239, 0.14)" strokeWidth="8" strokeLinecap="round" />
        <rect x="24" y="78" width="274" height="8" rx="4" fill="url(#rating-fill)" />
        {[1, 2, 3, 4, 5].map((tick) => {
          const x = 24 + (tick / 5) * 280;
          return (
            <g key={tick}>
              <line x1={x} x2={x} y1="70" y2="94" stroke="rgba(234, 233, 239, 0.22)" strokeWidth="1" />
              <text x={x} y="116" textAnchor="middle" fill={MUTED} fontSize="10" fontFamily="Manrope, sans-serif">
                {tick}
              </text>
            </g>
          );
        })}
        <text x="24" y="58" fill={SILVER} fontSize="15" fontWeight="600" fontFamily="Manrope, sans-serif">
          4.9
        </text>
        <text x="66" y="58" fill={MUTED} fontSize="10" fontFamily="Manrope, sans-serif">
          out of 5
        </text>
        <line x1="304" x2="304" y1="64" y2="100" stroke="rgba(234, 233, 239, 0.4)" strokeWidth="1" strokeDasharray="2 3" />
      </svg>
    );
  }

  return (
    <svg className="result-svg" viewBox="0 0 320 180" role="img" aria-label="Bar chart: a 100% Job Success Score on Upwork.">
      <line x1="24" x2="304" y1="142" y2="142" stroke="rgba(234, 233, 239, 0.18)" strokeWidth="1" />
      <line x1="24" x2="304" y1="40" y2="40" stroke="rgba(234, 233, 239, 0.16)" strokeWidth="1" strokeDasharray="3 4" />
      <rect x="146" y="40" width="28" height="102" rx="3" fill={SILVER} />
      <rect x="146" y="40" width="28" height="3" rx="1.5" fill="rgba(234, 233, 239, 0.55)" />
      <text x="304" y="30" textAnchor="end" fill={MUTED} fontSize="10" fontFamily="Manrope, sans-serif">
        100% ceiling
      </text>
      <text x="160" y="166" textAnchor="middle" fill={MUTED} fontSize="10" fontFamily="Manrope, sans-serif">
        Job Success Score
      </text>
    </svg>
  );
}
