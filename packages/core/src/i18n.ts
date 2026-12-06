import type {
  FraudCheckItemStatus,
  FraudHeatmapKind,
  FraudLocale,
  FraudRiskLevel,
  FraudSeverity,
  FraudSource,
} from "./types.js";

export interface FraudStrings {
  tabs: {
    analysis: string;
    metadata: string;
    json: string;
  };
  riskLevels: Record<FraudRiskLevel, string>;
  verdictCaptions: Record<FraudRiskLevel, string>;
  severities: Record<FraudSeverity, string>;
  sources: Record<FraudSource, string>;
  heatmapKinds: Record<string, string>;
  checkStatuses: Record<FraudCheckItemStatus, string>;
  skippedTitle: string;
  skippedReasons: Record<string, string>;
  skippedFallback: string;
  recognizedIssuer: string;
  whyThisScore: string;
  scanBadge: string;
  nothingFlagged: string;
  trustFactors: string;
  recoveredChanges: string;
  recoveredChangesIntro: string;
  whatWeChecked: string;
  noIssue: string;
  issueCount: (n: number) => string;
  checksRun: (n: number) => string;
  checkCount: (n: number) => string;
  noChecksInGroup: string;
  pageLabel: string;
  originalText: string;
  newText: string;
  changesCount: (n: number) => string;
  openFullForensics: string;
  viewer: {
    pageOf: (page: number, total: number) => string;
    previousPage: string;
    nextPage: string;
    zoomIn: string;
    zoomOut: string;
    resetZoom: string;
    fitWidth: string;
    fullscreen: string;
    exitFullscreen: string;
    exactRegions: string;
    approximateRegions: string;
    heatmapToggle: (kind: FraudHeatmapKind) => string;
    heatmapLegendLow: string;
    heatmapLegendHigh: string;
    heatmapCaptions: Record<string, string>;
    heatmapCaptionFallback: string;
    noDocument: string;
    loadingDocument: string;
    documentError: string;
    approximateBadge: string;
    exactBadge: string;
  };
  metadata: {
    fileProperties: string;
    xmpHistory: string;
    format: string;
    mimeType: string;
    title: string;
    author: string;
    subject: string;
    creator: string;
    producer: string;
    createdAt: string;
    modifiedAt: string;
    pages: string;
    pageSize: string;
    imageSize: string;
    pdfVersion: string;
    revisions: string;
    encrypted: string;
    javascript: string;
    forms: string;
    yes: string;
    no: string;
    none: string;
    unavailable: string;
    creatorTool: string;
    xmpProducer: string;
  };
  jsonCopy: string;
  jsonCopied: string;
}

