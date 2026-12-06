import { Link } from "react-router"
import { CalendarClock, Heart, Package, TriangleAlert } from "lucide-react"
import type { Route } from "./+types/dashboard"
import { AccountLayout } from "~/components/layout/AccountLayout"
import { EmptyState } from "~/components/shared/EmptyState"
import { PageHeader } from "~/components/shared/PageHeader"
import { StatusBadge } from "~/components/shared/StatusBadge"
import { Button } from "~/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card"
import { formatDate, formatDateInput, formatKz } from "~/lib/format"
import {
  canSubmitPaymentProof,
  isActiveOrder,
  paymentActionLabel,
} from "~/lib/order-status"
import { listOrders } from "~/services/orders.server"
import { listTestDrives } from "~/services/test-drives.server"
import { listFavoriteCarsDetailed } from "~/services/favorites.server"
import { getImageAssets } from "~/services/images.server"
import { requireCustomerArea } from "~/services/session.server"

export function meta() {
  return [
    { title: "A Minha Conta | Hyundai Angola" },
    { name: "description", content: "Resumo da sua conta Hyundai Angola." },
  ]
}

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireCustomerArea(request)
  const [orders, testDrives, favorites] = await Promise.all([
    listOrders({ userId: user.id }),
    listTestDrives({ userId: user.id }),
    listFavoriteCarsDetailed(user.id),
  ])

  const today = formatDateInput(new Date())
  const nextTestDrive = testDrives
    .filter(
      (request) =>
        (request.status === "pending" || request.status === "confirmed") &&
        request.preferredDate >= today
    )
    .sort((a, b) => a.preferredDate.localeCompare(b.preferredDate))[0]

  const actionOrder = orders.find((order) =>
    canSubmitPaymentProof(order.status)
  )
  const recentFavorites = favorites.slice(0, 3)
  const images = await getImageAssets(
    recentFavorites.map((favorite) => favorite.car.cardImageId)
  )

  return {
    user,
    orders,
    activeOrders: orders.filter((order) => isActiveOrder(order.status)),
    nextTestDrive,
    actionOrder,
    activeTestDriveCount: testDrives.filter(
      (request) => request.status === "pending" || request.status === "confirmed"
    ).length,
    favoriteCount: favorites.length,
    recentFavorites,
    images,
  }
}

export default function AccountDashboardPage({ loaderData }: Route.ComponentProps) {
  const {
    user,
    orders,
    activeOrders,
    nextTestDrive,
    actionOrder,
    activeTestDriveCount,
    favoriteCount,
    recentFavorites,
    images,
  } = loaderData

  return (
    <AccountLayout user={user}>
      <PageHeader
        title={`Olá, ${user.name.split(" ")[0]}`}
        description="Consulte o estado dos pedidos, test drives e veículos favoritos."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Card size="sm">
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>Pedidos activos</CardTitle>
            <Package className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="font-heading text-3xl font-bold">{activeOrders.length}</p>
            <p className="text-sm text-muted-foreground">
              {orders.length === 1
                ? "1 pedido no total"
                : `${orders.length} pedidos no total`}
            </p>
          </CardContent>
        </Card>

        <Card size="sm">
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>Próximo test drive</CardTitle>
            <CalendarClock className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {nextTestDrive ? (
              <>
                <p className="font-heading text-2xl font-bold">
                  {formatDate(nextTestDrive.preferredDate)}
                </p>
                <p className="text-sm text-muted-foreground">
                  Hyundai {nextTestDrive.carName} · {activeTestDriveCount} marcação(ões)
                </p>
              </>
            ) : (
              <>
                <p className="font-heading text-2xl font-bold">Sem marcações</p>
                <p className="text-sm text-muted-foreground">
                  {activeTestDriveCount} marcação(ões) activa(s)
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card size="sm">
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>Favoritos</CardTitle>
            <Heart className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="font-heading text-3xl font-bold">{favoriteCount}</p>
            <p className="text-sm text-muted-foreground">veículos guardados</p>
          </CardContent>
        </Card>
      </div>

      {actionOrder && (
        <Card className="mt-6 border-warning/40 bg-warning/5">
          <CardHeader className="flex-row items-start justify-between gap-3">
            <div className="space-y-1">
              <CardTitle className="flex items-center gap-2 font-heading text-xl">
                <TriangleAlert className="size-5 text-warning" />
                Pedido precisa de acção
              </CardTitle>
              <CardDescription>
                Pedido {actionOrder.reference} · Hyundai {actionOrder.carName}
              </CardDescription>
            </div>
            <StatusBadge status={actionOrder.status} />
          </CardHeader>
          <CardContent className="flex flex-wrap items-center justify-between gap-3 text-sm">
            <p className="text-muted-foreground">
              {actionOrder.status === "rejected"
                ? "O comprovativo foi rejeitado. Envie um novo ficheiro para continuar."
                : "Envie o comprovativo de transferência para validar o pagamento."}
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                nativeButton={false}
                render={<Link to={`/conta/pedidos/${actionOrder.id}`} />}
              >
                Ver detalhe
              </Button>
              <Button
                nativeButton={false}
                render={
                  <Link to={`/conta/pedidos/${actionOrder.id}/pagamento`} />
                }
              >
                {paymentActionLabel(actionOrder.status)}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="font-heading text-xl">Pedidos recentes</CardTitle>
            <Button variant="link" nativeButton={false} render={<Link to="/conta/pedidos" />}>
              Ver todos
            </Button>
          </CardHeader>
          <CardContent>
            {orders.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Ainda não existem pedidos.
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {orders.slice(0, 4).map((order) => (
                  <li
                    key={order.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3"
                  >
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

        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="font-heading text-xl">Favoritos recentes</CardTitle>
            <Button variant="link" nativeButton={false} render={<Link to="/conta/favoritos" />}>
              Ver todos
            </Button>
          </CardHeader>
          <CardContent>
            {recentFavorites.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Ainda não guardou veículos.
              </p>
            ) : (
              <ul className="space-y-3">
                {recentFavorites.map(({ car }) => {
                  const image = images[car.cardImageId]
                  return (
                    <li key={car.id}>
                      <Link
                        to={`/carros/${car.slug}`}
                        className="flex items-center gap-3 rounded-lg border border-border p-2 transition-colors hover:bg-muted/50"
                      >
                        <img
                          src={image?.url}
                          alt={image?.alt ?? car.name}
                          width={80}
                          height={60}
                          className="h-14 w-20 shrink-0 rounded-md object-cover"
                          loading="lazy"
                        />
                        <div className="min-w-0">
                          <p className="truncate font-medium">Hyundai {car.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {formatKz(
                              Math.min(
                                ...car.versions.map((version) => version.priceAoa)
                              )
                            )}
                          </p>
                        </div>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      {orders.length === 0 && recentFavorites.length === 0 && (
        <EmptyState
          className="mt-6"
          title="A sua conta está pronta"
          description="Explore o catálogo, guarde favoritos e acompanhe aqui os seus pedidos e test drives."
        >
          <Button nativeButton={false} render={<Link to="/carros" />}>
            Ver catálogo
          </Button>
        </EmptyState>
      )}
    </AccountLayout>
  )
}
