export type Criterion = {
  id: string;
  title: string;
  requirement: string;
  weight?: number;
};

export type DocumentElement =
  | {
      id: string;
      kind: "heading" | "paragraph" | "conclusion" | "reference";
      page: number;
      text: string;
      title?: string;
    }
  | {
      id: string;
      kind: "table" | "image";
      page: number;
      caption?: string;
      description: string;
      title?: string;
    };

/**
 * Output of the document-ingestion layer. Page numbers are always 1-based and
 * must correspond to the original student submission, not a rendered preview.
 */
export type DocumentSnapshot = {
  documentId: string;
  fileName: string;
  language: string;
  pages: Array<{
    page: number;
    text: string;
    title?: string;
  }>;
  elements: DocumentElement[];
};

export type EvidenceCitation = {
  elementId: string;
  page: number;
  kind: DocumentElement["kind"];
  locator: string;
  excerpt: string;
  relevance: string;
};

export type CriterionAssessment = {
  criterionId: string;
  status: "met" | "partial" | "missing" | "insufficient_evidence";
  confidence: "high" | "medium" | "low";
  rationale: string;
  evidence: EvidenceCitation[];
  missingEvidence: string[];
  partialComplianceReason: string | null;
};

export type EvidenceAnalysis = {
  documentId: string;
  analyzedAt: string;
  assessments: CriterionAssessment[];
  documentObservations: string[];
};

export type AnalyzeEvidenceInput = {
  criteria: Criterion[];
  document: DocumentSnapshot;
};

export interface EvidenceModelClient {
  analyze(input: {
    instructions: string;
    document: DocumentSnapshot;
    criteria: Criterion[];
  }): Promise<unknown>;
}
