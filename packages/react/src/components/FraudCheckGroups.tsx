import React, { useState } from "react";
import { formatPageRanges, type FraudCheckGroupId } from "@holofin/fraud-core";
import { useFraudReport } from "../context.js";
import {
  CalculatorBgIcon,
  CheckIcon,
  ChevronDownIcon,
  DocumentSearchBgIcon,
  ExclamationIcon,
  ShieldCheckBgIcon,
} from "./Icons.js";

export interface FraudCheckGroupsProps {
  className?: string;
}

function GroupWatermarkIcon({ id }: { id: FraudCheckGroupId }) {
  if (id === "content_consistency") return <CalculatorBgIcon />;
  if (id === "file_authenticity") return <DocumentSearchBgIcon />;
  return <ShieldCheckBgIcon />;
}

export function FraudCheckGroups({ className }: FraudCheckGroupsProps) {
  const { result, strings, focusFactor, setCurrentPage } = useFraudReport();
  const [openGroup, setOpenGroup] = useState<FraudCheckGroupId | null>(null);

  if (!result.check_groups || result.check_groups.length === 0) {
    return null;
  }

  const active = result.check_groups.find((g) => g.id === openGroup) ?? null;

  return (
    <section className={className ? `hf-section ${className}` : "hf-section"}>
      <h3 className="hf-section-title">{strings.whatWeChecked}</h3>

      <div
        className="hf-group-grid"
        style={{
          gridTemplateColumns: `repeat(${Math.min(3, result.check_groups.length)}, minmax(0, 1fr))`,
        }}
      >
        {result.check_groups.map((group) => {
          const isOpen = openGroup === group.id;
          const hasIssues = group.issue_count > 0;
          const tone = hasIssues
            ? group.severity === "critical" || group.severity === "high"
              ? "high"
              : "warn"
            : "ok";

          return (
            <button
              key={group.id}
              type="button"
              aria-expanded={isOpen}
              className={`hf-group-tile${isOpen ? " hf-group-tile-open" : ""}`}
              onClick={() => setOpenGroup(isOpen ? null : group.id)}
            >
              <span className="hf-tile-bg-wrap" aria-hidden="true">
                <GroupWatermarkIcon id={group.id} />
              </span>
              <span className="hf-group-title">{group.label}</span>
              <span className={`hf-group-status hf-group-status-${tone}`}>
                <span className="hf-status-dot" aria-hidden="true" />
                {hasIssues ? strings.issueCount(group.issue_count) : strings.noIssue}
              </span>
              <span className="hf-group-meta">
                <span>{strings.checksRun(group.check_count)}</span>
                <span
                  className={`hf-chevron${isOpen ? " hf-chevron-open" : ""}`}
                  aria-hidden="true"
                >
                  <ChevronDownIcon />
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {active && (
        <div className="hf-group-drawer">
          <p className="hf-group-desc">{active.description}</p>
          {active.items.length === 0 ? (
            <p className="hf-empty-note">{strings.noChecksInGroup}</p>
          ) : (
            <ul className="hf-check-list">
              {active.items.map((item, idx) => {
                const isFailed = item.status === "failed";
                const statusText =
                  isFailed && item.severity
                    ? strings.severities[item.severity]
                    : (strings.checkStatuses[item.status] ?? item.status);

                return (
                  <li key={`${item.type}-${item.id ?? idx}`} className="hf-check-row">
                    <span
                      className={`hf-check-icon hf-check-icon-${item.status}${
                        isFailed && item.severity ? ` hf-check-sev-${item.severity}` : ""
                      }`}
                      aria-hidden="true"
                    >
                      {item.status === "passed" ? (
                        <CheckIcon />
                      ) : isFailed ? (
                        <ExclamationIcon />
                      ) : (
                        <span className="hf-dot-neutral" />
                      )}
                    </span>
                    <div className="hf-check-main">
                      <span className="hf-check-name">
                        {item.label}
                        {item.check_count !== null && (
                          <span className="hf-check-subcount">
                            {" "}
                            · {strings.checkCount(item.check_count)}
                          </span>
                        )}
                      </span>
                      {item.pages.length > 0 && (
                        <button
                          type="button"
                          className="hf-page-chip"
                          onClick={() => {
                            if (item.type === "risk_factor" && item.id) {
                              focusFactor(item.id);
                            }
                            setCurrentPage(item.pages[0]!);
                          }}
                        >
                          {formatPageRanges(item.pages)}
                        </button>
                      )}
                    </div>
                    <span
                      className={`hf-check-status${isFailed ? " hf-check-status-failed" : ""}`}
                    >
                      {statusText}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
