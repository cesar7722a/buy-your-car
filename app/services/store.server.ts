import { createDemoSeed } from "~/data/demo-seed"
import type { DemoStore } from "~/types"

const globalForDemo = globalThis as typeof globalThis & {
  __hyundaiDemoStore?: DemoStore
}

export function getDemoStore(): DemoStore {
  globalForDemo.__hyundaiDemoStore ??= createDemoSeed()
  return globalForDemo.__hyundaiDemoStore
}

/**
 * Repõe todos os dados simulados. Útil em testes ou para voltar ao estado
 * inicial da demonstração sem reiniciar o servidor.
 */
export function resetDemoData(): DemoStore {
  globalForDemo.__hyundaiDemoStore = createDemoSeed()
  return globalForDemo.__hyundaiDemoStore
}
