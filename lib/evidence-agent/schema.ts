/** JSON Schema sent to OpenAI Structured Outputs. Keep this in sync with contracts.ts. */
export const evidenceAnalysisSchema = {
  type: "object",
  additionalProperties: false,
  required: ["assessments", "documentObservations"],
  properties: {
    assessments: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: [
          "criterionId",
          "status",
          "confidence",
          "rationale",
          "evidence",
          "missingEvidence",
          "partialComplianceReason"
        ],
        properties: {
          criterionId: { type: "string" },
          status: {
            type: "string",
            enum: ["met", "partial", "missing", "insufficient_evidence"]
          },
          confidence: { type: "string", enum: ["high", "medium", "low"] },
          rationale: { type: "string" },
          evidence: {
            type: "array",
            items: {
              type: "object",
              additionalProperties: false,
              required: ["elementId", "page", "kind", "locator", "excerpt", "relevance"],
              properties: {
                elementId: { type: "string" },
                page: { type: "integer", minimum: 1 },
                kind: {
                  type: "string",
                  enum: ["heading", "paragraph", "conclusion", "reference", "table", "image"]
                },
                locator: { type: "string" },
                excerpt: { type: "string" },
                relevance: { type: "string" }
              }
            }
          },
          missingEvidence: { type: "array", items: { type: "string" } },
          partialComplianceReason: { type: ["string", "null"] }
        }
      }
    },
    documentObservations: { type: "array", items: { type: "string" } }
  }
} as const;
