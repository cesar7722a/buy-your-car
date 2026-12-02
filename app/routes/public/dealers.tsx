import { Form, Link, useNavigation, useSearchParams } from "react-router"
import { Clock, Mail, MapPin, MapPinned, Phone } from "lucide-react"
import type { Route } from "./+types/dealers"
import { PublicLayout } from "~/components/layout/PublicLayout"
import { EmptyState } from "~/components/shared/EmptyState"
import { PageHeader } from "~/components/shared/PageHeader"
import { PublicErrorBoundary } from "~/components/shared/PublicErrorBoundary"
import { Button } from "~/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card"
import { pageMeta } from "~/lib/meta"
import { listDealerships } from "~/services/dealerships.server"

export { PublicErrorBoundary as ErrorBoundary }

export function meta() {
  return pageMeta({
    title: "Concessionários | Hyundai Angola",
    description:
      "Encontre os concessionários Hyundai em Luanda, Benguela, Huambo e Huíla. Moradas, contactos e horários fictícios de demonstração.",
  })
}

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url)
  const province = url.searchParams.get("provincia") ?? ""
  const allDealerships = await listDealerships()

  const provinces = Array.from(
    new Set(allDealerships.map((dealer) => dealer.province))
  ).sort()

  const dealerships = province
    ? allDealerships.filter((dealer) => dealer.province === province)
    : allDealerships

  return { dealerships, provinces, province }
}

const selectClassName =
  "h-11 w-full rounded-md border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

export default function DealersPage({ loaderData }: Route.ComponentProps) {
  const { dealerships, provinces, province } = loaderData
  const navigation = useNavigation()
  const [, setSearchParams] = useSearchParams()
  const isFiltering = navigation.state === "loading"

  function handleProvinceChange(value: string) {
    const params = new URLSearchParams()
    if (value) params.set("provincia", value)
    setSearchParams(params, { replace: true })
  }

  return (
    <PublicLayout>
      <div className="section-padding">
        <div className="container-main space-y-8">
          <PageHeader
            title="Concessionários"
            description="Rede de demonstração em quatro províncias. Moradas, contactos e horários são fictícios."
          />

          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <Form method="get" className="w-full sm:max-w-xs">
              <label
                htmlFor="provincia"
                className="mb-1.5 block text-sm font-medium"
              >
                Filtrar por província
              </label>
              <select
                id="provincia"
                name="provincia"
                defaultValue={province}
                onChange={(event) => handleProvinceChange(event.target.value)}
                className={selectClassName}
              >
                <option value="">Todas as províncias</option>
                {provinces.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </Form>
            <p className="text-sm text-muted-foreground">
              {dealerships.length}{" "}
              {dealerships.length === 1
                ? "concessionário encontrado"
                : "concessionários encontrados"}
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_400px]">
            <div className={isFiltering ? "opacity-60 transition-opacity" : ""}>
              {dealerships.length === 0 ? (
                <EmptyState
                  title="Nenhum concessionário nesta província"
                  description="Seleccione outra província ou consulte a rede completa."
                >
                  <Button
                    variant="outline"
                    nativeButton={false}
                    render={<Link to="/concessionarios" />}
                  >
                    Ver todas as províncias
                  </Button>
                </EmptyState>
              ) : (
                <div className="grid gap-6 md:grid-cols-2">
                  {dealerships.map((dealer) => (
                    <Card key={dealer.id} className="flex flex-col">
                      <CardHeader>
                        <CardTitle className="font-heading text-xl">
                          {dealer.name}
                        </CardTitle>
                        <p className="text-sm text-muted-foreground">
                          {dealer.city}, {dealer.province}
                        </p>
                      </CardHeader>
                      <CardContent className="flex flex-1 flex-col gap-3 text-sm">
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
                        <div className="mt-auto pt-3">
                          <Button
                            variant="outline"
                            className="w-full"
                            nativeButton={false}
                            render={<Link to="/test-drive" />}
                          >
                            Agendar test drive
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>

            <aside className="lg:sticky lg:top-24 lg:self-start">
              <div className="flex min-h-72 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-muted/30 p-8 text-center">
                <MapPinned className="size-10 text-primary" />
                <p className="font-heading text-lg font-semibold">
                  Mapa da rede
                </p>
                <p className="max-w-xs text-sm text-muted-foreground">
                  A visualização do mapa será integrada numa fase seguinte. Por
                  agora, consulte as moradas e contactos de cada
                  concessionário.
                </p>
                <div className="flex flex-wrap justify-center gap-2 pt-2">
                  {provinces.map((name) => (
                    <span
                      key={name}
                      className="rounded-full border border-border bg-background px-3 py-1 text-xs"
                    >
                      {name}
                    </span>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </PublicLayout>
  )
}
