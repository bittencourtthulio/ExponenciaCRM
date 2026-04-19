export const PIPELINE_STAGES = [
  "NOVO_LEAD",
  "QUALIFICACAO",
  "REUNIAO_AGENDADA",
  "PROPOSTA_ENVIADA",
  "NEGOCIACAO",
  "FECHADO_GANHO",
  "FECHADO_PERDIDO",
] as const;

export type PipelineStage = (typeof PIPELINE_STAGES)[number];

export const PIPELINE_STAGE_LABELS: Record<PipelineStage, string> = {
  NOVO_LEAD: "Novo Lead",
  QUALIFICACAO: "Qualificação",
  REUNIAO_AGENDADA: "Reunião Agendada",
  PROPOSTA_ENVIADA: "Proposta Enviada",
  NEGOCIACAO: "Negociação",
  FECHADO_GANHO: "Fechado (Ganho)",
  FECHADO_PERDIDO: "Fechado (Perdido)",
};
