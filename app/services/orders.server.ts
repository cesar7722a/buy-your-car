import { withLatency } from "./latency.server"
import { getDemoStore } from "./store.server"
import { releaseStockEntry, reserveStockEntry } from "./stock.server"
import { CUSTOMER_CANCELLABLE_ORDER_STATUSES } from "~/lib/order-status"
import type {
  CreateOrderInput,
  SubmitProofInput,
  UpdateOrderStatusInput,
} from "~/schemas"
import type { Order, OrderStatus, OrderStatusHistoryItem } from "~/types"

export interface OrderFilters {
  userId?: string
  status?: OrderStatus
}


const ALLOWED_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  created: ["awaiting_payment", "cancelled"],
  awaiting_payment: ["proof_submitted", "cancelled"],
  proof_submitted: ["payment_confirmed", "rejected", "cancelled"],
  payment_confirmed: ["ready_for_delivery", "cancelled"],
  ready_for_delivery: ["completed", "cancelled"],
  rejected: ["proof_submitted", "cancelled"],
  completed: [],
  cancelled: [],
}

function getNextReference(storeOrders: Order[]): string {
  const year = new Date().getFullYear()
  const nextNumber =
    storeOrders.reduce((highest, order) => {
      const numeric = Number(order.reference.split("-").at(-1))
      return Number.isFinite(numeric) ? Math.max(highest, numeric) : highest
    }, 0) + 1

  return `HA-${year}-${String(nextNumber).padStart(6, "0")}`
}

function addHistory(
  order: Order,
  status: OrderStatus,
  note: string,
  actorName: string,
  createdAt = new Date().toISOString()
): void {
  const item: OrderStatusHistoryItem = {
    id: `hist-${crypto.randomUUID()}`,
    status,
    note,
    actorName,
    createdAt,
  }
  order.history.push(item)
  order.updatedAt = createdAt
}

function assertTransition(order: Order, nextStatus: OrderStatus): void {
  if (!ALLOWED_TRANSITIONS[order.status].includes(nextStatus)) {
    throw new Error(
      `Não é possível alterar o pedido de "${order.status}" para "${nextStatus}".`
    )
  }
}

function releaseReservedStock(order: Order): void {
  if (!order.stockReserved) return
  releaseStockEntry(order.carId, order.versionId, order.colorId)
  order.stockReserved = false
}

export async function listOrders(filters: OrderFilters = {}): Promise<Order[]> {
  return withLatency(() =>
    getDemoStore()
      .orders.filter((order) => {
        if (filters.userId && order.userId !== filters.userId) return false
        if (filters.status && order.status !== filters.status) return false
        return true
      })
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
  )
}

export async function getOrderById(id: string): Promise<Order | null> {
  return withLatency(
    () => getDemoStore().orders.find((order) => order.id === id) ?? null
  )
}

export async function getOrderForUser(
  id: string,
  userId: string
): Promise<Order | null> {
  return withLatency(() => {
    const order = getDemoStore().orders.find((candidate) => candidate.id === id)
    return order?.userId === userId ? order : null
  })
}

export async function createOrder(
  userId: string,
  input: CreateOrderInput
): Promise<Order> {
  return withLatency(() => {
    const store = getDemoStore()
    const user = store.users.find((candidate) => candidate.id === userId)
    if (!user) throw new Error("Utilizador não encontrado.")

    const car = store.cars.find((candidate) => candidate.id === input.carId)
    if (!car) throw new Error("Veículo não encontrado.")

    const version = car.versions.find(
      (candidate) => candidate.id === input.versionId
    )
    if (!version) throw new Error("Versão não encontrada.")

    const color = car.colors.find((candidate) => candidate.id === input.colorId)
    if (!color) throw new Error("Cor não encontrada.")

    const dealership = store.dealerships.find(
      (candidate) => candidate.id === input.dealershipId
    )
    if (!dealership) throw new Error("Concessionário não encontrado.")

    const accessories = car.accessories.filter((accessory) =>
      input.accessoryIds.includes(accessory.id)
    )
    const accessoriesTotalAoa = accessories.reduce(
      (total, accessory) => total + accessory.priceAoa,
      0
    )
    const now = new Date().toISOString()
    const order: Order = {
      id: `order-${crypto.randomUUID()}`,
      reference: getNextReference(store.orders),
      userId: user.id,
      carId: car.id,
      carName: car.name,
      versionId: version.id,
      versionName: version.name,
      colorId: color.id,
      colorName: color.name,
      dealershipId: dealership.id,
      dealershipName: dealership.name,
      accessoryIds: accessories.map((accessory) => accessory.id),
      basePriceAoa: version.priceAoa,
      accessoriesTotalAoa,
      totalAoa: version.priceAoa + accessoriesTotalAoa,
      customerName: input.customerName,
      customerEmail: input.customerEmail,
      customerPhone: input.customerPhone,
      customerNif: input.customerNif,
      customerBi: input.customerBi.toUpperCase(),
      status: "created",
      history: [],
      stockReserved: false,
      createdAt: now,
      updatedAt: now,
    }

    if (!reserveStockEntry(car.id, version.id, color.id)) {
      throw new Error(
        "Esta combinação de versão e cor deixou de ter stock disponível."
      )
    }
    order.stockReserved = true
    addHistory(
      order,
      "created",
      "Pedido criado.",
      input.customerName,
      now
    )
    order.status = "awaiting_payment"
    addHistory(
      order,
      "awaiting_payment",
      "Instruções de pagamento disponibilizadas.",
      "Sistema Hyundai Angola",
      new Date(new Date(now).getTime() + 1).toISOString()
    )

    store.orders.unshift(order)
    return order
  })
}