const EN: FraudStrings = {
  tabs: {
    analysis: "Analysis",
    metadata: "Metadata",
    json: "JSON",
  },
  riskLevels: {
    trusted: "Trusted",
    normal: "Normal",
    warning: "Warning",
    high_risk: "High risk",
  },
  verdictCaptions: {
    trusted: "Matches a known issuer template, with no significant risk indicator.",
    normal: "No strong risk indicator found.",
    warning: "Indicators worth reviewing before you accept this document.",
    high_risk: "Strong evidence of tampering or forgery.",
  },
  severities: {
    critical: "Critical",
    high: "High",
    medium: "Medium",
    low: "Low",
    info: "Info",
  },
  sources: {
    forensic: "Forensic",
    template: "Template",
    content: "Content",
    seal: "Seal",
    issuer: "Issuer",
  },
  heatmapKinds: {
    ai_redraw: "AI redraw heatmap",
    local_edit: "Local edit heatmap",
  },
  checkStatuses: {
    passed: "Passed",
    failed: "Failed",
    error: "Could not run",
    unconfirmed: "Not confirmed",
    not_checked: "Not checked",
  },
  skippedTitle: "Fraud analysis skipped",
  skippedReasons: {
    not_native_pdf: "Document is not a native PDF (organization filter).",
    not_bank_statement: "Document is not a bank statement (organization filter).",
    profile_off: "Fraud analysis is disabled for this document type.",
  },
  skippedFallback: "This document was excluded by your organization's fraud filters. Treat as not analyzed, not clean.",
  recognizedIssuer: "Recognized issuer",
  whyThisScore: "Why this score",
  scanBadge: "Scan / Image",
  nothingFlagged: "Nothing to flag: no check that ran on this document found a problem.",
  trustFactors: "Trust indicators",
  recoveredChanges: "Recovered content changes",
  recoveredChangesIntro:
    "Earlier saved states inside this PDF revealed values that were changed between revisions.",
  whatWeChecked: "What we checked",
  noIssue: "No issue",
  issueCount: (n) => (n === 1 ? "1 issue" : `${n} issues`),
  checksRun: (n) => (n === 1 ? "1 check run" : `${n} checks run`),
  checkCount: (n) => (n === 1 ? "1 check" : `${n} checks`),
  noChecksInGroup: "No check of this category ran on this document.",
  pageLabel: "Page",
  originalText: "Original text",
  newText: "New text",
  changesCount: (n) => (n === 1 ? "1 change" : `${n} changes`),
  openFullForensics: "Open full forensics",
  viewer: {
    pageOf: (page, total) => `Page ${page} / ${total}`,
    previousPage: "Previous page",
    nextPage: "Next page",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    resetZoom: "Reset zoom",
    fitWidth: "Fit width",
    fullscreen: "Fullscreen",
    exitFullscreen: "Exit fullscreen",
    exactRegions: "Exact boxes",
    approximateRegions: "Page areas",
    heatmapToggle: (kind) =>
      kind === "ai_redraw" ? "AI redraw map" : kind === "local_edit" ? "Local edit map" : "Heatmap",
    heatmapLegendLow: "Low",
    heatmapLegendHigh: "High",
    heatmapCaptions: {
      ai_redraw: "Hotter orange areas indicate stronger AI image-regeneration traces.",
      local_edit: "Hotter orange areas indicate localized pixel or compression anomalies.",
    },
    heatmapCaptionFallback: "Hotter orange areas indicate stronger localized anomalies.",
    noDocument: "Pass a PDF URL, Blob, ArrayBuffer, or page images via the `file` prop to inspect overlays.",
    loadingDocument: "Rendering document…",
    documentError: "Unable to render document",
    approximateBadge: "Page-level match",
    exactBadge: "Localized edit",
  },
  metadata: {
    fileProperties: "File metadata",
    xmpHistory: "XMP edit history",
    format: "Format",
    mimeType: "MIME type",
    title: "Title",
    author: "Author",
    subject: "Subject",
    creator: "Creator",
    producer: "Producer",
    createdAt: "Created",
    modifiedAt: "Modified",
    pages: "Pages",
    pageSize: "Page size",
    imageSize: "Image size",
    pdfVersion: "PDF version",
    revisions: "Revisions",
    encrypted: "Encrypted",
    javascript: "JavaScript",
    forms: "Forms",
    yes: "Yes",
    no: "No",
    none: "—",
    unavailable: "No document metadata available.",
    creatorTool: "XMP Creator tool",
    xmpProducer: "XMP Producer",
  },
  jsonCopy: "Copy JSON",
  jsonCopied: "Copied",
};

