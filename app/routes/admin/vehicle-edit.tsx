import { Link } from "react-router"
import type { Route } from "./+types/vehicle-edit"
import { AdminLayout } from "~/components/layout/AdminLayout"
import { PageHeader } from "~/components/shared/PageHeader"
import { PriceTag } from "~/components/shared/PriceTag"
import { StatusBadge } from "~/components/shared/StatusBadge"
import { Button } from "~/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card"
import { getCarById } from "~/services/cars.server"
import { requireRole } from "~/services/session.server"

export function meta() {
  return [
    { title: "Editar Veículo | Administração" },
    { name: "description", content: "Editar veículo do catálogo." },
  ]
}

export async function loader({ request, params }: Route.LoaderArgs) {
  const user = await requireRole(request, ["admin", "operator"])
  const car = await getCarById(params.id)

  if (!car) {
    throw new Response("Veículo não encontrado", {
      status: 404,
      statusText: "Veículo não encontrado",
    })
  }

  return { user, car }
}

export default function AdminVehicleEditPage({ loaderData }: Route.ComponentProps) {
  const { user, car } = loaderData

  return (
    <AdminLayout user={user}>
      <PageHeader title={`Hyundai ${car.name}`} description="Resumo e configuração do modelo.">
        <Button variant="outline" nativeButton={false} render={<Link to="/admin/veiculos" />}>
          Voltar
        </Button>
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-xl">Informação geral</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>
              <span className="text-muted-foreground">Slug: </span>
              {car.slug}
            </p>
            <p>
              <span className="text-muted-foreground">Categoria: </span>
              {car.category}
            </p>
            <p>
              <span className="text-muted-foreground">Combustível: </span>
              {car.fuel}
            </p>
            <p>
              <span className="text-muted-foreground">Transmissão: </span>
              {car.transmission}
            </p>
            <p>
              <span className="text-muted-foreground">Estado: </span>
              <StatusBadge status={car.status} />
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-xl">Versões</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {car.versions.map((version) => (
              <div key={version.id} className="flex items-center justify-between gap-3 text-sm">
                <span>{version.name}</span>
                <PriceTag amount={version.priceAoa} size="sm" />
              </div>
            ))}
            <p className="pt-2 text-xs text-muted-foreground">
              A edição completa será implementada na fase de administração de veículos.
            </p>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  )
}
