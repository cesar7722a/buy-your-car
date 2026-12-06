import { PublicHeader } from "~/components/layout/PublicHeader"
import { PublicFooter } from "~/components/layout/PublicFooter"
import { RouteProgress } from "~/components/shared/RouteProgress"

interface PublicLayoutProps {
  children: React.ReactNode
}

/**
 * Layout padrão da área pública: cabeçalho fixo, conteúdo principal e rodapé.
 */
export function PublicLayout({ children }: PublicLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <RouteProgress />
      <a
        href="#conteudo-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
      >
        Saltar para o conteúdo principal
      </a>
      <PublicHeader />
      <main id="conteudo-principal" tabIndex={-1} className="flex-1">
        {children}
      </main>
      <PublicFooter />
    </div>
  )
}
