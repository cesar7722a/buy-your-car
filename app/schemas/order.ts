import { z } from "zod"
import { angolanPhoneSchema } from "./engagement"

const MAX_PROOF_SIZE_BYTES = 5 * 1024 * 1024

export const PROOF_MIME_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
] as const

export const CHECKOUT_CONFIGURATION_SCHEMA = z.object({
  versionId: z.string().min(1, "Seleccione uma versão."),
  colorId: z.string().min(1, "Seleccione uma cor."),
  dealershipId: z.string().min(1, "Seleccione um concessionário."),
  accessoryIds: z.array(z.string()).default([]),
})

export const CHECKOUT_BUYER_SCHEMA = z.object({
  customerName: z.string().trim().min(3, "Introduza o nome completo."),
  customerEmail: z.string().trim().email("Introduza um email válido."),
  customerPhone: angolanPhoneSchema,
  customerNif: z
    .string()
    .trim()
    .regex(/^\d{9}$/, "O NIF deve ter exactamente 9 dígitos."),
  customerBi: z
    .string()
    .trim()
    .regex(
      /^\d{9}[A-Za-z]{2}\d{3}$/,
      "Introduza um BI válido com 9 dígitos, 2 letras e 3 dígitos."
    ),
})

export const CHECKOUT_CONFIRMATION_SCHEMA = z.object({
  acceptTerms: z.literal(true, {
    message: "Confirme que aceita os termos e condições.",
  }),
})

export const createOrderSchema = CHECKOUT_CONFIGURATION_SCHEMA.extend({
  carId: z.string().min(1, "Seleccione um veículo."),
}).and(CHECKOUT_BUYER_SCHEMA)

export const submitProofSchema = z.object({
  fileName: z.string().trim().min(1, "Seleccione o ficheiro do comprovativo."),
  fileUrl: z.string().min(1, "O ficheiro não foi processado."),
  mimeType: z.enum(PROOF_MIME_TYPES, {
    message: "Use um ficheiro PDF, JPG ou PNG.",
  }),
  sizeBytes: z
    .number()
    .positive("O ficheiro está vazio.")
    .max(MAX_PROOF_SIZE_BYTES, "O ficheiro não pode exceder 5 MB."),
  notes: z.string().trim().max(500).optional(),
})

export const updateOrderStatusSchema = z.object({
  status: z.enum([
    "created",
    "awaiting_payment",
    "proof_submitted",
    "payment_confirmed",
    "ready_for_delivery",
    "completed",
    "rejected",
    "cancelled",
  ]),
  note: z.string().trim().min(3, "Indique uma nota de acompanhamento."),
})

export type CheckoutConfigurationInput = z.infer<
  typeof CHECKOUT_CONFIGURATION_SCHEMA
>
export type CheckoutBuyerInput = z.infer<typeof CHECKOUT_BUYER_SCHEMA>
export type CheckoutConfirmationInput = z.infer<
  typeof CHECKOUT_CONFIRMATION_SCHEMA
>
export type CreateOrderInput = z.infer<typeof createOrderSchema>
export type SubmitProofInput = z.infer<typeof submitProofSchema>
export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>
