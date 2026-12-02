import { Link } from "react-router"
import type { Route } from "./+types/orders"
import { AdminLayout } from "~/components/layout/AdminLayout"
import { PageHeader } from "~/components/shared/PageHeader"
import { StatusBadge } from "~/components/shared/StatusBadge"
import { Button } from "~/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table"
import { formatDate, formatKz } from "~/lib/format"
import { listOrders } from "~/services/orders.server"
import { requireRole } from "~/services/session.server"

export function meta() {
  return [
    { title: "Pedidos | Administração Hyundai Angola" },
    { name: "description", content: "Gestão de pedidos de compra." },
  ]
}

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireRole(request, ["admin", "operator"])
  const orders = await listOrders()
  return { user, orders }
}

export default function AdminOrdersPage({ loaderData }: Route.ComponentProps) {
  return (
    <AdminLayout user={loaderData.user}>
      <PageHeader
        title="Pedidos"
        description="Todos os pedidos, comprovativos e estados."
      />

      <div className="rounded-xl border border-border bg-card p-4">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Referência</TableHead>
              <TableHead>Cliente</TableHead>
              <TableHead>Veículo</TableHead>
              <TableHead>Data</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="text-right">Acção</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loaderData.orders.map((order) => (
              <TableRow key={order.id}>
                <TableCell className="font-medium">{order.reference}</TableCell>
                <TableCell>{order.customerName}</TableCell>
                <TableCell>Hyundai {order.carName}</TableCell>
                <TableCell>{formatDate(order.createdAt)}</TableCell>
                <TableCell>{formatKz(order.totalAoa)}</TableCell>
                <TableCell>
                  <StatusBadge status={order.status} />
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="link"
                    nativeButton={false}
                    render={<Link to={`/admin/pedidos/${order.id}`} />}
                  >
                    Abrir
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </AdminLayout>
  )
}
