import { MapPin, Phone, Mail, Clock } from "lucide-react"
import type { Route } from "./+types/dealers"
import { PublicLayout } from "~/components/layout/PublicLayout"
import { PageHeader } from "~/components/shared/PageHeader"
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card"
import { listDealerships } from "~/services/dealerships.server"

export function meta() {
  return [
    { title: "Concessionários | Hyundai Angola" },
    {
      name: "description",
      content:
        "Encontre os concessionários Hyundai em Luanda, Benguela, Huambo e Huíla. Moradas e contactos fictícios de demonstração.",
    },
  ]
}

export async function loader() {
  return { dealerships: await listDealerships() }
}

export default function DealersPage({ loaderData }: Route.ComponentProps) {
  return (
    <PublicLayout>
      <div className="section-padding">
        <div className="container-main">
          <PageHeader
            title="Concessionários"
            description="Rede de demonstração em quatro províncias. Moradas, contactos e horários são fictícios."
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
                <CardContent className="space-y-3 text-sm">
                  <p className="flex items-start gap-2">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                    {dealer.address}
                  </p>
                  <p className="flex items-center gap-2">
                    <Phone className="size-4 shrink-0 text-primary" />
                    {dealer.phone}
                  </p>
                  <p className="flex items-center gap-2">
                    <Mail className="size-4 shrink-0 text-primary" />
                    {dealer.email}
                  </p>
                  <div className="flex items-start gap-2">
                    <Clock className="mt-0.5 size-4 shrink-0 text-primary" />
                    <div>
                      <p>{dealer.scheduleWeekdays}</p>
                      <p>{dealer.scheduleSaturday}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-2">
                    {dealer.services.map((service) => (
                      <span
                        key={service}
                        className="rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground"
                      >
                        {service}
                      </span>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </PublicLayout>
  )
}
