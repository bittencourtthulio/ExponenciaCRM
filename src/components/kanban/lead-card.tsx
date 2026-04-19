"use client";

import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import type { Lead } from "@/types";

interface LeadCardProps {
  lead: Lead;
  onCardClick: (lead: Lead) => void;
}

function formatBRL(value: number): string {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export function LeadCard({ lead, onCardClick }: LeadCardProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({ id: lead.id });

  const style = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.4 : undefined,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      onClick={() => { if (!isDragging) onCardClick(lead); }}
      className="cursor-grab rounded-lg border border-gray-200 bg-white p-3 shadow-sm active:cursor-grabbing"
    >
      <p className="font-semibold text-gray-900">{lead.name}</p>

      {lead.company && (
        <p className="mt-0.5 text-sm text-gray-500">{lead.company}</p>
      )}

      <p className="mt-1 text-sm font-medium text-green-700">
        {formatBRL(lead.estimatedValue)}
      </p>

      {lead.saasPlan && (
        <p className="mt-0.5 text-sm text-gray-500">{lead.saasPlan}</p>
      )}
    </div>
  );
}
