import { Link } from "react-router"
import type { Route } from "./+types/checkout"
import { PublicLayout } from "~/components/layout/PublicLayout"
import { PageHeader } from "~/components/shared/PageHeader"
import { PriceTag } from "~/components/shared/PriceTag"
import { Button } from "~/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card"
import { getCarBySlug } from "~/services/cars.server"
import { listDealerships } from "~/services/dealerships.server"
import { requireUser } from "~/services/session.server"

export function meta() {
  return [
    { title: "Comprar | Hyundai Angola" },
    { name: "description", content: "Inicie o processo de compra do seu veículo." },
  ]
}

export async function loader({ request, params }: Route.LoaderArgs) {
  const user = await requireUser(request)
  const [car, dealerships] = await Promise.all([
    getCarBySlug(params.slug),
    listDealerships(),
  ])

  if (!car) {
    throw new Response("Veículo não encontrado", {
      status: 404,
      statusText: "Veículo não encontrado",
    })
  }

  return { user, car, dealerships }
}

export default function CheckoutPage({ loaderData }: Route.ComponentProps) {
  const { user, car, dealerships } = loaderData
  const basePrice = Math.min(...car.versions.map((version) => version.priceAoa))

  return (
    <PublicLayout>
      <div className="section-padding">
        <div className="container-main max-w-4xl">
          <PageHeader
            title={`Comprar Hyundai ${car.name}`}
            description="Confirme o modelo antes de avançar para a selecção de versão, cor e concessionário."
          >
            <Button variant="outline" nativeButton={false} render={<Link to={`/carros/${car.slug}`} />}>
              Voltar ao veículo
            </Button>
          </PageHeader>

          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="font-heading text-xl">Resumo</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p>
                  <span className="text-muted-foreground">Cliente: </span>
                  {user.name}
                </p>
                <p>
                  <span className="text-muted-foreground">Veículo: </span>
                  Hyundai {car.name}
                </p>
                <p>
                  <span className="text-muted-foreground">Versões: </span>
                  {car.versions.map((version) => version.name).join(", ")}
                </p>
                <div className="pt-2">
                  <PriceTag amount={basePrice} prefix="desde" />
                </div>
                <p className="text-xs text-muted-foreground">
                  Preço de exemplo. O valor final depende da versão, cor e acessórios.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="font-heading text-xl">Concessionários</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  {dealerships.map((dealer) => (
                    <li key={dealer.id}>
                      <p className="font-medium">{dealer.name}</p>
                      <p className="text-muted-foreground">
                        {dealer.city}, {dealer.province}
                      </p>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground">
                  O formulário completo de compra será disponibilizado na fase de checkout.
                  Nesta demonstração a rota já se encontra protegida por sessão.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </PublicLayout>
  )
}
