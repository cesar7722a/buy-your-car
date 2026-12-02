import { z } from "zod"

export const companyBankDetailsSchema = z.object({
  bankName: z.string().trim().min(2, "Banco obrigatório."),
  accountHolder: z.string().trim().min(2, "Titular obrigatório."),
  iban: z.string().trim().min(5, "IBAN obrigatório."),
  swift: z.string().trim().min(3, "SWIFT obrigatório."),
  notice: z.string().trim().min(10, "Aviso obrigatório."),
})

export const appSettingsSchema = z.object({
  companyName: z.string().trim().min(2),
  supportPhone: z.string().trim().min(9),
  supportEmail: z.string().trim().email("Email inválido."),
  headquarters: z.string().trim().min(2),
  bankDetails: companyBankDetailsSchema,
  paymentDeadlineHours: z.number().int().positive(),
  maintenanceMode: z.boolean(),
})

export type AppSettingsInput = z.infer<typeof appSettingsSchema>
