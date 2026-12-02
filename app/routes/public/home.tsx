import { Link } from "react-router"
import {
  ArrowRight,
  Banknote,
  BadgeCheck,
  Car,
  CarFront,
  CheckCircle2,
  ClipboardCheck,
  Fuel,
  Handshake,
  MapPin,
  Search,
  ShieldCheck,
  Truck,
} from "lucide-react"
import type { Route } from "./+types/home"
import { PublicLayout } from "~/components/layout/PublicLayout"
import { CarCard } from "~/components/cars/CarCard"
import { Button } from "~/components/ui/button"
import { Section, SectionHeader } from "~/components/shared/Section"
import { CATEGORY_LABELS } from "~/lib/constants"
import { pageMeta } from "~/lib/meta"
import { listBanners } from "~/services/content.server"
import { getFeaturedCars, listCars } from "~/services/cars.server"
import { listDealerships } from "~/services/dealerships.server"
import { getImageAssets } from "~/services/images.server"
import type { CarCategory } from "~/types"

const CATEGORY_CARDS: {
  category: CarCategory
  icon: typeof Car
  description: string
}[] = [
  {
    category: "citadino",
    icon: Car,
    description: "Ágeis na cidade, económicos e fáceis de estacionar.",
  },
  {
    category: "sedan",
    icon: CarFront,
    description: "Conforto e elegância para o dia-a-dia e viagens.",
  },
  {
    category: "suv",
    icon: Truck,
    description: "Espaço, altura ao solo e versatilidade para toda a família.",
  },
]

const PURCHASE_STEPS = [
  {
    icon: Search,
    title: "Escolher",
    description: "Compare modelos, versões, cores e equipamento no catálogo.",
  },
  {
    icon: ClipboardCheck,
    title: "Comprar",
    description: "Submeta o pedido com os seus dados e o concessionário preferido.",
  },
  {
    icon: Banknote,
    title: "Transferir",
    description: "Receba os dados bancários e envie o comprovativo da transferência.",
  },
  {
    icon: Handshake,
    title: "Levantar",
    description: "Acompanhe o estado do pedido e levante o veículo no concessionário.",
  },
]

const ADVANTAGES = [
  {
    icon: ShieldCheck,
    title: "Garantia oficial",
    description: "Veículos novos com garantia de fábrica e assistência da rede.",
  },
  {
    icon: Fuel,
    title: "Eficiência",
    description: "Motorizações adequadas ao trânsito urbano e às estradas nacionais.",
  },
  {
    icon: BadgeCheck,
    title: "Processo transparente",
    description: "Preços, versões e stock visíveis antes de iniciar a compra.",
  },
  {
    icon: MapPin,
    title: "Rede nacional",
    description: "Concessionários em Luanda, Benguela, Huambo e Huíla.",
  },
]

export function meta({ loaderData }: Route.MetaArgs) {
  const image = loaderData?.banners[0]
    ? loaderData.images[loaderData.banners[0].imageId]
    : undefined

  return pageMeta({
    title: "Hyundai Angola | Veículos novos e compra online",
    description:
      "Explore a gama Hyundai em Angola, compare modelos, agende test drives e compre online com acompanhamento do pedido.",
    imageUrl: image?.url,
  })
}

export async function loader() {
  const [featured, banners, dealerships, allCars] = await Promise.all([
    getFeaturedCars(4),
    listBanners(),
    listDealerships(),
    listCars(),
  ])

  const images = await getImageAssets([
    ...banners.map((banner) => banner.imageId),
    ...featured.flatMap((car) =>
      [car.cardImageId, car.heroImageId].filter((id): id is string =>
        Boolean(id)
      )
    ),
  ])

  const categoryCounts = allCars.reduce<Record<CarCategory, number>>(
    (counts, car) => {
      counts[car.category] += 1
      return counts
    },
    { citadino: 0, sedan: 0, suv: 0 }
  )

  return { featured, banners, dealerships, images, categoryCounts }
}

