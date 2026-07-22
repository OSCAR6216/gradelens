import { createHash } from "node:crypto";

/**
 * Generates a stable internal ID from evidence already returned by the model.
 * Stable IDs make retries idempotent and avoid asking the model to invent IDs.
 */
export function generateCriterionId(
  title: string,
  originalText: string,
): string {
  const digest = createHash("sha256")
    .update(`${title}\u0000${originalText}`)
    .digest("hex")
    .slice(0, 16);

  return `criterion-${digest}`;
}
