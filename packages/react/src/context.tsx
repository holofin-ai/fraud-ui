import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  getFraudStrings,
  indexFraudAnalysis,
  type FraudAnalysisResult,
  type FraudHeatmapKind,
  type FraudLocale,
  type FraudRiskFactor,
  type FraudStrings,
  type IndexedFraudAnalysis,
} from "@holofin/fraud-core";

export type FraudLinkSource =
  | { kind: "factor"; id: string; element: HTMLElement }
  | { kind: "change"; index: number; element: HTMLElement };

export interface FraudReportContextValue {
  result: FraudAnalysisResult;
  indexed: IndexedFraudAnalysis;
  locale: FraudLocale;
  strings: FraudStrings;
  currentPage: number;
  setCurrentPage: (page: number) => void;
  activeFactorId: string | null;
  setActiveFactorId: (id: string | null) => void;
  hoveredFactorId: string | null;
  setHoveredFactorId: (id: string | null) => void;
  activeRegionIndex: number | null;
  setActiveRegionIndex: (index: number | null) => void;
  activeChangeIndex: number | null;
  setActiveChangeIndex: (index: number | null) => void;
  hoveredChangeIndex: number | null;
  setHoveredChangeIndex: (index: number | null) => void;
  linkSource: FraudLinkSource | null;
  setLinkSource: (source: FraudLinkSource | null) => void;
  showExactRegions: boolean;
  setShowExactRegions: (show: boolean) => void;
  showApproximateRegions: boolean;
  setShowApproximateRegions: (show: boolean) => void;
  activeHeatmap: FraudHeatmapKind | null;
  setActiveHeatmap: (kind: FraudHeatmapKind | null) => void;
  toggleHeatmap: (kind: FraudHeatmapKind) => void;
  focusFactor: (factorId: string) => void;
  focusRegion: (regionIndex: number) => void;
  focusRecoveredChange: (changeIndex: number) => void;
}

const FraudReportContext = createContext<FraudReportContextValue | null>(null);

export interface FraudReportProviderProps {
  result: FraudAnalysisResult;
  locale?: FraudLocale;
  /** `"auto"` enables the first available heatmap when no exact regions exist. */
  defaultHeatmap?: "auto" | FraudHeatmapKind | null;
  /** Override whether approximate (`flagged_page_text`) regions start visible. */
  defaultShowApproximateRegions?: boolean;
  initialPage?: number;
  onFindingSelect?: (factor: FraudRiskFactor | null) => void;
  onPageChange?: (page: number) => void;
  children: React.ReactNode;
}

