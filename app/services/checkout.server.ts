import { createCookieSessionStorage } from "react-router"

export interface CheckoutDraft {
  carSlug: string
  carId: string
  versionId: string
  colorId: string
  dealershipId: string
  accessoryIds: string[]
  customerName?: string
  customerEmail?: string
  customerPhone?: string
  customerNif?: string
  customerBi?: string
}

type CheckoutSessionData = {
  draft: CheckoutDraft
}

const CHECKOUT_SECRET =
  process.env.SESSION_SECRET ?? "hyundai-angola-demo-session-secret"

const storage = createCookieSessionStorage<CheckoutSessionData>({
  cookie: {
    name: "__hyundai_checkout",
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 2,
    secrets: [CHECKOUT_SECRET],
  },
})

export const getCheckoutSession = storage.getSession
export const commitCheckoutSession = storage.commitSession
export const destroyCheckoutSession = storage.destroySession
