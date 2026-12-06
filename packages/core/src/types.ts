/**
 * TypeScript contract for Holofin API v1.1 `FraudAnalysisResult`.
 * See https://app.holofin.ai/docs/api/v1.1/fraud-analysis/
 */

export type FraudLocale = "en" | "fr";

export type FraudStatus = "completed" | "skipped";

export type FraudRiskLevel = "trusted" | "normal" | "warning" | "high_risk";

export type FraudSeverity = "critical" | "high" | "medium" | "low" | "info";

export type FraudSource = "forensic" | "template" | "content" | "seal" | "issuer";

export type FraudCheckGroupId = "content_consistency" | "file_authenticity" | "trust";

export type FraudCheckItemType = "risk_factor" | "trust_factor" | "rule" | "check_family";

export type FraudCheckItemStatus =
  | "passed"
  | "failed"
  | "error"
  | "unconfirmed"
  | "not_checked";

export type FraudRegionPrecision = "exact" | "approximate";

export type FraudRegionKind = string;

export type FraudHeatmapKind = string;

/** Normalized `[x, y, width, height]` in `[0, 1]` relative to the displayed page. */
export type NormalizedBBox = readonly [number, number, number, number];

export interface FraudRiskFactor {
  id: string;
  label: string | null;
  severity: FraudSeverity | null;
  details: string | null;
  sources: FraudSource[];
}

export interface FraudTrustFactor {
  id: string;
  label: string | null;
  passed: boolean;
  details: string | null;
  sources: FraudSource[];
}

export interface FraudCheckGroupItem {
  type: FraudCheckItemType;
  id: string | null;
  label: string;
  status: FraudCheckItemStatus;
  severity: FraudSeverity | null;
  check_count: number | null;
  pages: number[];
}

export interface FraudCheckGroup {
  id: FraudCheckGroupId;
  label: string;
  description: string;
  issue_count: number;
  severity: FraudSeverity | null;
  check_count: number;
  items: FraudCheckGroupItem[];
}

export interface FraudRegion {
  /** 1-indexed page number. */
  page: number;
  kind: FraudRegionKind;
  precision: FraudRegionPrecision;
  severity: FraudSeverity;
  label: string;
  bbox_norm: NormalizedBBox;
  risk_factor: string | null;
  original_text?: string;
  new_text?: string;
}

export interface FraudHeatmap {
  /** 1-indexed page number. */
  page: number;
  kind: FraudHeatmapKind;
  risk_factor: string;
  bbox_norm: NormalizedBBox;
  rows: number;
  cols: number;
  /** Row-major grid of `rows * cols` intensities in `[0, 100]`. */
  values: number[];
  threshold: number | null;
}

export interface FraudRecoveredChange {
  /** 1-indexed page number. */
  page: number;
  original_text: string;
  new_text: string;
  bbox_norm?: NormalizedBBox;
}

export interface FraudPageGeometry {
  /** 1-indexed page number. */
  page: number;
  width_pt: number;
  height_pt: number;
  rotation: number;
}

export interface FraudXmpHistoryEntry {
  action: string | null;
  when: string | null;
  software_agent: string | null;
}

export interface FraudXmpMetadata {
  creator_tool: string | null;
  producer: string | null;
  created_at: string | null;
  modified_at: string | null;
  history: FraudXmpHistoryEntry[];
}

export interface FraudDocumentMetadata {
  format: string | null;
  mime_type: string | null;
  title: string | null;
  author: string | null;
  subject: string | null;
  creator: string | null;
  producer: string | null;
  created_at: string | null;
  modified_at: string | null;
  page_count: number | null;
  page_size_mm: readonly [number, number] | null;
  image_size_px: readonly [number, number] | null;
  pdf_version: string | null;
  revision_count: number | null;
  encrypted: boolean | null;
  has_javascript: boolean | null;
  has_forms: boolean | null;
  xmp: FraudXmpMetadata | null;
}

export interface FraudAnalysisResult {
  status: FraudStatus;
  skip_reason?: string | null;
  risk_level: FraudRiskLevel | null;
  risk_score: number | null;
  recognized_issuer: string | null;
  risk_factors: FraudRiskFactor[];
  trust_factors: FraudTrustFactor[];
  check_groups: FraudCheckGroup[];
  regions: FraudRegion[];
  heatmaps: FraudHeatmap[];
  recovered_changes: FraudRecoveredChange[];
  pages: FraudPageGeometry[];
  document_metadata: FraudDocumentMetadata | null;
}

/** Optional wrapper matching `GET /api/v1.1/fraud-checks/{id}`. */
export interface FraudCheckEnvelope {
  id: string;
  status: "pending" | "running" | "completed" | "failed" | "cancelled";
  document_id: string;
  document_name: string | null;
  created_at: string | null;
  completed_at: string | null;
  metadata?: Record<string, unknown>;
  result: FraudAnalysisResult | null;
  analysis_url?: string | null;
  error?: { message: string } | null;
}
