import type { FraudAnalysisResult, FraudLocale } from "@holofin/fraud-core";
import {
  PAYSLIP_SCAN_PAGE,
  UTILITY_BILL_SCAN_PAGE,
} from "./mockDocuments.js";

export interface PlaygroundScenario {
  id: string;
  label: Record<FraudLocale, string>;
  badge: string;
  documentName: string;
  file: string | string[];
  results: Record<FraudLocale, FraudAnalysisResult>;
}

/** Generate a smooth synthetic heatmap peaking around (cx, cy) in grid coordinates. */
function makeGaussianHeatmap(
  rows: number,
  cols: number,
  peaks: Array<{ r: number; c: number; radius: number; strength: number }>,
): number[] {
  const out: number[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      let val = 0;
      for (const p of peaks) {
        const d2 = (r - p.r) ** 2 + (c - p.c) ** 2;
        const g = p.strength * Math.exp(-d2 / (2 * p.radius * p.radius));
        if (g > val) val = g;
      }
      out.push(Math.round(Math.min(100, Math.max(0, val))));
    }
  }
  return out;
}

const TAMPERED_NATIVE_EN: FraudAnalysisResult = {
  status: "completed",
  risk_level: "high_risk",
  risk_score: 92,
  recognized_issuer: "BANQUE EXEMPLE — PARTICULIER",
  risk_factors: [
    {
      id: "content_tampering",
      label: "Content was tampered with",
      severity: "critical",
      details:
        "Two monetary figures on **page 2** were masked with white coverup rectangles and retyped in a later PDF revision:\n\n- Salary transfer changed from `2 410,00 EUR` to `6 410,00 EUR`\n- Closing balance changed from `1 200,00 EUR` to `9 200,00 EUR`",
      sources: ["forensic", "content"],
    },
    {
      id: "pdf_modified_after_creation",
      label: "PDF edited with desktop authoring tool",
      severity: "high",
      details:
        "The file carries **3 incremental revisions** and an XMP save entry from `Adobe Acrobat Pro` recorded 4 days after the issuer generated the original statement.",
      sources: ["forensic"],
    },
    {
      id: "template_font_mismatch",
      label: "Unexpected font set for recognized issuer",
      severity: "medium",
      details:
        "Page 2 introduces a system font not observed in authentic statements from this bank.",
      sources: ["template", "forensic"],
    },
  ],
  trust_factors: [
    {
      id: "template_visual_match",
      label: "Visual layout matches known issuer",
      passed: true,
      details: "Page 1 matches the visual template of BANQUE EXEMPLE.",
      sources: ["template"],
    },
  ],
  check_groups: [
    {
      id: "content_consistency",
      label: "Content consistency",
      description: "Balances, totals, dates and internal arithmetic across the document.",
      issue_count: 1,
      severity: "critical",
      check_count: 8,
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
          id: "figures_and_identifiers",
          label: "Figures and identifiers",
          status: "passed",
          severity: null,
          check_count: 6,
          pages: [],
        },
      ],
    },
    {
      id: "file_authenticity",
      label: "File authenticity",
      description: "The file itself: its history, its fonts, its structure and its images.",
      issue_count: 2,
      severity: "high",
      check_count: 64,
      items: [
        {
          type: "risk_factor",
          id: "pdf_modified_after_creation",
          label: "PDF edited with desktop authoring tool",
          status: "failed",
          severity: "high",
          check_count: null,
          pages: [2],
        },
        {
          type: "risk_factor",
          id: "template_font_mismatch",
          label: "Unexpected font set for recognized issuer",
          status: "failed",
          severity: "medium",
          check_count: null,
          pages: [2],
        },
        {
          type: "check_family",
          id: "pdf_structure",
          label: "PDF structure",
          status: "passed",
          severity: null,
          check_count: 21,
          pages: [],
        },
        {
          type: "check_family",
          id: "image_quality",
          label: "Image quality",
          status: "passed",
          severity: null,
          check_count: 12,
          pages: [],
        },
      ],
    },
    {
      id: "trust",
      label: "Trust",
      description: "What the issuer is known to produce: its templates, its seal, its own server.",
      issue_count: 0,
      severity: null,
      check_count: 9,
      items: [
        {
          type: "trust_factor",
          id: "template_visual_match",
          label: "Visual layout matches known issuer",
          status: "passed",
          severity: null,
          check_count: null,
          pages: [1],
        },
      ],
    },
  ],
  regions: [
    {
      page: 2,
      kind: "content_tampering",
      precision: "exact",
      severity: "critical",
      label: "Salary credit altered between PDF revisions",
      bbox_norm: [0.7929, 0.2084, 0.127, 0.0175],
      risk_factor: "content_tampering",
      original_text: "2 410,00 EUR",
      new_text: "6 410,00 EUR",
    },
    {
      page: 2,
      kind: "coverup",
      precision: "exact",
      severity: "critical",
      label: "White rectangle covering closing balance",
      bbox_norm: [0.7794, 0.3319, 0.1391, 0.0191],
      risk_factor: "content_tampering",
      original_text: "1 200,00 EUR",
      new_text: "9 200,00 EUR",
    },
    {
      page: 2,
      kind: "flagged_page_text",
      precision: "approximate",
      severity: "medium",
      label: '"VIR SEPA SALAIRE ACME FRANCE SAS" — Unexpected font set',
      bbox_norm: [0.1932, 0.2082, 0.3183, 0.0163],
      risk_factor: "template_font_mismatch",
    },
    {
      page: 2,
      kind: "flagged_page_text",
      precision: "approximate",
      severity: "medium",
      label: '"NOUVEAU SOLDE CRÉDITEUR AU 31/10/2026" — Unexpected font set',
      bbox_norm: [0.084, 0.3317, 0.4035, 0.018],
      risk_factor: "template_font_mismatch",
    },
  ],
  heatmaps: [],
  recovered_changes: [
    {
      page: 2,
      original_text: "2 410,00 EUR",
      new_text: "6 410,00 EUR",
      bbox_norm: [0.7929, 0.2084, 0.127, 0.0175],
    },
    {
      page: 2,
      original_text: "1 200,00 EUR",
      new_text: "9 200,00 EUR",
      bbox_norm: [0.7794, 0.3319, 0.1391, 0.0191],
    },
  ],
  pages: [
    { page: 1, width_pt: 595.3, height_pt: 841.9, rotation: 0 },
    { page: 2, width_pt: 595.3, height_pt: 841.9, rotation: 0 },
  ],
  document_metadata: {
    format: "pdf",
    mime_type: "application/pdf",
    title: "Relevé de compte Octobre 2026",
    author: null,
    subject: null,
    creator: "Adobe Acrobat Pro 24.3",
    producer: "Adobe PDF Library 24.3",
    created_at: "2026-11-01T06:12:00+01:00",
    modified_at: "2026-11-05T19:44:22+01:00",
    page_count: 2,
    page_size_mm: [210.0, 297.0],
    image_size_px: null,
    pdf_version: "1.7",
    revision_count: 3,
    encrypted: false,
    has_javascript: false,
    has_forms: false,
    xmp: {
      creator_tool: "Adobe Acrobat Pro 24.3",
      producer: "Adobe PDF Library 24.3",
      created_at: "2026-11-01T06:12:00+01:00",
      modified_at: "2026-11-05T19:44:22+01:00",
      history: [
        {
          action: "created",
          when: "2026-11-01T06:12:00+01:00",
          software_agent: "BankCore Statement Engine 8.4",
        },
        {
          action: "converted",
          when: "2026-11-05T19:39:10+01:00",
          software_agent: "Adobe Acrobat Pro 24.3",
        },
        {
          action: "saved",
          when: "2026-11-05T19:44:22+01:00",
          software_agent: "Adobe Acrobat Pro 24.3",
        },
      ],
    },
  },
};

