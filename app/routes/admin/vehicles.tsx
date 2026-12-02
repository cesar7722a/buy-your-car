import { Link } from "react-router"
import type { Route } from "./+types/vehicles"
import { AdminLayout } from "~/components/layout/AdminLayout"
import { PageHeader } from "~/components/shared/PageHeader"
import { StatusBadge } from "~/components/shared/StatusBadge"
import { Button } from "~/components/ui/button"
import { Badge } from "~/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table"
import { listCars } from "~/services/cars.server"
import { requireRole } from "~/services/session.server"

export function meta() {
  return [
    { title: "Veículos | Administração Hyundai Angola" },
    { name: "description", content: "Gestão de veículos e versões." },
  ]
}

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireRole(request, ["admin", "operator"])
  const cars = await listCars({ includeArchived: true })
  return { user, cars }
}

export default function AdminVehiclesPage({ loaderData }: Route.ComponentProps) {
  return (
    <AdminLayout user={loaderData.user}>
      <PageHeader
        title="Veículos"
        description="Modelos, versões e estado de publicação."
      >
        <Button nativeButton={false} render={<Link to="/admin/veiculos/novo" />}>
          Novo veículo
        </Button>
      </PageHeader>

      <div className="rounded-xl border border-border bg-card p-4">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Modelo</TableHead>
              <TableHead>Categoria</TableHead>
              <TableHead>Versões</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Destaque</TableHead>
              <TableHead className="text-right">Acção</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loaderData.cars.map((car) => (
              <TableRow key={car.id}>
                <TableCell className="font-medium">Hyundai {car.name}</TableCell>
                <TableCell className="capitalize">{car.category}</TableCell>
                <TableCell>{car.versions.length}</TableCell>
                <TableCell>
                  <StatusBadge status={car.status} />
                </TableCell>
                <TableCell>
                  {car.featured ? <Badge variant="secondary">Sim</Badge> : "Não"}
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="link"
                    nativeButton={false}
                    render={<Link to={`/admin/veiculos/${car.id}`} />}
                  >
                    Editar
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </AdminLayout>
  )
}
