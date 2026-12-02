import { z } from "zod"
import { parseDateInput } from "~/lib/format"

/**
 * Telemóvel angolano: 9 dígitos, começado por 9. Aceita espaços, hífenes
 * e o prefixo internacional +244.
 */
export const angolanPhoneSchema = z
  .string()
  .trim()
  .transform((value) => value.replace(/[\s-]/g, "").replace(/^\+?244/, ""))
  .refine((value) => /^9\d{8}$/.test(value), {
    message: "Introduza um telemóvel angolano com 9 dígitos, começado por 9.",
  })

export const futureDateInputSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Seleccione a data pretendida.")
  .refine((value) => {
    const date = parseDateInput(value)
    if (!date) return false

    const today = new Date()
    today.setHours(0, 0, 0, 0)
    return date.getTime() >= today.getTime()
  }, "Seleccione uma data a partir de hoje.")

export const testDriveSchema = z.object({
  carId: z.string().min(1, "Seleccione um veículo."),
  dealershipId: z.string().min(1, "Seleccione um concessionário."),
  customerName: z.string().trim().min(3, "Introduza o seu nome completo."),
  customerEmail: z.string().trim().email("Introduza um email válido."),
  customerPhone: angolanPhoneSchema,
  preferredDate: futureDateInputSchema,
  preferredSlot: z.enum(["Manhã (09h–12h)", "Tarde (14h–17h)"], {
    message: "Seleccione o período pretendido.",
  }),
  notes: z.string().trim().max(500).optional(),
})

export const contactMessageSchema = z.object({
  name: z.string().trim().min(3, "Introduza o seu nome."),
  email: z.string().trim().email("Introduza um email válido."),
  phone: angolanPhoneSchema,
  subject: z.string().trim().min(3, "Indique o assunto."),
  message: z
    .string()
    .trim()
    .min(10, "A mensagem deve ter pelo menos 10 caracteres."),
})

export const serviceBookingSchema = z.object({
  customerName: z.string().trim().min(3, "Introduza o seu nome completo."),
  customerEmail: z.string().trim().email("Introduza um email válido."),
  customerPhone: angolanPhoneSchema,
  carId: z.string().min(1, "Seleccione um veículo."),
  dealershipId: z.string().min(1, "Seleccione um concessionário."),
  service: z.enum([
    "Revisão periódica",
    "Garantia",
    "Peças e acessórios",
    "Diagnóstico",
  ]),
  preferredDate: futureDateInputSchema,
  notes: z.string().trim().max(500).optional(),
})

export type TestDriveInput = z.infer<typeof testDriveSchema>
export type ContactMessageInput = z.infer<typeof contactMessageSchema>
export type ServiceBookingInput = z.infer<typeof serviceBookingSchema>
