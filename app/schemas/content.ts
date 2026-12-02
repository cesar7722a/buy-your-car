import { z } from "zod"

export const faqItemSchema = z.object({
  id: z.string().min(1),
  category: z.enum([
    "Compra Online",
    "Transferência Bancária",
    "Test Drive",
    "Garantia & Pós-venda",
  ]),
  question: z.string().trim().min(5, "Pergunta obrigatória."),
  answer: z.string().trim().min(10, "Resposta obrigatória."),
  order: z.number().int().nonnegative(),
})

export const bannerItemSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(3, "Título obrigatório."),
  subtitle: z.string().trim().min(3, "Subtítulo obrigatório."),
  ctaLabel: z.string().trim().min(2, "Texto do botão obrigatório."),
  ctaHref: z.string().trim().startsWith("/", "URL interna obrigatória."),
  imageId: z.string().min(1),
  active: z.boolean(),
  order: z.number().int().nonnegative(),
})

export type FaqItemInput = z.infer<typeof faqItemSchema>
export type BannerItemInput = z.infer<typeof bannerItemSchema>
