export type ImageRatio = "16:9" | "4:3" | "3:2" | "1:1"

export interface ImageAsset {
  id: string
  url: string
  alt: string
  ratio: ImageRatio
  width: number
  height: number
}

const RATIO_DIMENSIONS: Record<ImageRatio, { width: number; height: number }> = {
  "16:9": { width: 1600, height: 900 },
  "4:3": { width: 800, height: 600 },
  "3:2": { width: 1200, height: 800 },
  "1:1": { width: 400, height: 400 },
}

function makePlaceholder(
  id: string,
  text: string,
  alt: string,
  ratio: ImageRatio,
  bg = "002C5F",
  fg = "FFFFFF"
): ImageAsset {
  const { width, height } = RATIO_DIMENSIONS[ratio]
  const encoded = encodeURIComponent(text)
  return {
    id,
    url: `https://placehold.co/${width}x${height}/${bg}/${fg}.webp?text=${encoded}`,
    alt,
    ratio,
    width,
    height,
  }
}

function buildCarImages(slug: string, displayName: string): ImageAsset[] {
  return [
    makePlaceholder(
      `${slug}-card`,
      `Hyundai ${displayName}`,
      `Hyundai ${displayName} — vista exterior principal`,
      "4:3"
    ),
    makePlaceholder(
      `${slug}-hero`,
      `Hyundai ${displayName} — Destaque`,
      `Hyundai ${displayName} — imagem de destaque`,
      "16:9"
    ),
    makePlaceholder(
      `${slug}-gallery-1`,
      `${displayName} — Frente`,
      `Hyundai ${displayName} — vista frontal`,
      "3:2"
    ),
    makePlaceholder(
      `${slug}-gallery-2`,
      `${displayName} — Perfil`,
      `Hyundai ${displayName} — vista lateral`,
      "3:2"
    ),
    makePlaceholder(
      `${slug}-gallery-3`,
      `${displayName} — Interior`,
      `Hyundai ${displayName} — painel e habitáculo`,
      "3:2",
      "0B1B2B"
    ),
    makePlaceholder(
      `${slug}-gallery-4`,
      `${displayName} — Traseira`,
      `Hyundai ${displayName} — vista traseira`,
      "3:2"
    ),
    makePlaceholder(
      `${slug}-thumb`,
      displayName,
      `Miniatura do Hyundai ${displayName}`,
      "1:1"
    ),
  ]
}

const CAR_IMAGE_LIST: ImageAsset[] = [
  ...buildCarImages("grand-i10", "Grand i10"),
  ...buildCarImages("i20", "i20"),
  ...buildCarImages("accent", "Accent"),
  ...buildCarImages("elantra", "Elantra"),
  ...buildCarImages("creta", "Creta"),
  ...buildCarImages("kona", "Kona"),
  ...buildCarImages("tucson", "Tucson"),
  ...buildCarImages("santa-fe", "Santa Fe"),
  ...buildCarImages("palisade", "Palisade"),
]

const BANNER_IMAGE_LIST: ImageAsset[] = [
  makePlaceholder(
    "banner-tucson",
    "Novo Hyundai Tucson Angola",
    "Banner principal — Novo Hyundai Tucson em destaque",
    "16:9",
    "002C5F"
  ),
  makePlaceholder(
    "banner-creta",
    "Hyundai Creta — Pronto para Luanda",
    "Banner promocional — Hyundai Creta",
    "16:9",
    "0B1B2B"
  ),
  makePlaceholder(
    "banner-pos-venda",
    "Assistência Oficial Hyundai Angola",
    "Banner institucional — Serviço Pós-venda Oficial",
    "16:9",
    "00AAD2"
  ),
]

export const IMAGES: Record<string, ImageAsset> = Object.fromEntries(
  [...CAR_IMAGE_LIST, ...BANNER_IMAGE_LIST].map((img) => [img.id, img])
)

export function getImage(id: string): ImageAsset {
  if (/^https?:\/\//i.test(id)) {
    return {
      id,
      url: id,
      alt: "Imagem do veículo Hyundai",
      ratio: "4:3",
      width: 1200,
      height: 800,
    }
  }

  return (
    IMAGES[id] ?? {
      id: "fallback",
      url: "https://placehold.co/800x600/002C5F/FFFFFF.webp?text=Hyundai+Angola",
      alt: "Imagem provisória Hyundai Angola",
      ratio: "4:3",
      width: 800,
      height: 600,
    }
  )
}
