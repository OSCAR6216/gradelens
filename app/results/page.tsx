"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import AgentSummary from "@/components/AgentSummary";
import ScoreCircle from "@/components/ScoreCircle";
import {
  mockAnalysis,
  type AnalysisResult,
  type CriterionStatus,
} from "@/lib/mockAnalysis";

type ReviewData = {
  activityName: string;
  rubricFile: {
    name: string;
    size: number;
  };
  assignmentFile: {
    name: string;
    size: number;
  };
};

export default function ResultsPage() {
  const router = useRouter();

  const [reviewData, setReviewData] = useState<ReviewData | null>(null);
  const [analysisResult, setAnalysisResult] =
    useState<AnalysisResult>(mockAnalysis);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedReview = sessionStorage.getItem("gradelens-review");
    const savedAnalysis = sessionStorage.getItem("gradelens-analysis");

    if (!savedReview) {
      router.replace("/revision");
      return;
    }

    try {
      const parsedReview: ReviewData = JSON.parse(savedReview);
      setReviewData(parsedReview);
    } catch {
      console.error("No se pudo leer la información de la revisión.");
      router.replace("/revision");
      return;
    }

    if (savedAnalysis) {
      try {
        const parsedAnalysis: AnalysisResult = JSON.parse(savedAnalysis);
        setAnalysisResult(parsedAnalysis);
      } catch {
        console.error("No se pudo leer el resultado del análisis.");
        setAnalysisResult(mockAnalysis);
      }
    }

    setLoading(false);
  }, [router]);

  const criteriaSummary = useMemo(() => {
    const completed = analysisResult.criteria.filter(
      (criterion) => criterion.status === "completed",
    ).length;

    const partial = analysisResult.criteria.filter(
      (criterion) => criterion.status === "partial",
    ).length;

    const missing = analysisResult.criteria.filter(
      (criterion) => criterion.status === "missing",
    ).length;

    return {
      total: analysisResult.criteria.length,
      completed,
      partial,
      missing,
    };
  }, [analysisResult]);

  function handleNewReview() {
    sessionStorage.removeItem("gradelens-review");
    sessionStorage.removeItem("gradelens-analysis");
    router.push("/revision");
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#07070a] px-6 text-white">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-zinc-800 border-t-violet-500" />

          <p className="mt-4 text-sm text-zinc-400">
            Cargando resultados...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#07070a] px-6 py-10 text-white">
      <div className="mx-auto max-w-6xl">
        <header className="flex flex-col gap-6 border-b border-white/10 pb-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-300">
              Análisis completado
            </div>

            <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              {reviewData?.activityName || "Resultados de tu revisión"}
            </h1>

            <p className="mt-2 text-zinc-400">
              GradeLens analizó tu trabajo y generó recomendaciones de mejora.
            </p>

            {reviewData && (
              <div className="mt-4 flex flex-col gap-2 text-sm text-zinc-500 sm:flex-row sm:gap-6">
                <span>
                  Rúbrica:{" "}
                  <strong className="font-medium text-zinc-300">
                    {reviewData.rubricFile.name}
                  </strong>
                </span>

                <span>
                  Trabajo:{" "}
                  <strong className="font-medium text-zinc-300">
                    {reviewData.assignmentFile.name}
                  </strong>
                </span>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleNewReview}
            className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-zinc-200 transition hover:bg-white/[0.08]"
          >
            Nueva revisión
          </button>
        </header>

        <section className="mt-8 grid gap-6 lg:grid-cols-3">
          <article className="rounded-3xl border border-white/10 bg-[#111116] p-6 lg:col-span-2">
            <p className="text-sm text-zinc-500">Preparación académica</p>

            <div className="mt-5 flex flex-col gap-8 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-col items-center sm:items-start">
                <ScoreCircle score={analysisResult.score} />

                <p className="mt-3 text-lg font-medium text-emerald-400">
                  {analysisResult.level}
                </p>
              </div>

              <p className="max-w-sm text-center text-sm leading-6 text-zinc-400 sm:text-left">
                {analysisResult.summary}
              </p>
            </div>
          </article>

          <article className="rounded-3xl border border-white/10 bg-[#111116] p-6">
            <p className="text-sm text-zinc-500">Criterios analizados</p>

            <p className="mt-4 text-4xl font-bold">
              {criteriaSummary.total}
            </p>

            <div className="mt-6 space-y-4 text-sm">
              <ResultRow
                label="Cumplidos"
                value={criteriaSummary.completed}
                color="text-emerald-400"
              />

              <ResultRow
                label="Parciales"
                value={criteriaSummary.partial}
                color="text-amber-400"
              />

              <ResultRow
                label="Faltantes"
                value={criteriaSummary.missing}
                color="text-red-400"
              />
            </div>
          </article>
        </section>

        <AgentSummary agents={analysisResult.agents} />

        <section className="mt-6 grid gap-6 lg:grid-cols-2">
          <article className="rounded-3xl border border-white/10 bg-[#111116] p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-sm text-zinc-500">
                  Recomendación principal
                </p>

                <h2 className="mt-2 text-xl font-semibold">
                  {analysisResult.mainRecommendation.title}
                </h2>
              </div>

              <PriorityBadge
                priority={analysisResult.mainRecommendation.priority}
              />
            </div>

            <p className="mt-5 leading-7 text-zinc-400">
              {analysisResult.mainRecommendation.description}
            </p>

            <div className="mt-6 rounded-2xl border border-violet-500/20 bg-violet-500/[0.05] p-4">
              <p className="text-sm font-medium text-violet-200">
                Acción recomendada
              </p>

              <p className="mt-2 text-sm leading-6 text-zinc-400">
                {analysisResult.mainRecommendation.action}
              </p>
            </div>
          </article>

          <article className="rounded-3xl border border-white/10 bg-[#111116] p-6">
            <p className="text-sm text-zinc-500">Plan de mejora</p>

            <div className="mt-5 space-y-5">
              {analysisResult.improvementPlan.map((step, index) => (
                <PlanItem
                  key={step.id}
                  number={String(index + 1).padStart(2, "0")}
                  title={step.title}
                  description={step.description}
                />
              ))}
            </div>
          </article>
        </section>

        <section className="mt-6 rounded-3xl border border-white/10 bg-[#111116] p-6">
          <div>
            <p className="text-sm text-zinc-500">Detalle de criterios</p>

            <h2 className="mt-2 text-2xl font-semibold">
              Revisión criterio por criterio
            </h2>

            <p className="mt-2 text-sm leading-6 text-zinc-400">
              GradeLens comparó los criterios encontrados en la rúbrica con el
              contenido de tu entrega.
            </p>
          </div>

          <div className="mt-6 space-y-4">
            {analysisResult.criteria.map((criterion) => (
              <CriterionCard
                key={criterion.id}
                title={criterion.title}
                status={criterion.status}
                evidence={criterion.evidence}
                recommendation={criterion.recommendation}
              />
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

function ResultRow({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-zinc-400">{label}</span>
      <span className={`font-medium ${color}`}>{value}</span>
    </div>
  );
}

function PriorityBadge({
  priority,
}: {
  priority: "high" | "medium" | "low";
}) {
  const styles = {
    high: {
      label: "Prioridad alta",
      className: "border-red-500/20 bg-red-500/10 text-red-300",
    },
    medium: {
      label: "Prioridad media",
      className: "border-amber-500/20 bg-amber-500/10 text-amber-300",
    },
    low: {
      label: "Prioridad baja",
      className:
        "border-emerald-500/20 bg-emerald-500/10 text-emerald-300",
    },
  };

  const currentPriority = styles[priority];

  return (
    <span
      className={`w-fit shrink-0 rounded-full border px-3 py-1 text-xs font-medium ${currentPriority.className}`}
    >
      {currentPriority.label}
    </span>
  );
}

function PlanItem({
  number,
  title,
  description,
}: {
  number: string;
  title: string;
  description: string;
}) {
  return (
    <div className="flex gap-4">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-sm font-semibold text-violet-300">
        {number}
      </div>

      <div>
        <h3 className="font-medium text-zinc-100">{title}</h3>

        <p className="mt-1 text-sm leading-6 text-zinc-500">
          {description}
        </p>
      </div>
    </div>
  );
}

function CriterionCard({
  title,
  status,
  evidence,
  recommendation,
}: {
  title: string;
  status: CriterionStatus;
  evidence: string;
  recommendation: string;
}) {
  const statusStyles = {
    completed: {
      label: "Cumplido",
      badge: "border-emerald-500/20 bg-emerald-500/10 text-emerald-300",
    },
    partial: {
      label: "Parcial",
      badge: "border-amber-500/20 bg-amber-500/10 text-amber-300",
    },
    missing: {
      label: "Faltante",
      badge: "border-red-500/20 bg-red-500/10 text-red-300",
    },
  };

  const currentStatus = statusStyles[status];

  return (
    <article className="rounded-2xl border border-white/10 bg-white/[0.02] p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <h3 className="font-medium text-zinc-100">{title}</h3>

        <span
          className={`w-fit rounded-full border px-3 py-1 text-xs font-medium ${currentStatus.badge}`}
        >
          {currentStatus.label}
        </span>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-600">
            Evidencia encontrada
          </p>

          <p className="mt-2 text-sm leading-6 text-zinc-400">
            {evidence}
          </p>
        </div>

        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-600">
            Recomendación
          </p>

          <p className="mt-2 text-sm leading-6 text-zinc-400">
            {recommendation}
          </p>
        </div>
      </div>
    </article>
  );
}