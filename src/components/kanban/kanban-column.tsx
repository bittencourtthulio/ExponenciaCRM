"use client";

import { useDroppable } from "@dnd-kit/core";
import type { Lead } from "@/types";
import { LeadCard } from "./lead-card";

interface KanbanColumnProps {
  stage: string;
  label: string;
  leads: Lead[];
  onCardClick: (lead: Lead) => void;
}

export function KanbanColumn({ stage, label, leads, onCardClick }: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: stage });

  return (
    <div
      className="flex h-full w-72 flex-shrink-0 flex-col rounded-lg bg-gray-100"
      data-stage={stage}
    >
      <div className="border-b border-gray-200 px-3 py-2">
        <h3 className="text-sm font-semibold text-gray-700">{label}</h3>
        <span className="text-xs text-gray-400">
          {leads.length} lead{leads.length !== 1 ? "s" : ""}
        </span>
      </div>

      <div
        ref={setNodeRef}
        className={`flex flex-1 flex-col gap-2 overflow-y-auto p-2 transition-colors ${isOver ? "bg-blue-50" : ""}`}
      >
        {leads.map((lead) => (
          <LeadCard key={lead.id} lead={lead} onCardClick={onCardClick} />
        ))}
      </div>
    </div>
  );
}
