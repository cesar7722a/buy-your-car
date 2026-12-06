import { withLatency } from "./latency.server"
import { getDemoStore } from "./store.server"
import type { InternalUserCreateInput, ProfileUpdateInput } from "~/schemas"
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

export async function updateProfile(
  id: string,
  changes: ProfileUpdateInput
): Promise<SessionUser | null> {
  return updateUser(id, changes)
}

/**
 * Alteração simulada de palavra-passe. Confirma a palavra-passe actual antes
 * de guardar a nova. Substituir por hash seguro numa fase com base de dados.
 */
export async function changePassword(
  id: string,
  currentPassword: string,
  newPassword: string
): Promise<boolean> {
  return withLatency(() => {
    const user = getDemoStore().users.find((candidate) => candidate.id === id)
    if (!user || user.demoPassword !== currentPassword) return false
    user.demoPassword = newPassword
    return true
  })
}

export async function createInternalUser(
  input: InternalUserCreateInput
): Promise<SessionUser> {
  return withLatency(() => {
    const store = getDemoStore()
    const email = input.email.toLocaleLowerCase("pt-AO")
    if (findUserRecord(email)) {
      throw new Error("Já existe uma conta com este email.")
    }

    const record: User = {
      ...input,
      email,
      id: `usr-${crypto.randomUUID()}`,
      active: true,
      emailVerified: true,
      createdAt: new Date().toISOString(),
    }
    store.users.push(record)
    return toSessionUser(record)
  })
}

export async function updateUserRole(
  id: string,
  role: UserRole
): Promise<SessionUser> {
  return withLatency(() => {
    const user = getDemoStore().users.find((candidate) => candidate.id === id)
    if (!user) throw new Error("Utilizador não encontrado.")
    user.role = role
    return toSessionUser(user)
  })
}

export async function setUserActive(
  id: string,
  active: boolean
): Promise<SessionUser> {
  return withLatency(() => {
    const user = getDemoStore().users.find((candidate) => candidate.id === id)
    if (!user) throw new Error("Utilizador não encontrado.")
    user.active = active
    return toSessionUser(user)
  })
}
