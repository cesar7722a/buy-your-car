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
      .regex(
        /^(\+?244[\s-]?)?9\d{2}[\s-]?\d{3}[\s-]?\d{3}$/,
        "Introduza um telemóvel angolano válido."
      ),
    nif: z
      .string()
      .trim()
      .regex(/^\d{9}$/, "O NIF deve ter exactamente 9 dígitos."),
    province: z.string().trim().min(2, "Seleccione a província."),
    address: z.string().trim().min(5, "Introduza a morada."),
    password: z
      .string()
      .min(8, "A palavra-passe deve ter pelo menos 8 caracteres."),
    confirmPassword: z.string().min(8, "Confirme a palavra-passe."),
    acceptTerms: z.boolean().refine((value) => value, {
      message: "Aceite os termos e a política de privacidade.",
    }),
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
