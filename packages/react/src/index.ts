export {
  FraudReportProvider,
  useFraudReport,
  useOptionalFraudReport,
  type FraudLinkSource,
  type FraudReportContextValue,
  type FraudReportProviderProps,
} from "./context.js";

export {
  FraudBezierConnector,
  type FraudBezierConnectorProps,
} from "./components/BezierConnector.js";

export { RiskGaugeDial, type RiskGaugeDialProps } from "./components/RiskGaugeDial.js";
export {
  FraudVerdictHeader,
  type FraudVerdictHeaderProps,
} from "./components/FraudVerdictHeader.js";
export {
  FraudFindingsList,
  type FraudFindingsListProps,
} from "./components/FraudFindingsList.js";
export {
  FraudRecoveredChanges,
  type FraudRecoveredChangesProps,
} from "./components/FraudRecoveredChanges.js";
export {
  FraudCheckGroups,
  type FraudCheckGroupsProps,
} from "./components/FraudCheckGroups.js";
export {
  FraudMetadataPanel,
  type FraudMetadataPanelProps,
} from "./components/FraudMetadataPanel.js";
export {
  FraudOverlayLayer,
  type FraudOverlayLayerProps,
} from "./components/FraudOverlayLayer.js";
export {
  FraudDocumentViewer,
  type FraudDocumentViewerProps,
  type FraudFileSource,
} from "./components/FraudDocumentViewer.js";
export {
  FraudReportView,
  type FraudReportTab,
  type FraudReportViewProps,
} from "./components/FraudReportView.js";
export { SafeMarkdown, type SafeMarkdownProps } from "./components/SafeMarkdown.js";

// Re-export core types for single-import convenience.
export type {
  FraudAnalysisResult,
  FraudCheckEnvelope,
  FraudCheckGroup,
  FraudCheckGroupId,
  FraudCheckGroupItem,
  FraudCheckItemStatus,
  FraudCheckItemType,
  FraudDocumentMetadata,
  FraudHeatmap,
  FraudHeatmapKind,
  FraudLocale,
  FraudPageGeometry,
  FraudRecoveredChange,
  FraudRegion,
  FraudRegionKind,
  FraudRegionPrecision,
  FraudRiskFactor,
  FraudRiskLevel,
  FraudSeverity,
  FraudSource,
  FraudStatus,
  FraudTrustFactor,
  FraudXmpHistoryEntry,
  FraudXmpMetadata,
  NormalizedBBox,
} from "@holofin/fraud-core";
