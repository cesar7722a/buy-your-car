import * as React from "react"
import { Link, useNavigation } from "react-router"
import { SlidersHorizontal } from "lucide-react"
import type { Route } from "./+types/cars"
import { PublicLayout } from "~/components/layout/PublicLayout"
import { CarCard } from "~/components/cars/CarCard"
import {
  CarFiltersForm,
  type CarFiltersValues,
} from "~/components/cars/CarFiltersForm"
import { EmptyState } from "~/components/shared/EmptyState"
import { PageHeader } from "~/components/shared/PageHeader"
import { PublicErrorBoundary } from "~/components/shared/PublicErrorBoundary"
import { Button } from "~/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "~/components/ui/sheet"
import { Skeleton } from "~/components/ui/skeleton"
import {
  CAR_CATEGORY_OPTIONS,
  CAR_SORT_OPTIONS,
  CATEGORY_LABELS,
  FUEL_FILTER_OPTIONS,
  TRANSMISSION_FILTER_OPTIONS,
} from "~/lib/constants"
import { pageMeta } from "~/lib/meta"
import { listCars } from "~/services/cars.server"
import { getImageAssets } from "~/services/images.server"
import type { CarCategory, CarSort, FuelType, TransmissionType } from "~/types"

export { PublicErrorBoundary as ErrorBoundary }

export function meta() {
  return pageMeta({
    title: "Catálogo de Veículos | Hyundai Angola",
    description:
      "Consulte os modelos Hyundai disponíveis em Angola, preços de exemplo, versões e equipamento. Filtre por categoria, combustível, transmissão e preço.",
  })
}

function parsePrice(value: string | null): number | undefined {
  if (!value) return undefined
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined
}

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url)

  const search = url.searchParams.get("q")?.trim() ?? ""
  const categoryParam = url.searchParams.get("categoria") ?? ""
  const category = CAR_CATEGORY_OPTIONS.some(
    (option) => option.value === categoryParam
  )
    ? (categoryParam as CarCategory)
    : undefined

  const fuelParam = url.searchParams.get("combustivel") ?? ""
  const fuelOption = FUEL_FILTER_OPTIONS.find(
    (option) => option.value === fuelParam
  )

  const transmissionParam = url.searchParams.get("transmissao") ?? ""
  const transmissionOption = TRANSMISSION_FILTER_OPTIONS.find(
    (option) => option.value === transmissionParam
  )

  const minPrice = parsePrice(url.searchParams.get("precoMin"))
  const maxPrice = parsePrice(url.searchParams.get("precoMax"))

  const sortParam = url.searchParams.get("ordenar") ?? "name-asc"
  const sort = CAR_SORT_OPTIONS.some((option) => option.value === sortParam)
    ? (sortParam as CarSort)
    : "name-asc"

  const fuel: FuelType | undefined = fuelOption?.fuel
  const transmission: TransmissionType | undefined =
    transmissionOption?.transmission

  const cars = await listCars({
    search,
    category,
    fuel,
    transmission,
    minPrice,
    maxPrice,
    sort,
  })
  const images = await getImageAssets(cars.map((car) => car.cardImageId))

  const activeFilterCount = [
    search,
    category,
    fuelOption?.value,
    transmissionOption?.value,
    minPrice != null ? String(minPrice) : "",
    maxPrice != null ? String(maxPrice) : "",
  ].filter(Boolean).length

  const values: CarFiltersValues = {
    search,
    category: category ?? "",
    fuel: fuelOption?.value ?? "",
    transmission: transmissionOption?.value ?? "",
    minPrice: minPrice != null ? String(minPrice) : "",
    maxPrice: maxPrice != null ? String(maxPrice) : "",
    sort,
  }

  return { cars, images, values, activeFilterCount, category }
}

