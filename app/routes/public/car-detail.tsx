import { Link } from "react-router"
import type { Route } from "./+types/car-detail"
import { PublicLayout } from "~/components/layout/PublicLayout"
import { EmptyState } from "~/components/shared/EmptyState"
import { PriceTag } from "~/components/shared/PriceTag"
import { Button } from "~/components/ui/button"
import { Badge } from "~/components/ui/badge"
import { Separator } from "~/components/ui/separator"
import { formatKz } from "~/lib/format"
import { getCarBySlug } from "~/services/cars.server"
import { listDealerships } from "~/services/dealerships.server"
import { getImageAssets } from "~/services/images.server"
import { getStockForCar } from "~/services/stock.server"

export function meta() {
  return [
    { title: "Detalhe do Veículo | Hyundai Angola" },
    {
      name: "description",
      content: "Consulte especificações, versões, cores e stock do veículo Hyundai.",
    },
  ]
}

export async function loader({ params }: Route.LoaderArgs) {
  const car = await getCarBySlug(params.slug)
  if (!car) {
    throw new Response("Veículo não encontrado", {
      status: 404,
      statusText: "Veículo não encontrado",
    })
  }

  const imageIds = [
    car.heroImageId,
    car.cardImageId,
    ...car.galleryImageIds,
  ].filter((id): id is string => Boolean(id))

  const [images, stock, dealerships] = await Promise.all([
    getImageAssets(imageIds),
    getStockForCar(car.id),
    listDealerships(),
  ])

  return { car, images, stock, dealerships }
}

