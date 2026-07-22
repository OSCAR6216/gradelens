export type CriterionStatus = "completed" | "partial" | "missing";

export type CriterionResult = {
  id: number;
  title: string;
  status: CriterionStatus;
  evidence: string;
  recommendation: string;
};

export type ImprovementStep = {
  id: number;
  title: string;
  description: string;
};

export type AgentResult = {
  name: string;
  result: string;
  color: "violet" | "blue" | "emerald" | "amber";
};

export type AnalysisResult = {
  score: number;
  level: string;
  summary: string;
  mainRecommendation: {
    title: string;
    description: string;
    action: string;
    priority: "high" | "medium" | "low";
  };
  criteria: CriterionResult[];
  improvementPlan: ImprovementStep[];
  agents: AgentResult[];
};

export const mockAnalysis: AnalysisResult = {
  score: 89,

  level: "Excelente",

  summary:
    "La entrega cumple la mayoría de los criterios encontrados en la rúbrica. Se identificaron algunos aspectos que pueden mejorarse antes de realizar la entrega final.",

  mainRecommendation: {
    title: "Revisa el criterio con menor cumplimiento",
    description:
      "Se detectó un requisito que no está completamente desarrollado. La recomendación depende únicamente de lo solicitado en la rúbrica de esta actividad.",
    action:
      "Revisa el criterio marcado como faltante y agrega solamente la información solicitada.",
    priority: "high",
  },

  criteria: [
    {
      id: 1,
      title: "Desarrolla correctamente el tema principal",
      status: "completed",
      evidence:
        "La entrega presenta información suficiente y relacionada con el tema solicitado.",
      recommendation: "No requiere cambios importantes.",
    },
    {
      id: 2,
      title: "Organiza la información de forma clara",
      status: "completed",
      evidence:
        "El contenido presenta una estructura comprensible y mantiene un orden lógico.",
      recommendation:
        "Se puede mejorar ligeramente la separación entre algunos apartados.",
    },
    {
      id: 3,
      title: "Cumple con los requisitos específicos de la rúbrica",
      status: "partial",
      evidence:
        "La mayoría de los requisitos están presentes, pero uno de ellos podría desarrollarse mejor.",
      recommendation:
        "Amplía únicamente el apartado relacionado con este criterio.",
    },
    {
      id: 4,
      title: "Incluye todos los elementos solicitados",
      status: "missing",
      evidence:
        "No se encontró contenido suficiente para confirmar el cumplimiento total de este requisito.",
      recommendation:
        "Agrega el elemento solicitado según las instrucciones de la rúbrica.",
    },
  ],

  improvementPlan: [
    {
      id: 1,
      title: "Revisar los criterios incompletos",
      description:
        "Identifica los requisitos marcados como parciales o faltantes.",
    },
    {
      id: 2,
      title: "Aplicar las recomendaciones",
      description:
        "Realiza únicamente los cambios relacionados con los criterios de la rúbrica.",
    },
    {
      id: 3,
      title: "Verificar la entrega final",
      description:
        "Comprueba nuevamente el cumplimiento antes de entregar el trabajo.",
    },
  ],

  agents: [
    {
      name: "Rubric Agent",
      result: "Identificó los criterios definidos en la rúbrica.",
      color: "violet",
    },
    {
      name: "Evidence Agent",
      result: "Comparó cada criterio con el contenido de la entrega.",
      color: "blue",
    },
    {
      name: "Mentor Agent",
      result: "Generó recomendaciones específicas para cada criterio.",
      color: "emerald",
    },
    {
      name: "Planner Agent",
      result: "Organizó un plan de mejora según la prioridad.",
      color: "amber",
    },
  ],
};