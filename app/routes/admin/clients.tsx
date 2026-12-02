import type { Route } from "./+types/clients"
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
import { listUsersByRole } from "~/services/users.server"

export function meta() {
  return [
    { title: "Clientes | Administração Hyundai Angola" },
    { name: "description", content: "Lista de clientes registados." },
  ]
}

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireRole(request, ["admin", "operator"])
  const clients = await listUsersByRole("customer")
  return { user, clients }
}

export default function AdminClientsPage({ loaderData }: Route.ComponentProps) {
  return (
    <AdminLayout user={loaderData.user}>
      <PageHeader
        title="Clientes"
        description="Contas de cliente registadas na demonstração."
      />

      <div className="rounded-xl border border-border bg-card p-4">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Telemóvel</TableHead>
              <TableHead>Província</TableHead>
              <TableHead>Registo</TableHead>
              <TableHead>Email verificado</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loaderData.clients.map((client) => (
              <TableRow key={client.id}>
                <TableCell className="font-medium">{client.name}</TableCell>
                <TableCell>{client.email}</TableCell>
                <TableCell>{client.phone}</TableCell>
                <TableCell>{client.province}</TableCell>
                <TableCell>{formatDate(client.createdAt)}</TableCell>
                <TableCell>
                  <Badge variant={client.emailVerified ? "secondary" : "outline"}>
                    {client.emailVerified ? "Verificado" : "Pendente"}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </AdminLayout>
  )
}
