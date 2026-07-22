import type { Criterion, CriterionAssessment, DocumentSnapshot, EvidenceAnalysis } from "./contracts";

const statuses = new Set(["met", "partial", "missing", "insufficient_evidence"]);
const confidences = new Set(["high", "medium", "low"]);

export function validateModelOutput(
  value: unknown,
  criteria: Criterion[],
  document: DocumentSnapshot
): Omit<EvidenceAnalysis, "documentId" | "analyzedAt"> {
  if (!isRecord(value) || !Array.isArray(value.assessments) || !Array.isArray(value.documentObservations)) {
    throw new Error("OpenAI returned an invalid EvidenceAnalysis envelope.");
  }

  const expectedIds = new Set(criteria.map((criterion) => criterion.id));
  const elementsById = new Map(document.elements.map((element) => [element.id, element]));
  const seen = new Set<string>();
  const assessments = value.assessments.map((item) => {
    const assessment = validateAssessment(item, elementsById);
    if (!expectedIds.has(assessment.criterionId) || seen.has(assessment.criterionId)) {
      throw new Error(`Unexpected or duplicate criterionId: ${assessment.criterionId}`);
    }
    seen.add(assessment.criterionId);
    return assessment;
  });

  if (seen.size !== expectedIds.size) {
    throw new Error("OpenAI did not assess every rubric criterion.");
  }

  return {
    assessments,
    documentObservations: value.documentObservations.map((item) => asText(item, "documentObservation"))
  };
}

function validateAssessment(value: unknown, elementsById: Map<string, DocumentSnapshot["elements"][number]>): CriterionAssessment {
  if (!isRecord(value) || !Array.isArray(value.evidence) || !Array.isArray(value.missingEvidence)) {
    throw new Error("Invalid criterion assessment.");
  }
  const status = asText(value.status, "status");
  const confidence = asText(value.confidence, "confidence");
  if (!statuses.has(status) || !confidences.has(confidence)) throw new Error("Invalid status or confidence.");
  const missingEvidence = value.missingEvidence.map((item) => asText(item, "missingEvidence"));
  if (status !== "met" && missingEvidence.length === 0) {
    throw new Error(`Assessment ${String(value.criterionId)} lacks missingEvidence.`);
  }
  if ((status === "met" || status === "partial") && value.evidence.length === 0) {
    throw new Error(`Assessment ${String(value.criterionId)} lacks supporting evidence.`);
  }
  const partialComplianceReason = value.partialComplianceReason;
  if (partialComplianceReason !== null && typeof partialComplianceReason !== "string") {
    throw new Error("partialComplianceReason must be a string or null.");
  }
  if (status === "partial" && !partialComplianceReason) {
    throw new Error("Partial assessments require partialComplianceReason.");
  }

  return {
    criterionId: asText(value.criterionId, "criterionId"),
    status: status as CriterionAssessment["status"],
    confidence: confidence as CriterionAssessment["confidence"],
    rationale: asText(value.rationale, "rationale"),
    evidence: value.evidence.map((citation) => validateCitation(citation, elementsById)),
    missingEvidence,
    partialComplianceReason
  };
}

function validateCitation(value: unknown, elementsById: Map<string, DocumentSnapshot["elements"][number]>) {
  if (!isRecord(value)) throw new Error("Invalid evidence citation.");
  const elementId = asText(value.elementId, "elementId");
  const element = elementsById.get(elementId);
  if (!element) throw new Error(`Citation refers to unknown element: ${elementId}`);
  if (value.page !== element.page || value.kind !== element.kind) {
    throw new Error(`Citation location does not match element ${elementId}.`);
  }
  return {
    elementId,
    page: element.page,
    kind: element.kind,
    locator: asText(value.locator, "locator"),
    excerpt: asText(value.excerpt, "excerpt"),
    relevance: asText(value.relevance, "relevance")
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function asText(value: unknown, field: string): string {
  if (typeof value !== "string" || value.trim().length === 0) throw new Error(`${field} must be a non-empty string.`);
  return value;
}
