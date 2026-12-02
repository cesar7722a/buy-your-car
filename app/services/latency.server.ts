const MIN_LATENCY_MS = 150
const MAX_LATENCY_MS = 400

function randomLatencyMs(): number {
  return Math.floor(
    MIN_LATENCY_MS + Math.random() * (MAX_LATENCY_MS - MIN_LATENCY_MS)
  )
}

export async function simulateLatency(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, randomLatencyMs()))
}

export async function withLatency<T>(work: () => T | Promise<T>): Promise<T> {
  await simulateLatency()
  return work()
}
