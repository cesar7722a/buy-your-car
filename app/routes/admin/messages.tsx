import { Form, redirect } from "react-router"
import { Mail, Phone } from "lucide-react"
import type { Route } from "./+types/messages"
import { AdminLayout } from "~/components/layout/AdminLayout"
import { EmptyState } from "~/components/shared/EmptyState"
import { PageHeader } from "~/components/shared/PageHeader"
import { Badge } from "~/components/ui/badge"
import { Button } from "~/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card"
import { feedbackPath } from "~/lib/feedback"
import { formatDateTime } from "~/lib/format"
import { listMessages, updateMessageStatus } from "~/services/messages.server"
import { requireRole } from "~/services/session.server"
import type { ContactMessage, MessageStatus } from "~/types"

export function meta() {
  return [
    { title: "Mensagens | Administração Hyundai Angola" },
    { name: "description", content: "Mensagens de contacto recebidas." },
  ]
}

const STATUS_LABELS: Record<MessageStatus, string> = {
  new: "Nova",
  in_progress: "Em tratamento",
  resolved: "Resolvida",
}

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireRole(request, ["admin", "operator"])
  const messages = await listMessages()
  return { user, messages }
}

export async function action({ request }: Route.ActionArgs) {
  await requireRole(request, ["admin", "operator"])
  const formData = await request.formData()
  const id = String(formData.get("id") ?? "")
  const status = String(formData.get("status") ?? "") as MessageStatus

  if (!["new", "in_progress", "resolved"].includes(status)) {
    return redirect(
      feedbackPath("/admin/mensagens", "error", "Estado inválido.")
    )
  }

  try {
    await updateMessageStatus(id, status)
  } catch (error) {
    return redirect(
      feedbackPath(
        "/admin/mensagens",
        "error",
        error instanceof Error
          ? error.message
          : "Não foi possível actualizar a mensagem."
      )
    )
  }

  return redirect(
    feedbackPath(
      "/admin/mensagens",
      "success",
      `Mensagem marcada como ${STATUS_LABELS[status].toLocaleLowerCase("pt-AO")}.`
    )
  )
}

function statusVariant(status: MessageStatus) {
  if (status === "new") return "destructive" as const
  if (status === "in_progress") return "secondary" as const
  return "outline" as const
}

function MessageActions({ message }: { message: ContactMessage }) {
  return (
    <div className="flex flex-wrap gap-2">
      {message.status !== "in_progress" && (
        <Form method="post">
          <input type="hidden" name="id" value={message.id} />
          <input type="hidden" name="status" value="in_progress" />
          <Button type="submit" size="sm" variant="outline">
            Marcar em tratamento
          </Button>
        </Form>
      )}
      {message.status !== "resolved" && (
        <Form method="post">
          <input type="hidden" name="id" value={message.id} />
          <input type="hidden" name="status" value="resolved" />
          <Button type="submit" size="sm">
            Marcar resolvida
          </Button>
        </Form>
      )}
      {message.status === "resolved" && (
        <Form method="post">
          <input type="hidden" name="id" value={message.id} />
          <input type="hidden" name="status" value="new" />
          <Button type="submit" size="sm" variant="ghost">
            Reabrir
          </Button>
        </Form>
      )}
    </div>
  )
}

export default function AdminMessagesPage({ loaderData }: Route.ComponentProps) {
  return (
    <AdminLayout user={loaderData.user}>
      <PageHeader
        title="Mensagens"
        description="Pedidos de contacto, conteúdo e estado de tratamento."
      />

      {loaderData.messages.length === 0 ? (
        <EmptyState
          title="Sem mensagens"
          description="As mensagens enviadas pelo formulário de contacto aparecerão aqui."
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {loaderData.messages.map((message) => (
            <Card key={message.id}>
              <CardHeader className="flex-row items-start justify-between gap-3">
                <div>
                  <CardTitle className="font-heading text-lg">
                    {message.subject}
                  </CardTitle>
                  <p className="text-sm text-muted-foreground">
                    {message.name} · {formatDateTime(message.createdAt)}
                  </p>
                </div>
                <Badge variant={statusVariant(message.status)}>
                  {STATUS_LABELS[message.status]}
                </Badge>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <p className="whitespace-pre-line rounded-lg bg-muted/50 p-3">
                  {message.message}
                </p>
                <div className="flex flex-wrap gap-4 text-muted-foreground">
                  <span className="flex items-center gap-2 break-all">
                    <Mail className="size-4" />
                    {message.email}
                  </span>
                  <span className="flex items-center gap-2">
                    <Phone className="size-4" />
                    {message.phone}
                  </span>
                </div>
                <MessageActions message={message} />
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </AdminLayout>
  )
}
