import { Form, Link, data, redirect } from "react-router"
import type { Route } from "./+types/order-detail"
import { ConfirmForm } from "~/components/admin/ConfirmForm"
import { ConfirmSubmit } from "~/components/admin/ConfirmSubmit"
import { AdminErrorBoundary } from "~/components/shared/AdminErrorBoundary"
import { AdminLayout } from "~/components/layout/AdminLayout"
import { PageHeader } from "~/components/shared/PageHeader"
import { StatusBadge } from "~/components/shared/StatusBadge"
import { Alert, AlertDescription, AlertTitle } from "~/components/ui/alert"
import { Button } from "~/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card"
import { feedbackPath } from "~/lib/feedback"
import { formatDateTime, formatKz } from "~/lib/format"
import {
  confirmPayment,
  getOrderById,
  rejectPayment,
  updateOrderStatus,
} from "~/services/orders.server"
import { requireRole } from "~/services/session.server"

export function meta() {
  return [
    { title: "Detalhe do Pedido | Administração" },
    { name: "description", content: "Detalhe operacional do pedido." },
  ]
}

export { AdminErrorBoundary as ErrorBoundary }

export async function loader({ request, params }: Route.LoaderArgs) {
  const user = await requireRole(request, ["admin", "operator"])
  const order = await getOrderById(params.id)

  if (!order) {
    throw new Response("Pedido não encontrado", {
      status: 404,
      statusText: "Pedido não encontrado",
    })
  }

  return {
    user,
    order,
    updated: new URL(request.url).searchParams.get("actualizado") === "1",
  }
}

export async function action({ request, params }: Route.ActionArgs) {
  const user = await requireRole(request, ["admin", "operator"])
  const order = await getOrderById(params.id)

  if (!order) {
    throw new Response("Pedido não encontrado", {
      status: 404,
      statusText: "Pedido não encontrado",
    })
  }

  const formData = await request.formData()
  const intent = String(formData.get("intent") ?? "")

  try {
    switch (intent) {
      case "confirm-payment":
        await confirmPayment(order.id, user.name)
        break
      case "reject-payment": {
        const reason = String(formData.get("rejectionReason") ?? "").trim()
        if (reason.length < 5) {
          return data(
            {
              formError:
                "Indique o motivo da rejeição com pelo menos 5 caracteres.",
            },
            { status: 400 }
          )
        }
        await rejectPayment(order.id, user.name, reason)
        break
      }
      case "mark-ready":
        await updateOrderStatus(
          order.id,
          {
            status: "ready_for_delivery",
            note: "Veículo preparado e pronto para entrega.",
          },
          user.name
        )
        break
      case "complete":
        await updateOrderStatus(
          order.id,
          {
            status: "completed",
            note: "Veículo entregue ao cliente.",
          },
          user.name
        )
        break
      case "cancel":
        await updateOrderStatus(
          order.id,
          {
            status: "cancelled",
            note:
              String(formData.get("note") ?? "").trim() ||
              "Pedido cancelado pela administração.",
          },
          user.name
        )
        break
      default:
        return data({ formError: "Acção inválida." }, { status: 400 })
    }
  } catch (error) {
    return data(
      {
        formError:
          error instanceof Error
            ? error.message
            : "Não foi possível actualizar o pedido.",
      },
      { status: 400 }
    )
  }

  const messages: Record<string, string> = {
    "confirm-payment": "Pagamento confirmado com sucesso.",
    "reject-payment": "Comprovativo rejeitado e cliente notificado.",
    "mark-ready": "Pedido marcado como pronto para entrega.",
    complete: "Pedido concluído com sucesso.",
    cancel: "Pedido cancelado com sucesso.",
  }

  return redirect(
    feedbackPath(
      `/admin/pedidos/${order.id}`,
      "success",
      messages[intent] ?? "Pedido actualizado."
    )
  )
}

