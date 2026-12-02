import { withLatency } from "./latency.server"
import { getDemoStore } from "./store.server"
import type { SessionUser, User, UserRole } from "~/types"

function toSessionUser(user: User): SessionUser {
  const { demoPassword: _demoPassword, ...sessionUser } = user
  return sessionUser
}

function findUserRecord(email: string): User | undefined {
  return getDemoStore().users.find(
    (user) => user.email.toLocaleLowerCase("pt-AO") === email.toLocaleLowerCase("pt-AO")
  )
}

export async function listUsers(): Promise<SessionUser[]> {
  return withLatency(() => getDemoStore().users.map(toSessionUser))
}

export async function listUsersByRole(role: UserRole): Promise<SessionUser[]> {
  return withLatency(() =>
    getDemoStore()
      .users.filter((user) => user.role === role)
      .map(toSessionUser)
  )
}

export async function getUserById(id: string): Promise<SessionUser | null> {
  return withLatency(() => {
    const user = getDemoStore().users.find((candidate) => candidate.id === id)
    return user ? toSessionUser(user) : null
  })
}

export async function getUserByEmail(email: string): Promise<SessionUser | null> {
  return withLatency(() => {
    const user = findUserRecord(email)
    return user ? toSessionUser(user) : null
  })
}

/**
 * Autenticação simulada. Substituir por verificação de hash e sessão real
 * quando existir uma base de dados.
 */
export async function authenticateUser(
  email: string,
  password: string
): Promise<SessionUser | null> {
  return withLatency(() => {
    const user = findUserRecord(email)
    if (!user || !user.active || user.demoPassword !== password) return null
    return toSessionUser(user)
  })
}

export async function createUser(
  user: Omit<User, "id" | "createdAt" | "role" | "active" | "emailVerified">
): Promise<SessionUser> {
  return withLatency(() => {
    const store = getDemoStore()
    const record: User = {
      ...user,
      id: `usr-${crypto.randomUUID()}`,
      role: "customer",
      active: true,
      emailVerified: false,
      createdAt: new Date().toISOString(),
    }
    store.users.push(record)
    return toSessionUser(record)
  })
}

export async function updateUser(
  id: string,
  changes: Partial<Omit<User, "id" | "createdAt" | "demoPassword">>
): Promise<SessionUser | null> {
  return withLatency(() => {
    const user = getDemoStore().users.find((candidate) => candidate.id === id)
    if (!user) return null
    Object.assign(user, changes)
    return toSessionUser(user)
  })
}
