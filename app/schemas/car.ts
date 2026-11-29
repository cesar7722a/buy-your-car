import { z } from "zod"

export const carVersionSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(2, "Nome da versão obrigatório."),
  priceAoa: z.number().positive("O preço deve ser positivo."),
  equipment: z.array(z.string()).min(1, "Indique pelo menos um equipamento."),
})

export const carColorSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(2, "Nome da cor obrigatório."),
  hex: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Código hex inválido."),
})

export const carSchema = z.object({
  slug: z.string().trim().min(2, "Slug obrigatório."),
  name: z.string().trim().min(2, "Nome obrigatório."),
  category: z.enum(["citadino", "sedan", "suv"]),
  fuel: z.enum(["Gasolina", "Gasóleo", "Híbrido", "Eléctrico"]),
  transmission: z.enum(["Manual", "Automática"]),
  seats: z.number().int().min(2).max(9),
  power: z.string().trim().min(2),
  consumption: z.string().trim().min(2),
  description: z.string().trim().min(10),
  highlights: z.array(z.string()).min(1),
  versions: z.array(carVersionSchema).min(1),
  colors: z.array(carColorSchema).min(1),
  status: z.enum(["active", "archived"]),
  featured: z.boolean().default(false),
})

export type CarFormInput = z.infer<typeof carSchema>
