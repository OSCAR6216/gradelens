import { NextResponse } from "next/server";
import {
  RubricAgentError,
  RubricInputError,
  runRubricAgent,
} from "@/lib/agents/rubric";

export const runtime = "nodejs";
export const maxDuration = 60;

const MAX_FILE_SIZE = 20 * 1024 * 1024;
const ALLOWED_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/png",
  "image/jpeg",
  "image/webp",
]);

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const rubricFile = formData.get("rubric");

    if (!(rubricFile instanceof File)) {
      return NextResponse.json(
        { error: "Debes enviar un archivo de rúbrica." },
        { status: 400 },
      );
    }

    if (rubricFile.size === 0) {
      return NextResponse.json(
        { error: "El archivo de la rúbrica está vacío." },
        { status: 400 },
      );
    }

    if (rubricFile.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "La rúbrica no puede superar los 20 MB." },
        { status: 413 },
      );
    }

    if (rubricFile.type && !ALLOWED_TYPES.has(rubricFile.type)) {
      return NextResponse.json(
        { error: "Formato no compatible. Usa PDF, Word, PNG, JPG o WEBP." },
        { status: 415 },
      );
    }

    const bytes = Buffer.from(await rubricFile.arrayBuffer());
    const mimeType = rubricFile.type || "application/octet-stream";
    const fileData = `data:${mimeType};base64,${bytes.toString("base64")}`;

    const rubric = await runRubricAgent({
      kind: "file",
      fileData,
      filename: rubricFile.name,
      detail: "auto",
    });

    return NextResponse.json({ rubric });
  } catch (error) {
    console.error("Rubric Agent error:", error);

    if (error instanceof RubricInputError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    if (error instanceof RubricAgentError) {
      const status = error.code === "MISSING_API_KEY" ? 500 : 502;
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status },
      );
    }

    return NextResponse.json(
      { error: "No se pudo procesar la rúbrica." },
      { status: 500 },
    );
  }
}
