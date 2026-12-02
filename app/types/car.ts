export type CarCategory = "citadino" | "sedan" | "suv"

export type FuelType = "Gasolina" | "Gasóleo" | "Híbrido" | "Eléctrico"

export type TransmissionType = "Manual" | "Automática"

export type CarStatus = "active" | "archived"

export type CarSort = "name-asc" | "name-desc" | "price-asc" | "price-desc"

export interface CarVersion {
  id: string
  name: string
  priceAoa: number
  equipment: string[]
}

export interface CarColor {
  id: string
  name: string
  hex: string
}

export interface CarAccessory {
  id: string
  name: string
  description: string
  priceAoa: number
}

export interface CarSpecGroup {
  group: string
  items: { label: string; value: string }[]
}

export interface Car {
  id: string
  slug: string
  name: string
  category: CarCategory
  fuel: FuelType
  transmission: TransmissionType
  seats: number
  power: string
  consumption: string
  description: string
  highlights: string[]
  specs: CarSpecGroup[]
  versions: CarVersion[]
  colors: CarColor[]
  galleryImageIds: string[]
  cardImageId: string
  heroImageId?: string
  accessories: CarAccessory[]
  status: CarStatus
  featured: boolean
}

export interface StockEntry {
  carId: string
  versionId: string
  colorId: string
  quantity: number
}
