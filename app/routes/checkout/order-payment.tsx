import { Link } from "react-router"
import type { Route } from "./+types/order-payment"
import { PublicLayout } from "~/components/layout/PublicLayout"
import { PageHeader } from "~/components/shared/PageHeader"
import { StatusBadge } from "~/components/shared/StatusBadge"
import { Button } from "~/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card"
import { formatKz } from "~/lib/format"
import { getOrderForUser } from "~/services/orders.server"
import { requireUser } from "~/services/session.server"
import { getSettings } from "~/services/settings.server"

export function meta() {
  return [
    { title: "Pagamento | Hyundai Angola" },
    { name: "description", content: "Instruções de pagamento por transferência bancária." },
  ]
}

export async function loader({ request, params }: Route.LoaderArgs) {
  const user = await requireUser(request)
  const [order, settings] = await Promise.all([
    getOrderForUser(params.id, user.id),
    getSettings(),
  ])

  if (!order) {
    throw new Response("Pedido não encontrado", {
      status: 404,
      statusText: "Pedido não encontrado",
    })
  }

  return { user, order, settings }
}

export default function OrderPaymentPage({ loaderData }: Route.ComponentProps) {
  const { order, settings } = loaderData

  return (
    <PublicLayout>
      <div className="section-padding">
        <div className="container-main max-w-3xl">
          <PageHeader
            title={`Pagamento do pedido ${order.reference}`}
            description="Dados bancários fictícios para simulação. Nunca efectue transferências reais."
          >
            <StatusBadge status={order.status} />
          </PageHeader>

          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="font-heading text-xl">Dados bancários</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p>
                  <span className="text-muted-foreground">Banco: </span>
                  {settings.bankDetails.bankName}
                </p>
                <p>
                  <span className="text-muted-foreground">Titular: </span>
                  {settings.bankDetails.accountHolder}
                </p>
                <p>
                  <span className="text-muted-foreground">IBAN: </span>
                  <span className="font-medium">{settings.bankDetails.iban}</span>
                </p>
                <p>
                  <span className="text-muted-foreground">SWIFT: </span>
                  {settings.bankDetails.swift}
                </p>
                <p className="rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground">
                  {settings.bankDetails.notice}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="font-heading text-xl">Resumo do pedido</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p>
                  <span className="text-muted-foreground">Veículo: </span>
                  Hyundai {order.carName} · {order.versionName}
                </p>
                <p>
                  <span className="text-muted-foreground">Total: </span>
                  <span className="font-medium">{formatKz(order.totalAoa)}</span>
                </p>
                <p>
                  <span className="text-muted-foreground">Prazo: </span>
                  {settings.paymentDeadlineHours} horas
                </p>
                <p className="text-xs text-muted-foreground">
                  A submissão de comprovativos será implementada na fase de pagamento.
                </p>
                <Button
                  variant="outline"
                  className="mt-2"
                  nativeButton={false}
                  render={<Link to={`/conta/pedidos/${order.id}`} />}
                >
                  Ver detalhe do pedido
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </PublicLayout>
  )
}
