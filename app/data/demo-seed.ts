import { SEED_CARS } from "./cars"
import { SEED_DEALERSHIPS } from "./dealerships"
import { SEED_BANNERS, SEED_FAQ } from "./content"
import { SEED_USERS } from "./users"
import { APP_CONFIG, COMPANY_BANK_DETAILS } from "~/lib/constants"
import type {
  ContactMessage,
  DemoStore,
  FavoriteItem,
  MessageStatus,
  Order,
  OrderStatus,
  OrderStatusHistoryItem,
  StockEntry,
  TestDriveRequest,
  TestDriveStatus,
  User,
} from "~/types"

const DAY_MS = 86_400_000

function daysAgo(days: number): string {
  return new Date(Date.now() - days * DAY_MS).toISOString()
}

function futureDate(days: number): string {
  return new Date(Date.now() + days * DAY_MS).toISOString().slice(0, 10)
}

function buildStock(): StockEntry[] {
  return SEED_CARS.flatMap((car, carIndex) =>
    car.versions.flatMap((version, versionIndex) =>
      car.colors.map((color, colorIndex) => ({
        carId: car.id,
        versionId: version.id,
        colorId: color.id,
        quantity: (carIndex + versionIndex + colorIndex + 1) % 8,
      }))
    )
  )
}

const ORDER_STATUSES: OrderStatus[] = [
  "completed",
  "ready_for_delivery",
  "payment_confirmed",
  "proof_submitted",
  "awaiting_payment",
  "created",
  "cancelled",
  "completed",
  "payment_confirmed",
  "proof_submitted",
  "awaiting_payment",
  "created",
  "completed",
  "rejected",
  "ready_for_delivery",
]

const STATUS_NOTES: Record<OrderStatus, string> = {
  created: "Pedido recebido e registado.",
  awaiting_payment: "Instruções de transferência bancária enviadas ao cliente.",
  proof_submitted: "Comprovativo de transferência submetido pelo cliente.",
  payment_confirmed: "Pagamento confirmado pela equipa Hyundai Angola.",
  ready_for_delivery: "Veículo pronto para entrega no concessionário.",
  completed: "Veículo entregue ao cliente.",
  rejected: "Comprovativo de pagamento rejeitado.",
  cancelled: "Pedido cancelado.",
}

const STATUS_FLOW: Record<OrderStatus, OrderStatus[]> = {
  created: ["created"],
  awaiting_payment: ["created", "awaiting_payment"],
  proof_submitted: ["created", "awaiting_payment", "proof_submitted"],
  payment_confirmed: [
    "created",
    "awaiting_payment",
    "proof_submitted",
    "payment_confirmed",
  ],
  ready_for_delivery: [
    "created",
    "awaiting_payment",
    "proof_submitted",
    "payment_confirmed",
    "ready_for_delivery",
  ],
  completed: [
    "created",
    "awaiting_payment",
    "proof_submitted",
    "payment_confirmed",
    "ready_for_delivery",
    "completed",
  ],
  rejected: ["created", "awaiting_payment", "proof_submitted", "rejected"],
  cancelled: ["created", "awaiting_payment", "cancelled"],
}

function buildHistory(
  status: OrderStatus,
  createdAt: string,
  customerName: string
): OrderStatusHistoryItem[] {
  const base = new Date(createdAt).getTime()
  return STATUS_FLOW[status].map((step, index) => ({
    id: `hist-${status}-${index}-${base}`,
    status: step,
    note: STATUS_NOTES[step],
    actorName:
      step === "created" || step === "proof_submitted" || step === "cancelled"
        ? customerName
        : "Equipa Hyundai Angola",
    createdAt: new Date(base + index * 6 * 3_600_000).toISOString(),
  }))
}

/**
 * Garante que a conta de demonstração tem pedidos em estados que exigem
 * acção (aguardar pagamento e rejeitado), além dos pedidos já concluídos.
 */
const DEMO_CUSTOMER_ORDER_INDEXES = new Set([4, 13])
const SEED_CUSTOMERS = SEED_USERS.filter((user) => user.role === "customer")
const DEMO_CUSTOMER =
  SEED_CUSTOMERS.find((user) => user.id === "usr-demo-customer") ??
  SEED_CUSTOMERS[0]

function buildOrders(): Order[] {
  return ORDER_STATUSES.map((status, index) => {
    const car = SEED_CARS[index % SEED_CARS.length]
    const version = car.versions[index % car.versions.length]
    const color = car.colors[index % car.colors.length]
    const dealership = SEED_DEALERSHIPS[index % SEED_DEALERSHIPS.length]
    const customer: User = DEMO_CUSTOMER_ORDER_INDEXES.has(index)
      ? DEMO_CUSTOMER
      : SEED_CUSTOMERS[index % SEED_CUSTOMERS.length]
    const accessories = car.accessories.slice(0, index % 3)
    const accessoriesTotalAoa = accessories.reduce(
      (total, accessory) => total + accessory.priceAoa,
      0
    )
    const createdAt = daysAgo(44 - index * 2)
    const updatedAt = daysAgo(43 - index * 2)
    const reference = `HA-2026-${String(index + 1).padStart(6, "0")}`
    const hasProof =
      ["proof_submitted", "payment_confirmed", "ready_for_delivery", "completed", "rejected"].includes(
        status
      ) || (status === "cancelled" && index % 3 === 0)
    const verified = ["payment_confirmed", "ready_for_delivery", "completed"].includes(
      status
    )
    const rejected = status === "rejected" || (status === "cancelled" && hasProof)

    return {
      id: `order-${String(index + 1).padStart(3, "0")}`,
      reference,
      userId: customer.id,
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
      customerName: customer.name,
      customerEmail: customer.email,
      customerPhone: customer.phone,
      customerNif: customer.nif,
      customerBi: `123456789LA${String(index + 1).padStart(3, "0")}`,
      status,
      history: buildHistory(status, createdAt, customer.name),
      proof: hasProof
        ? {
            id: `proof-${index + 1}`,
            fileName: `${reference}-comprovativo.pdf`,
            fileUrl: "/comprovativos/exemplo.pdf",
            mimeType: "application/pdf",
            sizeBytes: 248_000,
            submittedAt: new Date(
              new Date(createdAt).getTime() + 8 * 3_600_000
            ).toISOString(),
            notes: rejected
              ? "Comprovativo com dados divergentes."
              : "Comprovativo submetido através da área de cliente.",
            verifiedAt: verified || rejected
              ? new Date(
                  new Date(createdAt).getTime() + 20 * 3_600_000
                ).toISOString()
              : undefined,
            verifiedBy: verified || rejected ? "Administrador Hyundai" : undefined,
            rejectionReason: rejected
              ? "O comprovativo não permite confirmar a transferência."
              : undefined,
          }
        : undefined,
      stockReserved: false,
      createdAt,
      updatedAt,
    }
  })
}

