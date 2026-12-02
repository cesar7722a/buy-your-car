import { Link } from "react-router"
import type { Route } from "./+types/dashboard"
import { AdminLayout } from "~/components/layout/AdminLayout"
import { PageHeader } from "~/components/shared/PageHeader"
import { StatusBadge } from "~/components/shared/StatusBadge"
import { Button } from "~/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card"
import { formatDate, formatKz } from "~/lib/format"
import { listCars } from "~/services/cars.server"
import { listUsers } from "~/services/users.server"
import { listOrders } from "~/services/orders.server"
import { listTestDrives } from "~/services/test-drives.server"
import { listMessages } from "~/services/messages.server"
import { getStockSummary } from "~/services/stock.server"
import { requireRole } from "~/services/session.server"

export function meta() {
  return [
    { title: "Painel de Administração | Hyundai Angola" },
    { name: "description", content: "Resumo operacional da Hyundai Angola." },
  ]
}

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireRole(request, ["admin", "operator"])
  const [cars, users, orders, testDrives, messages, stock] = await Promise.all([
    listCars({ includeArchived: true }),
    listUsers(),
    listOrders(),
    listTestDrives(),
    listMessages(),
    getStockSummary(),
  ])

  return { user, cars, users, orders, testDrives, messages, stock }
}

export default function AdminDashboardPage({ loaderData }: Route.ComponentProps) {
  const { user, cars, users, orders, testDrives, messages, stock } = loaderData
  const openOrders = orders.filter(
    (order) => order.status !== "completed" && order.status !== "cancelled"
  )
  const pendingMessages = messages.filter((message) => message.status === "new")

  return (
    <AdminLayout user={user}>
      <PageHeader
        title="Resumo"
        description="Visão geral de veículos, stock, pedidos e pedidos de contacto."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card size="sm">
          <CardHeader>
            <CardTitle>Veículos</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-heading text-3xl font-bold">{cars.length}</p>
            <p className="text-sm text-muted-foreground">modelos registados</p>
          </CardContent>
        </Card>
        <Card size="sm">
          <CardHeader>
            <CardTitle>Stock</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-heading text-3xl font-bold">{stock.totalUnits}</p>
            <p className="text-sm text-muted-foreground">
              {stock.outOfStockEntries} combinações esgotadas
            </p>
          </CardContent>
        </Card>
        <Card size="sm">
          <CardHeader>
            <CardTitle>Pedidos abertos</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-heading text-3xl font-bold">{openOrders.length}</p>
            <p className="text-sm text-muted-foreground">de {orders.length} pedidos</p>
          </CardContent>
        </Card>
        <Card size="sm">
          <CardHeader>
            <CardTitle>Clientes</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-heading text-3xl font-bold">{users.length}</p>
            <p className="text-sm text-muted-foreground">utilizadores registados</p>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="font-heading text-xl">Pedidos recentes</CardTitle>
            <Button variant="link" nativeButton={false} render={<Link to="/admin/pedidos" />}>
              Ver todos
            </Button>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-border">
              {orders.slice(0, 5).map((order) => (
                <li key={order.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div>
                    <Link
                      to={`/admin/pedidos/${order.id}`}
                      className="font-medium hover:text-primary"
                    >
                      {order.reference} · {order.customerName}
                    </Link>
                    <p className="text-sm text-muted-foreground">
                      Hyundai {order.carName} · {formatKz(order.totalAoa)} · {formatDate(order.createdAt)}
                    </p>
                  </div>
                  <StatusBadge status={order.status} />
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-xl">Operação</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p>
              <span className="text-muted-foreground">Test drives pendentes: </span>
              {testDrives.filter((request) => request.status === "pending").length}
            </p>
            <p>
              <span className="text-muted-foreground">Mensagens novas: </span>
              {pendingMessages.length}
            </p>
            <p>
              <span className="text-muted-foreground">Stock baixo: </span>
              {stock.lowStockEntries} combinações com 1–2 unidades
            </p>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  )
}
