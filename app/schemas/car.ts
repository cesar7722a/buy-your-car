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

export const carAccessorySchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(2, "Nome do acessório obrigatório."),
  description: z.string().trim().min(5, "Descrição do acessório obrigatória."),
  priceAoa: z.number().positive("O preço deve ser positivo."),
})

export const carSpecGroupSchema = z.object({
  group: z.string().trim().min(2, "Grupo de especificações obrigatório."),
  items: z
    .array(
      z.object({
        label: z.string().trim().min(1),
        value: z.string().trim().min(1),
      })
    )
    .min(1),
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
  specs: z.array(carSpecGroupSchema).min(1),
  versions: z.array(carVersionSchema).min(1).max(3),
  colors: z.array(carColorSchema).min(3).max(5),
  galleryImageIds: z.array(z.string()).min(4).max(6),
  cardImageId: z.string().min(1),
  heroImageId: z.string().min(1).optional(),
  accessories: z.array(carAccessorySchema).max(4),
  status: z.enum(["active", "archived"]),
  featured: z.boolean().default(false),
})

export const carEntitySchema = carSchema.extend({
  id: z.string().min(1),
})

export const stockEntrySchema = z.object({
  carId: z.string().min(1),
  versionId: z.string().min(1),
  colorId: z.string().min(1),
  quantity: z.number().int().nonnegative(),
})

export type CarFormInput = z.infer<typeof carSchema>
