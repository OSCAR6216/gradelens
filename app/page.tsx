import {
  ArrowRight,
  BookOpenCheck,
  BrainCircuit,
  Check,
  FileSearch,
  GraduationCap,
  ListChecks,
  ShieldCheck,
  Sparkles,
  Upload,
} from "lucide-react";

const agents = [
  {
    name: "Rubric Agent",
    description: "Interpreta la rúbrica y transforma las instrucciones en criterios claros.",
    icon: BookOpenCheck,
    status: "12 criterios detectados",
    progress: "100%",
  },
  {
    name: "Evidence Agent",
    description: "Busca en el trabajo evidencias relacionadas con cada criterio.",
    icon: FileSearch,
    status: "Analizando evidencias",
    progress: "76%",
  },
  {
    name: "Mentor Agent",
    description: "Explica qué falta, por qué importa y cómo puede corregirse.",
    icon: BrainCircuit,
    status: "Preparando recomendaciones",
    progress: "54%",
  },
  {
    name: "Planner Agent",
    description: "Convierte los hallazgos en un plan de corrección priorizado.",
    icon: ListChecks,
    status: "Esperando resultados",
    progress: "20%",
  },
];

const criteria = [
  { title: "Portada institucional", state: "Cumplido", type: "success" },
  { title: "Descripción del procedimiento", state: "Parcial", type: "warning" },
  { title: "Capturas de ejecución", state: "Falta evidencia", type: "danger" },
  { title: "Conclusión y resultados", state: "Cumplido", type: "success" },
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#07070a] text-white">
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute left-1/2 top-[-300px] h-[650px] w-[650px] -translate-x-1/2 rounded-full bg-violet-600/20 blur-[140px]" />
        <div className="absolute bottom-[-250px] right-[-150px] h-[500px] w-[500px] rounded-full bg-blue-600/10 blur-[120px]" />
      </div>

      <header className="relative z-20 border-b border-white/10 bg-[#07070a]/80 backdrop-blur-xl">
        <nav className="mx-auto flex h-18 max-w-7xl items-center justify-between px-6">
          <a href="#" className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 shadow-lg shadow-violet-950">
              <GraduationCap className="h-5 w-5" />
            </div>

            <div>
              <p className="font-semibold tracking-tight">GradeLens</p>
              <p className="text-[10px] uppercase tracking-[0.2em] text-zinc-500">
                OpenAI multi-agent system
              </p>
            </div>
          </a>

          <div className="hidden items-center gap-8 text-sm text-zinc-400 md:flex">
            <a href="#funcionamiento" className="transition hover:text-white">
              Funcionamiento
            </a>
            <a href="#agentes" className="transition hover:text-white">
              Agentes
            </a>
            <a href="#demo" className="transition hover:text-white">
              Vista previa
            </a>
          </div>

          <a
            href="/revision"
            className="group flex items-center gap-2 rounded-xl border border-white/10 bg-white px-4 py-2.5 text-sm font-medium text-black transition hover:bg-zinc-200"
          >
            Nueva revisión
            <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
          </a>
        </nav>
      </header>

      <section className="relative z-10 mx-auto grid max-w-7xl items-center gap-16 px-6 pb-24 pt-20 lg:grid-cols-[0.9fr_1.1fr] lg:pt-28">
        <div>
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-500/10 px-3 py-1.5 text-xs font-medium text-violet-200">
            <Sparkles className="h-3.5 w-3.5" />
            Retroalimentación académica con OpenAI
          </div>

          <h1 className="max-w-3xl text-5xl font-semibold leading-[1.02] tracking-[-0.045em] sm:text-6xl lg:text-7xl">
            Entiende qué te falta.
            <span className="block bg-gradient-to-r from-violet-400 via-fuchsia-300 to-blue-400 bg-clip-text text-transparent">
              Corrige antes de entregar.
            </span>
          </h1>

          <p className="mt-7 max-w-xl text-lg leading-8 text-zinc-400">
            GradeLens utiliza agentes especializados de OpenAI para interpretar
            la rúbrica, revisar evidencias y explicarte claramente qué debes
            mejorar.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <a
              href="/revision"
              className="group flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-3.5 text-sm font-semibold shadow-xl shadow-violet-950/40 transition hover:-translate-y-0.5"
            >
              <Upload className="h-4 w-4" />
              Revisar mi trabajo
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </a>

            <a
              href="#funcionamiento"
              className="flex items-center justify-center rounded-xl border border-white/10 bg-white/5 px-6 py-3.5 text-sm font-medium text-zinc-200 transition hover:bg-white/10"
            >
              Ver cómo funciona
            </a>
          </div>

          <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-sm text-zinc-500">
            <span className="flex items-center gap-2">
              <Check className="h-4 w-4 text-emerald-400" />
              Explicaciones claras
            </span>
            <span className="flex items-center gap-2">
              <Check className="h-4 w-4 text-emerald-400" />
              Evidencia verificable
            </span>
            <span className="flex items-center gap-2">
              <Check className="h-4 w-4 text-emerald-400" />
              Plan personalizado
            </span>
          </div>
        </div>

        <div id="demo" className="relative">
          <div className="absolute -inset-5 rounded-[40px] bg-gradient-to-r from-violet-600/20 to-blue-600/10 blur-2xl" />

          <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[#0d0d12]/95 shadow-2xl shadow-black/50">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <div>
                <p className="text-sm font-medium">Informe de preparación</p>
                <p className="mt-1 text-xs text-zinc-500">
                  Taller de seguridad informática
                </p>
              </div>

              <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-300">
                Análisis activo
              </span>
            </div>

            <div className="grid gap-4 p-5 sm:grid-cols-[0.8fr_1.2fr]">
              <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-5">
                <p className="text-xs font-medium uppercase tracking-[0.18em] text-zinc-500">
                  Preparación académica
                </p>

                <div className="mt-5 flex items-end gap-2">
                  <span className="text-5xl font-semibold tracking-tight">
                    82
                  </span>
                  <span className="pb-1 text-xl text-zinc-500">%</span>
                </div>

                <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full w-[82%] rounded-full bg-gradient-to-r from-violet-500 to-blue-500" />
                </div>

                <div className="mt-5 rounded-xl border border-amber-400/15 bg-amber-400/[0.07] p-3">
                  <p className="text-xs font-medium text-amber-300">
                    Riesgo medio
                  </p>
                  <p className="mt-1 text-xs leading-5 text-zinc-400">
                    Puedes mejorar la entrega corrigiendo dos criterios
                    prioritarios.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {criteria.map((criterion) => (
                  <div
                    key={criterion.title}
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.025] p-3.5"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`h-2.5 w-2.5 rounded-full ${
                          criterion.type === "success"
                            ? "bg-emerald-400"
                            : criterion.type === "warning"
                              ? "bg-amber-400"
                              : "bg-rose-400"
                        }`}
                      />
                      <span className="text-sm text-zinc-200">
                        {criterion.title}
                      </span>
                    </div>

                    <span
                      className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
                        criterion.type === "success"
                          ? "bg-emerald-400/10 text-emerald-300"
                          : criterion.type === "warning"
                            ? "bg-amber-400/10 text-amber-300"
                            : "bg-rose-400/10 text-rose-300"
                      }`}
                    >
                      {criterion.state}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-white/10 bg-black/20 px-5 py-4">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-500/10 text-violet-300">
                  <BrainCircuit className="h-4 w-4" />
                </div>

                <div>
                  <p className="text-xs font-medium text-violet-300">
                    Recomendación del Mentor Agent
                  </p>
                  <p className="mt-1 text-xs leading-5 text-zinc-400">
                    Añade una captura donde se observe el resultado del comando
                    y explica debajo qué demuestra esa evidencia.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        id="funcionamiento"
        className="relative z-10 border-y border-white/10 bg-white/[0.018]"
      >
        <div className="mx-auto max-w-7xl px-6 py-20">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-violet-400">
              Un proceso completo
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
              No solo detecta errores. Te ayuda a entenderlos.
            </h2>
            <p className="mt-4 leading-7 text-zinc-400">
              Cada agente tiene una responsabilidad específica y entrega su
              resultado al siguiente agente.
            </p>
          </div>

          <div
            id="agentes"
            className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-4"
          >
            {agents.map((agent, index) => {
              const Icon = agent.icon;

              return (
                <article
                  key={agent.name}
                  className="group rounded-2xl border border-white/10 bg-[#0d0d12] p-5 transition duration-300 hover:-translate-y-1 hover:border-violet-400/30"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-violet-400/20 bg-violet-500/10 text-violet-300">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-mono text-xs text-zinc-600">
                      0{index + 1}
                    </span>
                  </div>

                  <h3 className="mt-5 font-medium">{agent.name}</h3>
                  <p className="mt-2 min-h-16 text-sm leading-6 text-zinc-500">
                    {agent.description}
                  </p>

                  <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-violet-500 to-blue-500"
                      style={{ width: agent.progress }}
                    />
                  </div>

                  <p className="mt-3 text-xs text-zinc-500">{agent.status}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="relative z-10 mx-auto max-w-5xl px-6 py-24">
        <div className="overflow-hidden rounded-[28px] border border-white/10 bg-gradient-to-br from-violet-600/20 via-[#101014] to-blue-600/10 p-8 text-center sm:p-14">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/10">
            <ShieldCheck className="h-6 w-6 text-violet-200" />
          </div>

          <h2 className="mx-auto mt-6 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
            Descubre hoy los errores que podrían costarte puntos mañana.
          </h2>

          <p className="mx-auto mt-4 max-w-xl leading-7 text-zinc-400">
            Sube la rúbrica y tu trabajo. GradeLens convertirá cada observación
            en una acción clara de mejora.
          </p>

          <a
            href="/revision"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-black transition hover:bg-zinc-200"
          >
            Comenzar revisión
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>
      </section>

      <footer className="relative z-10 border-t border-white/10 px-6 py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 text-xs text-zinc-600 sm:flex-row">
          <p>© 2026 GradeLens</p>
          <p>Construido con OpenAI para el Buildathon.</p>
        </div>
      </footer>
    </main>
  );
}