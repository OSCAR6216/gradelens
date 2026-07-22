import type { AgentResult } from "@/lib/mockAnalysis";

type AgentSummaryProps = {
  agents: AgentResult[];
};

const colorStyles = {
  violet: {
    icon: "bg-violet-500/10 text-violet-300",
    dot: "bg-violet-400",
  },
  blue: {
    icon: "bg-blue-500/10 text-blue-300",
    dot: "bg-blue-400",
  },
  emerald: {
    icon: "bg-emerald-500/10 text-emerald-300",
    dot: "bg-emerald-400",
  },
  amber: {
    icon: "bg-amber-500/10 text-amber-300",
    dot: "bg-amber-400",
  },
};

export default function AgentSummary({ agents }: AgentSummaryProps) {
  return (
    <section className="mt-6 rounded-3xl border border-white/10 bg-[#111116] p-6">
      <div>
        <p className="text-sm text-zinc-500">Resumen de agentes</p>

        <h2 className="mt-2 text-2xl font-semibold">
          Así se construyó tu informe
        </h2>

        <p className="mt-2 text-sm leading-6 text-zinc-400">
          Cada agente analizó una parte diferente de la entrega antes de generar
          el resultado final.
        </p>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {agents.map((agent) => {
          const styles = colorStyles[agent.color];

          return (
            <article
              key={agent.name}
              className="rounded-2xl border border-white/10 bg-white/[0.02] p-5"
            >
              <div className="flex items-start gap-4">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${styles.icon}`}
                >
                  <span className={`h-2.5 w-2.5 rounded-full ${styles.dot}`} />
                </div>

                <div>
                  <h3 className="font-medium text-zinc-100">{agent.name}</h3>

                  <p className="mt-2 text-sm leading-6 text-zinc-400">
                    {agent.result}
                  </p>

                  <p className="mt-3 text-xs font-medium text-emerald-400">
                    Completado
                  </p>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}