const TEST_DRIVE_STATUSES: TestDriveStatus[] = [
  "pending",
  "confirmed",
  "completed",
  "cancelled",
  "pending",
  "confirmed",
  "completed",
  "pending",
  "confirmed",
  "cancelled",
]

function buildTestDrives(): TestDriveRequest[] {
  return TEST_DRIVE_STATUSES.map((status, index) => {
    const car = SEED_CARS[(index + 2) % SEED_CARS.length]
    const dealership = SEED_DEALERSHIPS[index % SEED_DEALERSHIPS.length]
    const user = SEED_CUSTOMERS[index % SEED_CUSTOMERS.length]

    return {
      id: `test-drive-${String(index + 1).padStart(3, "0")}`,
      userId: user.id,
      carId: car.id,
      carName: car.name,
      dealershipId: dealership.id,
      dealershipName: dealership.name,
      customerName: user.name,
      customerEmail: user.email,
      customerPhone: user.phone,
      preferredDate: futureDate(index % 3 === 0 ? -4 + index : 2 + index * 2),
      preferredSlot: index % 2 === 0 ? "Manhã (09h–12h)" : "Tarde (14h–17h)",
      notes:
        index % 3 === 0
          ? "Prefiro ser contactado por telemóvel."
          : index % 3 === 1
            ? "Disponível apenas depois das 15h."
            : undefined,
      status,
      createdAt: daysAgo(25 - index * 2),
    }
  })
}

const MESSAGE_STATUSES: MessageStatus[] = [
  "new",
  "in_progress",
  "resolved",
  "new",
  "in_progress",
  "resolved",
  "new",
  "in_progress",
]

const MESSAGE_SUBJECTS = [
  "Informação sobre financiamento",
  "Disponibilidade do Tucson",
  "Pedido de test drive",
  "Dúvida sobre garantia",
  "Actualização de dados pessoais",
  "Entrega em Benguela",
  "Acessórios originais",
  "Pós-venda e manutenção",
]

function buildMessages(): ContactMessage[] {
  return MESSAGE_STATUSES.map((status, index) => {
    const user = SEED_CUSTOMERS[index % SEED_CUSTOMERS.length]

    return {
      id: `message-${String(index + 1).padStart(3, "0")}`,
      name: user.name,
      email: user.email,
      phone: user.phone,
      subject: MESSAGE_SUBJECTS[index],
      message:
        "Mensagem fictícia de demonstração. Pretendo receber mais informações sobre este assunto.",
      status,
      createdAt: daysAgo(18 - index * 2),
    }
  })
}

function buildFavorites(): FavoriteItem[] {
  return [
    {
      userId: "usr-demo-customer",
      carId: "car-tucson",
      addedAt: daysAgo(12),
    },
    {
      userId: "usr-demo-customer",
      carId: "car-creta",
      addedAt: daysAgo(9),
    },
    {
      userId: "usr-demo-customer",
      carId: "car-kona",
      addedAt: daysAgo(4),
    },
    {
      userId: "usr-customer-2",
      carId: "car-santa-fe",
      addedAt: daysAgo(7),
    },
    {
      userId: "usr-customer-3",
      carId: "car-palisade",
      addedAt: daysAgo(3),
    },
  ]
}

export function createDemoSeed(): DemoStore {
  return {
    cars: structuredClone(SEED_CARS),
    stock: buildStock(),
    dealerships: structuredClone(SEED_DEALERSHIPS),
    users: structuredClone(SEED_USERS),
    orders: buildOrders(),
    testDrives: buildTestDrives(),
    messages: buildMessages(),
    favorites: buildFavorites(),
    faq: structuredClone(SEED_FAQ),
    banners: structuredClone(SEED_BANNERS),
    settings: {
      companyName: APP_CONFIG.name,
      supportPhone: APP_CONFIG.supportPhone,
      supportEmail: APP_CONFIG.supportEmail,
      headquarters: APP_CONFIG.headquarters,
      bankDetails: structuredClone(COMPANY_BANK_DETAILS),
      paymentDeadlineHours: 48,
      simulatorAnnualRate: 18,
      legalNotice:
        "Conteúdo de demonstração. Os dados, preços e condições apresentados são fictícios e não constituem uma proposta comercial.",
      privacyPolicy:
        "Esta demonstração não recolhe dados reais. Quaisquer dados introduzidos são guardados apenas em memória e eliminados quando o servidor é reiniciado.",
      termsAndConditions:
        "A utilização desta demonstração é meramente ilustrativa. Não existem vendas, pagamentos ou reservas reais de veículos.",
      maintenanceMode: false,
    },
  }
}
