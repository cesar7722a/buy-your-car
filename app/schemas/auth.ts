import { z } from "zod"

export const loginSchema = z.object({
  email: z.string().trim().email("Introduza um endereço de email válido."),
  password: z.string().min(6, "A palavra-passe deve ter pelo menos 6 caracteres."),
  redirectTo: z.string().optional(),
})

export const registerSchema = z
  .object({
    name: z.string().trim().min(3, "Introduza o seu nome completo."),
    email: z.string().trim().email("Introduza um endereço de email válido."),
    phone: z
      .string()
      .trim()
      .min(9, "Introduza um número de telemóvel válido.")
      .max(20, "Número de telemóvel inválido."),
    nif: z
      .string()
      .trim()
      .min(9, "O NIF deve ter pelo menos 9 caracteres.")
      .max(20, "NIF inválido."),
    province: z.string().trim().min(2, "Seleccione a província."),
    address: z.string().trim().min(5, "Introduza a morada."),
    password: z
      .string()
      .min(8, "A palavra-passe deve ter pelo menos 8 caracteres."),
    confirmPassword: z.string().min(8, "Confirme a palavra-passe."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "As palavras-passe não coincidem.",
    path: ["confirmPassword"],
  })

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Introduza um endereço de email válido."),
})

export const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, "A nova palavra-passe deve ter pelo menos 8 caracteres."),
    confirmPassword: z.string().min(8, "Confirme a palavra-passe."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "As palavras-passe não coincidem.",
    path: ["confirmPassword"],
  })

export type LoginInput = z.infer<typeof loginSchema>
export type RegisterInput = z.infer<typeof registerSchema>
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>
