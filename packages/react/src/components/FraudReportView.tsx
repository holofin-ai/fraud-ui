import React, { useCallback, useEffect, useRef, useState } from "react";
import type {
  FraudAnalysisResult,
  FraudHeatmapKind,
  FraudLocale,
  FraudRiskFactor,
} from "@holofin/fraud-core";
import { FraudReportProvider, useFraudReport } from "../context.js";
import { FraudBezierConnector } from "./BezierConnector.js";
import { FraudCheckGroups } from "./FraudCheckGroups.js";
import { FraudDocumentViewer, type FraudFileSource } from "./FraudDocumentViewer.js";
import { FraudFindingsList } from "./FraudFindingsList.js";
import { FraudMetadataPanel } from "./FraudMetadataPanel.js";
import { FraudRecoveredChanges } from "./FraudRecoveredChanges.js";
import { FraudVerdictHeader } from "./FraudVerdictHeader.js";
import { CopyIcon, ExternalLinkIcon } from "./Icons.js";

export type FraudReportTab = "analysis" | "metadata" | "json";

export interface FraudReportViewProps {
  /** `fraud_analysis_result` object from Holofin API v1.1 or webhook. */
  result: FraudAnalysisResult;
  /** PDF URL, Blob, ArrayBuffer, Uint8Array, single image, or page image array. */
  file?: FraudFileSource | null;
  /** Document title / filename shown in the top bar. */
  documentName?: string;
  /** UI chrome language (`"en"` | `"fr"`). Match with `?language=` on the API call. */
  locale?: FraudLocale;
  /** Optional link to Holofin's hosted deep forensics page (e.g. `analysis_url` or Partner SSO URL). */
  deepLinkUrl?: string | null;
  /** Optional custom slot in the header (e.g. Approve / Reject buttons). */
  headerActions?: React.ReactNode;
  /** Hide the raw JSON tab if unwanted for end reviewers (default: true). */
  showJsonTab?: boolean;
  /** Hide the document viewer pane (default: true). */
  showViewer?: boolean;
  /** Initial width percentage of the left report panel (default: 46, range 28–68). */
  defaultSplitPercent?: number;
  /** Draw curved SVG connector lines linking hovered cards/rows to boxes (default: true). */
  showConnectorLines?: boolean;
  /** `"auto"` enables a heatmap automatically when no exact regions exist. */
  defaultHeatmap?: "auto" | FraudHeatmapKind | null;
  defaultShowApproximateRegions?: boolean;
  pdfWorkerSrc?: string;
  onFindingSelect?: (factor: FraudRiskFactor | null) => void;
  onPageChange?: (page: number) => void;
  className?: string;
}

const MIN_SPLIT_PCT = 28;
const MAX_SPLIT_PCT = 68;

function clampSplit(value: number): number {
  return Math.max(MIN_SPLIT_PCT, Math.min(MAX_SPLIT_PCT, value));
}

function JsonTabView() {
  const { result, strings } = useFraudReport();
  const [copied, setCopied] = useState(false);
  const pretty = JSON.stringify(result, null, 2);

  const handleCopy = () => {
    navigator.clipboard?.writeText(pretty).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  };

  return (
    <div className="hf-json-wrap">
      <div className="hf-json-toolbar">
        <button type="button" className="hf-copy-btn" onClick={handleCopy}>
          <CopyIcon />
          {copied ? strings.jsonCopied : strings.jsonCopy}
        </button>
      </div>
      <pre className="hf-json-pre">{pretty}</pre>
    </div>
  );
}

