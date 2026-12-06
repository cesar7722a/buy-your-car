import { withLatency } from "./latency.server"
import { getDemoStore } from "./store.server"
import type { StockItem, StockSummary } from "~/types"

export async function listStock(): Promise<StockItem[]> {
  return withLatency(() => {
    const store = getDemoStore()

    return store.stock.flatMap((entry) => {
      const car = store.cars.find((candidate) => candidate.id === entry.carId)
      const version = car?.versions.find(
        (candidate) => candidate.id === entry.versionId
      )
      const color = car?.colors.find(
        (candidate) => candidate.id === entry.colorId
      )

      if (!car || !version || !color) return []

      return [
        {
          ...entry,
          carName: car.name,
          carSlug: car.slug,
          versionName: version.name,
          colorName: color.name,
          colorHex: color.hex,
        },
      ]
    })
  })
}

export async function getStockForCar(carId: string): Promise<StockItem[]> {
  return withLatency(() => {
    const store = getDemoStore()
    const car = store.cars.find((candidate) => candidate.id === carId)
    if (!car) return []

    return store.stock.flatMap((entry) => {
      if (entry.carId !== carId) return []
      const version = car.versions.find(
        (candidate) => candidate.id === entry.versionId
      )
      const color = car.colors.find(
        (candidate) => candidate.id === entry.colorId
      )

      if (!version || !color) return []

      return [
        {
          ...entry,
          carName: car.name,
          carSlug: car.slug,
          versionName: version.name,
          colorName: color.name,
          colorHex: color.hex,
        },
      ]
    })
  })
}

export async function getStockQuantity(
  carId: string,
  versionId: string,
  colorId: string
): Promise<number> {
  return withLatency(() => {
    const entry = getDemoStore().stock.find(
      (candidate) =>
        candidate.carId === carId &&
        candidate.versionId === versionId &&
        candidate.colorId === colorId
    )
    return entry?.quantity ?? 0
  })
}

export function reserveStockEntry(
  carId: string,
  versionId: string,
  colorId: string,
  quantity = 1
): boolean {
  const entry = getDemoStore().stock.find(
    (candidate) =>
      candidate.carId === carId &&
      candidate.versionId === versionId &&
      candidate.colorId === colorId
  )

  if (!entry || entry.quantity < quantity) return false
  entry.quantity -= quantity
  return true
}

export function releaseStockEntry(
  carId: string,
  versionId: string,
  colorId: string,
  quantity = 1
): void {
  const entry = getDemoStore().stock.find(
    (candidate) =>
      candidate.carId === carId &&
      candidate.versionId === versionId &&
      candidate.colorId === colorId
  )

  if (entry) entry.quantity += quantity
}

export async function getStockSummary(): Promise<StockSummary> {
  return withLatency(() => {
    const stock = getDemoStore().stock

    return {
      totalUnits: stock.reduce((total, entry) => total + entry.quantity, 0),
      lowStockEntries: stock.filter(
        (entry) => entry.quantity > 0 && entry.quantity <= 2
      ).length,
      outOfStockEntries: stock.filter((entry) => entry.quantity === 0).length,
    }
  })
}

export async function updateStockQuantity(
  carId: string,
  versionId: string,
  colorId: string,
  quantity: number
): Promise<number> {
  return withLatency(() => {
    if (!Number.isInteger(quantity) || quantity < 0) {
      throw new Error("A quantidade deve ser um número inteiro não negativo.")
    }

    const entry = getDemoStore().stock.find(
      (candidate) =>
        candidate.carId === carId &&
        candidate.versionId === versionId &&
        candidate.colorId === colorId
    )
    if (!entry) throw new Error("Combinação de stock não encontrada.")

    entry.quantity = quantity
    return entry.quantity
  })
}
