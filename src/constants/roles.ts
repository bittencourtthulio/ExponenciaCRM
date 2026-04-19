export const ROLES = {
  DONO: "DONO",
  GESTOR: "GESTOR",
  VENDEDOR: "VENDEDOR",
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];
