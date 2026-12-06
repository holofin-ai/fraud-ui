import React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FraudOverlayLayer, FraudReportView, type FraudAnalysisResult } from "../src/index.js";

afterEach(() => {
  cleanup();
});

const SAMPLE_TAMPERED: FraudAnalysisResult = {
  status: "completed",
  risk_level: "high_risk",
  risk_score: 91,
  recognized_issuer: "BNP PARIBAS",
  risk_factors: [
    {
      id: "content_tampering",
      label: "Content was tampered with",
      severity: "critical",
      details: "A **white box** covers `1 200,00 EUR` and replaces it with `9 200,00 EUR`.",
      sources: ["forensic", "content"],
    },
  ],
  trust_factors: [
    {
      id: "known_producer",
      label: "Recognized document producer",
      passed: true,
      details: null,
      sources: ["template"],
    },
  ],
  check_groups: [
    {
      id: "file_authenticity",
      label: "File authenticity",
      description: "The file itself: its history, fonts, structure and images.",
      issue_count: 1,
      severity: "critical",
      check_count: 48,
      items: [
        {
          type: "risk_factor",
          id: "content_tampering",
          label: "Content was tampered with",
          status: "failed",
          severity: "critical",
          check_count: null,
          pages: [2],
        },
        {
          type: "check_family",
          id: "fonts",
          label: "Fonts",
          status: "passed",
          severity: null,
          check_count: 19,
          pages: [],
        },
      ],
    },
  ],
  regions: [
    {
      page: 2,
      kind: "coverup",
      precision: "exact",
      severity: "critical",
      label: "White rectangle coverup",
      bbox_norm: [0.51, 0.25, 0.14, 0.02],
      risk_factor: "content_tampering",
      original_text: "1 200,00 EUR",
      new_text: "9 200,00 EUR",
    },
  ],
  heatmaps: [],
  recovered_changes: [
    {
      page: 2,
      original_text: "1 200,00 EUR",
      new_text: "9 200,00 EUR",
      bbox_norm: [0.51, 0.25, 0.14, 0.02],
    },
  ],
  pages: [
    { page: 1, width_pt: 595.3, height_pt: 841.9, rotation: 0 },
    { page: 2, width_pt: 595.3, height_pt: 841.9, rotation: 0 },
  ],
  document_metadata: {
    format: "pdf",
    mime_type: "application/pdf",
    title: "Relevé BNP",
    author: null,
    subject: null,
    creator: "iLovePDF",
    producer: "pdf-lib",
    created_at: "2026-10-02T09:14:00+02:00",
    modified_at: "2026-11-28T17:40:11+01:00",
    page_count: 2,
    page_size_mm: [210, 297],
    image_size_px: null,
    pdf_version: "1.7",
    revision_count: 3,
    encrypted: false,
    has_javascript: false,
    has_forms: false,
    xmp: {
      creator_tool: "Adobe Acrobat Pro",
      producer: "pdf-lib",
      created_at: "2026-10-02T09:14:00+02:00",
      modified_at: "2026-11-28T17:40:11+01:00",
      history: [
        { action: "saved", when: "2026-11-28T17:40:11+01:00", software_agent: "Adobe Acrobat Pro" },
      ],
    },
  },
};

