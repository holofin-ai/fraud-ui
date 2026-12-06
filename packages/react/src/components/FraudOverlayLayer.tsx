import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  getFraudStrings,
  renderHeatmapToCanvas,
  type FraudAnalysisResult,
  type FraudHeatmap,
  type FraudHeatmapKind,
  type FraudLocale,
  type FraudRegion,
} from "@holofin/fraud-core";
import { useOptionalFraudReport } from "../context.js";

function HeatmapBox({ heatmap }: { heatmap: FraudHeatmap }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [nx, ny, nw, nh] = heatmap.bbox_norm;

  useEffect(() => {
    if (canvasRef.current) {
      renderHeatmapToCanvas(canvasRef.current, heatmap);
    }
  }, [heatmap]);

  return (
    <div
      className={`hf-heatmap-box hf-heatmap-${heatmap.kind}`}
      style={{
        left: `${nx * 100}%`,
        top: `${ny * 100}%`,
        width: `${nw * 100}%`,
        height: `${nh * 100}%`,
      }}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="hf-heatmap-canvas" />
    </div>
  );
}

export interface FraudOverlayLayerProps {
  /** 1-indexed page number matching Holofin API v1.1. */
  page: number;
  /** Optional when mounted inside `<FraudReportProvider>`. */
  result?: FraudAnalysisResult;
  locale?: FraudLocale;
  showExact?: boolean;
  showApproximate?: boolean;
  activeHeatmap?: FraudHeatmapKind | null;
  onRegionClick?: (region: FraudRegion, index: number) => void;
  className?: string;
}

/**
 * Viewer-agnostic forensic overlay layer.
 *
 * Mount inside any `position: relative` page container (a canvas wrapper,
 * an `<img>`, or your existing document viewer) to draw normalized tamper
 * boxes and heatmaps with zero coordinate math.
 */