function FraudReportShell({
  file,
  documentName,
  deepLinkUrl,
  headerActions,
  showJsonTab = true,
  showViewer = true,
  defaultSplitPercent = 46,
  showConnectorLines = true,
  pdfWorkerSrc,
  className,
}: Omit<
  FraudReportViewProps,
  | "result"
  | "locale"
  | "defaultHeatmap"
  | "defaultShowApproximateRegions"
  | "onFindingSelect"
  | "onPageChange"
>) {
  const { strings } = useFraudReport();
  const [tab, setTab] = useState<FraudReportTab>("analysis");
  const [splitPct, setSplitPct] = useState<number>(() => clampSplit(defaultSplitPercent));
  const [draggingSplit, setDraggingSplit] = useState(false);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const workspaceRef = useRef<HTMLDivElement | null>(null);

  const startDrag = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    setDraggingSplit(true);
  }, []);

  useEffect(() => {
    if (!draggingSplit) return;

    const onPointerMove = (e: PointerEvent) => {
      const ws = workspaceRef.current;
      if (!ws) return;
      const rect = ws.getBoundingClientRect();
      if (rect.width <= 0) return;
      const pct = ((e.clientX - rect.left) / rect.width) * 100;
      setSplitPct(clampSplit(pct));
    };

    const onPointerUp = () => setDraggingSplit(false);

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
    };
  }, [draggingSplit]);

  const handleSplitKeyDown: React.KeyboardEventHandler<HTMLDivElement> = (e) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      setSplitPct((p) => clampSplit(p - 3));
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      setSplitPct((p) => clampSplit(p + 3));
    } else if (e.key === "Home") {
      e.preventDefault();
      setSplitPct(clampSplit(defaultSplitPercent));
    }
  };

  return (
    <div
      ref={rootRef}
      className={[
        "hf-root",
        draggingSplit ? "hf-root-resizing" : "",
        className ?? "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <header className="hf-topbar">
        <div className="hf-topbar-main">
          {documentName && (
            <h2 className="hf-doc-title" title={documentName}>
              {documentName}
            </h2>
          )}
          <div className="hf-topbar-actions">
            {headerActions}
            {deepLinkUrl && (
              <a
                href={deepLinkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hf-deeplink-btn"
              >
                {strings.openFullForensics}
                <ExternalLinkIcon />
              </a>
            )}
          </div>
        </div>

        <nav className="hf-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "analysis"}
            className={`hf-tab${tab === "analysis" ? " hf-tab-active" : ""}`}
            onClick={() => setTab("analysis")}
          >
            {strings.tabs.analysis}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "metadata"}
            className={`hf-tab${tab === "metadata" ? " hf-tab-active" : ""}`}
            onClick={() => setTab("metadata")}
          >
            {strings.tabs.metadata}
          </button>
          {showJsonTab && (
            <button
              type="button"
              role="tab"
              aria-selected={tab === "json"}
              className={`hf-tab${tab === "json" ? " hf-tab-active" : ""}`}
              onClick={() => setTab("json")}
            >
              {strings.tabs.json}
            </button>
          )}
        </nav>
      </header>

      <div
        ref={workspaceRef}
        className={`hf-workspace${showViewer ? "" : " hf-workspace-single"}`}
        style={
          showViewer
            ? ({ "--hf-split-left": `${splitPct.toFixed(2)}%` } as React.CSSProperties)
            : undefined
        }
      >
        <div className="hf-panel">
          {tab === "analysis" && (
            <div className="hf-analysis-stack">
              <FraudVerdictHeader />
              <FraudFindingsList />
              <FraudRecoveredChanges />
              <FraudCheckGroups />
            </div>
          )}
          {tab === "metadata" && <FraudMetadataPanel />}
          {tab === "json" && <JsonTabView />}
        </div>

        {showViewer && (
          <>
            <div
              role="separator"
              aria-orientation="vertical"
              aria-label="Resize report and document viewer"
              aria-valuenow={Math.round(splitPct)}
              aria-valuemin={MIN_SPLIT_PCT}
              aria-valuemax={MAX_SPLIT_PCT}
              tabIndex={0}
              title="Drag to resize · Double-click to reset"
              className={`hf-split-handle${draggingSplit ? " hf-split-handle-active" : ""}`}
              onPointerDown={startDrag}
              onDoubleClick={() => setSplitPct(clampSplit(defaultSplitPercent))}
              onKeyDown={handleSplitKeyDown}
            >
              <span className="hf-split-grip" aria-hidden="true" />
            </div>

            <div className="hf-viewer-col">
              <FraudDocumentViewer file={file} pdfWorkerSrc={pdfWorkerSrc} />
            </div>
          </>
        )}
      </div>

      {showViewer && showConnectorLines && <FraudBezierConnector rootRef={rootRef} />}
    </div>
  );
}

/**
 * Complete drop-in forensic fraud review surface for Holofin API v1.1.
 */
export function FraudReportView({
  result,
  locale = "en",
  defaultHeatmap = "auto",
  defaultShowApproximateRegions,
  onFindingSelect,
  onPageChange,
  ...shellProps
}: FraudReportViewProps) {
  return (
    <FraudReportProvider
      result={result}
      locale={locale}
      defaultHeatmap={defaultHeatmap}
      defaultShowApproximateRegions={defaultShowApproximateRegions}
      onFindingSelect={onFindingSelect}
      onPageChange={onPageChange}
    >
      <FraudReportShell {...shellProps} />
    </FraudReportProvider>
  );
}
