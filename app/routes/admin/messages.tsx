import type { Route } from "./+types/messages"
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
import { formatDateTime } from "~/lib/format"
import { listMessages } from "~/services/messages.server"
import { requireRole } from "~/services/session.server"

const STATUS_LABELS = {
  new: "Nova",
  in_progress: "Em tratamento",
  resolved: "Resolvida",
} as const

export function meta() {
  return [
    { title: "Mensagens | Administração Hyundai Angola" },
    { name: "description", content: "Mensagens de contacto recebidas." },
  ]
}

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireRole(request, ["admin", "operator"])
  const messages = await listMessages()
  return { user, messages }
}

export default function AdminMessagesPage({ loaderData }: Route.ComponentProps) {
  return (
    <AdminLayout user={loaderData.user}>
      <PageHeader
        title="Mensagens"
        description="Pedidos de contacto e respectivo estado de tratamento."
      />

      <div className="rounded-xl border border-border bg-card p-4">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Data</TableHead>
              <TableHead>Nome</TableHead>
              <TableHead>Assunto</TableHead>
              <TableHead>Contacto</TableHead>
              <TableHead>Estado</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loaderData.messages.map((message) => (
              <TableRow key={message.id}>
                <TableCell>{formatDateTime(message.createdAt)}</TableCell>
                <TableCell className="font-medium">{message.name}</TableCell>
                <TableCell>{message.subject}</TableCell>
                <TableCell className="text-muted-foreground">
                  {message.email} · {message.phone}
                </TableCell>
                <TableCell>
                  <Badge variant="outline">{STATUS_LABELS[message.status]}</Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </AdminLayout>
  )
}
