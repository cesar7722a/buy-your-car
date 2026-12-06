import * as React from "react"
import {
  Form,
  Link,
  data,
  redirect,
  useNavigation,
} from "react-router"
import { CheckCircle2, Clock, FileText, XCircle } from "lucide-react"
import type { Route } from "./+types/order-payment"
import { PublicLayout } from "~/components/layout/PublicLayout"
import { CopyButton } from "~/components/shared/CopyButton"
import { FormErrorSummary } from "~/components/forms/FormStatus"
import { PageHeader } from "~/components/shared/PageHeader"
import { StatusBadge } from "~/components/shared/StatusBadge"
import { Alert, AlertDescription, AlertTitle } from "~/components/ui/alert"
import { Button } from "~/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card"
import { Field, FieldLabel } from "~/components/ui/field"
import { Textarea } from "~/components/ui/textarea"
import { formatDateTime, formatKz } from "~/lib/format"
import {
  canCustomerCancel,
  canSubmitPaymentProof,
} from "~/lib/order-status"
import { PROOF_MIME_TYPES, submitProofSchema } from "~/schemas"
import {
  cancelOrder,
  getOrderById,
  submitPaymentProof,
} from "~/services/orders.server"
import { requireCustomer } from "~/services/session.server"
import { getSettings } from "~/services/settings.server"
import type { OrderStatus } from "~/types"

export function meta() {
  return [
    { title: "Pagamento | Hyundai Angola" },
    {
      name: "description",
      content: "Instruções de pagamento por transferência bancária.",
    },
  ]
}

const MAX_PROOF_SIZE = 5 * 1024 * 1024

type ProofMimeType = (typeof PROOF_MIME_TYPES)[number]

function detectProofMime(file: File): ProofMimeType | null {
  if (PROOF_MIME_TYPES.includes(file.type as ProofMimeType)) {
    return file.type as ProofMimeType
  }

  const extension = file.name.split(".").pop()?.toLowerCase()
  if (extension === "pdf") return "application/pdf"
  if (extension === "jpg" || extension === "jpeg") return "image/jpeg"
  if (extension === "png") return "image/png"
  return null
}

function proofErrorMessage(file: File, mimeType: ProofMimeType | null): string | null {
  if (!mimeType) return "Seleccione um ficheiro PDF, JPG ou PNG."
  if (file.size <= 0) return "O ficheiro seleccionado está vazio."
  if (file.size > MAX_PROOF_SIZE) return "O ficheiro não pode exceder 5 MB."
  return null
}

export async function loader({ request, params }: Route.LoaderArgs) {
  const user = await requireCustomer(request)
  const [order, settings] = await Promise.all([
    getOrderById(params.id),
    getSettings(),
  ])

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

  return { user, order, settings }
}

export async function action({ request, params }: Route.ActionArgs) {
  const user = await requireCustomer(request)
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
  const intent = String(formData.get("intent") ?? "submit-proof")

  if (intent === "cancel") {
    try {
      await cancelOrder(order.id, user.id)
      return redirect(`/conta/pedidos/${order.id}`)
    } catch (error) {
      return data(
        {
          errors: {},
          formError:
            error instanceof Error
              ? error.message
              : "Não foi possível cancelar o pedido.",
        },
        { status: 400 }
      )
    }
  }

  const file = formData.get("proof")
  if (!(file instanceof File) || file.size === 0) {
    return data(
      { errors: {}, formError: "Seleccione o comprovativo de transferência." },
      { status: 400 }
    )
  }

  const mimeType = detectProofMime(file)
  const fileError = proofErrorMessage(file, mimeType)
  if (fileError || !mimeType) {
    return data(
      { errors: {}, formError: fileError ?? "Ficheiro inválido." },
      { status: 400 }
    )
  }

  const buffer = Buffer.from(await file.arrayBuffer())
  const fileUrl = `data:${mimeType};base64,${buffer.toString("base64")}`
  const notes = String(formData.get("notes") ?? "").trim()
  const submission = submitProofSchema.safeParse({
    fileName: file.name,
    fileUrl,
    mimeType,
    sizeBytes: file.size,
    notes: notes || undefined,
  })

  if (!submission.success) {
    return data(
      {
        errors: {},
        formError:
          submission.error.issues[0]?.message ??
          "Não foi possível validar o comprovativo.",
      },
      { status: 400 }
    )
  }

  try {
    await submitPaymentProof(order.id, user.id, submission.data)
    return redirect(`/conta/pedidos/${order.id}/pagamento`)
  } catch (error) {
    return data(
      {
        errors: {},
        formError:
          error instanceof Error
            ? error.message
            : "Não foi possível enviar o comprovativo.",
      },
      { status: 400 }
    )
  }
}