export function FraudReportProvider({
  result,
  locale = "en",
  defaultHeatmap = "auto",
  defaultShowApproximateRegions,
  initialPage,
  onFindingSelect,
  onPageChange,
  children,
}: FraudReportProviderProps) {
  const indexed = useMemo(() => indexFraudAnalysis(result), [result]);
  const strings = useMemo(() => getFraudStrings(locale), [locale]);

  const resolvedInitialPage = initialPage ?? indexed.firstFlaggedPage;
  const resolveInitialHeatmap = useCallback((): FraudHeatmapKind | null => {
    if (defaultHeatmap === null) return null;
    if (defaultHeatmap === "auto") {
      if (indexed.availableHeatmapKinds.length === 0) return null;
      return indexed.exactRegionCount === 0 ? (indexed.availableHeatmapKinds[0] ?? null) : null;
    }
    return indexed.availableHeatmapKinds.includes(defaultHeatmap) ? defaultHeatmap : null;
  }, [defaultHeatmap, indexed.availableHeatmapKinds, indexed.exactRegionCount]);

  const resolveInitialApprox = useCallback((): boolean => {
    if (defaultShowApproximateRegions !== undefined) return defaultShowApproximateRegions;
    return indexed.exactRegionCount === 0 && indexed.approximateRegionCount > 0;
  }, [defaultShowApproximateRegions, indexed.exactRegionCount, indexed.approximateRegionCount]);

  const [currentPage, setCurrentPageState] = useState<number>(resolvedInitialPage);
  const [activeFactorId, setActiveFactorIdState] = useState<string | null>(null);
  const [hoveredFactorId, setHoveredFactorId] = useState<string | null>(null);
  const [activeRegionIndex, setActiveRegionIndex] = useState<number | null>(null);
  const [activeChangeIndex, setActiveChangeIndex] = useState<number | null>(null);
  const [hoveredChangeIndex, setHoveredChangeIndex] = useState<number | null>(null);
  const [linkSource, setLinkSource] = useState<FraudLinkSource | null>(null);
  const [showExactRegions, setShowExactRegions] = useState<boolean>(true);
  const [showApproximateRegions, setShowApproximateRegions] = useState<boolean>(resolveInitialApprox);
  const [activeHeatmap, setActiveHeatmap] = useState<FraudHeatmapKind | null>(resolveInitialHeatmap);

  // Reset interactive state cleanly when the caller swaps `result` (e.g. next document).
  useEffect(() => {
    setCurrentPageState(initialPage ?? indexed.firstFlaggedPage);
    setActiveFactorIdState(null);
    setHoveredFactorId(null);
    setActiveRegionIndex(null);
    setActiveChangeIndex(null);
    setHoveredChangeIndex(null);
    setLinkSource(null);
    setShowExactRegions(true);
    setShowApproximateRegions(resolveInitialApprox());
    setActiveHeatmap(resolveInitialHeatmap());
  }, [result, initialPage, indexed.firstFlaggedPage, resolveInitialApprox, resolveInitialHeatmap]);

  const setCurrentPage = useCallback(
    (page: number) => {
      const clamped = Math.max(1, Math.min(indexed.pageCount, page));
      setCurrentPageState(clamped);
      onPageChange?.(clamped);
    },
    [indexed.pageCount, onPageChange],
  );

  const setActiveFactorId = useCallback(
    (id: string | null) => {
      setActiveFactorIdState(id);
      if (onFindingSelect) {
        const found = id ? (result.risk_factors.find((f) => f.id === id) ?? null) : null;
        onFindingSelect(found);
      }
    },
    [onFindingSelect, result.risk_factors],
  );

  const toggleHeatmap = useCallback((kind: FraudHeatmapKind) => {
    setActiveHeatmap((prev) => (prev === kind ? null : kind));
  }, []);

  const focusFactor = useCallback(
    (factorId: string) => {
      setActiveChangeIndex(null);
      setActiveRegionIndex(null);
      setActiveFactorId(factorId);

      const pages = indexed.factorPages[factorId];
      if (pages && pages.length > 0) {
        setCurrentPage(pages[0]!);
      }
      const factorHeatmaps = result.heatmaps.filter((h) => h.risk_factor === factorId);
      const factorExactRegions = result.regions.filter(
        (r) => r.risk_factor === factorId && r.precision === "exact",
      );
      if (factorHeatmaps.length > 0 && factorExactRegions.length === 0) {
        setActiveHeatmap(factorHeatmaps[0]!.kind);
      }
      const factorApproxRegions = result.regions.filter(
        (r) => r.risk_factor === factorId && r.precision === "approximate",
      );
      if (factorApproxRegions.length > 0 && factorExactRegions.length === 0) {
        setShowApproximateRegions(true);
      }
    },
    [indexed.factorPages, result.heatmaps, result.regions, setActiveFactorId, setCurrentPage],
  );

  const focusRegion = useCallback(
    (regionIndex: number) => {
      const region = result.regions[regionIndex];
      if (!region) return;
      setActiveChangeIndex(null);
      setActiveRegionIndex(regionIndex);
      setCurrentPage(region.page);
      if (region.risk_factor) {
        setActiveFactorId(region.risk_factor);
      }
    },
    [result.regions, setActiveFactorId, setCurrentPage],
  );

  const focusRecoveredChange = useCallback(
    (changeIndex: number) => {
      const change = result.recovered_changes[changeIndex];
      if (!change) return;
      setActiveRegionIndex(null);
      setActiveChangeIndex(changeIndex);
      setCurrentPage(change.page);
    },
    [result.recovered_changes, setCurrentPage],
  );

  const value = useMemo<FraudReportContextValue>(
    () => ({
      result,
      indexed,
      locale,
      strings,
      currentPage,
      setCurrentPage,
      activeFactorId,
      setActiveFactorId,
      hoveredFactorId,
      setHoveredFactorId,
      activeRegionIndex,
      setActiveRegionIndex,
      activeChangeIndex,
      setActiveChangeIndex,
      hoveredChangeIndex,
      setHoveredChangeIndex,
      linkSource,
      setLinkSource,
      showExactRegions,
      setShowExactRegions,
      showApproximateRegions,
      setShowApproximateRegions,
      activeHeatmap,
      setActiveHeatmap,
      toggleHeatmap,
      focusFactor,
      focusRegion,
      focusRecoveredChange,
    }),
    [
      result,
      indexed,
      locale,
      strings,
      currentPage,
      setCurrentPage,
      activeFactorId,
      setActiveFactorId,
      hoveredFactorId,
      activeRegionIndex,
      activeChangeIndex,
      hoveredChangeIndex,
      linkSource,
      showExactRegions,
      showApproximateRegions,
      activeHeatmap,
      toggleHeatmap,
      focusFactor,
      focusRegion,
      focusRecoveredChange,
    ],
  );

  return <FraudReportContext.Provider value={value}>{children}</FraudReportContext.Provider>;
}

export function useFraudReport(): FraudReportContextValue {
  const ctx = useContext(FraudReportContext);
  if (!ctx) {
    throw new Error("useFraudReport must be used inside a <FraudReportProvider>.");
  }
  return ctx;
}

export function useOptionalFraudReport(): FraudReportContextValue | null {
  return useContext(FraudReportContext);
}
