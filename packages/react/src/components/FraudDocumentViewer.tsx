import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { FraudRegion } from "@holofin/fraud-core";
import { useFraudReport } from "../context.js";
import { FraudOverlayLayer } from "./FraudOverlayLayer.js";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ExitFullscreenIcon,
  FullscreenIcon,
  ZoomInIcon,
  ZoomOutIcon,
} from "./Icons.js";

export type FraudFileSource =
  | string
  | Blob
  | ArrayBuffer
  | Uint8Array
  | Array<string | Blob>;

export interface FraudDocumentViewerProps {
  /**
   * Document to render behind overlays:
   * - PDF URL, `Blob`, `ArrayBuffer`, or `Uint8Array`
   * - Single image URL / data URL / `Blob`
   * - Ordered array of page image URLs or `Blob`s (matches `document_pages_b64`)
   *
   * If omitted, renders a scaled geometric page blueprint using `result.pages`
   * so region boxes and heatmaps remain inspectable even from JSON alone.
   */
  file?: FraudFileSource | null;
  /** Optional override for the PDF.js worker script URL. */
  pdfWorkerSrc?: string;
  /** Show page thumbnail rail on multi-page documents (default: true). */
  showThumbnails?: boolean;
  className?: string;
}

type ResolvedKind =
  | { kind: "none" }
  | { kind: "images"; urls: string[] }
  | { kind: "pdf"; source: string | Uint8Array };

