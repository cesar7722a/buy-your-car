import { createCookieSessionStorage, redirect } from "react-router"
import { dashboardPathForRole } from "~/lib/auth"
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
    value.startsWith("/\\")
  ) {
    return fallback
  }

  return value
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
      statusText: "Sem permissão",
    })
  }

  return user
}

export function redirectToDashboard(user: SessionUser): string {
  return dashboardPathForRole(user.role)
}
