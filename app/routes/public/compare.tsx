import type { ReactNode } from "react"
import { Link, useSearchParams } from "react-router"
import { ArrowRight, X } from "lucide-react"
import type { Route } from "./+types/compare"
import { PublicLayout } from "~/components/layout/PublicLayout"
import { EmptyState } from "~/components/shared/EmptyState"
import { PageHeader } from "~/components/shared/PageHeader"
import { PriceTag } from "~/components/shared/PriceTag"
import { PublicErrorBoundary } from "~/components/shared/PublicErrorBoundary"
import { Button } from "~/components/ui/button"
import { CATEGORY_LABELS } from "~/lib/constants"
import { formatKz } from "~/lib/format"
import { pageMeta } from "~/lib/meta"
import { getCarsBySlugs, listCars } from "~/services/cars.server"
import { getImageAssets } from "~/services/images.server"
import type { Car } from "~/types"

function specValue(car: Car, label: string): string {
  return (
    car.specs
      .flatMap((group) => group.items)
      .find((item) => item.label === label)?.value ?? "—"
  )
}

export { PublicErrorBoundary as ErrorBoundary }

export function meta() {
  return pageMeta({
    title: "Comparar veículos | Hyundai Angola",
    description:
      "Compare até três modelos Hyundai lado a lado: preços, especificações e equipamento.",
  })
}

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url)
  const raw = url.searchParams.get("m") ?? ""
  const slugs = raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 3)

  const [selectedCars, allCars] = await Promise.all([
    getCarsBySlugs(slugs),
    listCars(),
  ])

  // Preserve order from URL
  const bySlug = new Map(selectedCars.map((c) => [c.slug, c]))
  const ordered = slugs
    .map((s) => bySlug.get(s))
    .filter((c): c is Car => Boolean(c))

  const images = await getImageAssets(
    ordered.map((c) => c.cardImageId).filter((id): id is string => Boolean(id))
  )

  return { cars: ordered, allCars, slugs: ordered.map((c) => c.slug), images }
}

function CompareRow({
  label,
  cars,
  render,
}: {
  label: string
  cars: Car[]
  render: (car: Car) => ReactNode
}) {
  return (
    <tr className="border-b border-border">
      <th
        scope="row"
        className="bg-muted/30 px-4 py-3 text-left text-sm font-medium text-muted-foreground"
      >
        {label}
      </th>
      {cars.map((car) => (
        <td key={car.id} className="px-4 py-3 text-sm text-foreground">
          {render(car)}
        </td>
      ))}
    </tr>
  )
}

