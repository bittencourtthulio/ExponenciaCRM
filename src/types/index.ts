import type { PipelineStage } from "@/constants/pipeline";
import type { Role } from "@/constants/roles";

export interface Lead {
  id: string;
  name: string;
  company: string | null;
  email: string;
  phone: string | null;
  estimatedValue: number;
  saasPlan: string | null;
  stage: PipelineStage;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthUser {
  userId: string;
  role: Role;
}

export interface VendedorPerformance {
  vendedorId: string;
  vendedorName: string;
  leadsCount: number;
  totalValue: number;
  conversionRate: number;
}

export interface Observacao {
  id: string;
  leadId: string;
  texto: string;
  autorId: string;
  createdAt: Date;
  autor: { id: string; name: string };
}

export interface MetricsData {
  funnel: Record<PipelineStage, number>;
  totalValue: number;
  conversionRate: number;
  vendedorPerformance: VendedorPerformance[];
  avgTimePerStage: Record<PipelineStage, number>;
}
