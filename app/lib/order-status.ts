import type { OrderStatus } from "~/types"

export const CUSTOMER_CANCELLABLE_ORDER_STATUSES: readonly OrderStatus[] = [
  "created",
  "awaiting_payment",
  "proof_submitted",
  "rejected",
]

export function canCustomerCancel(status: OrderStatus): boolean {
  return CUSTOMER_CANCELLABLE_ORDER_STATUSES.includes(status)
}

export function canSubmitPaymentProof(status: OrderStatus): boolean {
  return status === "awaiting_payment" || status === "rejected"
}

const INACTIVE_ORDER_STATUSES: readonly OrderStatus[] = ["completed", "cancelled"]

export function isActiveOrder(status: OrderStatus): boolean {
  return !INACTIVE_ORDER_STATUSES.includes(status)
}

export function paymentActionLabel(status: OrderStatus): string {
  return status === "rejected" ? "Reenviar comprovativo" : "Enviar comprovativo"
}
