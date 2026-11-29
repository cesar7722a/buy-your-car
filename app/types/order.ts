export type OrderStatus =
  | "pending"
  | "awaiting_payment"
  | "payment_received"
  | "processing"
  | "ready"
  | "delivered"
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
  bankName: string
  transferReference: string
  amountAoa: number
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
  status: OrderStatus
  history: OrderStatusHistoryItem[]
  proof?: PaymentProof
  createdAt: string
  updatedAt: string
}
