import type { Route } from "./+types/test-drives"
import { AdminLayout } from "~/components/layout/AdminLayout"
import { PageHeader } from "~/components/shared/PageHeader"
import { Badge } from "~/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table"
import { formatDate } from "~/lib/format"
import { requireRole } from "~/services/session.server"
import { listTestDrives } from "~/services/test-drives.server"

const STATUS_LABELS = {
  pending: "Pendente",
  confirmed: "Confirmado",
  completed: "Concluído",
  cancelled: "Cancelado",
} as const

export function meta() {
  return [
    { title: "Test Drives | Administração Hyundai Angola" },
    { name: "description", content: "Gestão de pedidos de test drive." },
  ]
}

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireRole(request, ["admin", "operator"])
  const testDrives = await listTestDrives()
  return { user, testDrives }
}

export default function AdminTestDrivesPage({ loaderData }: Route.ComponentProps) {
  return (
    <AdminLayout user={loaderData.user}>
      <PageHeader
        title="Test drives"
        description="Marcações recebidas e respectivo estado."
      />

      <div className="rounded-xl border border-border bg-card p-4">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Cliente</TableHead>
              <TableHead>Veículo</TableHead>
              <TableHead>Concessionário</TableHead>
              <TableHead>Data</TableHead>
              <TableHead>Período</TableHead>
              <TableHead>Estado</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loaderData.testDrives.map((request) => (
              <TableRow key={request.id}>
                <TableCell className="font-medium">{request.customerName}</TableCell>
                <TableCell>Hyundai {request.carName}</TableCell>
                <TableCell>{request.dealershipName}</TableCell>
                <TableCell>{formatDate(request.preferredDate)}</TableCell>
                <TableCell>{request.preferredSlot}</TableCell>
                <TableCell>
                  <Badge variant="outline">{STATUS_LABELS[request.status]}</Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </AdminLayout>
  )
}
