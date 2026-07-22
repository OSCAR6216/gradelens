import assert from "node:assert/strict";
import test from "node:test";

import type OpenAI from "openai";

import { extractRubric } from "../extractor/rubricExtractor";
import { RubricInputError } from "../extractor/rubricInput";

const baseExtraction = {
  title: "Ensayo",
  description: null,
  warnings: [],
  ambiguities: [],
  criteria: [
    {
      title: "Tesis",
      description: "Presenta una tesis clara.",
      plainExplanation: "Indica claramente cuál es tu idea principal.",
      originalText: "Presenta una tesis clara (10 puntos).",
      duplicateOriginalTexts: [],
      required: false,
      duplicated: false,
      score: 10,
      ambiguous: false,
      ambiguityReason: null,
      levels: [],
    },
  ],
};

function fakeClient(output: unknown, requests: unknown[]): Pick<OpenAI, "responses"> {
  return {
    responses: {
      parse: async (request: unknown) => {
        requests.push(request);
        return { output_parsed: output };
      },
    },
  } as unknown as Pick<OpenAI, "responses">;
}

test("creates deterministic IDs and preserves valid extracted facts", async () => {
  const requests: unknown[] = [];
  const result = await extractRubric(
    { kind: "text", text: "Presenta una tesis clara (10 puntos)." },
    { client: fakeClient(baseExtraction, requests), model: "test-model" },
  );

  assert.equal(requests.length, 1);
  assert.equal(result.criteria.length, 1);
  assert.match(result.criteria[0]?.id ?? "", /^criterion-[a-f0-9]{16}$/);
  assert.equal(result.criteria[0]?.score, 10);
  assert.deepEqual(result.warnings, []);
});

test("merges only substantively identical duplicate model output", async () => {
  const duplicate = structuredClone(baseExtraction);
  duplicate.criteria.push({
    ...duplicate.criteria[0]!,
    originalText: "La tesis debe ser clara (10 puntos).",
  });

  const result = await extractRubric(
    {
      kind: "text",
      text: "Presenta una tesis clara (10 puntos).\nLa tesis debe ser clara (10 puntos).",
    },
    { client: fakeClient(duplicate, []), model: "test-model" },
  );

  assert.equal(result.criteria.length, 1);
  assert.equal(result.criteria[0]?.duplicated, true);
  assert.deepEqual(result.criteria[0]?.duplicateOriginalTexts, [
    "La tesis debe ser clara (10 puntos).",
  ]);
});

test("flags source excerpts that cannot be verified from submitted text", async () => {
  const result = await extractRubric(
    { kind: "text", text: "La rúbrica solo menciona una portada." },
    { client: fakeClient(baseExtraction, []), model: "test-model" },
  );

  assert.match(result.warnings[0] ?? "", /could not be automatically verified/);
});

test("maps a file reference to an OpenAI file input", async () => {
  const requests: unknown[] = [];
  await extractRubric(
    { kind: "file", fileId: "file_123", detail: "high" },
    { client: fakeClient(baseExtraction, requests), model: "test-model" },
  );

  const request = requests[0] as {
    input: Array<{ role: string; content: unknown }>;
  };
  const content = request.input[1]?.content as Array<{ type: string; file_id?: string }>;

  assert.equal(content[1]?.type, "input_file");
  assert.equal(content[1]?.file_id, "file_123");
});

test("rejects empty text before calling OpenAI", async () => {
  await assert.rejects(
    extractRubric(
      { kind: "text", text: " \n\t " },
      { client: fakeClient(baseExtraction, []), model: "test-model" },
    ),
    RubricInputError,
  );
});

test("rejects non-HTTPS remote sources before calling OpenAI", async () => {
  await assert.rejects(
    extractRubric(
      { kind: "file", fileUrl: "http://example.test/rubric.pdf" },
      { client: fakeClient(baseExtraction, []), model: "test-model" },
    ),
    RubricInputError,
  );
});
