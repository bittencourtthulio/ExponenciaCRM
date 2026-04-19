/**
 * @jest-environment jsdom
 */

import "@testing-library/jest-dom";
import { render, screen, fireEvent } from "@testing-library/react";
import { KanbanBoard } from "@/components/kanban/kanban-board";
import { LeadCard } from "@/components/kanban/lead-card";
import { PIPELINE_STAGES, PIPELINE_STAGE_LABELS } from "@/constants/pipeline";
import type { Lead } from "@/types";

const baseLead: Lead = {
  id: "lead-1",
  name: "Maria Silva",
  company: "Tech Corp",
  email: "maria@techcorp.com",
  phone: "(11) 99999-0000",
  estimatedValue: 15000,
  saasPlan: "Enterprise",
  stage: "NOVO_LEAD",
  userId: "user-1",
  createdAt: new Date("2025-01-01"),
  updatedAt: new Date("2025-01-02"),
};

const leads: Lead[] = [
  { ...baseLead, id: "lead-1", name: "Maria Silva", company: "Tech Corp", stage: "NOVO_LEAD", estimatedValue: 15000 },
  { ...baseLead, id: "lead-2", name: "João Souza", company: "Dev Inc", stage: "QUALIFICACAO", estimatedValue: 8000 },
  { ...baseLead, id: "lead-3", name: "Ana Lima", company: null, stage: "NOVO_LEAD", estimatedValue: 5000 },
  { ...baseLead, id: "lead-4", name: "Pedro Santos", company: "SaaS Ltda", stage: "PROPOSTA_ENVIADA", estimatedValue: 25000 },
];

describe("KanbanBoard", () => {
  test("renders 7 columns corresponding to PIPELINE_STAGES", () => {
    render(<KanbanBoard leads={leads} />);

    PIPELINE_STAGES.forEach((stage) => {
      expect(screen.getByText(PIPELINE_STAGE_LABELS[stage])).toBeInTheDocument();
    });
  });

  test("distributes leads into correct columns", () => {
    render(<KanbanBoard leads={leads} />);

    expect(screen.getByText("Maria Silva")).toBeInTheDocument();
    expect(screen.getByText("Ana Lima")).toBeInTheDocument();
    expect(screen.getByText("João Souza")).toBeInTheDocument();
    expect(screen.getByText("Pedro Santos")).toBeInTheDocument();
  });
});

describe("LeadCard", () => {
  const noop = jest.fn();

  test("renders lead name and company", () => {
    render(<LeadCard lead={baseLead} onCardClick={noop} />);

    expect(screen.getByText("Maria Silva")).toBeInTheDocument();
    expect(screen.getByText("Tech Corp")).toBeInTheDocument();
  });

  test("renders estimated value formatted as BRL", () => {
    render(<LeadCard lead={baseLead} onCardClick={noop} />);

    expect(screen.getByText("R$ 15.000,00")).toBeInTheDocument();
  });

  test("renders saasPlan when present", () => {
    render(<LeadCard lead={baseLead} onCardClick={noop} />);

    expect(screen.getByText("Enterprise")).toBeInTheDocument();
  });

  test("does not render company line when company is null", () => {
    const leadNoCompany = { ...baseLead, company: null };
    render(<LeadCard lead={leadNoCompany} onCardClick={noop} />);

    expect(screen.queryByText("Tech Corp")).toBeNull();
  });

  test("calls onCardClick when card is clicked", () => {
    const onClick = jest.fn();
    render(<LeadCard lead={baseLead} onCardClick={onClick} />);

    fireEvent.click(screen.getByText("Maria Silva"));
    expect(onClick).toHaveBeenCalledWith(baseLead);
  });
});
