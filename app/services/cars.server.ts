import { withLatency } from "./latency.server"
import { getDemoStore } from "./store.server"
import type {
  Car,
  CarCategory,
  CarSort,
  FuelType,
  TransmissionType,
} from "~/types"

export interface CarFilters {
  category?: CarCategory
  search?: string
  featured?: boolean
  includeArchived?: boolean
  fuel?: FuelType
  transmission?: TransmissionType
  minPrice?: number
  maxPrice?: number
  sort?: CarSort
}

function basePriceOf(car: Car): number {
  return Math.min(...car.versions.map((version) => version.priceAoa))
}

export async function listCars(filters: CarFilters = {}): Promise<Car[]> {
  return withLatency(() => {
    const search = filters.search?.trim().toLocaleLowerCase("pt-AO")

    const cars = getDemoStore().cars.filter((car) => {
      if (!filters.includeArchived && car.status !== "active") return false
      if (filters.category && car.category !== filters.category) return false
      if (filters.fuel && car.fuel !== filters.fuel) return false
      if (filters.transmission && car.transmission !== filters.transmission) {
        return false
      }
      if (filters.featured && !car.featured) return false

      const basePrice = basePriceOf(car)
      if (filters.minPrice != null && basePrice < filters.minPrice) return false
      if (filters.maxPrice != null && basePrice > filters.maxPrice) return false

      if (!search) return true

      return [car.name, car.description, ...car.highlights]
        .join(" ")
        .toLocaleLowerCase("pt-AO")
        .includes(search)
    })

    return cars.sort((a, b) => {
      switch (filters.sort) {
        case "price-asc":
          return basePriceOf(a) - basePriceOf(b)
        case "price-desc":
          return basePriceOf(b) - basePriceOf(a)
        case "name-desc":
          return b.name.localeCompare(a.name, "pt-AO")
        case "name-asc":
        default:
          return a.name.localeCompare(b.name, "pt-AO")
      }
    })
  })
}

export async function getCarsBySlugs(slugs: readonly string[]): Promise<Car[]> {
  return withLatency(() => {
    const cars = getDemoStore().cars
    return slugs
      .map((slug) => cars.find((car) => car.slug === slug))
      .filter((car): car is Car => Boolean(car))
  })
}

export async function getCarBySlug(slug: string): Promise<Car | null> {
  return withLatency(
    () => getDemoStore().cars.find((car) => car.slug === slug) ?? null
  )
}

export async function getCarById(id: string): Promise<Car | null> {
  return withLatency(
    () => getDemoStore().cars.find((car) => car.id === id) ?? null
  )
}

export async function getFeaturedCars(limit = 3): Promise<Car[]> {
  return withLatency(() =>
    getDemoStore()
      .cars.filter((car) => car.featured && car.status === "active")
      .slice(0, limit)
  )
}

export function getCarBasePrice(car: Car): number {
  return basePriceOf(car)
}

export function getCarTotalStock(car: Car): number {
  return getDemoStore()
    .stock.filter((entry) => entry.carId === car.id)
    .reduce((total, entry) => total + entry.quantity, 0)
}

export async function getRelatedCars(car: Car, limit = 3): Promise<Car[]> {
  return withLatency(() =>
    getDemoStore()
      .cars.filter(
        (candidate) =>
          candidate.id !== car.id &&
          candidate.status === "active" &&
          candidate.category === car.category
      )
      .slice(0, limit)
  )
}
