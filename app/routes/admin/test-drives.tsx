import { Form, redirect } from "react-router"
import { CalendarDays, Mail, MapPin, Phone } from "lucide-react"
import type { Route } from "./+types/test-drives"
import { ConfirmSubmit } from "~/components/admin/ConfirmSubmit"
import { AdminLayout } from "~/components/layout/AdminLayout"
import { EmptyState } from "~/components/shared/EmptyState"
import { PageHeader } from "~/components/shared/PageHeader"
import { Badge } from "~/components/ui/badge"
import { Button } from "~/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "~/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/dialog"
import { Input } from "~/components/ui/input"
import { feedbackPath } from "~/lib/feedback"
import { formatDate, formatDateTime } from "~/lib/format"
import { requireRole } from "~/services/session.server"
import {
  listTestDrives,
  rescheduleTestDrive,
  updateTestDriveStatus,
} from "~/services/test-drives.server"
import type { TestDriveRequest } from "~/types"

export function meta() {
  return [
    { title: "Test Drives | Administração Hyundai Angola" },
    { name: "description", content: "Gestão de pedidos de test drive." },
  ]
}

const STATUS_LABELS = {
  pending: "Pendente",
  confirmed: "Confirmado",
  completed: "Concluído",
  cancelled: "Cancelado",
} as const

const SLOT_OPTIONS = ["Manhã (09h–12h)", "Tarde (14h–17h)"] as const

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireRole(request, ["admin", "operator"])
  const testDrives = await listTestDrives()
  return { user, testDrives }
}

export async function action({ request }: Route.ActionArgs) {
  await requireRole(request, ["admin", "operator"])
  const formData = await request.formData()
  const intent = String(formData.get("intent") ?? "")
  const id = String(formData.get("id") ?? "")

  try {
    switch (intent) {
      case "confirm":
        await updateTestDriveStatus(id, "confirmed")
        break
      case "complete":
        await updateTestDriveStatus(id, "completed")
        break
      case "cancel":
        await updateTestDriveStatus(id, "cancelled")
        break
      case "reschedule": {
        const date = String(formData.get("preferredDate") ?? "")
        const slot = String(formData.get("preferredSlot") ?? "")
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
          throw new Error("Indique uma data válida.")
        }
        if (!SLOT_OPTIONS.includes(slot as (typeof SLOT_OPTIONS)[number])) {
          throw new Error("Seleccione um período válido.")
        }
        await rescheduleTestDrive(
          id,
          date,
          slot as TestDriveRequest["preferredSlot"]
        )
        break
      }
      default:
        throw new Error("Acção inválida.")
    }
  } catch (error) {
    return redirect(
      feedbackPath(
        "/admin/test-drives",
        "error",
        error instanceof Error
          ? error.message
          : "Não foi possível actualizar o test drive."
      )
    )
  }

  const messages: Record<string, string> = {
    confirm: "Test drive confirmado.",
    complete: "Test drive concluído.",
    cancel: "Test drive cancelado.",
    reschedule: "Test drive reagendado.",
  }

  return redirect(
    feedbackPath(
      "/admin/test-drives",
      "success",
      messages[intent] ?? "Test drive actualizado."
    )
  )
}

function statusVariant(status: TestDriveRequest["status"]) {
  if (status === "confirmed") return "secondary" as const
  if (status === "cancelled") return "destructive" as const
  if (status === "completed") return "outline" as const
  return "outline" as const
}

function RescheduleDialog({ request }: { request: TestDriveRequest }) {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" size="sm" />}>
        Reagendar
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Reagendar test drive</DialogTitle>
          <DialogDescription>
            Escolha a nova data e período para {request.customerName}.
          </DialogDescription>
        </DialogHeader>
        <Form method="post" className="space-y-4">
          <input type="hidden" name="intent" value="reschedule" />
          <input type="hidden" name="id" value={request.id} />
          <label className="block text-sm font-medium">
            Data
            <Input
              type="date"
              name="preferredDate"
              defaultValue={request.preferredDate}
              required
              className="mt-1"
            />
          </label>
          <label className="block text-sm font-medium">
            Período
            <select
              name="preferredSlot"
              defaultValue={request.preferredSlot}
              className="mt-1 h-11 w-full rounded-md border border-input bg-transparent px-2.5 text-sm"
            >
              {SLOT_OPTIONS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </label>
          <DialogFooter>
            <Button type="submit">Guardar reagendamento</Button>
          </DialogFooter>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

export default function AdminTestDrivesPage({ loaderData }: Route.ComponentProps) {
  return (
    <AdminLayout user={loaderData.user}>
      <PageHeader
        title="Test drives"
        description="Marcações recebidas, contactos e respectivo estado."
      />

      {loaderData.testDrives.length === 0 ? (
        <EmptyState
          title="Sem pedidos de test drive"
          description="As novas marcações aparecerão aqui."
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {loaderData.testDrives.map((request) => (
            <Card key={request.id}>
              <CardHeader className="flex-row items-start justify-between gap-3">
                <div>
                  <CardTitle className="font-heading text-lg">
                    {request.customerName}
                  </CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Hyundai {request.carName} · registado em{" "}
                    {formatDateTime(request.createdAt)}
                  </p>
                </div>
                <Badge variant={statusVariant(request.status)}>
                  {STATUS_LABELS[request.status]}
                </Badge>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div className="grid gap-2 sm:grid-cols-2">
                  <p className="flex items-center gap-2">
                    <CalendarDays className="size-4 text-muted-foreground" />
                    {formatDate(request.preferredDate)} ·{" "}
                    {request.preferredSlot}
                  </p>
                  <p className="flex items-center gap-2">
                    <MapPin className="size-4 text-muted-foreground" />
                    {request.dealershipName}
                  </p>
                  <p className="flex items-center gap-2">
                    <Phone className="size-4 text-muted-foreground" />
                    {request.customerPhone}
                  </p>
                  <p className="flex items-center gap-2 break-all">
                    <Mail className="size-4 text-muted-foreground" />
                    {request.customerEmail}
                  </p>
                </div>

                {request.notes && (
                  <p className="rounded-lg bg-muted/50 p-3 text-muted-foreground">
                    {request.notes}
                  </p>
                )}

                <div className="flex flex-wrap gap-2">
                  {request.status === "pending" && (
                    <Form method="post">
                      <input type="hidden" name="intent" value="confirm" />
                      <input type="hidden" name="id" value={request.id} />
                      <Button type="submit" size="sm">
                        Confirmar
                      </Button>
                    </Form>
                  )}
                  {request.status === "confirmed" && (
                    <Form method="post">
                      <input type="hidden" name="intent" value="complete" />
                      <input type="hidden" name="id" value={request.id} />
                      <Button type="submit" size="sm">
                        Marcar como concluído
                      </Button>
                    </Form>
                  )}
                  {request.status !== "cancelled" &&
                    request.status !== "completed" && (
                      <RescheduleDialog request={request} />
                    )}
                  {request.status !== "cancelled" &&
                    request.status !== "completed" && (
                      <ConfirmSubmit
                        intent="cancel"
                        title="Cancelar test drive"
                        description={`A marcação de ${request.customerName} será cancelada.`}
                        triggerLabel="Cancelar"
                        confirmLabel="Cancelar test drive"
                        hiddenFields={[{ name: "id", value: request.id }]}
                      />
                    )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </AdminLayout>
  )
}