const TAMPERED_NATIVE_FR: FraudAnalysisResult = {
  ...TAMPERED_NATIVE_EN,
  risk_factors: [
    {
      ...TAMPERED_NATIVE_EN.risk_factors[0]!,
      label: "Contenu falsifié",
      details:
        "Deux montants en **page 2** ont été masqués par des rectangles blancs puis ressaisis dans une révision ultérieure du PDF :\n\n- Virement salaire modifié de `2 410,00 EUR` en `6 410,00 EUR`\n- Solde créditeur modifié de `1 200,00 EUR` en `9 200,00 EUR`",
    },
    {
      ...TAMPERED_NATIVE_EN.risk_factors[1]!,
      label: "PDF modifié avec un éditeur externe",
      details:
        "Le fichier contient **3 révisions incrémentales** et une sauvegarde XMP via `Adobe Acrobat Pro` 4 jours après l'émission du relevé.",
    },
    {
      ...TAMPERED_NATIVE_EN.risk_factors[2]!,
      label: "Polices inattendues pour l'émetteur reconnu",
      details: "La page 2 introduit une police absente des relevés authentiques de cette banque.",
    },
  ],
  trust_factors: [
    {
      ...TAMPERED_NATIVE_EN.trust_factors[0]!,
      label: "Mise en page conforme à un émetteur connu",
      details: "La page 1 correspond au modèle visuel de BANQUE EXEMPLE.",
    },
  ],
  check_groups: [
    {
      ...TAMPERED_NATIVE_EN.check_groups[0]!,
      label: "Cohérence du contenu",
      description: "Soldes, totaux, dates et cohérence arithmétique du document.",
      items: [
        { ...TAMPERED_NATIVE_EN.check_groups[0]!.items[0]!, label: "Contenu falsifié" },
        { ...TAMPERED_NATIVE_EN.check_groups[0]!.items[1]!, label: "Montants et identifiants" },
      ],
    },
    {
      ...TAMPERED_NATIVE_EN.check_groups[1]!,
      label: "Authenticité du fichier",
      description: "Le fichier lui-même : son historique, ses polices, sa structure et ses images.",
      items: [
        {
          ...TAMPERED_NATIVE_EN.check_groups[1]!.items[0]!,
          label: "PDF modifié avec un éditeur externe",
        },
        {
          ...TAMPERED_NATIVE_EN.check_groups[1]!.items[1]!,
          label: "Polices inattendues pour l'émetteur reconnu",
        },
        { ...TAMPERED_NATIVE_EN.check_groups[1]!.items[2]!, label: "Structure PDF" },
        { ...TAMPERED_NATIVE_EN.check_groups[1]!.items[3]!, label: "Qualité image" },
      ],
    },
    {
      ...TAMPERED_NATIVE_EN.check_groups[2]!,
      label: "Confiance",
      description: "Ce que l'émetteur produit habituellement : modèles, cachets et serveur source.",
      items: [
        {
          ...TAMPERED_NATIVE_EN.check_groups[2]!.items[0]!,
          label: "Mise en page conforme à un émetteur connu",
        },
      ],
    },
  ],
  regions: [
    {
      ...TAMPERED_NATIVE_EN.regions[0]!,
      label: "Virement salaire modifié entre deux révisions PDF",
    },
    {
      ...TAMPERED_NATIVE_EN.regions[1]!,
      label: "Rectangle blanc masquant le solde créditeur",
    },
    {
      ...TAMPERED_NATIVE_EN.regions[2]!,
      label: '"VIR SEPA SALAIRE ACME FRANCE SAS" — Polices inattendues',
    },
    {
      ...TAMPERED_NATIVE_EN.regions[3]!,
      label: '"NOUVEAU SOLDE CRÉDITEUR AU 31/10/2026" — Polices inattendues',
    },
  ],
};

