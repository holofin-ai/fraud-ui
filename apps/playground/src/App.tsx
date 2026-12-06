import React, { useRef, useState } from "react";
import {
  FraudReportView,
  type FraudAnalysisResult,
  type FraudFileSource,
  type FraudLocale,
} from "@holofin/fraud-react";
import { PLAYGROUND_SCENARIOS } from "./fixtures/scenarios.js";

type ThemePreset = "holofin" | "indigo" | "slate";

const BASE_URL = import.meta.env.BASE_URL ?? "/";
const PUBLIC_REGISTRY_BASE = "https://holofin-ai.github.io/fraud-ui/r";

export function App() {
  const [scenarioId, setScenarioId] = useState<string>(PLAYGROUND_SCENARIOS[0]!.id);
  const [locale, setLocale] = useState<FraudLocale>("en");
  const [theme, setTheme] = useState<ThemePreset>("holofin");
  const [decision, setDecision] = useState<"approved" | "rejected" | null>(null);
  const [showInstall, setShowInstall] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);

  // Optional local BYO JSON + PDF/Image override (stays 100% in browser memory).
  const [customResult, setCustomResult] = useState<FraudAnalysisResult | null>(null);
  const [customFile, setCustomFile] = useState<FraudFileSource | null>(null);
  const [customName, setCustomName] = useState<string>("custom-document.pdf");
  const [uploadError, setUploadError] = useState<string | null>(null);

  const jsonInputRef = useRef<HTMLInputElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const activeScenario =
    PLAYGROUND_SCENARIOS.find((s) => s.id === scenarioId) ?? PLAYGROUND_SCENARIOS[0]!;

  const result = customResult ?? activeScenario.results[locale];
  const file = customResult ? customFile : activeScenario.file;
  const documentName = customResult ? customName : activeScenario.documentName;

  const handleJsonUpload: React.ChangeEventHandler<HTMLInputElement> = async (e) => {
    setUploadError(null);
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      const parsed = JSON.parse(await f.text()) as Record<string, unknown>;
      // Accept raw `fraud_analysis_result`, full `GET /fraud-checks/{id}` (`result`),
      // or full `GET /workflow-runs/{id}` (`fraud_analysis_result`).
      const extracted = (parsed.fraud_analysis_result ??
        parsed.result ??
        parsed) as FraudAnalysisResult;
      if (!extracted || typeof extracted !== "object" || !("status" in extracted)) {
        throw new Error("JSON does not look like a Holofin fraud_analysis_result.");
      }
      setCustomResult(extracted);
      if (typeof parsed.document_name === "string") {
        setCustomName(parsed.document_name);
      } else {
        setCustomName(f.name.replace(/\.json$/i, ".pdf"));
      }
      setDecision(null);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Failed to parse JSON");
    }
  };

  const handleDocUpload: React.ChangeEventHandler<HTMLInputElement> = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setCustomFile(f);
    setCustomName(f.name);
  };

  const clearCustom = () => {
    setCustomResult(null);
    setCustomFile(null);
    setUploadError(null);
    if (jsonInputRef.current) jsonInputRef.current.value = "";
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className={`pg-app pg-theme-${theme}`}>
      <header className="pg-bar">
        <div className="pg-brand">
          <span className="pg-logo">H</span>
          <div>
            <h1 className="pg-title">@holofin/fraud-react</h1>
            <p className="pg-subtitle">
              Open-source forensic review UI for Holofin Fraud API v1.1
            </p>
          </div>
        </div>

        <div className="pg-controls">
          {/* Locale */}
          <div className="pg-seg">
            {(["en", "fr"] as const).map((lang) => (
              <button
                key={lang}
                type="button"
                className={`pg-seg-btn${locale === lang ? " pg-seg-active" : ""}`}
                onClick={() => setLocale(lang)}
              >
                {lang.toUpperCase()}
              </button>
            ))}
          </div>

          {/* White-label theme */}
          <select
            className="pg-select"
            aria-label="Theme preset"
            value={theme}
            onChange={(e) => setTheme(e.target.value as ThemePreset)}
          >
            <option value="holofin">Theme: Holofin</option>
            <option value="indigo">Theme: Partner Indigo</option>
            <option value="slate">Theme: Minimal Slate</option>
          </select>

          {/* Local JSON + File loader */}
          <input
            ref={jsonInputRef}
            type="file"
            accept="application/json"
            hidden
            onChange={handleJsonUpload}
          />
          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf,image/*"
            hidden
            onChange={handleDocUpload}
          />
          <button
            type="button"
            className="pg-btn pg-btn-accent"
            onClick={() => setShowInstall(true)}
          >
            Install · shadcn
          </button>
          <button
            type="button"
            className="pg-btn"
            onClick={() => jsonInputRef.current?.click()}
          >
            Load API JSON
          </button>
          {customResult && (
            <>
              <button
                type="button"
                className="pg-btn"
                onClick={() => fileInputRef.current?.click()}
              >
                Attach PDF / Image
              </button>
              <button type="button" className="pg-btn pg-btn-ghost" onClick={clearCustom}>
                Reset
              </button>
            </>
          )}
        </div>
      </header>

      {/* Scenario switcher */}
      <div className="pg-scenarios">
        {PLAYGROUND_SCENARIOS.map((sc) => {
          const active = !customResult && sc.id === scenarioId;
          return (
            <button
              key={sc.id}
              type="button"
              className={`pg-scenario-pill${active ? " pg-scenario-pill-active" : ""}`}
              onClick={() => {
                clearCustom();
                setScenarioId(sc.id);
                setDecision(null);
              }}
            >
              <span>{sc.label[locale]}</span>
              <span className="pg-scenario-badge">{sc.badge}</span>
            </button>
          );
        })}
        {uploadError && <span className="pg-error">{uploadError}</span>}
      </div>

      {/* Embedded FraudReportView */}
      <main className="pg-stage">
        <FraudReportView
          result={result}
          file={file}
          documentName={documentName}
          locale={locale}
          deepLinkUrl="https://app.holofin.ai"
          headerActions={
            <div className="pg-partner-actions">
              <button
                type="button"
                className={`pg-action-btn pg-action-reject${
                  decision === "rejected" ? " pg-action-selected" : ""
                }`}
                onClick={() => setDecision("rejected")}
              >
                {locale === "fr" ? "Refuser" : "Reject"}
              </button>
              <button
                type="button"
                className={`pg-action-btn pg-action-approve${
                  decision === "approved" ? " pg-action-selected" : ""
                }`}
                onClick={() => setDecision("approved")}
              >
                {locale === "fr" ? "Accepter" : "Approve"}
              </button>
            </div>
          }
        />
      </main>

      {showInstall && (
        <div
          className="pg-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Install Holofin Fraud UI"
          onClick={() => setShowInstall(false)}
        >
          <div className="pg-modal" onClick={(e) => e.stopPropagation()}>
            <div className="pg-modal-head">
              <div>
                <h2 className="pg-modal-title">Install Holofin Fraud UI</h2>
                <p className="pg-modal-sub">
                  Zero API keys in the browser — copy editable React + TypeScript source straight into your repo via shadcn.
                </p>
              </div>
              <button
                type="button"
                className="pg-modal-close"
                onClick={() => setShowInstall(false)}
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <div className="pg-modal-section">
              <h3>1. shadcn CLI (live registry served right here)</h3>
              <div className="pg-code-row">
                <code>
                  {`npx shadcn@latest add ${
                    typeof window !== "undefined"
                      ? `${window.location.origin}${BASE_URL}r/fraud-report.json`
                      : `${PUBLIC_REGISTRY_BASE}/fraud-report.json`
                  }`}
                </code>
                <button
                  type="button"
                  className="pg-copy-mini"
                  onClick={() => {
                    const cmd = `npx shadcn@latest add ${window.location.origin}${BASE_URL}r/fraud-report.json`;
                    navigator.clipboard?.writeText(cmd);
                    setCopiedCmd("shadcn");
                    setTimeout(() => setCopiedCmd(null), 1500);
                  }}
                >
                  {copiedCmd === "shadcn" ? "Copied" : "Copy"}
                </button>
              </div>
              <div className="pg-reg-links">
                <span>Registry JSONs:</span>
                {["registry", "fraud-report", "fraud-viewer", "fraud-overlay", "fraud-core"].map(
                  (item) => (
                    <a
                      key={item}
                      href={`${BASE_URL}r/${item}.json`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {item}.json
                    </a>
                  ),
                )}
              </div>
            </div>

            <div className="pg-modal-section">
              <h3>2. Named registry in components.json</h3>
              <pre className="pg-pre">{`{
  "registries": {
    "@holofin": "${PUBLIC_REGISTRY_BASE}/{name}.json"
  }
}

# Then add the full block or just the overlay layer:
npx shadcn@latest add @holofin/fraud-report
npx shadcn@latest add @holofin/fraud-overlay`}</pre>
            </div>

            <div className="pg-modal-section">
              <h3>3. Or clone the workspace repo</h3>
              <div className="pg-code-row">
                <code>git clone https://github.com/holofin-ai/fraud-ui.git</code>
                <button
                  type="button"
                  className="pg-copy-mini"
                  onClick={() => {
                    navigator.clipboard?.writeText(
                      "git clone https://github.com/holofin-ai/fraud-ui.git",
                    );
                    setCopiedCmd("npm");
                    setTimeout(() => setCopiedCmd(null), 1500);
                  }}
                >
                  {copiedCmd === "npm" ? "Copied" : "Copy"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
