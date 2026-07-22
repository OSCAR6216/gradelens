import type {
  CriterionSchema,
  PerformanceLevelSchema,
  RubricExtractionSchema,
  RubricSchema,
} from "../schemas/rubricSchema";

export type PerformanceLevel = PerformanceLevelSchema;
export type Criterion = CriterionSchema;
export type Rubric = RubricSchema;
export type RubricExtraction = RubricExtractionSchema;

export type FileDetail = "auto" | "low" | "high";
export type ImageDetail = FileDetail | "original";

export interface TextRubricInput {
  kind: "text";
  text: string;
}

export interface FileIdRubricInput {
  kind: "file";
  fileId: string;
  detail?: FileDetail;
}

export interface FileUrlRubricInput {
  kind: "file";
  fileUrl: string;
  filename?: string;
  detail?: FileDetail;
}

export interface FileDataRubricInput {
  kind: "file";
  fileData: string;
  filename: string;
  detail?: FileDetail;
}

export interface ImageUrlRubricInput {
  kind: "image";
  imageUrl: string;
  detail?: ImageDetail;
}

export interface ImageFileRubricInput {
  kind: "image";
  fileId: string;
  detail?: ImageDetail;
}

/**
 * The agent accepts references that the Responses API can receive directly.
 * File uploading, authorization and URL access belong to the application layer.
 */
export type RubricInput =
  | TextRubricInput
  | FileIdRubricInput
  | FileUrlRubricInput
  | FileDataRubricInput
  | ImageUrlRubricInput
  | ImageFileRubricInput;
