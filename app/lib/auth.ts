import type { UserRole } from "~/types"

export function dashboardPathForRole(role: UserRole): string {
  return role === "admin" || role === "operator" ? "/admin" : "/conta"
}

export const ROLE_LABELS: Record<UserRole, string> = {
  customer: "Cliente",
  admin: "Administrador",
  operator: "Operador",
}
