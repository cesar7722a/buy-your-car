import { Form, Link, useSearchParams } from "react-router"
import type { Route } from "./+types/cars"
import { PublicLayout } from "~/components/layout/PublicLayout"
import { CarCard } from "~/components/cars/CarCard"
import { EmptyState } from "~/components/shared/EmptyState"
import { PageHeader } from "~/components/shared/PageHeader"
import { Button } from "~/components/ui/button"
import { Input } from "~/components/ui/input"
import { listCars } from "~/services/cars.server"
import { getImageAssets } from "~/services/images.server"
import type { CarCategory } from "~/types"

const CATEGORY_OPTIONS: { value: CarCategory | ""; label: string }[] = [
  { value: "", label: "Todas as categorias" },
  { value: "citadino", label: "Citadino" },
  { value: "sedan", label: "Sedan" },
  { value: "suv", label: "SUV" },
]

export function meta() {
  return [
    { title: "Catálogo de Veículos | Hyundai Angola" },
    {
      name: "description",
      content:
        "Consulte os modelos Hyundai disponíveis em Angola, preços de exemplo, versões e equipamento.",
    },
  ]
}

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url)
  const search = url.searchParams.get("q") ?? ""
  const categoryParam = url.searchParams.get("categoria")
  const category = CATEGORY_OPTIONS.some(
    (option) => option.value === categoryParam
  )
    ? (categoryParam as CarCategory)
    : undefined

  const cars = await listCars({ search, category })
  const images = await getImageAssets(cars.map((car) => car.cardImageId))

  return { cars, images, search, category: category ?? "" }
}

export default function CarsPage({ loaderData }: Route.ComponentProps) {
  const { cars, images, search, category } = loaderData
  const [, setSearchParams] = useSearchParams()

  return (
    <PublicLayout>
      <div className="section-padding">
        <div className="container-main">
          <PageHeader
            title="Catálogo de veículos"
            description="Explore a gama Hyundai disponível em Angola. Os preços apresentados são exemplos fictícios para demonstração."
          />

          <Form
            method="get"
            className="mb-8 grid gap-3 rounded-xl border border-border bg-card p-4 sm:grid-cols-[1fr_220px_auto]"
          >
            <div className="space-y-1.5">
              <label htmlFor="q" className="text-sm font-medium">
                Pesquisar
              </label>
              <Input
                id="q"
                name="q"
                type="search"
                placeholder="Modelo, equipamento ou característica"
                defaultValue={search}
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="categoria" className="text-sm font-medium">
                Categoria
              </label>
              <select
                id="categoria"
                name="categoria"
                defaultValue={category}
                className="h-11 w-full rounded-md border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {CATEGORY_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-end gap-2">
              <Button type="submit">Filtrar</Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setSearchParams({})}
              >
                Limpar
              </Button>
            </div>
          </Form>

          <p className="mb-4 text-sm text-muted-foreground">
            {cars.length} {cars.length === 1 ? "veículo encontrado" : "veículos encontrados"}
          </p>

          {cars.length === 0 ? (
            <EmptyState
              title="Nenhum veículo encontrado"
              description="Tente alterar a pesquisa ou escolher outra categoria."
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
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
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
                    category={car.category}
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
    </PublicLayout>
  )
}
