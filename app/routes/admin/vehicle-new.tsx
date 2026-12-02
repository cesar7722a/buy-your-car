import { Link } from "react-router"
import type { Route } from "./+types/vehicle-new"
import { AdminLayout } from "~/components/layout/AdminLayout"
import { PageHeader } from "~/components/shared/PageHeader"
import { Button } from "~/components/ui/button"
import { Card, CardContent } from "~/components/ui/card"
import { requireRole } from "~/services/session.server"

export function meta() {
  return [
    { title: "Novo Veículo | Administração Hyundai Angola" },
    { name: "description", content: "Criar novo veículo no catálogo." },
  ]
}

export async function loader({ request }: Route.LoaderArgs) {
  return { user: await requireRole(request, ["admin", "operator"]) }
}

export default function AdminVehicleNewPage({ loaderData }: Route.ComponentProps) {
  return (
    <AdminLayout user={loaderData.user}>
      <PageHeader title="Novo veículo" description="Criação de veículo no catálogo.">
        <Button variant="outline" nativeButton={false} render={<Link to="/admin/veiculos" />}>
          Voltar
        </Button>
      </PageHeader>

      <Card>
        <CardContent className="py-8 text-sm text-muted-foreground">
          O formulário de criação será implementado na fase de gestão de veículos.
          Os serviços de dados e os esquemas de validação já estão preparados.
        </CardContent>
      </Card>
    </AdminLayout>
  )
}