export default function CarDetailPage({ loaderData }: Route.ComponentProps) {
  const { car, images, stock, dealerships } = loaderData
  const heroImage = images[car.heroImageId ?? car.cardImageId]
  const inStock = stock.filter((entry) => entry.quantity > 0)
  const basePrice = Math.min(...car.versions.map((version) => version.priceAoa))

  return (
    <PublicLayout>
      <div className="section-padding">
        <div className="container-main space-y-12">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(320px,0.7fr)]">
            <div className="overflow-hidden rounded-2xl border border-border bg-card">
              {heroImage ? (
                <img
                  src={heroImage.url}
                  alt={heroImage.alt}
                  width={heroImage.width}
                  height={heroImage.height}
                  className="aspect-video w-full object-cover"
                />
              ) : (
                <div className="aspect-video w-full bg-muted" />
              )}
            </div>

            <div className="space-y-5">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="secondary">{car.category}</Badge>
                  {car.featured && <Badge>Destaque</Badge>}
                  <Badge variant="outline">{car.fuel}</Badge>
                </div>
                <h1 className="heading-1 text-foreground">Hyundai {car.name}</h1>
                <p className="text-muted-foreground">{car.description}</p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">Preço desde</p>
                <PriceTag amount={basePrice} size="xl" />
                <p className="mt-1 text-xs text-muted-foreground">
                  Valor de exemplo para demonstração. Confirme o preço final no concessionário.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-lg border border-border p-3">
                  <p className="text-muted-foreground">Lugares</p>
                  <p className="font-medium">{car.seats}</p>
                </div>
                <div className="rounded-lg border border-border p-3">
                  <p className="text-muted-foreground">Potência</p>
                  <p className="font-medium">{car.power}</p>
                </div>
                <div className="rounded-lg border border-border p-3">
                  <p className="text-muted-foreground">Transmissão</p>
                  <p className="font-medium">{car.transmission}</p>
                </div>
                <div className="rounded-lg border border-border p-3">
                  <p className="text-muted-foreground">Consumo combinado</p>
                  <p className="font-medium">{car.consumption}</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <Button nativeButton={false} render={<Link to="/test-drive" />}>
                  Agendar test drive
                </Button>
                <Button
                  variant="outline"
                  nativeButton={false}
                  render={<Link to="/contacto" />}
                >
                  Pedir informação
                </Button>
              </div>
            </div>
          </div>

          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(320px,0.7fr)]">
            <div className="space-y-8">
              <section className="space-y-4">
                <h2 className="heading-2 text-foreground">Versões disponíveis</h2>
                <div className="space-y-3">
                  {car.versions.map((version) => (
                    <div
                      key={version.id}
                      className="rounded-xl border border-border bg-card p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="font-heading font-semibold text-foreground">
                            {version.name}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {version.equipment.join(" · ")}
                          </p>
                        </div>
                        <PriceTag amount={version.priceAoa} size="sm" />
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="space-y-4">
                <h2 className="heading-2 text-foreground">Cores</h2>
                <div className="flex flex-wrap gap-3">
                  {car.colors.map((color) => (
                    <div
                      key={color.id}
                      className="flex items-center gap-2 rounded-full border border-border bg-card px-3 py-2 text-sm"
                    >
                      <span
                        className="size-5 rounded-full border border-border"
                        style={{ backgroundColor: color.hex }}
                        aria-hidden
                      />
                      {color.name}
                    </div>
                  ))}
                </div>
              </section>

              <section className="space-y-4">
                <h2 className="heading-2 text-foreground">Galeria</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  {car.galleryImageIds.map((imageId) => {
                    const image = images[imageId]
                    if (!image) return null

                    return (
                      <img
                        key={imageId}
                        src={image.url}
                        alt={image.alt}
                        width={image.width}
                        height={image.height}
                        className="aspect-[3/2] w-full rounded-xl border border-border object-cover"
                        loading="lazy"
                      />
                    )
                  })}
                </div>
              </section>

              <section className="space-y-4">
                <h2 className="heading-2 text-foreground">Especificações</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  {car.specs.map((group) => (
                    <div
                      key={group.group}
                      className="rounded-xl border border-border bg-card p-4"
                    >
                      <p className="font-heading font-semibold text-foreground">
                        {group.group}
                      </p>
                      <dl className="mt-3 space-y-2 text-sm">
                        {group.items.map((item) => (
                          <div key={item.label} className="flex justify-between gap-3">
                            <dt className="text-muted-foreground">{item.label}</dt>
                            <dd className="text-right font-medium">{item.value}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            <aside className="space-y-6">
              <section className="rounded-xl border border-border bg-card p-4">
                <h2 className="font-heading text-lg font-semibold">Stock por concessionário</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {inStock.length} combinações de versão e cor com unidades disponíveis.
                </p>
                <Separator className="my-3" />
                {inStock.length === 0 ? (
                  <EmptyState
                    title="Sem stock imediato"
                    description="Contacte um concessionário para conhecer prazos de encomenda."
                    className="min-h-0 border-0 bg-transparent p-2"
                  />
                ) : (
                  <ul className="space-y-3 text-sm">
                    {inStock.slice(0, 8).map((entry) => (
                      <li key={`${entry.versionId}-${entry.colorId}`}>
                        <p className="font-medium">
                          {entry.versionName} · {entry.colorName}
                        </p>
                        <p className="text-muted-foreground">
                          {entry.quantity} {entry.quantity === 1 ? "unidade" : "unidades"}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="rounded-xl border border-border bg-card p-4">
                <h2 className="font-heading text-lg font-semibold">Acessórios</h2>
                <ul className="mt-3 space-y-3">
                  {car.accessories.map((accessory) => (
                    <li key={accessory.id} className="text-sm">
                      <div className="flex justify-between gap-3">
                        <p className="font-medium">{accessory.name}</p>
                        <span className="text-muted-foreground">
                          {formatKz(accessory.priceAoa)}
                        </span>
                      </div>
                      <p className="text-muted-foreground">{accessory.description}</p>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="rounded-xl border border-border bg-card p-4">
                <h2 className="font-heading text-lg font-semibold">Onde ver este modelo</h2>
                <ul className="mt-3 space-y-3 text-sm">
                  {dealerships.map((dealer) => (
                    <li key={dealer.id}>
                      <p className="font-medium">{dealer.name}</p>
                      <p className="text-muted-foreground">
                        {dealer.city}, {dealer.province}
                      </p>
                    </li>
                  ))}
                </ul>
                <Button
                  variant="link"
                  className="mt-2 px-0"
                  nativeButton={false}
                  render={<Link to="/concessionarios" />}
                >
                  Ver todos os concessionários
                </Button>
              </section>
            </aside>
          </div>
        </div>
      </div>
    </PublicLayout>
  )
}
