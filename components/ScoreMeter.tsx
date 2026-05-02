"use client";

import { motion } from "framer-motion";

function scoreColor(score: number): string {
  if (score < 5) return "#ef4444";
  if (score < 8) return "#eab308";
  return "#22c55e";
}

type Props = {
  score: number;
  max?: number;
  size?: number;
  stroke?: number;
  label?: string;
};

export function ScoreMeter({
  score,
  max = 10,
  size = 120,
  stroke = 8,
  label,
}: Props) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const clamped = Math.min(max, Math.max(0, score));
  const progress = c * (1 - clamped / max);
  const color = scoreColor(clamped);

  return (
    <div
      className="relative flex flex-col items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90 drop-shadow-[0_0_24px_rgba(99,102,241,0.15)]">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth={stroke}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: progress }}
          transition={{ duration: 1.15, ease: "easeOut" }}
        />
      </svg>
      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.15, duration: 0.4 }}
        className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"
      >
        <span className="text-2xl font-bold tabular-nums text-white">
          {clamped.toFixed(1)}
        </span>
        {label ? (
          <span className="text-[10px] font-medium uppercase tracking-wide text-gray-500">
            {label}
          </span>
        ) : null}
      </motion.div>
    </div>
  );
}

export function scoreHueClass(score: number): string {
  if (score < 5) return "text-red-400";
  if (score < 8) return "text-yellow-400";
  return "text-green-400";
}
