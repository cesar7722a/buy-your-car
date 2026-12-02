import { withLatency } from "./latency.server"
import { getDemoStore } from "./store.server"
import type { AppSettings } from "~/types"

export async function getSettings(): Promise<AppSettings> {
  return withLatency(() => getDemoStore().settings)
}

export async function updateSettings(
  changes: Partial<AppSettings>
): Promise<AppSettings> {
  return withLatency(() => {
    const store = getDemoStore()
    store.settings = { ...store.settings, ...changes }
    return store.settings
  })
}