export default function ComparePage({ loaderData }: Route.ComponentProps) {
  const { cars, allCars, slugs, images } = loaderData
  const [searchParams, setSearchParams] = useSearchParams()

  function removeSlug(slug: string) {
    const next = slugs.filter((s) => s !== slug)
    const params = new URLSearchParams(searchParams)
    if (next.length > 0) params.set("m", next.join(","))
    else params.delete("m")
    setSearchParams(params, { replace: true })
  }

  function addSlug(slug: string) {
    if (slugs.includes(slug) || slugs.length >= 3) return
    const next = [...slugs, slug]
    const params = new URLSearchParams(searchParams)
    params.set("m", next.join(","))
    setSearchParams(params, { replace: true })
  }

  const availableToAdd = allCars.filter((c) => !slugs.includes(c.slug))

  return (
    <PublicLayout>
      <div className="section-padding">
        <div className="container-main space-y-8">
          <PageHeader
            title="Comparar veículos"
            description="Compare até três modelos Hyundai lado a lado. Seleccione os veículos que pretende analisar."
          />

          {cars.length < 3 && (
            <div className="flex flex-wrap items-end gap-3 rounded-xl border border-border bg-card p-4">
              <label className="flex flex-1 flex-col gap-1.5 text-sm font-medium">
                Adicionar veículo à comparação
                <select
                  className="h-11 rounded-md border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                  value=""
                  onChange={(e) => {
                    if (e.target.value) addSlug(e.target.value)
                  }}
                >
                  <option value="">Seleccione um modelo…</option>
                  {availableToAdd.map((car) => (
                    <option key={car.id} value={car.slug}>
                      {car.name}
                    </option>
                  ))}
                </select>
              </label>
              <p className="pb-2 text-xs text-muted-foreground">
                {cars.length}/3 seleccionados
              </p>
            </div>
          )}

          {cars.length === 0 ? (
            <EmptyState
              title="Nenhum veículo seleccionado"
              description="Escolha pelo menos dois modelos no catálogo para comparar especificações e preços."
            >
              <Button
                nativeButton={false}
                render={<Link to="/carros" />}
              >
                Ir para o catálogo
                <ArrowRight className="size-4" />
              </Button>
            </EmptyState>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full min-w-[640px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="w-44 px-4 py-4 text-sm font-medium text-muted-foreground">
                      Modelo
                    </th>
                    {cars.map((car) => {
                      const image = images[car.cardImageId]
                      return (
                        <th key={car.id} className="px-4 py-4 align-top">
                          <div className="space-y-3">
                            {image && (
                              <img
                                src={image.url}
                                alt={image.alt}
                                width={image.width}
                                height={image.height}
                                className="aspect-[4/3] w-full max-w-56 rounded-lg object-cover"
                                loading="lazy"
                              />
                            )}
                            <div>
                              <p className="font-heading text-lg font-semibold text-foreground">
                                {car.name}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {CATEGORY_LABELS[car.category]}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeSlug(car.slug)}
                              className="inline-flex min-h-11 items-center gap-1 text-xs text-muted-foreground hover:text-destructive"
                            >
                              <X className="size-3.5" />
                              Remover
                            </button>
                          </div>
                        </th>
                      )
                    })}
                  </tr>
                </thead>
                <tbody>
                  <CompareRow
                    label="Preço base"
                    cars={cars}
                    render={(car) => (
                      <PriceTag
                        amount={Math.min(...car.versions.map((v) => v.priceAoa))}
                        prefix="A partir de"
                      />
                    )}
                  />
                  <CompareRow
                    label="Categoria"
                    cars={cars}
                    render={(car) => CATEGORY_LABELS[car.category]}
                  />
                  <CompareRow
                    label="Motorização"
                    cars={cars}
                    render={(car) => specValue(car, "Motorização")}
                  />
                  <CompareRow
                    label="Potência"
                    cars={cars}
                    render={(car) => car.power}
                  />
                  <CompareRow
                    label="Transmissão"
                    cars={cars}
                    render={(car) => car.transmission}
                  />
                  <CompareRow
                    label="Combustível"
                    cars={cars}
                    render={(car) => car.fuel}
                  />
                  <CompareRow
                    label="Lugares"
                    cars={cars}
                    render={(car) => car.seats}
                  />
                  <CompareRow
                    label="Bagageira"
                    cars={cars}
                    render={(car) => specValue(car, "Bagageira")}
                  />
                  <CompareRow
                    label="Consumo combinado"
                    cars={cars}
                    render={(car) => car.consumption}
                  />
                  <CompareRow
                    label="Versões"
                    cars={cars}
                    render={(car) => (
                      <ul className="space-y-1">
                        {car.versions.map((v) => (
                          <li key={v.id}>
                            {v.name} — {formatKz(v.priceAoa)}
                          </li>
                        ))}
                      </ul>
                    )}
                  />
                  <CompareRow
                    label="Destaques"
                    cars={cars}
                    render={(car) => (
                      <ul className="list-inside list-disc space-y-1">
                        {car.highlights.map((h) => (
                          <li key={h}>{h}</li>
                        ))}
                      </ul>
                    )}
                  />
                </tbody>
              </table>
            </div>
          )}

          {cars.length === 1 && (
            <p className="text-sm text-muted-foreground">
              Adicione pelo menos mais um veículo para comparar lado a lado.
            </p>
          )}
        </div>
      </div>
    </PublicLayout>
  )
}
