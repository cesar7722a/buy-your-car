import { data, Link } from "react-router"
import { Home, Search } from "lucide-react"
import { PublicLayout } from "~/components/layout/PublicLayout"
import { Button } from "~/components/ui/button"
import { pageMeta } from "~/lib/meta"

export function loader() {
  return data(null, { status: 404 })
}

export function meta() {
  return pageMeta({
    title: "Página não encontrada | Hyundai Angola",
    description:
      "A página que procura não existe ou foi movida. Volte ao início ou explore o catálogo de veículos.",
  })
}

export default function NotFound() {
  return (
    <PublicLayout>
      <section className="section-padding">
        <div className="container-main flex flex-col items-center gap-6 text-center">
          <p className="font-heading text-7xl font-extrabold text-primary">404</p>
          <h1 className="heading-1 text-foreground">Página não encontrada</h1>
          <p className="max-w-md text-muted-foreground">
            A página que procura não existe ou foi movida. Verifique o endereço
            ou explore o catálogo de veículos.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button nativeButton={false} render={<Link to="/" />}>
              <Home className="size-4" />
              Voltar ao início
            </Button>
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link to="/carros" />}
            >
              <Search className="size-4" />
              Ver catálogo
            </Button>
          </div>
        </div>
      </section>
    </PublicLayout>
  )
}
