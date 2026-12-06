import { withLatency } from "./latency.server"
import { getDemoStore } from "./store.server"
import type { TestDriveInput } from "~/schemas"
import type { TestDriveRequest, TestDriveStatus } from "~/types"

export async function listTestDrives(
  filters: { userId?: string; status?: TestDriveStatus } = {}
): Promise<TestDriveRequest[]> {
  return withLatency(() =>
    getDemoStore()
      .testDrives.filter((request) => {
        if (filters.userId && request.userId !== filters.userId) return false
        if (filters.status && request.status !== filters.status) return false
        return true
      })
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
  )
}

export async function createTestDrive(
  input: TestDriveInput,
  userId?: string
): Promise<TestDriveRequest> {
  return withLatency(() => {
    const store = getDemoStore()
    const car = store.cars.find((candidate) => candidate.id === input.carId)
    if (!car) throw new Error("Veículo não encontrado.")

    const dealership = store.dealerships.find(
      (candidate) => candidate.id === input.dealershipId
    )
    if (!dealership) throw new Error("Concessionário não encontrado.")

    const request: TestDriveRequest = {
      id: `test-drive-${crypto.randomUUID()}`,
      userId,
      carId: car.id,
      carName: car.name,
      dealershipId: dealership.id,
      dealershipName: dealership.name,
      customerName: input.customerName,
      customerEmail: input.customerEmail,
      customerPhone: input.customerPhone,
      preferredDate: input.preferredDate,
      preferredSlot: input.preferredSlot,
      notes: input.notes,
      status: "pending",
      createdAt: new Date().toISOString(),
    }

    store.testDrives.unshift(request)
    return request
  })
}

export async function updateTestDriveStatus(
  id: string,
  status: TestDriveStatus
): Promise<TestDriveRequest> {
  return withLatency(() => {
    const request = getDemoStore().testDrives.find(
      (candidate) => candidate.id === id
    )
    if (!request) throw new Error("Pedido de test drive não encontrado.")
    request.status = status
    return request
  })
}

export async function rescheduleTestDrive(
  id: string,
  preferredDate: string,
  preferredSlot: TestDriveRequest["preferredSlot"]
): Promise<TestDriveRequest> {
  return withLatency(() => {
    const request = getDemoStore().testDrives.find(
      (candidate) => candidate.id === id
    )
    if (!request) throw new Error("Pedido de test drive não encontrado.")
    request.preferredDate = preferredDate
    request.preferredSlot = preferredSlot
    if (request.status === "cancelled") request.status = "pending"
    return request
  })
}
