export type OrderStatus =
  | "created"
  | "awaiting_payment"
  | "proof_submitted"
  | "payment_confirmed"
  | "ready_for_delivery"
  | "completed"
  | "rejected"
  | "cancelled"

export interface OrderStatusHistoryItem {
  id: string
  status: OrderStatus
  note: string
  actorName: string
  createdAt: string
}

export interface PaymentProof {
  id: string
  fileName: string
  fileUrl: string
  mimeType: string
  sizeBytes: number
  submittedAt: string
  notes?: string
  verifiedAt?: string
  verifiedBy?: string
  rejectionReason?: string
}

export interface Order {
  id: string
  reference: string
  userId: string
  carId: string
  carName: string
  versionId: string
  versionName: string
  colorId: string
  colorName: string
  dealershipId: string
  dealershipName: string
  accessoryIds: string[]
  basePriceAoa: number
  accessoriesTotalAoa: number
  totalAoa: number
  customerName: string
  customerEmail: string
  customerPhone: string
  customerNif: string
  customerBi: string
  status: OrderStatus
  history: OrderStatusHistoryItem[]
  proof?: PaymentProof
  stockReserved: boolean
  createdAt: string
  updatedAt: string
}
