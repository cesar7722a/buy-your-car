import { withLatency } from "./latency.server"
import { getDemoStore } from "./store.server"
import type { Dealership } from "~/types"

export async function listDealerships(): Promise<Dealership[]> {
  return withLatency(() =>
    [...getDemoStore().dealerships].sort((a, b) =>
      a.province.localeCompare(b.province, "pt-AO")
    )
  )
}

export async function getDealershipById(id: string): Promise<Dealership | null> {
  return withLatency(
    () => getDemoStore().dealerships.find((dealer) => dealer.id === id) ?? null
  )
}

export async function createDealership(
  input: Omit<Dealership, "id">
): Promise<Dealership> {
  return withLatency(() => {
    const dealer: Dealership = {
      ...input,
      id: `dealer-${crypto.randomUUID()}`,
    }
    getDemoStore().dealerships.push(dealer)
    return dealer
  })
}

export async function updateDealership(
  id: string,
  input: Omit<Dealership, "id">
): Promise<Dealership> {
  return withLatency(() => {
    const dealer = getDemoStore().dealerships.find(
      (candidate) => candidate.id === id
    )
    if (!dealer) throw new Error("Concessionário não encontrado.")
    Object.assign(dealer, input)
    return dealer
  })
}

export async function deleteDealership(id: string): Promise<void> {
  return withLatency(() => {
    const store = getDemoStore()
    store.dealerships = store.dealerships.filter(
      (candidate) => candidate.id !== id
    )
  })
}
