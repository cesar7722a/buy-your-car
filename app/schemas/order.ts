import { z } from "zod"

export const createOrderSchema = z.object({
  carId: z.string().min(1, "Seleccione um veículo."),
  versionId: z.string().min(1, "Seleccione uma versão."),
  colorId: z.string().min(1, "Seleccione uma cor."),
  dealershipId: z.string().min(1, "Seleccione um concessionário."),
  accessoryIds: z.array(z.string()).default([]),
  customerName: z.string().trim().min(3, "Introduza o nome completo."),
  customerEmail: z.string().trim().email("Introduza um email válido."),
  customerPhone: z.string().trim().min(9, "Introduza o telemóvel."),
  customerNif: z.string().trim().min(9, "Introduza o NIF."),
})

export const submitProofSchema = z.object({
  fileName: z.string().trim().min(1, "Seleccione o ficheiro do comprovativo."),
  bankName: z.string().trim().min(2, "Indique o banco de origem."),
  transferReference: z.string().trim().min(4, "Introduza a referência da transferência."),
  amountAoa: z.number().positive("O valor deve ser superior a zero."),
  notes: z.string().trim().max(500).optional(),
})

export const updateOrderStatusSchema = z.object({
  status: z.enum([
    "pending",
    "awaiting_payment",
    "payment_received",
    "processing",
    "ready",
    "delivered",
    "cancelled",
  ]),
  note: z.string().trim().min(3, "Indique uma nota de acompanhamento."),
})

export type CreateOrderInput = z.infer<typeof createOrderSchema>
export type SubmitProofInput = z.infer<typeof submitProofSchema>
export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>
