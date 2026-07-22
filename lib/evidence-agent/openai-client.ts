import OpenAI from "openai";
import type { EvidenceModelClient } from "./contracts";
import { evidenceAnalysisSchema } from "./schema";

/** Thin infrastructure adapter; the EvidenceAgent remains independently testable. */
export class OpenAiEvidenceModelClient implements EvidenceModelClient {
  constructor(
    private readonly client: OpenAI,
    private readonly model: string
  ) {}

  async analyze(input: Parameters<EvidenceModelClient["analyze"]>[0]): Promise<unknown> {
    const response = await this.client.responses.create({
      model: this.model,
      instructions: input.instructions,
      input: JSON.stringify({ criteria: input.criteria, document: input.document }),
      text: {
        format: {
          type: "json_schema",
          name: "evidence_analysis",
          strict: true,
          schema: evidenceAnalysisSchema
        }
      }
    });

    if (!response.output_text) throw new Error("OpenAI returned no structured output.");
    return JSON.parse(response.output_text) as unknown;
  }
}
