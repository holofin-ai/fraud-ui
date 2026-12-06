import { describe, expect, it } from "vitest";
import {
  computeHeatmapRgba,
  diffRecoveredText,
  formatPageRanges,
  getFraudStrings,
  indexFraudAnalysis,
  parseSafeMarkdown,
  type FraudAnalysisResult,
} from "../src/index.js";

describe("diffRecoveredText", () => {
  it("highlights exact changed digits in financial amounts", () => {
    const res = diffRecoveredText("1 200,00 EUR", "9 200,00 EUR");
    expect(res.original).toEqual([
      { text: "1", kind: "removed" },
      { text: " 200,00 EUR", kind: "equal" },
    ]);
    expect(res.updated).toEqual([
      { text: "9", kind: "added" },
      { text: " 200,00 EUR", kind: "equal" },
    ]);
  });

  it("handles empty original text cleanly", () => {
    const res = diffRecoveredText("", "NEW");
    expect(res.original).toEqual([]);
    expect(res.updated).toEqual([{ text: "NEW", kind: "added" }]);
  });
});

describe("computeHeatmapRgba", () => {
  it("produces transparent pixels for 0 and dark orange for 100", () => {
    const rgba = computeHeatmapRgba({ rows: 1, cols: 2, values: [0, 100] });
    expect(Array.from(rgba.slice(0, 4))).toEqual([0, 0, 0, 0]);
    expect(Array.from(rgba.slice(4, 8))).toEqual([194, 65, 12, 170]);
  });

  it("clamps out-of-range values safely", () => {
    const rgba = computeHeatmapRgba({ rows: 1, cols: 2, values: [-10, 250] });
    expect(Array.from(rgba.slice(0, 4))).toEqual([0, 0, 0, 0]);
    expect(Array.from(rgba.slice(4, 8))).toEqual([194, 65, 12, 170]);
  });
});

describe("parseSafeMarkdown", () => {
  it("parses paragraphs, bullets, bold, italic, and inline code", () => {
    const blocks = parseSafeMarkdown(
      "A **white box** covers `1 200,00 EUR`.\n\n- Found on *page 2*\n- Producer: `iText`",
    );
    expect(blocks).toEqual([
      {
        type: "paragraph",
        tokens: [
          { type: "text", value: "A " },
          { type: "strong", value: "white box" },
          { type: "text", value: " covers " },
          { type: "code", value: "1 200,00 EUR" },
          { type: "text", value: "." },
        ],
      },
      {
        type: "list",
        items: [
          [
            { type: "text", value: "Found on " },
            { type: "em", value: "page 2" },
          ],
          [
            { type: "text", value: "Producer: " },
            { type: "code", value: "iText" },
          ],
        ],
      },
    ]);
  });
});

describe("indexFraudAnalysis", () => {
  const sample: FraudAnalysisResult = {
    status: "completed",
    risk_level: "high_risk",
    risk_score: 88,
    recognized_issuer: "CREDIT AGRICOLE",
    risk_factors: [
      {
        id: "content_tampering",
        label: "Content was tampered with",
        severity: "critical",
        details: "Edited closing balance.",
        sources: ["forensic"],
      },
      {
        id: "metadata_anomalies",
        label: "Metadata anomalies",
        severity: "medium",
        details: "Modified after creation.",
        sources: ["forensic"],
      },
    ],
    trust_factors: [],
    check_groups: [
      {
        id: "file_authenticity",
        label: "File authenticity",
        description: "File checks",
        issue_count: 2,
        severity: "critical",
        check_count: 42,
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
            type: "risk_factor",
            id: "metadata_anomalies",
            label: "Metadata anomalies",
            status: "failed",
            severity: "medium",
            check_count: null,
            pages: [1],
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
        bbox_norm: [0.5, 0.25, 0.12, 0.02],
        risk_factor: "content_tampering",
      },
      {
        page: 2,
        kind: "flagged_page_text",
        precision: "approximate",
        severity: "high",
        label: "Flagged text block",
        bbox_norm: [0.1, 0.2, 0.2, 0.02],
        risk_factor: "content_tampering",
      },
    ],
    heatmaps: [
      {
        page: 2,
        kind: "local_edit",
        risk_factor: "content_tampering",
        bbox_norm: [0.45, 0.2, 0.2, 0.1],
        rows: 2,
        cols: 2,
        values: [10, 90, 20, 80],
        threshold: 55,
      },
    ],
    recovered_changes: [
      {
        page: 2,
        original_text: "1 200,00 EUR",
        new_text: "9 200,00 EUR",
        bbox_norm: [0.5, 0.25, 0.12, 0.02],
      },
    ],
    pages: [
      { page: 1, width_pt: 595.3, height_pt: 841.9, rotation: 0 },
      { page: 2, width_pt: 595.3, height_pt: 841.9, rotation: 0 },
    ],
    document_metadata: null,
  };

  it("derives page tones, factor pages, counts, and first flagged page", () => {
    const idx = indexFraudAnalysis(sample);
    expect(idx.pageCount).toBe(2);
    expect(idx.pageTones[1]).toBe("warn");
    expect(idx.pageTones[2]).toBe("high");
    expect(idx.factorPages["content_tampering"]).toEqual([2]);
    expect(idx.factorPages["metadata_anomalies"]).toEqual([1]);
    expect(idx.exactRegionCount).toBe(1);
    expect(idx.approximateRegionCount).toBe(1);
    expect(idx.availableHeatmapKinds).toEqual(["local_edit"]);
    expect(idx.firstFlaggedPage).toBe(2);
  });

  it("formats compact page ranges and resolves EN/FR strings", () => {
    expect(formatPageRanges([3, 1, 2, 5, 6, 9])).toBe("p. 1–3, 5–6, 9");
    expect(getFraudStrings("fr").riskLevels.high_risk).toBe("Risque élevé");
    expect(getFraudStrings("en").riskLevels.trusted).toBe("Trusted");
  });
});
