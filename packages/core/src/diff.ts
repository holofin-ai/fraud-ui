export interface DiffSegment {
  text: string;
  kind: "equal" | "removed" | "added";
}

/**
 * Tokenize preserving whitespace and punctuation so financial figures
 * like `"1 200,00 EUR"` -> `"9 200,00 EUR"` highlight only the changed digits.
 */
function tokenize(input: string): string[] {
  if (!input) return [];
  // Split into single digits/letters/runs: for short strings (<= 60 chars) diff
  // character-by-character so digit edits ("1 200,00" -> "9 200,00") pinpoint
  // exact digits; for longer text diff by word/whitespace tokens.
  if (input.length <= 60) {
    return Array.from(input);
  }
  return input.match(/\s+|\S+/g) ?? [];
}

function mergeSegments(segments: DiffSegment[]): DiffSegment[] {
  const out: DiffSegment[] = [];
  for (const seg of segments) {
    if (!seg.text) continue;
    const prev = out[out.length - 1];
    if (prev && prev.kind === seg.kind) {
      prev.text += seg.text;
    } else {
      out.push({ ...seg });
    }
  }
  return out;
}

/**
 * Compute side-by-side highlighted segments for recovered content-tampering
 * before/after text pairs.
 */
export function diffRecoveredText(
  originalText: string,
  newText: string,
): { original: DiffSegment[]; updated: DiffSegment[] } {
  const a = tokenize(originalText);
  const b = tokenize(newText);

  const m = a.length;
  const n = b.length;

  // LCS DP table
  const dp: Uint16Array[] = Array.from({ length: m + 1 }, () => new Uint16Array(n + 1));
  for (let i = m - 1; i >= 0; i--) {
    const row = dp[i]!;
    const nextRow = dp[i + 1]!;
    for (let j = n - 1; j >= 0; j--) {
      if (a[i] === b[j]) {
        row[j] = (nextRow[j + 1] ?? 0) + 1;
      } else {
        row[j] = Math.max(nextRow[j] ?? 0, row[j + 1] ?? 0);
      }
    }
  }

  const original: DiffSegment[] = [];
  const updated: DiffSegment[] = [];
  let i = 0;
  let j = 0;

  while (i < m && j < n) {
    if (a[i] === b[j]) {
      original.push({ text: a[i]!, kind: "equal" });
      updated.push({ text: b[j]!, kind: "equal" });
      i++;
      j++;
    } else if ((dp[i + 1]?.[j] ?? 0) >= (dp[i]?.[j + 1] ?? 0)) {
      original.push({ text: a[i]!, kind: "removed" });
      i++;
    } else {
      updated.push({ text: b[j]!, kind: "added" });
      j++;
    }
  }
  while (i < m) {
    original.push({ text: a[i]!, kind: "removed" });
    i++;
  }
  while (j < n) {
    updated.push({ text: b[j]!, kind: "added" });
    j++;
  }

  return {
    original: mergeSegments(original),
    updated: mergeSegments(updated),
  };
}
