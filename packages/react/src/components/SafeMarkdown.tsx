import React from "react";
import { parseSafeMarkdown, type InlineToken } from "@holofin/fraud-core";

function renderInline(tokens: InlineToken[], keyPrefix: string) {
  return tokens.map((token, idx) => {
    const key = `${keyPrefix}-${idx}`;
    switch (token.type) {
      case "strong":
        return <strong key={key}>{token.value}</strong>;
      case "em":
        return <em key={key}>{token.value}</em>;
      case "code":
        return (
          <code key={key} className="hf-inline-code">
            {token.value}
          </code>
        );
      default:
        return <React.Fragment key={key}>{token.value}</React.Fragment>;
    }
  });
}

export interface SafeMarkdownProps {
  text: string;
  className?: string;
}

export function SafeMarkdown({ text, className }: SafeMarkdownProps) {
  const blocks = parseSafeMarkdown(text);
  return (
    <div className={className ? `hf-markdown ${className}` : "hf-markdown"}>
      {blocks.map((block, bIdx) => {
        if (block.type === "list") {
          return (
            <ul key={bIdx} className="hf-markdown-list">
              {block.items.map((item, iIdx) => (
                <li key={iIdx}>{renderInline(item, `${bIdx}-${iIdx}`)}</li>
              ))}
            </ul>
          );
        }
        return (
          <p key={bIdx} className="hf-markdown-p">
            {renderInline(block.tokens, `${bIdx}`)}
          </p>
        );
      })}
    </div>
  );
}
