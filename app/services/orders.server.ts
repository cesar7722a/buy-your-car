import { withLatency } from "./latency.server"
import { getDemoStore } from "./store.server"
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

function getNextReference(storeOrders: Order[]): string {
  const year = new Date().getFullYear()
  const nextNumber =
    storeOrders.reduce((highest, order) => {
      const numeric = Number(order.reference.split("-").at(-1))
      return Number.isFinite(numeric) ? Math.max(highest, numeric) : highest
    }, 0) + 1

  return `HA-${year}-${String(nextNumber).padStart(4, "0")}`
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

    const stockEntry = store.stock.find(
      (candidate) =>
        candidate.carId === car.id &&
        candidate.versionId === version.id &&
        candidate.colorId === color.id
    )
    if (!stockEntry || stockEntry.quantity < 1) {
      throw new Error("Esta combinação de versão e cor não tem stock disponível.")
    }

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
      status: "pending",
      history: [
        {
          id: `hist-${crypto.randomUUID()}`,
          status: "pending",
          note: "Pedido recebido e registado.",
          actorName: input.customerName,
          createdAt: now,
        },
      ],
      createdAt: now,
      updatedAt: now,
    }

    store.orders.unshift(order)
    stockEntry.quantity -= 1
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

    const now = new Date().toISOString()
    order.proof = {
      id: `proof-${crypto.randomUUID()}`,
      fileName: input.fileName,
      fileUrl: "/comprovativos/exemplo.pdf",
      bankName: input.bankName,
      transferReference: input.transferReference,
      amountAoa: input.amountAoa,
      submittedAt: now,
      notes: input.notes,
    }
    order.status = "payment_received"
    order.updatedAt = now
    order.history.push({
      id: `hist-${crypto.randomUUID()}`,
      status: "payment_received",
      note: "Comprovativo de transferência submetido pelo cliente.",
      actorName: order.customerName,
      createdAt: now,
    })

    return order
  })
}

export async function verifyPaymentProof(
  orderId: string,
  approved: boolean,
  actorName: string,
  rejectionReason?: string
): Promise<Order> {
  return withLatency(() => {
    const order = getDemoStore().orders.find(
      (candidate) => candidate.id === orderId
    )
    if (!order || !order.proof) throw new Error("Comprovativo não encontrado.")

    const now = new Date().toISOString()
    order.proof.verifiedAt = now
    order.proof.verifiedBy = actorName
    order.proof.rejectionReason = approved ? undefined : rejectionReason

    if (approved) {
      order.status = "processing"
      addHistory(order, "processing", "Pagamento confirmado.", actorName, now)
    } else {
      order.status = "cancelled"
      addHistory(
        order,
        "cancelled",
        rejectionReason ?? "Comprovativo rejeitado.",
        actorName,
        now
      )
    }

    return order
  })
}

function addHistory(
  order: Order,
  status: OrderStatus,
  note: string,
  actorName: string,
  createdAt: string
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

    order.status = input.status
    addHistory(order, input.status, input.note, actorName, new Date().toISOString())
    return order
  })
}
