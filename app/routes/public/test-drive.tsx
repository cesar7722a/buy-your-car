import { Link } from "react-router"
import type { Route } from "./+types/test-drive"
import { PublicLayout } from "~/components/layout/PublicLayout"
import { PageHeader } from "~/components/shared/PageHeader"
import { Button } from "~/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card"
import { listCars } from "~/services/cars.server"
import { listDealerships } from "~/services/dealerships.server"

export function meta() {
  return [
    { title: "Test Drive | Hyundai Angola" },
    {
      name: "description",
      content:
        "Conheça os veículos e concessionários disponíveis para agendar um test drive.",
    },
  ]
}

export async function loader() {
  const [cars, dealerships] = await Promise.all([
    listCars(),
    listDealerships(),
  ])
  return { cars, dealerships }
}

export default function TestDrivePage({ loaderData }: Route.ComponentProps) {
  return (
    <PublicLayout>
      <div className="section-padding">
        <div className="container-main">
          <PageHeader
            title="Test Drive"
            description="Escolha o modelo e o concessionário. A marcação online será activada numa fase seguinte; nesta demonstração já pode consultar a rede disponível."
          />

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="font-heading text-xl">Veículos disponíveis</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="grid gap-2 sm:grid-cols-2">
                  {loaderData.cars.map((car) => (
                    <li key={car.id}>
                      <Button
                        variant="outline"
                        className="w-full justify-start"
                        nativeButton={false}
                        render={<Link to={`/carros/${car.slug}`} />}
                      >
                        Hyundai {car.name}
                      </Button>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="font-heading text-xl">Concessionários</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3 text-sm">
                  {loaderData.dealerships.map((dealer) => (
                    <li key={dealer.id} className="rounded-lg border border-border p-3">
                      <p className="font-medium">{dealer.name}</p>
                      <p className="text-muted-foreground">
                        {dealer.address}
                      </p>
                      <p className="text-muted-foreground">{dealer.phone}</p>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </PublicLayout>
  )
}
