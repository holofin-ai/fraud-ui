import React from "react";
import { diffRecoveredText } from "@holofin/fraud-core";
import { useFraudReport } from "../context.js";

export interface FraudRecoveredChangesProps {
  className?: string;
}

export function FraudRecoveredChanges({ className }: FraudRecoveredChangesProps) {
  const {
    result,
    strings,
    activeChangeIndex,
    hoveredChangeIndex,
    setHoveredChangeIndex,
    setLinkSource,
    focusRecoveredChange,
  } = useFraudReport();

  if (!result.recovered_changes || result.recovered_changes.length === 0) {
    return null;
  }

  return (
    <section className={className ? `hf-section ${className}` : "hf-section"}>
      <div className="hf-section-heading-row">
        <h3 className="hf-section-title">{strings.recoveredChanges}</h3>
        <span className="hf-count-pill">
          {strings.changesCount(result.recovered_changes.length)}
        </span>
      </div>
      <p className="hf-section-intro">{strings.recoveredChangesIntro}</p>

      <div className="hf-table-scroll">
        <table className="hf-table">
          <thead>
            <tr>
              <th className="hf-col-page">{strings.pageLabel}</th>
              <th>{strings.originalText}</th>
              <th>{strings.newText}</th>
            </tr>
          </thead>
          <tbody>
            {result.recovered_changes.map((change, idx) => {
              const diff = diffRecoveredText(change.original_text, change.new_text);
              const isSelected = activeChangeIndex === idx || hoveredChangeIndex === idx;
              return (
                <tr
                  key={`${change.page}-${idx}`}
                  className={isSelected ? "hf-table-row hf-table-row-active" : "hf-table-row"}
                  onClick={() => focusRecoveredChange(idx)}
                  onMouseEnter={(e) => {
                    setHoveredChangeIndex(idx);
                    setLinkSource({ kind: "change", index: idx, element: e.currentTarget });
                  }}
                  onMouseLeave={() => {
                    setHoveredChangeIndex(hoveredChangeIndex === idx ? null : hoveredChangeIndex);
                    setLinkSource(null);
                  }}
                >
                  <td className="hf-col-page">
                    <span className="hf-page-chip">{change.page}</span>
                  </td>
                  <td className="hf-mono-cell">
                    {diff.original.length === 0 ? (
                      <span className="hf-muted">—</span>
                    ) : (
                      diff.original.map((seg, sIdx) => (
                        <span
                          key={sIdx}
                          className={seg.kind === "removed" ? "hf-diff-removed" : undefined}
                        >
                          {seg.text}
                        </span>
                      ))
                    )}
                  </td>
                  <td className="hf-mono-cell">
                    {diff.updated.length === 0 ? (
                      <span className="hf-muted">—</span>
                    ) : (
                      diff.updated.map((seg, sIdx) => (
                        <span
                          key={sIdx}
                          className={seg.kind === "added" ? "hf-diff-added" : undefined}
                        >
                          {seg.text}
                        </span>
                      ))
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