const AI_REDRAW_PAYSLIP_EN: FraudAnalysisResult = {
  status: "completed",
  risk_level: "high_risk",
  risk_score: 86,
  recognized_issuer: null,
  risk_factors: [
    {
      id: "ai_generated_page",
      label: "Page shows AI image regeneration traces",
      severity: "critical",
      details:
        "Pixel-level synthesis artifacts concentrate around the **Net salary** summary box and the base-salary rows, consistent with generative inpainting over a photographed payslip.",
      sources: ["forensic"],
    },
  ],
  trust_factors: [],
  check_groups: [
    {
      id: "file_authenticity",
      label: "File authenticity",
      description: "The file itself: its history, its fonts, its structure and its images.",
      issue_count: 1,
      severity: "critical",
      check_count: 24,
      items: [
        {
          type: "risk_factor",
          id: "ai_generated_page",
          label: "Page shows AI image regeneration traces",
          status: "failed",
          severity: "critical",
          check_count: null,
          pages: [1],
        },
        {
          type: "check_family",
          id: "image_quality",
          label: "Image quality",
          status: "passed",
          severity: null,
          check_count: 7,
          pages: [],
        },
      ],
    },
  ],
  regions: [],
  heatmaps: [
    {
      page: 1,
      kind: "ai_redraw",
      risk_factor: "ai_generated_page",
      bbox_norm: [0.06, 0.05, 0.88, 0.88],
      rows: 16,
      cols: 12,
      values: makeGaussianHeatmap(16, 12, [
        { r: 8.6, c: 9.0, radius: 1.9, strength: 98 },
        { r: 5.2, c: 9.2, radius: 1.5, strength: 84 },
        { r: 8.6, c: 4.0, radius: 1.6, strength: 62 },
      ]),
      threshold: 55,
    },
  ],
  recovered_changes: [],
  pages: [{ page: 1, width_pt: 595.3, height_pt: 841.9, rotation: 0 }],
  document_metadata: {
    format: "jpeg",
    mime_type: "image/jpeg",
    title: null,
    author: null,
    subject: null,
    creator: null,
    producer: null,
    created_at: null,
    modified_at: null,
    page_count: 1,
    page_size_mm: null,
    image_size_px: [1654, 2339],
    pdf_version: null,
    revision_count: null,
    encrypted: null,
    has_javascript: null,
    has_forms: null,
    xmp: null,
  },
};

