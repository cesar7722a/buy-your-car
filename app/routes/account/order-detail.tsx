import { Form, Link, data, redirect } from "react-router"
import {
  CircleCheck,
  CircleDot,
  FileText,
  ShieldCheck,
  XCircle,
} from "lucide-react"
import type { Route } from "./+types/order-detail"
import { AccountLayout } from "~/components/layout/AccountLayout"
import { PageHeader } from "~/components/shared/PageHeader"
import { StatusBadge } from "~/components/shared/StatusBadge"
import { Alert, AlertDescription, AlertTitle } from "~/components/ui/alert"
import { Button } from "~/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card"
import { Separator } from "~/components/ui/separator"
import { formatDateTime, formatKz } from "~/lib/format"
import {
  canCustomerCancel,
  canSubmitPaymentProof,
  paymentActionLabel,
} from "~/lib/order-status"
import { getCarById } from "~/services/cars.server"
import { cancelOrder, getOrderById } from "~/services/orders.server"
import { requireCustomerArea } from "~/services/session.server"
import type { CarAccessory } from "~/types"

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

  const car = await getCarById(order.carId)
  const accessories: CarAccessory[] =
    car?.accessories.filter((accessory) =>
      order.accessoryIds.includes(accessory.id)
    ) ?? []

  return {
    user,
    order,
    accessories,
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
  const { user, order, accessories, cancelled } = loaderData
  const canCancel = canCustomerCancel(order.status)
  const canPay = canSubmitPaymentProof(order.status)
  const isRejected = order.status === "rejected"

  return (
    <AccountLayout user={user}>
      <PageHeader
        title={`Pedido ${order.reference}`}
        description="Acompanhe a evolução do pedido e os dados de pagamento."
      >
        <Button
          variant="outline"
          nativeButton={false}
          render={<Link to="/conta/pedidos" />}
        >
          Voltar aos pedidos
        </Button>
      </PageHeader>

      {cancelled && (
        <Alert className="mb-6">
          <CircleCheck className="text-success" />
          <AlertTitle>Pedido cancelado</AlertTitle>
          <AlertDescription>
            O pedido foi cancelado e a unidade de stock foi libertada.
          </AlertDescription>
        </Alert>
      )}

      {actionData?.formError && (
        <Alert variant="destructive" className="mb-6">
          <XCircle />
          <AlertTitle>Não foi possível actualizar o pedido</AlertTitle>
          <AlertDescription>{actionData.formError}</AlertDescription>
        </Alert>
      )}

      {isRejected && order.proof?.rejectionReason && (
        <Alert variant="destructive" className="mb-6">
          <XCircle />
          <AlertTitle>Comprovativo rejeitado</AlertTitle>
          <AlertDescription>{order.proof.rejectionReason}</AlertDescription>
        </Alert>
      )}

      {canPay && (
        <Alert className="mb-6">
          <CircleDot className="text-warning" />
          <AlertTitle>
            {isRejected ? "Reenvie o comprovativo" : "Pagamento pendente"}
          </AlertTitle>
          <AlertDescription className="flex flex-wrap items-center gap-3">
            <span>
              {isRejected
                ? "Corrija o problema indicado e envie um novo comprovativo."
                : "Efectue a transferência bancária e envie o comprovativo para validar o pagamento."}
            </span>
            <Button
              size="sm"
              nativeButton={false}
              render={
                <Link to={`/conta/pedidos/${order.id}/pagamento`} />
              }
            >
              {paymentActionLabel(order.status)}
            </Button>
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle className="font-heading text-xl">
                Resumo do veículo
              </CardTitle>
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
              <p>
                <span className="text-muted-foreground">Actualizado em: </span>
                {formatDateTime(order.updatedAt)}
              </p>

              {accessories.length > 0 && (
                <div className="pt-2">
                  <Separator className="mb-2" />
                  <p className="text-muted-foreground">Acessórios</p>
                  <ul className="mt-1 space-y-1">
                    {accessories.map((accessory) => (
                      <li
                        key={accessory.id}
                        className="flex justify-between gap-3"
                      >
                        <span>{accessory.name}</span>
                        <span>{formatKz(accessory.priceAoa)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="font-heading text-xl">
                Dados do comprador
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <p className="text-muted-foreground">Nome</p>
                <p className="font-medium">{order.customerName}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Email</p>
                <p className="font-medium">{order.customerEmail}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Telemóvel</p>
                <p className="font-medium">{order.customerPhone}</p>
              </div>
              <div>
                <p className="text-muted-foreground">NIF</p>
                <p className="font-medium">{order.customerNif}</p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-muted-foreground">BI</p>
                <p className="font-medium">{order.customerBi}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="font-heading text-xl">
                Linha do tempo
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="relative ml-1 space-y-6 border-l border-border pl-6">
                {order.history.map((item, index) => {
                  const isLatest = index === order.history.length - 1
                  return (
                    <li key={item.id} className="relative">
                      <span
                        className={
                          isLatest
                            ? "absolute top-1 -left-[31px] size-3 rounded-full border-2 border-background bg-primary"
                            : "absolute top-1 -left-[31px] size-3 rounded-full border-2 border-background bg-muted-foreground/50"
                        }
                        aria-hidden="true"
                      />
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={item.status} />
                        <span className="text-xs text-muted-foreground">
                          {formatDateTime(item.createdAt)}
                        </span>
                      </div>
                      <p className="mt-1 text-sm">{item.note}</p>
                      <p className="text-xs text-muted-foreground">
                        {item.actorName}
                      </p>
                    </li>
                  )
                })}
              </ol>
            </CardContent>
          </Card>

          {order.proof && (
            <Card>
              <CardHeader className="flex-row items-center justify-between">
                <CardTitle className="font-heading text-xl">
                  Comprovativo de pagamento
                </CardTitle>
                {order.proof.verifiedAt && !order.proof.rejectionReason && (
                  <span className="flex items-center gap-1 text-xs font-medium text-success">
                    <ShieldCheck className="size-4" />
                    Verificado
                  </span>
                )}
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p className="flex items-center gap-2 font-medium">
                  <FileText className="size-4" />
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
                  <p className="text-destructive">
                    Motivo da rejeição: {order.proof.rejectionReason}
                  </p>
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
                {paymentActionLabel(order.status)}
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

            {!canPay && !canCancel && (
              <p className="mt-3 rounded-lg bg-muted/60 p-3 text-xs text-muted-foreground">
                Não existem acções disponíveis para este estado. Consulte a
                linha do tempo para acompanhar o pedido.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </AccountLayout>
  )
}
