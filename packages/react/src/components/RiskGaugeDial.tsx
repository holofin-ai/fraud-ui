import React from "react";
import type { FraudRiskLevel } from "@holofin/fraud-core";

export interface RiskGaugeDialProps {
  riskLevel: FraudRiskLevel;
  label?: string;
  className?: string;
}

const DIAL_CONFIG: Record<FraudRiskLevel, { dash: string; angle: number; toneClass: string }> = {
  high_risk: { dash: "88 100", angle: 158, toneClass: "hf-tone-high" },
  warning: { dash: "63 100", angle: 113, toneClass: "hf-tone-warning" },
  normal: { dash: "28 100", angle: 50, toneClass: "hf-tone-normal" },
  trusted: { dash: "12 100", angle: 22, toneClass: "hf-tone-trusted" },
};

/**
 * Semicircular risk-level gauge dial.
 */
export function RiskGaugeDial({ riskLevel, label, className }: RiskGaugeDialProps) {
  const cfg = DIAL_CONFIG[riskLevel] ?? DIAL_CONFIG.normal;
  return (
    <svg
      className={className ? `hf-gauge ${className}` : "hf-gauge"}
      viewBox="0 0 120 68"
      role="img"
      aria-label={label ?? riskLevel}
    >
      <path
        d="M 12 60 A 48 48 0 0 1 108 60"
        fill="none"
        stroke="currentColor"
        strokeWidth="12"
        strokeLinecap="round"
        className="hf-gauge-track"
      />
      <path
        d="M 12 60 A 48 48 0 0 1 108 60"
        fill="none"
        stroke="currentColor"
        strokeWidth="12"
        strokeLinecap="round"
        pathLength={100}
        strokeDasharray={cfg.dash}
        className={`hf-gauge-arc ${cfg.toneClass}`}
      />
      <g
        className="hf-gauge-needle"
        transform={`rotate(${cfg.angle} 60 60)`}
      >
        <line
          x1="60"
          y1="60"
          x2="24"
          y2="60"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </g>
      <circle cx="60" cy="60" r="5" fill="currentColor" className="hf-gauge-pivot" />
    </svg>
  );
}
