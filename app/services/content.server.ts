import { withLatency } from "./latency.server"
import { getDemoStore } from "./store.server"
import type { BannerItem, FaqItem } from "~/types"

export async function listFaq(): Promise<FaqItem[]> {
  return withLatency(() =>
    [...getDemoStore().faq].sort((a, b) => a.order - b.order)
  )
}

export async function listBanners(activeOnly = true): Promise<BannerItem[]> {
  return withLatency(() =>
    getDemoStore()
      .banners.filter((banner) => !activeOnly || banner.active)
      .sort((a, b) => a.order - b.order)
  )
}
