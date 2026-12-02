import { getImage, type ImageAsset } from "~/data/images"
import { simulateLatency } from "./latency.server"

export async function getImageAsset(id: string): Promise<ImageAsset> {
  await simulateLatency()
  return getImage(id)
}

export async function getImageAssets(
  ids: readonly string[]
): Promise<Record<string, ImageAsset>> {
  await simulateLatency()
  return Object.fromEntries([...new Set(ids)].map((id) => [id, getImage(id)]))
}
