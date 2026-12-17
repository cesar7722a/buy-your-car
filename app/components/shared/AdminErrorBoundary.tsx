import {
  isRouteErrorResponse,
  Link,
  useRouteError,
  useRouteLoaderData,
} from "react-router"
import { ArrowLeft, RefreshCw, TriangleAlert } from "lucide-react"
import { AdminLayout } from "~/components/layout/AdminLayout"
import { Button } from "~/components/ui/button"
import type { loader as rootLoader } from "~/root"

/**
 * Estado de erro específico da administração.
 * Mantém a interface administrativa mesmo quando uma acção ou carregamento falha.
 */
export function AdminErrorBoundary() {
  const error = useRouteError()
  const user = useRouteLoaderData<typeof rootLoader>("root")?.user

  let title = "Não foi possível apresentar esta página"
  let message = "Ocorreu um erro ao processar o pedido. Tente novamente."

  if (isRouteErrorResponse(error)) {
    if (error.status === 404) {
      title = "Pedido não encontrado"
      message = "O pedido solicitado não existe ou foi removido."
    } else if (error.status === 403) {
      title = "Sem permissão"
      message = "Não tem permissão para aceder a esta área da administração."
    } else {
      message = error.statusText || message
    }
  } else if (import.meta.env.DEV && error instanceof Error) {
    message = error.message
  }

  const content = (
    <section className="rounded-xl border border-border bg-card p-6 text-center">
      <TriangleAlert className="mx-auto size-10 text-warning" aria-hidden="true" />
      <h1 className="font-heading mt-4 text-xl font-semibold">{title}</h1>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
        {message}
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button
          variant="outline"
          nativeButton={false}
          render={<Link to="/admin/pedidos" />}
        >
          <ArrowLeft className="size-4" />
          Voltar aos pedidos
        </Button>
        <Button onClick={() => window.location.reload()}>
          <RefreshCw className="size-4" />
          Tentar novamente
        </Button>
      </div>
    </section>
  )

  if (!user) {
    return <div className="container-main py-10">{content}</div>
  }

  return <AdminLayout user={user}>{content}</AdminLayout>
}
