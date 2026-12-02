import { z } from "zod"

export const userRoleSchema = z.enum(["customer", "admin", "operator"])

export const userSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(3, "Nome obrigatório."),
  email: z.string().trim().email("Email inválido."),
  phone: z.string().trim().min(9, "Telemóvel obrigatório."),
  nif: z.string().trim().min(9, "NIF obrigatório."),
  province: z.string().trim().min(2, "Província obrigatória."),
  address: z.string().trim().min(5, "Morada obrigatória."),
  role: userRoleSchema,
  emailVerified: z.boolean(),
  active: z.boolean(),
  demoPassword: z.string().min(8),
  createdAt: z.string().datetime(),
})

export const sessionUserSchema = userSchema.omit({ demoPassword: true })

export type UserInput = z.infer<typeof userSchema>
export type SessionUserInput = z.infer<typeof sessionUserSchema>
