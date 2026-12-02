import type { UserRole } from "~/types"

export function isInternalRole(role: UserRole): boolean {
  return role === "admin" || role === "operator"
}

export function dashboardPathForRole(role: UserRole): string {
  return isInternalRole(role) ? "/admin" : "/conta"
}

export function dashboardLabelForRole(role: UserRole): string {
  return isInternalRole(role) ? "Painel de administração" : "A minha conta"
}

function matchesPath(path: string, prefix: string): boolean {
  return (
    path === prefix ||
    path.startsWith(`${prefix}/`) ||
    path.startsWith(`${prefix}?`) ||
    path.startsWith(`${prefix}#`)
  )
}

/**
 * Indica se um caminho interno pode ser usado como destino após autenticação.
 * Rotas públicas são acessíveis a qualquer papel; /conta e /checkout são
 * exclusivas de clientes e /admin é exclusiva de contas internas.
 */
export function canRoleAccessPath(role: UserRole, path: string): boolean {
  if (matchesPath(path, "/admin")) return isInternalRole(role)
  if (matchesPath(path, "/conta") || matchesPath(path, "/checkout")) {
    return role === "customer"
  }
  return true
}

export const ROLE_LABELS: Record<UserRole, string> = {
  customer: "Cliente",
  admin: "Administrador",
  operator: "Operador",
}
