import { percentileTier } from "@/utils/format";

const TIER_STROKE: Record<string, string> = {
  elite: "#34d399",
  strong: "#a3e635",
  average: "#fbbf24",
  weak: "#94a3b8",
};

interface ScoreRingProps {
  score: number;
  size?: number;
}

/** Circular gauge for a 0-100 fit score. */
export function ScoreRing({ score, size = 64 }: ScoreRingProps) {
  const stroke = 6;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, score));
  const offset = circumference * (1 - clamped / 100);
  const color = TIER_STROKE[percentileTier(score)];

  return (
    <div className="relative inline-flex" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-[stroke-dashoffset] duration-500"
        />
      </svg>
      <span
        className="absolute inset-0 flex items-center justify-center font-bold"
        style={{ color, fontSize: size * 0.28 }}
      >
        {score.toFixed(0)}
      </span>
    </div>
  );
}
