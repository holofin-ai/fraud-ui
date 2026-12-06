import React from "react";
import { useFraudReport } from "../context.js";
import { RiskGaugeDial } from "./RiskGaugeDial.js";

export interface FraudVerdictHeaderProps {
  className?: string;
}

export function FraudVerdictHeader({ className }: FraudVerdictHeaderProps) {
  const { result, strings } = useFraudReport();

  if (result.status === "skipped") {
    const reasonText =
      (result.skip_reason && strings.skippedReasons[result.skip_reason]) ||
      strings.skippedFallback;
    return (
      <section
        className={className ? `hf-skipped-banner ${className}` : "hf-skipped-banner"}
        role="status"
      >
        <div className="hf-skipped-dot" aria-hidden="true" />
        <div>
          <p className="hf-skipped-title">{strings.skippedTitle}</p>
          <p className="hf-skipped-reason">{reasonText}</p>
        </div>
      </section>
    );
  }

  const level = result.risk_level ?? "normal";
  const levelLabel = strings.riskLevels[level];
  const caption = strings.verdictCaptions[level];

  return (
    <section className={className ? `hf-verdict ${className}` : "hf-verdict"}>
      <div className="hf-verdict-score-group">
        <RiskGaugeDial riskLevel={level} label={levelLabel} />
        <div className="hf-verdict-numbers">
          {result.risk_score !== null && (
            <p className="hf-score-value">
              <span className="hf-score-num">{Math.round(result.risk_score)}</span>
              <span className="hf-score-denom"> / 100</span>
            </p>
          )}
          <p className={`hf-risk-badge hf-risk-${level}`}>
            <span className="hf-risk-dot" aria-hidden="true" />
            {levelLabel}
          </p>
        </div>
      </div>

      <div className="hf-verdict-meta">
        <p className="hf-verdict-caption">{caption}</p>
        {result.recognized_issuer && (
          <dl className="hf-verdict-facts">
            <div className="hf-verdict-fact">
              <dt>{strings.recognizedIssuer}</dt>
              <dd>{result.recognized_issuer}</dd>
            </div>
          </dl>
        )}
      </div>
    </section>
  );
}
