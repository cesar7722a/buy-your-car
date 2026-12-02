import { Link } from "react-router"
import type { Route } from "./+types/dashboard"
import { AccountLayout } from "~/components/layout/AccountLayout"
import { PageHeader } from "~/components/shared/PageHeader"
import { StatusBadge } from "~/components/shared/StatusBadge"
import { Button } from "~/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card"
import { formatDate, formatKz } from "~/lib/format"
import { requireCustomerArea } from "~/services/session.server"
import { listOrders } from "~/services/orders.server"
import { listTestDrives } from "~/services/test-drives.server"
import { listFavoriteIds } from "~/services/favorites.server"

export function meta() {
  return [
    { title: "A Minha Conta | Hyundai Angola" },
    { name: "description", content: "Resumo da sua conta Hyundai Angola." },
  ]
}

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireCustomerArea(request)
  const [orders, testDrives, favoriteIds] = await Promise.all([
    listOrders({ userId: user.id }),
    listTestDrives({ userId: user.id }),
    listFavoriteIds(user.id),
  ])

  return { user, orders, testDrives, favoriteIds }
}

export default function AccountDashboardPage({ loaderData }: Route.ComponentProps) {
  const { user, orders, testDrives, favoriteIds } = loaderData
  const activeTestDrives = testDrives.filter(
    (request) => request.status === "pending" || request.status === "confirmed"
  )

  return (
    <AccountLayout user={user}>
      <PageHeader
        title={`Olá, ${user.name.split(" ")[0]}`}
        description="Consulte o estado dos pedidos, test drives e veículos favoritos."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Card size="sm">
          <CardHeader>
            <CardTitle>Pedidos</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-heading text-3xl font-bold">{orders.length}</p>
            <p className="text-sm text-muted-foreground">pedidos registados</p>
          </CardContent>
        </Card>
        <Card size="sm">
          <CardHeader>
            <CardTitle>Test drives</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-heading text-3xl font-bold">{activeTestDrives.length}</p>
            <p className="text-sm text-muted-foreground">marcações activas</p>
          </CardContent>
        </Card>
        <Card size="sm">
          <CardHeader>
            <CardTitle>Favoritos</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-heading text-3xl font-bold">{favoriteIds.length}</p>
            <p className="text-sm text-muted-foreground">veículos guardados</p>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle className="font-heading text-xl">Pedidos recentes</CardTitle>
          <Button variant="link" nativeButton={false} render={<Link to="/conta/pedidos" />}>
            Ver todos
          </Button>
        </CardHeader>
        <CardContent>
          {orders.length === 0 ? (
            <p className="text-sm text-muted-foreground">Ainda não existem pedidos.</p>
          ) : (
            <ul className="divide-y divide-border">
              {orders.slice(0, 4).map((order) => (
                <li key={order.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    <Link
                      to={`/conta/pedidos/${order.id}`}
                      className="font-medium text-foreground hover:text-primary"
                    >
                      {order.reference} · Hyundai {order.carName}
                    </Link>
                    <p className="text-sm text-muted-foreground">
                      {formatDate(order.createdAt)} · {formatKz(order.totalAoa)}
                    </p>
                  </div>
                  <StatusBadge status={order.status} />
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </AccountLayout>
  )
}