function isImageUrl(url: string): boolean {
  if (url.startsWith("data:image/")) return true;
  return /\.(png|jpe?g|webp|gif|bmp|avif|svg)(\?|#|$)/i.test(url);
}

let workerConfigured = false;

async function loadPdfJs(pdfWorkerSrc?: string) {
  const pdfjs = await import("pdfjs-dist");
  if (!workerConfigured) {
    pdfjs.GlobalWorkerOptions.workerSrc =
      pdfWorkerSrc ??
      new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
    workerConfigured = true;
  }
  return pdfjs;
}

/**
 * Renders a crisp miniature PDF page thumbnail via PDF.js onto a small canvas.
 */
function PdfThumbnailCanvas({
  pdfDoc,
  pageNumber,
}: {
  pdfDoc: import("pdfjs-dist").PDFDocumentProxy;
  pageNumber: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    let renderTask: { cancel: () => void; promise: Promise<void> } | null = null;

    if (pageNumber < 1 || pageNumber > pdfDoc.numPages) return;

    pdfDoc
      .getPage(pageNumber)
      .then((pdfPage) => {
        if (cancelled || !canvasRef.current) return;
        const base = pdfPage.getViewport({ scale: 1 });
        const thumbCssWidth = 56;
        const dpr = typeof window !== "undefined" ? Math.min(window.devicePixelRatio || 1, 2) : 1;
        const scale = (thumbCssWidth / Math.max(1, base.width)) * dpr;
        const viewport = pdfPage.getViewport({ scale });
        const canvas = canvasRef.current;
        canvas.width = Math.max(1, Math.floor(viewport.width));
        canvas.height = Math.max(1, Math.floor(viewport.height));
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        renderTask = pdfPage.render({ canvasContext: ctx, viewport });
        return renderTask.promise;
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
      renderTask?.cancel();
    };
  }, [pdfDoc, pageNumber]);

  return <canvas ref={canvasRef} className="hf-rail-canvas" />;
}

/**
 * Mini wireframe preview used only when no PDF or image file was provided.
 */
function BlueprintThumbnail({ regions }: { regions: FraudRegion[] }) {
  return (
    <div className="hf-rail-wireframe" aria-hidden="true">
      <span className="hf-wf-line hf-wf-short" />
      <span className="hf-wf-line" />
      <span className="hf-wf-line" />
      <span className="hf-wf-line hf-wf-mid" />
      {regions.slice(0, 6).map((r, i) => (
        <span
          key={i}
          className={r.precision === "exact" ? "hf-wf-mark-exact" : "hf-wf-mark-approx"}
          style={{
            left: `${r.bbox_norm[0] * 100}%`,
            top: `${r.bbox_norm[1] * 100}%`,
            width: `${Math.max(10, r.bbox_norm[2] * 100)}%`,
            height: `${Math.max(5, r.bbox_norm[3] * 100)}%`,
          }}
        />
      ))}
    </div>
  );
}

export function FraudDocumentViewer({
  file,
  pdfWorkerSrc,
  showThumbnails = true,
  className,
}: FraudDocumentViewerProps) {
  const {
    result,
    indexed,
    strings,
    currentPage,
    setCurrentPage,
    showExactRegions,
    setShowExactRegions,
    showApproximateRegions,
    setShowApproximateRegions,
    activeHeatmap,
    toggleHeatmap,
  } = useFraudReport();

  const [zoom, setZoom] = useState(1);
  const [stageWidth, setStageWidth] = useState(640);
  const [pdfNumPages, setPdfNumPages] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resolved, setResolved] = useState<ResolvedKind>({ kind: "none" });
  const [pdfDoc, setPdfDoc] = useState<import("pdfjs-dist").PDFDocumentProxy | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isPanning, setIsPanning] = useState(false);

  const viewerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const panOriginRef = useRef({ x: 0, y: 0, scrollLeft: 0, scrollTop: 0 });

  // Track stage container width via ResizeObserver so 100% zoom always fits cleanly.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => {
      if (el.clientWidth > 0) setStageWidth(el.clientWidth);
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Reset zoom to Fit Width when switching documents.
  useEffect(() => {
    setZoom(1);
  }, [file, result]);

  // Track native fullscreen changes.
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(
        typeof document !== "undefined" && document.fullscreenElement === viewerRef.current,
      );
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  // Resolve `file` prop into PDF bytes/URL or object URLs for images.
  useEffect(() => {
    let cancelled = false;
    const createdUrls: string[] = [];

    async function resolveSource() {
      setError(null);
      if (!file) {
        setResolved({ kind: "none" });
        return;
      }

      if (Array.isArray(file)) {
        const urls = file.map((item) => {
          if (typeof item === "string") return item;
          const u = URL.createObjectURL(item);
          createdUrls.push(u);
          return u;
        });
        if (!cancelled) setResolved({ kind: "images", urls });
        return;
      }

      if (typeof file === "string") {
        if (isImageUrl(file)) {
          setResolved({ kind: "images", urls: [file] });
        } else {
          setResolved({ kind: "pdf", source: file });
        }
        return;
      }

      if (file instanceof Blob) {
        if (file.type.startsWith("image/")) {
          const u = URL.createObjectURL(file);
          createdUrls.push(u);
          if (!cancelled) setResolved({ kind: "images", urls: [u] });
        } else {
          const buf = await file.arrayBuffer();
          if (!cancelled) setResolved({ kind: "pdf", source: new Uint8Array(buf) });
        }
        return;
      }

      if (file instanceof ArrayBuffer) {
        setResolved({ kind: "pdf", source: new Uint8Array(file.slice(0)) });
        return;
      }

      if (file instanceof Uint8Array) {
        setResolved({ kind: "pdf", source: new Uint8Array(file) });
      }
    }

    resolveSource().catch((err: unknown) => {
      if (!cancelled) {
        setError(err instanceof Error ? err.message : strings.viewer.documentError);
      }
    });

    return () => {
      cancelled = true;
      createdUrls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [file, strings.viewer.documentError]);

  // Load PDF document when resolved kind is "pdf".
  useEffect(() => {
    let cancelled = false;
    let activeTask: { destroy: () => Promise<void> } | null = null;
    let loadedDoc: import("pdfjs-dist").PDFDocumentProxy | null = null;

    if (resolved.kind !== "pdf") {
      setPdfDoc(null);
      setPdfNumPages(null);
      return;
    }

    setLoading(true);
    setError(null);

    loadPdfJs(pdfWorkerSrc)
      .then((pdfjs) => {
        if (cancelled) return null;
        const src =
          typeof resolved.source === "string"
            ? { url: resolved.source }
            : { data: resolved.source };
        const loadingTask = pdfjs.getDocument(src);
        activeTask = loadingTask;
        return loadingTask.promise;
      })
      .then((doc) => {
        if (!doc || cancelled) {
          doc?.destroy();
          return;
        }
        loadedDoc = doc;
        setPdfDoc(doc);
        setPdfNumPages(doc.numPages);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : strings.viewer.documentError);
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
      loadedDoc?.destroy();
      activeTask?.destroy().catch(() => undefined);
    };
  }, [resolved, pdfWorkerSrc, strings.viewer.documentError]);

  const totalPages = useMemo(() => {
    if (resolved.kind === "pdf" && pdfNumPages) return Math.max(pdfNumPages, indexed.pageCount);
    if (resolved.kind === "images") return Math.max(resolved.urls.length, indexed.pageCount);
    return indexed.pageCount;
  }, [resolved, pdfNumPages, indexed.pageCount]);

  // Fit-to-stage target width (with padding, comfortably capped for wide monitors).
  const fitWidthPx = Math.max(260, Math.min(720, stageWidth - 44));
  const scaledWidthPx = Math.round(fitWidthPx * zoom);

  // Render active PDF page onto canvas.
  useEffect(() => {
    if (resolved.kind !== "pdf" || !pdfDoc || !canvasRef.current) return;
    let cancelled = false;
    let renderTask: { cancel: () => void; promise: Promise<void> } | null = null;

    const pageIdx = Math.max(1, Math.min(pdfDoc.numPages, currentPage));
    pdfDoc
      .getPage(pageIdx)
      .then((pdfPage) => {
        if (cancelled || !canvasRef.current) return;
        const baseViewport = pdfPage.getViewport({ scale: 1 });
        const cssScale = scaledWidthPx / Math.max(1, baseViewport.width);
        const dpr = typeof window !== "undefined" ? Math.min(window.devicePixelRatio || 1, 2) : 1;

        const cssViewport = pdfPage.getViewport({ scale: cssScale });
        const renderViewport = pdfPage.getViewport({ scale: cssScale * dpr });

        const canvas = canvasRef.current;
        canvas.width = Math.max(1, Math.floor(renderViewport.width));
        canvas.height = Math.max(1, Math.floor(renderViewport.height));
        canvas.style.width = `${Math.floor(cssViewport.width)}px`;
        canvas.style.height = `${Math.floor(cssViewport.height)}px`;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        renderTask = pdfPage.render({ canvasContext: ctx, viewport: renderViewport });
        return renderTask.promise;
      })
      .catch((err: unknown) => {
        if (!cancelled && !(err instanceof Error && err.name === "RenderingCancelledException")) {
          setError(err instanceof Error ? err.message : strings.viewer.documentError);
        }
      });

    return () => {
      cancelled = true;
      renderTask?.cancel();
    };
  }, [resolved.kind, pdfDoc, currentPage, scaledWidthPx, strings.viewer.documentError]);

  const pageGeometry =
    result.pages.find((p) => p.page === currentPage) ??
    result.pages[0] ?? { page: currentPage, width_pt: 595.3, height_pt: 841.9, rotation: 0 };

  const blueprintAspect = pageGeometry.width_pt / Math.max(1, pageGeometry.height_pt);
  const blueprintHeight = Math.round(scaledWidthPx / blueprintAspect);

  // Page-aware overlay toggles: if the toggled overlay only lives on another page, jump there.
  const firstExactPage = useMemo(
    () => result.regions.find((r) => r.precision === "exact")?.page ?? null,
    [result.regions],
  );
  const firstApproxPage = useMemo(
    () => result.regions.find((r) => r.precision === "approximate")?.page ?? null,
    [result.regions],
  );
  const pageExactCount = (indexed.regionsByPage[currentPage] ?? []).filter(
    (r) => r.precision === "exact",
  ).length;
  const pageApproxCount = (indexed.regionsByPage[currentPage] ?? []).filter(
    (r) => r.precision === "approximate",
  ).length;

  const handleToggleExact = () => {
    const next = !showExactRegions;
    setShowExactRegions(next);
    if (next && pageExactCount === 0 && firstExactPage !== null) {
      setCurrentPage(firstExactPage);
    }
  };

  const handleToggleApprox = () => {
    const next = !showApproximateRegions;
    setShowApproximateRegions(next);
    if (next && pageApproxCount === 0 && firstApproxPage !== null) {
      setCurrentPage(firstApproxPage);
    }
  };

  const handleToggleHeatmap = (kind: (typeof indexed.availableHeatmapKinds)[number]) => {
    const turningOn = activeHeatmap !== kind;
    toggleHeatmap(kind);
    if (turningOn) {
      const hasOnCurrent = (indexed.heatmapsByPage[currentPage] ?? []).some((h) => h.kind === kind);
      if (!hasOnCurrent) {
        const target = result.heatmaps.find((h) => h.kind === kind);
        if (target) setCurrentPage(target.page);
      }
    }
  };

  const handleToggleFullscreen = useCallback(() => {
    const el = viewerRef.current;
    if (!el || typeof document === "undefined") return;
    if (document.fullscreenElement === el) {
      document.exitFullscreen?.().catch(() => undefined);
    } else {
      el.requestFullscreen?.().catch(() => undefined);
    }
  }, []);

  const handleWheel: React.WheelEventHandler<HTMLDivElement> = (e) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      setZoom((z) =>
        Math.max(0.5, Math.min(2.5, Number((z + (e.deltaY < 0 ? 0.15 : -0.15)).toFixed(2)))),
      );
    }
  };

  // Drag-to-pan when zoomed in.
  const handleStageMouseDown: React.MouseEventHandler<HTMLDivElement> = (e) => {
    if (e.button !== 0 || zoom <= 1) return;
    // Don't hijack clicks on region buttons.
    if ((e.target as HTMLElement)?.closest("button")) return;
    const stage = stageRef.current;
    if (!stage) return;
    setIsPanning(true);
    panOriginRef.current = {
      x: e.clientX,
      y: e.clientY,
      scrollLeft: stage.scrollLeft,
      scrollTop: stage.scrollTop,
    };
    e.preventDefault();
  };

  useEffect(() => {
    if (!isPanning) return;
    const onMove = (e: MouseEvent) => {
      const stage = stageRef.current;
      if (!stage) return;
      stage.scrollLeft = panOriginRef.current.scrollLeft - (e.clientX - panOriginRef.current.x);
      stage.scrollTop = panOriginRef.current.scrollTop - (e.clientY - panOriginRef.current.y);
    };
    const onUp = () => setIsPanning(false);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, [isPanning]);

  const handleKeyDown: React.KeyboardEventHandler<HTMLDivElement> = (e) => {
    if (e.key === "ArrowLeft" && currentPage > 1) {
      e.preventDefault();
      setCurrentPage(currentPage - 1);
    } else if (e.key === "ArrowRight" && currentPage < totalPages) {
      e.preventDefault();
      setCurrentPage(currentPage + 1);
    }
  };

  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div
      ref={viewerRef}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className={className ? `hf-viewer ${className}` : "hf-viewer"}
    >
      {/* Toolbar */}
      <div className="hf-viewer-toolbar">
        <div className="hf-viewer-nav">
          <button
            type="button"
            className="hf-tool-btn"
            disabled={currentPage <= 1}
            onClick={() => setCurrentPage(currentPage - 1)}
            aria-label={strings.viewer.previousPage}
            title={strings.viewer.previousPage}
          >
            <ChevronLeftIcon />
          </button>
          <span className="hf-page-counter">{strings.viewer.pageOf(currentPage, totalPages)}</span>
          <button
            type="button"
            className="hf-tool-btn"
            disabled={currentPage >= totalPages}
            onClick={() => setCurrentPage(currentPage + 1)}
            aria-label={strings.viewer.nextPage}
            title={strings.viewer.nextPage}
          >
            <ChevronRightIcon />
          </button>
        </div>

        {/* Overlay toggles */}
        <div className="hf-viewer-toggles">
          {indexed.exactRegionCount > 0 && (
            <button
              type="button"
              className={`hf-toggle-pill${showExactRegions ? " hf-toggle-pill-active" : ""}`}
              onClick={handleToggleExact}
            >
              {strings.viewer.exactRegions}
              <span className="hf-toggle-count">
                {pageExactCount > 0 || totalPages === 1
                  ? indexed.exactRegionCount
                  : `${indexed.exactRegionCount} · p.${firstExactPage}`}
              </span>
            </button>
          )}
          {indexed.approximateRegionCount > 0 && (
            <button
              type="button"
              className={`hf-toggle-pill${
                showApproximateRegions ? " hf-toggle-pill-approx-active" : ""
              }`}
              onClick={handleToggleApprox}
            >
              {strings.viewer.approximateRegions}
              <span className="hf-toggle-count">
                {pageApproxCount > 0 || totalPages === 1
                  ? indexed.approximateRegionCount
                  : `${indexed.approximateRegionCount} · p.${firstApproxPage}`}
              </span>
            </button>
          )}
          {indexed.availableHeatmapKinds.map((kind) => (
            <button
              key={kind}
              type="button"
              className={`hf-toggle-pill${
                activeHeatmap === kind ? " hf-toggle-pill-heatmap-active" : ""
              }`}
              onClick={() => handleToggleHeatmap(kind)}
            >
              {strings.viewer.heatmapToggle(kind)}
            </button>
          ))}
        </div>

        {/* Zoom + Fullscreen */}
        <div className="hf-viewer-zoom">
          <button
            type="button"
            className="hf-tool-btn"
            disabled={zoom <= 0.5}
            onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))))}
            aria-label={strings.viewer.zoomOut}
            title={strings.viewer.zoomOut}
          >
            <ZoomOutIcon />
          </button>
          <button
            type="button"
            className="hf-zoom-label"
            onClick={() => setZoom(1)}
            title={strings.viewer.fitWidth}
          >
            {Math.round(zoom * 100)}%
          </button>
          <button
            type="button"
            className="hf-tool-btn"
            disabled={zoom >= 2.5}
            onClick={() => setZoom((z) => Math.min(2.5, Number((z + 0.25).toFixed(2))))}
            aria-label={strings.viewer.zoomIn}
            title={strings.viewer.zoomIn}
          >
            <ZoomInIcon />
          </button>
          <span className="hf-tool-divider" aria-hidden="true" />
          <button
            type="button"
            className="hf-tool-btn"
            onClick={handleToggleFullscreen}
            aria-label={isFullscreen ? strings.viewer.exitFullscreen : strings.viewer.fullscreen}
            title={isFullscreen ? strings.viewer.exitFullscreen : strings.viewer.fullscreen}
          >
            {isFullscreen ? <ExitFullscreenIcon /> : <FullscreenIcon />}
          </button>
        </div>
      </div>

      {/* Heatmap legend strip (shown when a heatmap overlay is active) */}
      {activeHeatmap && (
        <div className="hf-heatmap-legend">
          <span className="hf-heatmap-legend-text">
            {strings.viewer.heatmapCaptions[activeHeatmap] ?? strings.viewer.heatmapCaptionFallback}
          </span>
          <span className="hf-heatmap-scale" aria-hidden="true">
            <span>{strings.viewer.heatmapLegendLow}</span>
            <span className="hf-heatmap-gradient" />
            <span>{strings.viewer.heatmapLegendHigh}</span>
          </span>
        </div>
      )}

      {/* Body: real page thumbnail rail + scrollable viewport */}
      <div className="hf-viewer-body">
        {showThumbnails && totalPages > 1 && (
          <nav className="hf-page-rail" aria-label={strings.pageLabel}>
            {pageNumbers.map((p) => {
              const tone = indexed.pageTones[p];
              const isCurrent = p === currentPage;
              const thumbImg =
                resolved.kind === "images" ? (resolved.urls[p - 1] ?? null) : null;
              const pageRegions = indexed.regionsByPage[p] ?? [];

              return (
                <button
                  key={p}
                  type="button"
                  title={`${strings.pageLabel} ${p}`}
                  aria-current={isCurrent ? "page" : undefined}
                  className={`hf-rail-item${isCurrent ? " hf-rail-item-active" : ""}${
                    tone ? ` hf-rail-tone-${tone}` : ""
                  }`}
                  onClick={() => setCurrentPage(p)}
                >
                  <span className="hf-rail-thumb">
                    {resolved.kind === "pdf" && pdfDoc ? (
                      <PdfThumbnailCanvas pdfDoc={pdfDoc} pageNumber={p} />
                    ) : thumbImg ? (
                      <img src={thumbImg} alt="" className="hf-rail-img" loading="lazy" />
                    ) : (
                      <BlueprintThumbnail regions={pageRegions} />
                    )}
                    {tone && <span className={`hf-rail-dot hf-rail-dot-${tone}`} />}
                  </span>
                  <span className="hf-rail-caption">{p}</span>
                </button>
              );
            })}
          </nav>
        )}

        <div
          className={`hf-viewer-stage${zoom > 1 ? (isPanning ? " hf-stage-panning" : " hf-stage-pannable") : ""}`}
          ref={stageRef}
          onWheel={handleWheel}
          onMouseDown={handleStageMouseDown}
        >
          {loading && <div className="hf-viewer-state">{strings.viewer.loadingDocument}</div>}
          {error && <div className="hf-viewer-state hf-viewer-error">{error}</div>}

          <div className="hf-stage-center">
            {resolved.kind === "pdf" && !error && (
              <div className="hf-page-frame">
                <canvas ref={canvasRef} className="hf-pdf-canvas" />
                <FraudOverlayLayer page={currentPage} />
              </div>
            )}

            {resolved.kind === "images" && (
              <div className="hf-page-frame">
                <img
                  src={resolved.urls[currentPage - 1] ?? resolved.urls[0]}
                  alt={`Page ${currentPage}`}
                  className="hf-page-image"
                  style={{ width: `${scaledWidthPx}px` }}
                  draggable={false}
                />
                <FraudOverlayLayer page={currentPage} />
              </div>
            )}

            {resolved.kind === "none" && (
              <div
                className="hf-page-frame hf-page-blueprint"
                style={{ width: `${scaledWidthPx}px`, height: `${blueprintHeight}px` }}
              >
                <div className="hf-blueprint-watermark">
                  <span>
                    {strings.pageLabel} {currentPage} · {pageGeometry.width_pt} ×{" "}
                    {pageGeometry.height_pt} pt
                  </span>
                  <span className="hf-blueprint-hint">{strings.viewer.noDocument}</span>
                </div>
                <FraudOverlayLayer page={currentPage} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
