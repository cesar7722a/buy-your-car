import type { Route } from "./+types/test-drives"
import { AccountLayout } from "~/components/layout/AccountLayout"
import { EmptyState } from "~/components/shared/EmptyState"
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
import { requireCustomerArea } from "~/services/session.server"
import { listTestDrives } from "~/services/test-drives.server"

const STATUS_LABELS = {
  pending: "Pendente",
  confirmed: "Confirmado",
  completed: "Concluído",
  cancelled: "Cancelado",
} as const

export function meta() {
  return [
    { title: "Os Meus Test Drives | Hyundai Angola" },
    { name: "description", content: "Consulte as suas marcações de test drive." },
  ]
}

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireCustomerArea(request)
  const testDrives = await listTestDrives({ userId: user.id })
  return { user, testDrives }
}

export default function AccountTestDrivesPage({ loaderData }: Route.ComponentProps) {
  return (
    <AccountLayout user={loaderData.user}>
      <PageHeader
        title="Os meus test drives"
        description="Marcações de demonstração associadas à sua conta."
      />

      {loaderData.testDrives.length === 0 ? (
        <EmptyState
          title="Sem marcações"
          description="Ainda não existem pedidos de test drive para esta conta."
        />
      ) : (
        <div className="rounded-xl border border-border bg-card p-4">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Veículo</TableHead>
                <TableHead>Concessionário</TableHead>
                <TableHead>Data pretendida</TableHead>
                <TableHead>Período</TableHead>
                <TableHead>Estado</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loaderData.testDrives.map((request) => (
                <TableRow key={request.id}>
                  <TableCell className="font-medium">Hyundai {request.carName}</TableCell>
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
      )}
    </AccountLayout>
  )
}