export default function CarsPage({ loaderData }: Route.ComponentProps) {
  const { cars, images, values, activeFilterCount, category } = loaderData
  const navigation = useNavigation()
  const [filtersOpen, setFiltersOpen] = React.useState(false)
  const isFiltering =
    navigation.state === "loading" &&
    navigation.location?.pathname === "/carros"

  return (
    <PublicLayout>
      <div className="section-padding">
        <div className="container-main">
          <PageHeader
            title="Catálogo de veículos"
            description="Explore a gama Hyundai disponível em Angola. Os preços apresentados são exemplos fictícios para demonstração."
          >
            <p className="text-sm text-muted-foreground">
              {cars.length}{" "}
              {cars.length === 1 ? "veículo encontrado" : "veículos encontrados"}
            </p>
          </PageHeader>

          <div className="grid gap-8 lg:grid-cols-[280px_minmax(0,1fr)]">
            <aside className="hidden lg:block">
              <div className="sticky top-24 rounded-xl border border-border bg-card p-5">
                <h2 className="font-heading text-lg font-semibold text-foreground">
                  Filtros
                </h2>
                <p className="mb-4 text-xs text-muted-foreground">
                  Os filtros ficam no endereço e podem ser partilhados.
                </p>
                <CarFiltersForm values={values} idPrefix="desktop" />
              </div>
            </aside>

            <div>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3 lg:hidden">
                <Button
                  variant="outline"
                  onClick={() => setFiltersOpen(true)}
                  className="min-h-11"
                >
                  <SlidersHorizontal className="size-4" />
                  Filtros
                  {activeFilterCount > 0 && (
                    <span className="ml-1 rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground">
                      {activeFilterCount}
                    </span>
                  )}
                </Button>
                <p className="text-sm text-muted-foreground">
                  {cars.length}{" "}
                  {cars.length === 1 ? "veículo" : "veículos"}
                </p>
              </div>

              <div className="mb-4 hidden items-center justify-between gap-3 lg:flex">
                <p className="text-sm text-muted-foreground">
                  {cars.length}{" "}
                  {cars.length === 1
                    ? "veículo encontrado"
                    : "veículos encontrados"}
                  {category ? ` em ${CATEGORY_LABELS[category]}` : ""}
                </p>
                {activeFilterCount > 0 && (
                  <Link
                    to="/carros"
                    className="inline-flex min-h-11 items-center text-sm font-medium text-primary underline-offset-4 hover:underline"
                  >
                    Limpar filtros ({activeFilterCount})
                  </Link>
                )}
              </div>

              {isFiltering && cars.length > 0 ? (
                <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {cars.map((car) => (
                    <Skeleton
                      key={car.id}
                      className="h-80 w-full rounded-xl"
                    />
                  ))}
                </div>
              ) : cars.length === 0 ? (
                <EmptyState
                  title="Nenhum veículo encontrado"
                  description="Tente alterar a pesquisa ou remover alguns filtros."
                >
                  <Button
                    variant="outline"
                    nativeButton={false}
                    render={<Link to="/carros" />}
                  >
                    Ver todos os veículos
                  </Button>
                </EmptyState>
              ) : (
                <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {cars.map((car) => {
                    const image = images[car.cardImageId]
                    const basePrice = Math.min(
                      ...car.versions.map((version) => version.priceAoa)
                    )

                    return (
                      <CarCard
                        key={car.id}
                        slug={car.slug}
                        name={car.name}
                        category={CATEGORY_LABELS[car.category]}
                        basePrice={basePrice}
                        imageUrl={image?.url}
                        imageAlt={image?.alt}
                      />
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
        <SheetContent side="bottom" className="max-h-[90svh] overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Filtros</SheetTitle>
          </SheetHeader>
          <div className="px-4 pb-6">
            <CarFiltersForm
              values={values}
              idPrefix="mobile"
              onSubmitted={() => setFiltersOpen(false)}
              onReset={() => setFiltersOpen(false)}
            />
          </div>
        </SheetContent>
      </Sheet>
    </PublicLayout>
  )
}
