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
