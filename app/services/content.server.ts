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

export async function createFaq(
  input: Omit<FaqItem, "id">
): Promise<FaqItem> {
  return withLatency(() => {
    const item: FaqItem = { ...input, id: `faq-${crypto.randomUUID()}` }
    getDemoStore().faq.push(item)
    return item
  })
}

export async function updateFaq(
  id: string,
  input: Omit<FaqItem, "id">
): Promise<FaqItem> {
  return withLatency(() => {
    const item = getDemoStore().faq.find((candidate) => candidate.id === id)
    if (!item) throw new Error("Pergunta frequente não encontrada.")
    Object.assign(item, input)
    return item
  })
}

export async function deleteFaq(id: string): Promise<void> {
  return withLatency(() => {
    const store = getDemoStore()
    store.faq = store.faq.filter((item) => item.id !== id)
  })
}

export async function createBanner(
  input: Omit<BannerItem, "id">
): Promise<BannerItem> {
  return withLatency(() => {
    const item: BannerItem = { ...input, id: `banner-${crypto.randomUUID()}` }
    getDemoStore().banners.push(item)
    return item
  })
}

export async function updateBanner(
  id: string,
  input: Omit<BannerItem, "id">
): Promise<BannerItem> {
  return withLatency(() => {
    const item = getDemoStore().banners.find(
      (candidate) => candidate.id === id
    )
    if (!item) throw new Error("Banner não encontrado.")
    Object.assign(item, input)
    return item
  })
}

export async function deleteBanner(id: string): Promise<void> {
  return withLatency(() => {
    const store = getDemoStore()
    store.banners = store.banners.filter((item) => item.id !== id)
  })
}
