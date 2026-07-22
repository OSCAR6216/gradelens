/**
 * Normalizes only for validation and source-comparison. The original user text is
 * never replaced with this value before it is sent to the model, so quotations can
 * preserve spacing and line breaks from the source.
 */
export function normalizeText(text: string): string {
  return text
    .replace(/\uFEFF/g, "")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .trim();
}

export function isEmptyText(text: string): boolean {
  return normalizeText(text).length === 0;
}

/** Normalization only for a tolerant, post-extraction containment check. */
export function normalizeForComparison(text: string): string {
  return normalizeText(text).replace(/\s+/g, " ").trim();
}
