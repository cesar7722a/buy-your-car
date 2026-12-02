import { Link } from "react-router"
import type { Route } from "./+types/order-detail"
import { AdminLayout } from "~/components/layout/AdminLayout"
import { PageHeader } from "~/components/shared/PageHeader"
import { StatusBadge } from "~/components/shared/StatusBadge"
import { Button } from "~/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card"
import { formatDateTime, formatKz } from "~/lib/format"
import { getOrderById } from "~/services/orders.server"
import { requireRole } from "~/services/session.server"

export function meta() {
  return [
    { title: "Detalhe do Pedido | Administração" },
    { name: "description", content: "Detalhe operacional do pedido." },
  ]
}

export async function loader({ request, params }: Route.LoaderArgs) {
  const user = await requireRole(request, ["admin"])
  const order = await getOrderById(params.id)

  if (!order) {
    throw new Response("Pedido não encontrado", {
      status: 404,
      statusText: "Pedido não encontrado",
    })
  }

  return { user, order }
}

export default function AdminOrderDetailPage({ loaderData }: Route.ComponentProps) {
  const { user, order } = loaderData

  return (
    <AdminLayout user={user}>
      <PageHeader
        title={`Pedido ${order.reference}`}
        description="Dados do cliente, veículo, pagamento e histórico."
      >
        <Button variant="outline" nativeButton={false} render={<Link to="/admin/pedidos" />}>
          Voltar
        </Button>
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="font-heading text-xl">Cliente</CardTitle>
            <StatusBadge status={order.status} />
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>
              <span className="text-muted-foreground">Nome: </span>
              {order.customerName}
            </p>
            <p>
              <span className="text-muted-foreground">Email: </span>
              {order.customerEmail}
            </p>
            <p>
              <span className="text-muted-foreground">Telemóvel: </span>
              {order.customerPhone}
            </p>
            <p>
              <span className="text-muted-foreground">NIF: </span>
              {order.customerNif}
            </p>
            <p>
              <span className="text-muted-foreground">Concessionário: </span>
              {order.dealershipName}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-xl">Veículo e valores</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>
              <span className="text-muted-foreground">Veículo: </span>
              Hyundai {order.carName} · {order.versionName}
            </p>
            <p>
              <span className="text-muted-foreground">Cor: </span>
              {order.colorName}
            </p>
            <p>
              <span className="text-muted-foreground">Total: </span>
              {formatKz(order.totalAoa)}
            </p>
            <p>
              <span className="text-muted-foreground">Criado: </span>
              {formatDateTime(order.createdAt)}
            </p>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="font-heading text-xl">Histórico</CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="space-y-4">
              {order.history.map((item) => (
                <li key={item.id} className="border-l-2 border-primary/30 pl-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={item.status} />
                    <span className="text-xs text-muted-foreground">
                      {formatDateTime(item.createdAt)}
                    </span>
                  </div>
                  <p className="mt-1 text-sm">{item.note}</p>
                  <p className="text-xs text-muted-foreground">{item.actorName}</p>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  )
}
