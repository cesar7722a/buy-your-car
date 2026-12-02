import { withLatency } from "./latency.server"
import { getDemoStore } from "./store.server"
import type { Car } from "~/types"

export async function listFavoriteIds(userId: string): Promise<string[]> {
  return withLatency(() =>
    getDemoStore()
      .favorites.filter((favorite) => favorite.userId === userId)
      .map((favorite) => favorite.carId)
  )
}

export async function listFavoriteCars(userId: string): Promise<Car[]> {
  return withLatency(() => {
    const store = getDemoStore()
    const favoriteIds = new Set(
      store.favorites
        .filter((favorite) => favorite.userId === userId)
        .map((favorite) => favorite.carId)
    )

    return store.cars.filter((car) => favoriteIds.has(car.id))
  })
}

export async function addFavorite(
  userId: string,
  carId: string
): Promise<void> {
  return withLatency(() => {
    const store = getDemoStore()
    const exists = store.favorites.some(
      (favorite) => favorite.userId === userId && favorite.carId === carId
    )
    if (exists) return

    store.favorites.push({
      userId,
      carId,
      addedAt: new Date().toISOString(),
    })
  })
}

export async function removeFavorite(
  userId: string,
  carId: string
): Promise<void> {
  return withLatency(() => {
    const store = getDemoStore()
    store.favorites = store.favorites.filter(
      (favorite) => favorite.userId !== userId || favorite.carId !== carId
    )
  })
}
