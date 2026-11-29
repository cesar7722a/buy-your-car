export type UserRole = "customer" | "admin" | "operator"

export interface User {
  id: string
  name: string
  email: string
  phone: string
  nif: string
  province: string
  address: string
  role: UserRole
  emailVerified: boolean
  active: boolean
  /** Apenas para simulação local. Substituir por hash real na base de dados. */
  demoPassword: string
  createdAt: string
}

export type SessionUser = Omit<User, "demoPassword">
