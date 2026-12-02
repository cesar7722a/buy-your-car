import { Link } from "react-router"
import type { Route } from "./+types/orders"
import { AccountLayout } from "~/components/layout/AccountLayout"
import { EmptyState } from "~/components/shared/EmptyState"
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
import { requireCustomerArea } from "~/services/session.server"

export function meta() {
  return [
    { title: "Os Meus Pedidos | Hyundai Angola" },
    { name: "description", content: "Acompanhe os seus pedidos de veículos." },
  ]
}

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireCustomerArea(request)
  const orders = await listOrders({ userId: user.id })
  return { user, orders }
}

export default function AccountOrdersPage({ loaderData }: Route.ComponentProps) {
  return (
    <AccountLayout user={loaderData.user}>
      <PageHeader
        title="Os meus pedidos"
        description="Consulte referências, valores e estado de cada pedido."
      />

      {loaderData.orders.length === 0 ? (
        <EmptyState
          title="Ainda não tem pedidos"
          description="Explore o catálogo e inicie a compra de um veículo."
        >
          <Button nativeButton={false} render={<Link to="/carros" />}>
            Ver catálogo
          </Button>
        </EmptyState>
      ) : (
        <div className="rounded-xl border border-border bg-card p-4">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Referência</TableHead>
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
                  <TableCell>
                    Hyundai {order.carName} · {order.versionName}
                  </TableCell>
                  <TableCell>{formatDate(order.createdAt)}</TableCell>
                  <TableCell>{formatKz(order.totalAoa)}</TableCell>
                  <TableCell>
                    <StatusBadge status={order.status} />
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="link"
                      nativeButton={false}
                      render={<Link to={`/conta/pedidos/${order.id}`} />}
                    >
                      Ver detalhe
                    </Button>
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
