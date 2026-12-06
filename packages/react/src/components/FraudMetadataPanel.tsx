import React from "react";
import { useFraudReport } from "../context.js";

export interface FraudMetadataPanelProps {
  className?: string;
}

function formatDate(iso: string | null, locale: string): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  try {
    return new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-US", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(date);
  } catch {
    return iso;
  }
}

export function FraudMetadataPanel({ className }: FraudMetadataPanelProps) {
  const { result, locale, strings } = useFraudReport();
  const meta = result.document_metadata;
  const m = strings.metadata;

  if (!meta) {
    return (
      <div className={className ? `hf-empty-note ${className}` : "hf-empty-note"}>
        {m.unavailable}
      </div>
    );
  }

  const boolLabel = (val: boolean | null) => {
    if (val === null) return null;
    return val ? m.yes : m.no;
  };

  const rows: Array<{ label: string; value: string | null; highlight?: boolean }> = [
    { label: m.format, value: meta.format ? meta.format.toUpperCase() : null },
    { label: m.mimeType, value: meta.mime_type },
    { label: m.pdfVersion, value: meta.pdf_version },
    { label: m.creator, value: meta.creator },
    { label: m.producer, value: meta.producer },
    { label: m.author, value: meta.author },
    { label: m.title, value: meta.title },
    { label: m.subject, value: meta.subject },
    { label: m.createdAt, value: formatDate(meta.created_at, locale) },
    { label: m.modifiedAt, value: formatDate(meta.modified_at, locale) },
    {
      label: m.pages,
      value: meta.page_count !== null ? String(meta.page_count) : null,
    },
    {
      label: m.pageSize,
      value: meta.page_size_mm ? `${meta.page_size_mm[0]} × ${meta.page_size_mm[1]} mm` : null,
    },
    {
      label: m.imageSize,
      value: meta.image_size_px ? `${meta.image_size_px[0]} × ${meta.image_size_px[1]} px` : null,
    },
    {
      label: m.revisions,
      value: meta.revision_count !== null ? String(meta.revision_count) : null,
      highlight: (meta.revision_count ?? 0) > 1,
    },
    { label: m.encrypted, value: boolLabel(meta.encrypted) },
    {
      label: m.javascript,
      value: boolLabel(meta.has_javascript),
      highlight: meta.has_javascript === true,
    },
    { label: m.forms, value: boolLabel(meta.has_forms) },
  ].filter((row) => row.value !== null);

  return (
    <div className={className ? `hf-meta-wrap ${className}` : "hf-meta-wrap"}>
      <section className="hf-card">
        <h3 className="hf-card-title">{m.fileProperties}</h3>
        <dl className="hf-kv-grid">
          {rows.map((row) => (
            <div key={row.label} className="hf-kv-row">
              <dt className="hf-kv-key">{row.label}</dt>
              <dd
                className={
                  row.highlight ? "hf-kv-val hf-kv-val-highlight" : "hf-kv-val"
                }
              >
                {row.value ?? m.none}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {meta.xmp && (
        <section className="hf-card">
          <h3 className="hf-card-title">{m.xmpHistory}</h3>
          <dl className="hf-kv-grid hf-kv-compact">
            {meta.xmp.creator_tool && (
              <div className="hf-kv-row">
                <dt className="hf-kv-key">{m.creatorTool}</dt>
                <dd className="hf-kv-val">{meta.xmp.creator_tool}</dd>
              </div>
            )}
            {meta.xmp.producer && (
              <div className="hf-kv-row">
                <dt className="hf-kv-key">{m.xmpProducer}</dt>
                <dd className="hf-kv-val">{meta.xmp.producer}</dd>
              </div>
            )}
          </dl>

          {meta.xmp.history.length > 0 && (
            <ol className="hf-timeline">
              {meta.xmp.history.map((entry, idx) => (
                <li key={idx} className="hf-timeline-item">
                  <span className="hf-timeline-dot" aria-hidden="true" />
                  <div className="hf-timeline-body">
                    <div className="hf-timeline-top">
                      <span className="hf-timeline-action">
                        {entry.action ?? "event"}
                      </span>
                      {entry.when && (
                        <span className="hf-timeline-when">
                          {formatDate(entry.when, locale)}
                        </span>
                      )}
                    </div>
                    {entry.software_agent && (
                      <p className="hf-timeline-agent">{entry.software_agent}</p>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>
      )}
    </div>
  );
}
