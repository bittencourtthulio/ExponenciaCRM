import { PIPELINE_STAGES, PIPELINE_STAGE_LABELS } from "@/constants/pipeline";
import { ROLES } from "@/constants/roles";

describe("PIPELINE_STAGES", () => {
  test("contains exactly 7 stages in the correct order", () => {
    expect(PIPELINE_STAGES).toHaveLength(7);
    expect(PIPELINE_STAGES).toEqual([
      "NOVO_LEAD",
      "QUALIFICACAO",
      "REUNIAO_AGENDADA",
      "PROPOSTA_ENVIADA",
      "NEGOCIACAO",
      "FECHADO_GANHO",
      "FECHADO_PERDIDO",
    ]);
  });

  test("has no duplicate stages", () => {
    const unique = new Set(PIPELINE_STAGES);
    expect(unique.size).toBe(PIPELINE_STAGES.length);
  });
});

describe("PIPELINE_STAGE_LABELS", () => {
  const expectedLabels: Record<string, string> = {
    NOVO_LEAD: "Novo Lead",
    QUALIFICACAO: "Qualificação",
    REUNIAO_AGENDADA: "Reunião Agendada",
    PROPOSTA_ENVIADA: "Proposta Enviada",
    NEGOCIACAO: "Negociação",
    FECHADO_GANHO: "Fechado (Ganho)",
    FECHADO_PERDIDO: "Fechado (Perdido)",
  };

  test("maps all 7 stages to readable labels", () => {
    for (const [stage, label] of Object.entries(expectedLabels)) {
      expect(PIPELINE_STAGE_LABELS[stage as keyof typeof PIPELINE_STAGE_LABELS]).toBe(label);
    }
  });

  test("has exactly the same keys as PIPELINE_STAGES", () => {
    const labelKeys = Object.keys(PIPELINE_STAGE_LABELS);
    expect(labelKeys.sort()).toEqual([...PIPELINE_STAGES].sort());
  });
});

describe("ROLES", () => {
  test("contains DONO, GESTOR, VENDEDOR", () => {
    expect(ROLES).toHaveProperty("DONO");
    expect(ROLES).toHaveProperty("GESTOR");
    expect(ROLES).toHaveProperty("VENDEDOR");
  });

  test("values match enum names as strings", () => {
    expect(ROLES.DONO).toBe("DONO");
    expect(ROLES.GESTOR).toBe("GESTOR");
    expect(ROLES.VENDEDOR).toBe("VENDEDOR");
  });

  test("has exactly 3 roles", () => {
    expect(Object.keys(ROLES)).toHaveLength(3);
  });
});
