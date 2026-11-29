import { z } from "zod"

export const testDriveSchema = z.object({
  carId: z.string().min(1, "Seleccione um veículo."),
  dealershipId: z.string().min(1, "Seleccione um concessionário."),
  customerName: z.string().trim().min(3, "Introduza o seu nome completo."),
  customerEmail: z.string().trim().email("Introduza um email válido."),
  customerPhone: z.string().trim().min(9, "Introduza um número de telemóvel válido."),
  preferredDate: z.string().min(1, "Seleccione a data pretendida."),
  preferredSlot: z.enum(["Manhã (09h–12h)", "Tarde (14h–17h)"]),
  notes: z.string().trim().max(500).optional(),
})

export const contactMessageSchema = z.object({
  name: z.string().trim().min(3, "Introduza o seu nome."),
  email: z.string().trim().email("Introduza um email válido."),
  phone: z.string().trim().min(9, "Introduza um número de telemóvel válido."),
  subject: z.string().trim().min(3, "Indique o assunto."),
  message: z.string().trim().min(10, "A mensagem deve ter pelo menos 10 caracteres."),
})

export type TestDriveInput = z.infer<typeof testDriveSchema>
export type ContactMessageInput = z.infer<typeof contactMessageSchema>