export async function submitPaymentProof(
  orderId: string,
  userId: string,
  input: SubmitProofInput
): Promise<Order> {
  return withLatency(() => {
    const order = getDemoStore().orders.find(
      (candidate) => candidate.id === orderId
    )
    if (!order || order.userId !== userId) {
      throw new Error("Pedido não encontrado.")
    }

    assertTransition(order, "proof_submitted")

    const now = new Date().toISOString()
    order.proof = {
      id: `proof-${crypto.randomUUID()}`,
      fileName: input.fileName,
      fileUrl: input.fileUrl,
      mimeType: input.mimeType,
      sizeBytes: input.sizeBytes,
      submittedAt: now,
      notes: input.notes,
    }
    order.status = "proof_submitted"
    addHistory(
      order,
      "proof_submitted",
      order.history.some((item) => item.status === "rejected")
        ? "Novo comprovativo de transferência submetido pelo cliente."
        : "Comprovativo de transferência submetido pelo cliente.",
      order.customerName,
      now
    )

    return order
  })
}

export async function confirmPayment(
  orderId: string,
  actorName: string
): Promise<Order> {
  return withLatency(() => {
    const order = getDemoStore().orders.find(
      (candidate) => candidate.id === orderId
    )
    if (!order || !order.proof) throw new Error("Comprovativo não encontrado.")

    assertTransition(order, "payment_confirmed")

    const now = new Date().toISOString()
    order.proof.verifiedAt = now
    order.proof.verifiedBy = actorName
    order.proof.rejectionReason = undefined
    order.status = "payment_confirmed"
    addHistory(order, "payment_confirmed", "Pagamento confirmado.", actorName, now)

    return order
  })
}

export async function rejectPayment(
  orderId: string,
  actorName: string,
  rejectionReason: string
): Promise<Order> {
  return withLatency(() => {
    const order = getDemoStore().orders.find(
      (candidate) => candidate.id === orderId
    )
    if (!order || !order.proof) throw new Error("Comprovativo não encontrado.")

    assertTransition(order, "rejected")

    const now = new Date().toISOString()
    order.proof.verifiedAt = now
    order.proof.verifiedBy = actorName
    order.proof.rejectionReason = rejectionReason
    order.status = "rejected"
    addHistory(
      order,
      "rejected",
      `Comprovativo rejeitado: ${rejectionReason}`,
      actorName,
      now
    )

    return order
  })
}

export async function updateOrderStatus(
  orderId: string,
  input: UpdateOrderStatusInput,
  actorName: string
): Promise<Order> {
  return withLatency(() => {
    const order = getDemoStore().orders.find(
      (candidate) => candidate.id === orderId
    )
    if (!order) throw new Error("Pedido não encontrado.")

    if (input.status === "cancelled") {
      if (order.status === "completed" || order.status === "cancelled") {
        throw new Error("Este pedido já não pode ser cancelado.")
      }
    } else {
      assertTransition(order, input.status)
    }

    if (input.status === "cancelled") {
      releaseReservedStock(order)
    }

    order.status = input.status
    addHistory(order, input.status, input.note, actorName)
    return order
  })
}

export async function cancelOrder(
  orderId: string,
  userId: string
): Promise<Order> {
  return withLatency(() => {
    const order = getDemoStore().orders.find(
      (candidate) => candidate.id === orderId
    )
    if (!order || order.userId !== userId) {
      throw new Error("Pedido não encontrado.")
    }

    if (!CUSTOMER_CANCELLABLE_ORDER_STATUSES.includes(order.status)) {
      throw new Error(
        "O pedido já não pode ser cancelado. Contacte o apoio ao cliente."
      )
    }

    releaseReservedStock(order)
    order.status = "cancelled"
    addHistory(
      order,
      "cancelled",
      "Pedido cancelado pelo cliente.",
      order.customerName
    )

    return order
  })
}
