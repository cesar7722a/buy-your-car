import {
  Link,
  isRouteErrorResponse,
  useRouteError,
  useRouteLoaderData,
} from "react-router"
import { Home, LayoutDashboard, RefreshCw } from "lucide-react"
import { PublicLayout } from "~/components/layout/PublicLayout"
import { Button } from "~/components/ui/button"
import {
  dashboardLabelForRole,
  dashboardPathForRole,
} from "~/lib/auth"
import type { loader as rootLoader } from "~/root"

/**
 * Estado de erro com a identidade do site, usado nas rotas públicas.
 */
export function PublicErrorBoundary() {
  const error = useRouteError()
  const user = useRouteLoaderData<typeof rootLoader>("root")?.user
  const isForbidden = isRouteErrorResponse(error) && error.status === 403

  let title = "Erro inesperado"
  let message = "Ocorreu um erro inesperado. Por favor, tente novamente."
  let stack: string | undefined

  if (isRouteErrorResponse(error)) {
    title =
      error.status === 404
        ? "Página não encontrada"
        : error.status === 403
          ? "Sem permissão"
          : `Erro ${error.status}`
    message =
      error.status === 404
        ? "A página que procura não existe ou foi movida."
        : error.statusText || message
  } else if (import.meta.env.DEV && error instanceof Error) {
    message = error.message
    stack = error.stack
  }

  return (
    <PublicLayout>
      <section className="section-padding">
        <div className="container-main flex flex-col items-center gap-6 text-center">
          <p className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            Hyundai Angola
          </p>
          <h1 className="heading-1 max-w-xl text-foreground">{title}</h1>
          <p className="max-w-md text-muted-foreground">{message}</p>

          <div className="flex flex-wrap justify-center gap-3">
            {isForbidden && user && (
              <Button
                nativeButton={false}
                render={<Link to={dashboardPathForRole(user.role)} />}
              >
                <LayoutDashboard className="size-4" />
                {dashboardLabelForRole(user.role)}
              </Button>
            )}
            {isForbidden && !user && (
              <Button nativeButton={false} render={<Link to="/entrar" />}>
                Entrar
              </Button>
            )}
            <Button
              variant={isForbidden ? "outline" : "default"}
              nativeButton={false}
              render={<Link to="/" />}
            >
              <Home className="size-4" />
              Voltar ao início
            </Button>
            {!isForbidden && (
              <Button
                variant="outline"
                onClick={() => window.location.reload()}
              >
                <RefreshCw className="size-4" />
                Tentar novamente
              </Button>
            )}
          </div>

          {stack && (
            <pre className="w-full max-w-2xl overflow-x-auto rounded-lg bg-muted p-4 text-left text-xs">
              <code>{stack}</code>
            </pre>
          )}
        </div>
      </section>
    </PublicLayout>
  )
}
