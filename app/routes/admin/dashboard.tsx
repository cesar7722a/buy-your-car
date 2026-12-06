import { Link, redirect } from "react-router"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"
import type { Route } from "./+types/dashboard"
import { AdminLayout } from "~/components/layout/AdminLayout"
import { PageHeader } from "~/components/shared/PageHeader"
import { StatusBadge } from "~/components/shared/StatusBadge"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "~/components/ui/chart"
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

const MONTH_LABELS = new Intl.DateTimeFormat("pt-AO", {
  month: "short",
  year: "2-digit",
  timeZone: "Africa/Luanda",
})

function lastMonths(count: number): { key: string; label: string }[] {
  const result: { key: string; label: string }[] = []
  const now = new Date()
  for (let index = count - 1; index >= 0; index -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - index, 1)
    result.push({
      key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`,
      label: MONTH_LABELS.format(date).replace(".", ""),
    })
  }
  return result
}

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireRole(request, ["admin", "operator"])
  if (user.role === "operator") throw redirect("/admin/pedidos")

  const [cars, users, orders, testDrives, messages, stock] = await Promise.all([
    listCars({ includeArchived: true }),
    listUsers(),
    listOrders(),
    listTestDrives(),
    listMessages(),
    getStockSummary(),
  ])

  const completed = orders.filter((order) => order.status === "completed")
  const revenue = completed.reduce((total, order) => total + order.totalAoa, 0)
  const months = lastMonths(6)
  const salesByMonth = months.map((month) => {
    const monthOrders = completed.filter((order) =>
      order.createdAt.startsWith(month.key)
    )
    return {
      month: month.label,
      total: monthOrders.reduce((total, order) => total + order.totalAoa, 0),
      quantity: monthOrders.length,
    }
  })

  return {
    user,
    cars,
    users,
    orders,
    testDrives,
    messages,
    stock,
    revenue,
    salesByMonth,
  }
}

const chartConfig = {
  total: {
    label: "Vendas concluídas",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig

export default function AdminDashboardPage({ loaderData }: Route.ComponentProps) {
  const { user, cars, users, orders, testDrives, messages, stock, revenue, salesByMonth } =
    loaderData
  const openOrders = orders.filter(
    (order) => order.status !== "completed" && order.status !== "cancelled"
  )
  const pendingMessages = messages.filter((message) => message.status === "new")
  const pendingTestDrives = testDrives.filter(
    (request) => request.status === "pending"
  )

  return (
    <AdminLayout user={user}>
      <PageHeader
        title="Resumo"
        description="Visão geral de veículos, stock, pedidos e pedidos de contacto."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card size="sm">
          <CardHeader>
            <CardTitle>Vendas concluídas</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-heading text-2xl font-bold">{formatKz(revenue)}</p>
            <p className="text-sm text-muted-foreground">
              {orders.filter((order) => order.status === "completed").length}{" "}
              pedidos concluídos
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
            <CardTitle>Stock</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-heading text-3xl font-bold">{stock.totalUnits}</p>
            <p className="text-sm text-muted-foreground">
              {stock.outOfStockEntries} combinações esgotadas ·{" "}
              {stock.lowStockEntries} com stock baixo
            </p>
          </CardContent>
        </Card>
        <Card size="sm">
          <CardHeader>
            <CardTitle>Clientes</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-heading text-3xl font-bold">{users.length}</p>
            <p className="text-sm text-muted-foreground">
              {cars.length} veículos · {pendingMessages.length} mensagens novas
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-xl">
              Vendas concluídas nos últimos 6 meses
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-72 w-full">
              <BarChart data={salesByMonth} margin={{ left: 8, right: 8 }}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="month" tickLine={false} axisLine={false} />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={52}
                  tickFormatter={(value: number) =>
                    `${Math.round(value / 1_000_000)}M`
                  }
                />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      formatter={(value) => formatKz(Number(value))}
                    />
                  }
                />
                <Bar
                  dataKey="total"
                  fill="var(--color-total)"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="font-heading text-xl">Operação</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <p>
                <span className="text-muted-foreground">Test drives pendentes: </span>
                {pendingTestDrives.length}
              </p>
              <p>
                <span className="text-muted-foreground">Mensagens novas: </span>
                {pendingMessages.length}
              </p>
              <p>
                <span className="text-muted-foreground">Stock baixo: </span>
                {stock.lowStockEntries} combinações com 1–2 unidades
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                <Button
                  size="sm"
                  variant="outline"
                  nativeButton={false}
                  render={<Link to="/admin/test-drives" />}
                >
                  Ver test drives
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  nativeButton={false}
                  render={<Link to="/admin/mensagens" />}
                >
                  Ver mensagens
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle className="font-heading text-xl">Pedidos recentes</CardTitle>
              <Button
                variant="link"
                nativeButton={false}
                render={<Link to="/admin/pedidos" />}
              >
                Ver todos
              </Button>
            </CardHeader>
            <CardContent>
              <ul className="divide-y divide-border">
                {orders.slice(0, 5).map((order) => (
                  <li
                    key={order.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-3"
                  >
                    <div>
                      <Link
                        to={`/admin/pedidos/${order.id}`}
                        className="font-medium hover:text-primary"
                      >
                        {order.reference} · {order.customerName}
                      </Link>
                      <p className="text-sm text-muted-foreground">
                        Hyundai {order.carName} · {formatKz(order.totalAoa)} ·{" "}
                        {formatDate(order.createdAt)}
                      </p>
                    </div>
                    <StatusBadge status={order.status} />
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminLayout>
  )
}
