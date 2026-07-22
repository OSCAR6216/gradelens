import { ZodError } from "zod";

import {
  rubricExtractionSchema,
  rubricSchema,
} from "../schemas/rubricSchema";
import type { Rubric, RubricExtraction } from "../types/rubric";

export class RubricValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RubricValidationError";
  }
}

function formatZodError(error: ZodError): string {
  return error.issues
    .map((issue) => `${issue.path.join(".") || "root"}: ${issue.message}`)
    .join("\n");
}

export function validateRubricExtraction(data: unknown): RubricExtraction {
  const result = rubricExtractionSchema.safeParse(data);

  if (result.success) {
    return result.data;
  }

  throw new RubricValidationError(
    `Rubric extraction validation failed:\n${formatZodError(result.error)}`,
  );
}

export function validateRubric(data: unknown): Rubric {
  const result = rubricSchema.safeParse(data);

  if (result.success) {
    return result.data;
  }

  throw new RubricValidationError(
    `Rubric validation failed:\n${formatZodError(result.error)}`,
  );
}

export function isValidRubric(data: unknown): boolean {
  return rubricSchema.safeParse(data).success;
}

export function getValidationResult(data: unknown) {
  return rubricSchema.safeParse(data);
}
