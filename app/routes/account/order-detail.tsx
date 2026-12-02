import { Form, Link, data, redirect } from "react-router"
import type { Route } from "./+types/order-detail"
import { AccountLayout } from "~/components/layout/AccountLayout"
import { PageHeader } from "~/components/shared/PageHeader"
import { StatusBadge } from "~/components/shared/StatusBadge"
import { Alert, AlertDescription, AlertTitle } from "~/components/ui/alert"
import { Button } from "~/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card"
import { formatDateTime, formatKz } from "~/lib/format"
import { canCustomerCancel, canSubmitPaymentProof } from "~/lib/order-status"
import { getOrderById, cancelOrder } from "~/services/orders.server"
import { requireCustomerArea } from "~/services/session.server"

export function meta() {
  return [
    { title: "Detalhe do Pedido | Hyundai Angola" },
    { name: "description", content: "Detalhe do pedido de veículo." },
  ]
}

export async function loader({ request, params }: Route.LoaderArgs) {
  const user = await requireCustomerArea(request)
  const order = await getOrderById(params.id)

  if (!order) {
    throw new Response("Pedido não encontrado", {
      status: 404,
      statusText: "Pedido não encontrado",
    })
  }

  if (order.userId !== user.id) {
    throw new Response("Pedido não autorizado", {
      status: 403,
      statusText: "Não tem permissão para aceder a este pedido.",
    })
  }

  return {
    user,
    order,
    cancelled: new URL(request.url).searchParams.get("cancelado") === "1",
  }
}

export async function action({ request, params }: Route.ActionArgs) {
  const user = await requireCustomerArea(request)
  const order = await getOrderById(params.id)

  if (!order) {
    throw new Response("Pedido não encontrado", {
      status: 404,
      statusText: "Pedido não encontrado",
    })
  }

  if (order.userId !== user.id) {
    throw new Response("Pedido não autorizado", {
      status: 403,
      statusText: "Não tem permissão para aceder a este pedido.",
    })
  }

  const formData = await request.formData()
  if (String(formData.get("intent") ?? "") === "cancel") {
    try {
      await cancelOrder(order.id, user.id)
      return redirect(`/conta/pedidos/${order.id}?cancelado=1`)
    } catch (error) {
      return data(
        {
          formError:
            error instanceof Error
              ? error.message
              : "Não foi possível cancelar o pedido.",
        },
        { status: 400 }
      )
    }
  }

  return data({ formError: "Acção inválida." }, { status: 400 })
}

export default function OrderDetailPage({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  const { user, order, cancelled } = loaderData
  const canCancel = canCustomerCancel(order.status)
  const canPay = canSubmitPaymentProof(order.status)

  return (
    <AccountLayout user={user}>
      <PageHeader
        title={`Pedido ${order.reference}`}
        description="Acompanhe a evolução do pedido e os dados de pagamento."
      >
        <Button variant="outline" nativeButton={false} render={<Link to="/conta/pedidos" />}>
          Voltar aos pedidos
        </Button>
      </PageHeader>

      {cancelled && (
        <Alert className="mb-6">
          <AlertTitle>Pedido cancelado</AlertTitle>
          <AlertDescription>
            O pedido foi cancelado e a unidade de stock foi libertada.
          </AlertDescription>
        </Alert>
      )}

      {actionData?.formError && (
        <Alert variant="destructive" className="mb-6">
          <AlertTitle>Não foi possível actualizar o pedido</AlertTitle>
          <AlertDescription>{actionData.formError}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle className="font-heading text-xl">Resumo do veículo</CardTitle>
              <StatusBadge status={order.status} />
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
                <span className="text-muted-foreground">Concessionário: </span>
                {order.dealershipName}
              </p>
              <p>
                <span className="text-muted-foreground">Criado em: </span>
                {formatDateTime(order.createdAt)}
              </p>
            </CardContent>
          </Card>

          <Card>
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

          {order.proof && (
            <Card>
              <CardHeader>
                <CardTitle className="font-heading text-xl">Comprovativo de pagamento</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p>
                  <span className="text-muted-foreground">Ficheiro: </span>
                  {order.proof.fileName}
                </p>
                <p>
                  <span className="text-muted-foreground">Submetido em: </span>
                  {formatDateTime(order.proof.submittedAt)}
                </p>
                {order.proof.notes && (
                  <p>
                    <span className="text-muted-foreground">Notas: </span>
                    {order.proof.notes}
                  </p>
                )}
                {order.proof.rejectionReason && (
                  <p className="text-destructive">{order.proof.rejectionReason}</p>
                )}
                <Button
                  variant="outline"
                  nativeButton={false}
                  render={
                    <a
                      href={order.proof.fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      download={order.proof.fileName}
                    />
                  }
                >
                  Ver comprovativo
                </Button>
              </CardContent>
            </Card>
          )}
        </div>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle className="font-heading text-xl">Valores</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between gap-3">
              <span className="text-muted-foreground">Versão</span>
              <span>{formatKz(order.basePriceAoa)}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-muted-foreground">Acessórios</span>
              <span>{formatKz(order.accessoriesTotalAoa)}</span>
            </div>
            <div className="flex justify-between gap-3 border-t border-border pt-2 font-semibold">
              <span>Total</span>
              <span>{formatKz(order.totalAoa)}</span>
            </div>
            <p className="pt-2 text-xs text-muted-foreground">
              Valores fictícios de demonstração.
            </p>
            {canPay && (
              <Button
                className="mt-3 w-full"
                nativeButton={false}
                render={
                  <Link to={`/conta/pedidos/${order.id}/pagamento`} />
                }
              >
                Continuar pagamento
              </Button>
            )}
            {canCancel && (
              <Form method="post" className="mt-3">
                <input type="hidden" name="intent" value="cancel" />
                <Button type="submit" variant="destructive" className="w-full">
                  Cancelar pedido
                </Button>
              </Form>
            )}
          </CardContent>
        </Card>
      </div>
    </AccountLayout>
  )
}