export default function AdminOrderDetailPage({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  const { user, order, updated } = loaderData
  const canCancel = order.status !== "completed" && order.status !== "cancelled"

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

      {updated && (
        <Alert className="mb-6">
          <AlertTitle>Pedido actualizado</AlertTitle>
          <AlertDescription>
            A alteração foi registada no histórico do pedido.
          </AlertDescription>
        </Alert>
      )}

      {actionData?.formError && (
        <Alert variant="destructive" className="mb-6">
          <AlertTitle>Não foi possível actualizar</AlertTitle>
          <AlertDescription>{actionData.formError}</AlertDescription>
        </Alert>
      )}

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
              <span className="text-muted-foreground">BI: </span>
              {order.customerBi}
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

        {order.proof && (
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="font-heading text-xl">
                Comprovativo de pagamento
              </CardTitle>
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
              {order.proof.verifiedAt && (
                <p>
                  <span className="text-muted-foreground">Verificado em: </span>
                  {formatDateTime(order.proof.verifiedAt)}
                  {order.proof.verifiedBy
                    ? ` por ${order.proof.verifiedBy}`
                    : ""}
                </p>
              )}
              {order.proof.rejectionReason && (
                <p className="text-destructive">
                  Motivo da rejeição: {order.proof.rejectionReason}
                </p>
              )}
              {order.proof.mimeType.startsWith("image/") && (
                <div className="overflow-hidden rounded-lg border border-border">
                  <img
                    src={order.proof.fileUrl}
                    alt={`Comprovativo ${order.proof.fileName}`}
                    width={1200}
                    height={1600}
                    className="max-h-96 w-full object-contain"
                  />
                </div>
              )}
              {order.proof.mimeType === "application/pdf" && (
                <iframe
                  src={order.proof.fileUrl}
                  title={`Comprovativo ${order.proof.fileName}`}
                  className="h-96 w-full rounded-lg border border-border"
                />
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
                Abrir comprovativo
              </Button>
            </CardContent>
          </Card>
        )}

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="font-heading text-xl">
              Acções disponíveis
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {order.status === "proof_submitted" && (
              <div className="grid gap-4 md:grid-cols-2">
                <Form method="post" className="space-y-3 rounded-lg border border-border p-4">
                  <input type="hidden" name="intent" value="confirm-payment" />
                  <p className="font-medium">Confirmar pagamento</p>
                  <p className="text-sm text-muted-foreground">
                    O pedido avança para pagamento confirmado.
                  </p>
                  <Button type="submit" variant="default">
                    Confirmar pagamento
                  </Button>
                </Form>

                <div className="space-y-3 rounded-lg border border-border p-4">
                  <p className="font-medium">Rejeitar comprovativo</p>
                  <p className="text-sm text-muted-foreground">
                    Indique o motivo para que o cliente possa corrigir a
                    submissão.
                  </p>
                  <ConfirmForm
                    intent="reject-payment"
                    title="Rejeitar comprovativo"
                    description="O pedido passa para rejeitado e o cliente pode submeter um novo comprovativo."
                    triggerLabel="Rejeitar comprovativo"
                    confirmLabel="Rejeitar"
                  >
                    {(formId) => (
                      <div className="space-y-2">
                        <label
                          htmlFor="rejectionReason"
                          className="text-sm font-medium"
                        >
                          Motivo da rejeição
                        </label>
                        <textarea
                          id="rejectionReason"
                          name="rejectionReason"
                          form={formId}
                          required
                          minLength={5}
                          maxLength={500}
                          className="min-h-20 w-full rounded-md border border-input bg-transparent px-2.5 py-2 text-sm"
                        />
                      </div>
                    )}
                  </ConfirmForm>
                </div>
              </div>
            )}

            {order.status === "payment_confirmed" && (
              <Form method="post">
                <input type="hidden" name="intent" value="mark-ready" />
                <Button type="submit">Marcar como pronto para entrega</Button>
              </Form>
            )}

            {order.status === "ready_for_delivery" && (
              <Form method="post">
                <input type="hidden" name="intent" value="complete" />
                <Button type="submit">Concluir pedido</Button>
              </Form>
            )}

            {canCancel && (
              <ConfirmSubmit
                intent="cancel"
                title="Cancelar pedido"
                description="O pedido será cancelado e o stock reservado será libertado."
                triggerLabel="Cancelar pedido"
                confirmLabel="Cancelar pedido"
                hiddenFields={[
                  {
                    name: "note",
                    value: "Pedido cancelado pela administração.",
                  },
                ]}
              />
            )}

            {!["proof_submitted", "payment_confirmed", "ready_for_delivery"].includes(
              order.status
            ) &&
              !canCancel && (
                <p className="text-sm text-muted-foreground">
                  Não existem acções disponíveis para este estado.
                </p>
              )}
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