export function FraudOverlayLayer({
  page,
  result: resultProp,
  locale: localeProp,
  showExact: showExactProp,
  showApproximate: showApproximateProp,
  activeHeatmap: activeHeatmapProp,
  onRegionClick,
  className,
}: FraudOverlayLayerProps) {
  const ctx = useOptionalFraudReport();
  const result = resultProp ?? ctx?.result;
  const locale = localeProp ?? ctx?.locale ?? "en";
  const strings = useMemo(() => getFraudStrings(locale), [locale]);

  const showExact = showExactProp ?? ctx?.showExactRegions ?? true;
  const showApproximate = showApproximateProp ?? ctx?.showApproximateRegions ?? false;
  const activeHeatmap =
    activeHeatmapProp !== undefined ? activeHeatmapProp : (ctx?.activeHeatmap ?? null);

  const focusedFactorId = ctx?.hoveredFactorId ?? ctx?.activeFactorId ?? null;
  const activeRegionIndex = ctx?.activeRegionIndex ?? null;
  const activeChangeIndex = ctx?.activeChangeIndex ?? null;
  const highlightedChangeIndex = ctx?.hoveredChangeIndex ?? activeChangeIndex;

  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const spotlightRef = useRef<HTMLDivElement | null>(null);
  const regionRefs = useRef<Record<number, HTMLButtonElement | null>>({});

  // Smoothly scroll focused recovered-change box into view when zoomed in.
  useEffect(() => {
    if (activeChangeIndex !== null && spotlightRef.current) {
      spotlightRef.current.scrollIntoView?.({
        behavior: "smooth",
        block: "center",
        inline: "center",
      });
    }
  }, [activeChangeIndex, page]);

  // Smoothly scroll selected region into view when selected programmatically.
  useEffect(() => {
    if (activeRegionIndex !== null) {
      const el = regionRefs.current[activeRegionIndex];
      el?.scrollIntoView?.({
        behavior: "smooth",
        block: "center",
        inline: "center",
      });
    }
  }, [activeRegionIndex, page]);

  if (!result) return null;

  const pageRegions = result.regions
    .map((region, index) => ({ region, index }))
    .filter(({ region }) => region.page === page);

  const exactRegions = showExact
    ? pageRegions.filter(({ region }) => region.precision === "exact")
    : [];
  const approxRegions = showApproximate
    ? pageRegions.filter(({ region }) => region.precision === "approximate")
    : [];

  const pageHeatmaps = activeHeatmap
    ? result.heatmaps.filter((hm) => hm.page === page && hm.kind === activeHeatmap)
    : [];

  const focusedChange =
    highlightedChangeIndex !== null ? result.recovered_changes[highlightedChangeIndex] : undefined;
  const showFocusedChange =
    focusedChange && focusedChange.page === page && focusedChange.bbox_norm;

  const PAD = 0.3;

  const renderRegionBox = ({ region, index }: { region: FraudRegion; index: number }) => {
    const [nx, ny, nw, nh] = region.bbox_norm;
    const isCritical = region.severity === "critical" || region.severity === "high";
    const isApprox = region.precision === "approximate";
    const isSelected = activeRegionIndex === index;
    const matchesFactor = focusedFactorId !== null && region.risk_factor === focusedFactorId;
    const dimmed =
      focusedFactorId !== null && region.risk_factor !== null && !matchesFactor && !isSelected;

    const classes = [
      "hf-region",
      isApprox ? "hf-region-approx" : "hf-region-exact",
      isCritical ? "hf-region-critical" : "hf-region-medium",
      isSelected || matchesFactor ? "hf-region-focused" : "",
      dimmed ? "hf-region-dimmed" : "",
    ]
      .filter(Boolean)
      .join(" ");

    const left = Math.max(0, nx * 100 - PAD);
    const top = Math.max(0, ny * 100 - PAD * 0.6);
    const width = Math.min(100 - left, nw * 100 + PAD * 2);
    const height = Math.min(100 - top, nh * 100 + PAD * 1.2);

    const isTipVisible = hoveredIdx === index || isSelected;
    const placeBelow = ny < 0.2;
    const centerX = nx + nw / 2;
    const horizClass =
      centerX > 0.62
        ? "hf-region-tooltip-right"
        : centerX < 0.38
          ? "hf-region-tooltip-left"
          : "";

    return (
      <button
        key={`${region.precision}-${index}`}
        ref={(el) => {
          regionRefs.current[index] = el;
        }}
        type="button"
        className={classes}
        data-hf-region-factor={region.risk_factor ?? ""}
        data-hf-region-precision={region.precision}
        style={{
          left: `${left}%`,
          top: `${top}%`,
          width: `${width}%`,
          height: `${height}%`,
        }}
        aria-label={
          region.label ||
          (isApprox ? strings.viewer.approximateBadge : strings.viewer.exactBadge)
        }
        onMouseEnter={() => {
          setHoveredIdx(index);
          if (region.risk_factor && ctx) {
            ctx.setHoveredFactorId(region.risk_factor);
          }
        }}
        onMouseLeave={() => {
          setHoveredIdx((prev) => (prev === index ? null : prev));
          if (ctx && region.risk_factor && ctx.hoveredFactorId === region.risk_factor) {
            ctx.setHoveredFactorId(null);
          }
        }}
        onClick={(e) => {
          e.stopPropagation();
          ctx?.focusRegion(index);
          onRegionClick?.(region, index);
        }}
      >
        {isTipVisible && (
          <span
            className={`hf-region-tooltip${placeBelow ? " hf-region-tooltip-below" : ""}${
              horizClass ? ` ${horizClass}` : ""
            }`}
            role="tooltip"
          >
            <span className="hf-region-tooltip-head">
              <strong>
                {region.label ||
                  (isApprox ? strings.viewer.approximateBadge : strings.viewer.exactBadge)}
              </strong>
              <span className="hf-region-tooltip-prec">
                {isApprox ? strings.viewer.approximateBadge : strings.viewer.exactBadge}
              </span>
            </span>
            {(region.original_text || region.new_text) && (
              <span className="hf-region-tooltip-diff">
                {region.original_text && (
                  <span className="hf-tip-old">{region.original_text}</span>
                )}
                {region.original_text && region.new_text && <span> → </span>}
                {region.new_text && <span className="hf-tip-new">{region.new_text}</span>}
              </span>
            )}
          </span>
        )}
      </button>
    );
  };

  return (
    <div className={className ? `hf-overlay-layer ${className}` : "hf-overlay-layer"}>
      {pageHeatmaps.map((hm, i) => (
        <HeatmapBox key={`${hm.kind}-${hm.page}-${i}`} heatmap={hm} />
      ))}

      {approxRegions.map(renderRegionBox)}
      {exactRegions.map(renderRegionBox)}

      {showFocusedChange && focusedChange.bbox_norm && (
        <div
          ref={spotlightRef}
          data-hf-change-spotlight="true"
          className="hf-change-spotlight"
          style={{
            left: `${Math.max(0, focusedChange.bbox_norm[0] * 100 - 0.5)}%`,
            top: `${Math.max(0, focusedChange.bbox_norm[1] * 100 - 0.4)}%`,
            width: `${Math.min(100, focusedChange.bbox_norm[2] * 100 + 1)}%`,
            height: `${Math.min(100, focusedChange.bbox_norm[3] * 100 + 0.8)}%`,
          }}
        />
      )}
    </div>
  );
}