describe("FraudReportView", () => {
  it("renders verdict, findings, recovered changes, check groups, and tabs", () => {
    const onFindingSelect = vi.fn();
    render(
      <FraudReportView
        result={SAMPLE_TAMPERED}
        documentName="statement_nov_2026.pdf"
        onFindingSelect={onFindingSelect}
        deepLinkUrl="https://app.holofin.ai/fraud/pda_123"
      />,
    );

    expect(screen.getByText("statement_nov_2026.pdf")).toBeTruthy();
    expect(screen.getByText("91")).toBeTruthy();
    expect(screen.getByText("High risk")).toBeTruthy();
    expect(screen.getByText("BNP PARIBAS")).toBeTruthy();
    expect(screen.getByText("Content was tampered with")).toBeTruthy();
    expect(screen.getByText("Recovered content changes")).toBeTruthy();
    expect(screen.getByText("Page 2 / 2")).toBeTruthy();

    // Expand "What we checked" tile
    fireEvent.click(screen.getByText("File authenticity"));
    expect(screen.getByText("Fonts")).toBeTruthy();

    // Switch to Metadata tab
    fireEvent.click(screen.getByRole("tab", { name: "Metadata" }));
    expect(screen.getByText("iLovePDF")).toBeTruthy();
    expect(screen.getByText("XMP edit history")).toBeTruthy();

    // Switch to JSON tab
    fireEvent.click(screen.getByRole("tab", { name: "JSON" }));
    expect(screen.getByText("Copy JSON")).toBeTruthy();
  });

  it("renders skipped banner cleanly in French", () => {
    const skipped: FraudAnalysisResult = {
      status: "skipped",
      skip_reason: "not_native_pdf",
      risk_level: null,
      risk_score: null,
      recognized_issuer: null,
      risk_factors: [],
      trust_factors: [],
      check_groups: [],
      regions: [],
      heatmaps: [],
      recovered_changes: [],
      pages: [],
      document_metadata: null,
    };

    render(<FraudReportView result={skipped} locale="fr" showViewer={false} />);
    expect(screen.getByText("Analyse de fraude ignorée")).toBeTruthy();
    expect(
      screen.getByText("Le document n'est pas un PDF natif (filtre de l'organisation)."),
    ).toBeTruthy();
  });

  it("allows standalone FraudOverlayLayer usage without provider (BYO PDF viewer)", () => {
    const onRegionClick = vi.fn();
    render(
      <div style={{ position: "relative", width: 500, height: 700 }}>
        <FraudOverlayLayer
          page={2}
          result={SAMPLE_TAMPERED}
          onRegionClick={onRegionClick}
        />
      </div>,
    );

    const regionBtn = screen.getByRole("button", { name: "White rectangle coverup" });
    fireEvent.click(regionBtn);
    expect(onRegionClick).toHaveBeenCalledTimes(1);
    expect(onRegionClick.mock.calls[0]?.[0]?.kind).toBe("coverup");
  });

  it("renders real page thumbnails for multi-page images and right-aligns edge tooltips", () => {
    const edgeTampered: FraudAnalysisResult = {
      ...SAMPLE_TAMPERED,
      regions: [
        {
          ...SAMPLE_TAMPERED.regions[0]!,
          bbox_norm: [0.78, 0.33, 0.14, 0.02],
        },
      ],
    };

    const { container } = render(
      <FraudReportView
        result={edgeTampered}
        file={[
          "data:image/png;base64,iVBORw0KGgo=",
          "data:image/png;base64,iVBORw0KGgo=",
        ]}
      />,
    );

    const thumbs = container.querySelectorAll(".hf-rail-img");
    expect(thumbs.length).toBe(2);

    const regionBtn = screen.getByRole("button", { name: "White rectangle coverup" });
    fireEvent.mouseEnter(regionBtn);
    const tip = screen.getByRole("tooltip");
    expect(tip.className).toContain("hf-region-tooltip-right");
  });

  it("supports resizing the split pane via keyboard and double-click reset", () => {
    render(<FraudReportView result={SAMPLE_TAMPERED} defaultSplitPercent={46} />);
    const sep = screen.getByRole("separator", { name: "Resize report and document viewer" });
    expect(sep.getAttribute("aria-valuenow")).toBe("46");

    fireEvent.keyDown(sep, { key: "ArrowRight" });
    expect(sep.getAttribute("aria-valuenow")).toBe("49");

    fireEvent.doubleClick(sep);
    expect(sep.getAttribute("aria-valuenow")).toBe("46");
  });
});
