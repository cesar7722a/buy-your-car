export type TestDriveStatus = "pending" | "confirmed" | "completed" | "cancelled"

export interface TestDriveRequest {
  id: string
  userId?: string
  carId: string
  carName: string
  dealershipId: string
  dealershipName: string
  customerName: string
  customerEmail: string
  customerPhone: string
  preferredDate: string
  preferredSlot: "Manhã (09h–12h)" | "Tarde (14h–17h)"
  notes?: string
  status: TestDriveStatus
  createdAt: string
}

export type MessageStatus = "new" | "in_progress" | "resolved"

export interface ContactMessage {
  id: string
  name: string
  email: string
  phone: string
  subject: string
  message: string
  status: MessageStatus
  createdAt: string
}

export interface FavoriteItem {
  userId: string
  carId: string
  addedAt: string
}

export interface FaqItem {
  id: string
  category: "Compra Online" | "Transferência Bancária" | "Test Drive" | "Garantia & Pós-venda"
  question: string
  answer: string
  order: number
}

export interface BannerItem {
  id: string
  title: string
  subtitle: string
  ctaLabel: string
  ctaHref: string
  imageId: string
  active: boolean
  order: number
}
