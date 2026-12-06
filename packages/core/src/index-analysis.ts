import type {
  FraudAnalysisResult,
  FraudHeatmap,
  FraudHeatmapKind,
  FraudPageGeometry,
  FraudRegion,
  FraudSeverity,
} from "./types.js";

export type PageTone = "high" | "warn" | null;

export interface IndexedFraudRegion extends FraudRegion {
  index: number;
}

export interface IndexedFraudAnalysis {
  pageCount: number;
  pages: FraudPageGeometry[];
  pageTones: Record<number, PageTone>;
  factorPages: Record<string, number[]>;
  regionsByPage: Record<number, IndexedFraudRegion[]>;
  exactRegionCount: number;
  approximateRegionCount: number;
  heatmapsByPage: Record<number, FraudHeatmap[]>;
  availableHeatmapKinds: FraudHeatmapKind[];
  firstFlaggedPage: number;
}

const SEVERITY_ORDER: Record<FraudSeverity, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
  info: 4,
};

export function severityRank(severity: FraudSeverity | null | undefined): number {
  if (!severity) return 99;
  return SEVERITY_ORDER[severity] ?? 99;
}

function elevateTone(current: PageTone, severity: FraudSeverity | null | undefined): PageTone {
  if (severity === "critical" || severity === "high") return "high";
  if (severity === "medium" && current !== "high") return "warn";
  return current;
}

/**
 * Format sorted 1-based page numbers into compact ranges (e.g. `[1, 2, 3, 5]` -> `"p. 1–3, 5"`).
 */
export function formatPageRanges(pages: readonly number[]): string {
  const unique = Array.from(new Set(pages.filter((p) => Number.isInteger(p) && p >= 1))).sort(
    (a, b) => a - b,
  );
  if (unique.length === 0) return "";
  const ranges: string[] = [];
  let start = unique[0]!;
  let prev = start;
  for (let i = 1; i < unique.length; i++) {
    const cur = unique[i]!;
    if (cur === prev + 1) {
      prev = cur;
    } else {
      ranges.push(start === prev ? `${start}` : `${start}–${prev}`);
      start = cur;
      prev = cur;
    }
  }
  ranges.push(start === prev ? `${start}` : `${start}–${prev}`);
  return `p. ${ranges.join(", ")}`;
}

/**
 * Pre-index a `FraudAnalysisResult` for fast lookup by page and by risk factor.
 */
export function indexFraudAnalysis(result: FraudAnalysisResult): IndexedFraudAnalysis {
  const pageTones: Record<number, PageTone> = {};
  const factorPagesSet: Record<string, Set<number>> = {};
  const regionsByPage: Record<number, IndexedFraudRegion[]> = {};
  const heatmapsByPage: Record<number, FraudHeatmap[]> = {};
  const heatmapKindSet = new Set<FraudHeatmapKind>();

  const addFactorPage = (factorId: string | null | undefined, page: number) => {
    if (!factorId || page < 1) return;
    if (!factorPagesSet[factorId]) factorPagesSet[factorId] = new Set();
    factorPagesSet[factorId]!.add(page);
  };

  let maxPage = result.document_metadata?.page_count ?? 0;
  for (const p of result.pages ?? []) {
    if (p.page > maxPage) maxPage = p.page;
  }

  let exactRegionCount = 0;
  let approximateRegionCount = 0;

  (result.regions ?? []).forEach((region, index) => {
    if (region.page > maxPage) maxPage = region.page;
    if (region.precision === "exact") exactRegionCount++;
    else approximateRegionCount++;

    const list = regionsByPage[region.page] ?? (regionsByPage[region.page] = []);
    list.push({ ...region, index });

    pageTones[region.page] = elevateTone(pageTones[region.page] ?? null, region.severity);
    addFactorPage(region.risk_factor, region.page);
  });

  const factorSeverityMap: Record<string, FraudSeverity | null> = {};
  for (const rf of result.risk_factors ?? []) {
    factorSeverityMap[rf.id] = rf.severity;
  }

  for (const hm of result.heatmaps ?? []) {
    if (hm.page > maxPage) maxPage = hm.page;
    const list = heatmapsByPage[hm.page] ?? (heatmapsByPage[hm.page] = []);
    list.push(hm);
    heatmapKindSet.add(hm.kind);
    pageTones[hm.page] = elevateTone(
      pageTones[hm.page] ?? null,
      factorSeverityMap[hm.risk_factor] ?? "high",
    );
    addFactorPage(hm.risk_factor, hm.page);
  }

  for (const ch of result.recovered_changes ?? []) {
    if (ch.page > maxPage) maxPage = ch.page;
    pageTones[ch.page] = elevateTone(pageTones[ch.page] ?? null, "critical");
  }

  for (const group of result.check_groups ?? []) {
    for (const item of group.items ?? []) {
      for (const page of item.pages ?? []) {
        if (page > maxPage) maxPage = page;
        if (item.type === "risk_factor") {
          addFactorPage(item.id, page);
          if (item.status === "failed") {
            pageTones[page] = elevateTone(pageTones[page] ?? null, item.severity);
          }
        }
      }
    }
  }

  const pageCount = Math.max(1, maxPage);
  const factorPages: Record<string, number[]> = {};
  for (const [id, set] of Object.entries(factorPagesSet)) {
    factorPages[id] = Array.from(set).sort((a, b) => a - b);
  }

  let firstFlaggedPage = 1;
  for (let p = 1; p <= pageCount; p++) {
    if (pageTones[p] === "high") {
      firstFlaggedPage = p;
      break;
    }
  }
  if (pageTones[firstFlaggedPage] !== "high") {
    for (let p = 1; p <= pageCount; p++) {
      if (pageTones[p] === "warn") {
        firstFlaggedPage = p;
        break;
      }
    }
  }

  return {
    pageCount,
    pages: result.pages ?? [],
    pageTones,
    factorPages,
    regionsByPage,
    exactRegionCount,
    approximateRegionCount,
    heatmapsByPage,
    availableHeatmapKinds: Array.from(heatmapKindSet),
    firstFlaggedPage,
  };
}
