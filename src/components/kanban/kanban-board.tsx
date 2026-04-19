"use client";

import { useState } from "react";
import { DndContext, DragEndEvent, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import type { Lead } from "@/types";
import { PIPELINE_STAGES, PIPELINE_STAGE_LABELS } from "@/constants/pipeline";
import { KanbanColumn } from "./kanban-column";
import { LeadModal } from "./lead-modal";

interface KanbanBoardProps {
  leads: Lead[];
  onMove?: (leadId: string, targetStage: string) => void;
}

export function KanbanBoard({ leads, onMove }: KanbanBoardProps) {
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  const leadsByStage = PIPELINE_STAGES.map((stage) => ({
    stage,
    leads: leads.filter((lead) => lead.stage === stage),
  }));

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || !onMove) return;

    const leadId = active.id as string;
    const targetStage = over.id as string;
    const lead = leads.find((l) => l.id === leadId);

    if (lead && lead.stage !== targetStage) {
      onMove(leadId, targetStage);
    }
  }

  return (
    <>
      <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
        <div className="flex h-full gap-4 overflow-x-auto pb-4">
          {leadsByStage.map(({ stage, leads: stageLeads }) => (
            <KanbanColumn
              key={stage}
              stage={stage}
              label={PIPELINE_STAGE_LABELS[stage]}
              leads={stageLeads}
              onCardClick={setSelectedLead}
            />
          ))}
        </div>
      </DndContext>

      {selectedLead && (
        <LeadModal
          lead={selectedLead}
          onClose={() => setSelectedLead(null)}
        />
      )}
    </>
  );
}
