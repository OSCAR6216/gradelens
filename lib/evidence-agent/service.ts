import type { AnalyzeEvidenceInput, EvidenceAnalysis, EvidenceModelClient } from "./contracts";
import { EVIDENCE_AGENT_INSTRUCTIONS } from "./prompt";
import { validateModelOutput } from "./validate";

export class EvidenceAgent {
  constructor(private readonly model: EvidenceModelClient) {}

  async analyze(input: AnalyzeEvidenceInput): Promise<EvidenceAnalysis> {
    assertAnalyzeInput(input);

    const output = await this.model.analyze({
      instructions: EVIDENCE_AGENT_INSTRUCTIONS,
      criteria: input.criteria,
      document: input.document
    });

    return {
      documentId: input.document.documentId,
      analyzedAt: new Date().toISOString(),
      ...validateModelOutput(output, input.criteria, input.document)
    };
  }
}

function assertAnalyzeInput(input: AnalyzeEvidenceInput): void {
  if (!input || !Array.isArray(input.criteria) || !input.document) {
    throw new Error("Invalid evidence analysis input.");
  }
  if (input.criteria.length === 0) throw new Error("At least one rubric criterion is required.");
  if (!Array.isArray(input.document.pages) || input.document.pages.length === 0) {
    throw new Error("The document has no pages to analyze.");
  }
  if (!Array.isArray(input.document.elements)) throw new Error("Document elements are required.");

  const criterionIds = new Set<string>();
  for (const criterion of input.criteria) {
    if (!criterion || !isNonEmpty(criterion.id) || !isNonEmpty(criterion.title) || !isNonEmpty(criterion.requirement)) {
      throw new Error("Every criterion needs a non-empty id, title and requirement.");
    }
    if (criterionIds.has(criterion.id)) throw new Error(`Duplicate criterion id: ${criterion.id}`);
    criterionIds.add(criterion.id);
  }

  const pageNumbers = new Set<number>();
  for (const page of input.document.pages) {
    if (!Number.isInteger(page.page) || page.page < 1 || typeof page.text !== "string") {
      throw new Error("Every document page needs a positive page number and a text field.");
    }
    if (pageNumbers.has(page.page)) throw new Error(`Duplicate document page: ${page.page}`);
    pageNumbers.add(page.page);
  }

  const elementIds = new Set<string>();
  for (const element of input.document.elements) {
    if (!isNonEmpty(element.id) || !pageNumbers.has(element.page)) {
      throw new Error("Every document element needs an id and a valid source page.");
    }
    if (elementIds.has(element.id)) throw new Error(`Duplicate document element id: ${element.id}`);
    elementIds.add(element.id);
  }

  const hasText = input.document.pages.some((page) => page.text.trim().length > 0);
  if (!hasText && input.document.elements.length === 0) {
    throw new Error("The document contains neither extractable text nor visual elements.");
  }
}

function isNonEmpty(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}
