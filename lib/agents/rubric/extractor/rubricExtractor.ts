import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";

import { RUBRIC_SYSTEM_PROMPT } from "../prompts/rubricPrompt";
import { rubricExtractionSchema } from "../schemas/rubricSchema";
import type {
  Criterion,
  Rubric,
  RubricExtraction,
  RubricInput,
} from "../types/rubric";
import { generateCriterionId } from "../utils/generateId";
import { normalizeForComparison } from "../utils/normalizeText";
import { validateRubric, validateRubricExtraction } from "../validator/rubricValidator";

import { buildRubricInputContent } from "./rubricInput";

export const DEFAULT_RUBRIC_MODEL = "gpt-5.6-terra";

export interface ExtractRubricOptions {
  /** Dependency injection keeps API calls outside unit tests. */
  client?: Pick<OpenAI, "responses">;
  /** Defaults to OPENAI_RUBRIC_MODEL or DEFAULT_RUBRIC_MODEL. */
  model?: string;
  /** Responses are not stored unless an application explicitly opts in. */
  store?: boolean;
}

export class RubricAgentError extends Error {
  constructor(
    message: string,
    public readonly code:
      | "MISSING_API_KEY"
      | "EMPTY_MODEL_OUTPUT"
      | "INVALID_MODEL_OUTPUT",
  ) {
    super(message);
    this.name = "RubricAgentError";
  }
}

let defaultClient: OpenAI | undefined;

function getDefaultClient(): OpenAI {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    throw new RubricAgentError(
      "OPENAI_API_KEY is required to run the Rubric Agent.",
      "MISSING_API_KEY",
    );
  }

  defaultClient ??= new OpenAI({ apiKey });
  return defaultClient;
}

function uniqueStrings(values: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const value of values) {
    const key = `${value.length}:${value}`;
    if (!seen.has(key)) {
      seen.add(key);
      result.push(value);
    }
  }

  return result;
}

/** Only merges model output that is exactly identical in every substantive field. */
function exactCriterionKey(criterion: RubricExtraction["criteria"][number]): string {
  return JSON.stringify({
    title: criterion.title,
    description: criterion.description,
    plainExplanation: criterion.plainExplanation,
    required: criterion.required,
    score: criterion.score,
    ambiguous: criterion.ambiguous,
    ambiguityReason: criterion.ambiguityReason,
    levels: criterion.levels,
  });
}

function mergeExactDuplicates(
  criteria: RubricExtraction["criteria"],
): RubricExtraction["criteria"] {
  const merged = new Map<string, RubricExtraction["criteria"][number]>();

  for (const criterion of criteria) {
    const key = exactCriterionKey(criterion);
    const existing = merged.get(key);

    if (!existing) {
      merged.set(key, {
        ...criterion,
        duplicateOriginalTexts: [...criterion.duplicateOriginalTexts],
      });
      continue;
    }

    existing.duplicated = true;
    existing.duplicateOriginalTexts = uniqueStrings([
      ...existing.duplicateOriginalTexts,
      criterion.originalText,
      ...criterion.duplicateOriginalTexts,
    ]);
  }

  return [...merged.values()].map((criterion) => ({
    ...criterion,
    duplicateOriginalTexts: uniqueStrings(criterion.duplicateOriginalTexts),
    duplicated: criterion.duplicated || criterion.duplicateOriginalTexts.length > 0,
  }));
}

function addTextEvidenceWarnings(
  criteria: Criterion[],
  sourceText: string,
  warnings: string[],
): void {
  const comparableSource = normalizeForComparison(sourceText);

  for (const criterion of criteria) {
    const excerpts = [criterion.originalText, ...criterion.duplicateOriginalTexts];
    const hasUnverifiedExcerpt = excerpts.some(
      (excerpt) => !comparableSource.includes(normalizeForComparison(excerpt)),
    );

    if (hasUnverifiedExcerpt) {
      warnings.push(
        `The source excerpt for criterion "${criterion.title}" could not be automatically verified against the submitted text. Review it manually.`,
      );
    }
  }
}

function finalizeRubric(extraction: RubricExtraction, input: RubricInput): Rubric {
  const warnings = [...extraction.warnings];
  const criteria = mergeExactDuplicates(extraction.criteria).map<Criterion>((criterion) => ({
    ...criterion,
    id: generateCriterionId(criterion.title, criterion.originalText),
  }));

  if (criteria.length === 0 && warnings.length === 0) {
    warnings.push("No explicit evaluation criterion was found in the submitted source.");
  }

  if (input.kind === "text") {
    addTextEvidenceWarnings(criteria, input.text, warnings);
  } else {
    warnings.push(
      "This rubric came from a file or image. Review source excerpts that could affect a grade before treating them as authoritative.",
    );
  }

  return validateRubric({
    ...extraction,
    criteria,
    warnings: uniqueStrings(warnings),
    ambiguities: uniqueStrings(extraction.ambiguities),
  });
}

/**
 * Extracts rubric facts with OpenAI Structured Outputs. This module is server-only:
 * callers should upload or authorize files before constructing RubricInput.
 */
export async function extractRubric(
  input: RubricInput,
  options: ExtractRubricOptions = {},
): Promise<Rubric> {
  const client = options.client ?? getDefaultClient();
  const model =
    options.model?.trim() ||
    process.env.OPENAI_RUBRIC_MODEL?.trim() ||
    DEFAULT_RUBRIC_MODEL;

  const response = await client.responses.parse({
    model,
    store: options.store ?? false,
    input: [
      { role: "system", content: RUBRIC_SYSTEM_PROMPT },
      { role: "user", content: buildRubricInputContent(input) },
    ],
    text: {
      format: zodTextFormat(rubricExtractionSchema, "rubric_extraction"),
    },
  });

  if (response.output_parsed === null) {
    throw new RubricAgentError(
      "OpenAI returned no parsed rubric output. The request may have been refused or incomplete.",
      "EMPTY_MODEL_OUTPUT",
    );
  }

  try {
    return finalizeRubric(validateRubricExtraction(response.output_parsed), input);
  } catch (error) {
    if (error instanceof RubricAgentError) {
      throw error;
    }

    throw new RubricAgentError(
      `OpenAI returned a rubric that does not meet the GradeLens contract: ${error instanceof Error ? error.message : "unknown validation error"}`,
      "INVALID_MODEL_OUTPUT",
    );
  }
}
