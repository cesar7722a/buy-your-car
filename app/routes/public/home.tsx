import { Link } from "react-router"
import type { Route } from "./+types/home"
import { PublicLayout } from "~/components/layout/PublicLayout"
import { CarCard } from "~/components/cars/CarCard"
import { Button } from "~/components/ui/button"
import { Section, SectionHeader } from "~/components/shared/Section"
import { listBanners } from "~/services/content.server"
import { getFeaturedCars } from "~/services/cars.server"
import { getImageAssets } from "~/services/images.server"

export function meta() {
  return [
    { title: "Hyundai Angola | Veículos novos e compra online" },
    {
      name: "description",
      content:
        "Explore a gama Hyundai em Angola, compare modelos, agende test drives e compre online com acompanhamento do pedido.",
    },
  ]
}

export async function loader() {
  const [cars, banners] = await Promise.all([
    getFeaturedCars(4),
    listBanners(),
  ])
  const images = await getImageAssets([
    ...banners.map((banner) => banner.imageId),
    ...cars.map((car) => car.cardImageId),
  ])

  return { cars, banners, images }
}

export default function HomePage({ loaderData }: Route.ComponentProps) {
  const { cars, banners, images } = loaderData
  const heroBanner = banners[0]
  const heroImage = heroBanner ? images[heroBanner.imageId] : undefined
  const secondaryBanner = banners[1]
  const secondaryImage = secondaryBanner
    ? images[secondaryBanner.imageId]
    : undefined

  return (
    <PublicLayout>
      <section className="relative overflow-hidden bg-muted/30">
        <div className="container-main grid gap-8 py-12 lg:grid-cols-2 lg:items-center lg:py-20">
          <div className="space-y-6">
            <p className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-accent">
              Hyundai Angola
            </p>
            <h1 className="heading-1 max-w-xl text-foreground">
              {heroBanner?.title ?? "Mobilidade para cada percurso em Angola"}
            </h1>
            <p className="max-w-lg text-lg text-muted-foreground">
              {heroBanner?.subtitle ??
                "Conheça a gama de veículos, compare versões e acompanhe todo o processo de compra online."}
            </p>
            <div className="flex flex-wrap gap-3">
              <Button
                size="lg"
                nativeButton={false}
                render={<Link to={heroBanner?.ctaHref ?? "/carros"} />}
              >
                {heroBanner?.ctaLabel ?? "Ver veículos"}
              </Button>
              <Button
                size="lg"
                variant="outline"
                nativeButton={false}
                render={<Link to="/test-drive" />}
              >
                Agendar test drive
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Imagens e preços provisórios para demonstração. Os valores são exemplos em kwanzas.
            </p>
          </div>

          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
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
        </div>
      </section>

      <Section>
        <SectionHeader
          label="Gama em destaque"
          title="Veículos preparados para o seu dia-a-dia"
          description="Modelos citadinos, sedans e SUV disponíveis na rede Hyundai Angola. Consulte versões, cores e equipamento."
        />
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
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
        <div className="mt-8">
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link to="/carros" />}
          >
            Ver catálogo completo
          </Button>
        </div>
      </Section>

      {secondaryBanner && (
        <Section className="bg-muted/30">
          <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
            <div className="space-y-4">
              <h2 className="heading-2 text-foreground">{secondaryBanner.title}</h2>
              <p className="text-muted-foreground">{secondaryBanner.subtitle}</p>
              <Button
                nativeButton={false}
                render={<Link to={secondaryBanner.ctaHref} />}
              >
                {secondaryBanner.ctaLabel}
              </Button>
            </div>
            <div className="overflow-hidden rounded-2xl border border-border bg-card">
              {secondaryImage ? (
                <img
                  src={secondaryImage.url}
                  alt={secondaryImage.alt}
                  width={secondaryImage.width}
                  height={secondaryImage.height}
                  className="aspect-video w-full object-cover"
                  loading="lazy"
                />
              ) : (
                <div className="aspect-video w-full bg-muted" />
              )}
            </div>
          </div>
        </Section>
      )}

      <Section>
        <div className="grid gap-6 rounded-2xl border border-border bg-card p-8 md:grid-cols-3">
          <div>
            <p className="font-heading text-lg font-semibold text-foreground">
              Compra online acompanhada
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              Escolha o veículo, envie o comprovativo e acompanhe o estado do pedido na sua conta.
            </p>
          </div>
          <div>
            <p className="font-heading text-lg font-semibold text-foreground">
              Rede em quatro províncias
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              Concessionários em Luanda, Benguela, Huambo e Huíla para venda, test drive e pós-venda.
            </p>
          </div>
          <div>
            <p className="font-heading text-lg font-semibold text-foreground">
              Apoio ao cliente
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              Contacte a equipa para esclarecer dúvidas sobre modelos, pagamentos e entregas.
            </p>
            <Button
              variant="link"
              className="mt-2 px-0"
              nativeButton={false}
              render={<Link to="/contacto" />}
            >
              Falar com a equipa
            </Button>
          </div>
        </div>
      </Section>
    </PublicLayout>
  )
}