const SUCCESS_STATUSES: readonly OrderStatus[] = [
  "payment_confirmed",
  "ready_for_delivery",
  "completed",
]

const PENDING_MESSAGE: Partial<Record<OrderStatus, string>> = {
  proof_submitted:
    "O comprovativo foi enviado e aguarda confirmação da equipa Hyundai Angola.",
  payment_confirmed:
    "O pagamento foi confirmado. O concessionário irá preparar o veículo.",
  ready_for_delivery:
    "O veículo está pronto para entrega. Aguarde o contacto do concessionário.",
  completed: "O pedido foi concluído. Obrigado pela sua compra.",
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export default function OrderPaymentPage({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  const { order, settings } = loaderData
  const canSubmit = canSubmitPaymentProof(order.status)
  const canCancel = canCustomerCancel(order.status)

  return (
    <PublicLayout>
      <div className="section-padding">
        <div className="container-main max-w-5xl">
          <PageHeader
            title={`Pagamento do pedido ${order.reference}`}
            description="Dados bancários fictícios para simulação. Nunca efectue transferências reais."
          >
            <StatusBadge status={order.status} />
          </PageHeader>

          {actionData?.formError && (
            <FormErrorSummary
              message={actionData.formError}
              className="mb-6"
            />
          )}

          {order.proof?.rejectionReason && order.status === "rejected" && (
            <Alert variant="destructive" className="mb-6">
              <XCircle />
              <AlertTitle>Comprovativo rejeitado</AlertTitle>
              <AlertDescription>
                {order.proof.rejectionReason}
              </AlertDescription>
            </Alert>
          )}

          {PENDING_MESSAGE[order.status] && (
            <Alert className="mb-6">
              {SUCCESS_STATUSES.includes(order.status) ? (
                <CheckCircle2 className="text-success" />
              ) : (
                <Clock className="text-info" />
              )}
              <AlertTitle>Estado do pagamento</AlertTitle>
              <AlertDescription>{PENDING_MESSAGE[order.status]}</AlertDescription>
            </Alert>
          )}

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="font-heading text-xl">
                    Dados para transferência
                  </CardTitle>
                  <CardDescription>
                    Use a referência do pedido no descritivo da transferência.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Banco</p>
                    <p className="font-medium">{settings.bankDetails.bankName}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Titular</p>
                    <p className="font-medium">
                      {settings.bankDetails.accountHolder}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">IBAN</p>
                    <div className="flex flex-wrap items-center gap-3">
                      <code className="rounded-md bg-muted px-2 py-1 font-medium">
                        {settings.bankDetails.iban}
                      </code>
                      <CopyButton
                        value={settings.bankDetails.iban}
                        label="Copiar IBAN"
                      />
                    </div>
                  </div>
                  <div>
                    <p className="text-muted-foreground">SWIFT</p>
                    <p className="font-medium">{settings.bankDetails.swift}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">
                      Referência do pedido
                    </p>
                    <div className="flex flex-wrap items-center gap-3">
                      <code className="rounded-md bg-muted px-2 py-1 font-medium">
                        {order.reference}
                      </code>
                      <CopyButton value={order.reference} label="Copiar" />
                    </div>
                  </div>
                  <p className="rounded-lg bg-warning/10 p-3 text-xs text-warning">
                    {settings.bankDetails.notice}
                  </p>
                </CardContent>
              </Card>

              {canSubmit && (
                <PaymentProofForm rejectionReason={order.proof?.rejectionReason} />
              )}

              {order.proof && !canSubmit && (
                <Card>
                  <CardHeader>
                    <CardTitle className="font-heading text-xl">
                      Comprovativo enviado
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <p className="flex items-center gap-2 font-medium">
                      <FileText className="size-4" />
                      {order.proof.fileName}
                    </p>
                    <p className="text-muted-foreground">
                      {formatFileSize(order.proof.sizeBytes)} ·{" "}
                      {formatDateTime(order.proof.submittedAt)}
                    </p>
                    {order.proof.notes && (
                      <p className="text-muted-foreground">{order.proof.notes}</p>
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

            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="font-heading text-xl">
                    Resumo do pedido
                  </CardTitle>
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
                    <span className="font-semibold">{formatKz(order.totalAoa)}</span>
                  </p>
                  <p>
                    <span className="text-muted-foreground">Prazo: </span>
                    {settings.paymentDeadlineHours} horas
                  </p>
                  <Button
                    variant="outline"
                    className="mt-2 w-full"
                    nativeButton={false}
                    render={<Link to={`/conta/pedidos/${order.id}`} />}
                  >
                    Ver detalhe do pedido
                  </Button>
                </CardContent>
              </Card>

              {canCancel && (
                <Card>
                  <CardHeader>
                    <CardTitle className="font-heading text-lg">
                      Cancelar pedido
                    </CardTitle>
                    <CardDescription>
                      Pode cancelar enquanto o pagamento não for confirmado. A
                      unidade de stock será libertada.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Form method="post">
                      <input type="hidden" name="intent" value="cancel" />
                      <Button type="submit" variant="destructive">
                        Cancelar pedido
                      </Button>
                    </Form>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  )
}

function PaymentProofForm({
  rejectionReason,
}: {
  rejectionReason?: string
}) {
  const navigation = useNavigation()
  const isSubmitting =
    navigation.state === "submitting" &&
    navigation.formData?.get("intent") !== "cancel"
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null)
  const [previewType, setPreviewType] = React.useState<ProofMimeType | null>(null)
  const [fileName, setFileName] = React.useState("")
  const [clientError, setClientError] = React.useState<string | null>(null)

  React.useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    setClientError(null)
    setFileName(file?.name ?? "")
    setPreviewType(null)

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
      setPreviewUrl(null)
    }

    if (!file) return

    const mimeType = detectProofMime(file)
    const error = proofErrorMessage(file, mimeType)
    if (error || !mimeType) {
      setClientError(error ?? "Ficheiro inválido.")
      event.target.value = ""
      return
    }

    setPreviewType(mimeType)
    setPreviewUrl(URL.createObjectURL(file))
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-heading text-xl">
          {rejectionReason ? "Reenviar comprovativo" : "Enviar comprovativo"}
        </CardTitle>
        <CardDescription>
          Aceita ficheiros PDF, JPG ou PNG até 5 MB.
          {rejectionReason
            ? " Envie um novo comprovativo após corrigir o problema indicado."
            : ""}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form
          method="post"
          encType="multipart/form-data"
          className="space-y-5"
          onSubmit={(event) => {
            if (clientError) event.preventDefault()
          }}
        >
          <input type="hidden" name="intent" value="submit-proof" />

          <Field>
            <FieldLabel htmlFor="proof">Ficheiro do comprovativo</FieldLabel>
            <input
              id="proof"
              name="proof"
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
              onChange={handleFileChange}
              className="block w-full rounded-md border border-input px-3 py-2 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-muted file:px-3 file:py-2 file:text-sm file:font-medium"
            />
            {fileName && (
              <p className="text-sm text-muted-foreground">{fileName}</p>
            )}
            {clientError && (
              <p className="text-sm text-destructive" role="alert">
                {clientError}
              </p>
            )}
          </Field>

          {previewUrl && previewType && (
            <div className="overflow-hidden rounded-lg border border-border bg-muted/30">
              {previewType === "application/pdf" ? (
                <iframe
                  src={previewUrl}
                  title="Pré-visualização do comprovativo"
                  className="h-72 w-full"
                />
              ) : (
                <img
                  src={previewUrl}
                  alt="Pré-visualização do comprovativo"
                  width={1200}
                  height={1600}
                  className="max-h-72 w-full object-contain"
                />
              )}
              <p className="p-2 text-xs text-muted-foreground">
                Pré-visualização local. O ficheiro só é enviado ao submeter.
              </p>
            </div>
          )}

          <Field>
            <FieldLabel htmlFor="notes">Notas (opcional)</FieldLabel>
            <Textarea
              id="notes"
              name="notes"
              maxLength={500}
              placeholder="Informação adicional sobre a transferência."
            />
          </Field>

          <Button type="submit" disabled={isSubmitting || Boolean(clientError)}>
            {isSubmitting
              ? "A enviar…"
              : rejectionReason
                ? "Reenviar comprovativo"
                : "Enviar comprovativo"}
          </Button>
        </Form>
      </CardContent>
    </Card>
  )
}
