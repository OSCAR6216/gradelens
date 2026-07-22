import { z } from "zod";

/** Schema returned by the model for a single performance level. */
export const performanceLevelSchema = z.object({
  label: z.string().min(1, "Performance level label cannot be empty"),
  description: z.string().min(1, "Performance level description cannot be empty"),
  score: z.number().nullable(),
});

/**
 * IDs are deliberately excluded from this schema. They are an application concern
 * and are added deterministically after parsing the model response.
 */
export const extractedCriterionSchema = z.object({
  title: z.string().min(1, "Criterion title cannot be empty"),
  description: z.string().min(1, "Criterion description cannot be empty"),
  plainExplanation: z
    .string()
    .min(1, "Plain explanation cannot be empty"),
  originalText: z.string().min(1, "Original text cannot be empty"),
  duplicateOriginalTexts: z.array(z.string().min(1)),
  required: z.boolean(),
  duplicated: z.boolean(),
  score: z.number().nullable(),
  ambiguous: z.boolean(),
  ambiguityReason: z.string().nullable(),
  levels: z.array(performanceLevelSchema),
});

export const rubricExtractionSchema = z.object({
  title: z.string().nullable(),
  description: z.string().nullable(),
  criteria: z.array(extractedCriterionSchema),
  warnings: z.array(z.string()),
  ambiguities: z.array(z.string()),
});

export const criterionSchema = extractedCriterionSchema.extend({
  id: z.string().min(1, "Criterion id cannot be empty"),
});

export const rubricSchema = rubricExtractionSchema.extend({
  criteria: z.array(criterionSchema),
});

export type RubricSchema = z.infer<typeof rubricSchema>;
export type RubricExtractionSchema = z.infer<typeof rubricExtractionSchema>;
export type CriterionSchema = z.infer<typeof criterionSchema>;
export type PerformanceLevelSchema = z.infer<typeof performanceLevelSchema>;
