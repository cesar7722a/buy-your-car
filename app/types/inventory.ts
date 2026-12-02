import type { StockEntry } from "./car"

export interface StockItem extends StockEntry {
  carName: string
  carSlug: string
  versionName: string
  colorName: string
  colorHex: string
}

export interface StockSummary {
  totalUnits: number
  lowStockEntries: number
  outOfStockEntries: number
}