export default function HomePage({ loaderData }: Route.ComponentProps) {
  const { featured, banners, dealerships, images, categoryCounts } = loaderData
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
                Ver carros
                <ArrowRight className="size-4" />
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
              Imagens e preços provisórios para demonstração. Os valores são
              exemplos em kwanzas.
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
          label="Categorias"
          title="Encontre o veículo certo para si"
          description="Filtre a gama por tipo de utilização e descubra as opções disponíveis na rede Hyundai Angola."
        />
        <div className="grid gap-6 md:grid-cols-3">
          {CATEGORY_CARDS.map(({ category, icon: Icon, description }) => (
            <Link
              key={category}
              to={`/carros?categoria=${category}`}
              className="group flex flex-col gap-4 rounded-xl border border-border bg-card p-6 transition-shadow hover:shadow-md"
            >
              <div className="flex size-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Icon className="size-6" />
              </div>
              <div className="space-y-1">
                <h2 className="font-heading text-xl font-bold text-foreground group-hover:text-primary">
                  {CATEGORY_LABELS[category]}
                </h2>
                <p className="text-sm text-muted-foreground">{description}</p>
              </div>
              <p className="mt-auto text-sm font-medium text-primary">
                {categoryCounts[category]}{" "}
                {categoryCounts[category] === 1 ? "modelo" : "modelos"}
                <ArrowRight className="ml-1 inline size-3.5" />
              </p>
            </Link>
          ))}
        </div>
      </Section>

      <Section className="bg-muted/30">
        <SectionHeader
          label="Gama em destaque"
          title="Modelos preparados para o seu dia-a-dia"
          description="Citadinos, sedans e SUV disponíveis na rede Hyundai Angola. Consulte versões, cores e equipamento."
        />
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {featured.map((car) => {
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
        <div className="mt-8">
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link to="/carros" />}
          >
            Ver catálogo completo
            <ArrowRight className="size-4" />
          </Button>
        </div>
      </Section>

      <Section>
        <SectionHeader
          label="Compra online"
          title="Como comprar o seu Hyundai em quatro passos"
          description="Todo o processo é acompanhado na sua área de cliente, desde o pedido até à entrega."
        />
        <ol className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {PURCHASE_STEPS.map(({ icon: Icon, title, description }, index) => (
            <li
              key={title}
              className="relative flex flex-col gap-3 rounded-xl border border-border bg-card p-6"
            >
              <span className="font-heading text-4xl font-extrabold text-primary/10">
                0{index + 1}
              </span>
              <div className="flex size-11 items-center justify-center rounded-lg bg-accent/10 text-accent">
                <Icon className="size-5" />
              </div>
              <div className="space-y-1">
                <h3 className="font-heading text-lg font-semibold text-foreground">
                  {title}
                </h3>
                <p className="text-sm text-muted-foreground">{description}</p>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      {secondaryBanner && (
        <Section className="bg-primary text-primary-foreground">
          <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
            <div className="space-y-4">
              <p className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-accent">
                Destaque
              </p>
              <h2 className="heading-2">{secondaryBanner.title}</h2>
              <p className="text-primary-foreground/75">
                {secondaryBanner.subtitle}
              </p>
              <Button
                variant="secondary"
                nativeButton={false}
                render={<Link to={secondaryBanner.ctaHref} />}
              >
                {secondaryBanner.ctaLabel}
                <ArrowRight className="size-4" />
              </Button>
            </div>
            <div className="overflow-hidden rounded-2xl border border-primary-foreground/15 bg-primary-foreground/5">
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
                <div className="aspect-video w-full bg-primary-foreground/10" />
              )}
            </div>
          </div>
        </Section>
      )}

      <Section>
        <SectionHeader
          label="Vantagens"
          title="Porquê escolher a Hyundai Angola"
          description="Uma experiência de compra clara, apoiada por uma rede de concessionários em quatro províncias."
        />
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {ADVANTAGES.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="flex flex-col gap-3 rounded-xl border border-border bg-card p-6"
            >
              <div className="flex size-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Icon className="size-5" />
              </div>
              <h3 className="font-heading text-lg font-semibold text-foreground">
                {title}
              </h3>
              <p className="text-sm text-muted-foreground">{description}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section className="bg-muted/30">
        <SectionHeader
          label="Rede de concessionários"
          title="Perto de si em quatro províncias"
          description="Visite um concessionário para conhecer os modelos, agendar um test drive ou tratar de serviços de pós-venda."
        />
        <div className="grid gap-6 md:grid-cols-3">
          {dealerships.slice(0, 3).map((dealer) => (
            <div
              key={dealer.id}
              className="flex flex-col gap-2 rounded-xl border border-border bg-card p-6"
            >
              <p className="font-heading text-lg font-semibold text-foreground">
                {dealer.name}
              </p>
              <p className="flex items-start gap-2 text-sm text-muted-foreground">
                <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                <span>
                  {dealer.address}
                  <br />
                  {dealer.city}, {dealer.province}
                </span>
              </p>
              <p className="text-sm text-muted-foreground">{dealer.phone}</p>
            </div>
          ))}
        </div>
        <div className="mt-8">
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link to="/concessionarios" />}
          >
            Ver todos os concessionários
            <ArrowRight className="size-4" />
          </Button>
        </div>
      </Section>

      <Section>
        <div className="flex flex-col items-center gap-6 rounded-2xl bg-primary px-6 py-12 text-center text-primary-foreground sm:px-12">
          <CheckCircle2 className="size-10 text-accent" />
          <h2 className="heading-2 max-w-2xl">
            Pronto para começar a conduzir um Hyundai?
          </h2>
          <p className="max-w-xl text-primary-foreground/75">
            Explore o catálogo, compare modelos ou agende um test drive com a
            equipa Hyundai Angola.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button
              variant="secondary"
              nativeButton={false}
              render={<Link to="/carros" />}
            >
              Ver carros
            </Button>
            <Button
              variant="outline"
              className="border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
              nativeButton={false}
              render={<Link to="/contacto" />}
            >
              Falar connosco
            </Button>
          </div>
        </div>
      </Section>
    </PublicLayout>
  )
}
