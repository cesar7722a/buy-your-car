import type { Route } from "./+types/contact"
import { PublicLayout } from "~/components/layout/PublicLayout"
import { PageHeader } from "~/components/shared/PageHeader"
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card"
import { listDealerships } from "~/services/dealerships.server"
import { getSettings } from "~/services/settings.server"

export function meta() {
  return [
    { title: "Contacto | Hyundai Angola" },
    {
      name: "description",
      content:
        "Contacte a equipa Hyundai Angola ou encontre o concessionário mais próximo.",
    },
  ]
}

export async function loader() {
  const [settings, dealerships] = await Promise.all([
    getSettings(),
    listDealerships(),
  ])
  return { settings, dealerships }
}

export default function ContactPage({ loaderData }: Route.ComponentProps) {
  const { settings, dealerships } = loaderData

  return (
    <PublicLayout>
      <div className="section-padding">
        <div className="container-main max-w-5xl">
          <PageHeader
            title="Contacto"
            description="Os contactos apresentados são fictícios e servem apenas para demonstração."
          />

          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="font-heading text-xl">Apoio central</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <p>
                  <span className="text-muted-foreground">Telefone: </span>
                  {settings.supportPhone}
                </p>
                <p>
                  <span className="text-muted-foreground">Email: </span>
                  {settings.supportEmail}
                </p>
                <p>
                  <span className="text-muted-foreground">Sede: </span>
                  {settings.headquarters}
                </p>
                <p className="rounded-lg bg-muted/50 p-3 text-muted-foreground">
                  O formulário de contacto será disponibilizado numa fase seguinte. Entretanto,
                  consulte as perguntas frequentes ou visite um concessionário.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="font-heading text-xl">Concessionários</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-4 text-sm">
                  {dealerships.map((dealer) => (
                    <li key={dealer.id}>
                      <p className="font-medium">{dealer.name}</p>
                      <p className="text-muted-foreground">
                        {dealer.address}
                      </p>
                      <p className="text-muted-foreground">
                        {dealer.phone} · {dealer.email}
                      </p>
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