const AI_REDRAW_PAYSLIP_FR: FraudAnalysisResult = {
  ...AI_REDRAW_PAYSLIP_EN,
  risk_factors: [
    {
      ...AI_REDRAW_PAYSLIP_EN.risk_factors[0]!,
      label: "Traces de regénération IA détectées sur la page",
      details:
        "Des artefacts de synthèse au niveau des pixels se concentrent autour du **Net à payer** et du salaire de base, compatibles avec une retouche par IA générative.",
    },
  ],
  check_groups: [
    {
      ...AI_REDRAW_PAYSLIP_EN.check_groups[0]!,
      label: "Authenticité du fichier",
      description: "Le fichier lui-même : son historique, ses polices, sa structure et ses images.",
      items: [
        {
          ...AI_REDRAW_PAYSLIP_EN.check_groups[0]!.items[0]!,
          label: "Traces de regénération IA détectées sur la page",
        },
        {
          ...AI_REDRAW_PAYSLIP_EN.check_groups[0]!.items[1]!,
          label: "Qualité image",
        },
      ],
    },
  ],
};

const LOCAL_EDIT_SCAN_EN: FraudAnalysisResult = {
  status: "completed",
  risk_level: "warning",
  risk_score: 58,
  recognized_issuer: null,
  risk_factors: [
    {
      id: "scan_tampering",
      label: "Localized image editing detected",
      severity: "high",
      details:
        "The **recipient address block** shows a different compression history and pixel noise floor than the surrounding scanned page.",
      sources: ["forensic"],
    },
  ],
  trust_factors: [],
  check_groups: [
    {
      id: "file_authenticity",
      label: "File authenticity",
      description: "The file itself: its history, its fonts, its structure and its images.",
      issue_count: 1,
      severity: "high",
      check_count: 22,
      items: [
        {
          type: "risk_factor",
          id: "scan_tampering",
          label: "Localized image editing detected",
          status: "failed",
          severity: "high",
          check_count: null,
          pages: [1],
        },
      ],
    },
  ],
  regions: [
    {
      page: 1,
      kind: "pasted_region",
      precision: "exact",
      severity: "high",
      label: "Pasted region over customer address",
      bbox_norm: [0.53, 0.164, 0.402, 0.104],
      risk_factor: "scan_tampering",
    },
  ],
  heatmaps: [
    {
      page: 1,
      kind: "local_edit",
      risk_factor: "scan_tampering",
      bbox_norm: [0.5, 0.145, 0.45, 0.145],
      rows: 8,
      cols: 12,
      values: makeGaussianHeatmap(8, 12, [
        { r: 3.6, c: 5.5, radius: 2.3, strength: 92 },
        { r: 4.5, c: 3.0, radius: 1.8, strength: 75 },
      ]),
      threshold: 50,
    },
  ],
  recovered_changes: [],
  pages: [{ page: 1, width_pt: 595.3, height_pt: 841.9, rotation: 0 }],
  document_metadata: {
    format: "png",
    mime_type: "image/png",
    title: null,
    author: null,
    subject: null,
    creator: "GIMP 2.10",
    producer: null,
    created_at: null,
    modified_at: null,
    page_count: 1,
    page_size_mm: null,
    image_size_px: [1240, 1754],
    pdf_version: null,
    revision_count: null,
    encrypted: null,
    has_javascript: null,
    has_forms: null,
    xmp: null,
  },
};

