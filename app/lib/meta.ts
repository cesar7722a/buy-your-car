import type { MetaDescriptor } from "react-router"
import { APP_CONFIG } from "./constants"

interface PageMetaInput {
  title: string
  description: string
  imageUrl?: string
  type?: "website" | "product" | "article"
}

/**
 * Constrói descritores de meta com título, descrição e Open Graph para
 * todas as páginas públicas.
 */
export function pageMeta({
  title,
  description,
  imageUrl,
  type = "website",
}: PageMetaInput): MetaDescriptor[] {
  const descriptors: MetaDescriptor[] = [
    { title },
    { name: "description", content: description },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:type", content: type },
    { property: "og:site_name", content: APP_CONFIG.name },
    { property: "og:locale", content: "pt_AO" },
    {
      name: "twitter:card",
      content: imageUrl ? "summary_large_image" : "summary",
    },
  ]

  if (imageUrl) {
    descriptors.push(
      { property: "og:image", content: imageUrl },
      { name: "twitter:image", content: imageUrl }
    )
  }

  return descriptors
}
