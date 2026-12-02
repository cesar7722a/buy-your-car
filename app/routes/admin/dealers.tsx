import type { Route } from "./+types/dealers"
import { AdminLayout } from "~/components/layout/AdminLayout"
import { PageHeader } from "~/components/shared/PageHeader"
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card"
import { listDealerships } from "~/services/dealerships.server"
import { requireRole } from "~/services/session.server"

export function meta() {
  return [
    { title: "Concessionários | Administração Hyundai Angola" },
    { name: "description", content: "Gestão da rede de concessionários." },
  ]
}

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireRole(request, ["admin", "operator"])
  const dealerships = await listDealerships()
  return { user, dealerships }
}

export default function AdminDealersPage({ loaderData }: Route.ComponentProps) {
  return (
    <AdminLayout user={loaderData.user}>
      <PageHeader
        title="Concessionários"
        description="Rede oficial de demonstração."
      />

      <div className="grid gap-6 md:grid-cols-2">
        {loaderData.dealerships.map((dealer) => (
          <Card key={dealer.id}>
            <CardHeader>
              <CardTitle className="font-heading text-xl">{dealer.name}</CardTitle>
              <p className="text-sm text-muted-foreground">
                {dealer.city}, {dealer.province}
              </p>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p>{dealer.address}</p>
              <p className="text-muted-foreground">
                {dealer.phone} · {dealer.email}
              </p>
              <p className="text-muted-foreground">{dealer.scheduleWeekdays}</p>
              <p className="text-muted-foreground">{dealer.scheduleSaturday}</p>
              <p className="pt-2 text-xs text-muted-foreground">
                {dealer.services.join(" · ")}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </AdminLayout>
  )
}