const LOCAL_EDIT_SCAN_FR: FraudAnalysisResult = {
  ...LOCAL_EDIT_SCAN_EN,
  risk_factors: [
    {
      ...LOCAL_EDIT_SCAN_EN.risk_factors[0]!,
      label: "Modification locale d'image détectée",
      details:
        "Le **bloc d'adresse du titulaire** présente une compression et un bruit d'image différents du reste de la page numérisée.",
    },
  ],
  check_groups: [
    {
      ...LOCAL_EDIT_SCAN_EN.check_groups[0]!,
      label: "Authenticité du fichier",
      description: "Le fichier lui-même : son historique, ses polices, sa structure et ses images.",
      items: [
        {
          ...LOCAL_EDIT_SCAN_EN.check_groups[0]!.items[0]!,
          label: "Modification locale d'image détectée",
        },
      ],
    },
  ],
  regions: [
    {
      ...LOCAL_EDIT_SCAN_EN.regions[0]!,
      label: "Zone collée sur l'adresse client",
    },
  ],
};

const TRUSTED_CLEAN_EN: FraudAnalysisResult = {
  status: "completed",
  risk_level: "trusted",
  risk_score: 0,
  recognized_issuer: "CRÉDIT RÉGIONAL — PARTICULIER",
  risk_factors: [],
  trust_factors: [
    {
      id: "template_visual_match",
      label: "Matches known issuer template",
      passed: true,
      details: "Layout, typography, and PDF producer match verified CRÉDIT RÉGIONAL statements.",
      sources: ["template"],
    },
    {
      id: "no_metadata_anomalies",
      label: "No signs of metadata tampering",
      passed: true,
      details: "Single clean PDF revision with consistent creation metadata.",
      sources: ["forensic"],
    },
  ],
  check_groups: [
    {
      id: "content_consistency",
      label: "Content consistency",
      description: "Balances, totals, dates and internal arithmetic across the document.",
      issue_count: 0,
      severity: null,
      check_count: 8,
      items: [
        {
          type: "check_family",
          id: "figures_and_identifiers",
          label: "Figures and identifiers",
          status: "passed",
          severity: null,
          check_count: 8,
          pages: [],
        },
      ],
    },
    {
      id: "file_authenticity",
      label: "File authenticity",
      description: "The file itself: its history, its fonts, its structure and its images.",
      issue_count: 0,
      severity: null,
      check_count: 61,
      items: [
        {
          type: "check_family",
          id: "fonts",
          label: "Fonts",
          status: "passed",
          severity: null,
          check_count: 19,
          pages: [],
        },
        {
          type: "check_family",
          id: "pdf_structure",
          label: "PDF structure",
          status: "passed",
          severity: null,
          check_count: 24,
          pages: [],
        },
        {
          type: "check_family",
          id: "metadata",
          label: "Metadata",
          status: "passed",
          severity: null,
          check_count: 18,
          pages: [],
        },
      ],
    },
    {
      id: "trust",
      label: "Trust",
      description: "What the issuer is known to produce: its templates, its seal, its own server.",
      issue_count: 0,
      severity: null,
      check_count: 11,
      items: [
        {
          type: "trust_factor",
          id: "template_visual_match",
          label: "Matches known issuer template",
          status: "passed",
          severity: null,
          check_count: null,
          pages: [1],
        },
      ],
    },
  ],
  regions: [],
  heatmaps: [],
  recovered_changes: [],
  pages: [{ page: 1, width_pt: 595.3, height_pt: 841.9, rotation: 0 }],
  document_metadata: {
    format: "pdf",
    mime_type: "application/pdf",
    title: "Relevé mensuel",
    author: null,
    subject: null,
    creator: "OpenText Exstream 16.6",
    producer: "OpenText Exstream 16.6",
    created_at: "2026-12-01T04:05:11+01:00",
    modified_at: "2026-12-01T04:05:11+01:00",
    page_count: 1,
    page_size_mm: [210.0, 297.0],
    image_size_px: null,
    pdf_version: "1.6",
    revision_count: 1,
    encrypted: false,
    has_javascript: false,
    has_forms: false,
    xmp: null,
  },
};

