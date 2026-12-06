# Holofin Fraud UI

Open-source React components and TypeScript primitives for embedding **[Holofin](https://holofin.ai) Fraud Analysis** review surfaces inside your own application.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Interactive%20Playground-254b45?style=flat-square)](https://holofin-ai.github.io/fraud-ui/)
[![shadcn Registry](https://img.shields.io/badge/shadcn-registry-111827?style=flat-square)](https://holofin-ai.github.io/fraud-ui/r/registry.json)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](./LICENSE)

![Holofin Fraud UI — Interactive forensic report with PDF viewer, thumbnails, and Bezier connector lines](./docs/images/fraud-report-hero.png)

Give underwriters, compliance analysts, and reviewers visual proof directly inside your existing backoffice — risk gauge, linked tamper bounding boxes, curved Bezier connectors, before/after recovered text diffs, AI-redraw & local-edit heatmaps, "What we checked" tiles, and XMP edit history — powered strictly by the JSON your backend already receives from the Holofin API.

- **Zero API keys in the browser:** Pass `fraud_analysis_result` from your backend/webhook + your own PDF or image source.
- **Drop-in or bring-your-own viewer:** Use the full split-pane `<FraudReportView />` or snap `<FraudOverlayLayer />` onto your existing document viewer.
- **Install via shadcn CLI or npm:** Copy editable source straight into your codebase with `shadcn` or consume the packages directly.
- **White-label & bilingual:** Override `--hf-*` CSS variables (zero Tailwind required), with built-in English (`en`) and French (`fr`) UI chrome matching `?language=en|fr`.

## Links

- **Live Interactive Demo:** [https://holofin-ai.github.io/fraud-ui/](https://holofin-ai.github.io/fraud-ui/) *(includes a local "Load API JSON + Attach PDF" mode — files never leave your browser)*
- **shadcn Registry Index:** [https://holofin-ai.github.io/fraud-ui/r/registry.json](https://holofin-ai.github.io/fraud-ui/r/registry.json)
- **Holofin Fraud API v1.1 Docs:** [https://app.holofin.ai/docs/api/v1.1/fraud-analysis/](https://app.holofin.ai/docs/api/v1.1/fraud-analysis/)

---

## Getting Started

### Option A — shadcn Registry (copy source into your project)

Configure the `@holofin` registry in your `components.json`:

```json
{
  "registries": {
    "@holofin": "https://holofin-ai.github.io/fraud-ui/r/{name}.json"
  }
}
```

Then install the block or primitive you need:

```bash
npx shadcn@latest add @holofin/fraud-report
```

Or install directly by URL without touching `components.json`:

```bash
npx shadcn@latest add https://holofin-ai.github.io/fraud-ui/r/fraud-report.json
```

Available registry items:

| Item | Type | What it installs |
| --- | --- | --- |
| `@holofin/fraud-report` | `registry:block` | Full resizable split-pane report, PDF.js + image viewer with thumbnails, curved Bezier connectors, gauge dial, findings, recovered diffs, check groups, metadata & XMP timeline |
| `@holofin/fraud-viewer` | `registry:component` | `<FraudDocumentViewer />` + `<FraudOverlayLayer />` + `<FraudBezierConnector />` |
| `@holofin/fraud-overlay` | `registry:component` | Viewer-agnostic `<FraudOverlayLayer />` + `<FraudReportProvider />` for BYO PDF viewers |
| `@holofin/fraud-core` | `registry:lib` | Zero-React TypeScript types, canvas heatmap renderer, text diffing, page indexing, EN/FR strings |

### Option B — Build from source (monorepo workspaces)

> `@holofin/fraud-react` and `@holofin/fraud-core` are MIT-licensed workspace packages in this repo (use **Option A — shadcn CLI** above for instant installation today).

```bash
git clone https://github.com/holofin-ai/fraud-ui.git
cd fraud-ui && pnpm install && pnpm build
```

---

## Integration How-To (End-to-End)

Holofin Fraud UI never calls Holofin directly from the browser. Keep your `X-API-Key` on your server and pass the JSON result + document URL/bytes to React:

### 1. Fetch `fraud_analysis_result` on your backend

Either read the `workflow-run.completed` / `fraud-check.completed` webhook, or call the v1.1 API on your server:

```ts
// Backend route (e.g. Next.js Route Handler / Express / Django)
const res = await fetch(
  `https://app.holofin.ai/api/v1.1/workflow-runs/${runId}?language=fr`,
  { headers: { "X-API-Key": process.env.HOLOFIN_API_KEY! } },
);
const run = await res.json();

// Option 1: use your own S3/GCS signed URL for the uploaded file.
// Option 2: request a short-lived signed PDF URL from Holofin:
const pdfRes = await fetch(
  `https://app.holofin.ai/api/v1.1/workflow-runs/${runId}/pdf?format=json`,
  { headers: { "X-API-Key": process.env.HOLOFIN_API_KEY! } },
);
const { url: pdfUrl } = await pdfRes.json();

return Response.json({
  documentName: run.document_name,
  fraudResult: run.fraud_analysis_result,
  pdfUrl,
});
```

### 2. Render `<FraudReportView />` in your React app

```tsx
import { FraudReportView } from "@/components/holofin-fraud";
import "@/components/holofin-fraud/styles.css";

export function DocumentFraudTab({ documentName, fraudResult, pdfUrl }) {
  return (
    <div className="h-[820px]">
      <FraudReportView
        result={fraudResult}
        file={pdfUrl} // PDF URL, Blob, ArrayBuffer, image URL, or page image array
        documentName={documentName}
        locale="fr" // match the ?language= query param
        headerActions={
          <div className="flex gap-2">
            <button onClick={handleReject}>Reject</button>
            <button onClick={handleApprove}>Approve</button>
          </div>
        }
      />
    </div>
  );
}
```

---

## Examples

### Recovered Before/After Text Diffs & Curved Bezier Connectors

Hovering a finding card or recovered-change row links directly to the altered figures on the PDF with an animated cubic Bezier curve and spotlight ring. Drag the split-pane divider to resize, or double-click to reset.

![Recovered content change row linked via curved Bezier connector to closing balance on PDF](./docs/images/fraud-diff-connector.png)

### AI-Redrawn & Local-Edit Scan Heatmaps

When Holofin returns `heatmaps[]` (`ai_redraw` or `local_edit`), the viewer automatically renders the blended orange heatmap canvas directly over the page with a legend strip and toolbar toggle.

![AI-redrawn scanned payslip showing blurred orange heatmap over altered salary amounts](./docs/images/fraud-heatmap.png)

### Bring Your Own Document Viewer

Already have a document viewer in your app? Install `@holofin/fraud-overlay` and place `<FraudOverlayLayer />` inside any `position: relative` page container — normalized `bbox_norm` coordinates scale automatically at any zoom level:

```tsx
import { FraudOverlayLayer } from "@/components/holofin-fraud";
import "@/components/holofin-fraud/styles.css";

export function CustomViewerWithFraud({ pageNumber, fraudResult, children }) {
  return (
    <div className="relative inline-block">
      {children} {/* your existing PDF canvas or page image */}
      <FraudOverlayLayer
        page={pageNumber}
        result={fraudResult}
        activeHeatmap="ai_redraw"
      />
    </div>
  );
}
```

### Composable Primitives

Build any custom layout (drawers, tabs, sidebars) with shared hover/click/page selection via `<FraudReportProvider>`:

```tsx
import {
  FraudReportProvider,
  FraudVerdictHeader,
  FraudFindingsList,
  FraudRecoveredChanges,
  FraudCheckGroups,
  FraudMetadataPanel,
  FraudDocumentViewer,
  FraudBezierConnector,
} from "@/components/holofin-fraud";

export function CustomUnderwritingView({ result, pdfUrl }) {
  return (
    <FraudReportProvider result={result} locale="en">
      <div className="grid grid-cols-12 h-[800px]">
        <aside className="col-span-5 overflow-y-auto p-5 space-y-6">
          <FraudVerdictHeader />
          <FraudFindingsList />
          <FraudRecoveredChanges />
          <FraudCheckGroups />
          <FraudMetadataPanel />
        </aside>
        <main className="col-span-7">
          <FraudDocumentViewer file={pdfUrl} showThumbnails />
        </main>
      </div>
      <FraudBezierConnector />
    </FraudReportProvider>
  );
}
```

### White-Label Theming

No Tailwind configuration required. Override any `--hf-*` CSS custom property on a wrapper or `:root`:

```css
.partner-app .hf-root {
  --hf-accent: #4338ca;
  --hf-accent-soft: #eef2ff;
  --hf-orange: #ec4899;
  --hf-orange-soft: #fdf2f8;
  --hf-radius: 10px;
}
```

---

## API Reference (`<FraudReportView />`)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `result` | `FraudAnalysisResult` | *required* | `fraud_analysis_result` from Holofin API v1.1 or webhook |
| `file` | `string \| Blob \| ArrayBuffer \| Uint8Array \| Array<string \| Blob> \| null` | `undefined` | PDF URL/bytes, image URL/Blob, or ordered page images; falls back to a geometric page blueprint when omitted |
| `documentName` | `string` | `undefined` | Filename displayed in the report top bar |
| `locale` | `"en" \| "fr"` | `"en"` | UI chrome language |
| `defaultSplitPercent` | `number` | `46` | Initial left-panel width percentage (`28`–`68`), user-resizable |
| `showConnectorLines` | `boolean` | `true` | Draw curved SVG Bezier connectors on finding/row hover |
| `defaultHeatmap` | `"auto" \| "ai_redraw" \| "local_edit" \| null` | `"auto"` | Auto-enables heatmaps when no exact regions exist |
| `defaultShowApproximateRegions` | `boolean` | auto | Whether `precision: "approximate"` (`flagged_page_text`) boxes start toggled on |
| `deepLinkUrl` | `string \| null` | `undefined` | Optional link to Holofin's hosted deep forensics page (e.g. Partner SSO link) |
| `headerActions` | `React.ReactNode` | `undefined` | Custom buttons/controls rendered in the top bar (e.g. Approve / Reject) |
| `showJsonTab` | `boolean` | `true` | Show the raw JSON tab with one-click copy |
| `showViewer` | `boolean` | `true` | Show the document viewer column |
| `pdfWorkerSrc` | `string` | bundled worker | Override PDF.js worker URL for custom bundlers/CDNs |
| `onFindingSelect` | `(factor: FraudRiskFactor \| null) => void` | `undefined` | Fired when a user clicks a finding card or linked region |
| `onPageChange` | `(page: number) => void` | `undefined` | Fired when the active 1-indexed page changes |

---

## Packages

| Directory | Description |
| --- | --- |
| `packages/core` (`@holofin/fraud-core`) | Framework-agnostic TS types, heatmap canvas renderer, LCS text diffing, page/factor indexer, safe markdown parser, EN/FR strings |
| `packages/react` (`@holofin/fraud-react`) | React 18/19 components, resizable split-pane view, Bezier connector, PDF.js + image viewer with HiDPI thumbnails, overlay layer, scoped CSS |
| `apps/playground` | Interactive Vite demo app + static shadcn registry host (`/r/*.json`) |
| `scripts/build-registry.mjs` | Generates & validates shadcn registry JSON files from `registry.json` |

---

## Development

Requires Node.js >= 20 and `pnpm`.

```bash
pnpm install
pnpm dev                # start interactive playground on http://localhost:4173
pnpm test               # run core + React Testing Library Vitest suites
pnpm typecheck          # strict TypeScript checks across all workspaces
pnpm registry:validate  # validate shadcn registry manifest & rewrites
pnpm build              # build core, react, shadcn registry, and playground
```

---

## Created By

Built and maintained by [Holofin](https://holofin.ai) for financial services, underwriting, and compliance teams integrating document fraud detection.

## License

MIT — see [LICENSE](./LICENSE).
