"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type AgentStatus = "waiting" | "working" | "completed";

type Agent = {
  id: number;
  name: string;
  description: string;
  status: AgentStatus;
  progress: number;
};

const initialAgents: Agent[] = [
  {
    id: 1,
    name: "Rubric Agent",
    description: "Identificando los criterios de la rúbrica.",
    status: "waiting",
    progress: 0,
  },
  {
    id: 2,
    name: "Evidence Agent",
    description: "Comparando los criterios con tu entrega.",
    status: "waiting",
    progress: 0,
  },
  {
    id: 3,
    name: "Mentor Agent",
    description: "Generando recomendaciones personalizadas.",
    status: "waiting",
    progress: 0,
  },
  {
    id: 4,
    name: "Planner Agent",
    description: "Construyendo un plan de mejora.",
    status: "waiting",
    progress: 0,
  },
];

export default function AnalysisPage() {
  const router = useRouter();

  const [agents, setAgents] = useState<Agent[]>(initialAgents);
  const [currentAgent, setCurrentAgent] = useState(0);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    const savedReview = sessionStorage.getItem("gradelens-review");

    if (!savedReview) {
      router.replace("/revision");
    }
  }, [router]);

  useEffect(() => {
    if (currentAgent >= initialAgents.length) {
      setFinished(true);

      const redirectTimer = window.setTimeout(() => {
        router.push("/results");
      }, 1200);

      return () => window.clearTimeout(redirectTimer);
    }

    setAgents((currentAgents) =>
      currentAgents.map((agent, index) => {
        if (index === currentAgent) {
          return {
            ...agent,
            status: "working",
            progress: 0,
          };
        }

        return agent;
      }),
    );

    let progress = 0;

    const progressTimer = window.setInterval(() => {
      progress += 4;

      setAgents((currentAgents) =>
        currentAgents.map((agent, index) => {
          if (index !== currentAgent) return agent;

          return {
            ...agent,
            progress: Math.min(progress, 100),
          };
        }),
      );

      if (progress >= 100) {
        window.clearInterval(progressTimer);

        setAgents((currentAgents) =>
          currentAgents.map((agent, index) => {
            if (index !== currentAgent) return agent;

            return {
              ...agent,
              status: "completed",
              progress: 100,
            };
          }),
        );

        window.setTimeout(() => {
          setCurrentAgent((current) => current + 1);
        }, 350);
      }
    }, 35);

    return () => window.clearInterval(progressTimer);
  }, [currentAgent, router]);

  const completedAgents = agents.filter(
    (agent) => agent.status === "completed",
  ).length;

  const totalProgress = Math.round(
    (agents.reduce((total, agent) => total + agent.progress, 0) /
      (agents.length * 100)) *
      100,
  );

  return (
    <main className="min-h-screen bg-[#07070a] px-6 py-10 text-white">
      <div className="mx-auto max-w-4xl">
        <header className="text-center">
          <div className="inline-flex items-center rounded-full border border-violet-500/20 bg-violet-500/10 px-3 py-1.5 text-xs font-medium text-violet-300">
            Análisis multiagente
          </div>

          <h1 className="mt-5 text-3xl font-bold tracking-tight sm:text-5xl">
            Revisando tu entrega
          </h1>

          <p className="mx-auto mt-4 max-w-2xl leading-7 text-zinc-400">
            GradeLens está comparando tu trabajo con los requisitos encontrados
            en la rúbrica.
          </p>
        </header>

        <section className="mt-10 rounded-3xl border border-white/10 bg-[#111116] p-6 sm:p-8">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm text-zinc-500">Progreso general</p>

              <p className="mt-2 text-3xl font-bold">{totalProgress}%</p>
            </div>

            <div className="text-right">
              <p className="text-sm text-zinc-500">Agentes completados</p>

              <p className="mt-2 text-lg font-semibold text-zinc-200">
                {completedAgents} de {agents.length}
              </p>
            </div>
          </div>

          <div className="mt-6 h-3 overflow-hidden rounded-full bg-zinc-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-500 to-indigo-500 transition-all duration-300"
              style={{ width: `${totalProgress}%` }}
            />
          </div>
        </section>

        <section className="mt-6 space-y-4">
          {agents.map((agent) => (
            <AgentCard key={agent.id} agent={agent} />
          ))}
        </section>

        {finished && (
          <div className="mt-8 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-5 text-center">
            <p className="font-medium text-emerald-300">
              Análisis completado
            </p>

            <p className="mt-2 text-sm text-zinc-400">
              Preparando tu informe de resultados...
            </p>
          </div>
        )}
      </div>
    </main>
  );
}

function AgentCard({ agent }: { agent: Agent }) {
  const statusStyles = {
    waiting: {
      label: "En espera",
      badge: "border-white/10 bg-white/[0.03] text-zinc-500",
      indicator: "bg-zinc-700",
    },
    working: {
      label: "Analizando",
      badge: "border-violet-500/20 bg-violet-500/10 text-violet-300",
      indicator: "animate-pulse bg-violet-400",
    },
    completed: {
      label: "Completado",
      badge: "border-emerald-500/20 bg-emerald-500/10 text-emerald-300",
      indicator: "bg-emerald-400",
    },
  };

  const currentStatus = statusStyles[agent.status];

  return (
    <article className="rounded-2xl border border-white/10 bg-[#111116] p-5">
      <div className="flex items-start gap-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/[0.04]">
          <span
            className={`h-3 w-3 rounded-full ${currentStatus.indicator}`}
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2 className="font-medium text-zinc-100">{agent.name}</h2>

              <p className="mt-1 text-sm leading-6 text-zinc-500">
                {agent.description}
              </p>
            </div>

            <span
              className={`w-fit shrink-0 rounded-full border px-3 py-1 text-xs font-medium ${currentStatus.badge}`}
            >
              {currentStatus.label}
            </span>
          </div>

          <div className="mt-4 h-2 overflow-hidden rounded-full bg-zinc-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-500 to-indigo-500 transition-all duration-200"
              style={{ width: `${agent.progress}%` }}
            />
          </div>
        </div>
      </div>
    </article>
  );
}