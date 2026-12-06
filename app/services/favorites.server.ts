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

export interface FavoriteCar {
  car: Car
  addedAt: string
}

export async function listFavoriteCarsDetailed(
  userId: string
): Promise<FavoriteCar[]> {
  return withLatency(() => {
    const store = getDemoStore()
    const addedAtByCarId = new Map(
      store.favorites
        .filter((favorite) => favorite.userId === userId)
        .map((favorite) => [favorite.carId, favorite.addedAt])
    )

    return store.cars
      .filter((car) => addedAtByCarId.has(car.id))
      .map((car) => ({
        car,
        addedAt: addedAtByCarId.get(car.id) ?? "",
      }))
      .sort(
        (a, b) =>
          new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime()
      )
  })
}

export async function listFavoriteCars(userId: string): Promise<Car[]> {
  return (await listFavoriteCarsDetailed(userId)).map((item) => item.car)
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
