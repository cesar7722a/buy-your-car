import { createCookieSessionStorage, redirect } from "react-router"
import {
  canRoleAccessPath,
  dashboardPathForRole,
} from "~/lib/auth"
import type { SessionUser, UserRole } from "~/types"
import { getUserById } from "./users.server"

type SessionData = {
  userId: string
}

type SessionFlashData = {
  error: string
}

const SESSION_SECRET =
  process.env.SESSION_SECRET ?? "hyundai-angola-demo-session-secret"

const { getSession, commitSession, destroySession } =
  createCookieSessionStorage<SessionData, SessionFlashData>({
    cookie: {
      name: "__hyundai_session",
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 7,
      secrets: [SESSION_SECRET],
    },
  })

export { getSession, commitSession, destroySession }

export function safeRedirectTo(value: unknown, fallback = "/conta"): string {
  if (
    typeof value !== "string" ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.startsWith("/\\") ||
    value.includes("\n") ||
    value.includes("\r")
  ) {
    return fallback
  }

  return value
}

/**
 * Lê redirectTo do URL do pedido e só o devolve se for um caminho interno
 * válido e acessível ao papel do utilizador autenticado.
 */
export function getSafeRedirect(
  request: Request,
  user: SessionUser,
  requestedRedirect?: unknown
): string {
  const fallback = dashboardPathForRole(user.role)
  const redirectTo =
    requestedRedirect ??
    new URL(request.url).searchParams.get("redirectTo")
  const path = safeRedirectTo(redirectTo, fallback)

  return canRoleAccessPath(user.role, path) ? path : fallback
}

export async function getUser(request: Request): Promise<SessionUser | null> {
  const session = await getSession(request.headers.get("Cookie"))
  const userId = session.get("userId")
  if (!userId) return null

  return getUserById(userId)
}

export async function requireUser(request: Request): Promise<SessionUser> {
  const user = await getUser(request)
  if (user) return user

  const url = new URL(request.url)
  const redirectTo = `${url.pathname}${url.search}`
  throw redirect(`/entrar?redirectTo=${encodeURIComponent(redirectTo)}`)
}

export async function requireRole(
  request: Request,
  roles: readonly UserRole[]
): Promise<SessionUser> {
  const user = await requireUser(request)

  if (!roles.includes(user.role)) {
    throw new Response("Sem permissão", {
      status: 403,
      statusText: "Não tem permissão para aceder a esta área.",
    })
  }

  return user
}

export async function requireCustomer(request: Request): Promise<SessionUser> {
  const user = await requireUser(request)

  if (user.role !== "customer") {
    throw new Response("As contas internas não podem fazer compras.", {
      status: 403,
      statusText:
        "As contas internas não podem fazer compras. Use uma conta de cliente.",
    })
  }

  return user
}

/**
 * Garante sessão de cliente nas páginas de /conta. Contas internas são
 * encaminhadas para o painel de administração.
 */
export async function requireCustomerArea(
  request: Request
): Promise<SessionUser> {
  const user = await requireUser(request)
  if (user.role !== "customer") {
    throw redirect(dashboardPathForRole(user.role))
  }
  return user
}

export function redirectToDashboard(user: SessionUser): string {
  return dashboardPathForRole(user.role)
}
