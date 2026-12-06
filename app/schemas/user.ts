import { z } from "zod"
import { angolanPhoneSchema } from "./engagement"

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

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(3, "Introduza o nome completo."),
  phone: angolanPhoneSchema,
  nif: z
    .string()
    .trim()
    .regex(/^\d{9}$/, "O NIF deve ter exactamente 9 dígitos."),
  province: z.string().trim().min(2, "Seleccione a província."),
  address: z.string().trim().min(5, "Introduza a morada."),
})

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Introduza a palavra-passe actual."),
    newPassword: z
      .string()
      .min(8, "A nova palavra-passe deve ter pelo menos 8 caracteres."),
    confirmPassword: z.string().min(8, "Confirme a nova palavra-passe."),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "As palavras-passe não coincidem.",
    path: ["confirmPassword"],
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    message: "A nova palavra-passe deve ser diferente da actual.",
    path: ["newPassword"],
  })

export type UserInput = z.infer<typeof userSchema>
export type SessionUserInput = z.infer<typeof sessionUserSchema>
export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>

export const internalUserCreateSchema = z.object({
  name: z.string().trim().min(3, "Introduza o nome completo."),
  email: z.string().trim().email("Email inválido."),
  phone: angolanPhoneSchema,
  nif: z
    .string()
    .trim()
    .regex(/^\d{9}$/, "O NIF deve ter exactamente 9 dígitos."),
  province: z.string().trim().min(2, "Seleccione a província."),
  address: z.string().trim().min(5, "Introduza a morada."),
  role: z.enum(["admin", "operator"]),
  demoPassword: z
    .string()
    .min(8, "A palavra-passe deve ter pelo menos 8 caracteres."),
})

export type InternalUserCreateInput = z.infer<typeof internalUserCreateSchema>
