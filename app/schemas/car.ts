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

function linesOf(value: string): string[] {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
}

export const carAdminFormSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2, "Slug obrigatório.")
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Use apenas minúsculas, números e hífenes."
    ),
  name: z.string().trim().min(2, "Nome obrigatório."),
  category: z.enum(["citadino", "sedan", "suv"]),
  fuel: z.enum(["Gasolina", "Gasóleo", "Híbrido", "Eléctrico"]),
  transmission: z.enum(["Manual", "Automática"]),
  seats: z.number().int().min(2, "Mínimo de 2 lugares.").max(9, "Máximo de 9 lugares."),
  power: z.string().trim().min(2, "Potência obrigatória."),
  consumption: z.string().trim().min(2, "Consumo obrigatório."),
  description: z.string().trim().min(10, "Descrição demasiado curta."),
  highlightsText: z.string().trim().min(1, "Indique pelo menos um destaque."),
  specsText: z.string().trim().min(1, "Indique pelo menos uma especificação."),
  versions: z
    .array(
      z.object({
        id: z.string().min(1),
        name: z.string().trim().min(2, "Nome da versão obrigatório."),
        priceAoa: z.number().positive("O preço deve ser positivo."),
        equipmentText: z
          .string()
          .trim()
          .min(1, "Indique pelo menos um equipamento."),
      })
    )
    .min(1, "Indique pelo menos uma versão.")
    .max(3, "Máximo de 3 versões."),
  colors: z
    .array(
      z.object({
        id: z.string().min(1),
        name: z.string().trim().min(2, "Nome da cor obrigatório."),
        hex: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Código hex inválido."),
      })
    )
    .min(3, "Indique pelo menos 3 cores.")
    .max(5, "Máximo de 5 cores."),
  cardImageId: z.string().trim().min(1, "URL da imagem do cartão obrigatória."),
  heroImageId: z.string().trim().optional(),
  galleryText: z
    .string()
    .trim()
    .refine(
      (value) => linesOf(value).length >= 4,
      "Indique pelo menos 4 imagens da galeria (uma por linha)."
    )
    .refine(
      (value) => linesOf(value).length <= 6,
      "Máximo de 6 imagens da galeria."
    ),
  accessoriesText: z
    .string()
    .trim()
    .refine(
      (value) => linesOf(value).length <= 4,
      "Máximo de 4 acessórios."
    )
    .optional(),
  status: z.enum(["active", "archived"]),
  featured: z.boolean(),
})

export type CarAdminFormInput = z.infer<typeof carAdminFormSchema>

export function carAdminFormToInput(values: CarAdminFormInput): CarFormInput {
  const specsByGroup = new Map<string, { label: string; value: string }[]>()

  for (const line of linesOf(values.specsText)) {
    const [group, label, value] = line.split("|").map((part) => part.trim())
    if (!group || !label || !value) continue
    const items = specsByGroup.get(group) ?? []
    items.push({ label, value })
    specsByGroup.set(group, items)
  }

  return {
    slug: values.slug,
    name: values.name,
    category: values.category,
    fuel: values.fuel,
    transmission: values.transmission,
    seats: values.seats,
    power: values.power,
    consumption: values.consumption,
    description: values.description,
    highlights: linesOf(values.highlightsText),
    specs: [...specsByGroup].map(([group, items]) => ({ group, items })),
    versions: values.versions.map((version) => ({
      id: version.id,
      name: version.name,
      priceAoa: version.priceAoa,
      equipment: linesOf(version.equipmentText),
    })),
    colors: values.colors,
    galleryImageIds: linesOf(values.galleryText),
    cardImageId: values.cardImageId,
    heroImageId: values.heroImageId || undefined,
    accessories: linesOf(values.accessoriesText ?? "")
      .map((line) => {
        const [name, description, price] = line
          .split("|")
          .map((part) => part.trim())
        return {
          id: crypto.randomUUID(),
          name,
          description,
          priceAoa: Number(price),
        }
      })
      .filter(
        (accessory) =>
          accessory.name.length >= 2 &&
          accessory.description.length >= 5 &&
          Number.isFinite(accessory.priceAoa) &&
          accessory.priceAoa > 0
      ),
    status: values.status,
    featured: values.featured,
  }
}
