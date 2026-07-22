import {
  extractRubric,
  type ExtractRubricOptions,
} from "./extractor/rubricExtractor";
import type { RubricInput } from "./types/rubric";

export {
  DEFAULT_RUBRIC_MODEL,
  extractRubric,
  RubricAgentError,
} from "./extractor/rubricExtractor";
export { RubricInputError } from "./extractor/rubricInput";
export type {
  Criterion,
  FileDataRubricInput,
  FileDetail,
  FileIdRubricInput,
  FileUrlRubricInput,
  ImageDetail,
  ImageFileRubricInput,
  ImageUrlRubricInput,
  PerformanceLevel,
  Rubric,
  RubricInput,
  TextRubricInput,
} from "./types/rubric";
export type { ExtractRubricOptions } from "./extractor/rubricExtractor";

/** Backwards-compatible facade for the first text-only prototype. */
export async function runRubricAgent(
  input: string | RubricInput,
  options?: ExtractRubricOptions,
) {
  return extractRubric(
    typeof input === "string" ? { kind: "text", text: input } : input,
    options,
  );
}