const TRUSTED_CLEAN_FR: FraudAnalysisResult = {
  ...TRUSTED_CLEAN_EN,
  trust_factors: [
    {
      ...TRUSTED_CLEAN_EN.trust_factors[0]!,
      label: "Correspond à un modèle d'émetteur connu",
      details:
        "La mise en page, les polices et le générateur PDF correspondent aux relevés CRÉDIT RÉGIONAL vérifiés.",
    },
    {
      ...TRUSTED_CLEAN_EN.trust_factors[1]!,
      label: "Aucun signe de falsification des métadonnées",
      details: "Une seule révision PDF propre avec métadonnées cohérentes.",
    },
  ],
};

const SKIPPED_DOC: FraudAnalysisResult = {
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
  pages: [{ page: 1, width_pt: 595.3, height_pt: 841.9, rotation: 0 }],
  document_metadata: null,
};

const BASE_URL = import.meta.env.BASE_URL ?? "/";

export const PLAYGROUND_SCENARIOS: PlaygroundScenario[] = [
  {
    id: "tampered-native",
    label: { en: "Tampered Bank Statement (PDF)", fr: "Relevé falsifié (PDF)" },
    badge: "92 · High risk",
    documentName: "releve_octobre_2026_camille_martin.pdf",
    file: `${BASE_URL}samples/releve_octobre_2026.pdf`,
    results: { en: TAMPERED_NATIVE_EN, fr: TAMPERED_NATIVE_FR },
  },
  {
    id: "ai-redraw-payslip",
    label: { en: "AI-Redrawn Payslip", fr: "Fiche de paie (IA)" },
    badge: "86 · Heatmap",
    documentName: "bulletin_paie_oct_2026_scan.jpg",
    file: PAYSLIP_SCAN_PAGE,
    results: { en: AI_REDRAW_PAYSLIP_EN, fr: AI_REDRAW_PAYSLIP_FR },
  },
  {
    id: "local-edit-bill",
    label: { en: "Pasted Address Scan", fr: "Justificatif retouché" },
    badge: "58 · Warning",
    documentName: "facture_energie_nov_2026.png",
    file: UTILITY_BILL_SCAN_PAGE,
    results: { en: LOCAL_EDIT_SCAN_EN, fr: LOCAL_EDIT_SCAN_FR },
  },
  {
    id: "trusted-clean",
    label: { en: "Trusted Statement (PDF)", fr: "Relevé authentique (PDF)" },
    badge: "0 · Trusted",
    documentName: "releve_novembre_2026_sophie_bernard.pdf",
    file: `${BASE_URL}samples/releve_novembre_2026.pdf`,
    results: { en: TRUSTED_CLEAN_EN, fr: TRUSTED_CLEAN_FR },
  },
  {
    id: "skipped",
    label: { en: "Skipped (Filtered)", fr: "Ignoré (filtre)" },
    badge: "Skipped",
    documentName: "photo_portable_recu.jpg",
    file: UTILITY_BILL_SCAN_PAGE,
    results: { en: SKIPPED_DOC, fr: SKIPPED_DOC },
  },
];
