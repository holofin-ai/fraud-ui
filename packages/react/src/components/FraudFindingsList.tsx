import React, { useEffect, useRef, useState } from "react";
import { formatPageRanges, severityRank } from "@holofin/fraud-core";
import { useFraudReport } from "../context.js";
import { CheckIcon, ChevronDownIcon } from "./Icons.js";
import { SafeMarkdown } from "./SafeMarkdown.js";

export interface FraudFindingsListProps {
  /** Also show passed trust factors below risk factors (default: true). */
  showTrustFactors?: boolean;
  className?: string;
}

const IMAGE_FORMATS = new Set(["jpeg", "jpg", "png", "webp", "tiff", "tif", "bmp", "heic"]);

export function FraudFindingsList({
  showTrustFactors = true,
  className,
}: FraudFindingsListProps) {
  const {
    result,
    indexed,
    strings,
    activeFactorId,
    hoveredFactorId,
    setHoveredFactorId,
    setLinkSource,
    focusFactor,
    setCurrentPage,
  } = useFraudReport();

  const sortedRisk = [...(result.risk_factors ?? [])].sort(
    (a, b) => severityRank(a.severity) - severityRank(b.severity),
  );

  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // Auto-expand critical/high factors when `result` loads/changes.
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const init: Record<string, boolean> = {};
    for (const f of result.risk_factors ?? []) {
      if (f.severity === "critical" || f.severity === "high") {
        init[f.id] = true;
      }
    }
    setExpanded(init);
  }, [result]);

  // Expand and scroll into view when selected via clicking a PDF region box.
  useEffect(() => {
    if (!activeFactorId) return;
    setExpanded((prev) => ({ ...prev, [activeFactorId]: true }));
    cardRefs.current[activeFactorId]?.scrollIntoView?.({
      behavior: "smooth",
      block: "nearest",
    });
  }, [activeFactorId]);

  if (result.status === "skipped") return null;

  const isScanOrImage =
    !!result.document_metadata?.format &&
    IMAGE_FORMATS.has(result.document_metadata.format.toLowerCase());

  return (
    <div className={className ? `hf-findings-wrap ${className}` : "hf-findings-wrap"}>
      <section className="hf-section">
        <div className="hf-section-heading-row">
          <h3 className="hf-section-title">{strings.whyThisScore}</h3>
          {isScanOrImage && <span className="hf-scan-pill">{strings.scanBadge}</span>}
        </div>
        {sortedRisk.length === 0 ? (
          <p className="hf-empty-note">{strings.nothingFlagged}</p>
        ) : (
          <div className="hf-finding-list">
            {sortedRisk.map((factor) => {
              const severity = factor.severity ?? "medium";
              const isOpen = !!expanded[factor.id];
              const isSelected = activeFactorId === factor.id;
              const isHovered = hoveredFactorId === factor.id;
              const pages = indexed.factorPages[factor.id] ?? [];
              const regionCount = result.regions.filter(
                (r) => r.risk_factor === factor.id && r.precision === "exact",
              ).length;
              const hasHeatmap = result.heatmaps.some((h) => h.risk_factor === factor.id);

              return (
                <div
                  key={factor.id}
                  ref={(el) => {
                    cardRefs.current[factor.id] = el;
                  }}
                  data-factor-id={factor.id}
                  className={`hf-finding-card${isSelected ? " hf-finding-card-active" : ""}${
                    isHovered ? " hf-finding-card-hovered" : ""
                  }`}
                  onMouseEnter={(e) => {
                    setHoveredFactorId(factor.id);
                    setLinkSource({ kind: "factor", id: factor.id, element: e.currentTarget });
                  }}
                  onMouseLeave={() => {
                    setHoveredFactorId(hoveredFactorId === factor.id ? null : hoveredFactorId);
                    setLinkSource(null);
                  }}
                >
                  <button
                    type="button"
                    className="hf-finding-trigger"
                    aria-expanded={isOpen}
                    onClick={() => {
                      const nextOpen = !isOpen;
                      setExpanded((prev) => ({ ...prev, [factor.id]: nextOpen }));
                      if (nextOpen || !isSelected) {
                        focusFactor(factor.id);
                      }
                    }}
                  >
                    <div className="hf-finding-header">
                      <span className={`hf-sev-pill hf-sev-${severity}`}>
                        {strings.severities[severity]}
                      </span>
                      <span className="hf-finding-label">{factor.label ?? factor.id}</span>

                      {factor.sources.map((src) => (
                        <span key={src} className="hf-source-chip">
                          {strings.sources[src] ?? src}
                        </span>
                      ))}

                      {pages.length > 0 && (
                        <span
                          role="button"
                          tabIndex={0}
                          className="hf-page-chip"
                          onClick={(e) => {
                            e.stopPropagation();
                            focusFactor(factor.id);
                            setCurrentPage(pages[0]!);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              e.stopPropagation();
                              focusFactor(factor.id);
                              setCurrentPage(pages[0]!);
                            }
                          }}
                        >
                          {formatPageRanges(pages)}
                        </span>
                      )}

                      {regionCount > 0 && (
                        <span className="hf-overlay-count-chip">
                          {regionCount} {strings.viewer.exactRegions.toLowerCase()}
                        </span>
                      )}
                      {hasHeatmap && (() => {
                        const hmKind = result.heatmaps.find((h) => h.risk_factor === factor.id)!.kind;
                        return (
                          <span className="hf-overlay-count-chip hf-overlay-heatmap-chip">
                            {strings.heatmapKinds[hmKind] ?? strings.viewer.heatmapToggle(hmKind)}
                          </span>
                        );
                      })()}
                    </div>
                    <span
                      className={`hf-chevron${isOpen ? " hf-chevron-open" : ""}`}
                      aria-hidden="true"
                    >
                      <ChevronDownIcon />
                    </span>
                  </button>

                  {isOpen && factor.details && (
                    <div className="hf-finding-body">
                      <SafeMarkdown text={factor.details} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {showTrustFactors && result.trust_factors.length > 0 && (
        <section className="hf-section hf-trust-section">
          <h4 className="hf-subsection-title">{strings.trustFactors}</h4>
          <ul className="hf-trust-list">
            {result.trust_factors.map((tf) => (
              <li key={tf.id} className="hf-trust-row">
                <span className="hf-trust-check" aria-hidden="true">
                  <CheckIcon />
                </span>
                <div className="hf-trust-content">
                  <div className="hf-trust-head">
                    <span className="hf-trust-label">{tf.label ?? tf.id}</span>
                    {tf.sources.map((src) => (
                      <span key={src} className="hf-source-chip">
                        {strings.sources[src] ?? src}
                      </span>
                    ))}
                  </div>
                  {tf.details && <p className="hf-trust-details">{tf.details}</p>}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
