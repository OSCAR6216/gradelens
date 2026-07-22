import { NextResponse } from "next/server";
import OpenAI from "openai";
import { runRubricAgent } from "@/lib/agents/rubric";
import { EvidenceAgent, OpenAiEvidenceModelClient } from "@/lib/evidence-agent";
import type { Criterion, DocumentSnapshot } from "@/lib/evidence-agent";

export const runtime = "nodejs";
export const maxDuration = 120;

const MAX_FILE_SIZE = 20 * 1024 * 1024;

export async function POST(request: Request) {
  try {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) return NextResponse.json({ error: "Falta OPENAI_API_KEY en .env.local." }, { status: 500 });

    const formData = await request.formData();
    const rubricFile = formData.get("rubric");
    const assignmentFile = formData.get("assignment");
    if (!(rubricFile instanceof File) || !(assignmentFile instanceof File)) {
      return NextResponse.json({ error: "Debes enviar la rúbrica y el trabajo." }, { status: 400 });
    }
    if (!rubricFile.size || !assignmentFile.size) return NextResponse.json({ error: "Uno de los archivos está vacío." }, { status: 400 });
    if (rubricFile.size > MAX_FILE_SIZE || assignmentFile.size > MAX_FILE_SIZE) return NextResponse.json({ error: "Cada archivo debe pesar máximo 20 MB." }, { status: 413 });

    const rubricBytes = Buffer.from(await rubricFile.arrayBuffer());
    const rubricData = `data:${rubricFile.type || "application/octet-stream"};base64,${rubricBytes.toString("base64")}`;
    const rubric = await runRubricAgent({ kind: "file", fileData: rubricData, filename: rubricFile.name, detail: "auto" });

    const assignmentBytes = Buffer.from(await assignmentFile.arrayBuffer());
    const assignmentData = `data:${assignmentFile.type || "application/octet-stream"};base64,${assignmentBytes.toString("base64")}`;
    const openai = new OpenAI({ apiKey });
    const snapshotResponse = await openai.responses.create({
      model: process.env.OPENAI_DOCUMENT_MODEL || "gpt-4.1-mini",
      instructions: "Extrae fielmente el contenido del trabajo del estudiante. Divide por páginas y crea elementos citables. No inventes texto. Responde solo con el JSON solicitado.",
      input: [{ role: "user", content: [{ type: "input_file", file_data: assignmentData, filename: assignmentFile.name }] }],
      text: { format: { type: "json_schema", name: "document_snapshot", strict: true, schema: {
        type: "object", additionalProperties: false, required: ["language","pages","elements"], properties: {
          language: { type: "string" },
          pages: { type: "array", items: { type: "object", additionalProperties: false, required: ["page","text","title"], properties: { page: { type: "integer", minimum: 1 }, text: { type: "string" }, title: { type: ["string","null"] } } } },
          elements: { type: "array", items: { type: "object", additionalProperties: false, required: ["id","kind","page","text","title"], properties: { id: { type: "string" }, kind: { type: "string", enum: ["heading","paragraph","conclusion","reference"] }, page: { type: "integer", minimum: 1 }, text: { type: "string" }, title: { type: ["string","null"] } } } }
        }
      } } }
    });
    if (!snapshotResponse.output_text) throw new Error("No se pudo extraer el trabajo.");
    const parsed = JSON.parse(snapshotResponse.output_text) as { language: string; pages: Array<{page:number;text:string;title:string|null}>; elements: Array<{id:string;kind:"heading"|"paragraph"|"conclusion"|"reference";page:number;text:string;title:string|null}> };
    const document: DocumentSnapshot = {
      documentId: crypto.randomUUID(), fileName: assignmentFile.name, language: parsed.language,
      pages: parsed.pages.map(p => ({ page: p.page, text: p.text, ...(p.title ? { title: p.title } : {}) })),
      elements: parsed.elements.map(e => ({ id: e.id, kind: e.kind, page: e.page, text: e.text, ...(e.title ? { title: e.title } : {}) }))
    };
    const criteria: Criterion[] = rubric.criteria.map(c => ({ id: c.id, title: c.title, requirement: c.description || c.plainExplanation, ...(c.score != null ? { weight: c.score } : {}) }));
    const evidence = await new EvidenceAgent(new OpenAiEvidenceModelClient(openai, process.env.OPENAI_EVIDENCE_MODEL || "gpt-4.1-mini")).analyze({ criteria, document });

    const completed = evidence.assessments.filter(a => a.status === "met").length;
    const partial = evidence.assessments.filter(a => a.status === "partial").length;
    const score = Math.round(((completed + partial * 0.5) / Math.max(evidence.assessments.length, 1)) * 100);
    const statusMap = { met: "completed", partial: "partial", missing: "missing", insufficient_evidence: "missing" } as const;
    const analysis = {
      score,
      level: score >= 90 ? "Excelente" : score >= 75 ? "Muy bien" : score >= 60 ? "Aceptable" : "Necesita mejoras",
      summary: `Se analizaron ${evidence.assessments.length} criterios reales de la rúbrica contra el contenido del trabajo.`,
      mainRecommendation: { title: "Atiende primero los criterios incompletos", description: "La prioridad se determinó comparando la evidencia encontrada con cada requisito.", action: "Revisa los criterios parciales y faltantes mostrados abajo.", priority: score >= 85 ? "low" : score >= 65 ? "medium" : "high" },
      criteria: evidence.assessments.map((a, i) => { const c = rubric.criteria.find(r => r.id === a.criterionId); return { id: i + 1, title: c?.title || a.criterionId, status: statusMap[a.status], evidence: a.evidence.length ? a.evidence.map(e => `Pág. ${e.page}: ${e.excerpt}`).join(" · ") : a.rationale, recommendation: a.missingEvidence.length ? a.missingEvidence.join(" ") : "El criterio está respaldado por evidencia suficiente." }; }),
      improvementPlan: evidence.assessments.filter(a => a.status !== "met").slice(0,3).map((a,i) => ({ id:i+1, title: rubric.criteria.find(r => r.id === a.criterionId)?.title || "Criterio pendiente", description: a.missingEvidence.join(" ") || a.rationale })),
      agents: [
        { name: "Rubric Agent", result: `Extrajo ${rubric.criteria.length} criterios de la rúbrica.`, color: "violet" },
        { name: "Evidence Agent", result: `Evaluó el trabajo y generó ${evidence.assessments.length} evaluaciones con evidencia.`, color: "blue" },
        { name: "Mentor Agent", result: "Pendiente de integración.", color: "emerald" },
        { name: "Planner Agent", result: "Plan básico generado desde las brechas detectadas.", color: "amber" }
      ]
    };
    return NextResponse.json({ rubric, evidence, analysis });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: error instanceof Error ? error.message : "No se pudo completar el análisis." }, { status: 500 });
  }
}
