"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileText,
  GraduationCap,
  LoaderCircle,
  Sparkles,
  UploadCloud,
  X,
} from "lucide-react";

type UploadedFile = {
  name: string;
  size: number;
};

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function RevisionPage() {
  const router = useRouter();
  const [activityName, setActivityName] = useState("");
  const [rubricFile, setRubricFile] = useState<File | null>(null);
  const [assignmentFile, setAssignmentFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const canContinue =
    activityName.trim().length > 0 &&
    rubricFile !== null &&
    assignmentFile !== null &&
    !isSubmitting;

  function handleFile(
    event: React.ChangeEvent<HTMLInputElement>,
    type: "rubric" | "assignment",
  ) {
    const file = event.target.files?.[0];
    if (!file) return;
    setError("");
    if (type === "rubric") setRubricFile(file);
    else setAssignmentFile(file);
  }

  async function startAnalysis() {
    if (!canContinue || !rubricFile || !assignmentFile) return;

    setIsSubmitting(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("rubric", rubricFile);
      formData.append("assignment", assignmentFile);

      const response = await fetch("/api/analyze", {
        method: "POST",
        body: formData,
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error || "No se pudo analizar la rúbrica.");
      }

      sessionStorage.setItem(
        "gradelens-review",
        JSON.stringify({
          activityName: activityName.trim(),
          rubricFile: { name: rubricFile.name, size: rubricFile.size },
          assignmentFile: {
            name: assignmentFile.name,
            size: assignmentFile.size,
          },
        }),
      );
      sessionStorage.setItem("gradelens-rubric", JSON.stringify(payload.rubric));
      sessionStorage.setItem("gradelens-evidence", JSON.stringify(payload.evidence));
      sessionStorage.setItem("gradelens-analysis", JSON.stringify(payload.analysis));
      router.push("/analysis");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "No se pudo iniciar el análisis.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#07070a] text-white">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute left-[-220px] top-[-220px] h-[500px] w-[500px] rounded-full bg-violet-600/15 blur-[130px]" />
        <div className="absolute bottom-[-250px] right-[-180px] h-[500px] w-[500px] rounded-full bg-blue-600/10 blur-[130px]" />
      </div>

      <header className="relative z-20 border-b border-white/10 bg-[#07070a]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-18 max-w-6xl items-center justify-between px-6">
          <button type="button" onClick={() => router.push("/")} className="flex items-center gap-2 text-sm text-zinc-400 transition hover:text-white">
            <ArrowLeft className="h-4 w-4" /> Volver
          </button>
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600"><GraduationCap className="h-5 w-5" /></div>
            <div><p className="font-semibold tracking-tight">GradeLens</p><p className="text-[10px] uppercase tracking-[0.2em] text-zinc-500">Nueva revisión</p></div>
          </div>
          <div className="w-16" />
        </div>
      </header>

      <section className="relative z-10 mx-auto max-w-6xl px-6 py-14">
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-500/10 px-3 py-1.5 text-xs font-medium text-violet-200"><Sparkles className="h-3.5 w-3.5" />Revisión académica multiagente</div>
          <h1 className="mt-5 text-4xl font-semibold tracking-[-0.035em] sm:text-5xl">Prepara tu entrega para el análisis</h1>
          <p className="mx-auto mt-4 max-w-2xl leading-7 text-zinc-400">Sube las instrucciones del profesor y el trabajo que deseas revisar. GradeLens extraerá primero los criterios reales de la rúbrica.</p>
        </div>

        <div className="mx-auto mt-12 grid max-w-4xl gap-6">
          <section className="rounded-3xl border border-white/10 bg-[#0d0d12]/95 p-6">
            <label htmlFor="activityName" className="text-sm font-medium text-zinc-200">Nombre de la actividad</label>
            <p className="mt-1 text-sm text-zinc-500">Esto permitirá identificar el informe en los resultados.</p>
            <input id="activityName" value={activityName} onChange={(event) => setActivityName(event.target.value)} placeholder="Ejemplo: Taller de seguridad informática" className="mt-4 h-12 w-full rounded-xl border border-white/10 bg-white/[0.035] px-4 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-violet-400/50 focus:ring-4 focus:ring-violet-500/10" />
          </section>

          <div className="grid gap-6 md:grid-cols-2">
            <UploadCard title="Rúbrica o instrucciones" description="PDF, Word o imagen con los requisitos de la actividad." file={rubricFile} inputId="rubric" onChange={(event) => handleFile(event, "rubric")} onRemove={() => setRubricFile(null)} />
            <UploadCard title="Trabajo del estudiante" description="Documento que será comparado con los criterios encontrados." file={assignmentFile} inputId="assignment" onChange={(event) => handleFile(event, "assignment")} onRemove={() => setAssignmentFile(null)} />
          </div>

          <section className="rounded-3xl border border-white/10 bg-white/[0.02] p-5">
            <div className="flex items-start gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-violet-300"><Sparkles className="h-5 w-5" /></div>
              <div><p className="font-medium text-zinc-200">¿Qué ocurrirá después?</p><div className="mt-3 grid gap-3 text-sm text-zinc-500 sm:grid-cols-2">
                {["Extracción de criterios", "Búsqueda de evidencias", "Explicaciones personalizadas", "Plan de corrección priorizado"].map((item) => <span key={item} className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-400" />{item}</span>)}
              </div></div>
            </div>
          </section>

          {error && <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-200">{error}</div>}

          <button type="button" disabled={!canContinue} onClick={startAnalysis} className="group flex h-14 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 px-6 text-sm font-semibold shadow-xl shadow-violet-950/30 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0">
            {isSubmitting ? <><LoaderCircle className="h-4 w-4 animate-spin" />Analizando rúbrica y evidencias...</> : <>Iniciar análisis con OpenAI<ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></>}
          </button>
        </div>
      </section>
    </main>
  );
}

type UploadCardProps = {
  title: string;
  description: string;
  file: File | null;
  inputId: string;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onRemove: () => void;
};

function UploadCard({ title, description, file, inputId, onChange, onRemove }: UploadCardProps) {
  return (
    <section className="rounded-3xl border border-white/10 bg-[#0d0d12]/95 p-5">
      <div className="flex items-start justify-between gap-3"><div><h2 className="font-medium text-zinc-100">{title}</h2><p className="mt-1 text-sm leading-6 text-zinc-500">{description}</p></div><FileText className="h-5 w-5 shrink-0 text-zinc-600" /></div>
      {file ? (
        <div className="mt-6 rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.06] p-4">
          <div className="flex items-center justify-between gap-4"><div className="min-w-0"><p className="truncate text-sm font-medium text-zinc-200">{file.name}</p><p className="mt-1 text-xs text-zinc-500">{formatFileSize(file.size)}</p></div><button type="button" onClick={onRemove} className="rounded-lg p-2 text-zinc-500 transition hover:bg-white/5 hover:text-white" aria-label={`Eliminar ${file.name}`}><X className="h-4 w-4" /></button></div>
        </div>
      ) : (
        <label htmlFor={inputId} className="mt-6 flex cursor-pointer flex-col items-center rounded-2xl border border-dashed border-white/15 bg-white/[0.02] px-5 py-9 text-center transition hover:border-violet-400/40 hover:bg-violet-500/[0.04]">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-300"><UploadCloud className="h-6 w-6" /></div><p className="mt-4 text-sm font-medium text-zinc-200">Seleccionar archivo</p><p className="mt-1 text-xs text-zinc-600">Máximo 20 MB</p><input id={inputId} type="file" accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.webp" onChange={onChange} className="sr-only" />
        </label>
      )}
    </section>
  );
}
