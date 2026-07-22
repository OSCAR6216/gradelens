import type { ResponseInputContent } from "openai/resources/responses/responses";

import { RUBRIC_FILE_USER_INSTRUCTION } from "../prompts/rubricPrompt";
import type { RubricInput } from "../types/rubric";
import { isEmptyText } from "../utils/normalizeText";

export class RubricInputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RubricInputError";
  }
}

function requireValue(value: string, field: string): string {
  if (value.trim().length === 0) {
    throw new RubricInputError(`${field} cannot be empty.`);
  }

  return value;
}

function requireHttpsUrl(value: string, field: string): string {
  const url = requireValue(value, field);

  try {
    if (new URL(url).protocol !== "https:") {
      throw new Error("Only HTTPS URLs are accepted.");
    }
  } catch {
    throw new RubricInputError(`${field} must be a valid HTTPS URL.`);
  }

  return url;
}

function requireImageUrl(value: string): string {
  const url = requireValue(value, "imageUrl");

  if (url.startsWith("data:image/")) {
    return url;
  }

  return requireHttpsUrl(url, "imageUrl");
}

/** Converts a validated public input to Responses API user content. */
export function buildRubricInputContent(
  input: RubricInput,
): ResponseInputContent[] {
  if (input.kind === "text") {
    if (isEmptyText(input.text)) {
      throw new RubricInputError("The rubric text is empty.");
    }

    return [
      {
        type: "input_text",
        text: `<rubric-source>\n${input.text}\n</rubric-source>`,
      },
    ];
  }

  if (input.kind === "file") {
    const file: ResponseInputContent = {
      type: "input_file",
    };

    if (input.detail) {
      file.detail = input.detail;
    }

    if ("fileId" in input) {
      file.file_id = requireValue(input.fileId, "fileId");
    } else if ("fileUrl" in input) {
      file.file_url = requireHttpsUrl(input.fileUrl, "fileUrl");
      if (input.filename) {
        file.filename = requireValue(input.filename, "filename");
      }
    } else {
      file.file_data = requireValue(input.fileData, "fileData");
      file.filename = requireValue(input.filename, "filename");
    }

    return [
      { type: "input_text", text: RUBRIC_FILE_USER_INSTRUCTION },
      file,
    ];
  }

  const image: ResponseInputContent = {
    type: "input_image",
    detail: input.detail ?? "auto",
  };

  if ("fileId" in input) {
    image.file_id = requireValue(input.fileId, "fileId");
  } else {
    image.image_url = requireImageUrl(input.imageUrl);
  }

  return [
    { type: "input_text", text: RUBRIC_FILE_USER_INSTRUCTION },
    image,
  ];
}
