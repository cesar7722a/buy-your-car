import { z } from "zod"

export const dealershipSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(2, "Nome do concessionário obrigatório."),
  province: z.string().trim().min(2, "Província obrigatória."),
  city: z.string().trim().min(2, "Cidade obrigatória."),
  address: z.string().trim().min(5, "Morada obrigatória."),
  phone: z.string().trim().min(9, "Telefone obrigatório."),
  email: z.string().trim().email("Email inválido."),
  scheduleWeekdays: z.string().trim().min(3, "Horário obrigatório."),
  scheduleSaturday: z.string().trim().min(3, "Horário obrigatório."),
  coordinates: z.object({
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
  }),
  services: z.array(z.string()).min(1, "Indique pelo menos um serviço."),
})

export type DealershipInput = z.infer<typeof dealershipSchema>
