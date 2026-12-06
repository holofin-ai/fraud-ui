import React, { useEffect, useState } from "react";
import { useFraudReport } from "../context.js";

interface CurveSegment {
  d: string;
  sx: number;
  sy: number;
  ex: number;
  ey: number;
}

export interface FraudBezierConnectorProps {
  /** Optional container ref to scope DOM queries when multiple reports exist on one page. */
  rootRef?: React.RefObject<HTMLElement | null>;
}

/**
 * Draws Holofin's signature curved orange SVG Bezier connector with an animated
 * white light pulse linking a hovered finding card or recovered-change row to
 * its box(es) on the document viewer.
 */
export function FraudBezierConnector({ rootRef }: FraudBezierConnectorProps) {
  const { linkSource, currentPage, showExactRegions, showApproximateRegions } = useFraudReport();
  const [curves, setCurves] = useState<CurveSegment[]>([]);

  useEffect(() => {
    if (!linkSource) {
      setCurves([]);
      return;
    }

    const compute = () => {
      const srcEl = linkSource.element;
      if (!srcEl || !srcEl.isConnected) {
        setCurves([]);
        return;
      }

      const scope: ParentNode = rootRef?.current ?? document;
      const srcRect = srcEl.getBoundingClientRect();
      if (!srcRect.width && !srcRect.height) {
        setCurves([]);
        return;
      }

      let targets: HTMLElement[] = [];
      if (linkSource.kind === "change") {
        const spot = scope.querySelector<HTMLElement>('[data-hf-change-spotlight="true"]');
        if (spot) targets = [spot];
      } else {
        const escaped =
          typeof CSS !== "undefined" && typeof CSS.escape === "function"
            ? CSS.escape(linkSource.id)
            : linkSource.id.replace(/["\\]/g, "\\$&");
        const exact = Array.from(
          scope.querySelectorAll<HTMLElement>(
            `[data-hf-region-factor="${escaped}"][data-hf-region-precision="exact"]`,
          ),
        );
        const approx = Array.from(
          scope.querySelectorAll<HTMLElement>(
            `[data-hf-region-factor="${escaped}"][data-hf-region-precision="approximate"]`,
          ),
        );
        targets = exact.length > 0 ? exact : approx;
      }

      const stage = scope.querySelector<HTMLElement>(".hf-viewer-stage");
      const stageRect = stage?.getBoundingClientRect() ?? null;
      const visibleRects = targets
        .map((el) => el.getBoundingClientRect())
        .filter((r) => {
          if (!r.width && !r.height) return false;
          if (!stageRect) return true;
          return (
            r.bottom >= stageRect.top &&
            r.top <= stageRect.bottom &&
            r.right >= stageRect.left &&
            r.left <= stageRect.right
          );
        });

      if (visibleRects.length === 0) {
        setCurves([]);
        return;
      }

      // Fan out up to 4 targets cleanly; for dense approximate pages collapse to centroid.
      const points: Array<{ left: number; right: number; midY: number }> =
        visibleRects.length <= 4
          ? visibleRects.map((r) => ({
              left: r.left,
              right: r.right,
              midY: (r.top + r.bottom) / 2,
            }))
          : [
              {
                left: visibleRects.reduce((sum, r) => sum + r.left, 0) / visibleRects.length,
                right: visibleRects.reduce((sum, r) => sum + r.right, 0) / visibleRects.length,
                midY:
                  visibleRects.reduce((sum, r) => sum + (r.top + r.bottom) / 2, 0) /
                  visibleRects.length,
              },
            ];

      const next: CurveSegment[] = points.map((pt) => {
        const goingRight = pt.left >= srcRect.right - 8;
        const sx = goingRight ? srcRect.right : srcRect.left;
        const sy = (srcRect.top + srcRect.bottom) / 2;
        const ex = goingRight ? pt.left : pt.right;
        const ey = pt.midY;
        const cp = Math.max(56, Math.abs(ex - sx) * 0.42);
        const d = goingRight
          ? `M ${sx.toFixed(1)},${sy.toFixed(1)} C ${(sx + cp).toFixed(1)},${sy.toFixed(1)} ${(ex - cp).toFixed(1)},${ey.toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)}`
          : `M ${sx.toFixed(1)},${sy.toFixed(1)} C ${(sx - cp).toFixed(1)},${sy.toFixed(1)} ${(ex + cp).toFixed(1)},${ey.toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)}`;
        return { d, sx, sy, ex, ey };
      });

      setCurves((prev) => {
        if (prev.length === next.length && prev.every((c, idx) => c.d === next[idx]?.d)) {
          return prev;
        }
        return next;
      });
    };

    // Compute synchronously so the line draws immediately without waiting for rAF,
    // and also re-check right after DOM paint (e.g. when spotlight mounts on same hover).
    compute();
    const timer = window.setTimeout(compute, 16);

    const onScrollOrResize = () => compute();
    window.addEventListener("scroll", onScrollOrResize, true);
    window.addEventListener("resize", onScrollOrResize);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScrollOrResize, true);
      window.removeEventListener("resize", onScrollOrResize);
    };
  }, [linkSource, rootRef, currentPage, showExactRegions, showApproximateRegions]);

  if (curves.length === 0) return null;

  return (
    <svg className="hf-connector-svg" aria-hidden="true" data-testid="hf-bezier-connector">
      {curves.map((curve, idx) => (
        <g key={idx}>
          <path
            d={curve.d}
            className="hf-connector-halo"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d={curve.d}
            className="hf-connector-line"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d={curve.d}
            className="hf-connector-pulse"
            fill="none"
            strokeLinecap="round"
            strokeDasharray="20 2000"
          />
          <circle cx={curve.sx} cy={curve.sy} r="3.5" className="hf-connector-dot" />
          <circle cx={curve.ex} cy={curve.ey} r="3.5" className="hf-connector-dot" />
        </g>
      ))}
    </svg>
  );
}