const FR: FraudStrings = {
  tabs: {
    analysis: "Analyse",
    metadata: "Métadonnées",
    json: "JSON",
  },
  riskLevels: {
    trusted: "Fiable",
    normal: "Normal",
    warning: "Avertissement",
    high_risk: "Risque élevé",
  },
  verdictCaptions: {
    trusted: "Correspond à un modèle d'émetteur connu, sans indicateur de risque significatif.",
    normal: "Aucun indicateur de risque fort détecté.",
    warning: "Des indicateurs méritent une vérification avant d'accepter ce document.",
    high_risk: "Preuves solides de falsification ou de modification.",
  },
  severities: {
    critical: "Critique",
    high: "Élevé",
    medium: "Moyen",
    low: "Faible",
    info: "Info",
  },
  sources: {
    forensic: "Forensique",
    template: "Modèle",
    content: "Contenu",
    seal: "Cachet",
    issuer: "Émetteur",
  },
  heatmapKinds: {
    ai_redraw: "Carte de regénération IA",
    local_edit: "Carte d'édition locale",
  },
  checkStatuses: {
    passed: "Réussi",
    failed: "Échoué",
    error: "Non exécuté",
    unconfirmed: "Non confirmé",
    not_checked: "Non vérifié",
  },
  skippedTitle: "Analyse de fraude ignorée",
  skippedReasons: {
    not_native_pdf: "Le document n'est pas un PDF natif (filtre de l'organisation).",
    not_bank_statement: "Le document n'est pas un relevé bancaire (filtre de l'organisation).",
    profile_off: "L'analyse de fraude est désactivée pour ce type de document.",
  },
  skippedFallback:
    "Ce document a été exclu par les filtres fraude de votre organisation. Ne pas traiter comme sain.",
  recognizedIssuer: "Émetteur reconnu",
  whyThisScore: "Pourquoi ce score",
  scanBadge: "Scan / Image",
  nothingFlagged: "Rien à signaler : aucun contrôle exécuté sur ce document n'a détecté de problème.",
  trustFactors: "Indicateurs de confiance",
  recoveredChanges: "Modifications de contenu récupérées",
  recoveredChangesIntro:
    "Des révisions antérieures conservées dans ce PDF montrent les valeurs avant et après modification.",
  whatWeChecked: "Ce que nous avons vérifié",
  noIssue: "Aucun problème",
  issueCount: (n) => (n === 1 ? "1 anomalie" : `${n} anomalies`),
  checksRun: (n) => (n === 1 ? "1 contrôle effectué" : `${n} contrôles effectués`),
  checkCount: (n) => (n === 1 ? "1 contrôle" : `${n} contrôles`),
  noChecksInGroup: "Aucun contrôle de cette catégorie n'a pu s'exécuter sur ce document.",
  pageLabel: "Page",
  originalText: "Texte original",
  newText: "Nouveau texte",
  changesCount: (n) => (n === 1 ? "1 modification" : `${n} modifications`),
  openFullForensics: "Ouvrir l'analyse complète",
  viewer: {
    pageOf: (page, total) => `Page ${page} / ${total}`,
    previousPage: "Page précédente",
    nextPage: "Page suivante",
    zoomIn: "Zoom avant",
    zoomOut: "Zoom arrière",
    resetZoom: "Réinitialiser le zoom",
    fitWidth: "Ajuster à la largeur",
    fullscreen: "Plein écran",
    exitFullscreen: "Quitter le plein écran",
    exactRegions: "Zones exactes",
    approximateRegions: "Zones de page",
    heatmapToggle: (kind) =>
      kind === "ai_redraw" ? "Carte IA" : kind === "local_edit" ? "Carte d'édition" : "Carte de chaleur",
    heatmapLegendLow: "Faible",
    heatmapLegendHigh: "Fort",
    heatmapCaptions: {
      ai_redraw: "Les zones orange foncé indiquent les traces les plus fortes de regénération IA.",
      local_edit: "Les zones orange foncé indiquent une anomalie locale de pixels ou de compression.",
    },
    heatmapCaptionFallback: "Les zones orange foncé indiquent les anomalies localisées les plus fortes.",
    noDocument:
      "Fournissez une URL PDF, un Blob, un ArrayBuffer ou des images via la prop `file` pour afficher les zones.",
    loadingDocument: "Chargement du document…",
    documentError: "Impossible d'afficher le document",
    approximateBadge: "Anomalie de page",
    exactBadge: "Modification localisée",
  },
  metadata: {
    fileProperties: "Métadonnées du fichier",
    xmpHistory: "Historique d'édition XMP",
    format: "Format",
    mimeType: "Type MIME",
    title: "Titre",
    author: "Auteur",
    subject: "Sujet",
    creator: "Créateur",
    producer: "Producteur",
    createdAt: "Créé le",
    modifiedAt: "Modifié le",
    pages: "Pages",
    pageSize: "Format de page",
    imageSize: "Dimensions image",
    pdfVersion: "Version PDF",
    revisions: "Révisions",
    encrypted: "Chiffré",
    javascript: "JavaScript",
    forms: "Formulaires",
    yes: "Oui",
    no: "Non",
    none: "—",
    unavailable: "Aucune métadonnée disponible.",
    creatorTool: "Outil XMP",
    xmpProducer: "Producteur XMP",
  },
  jsonCopy: "Copier le JSON",
  jsonCopied: "Copié",
};

const CATALOGUES: Record<FraudLocale, FraudStrings> = { en: EN, fr: FR };

export function getFraudStrings(locale: FraudLocale = "en"): FraudStrings {
  return CATALOGUES[locale] ?? EN;
}
