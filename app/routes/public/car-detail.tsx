import * as React from "react"
import {
  Form,
  Link,
  redirect,
  useNavigation,
  useSearchParams,
} from "react-router"
import {
  ArrowLeftRight,
  CalendarDays,
  CheckCircle2,
  Heart,
  ShoppingCart,
  XCircle,
} from "lucide-react"
import type { Route } from "./+types/car-detail"
import { PublicLayout } from "~/components/layout/PublicLayout"
import { EmptyState } from "~/components/shared/EmptyState"
import { PriceTag } from "~/components/shared/PriceTag"
import { PublicErrorBoundary } from "~/components/shared/PublicErrorBoundary"
import { Section, SectionHeader } from "~/components/shared/Section"
import { Badge } from "~/components/ui/badge"
import { Button } from "~/components/ui/button"
import { cn } from "~/lib/utils"
import { CATEGORY_LABELS } from "~/lib/constants"
import { formatKz } from "~/lib/format"
import { pageMeta } from "~/lib/meta"
import { getCarBySlug } from "~/services/cars.server"
import {
  addFavorite,
  listFavoriteIds,
  removeFavorite,
} from "~/services/favorites.server"
import { getImageAssets } from "~/services/images.server"
import { getUser } from "~/services/session.server"
import { getStockForCar } from "~/services/stock.server"

export { PublicErrorBoundary as ErrorBoundary }

export function meta({ loaderData }: Route.MetaArgs) {
  if (!loaderData?.car) {
    return pageMeta({
      title: "Veículo não encontrado | Hyundai Angola",
      description: "O veículo solicitado não foi encontrado.",
    })
  }

  const car = loaderData.car
  const basePrice = Math.min(...car.versions.map((v) => v.priceAoa))
  const image = loaderData.images[car.heroImageId ?? car.cardImageId]

  return pageMeta({
    title: `${car.name} | Hyundai Angola`,
    description: `${car.name} a partir de ${formatKz(basePrice)}. Conheça versões, especificações e disponibilidade na Hyundai Angola.`,
    imageUrl: image?.url,
  })
}

export async function loader({ params, request }: Route.LoaderArgs) {
  const car = await getCarBySlug(params.slug)
  if (!car) {
    throw new Response("Não encontrado", { status: 404 })
  }

  const user = await getUser(request)
  const [stock, favoriteIds] = await Promise.all([
    getStockForCar(car.id),
    user ? listFavoriteIds(user.id) : Promise.resolve([]),
  ])

  const imageIds = [
    car.cardImageId,
    car.heroImageId,
    ...car.galleryImageIds,
  ].filter((id): id is string => Boolean(id))
  const images = await getImageAssets(imageIds)

  return {
    car,
    stock,
    isFavorite: favoriteIds.includes(car.id),
    isAuthenticated: Boolean(user),
    images,
  }
}

export async function action({ request, params }: Route.ActionArgs) {
  const formData = await request.formData()
  const intent = String(formData.get("intent") ?? "")

  if (intent === "favorite") {
    const user = await getUser(request)
    if (!user) {
      return redirect(`/entrar?redirectTo=/carros/${params.slug}`)
    }
    const car = await getCarBySlug(params.slug)
    if (!car) throw new Response("Não encontrado", { status: 404 })

    const favorite = String(formData.get("favorite") ?? "") === "true"
    if (favorite) {
      await addFavorite(user.id, car.id)
    } else {
      await removeFavorite(user.id, car.id)
    }
    return { ok: true }
  }

  if (intent === "add-to-cart") {
    const car = await getCarBySlug(params.slug)
    if (!car) throw new Response("Não encontrado", { status: 404 })

    const versionId = String(formData.get("versionId") ?? "")
    const colorId = String(formData.get("colorId") ?? "")
    const version = car.versions.find((v) => v.id === versionId)
    const color = car.colors.find((c) => c.id === colorId)

    if (!version || !color) {
      return { error: "Seleccione uma versão e uma cor válidas." }
    }

    const search = new URLSearchParams({
      versao: versionId,
      cor: colorId,
    })
    return redirect(`/checkout/${car.slug}?${search.toString()}`)
  }

  return { error: "Acção inválida." }
}

function SpecRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-border py-3 last:border-b-0">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="text-right text-sm font-medium text-foreground">{value}</dd>
    </div>
  )
}

export default function CarDetailPage({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  const { car, stock, isFavorite, isAuthenticated, images } = loaderData
  const navigation = useNavigation()
  const [searchParams, setSearchParams] = useSearchParams()

  const initialVersionId =
    searchParams.get("versao") &&
    car.versions.some((v) => v.id === searchParams.get("versao"))
      ? searchParams.get("versao")!
      : car.versions[0]?.id ?? ""
  const initialColorId =
    searchParams.get("cor") &&
    car.colors.some((c) => c.id === searchParams.get("cor"))
      ? searchParams.get("cor")!
      : car.colors[0]?.id ?? ""

  const [selectedVersionId, setSelectedVersionId] =
    React.useState(initialVersionId)
  const [selectedColorId, setSelectedColorId] = React.useState(initialColorId)
  const [activeImageId, setActiveImageId] = React.useState<string | null>(
    car.heroImageId ?? car.cardImageId ?? car.galleryImageIds[0] ?? null
  )

  const selectedVersion =
    car.versions.find((v) => v.id === selectedVersionId) ?? car.versions[0]
  const selectedStock = stock.find(
    (s) =>
      s.carId === car.id &&
      s.versionId === selectedVersionId &&
      s.colorId === selectedColorId
  )
  const isAvailable = (selectedStock?.quantity ?? 0) > 0
  const galleryIds = [
    car.heroImageId,
    car.cardImageId,
    ...car.galleryImageIds,
  ].filter((id, index, arr): id is string => Boolean(id) && arr.indexOf(id) === index)

  const activeImage = activeImageId ? images[activeImageId] : undefined
  const isSubmitting = navigation.state === "submitting"

  function updateSelection(versionId: string, colorId: string) {
    setSelectedVersionId(versionId)
    setSelectedColorId(colorId)
    const next = new URLSearchParams(searchParams)
    next.set("versao", versionId)
    next.set("cor", colorId)
    setSearchParams(next, { replace: true, preventScrollReset: true })
  }

  return (
    <PublicLayout>
      <div className="section-padding">
        <div className="container-main space-y-10">
          <nav aria-label="Navegação secundária">
            <Link
              to="/carros"
              className="inline-flex min-h-11 items-center text-sm font-medium text-muted-foreground hover:text-foreground"
            >
              ← Voltar ao catálogo
            </Link>
          </nav>

          <div className="grid gap-8 lg:grid-cols-2">
            <div className="space-y-3">
              <div className="overflow-hidden rounded-2xl border border-border bg-muted">
                {activeImage ? (
                  <img
                    src={activeImage.url}
                    alt={activeImage.alt}
                    width={activeImage.width}
                    height={activeImage.height}
                    className="aspect-[4/3] w-full object-cover"
                  />
                ) : (
                  <div className="aspect-[4/3] w-full bg-muted" />
                )}
              </div>
              {galleryIds.length > 1 && (
                <div className="grid grid-cols-4 gap-2">
                  {galleryIds.map((id) => {
                    const img = images[id]
                    if (!img) return null
                    const isActive = id === activeImageId
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setActiveImageId(id)}
                        className={cn(
                          "overflow-hidden rounded-lg border-2 transition-colors",
                          isActive ? "border-primary" : "border-transparent hover:border-border"
                        )}
                        aria-label={`Ver imagem: ${img.alt}`}
                        aria-pressed={isActive}
                      >
                        <img
                          src={img.url}
                          alt={img.alt}
                          width={img.width}
                          height={img.height}
                          className="aspect-[4/3] w-full object-cover"
                          loading="lazy"
                        />
                      </button>
                    )
                  })}
                </div>
              )}
              <p className="text-xs text-muted-foreground">
                Imagem provisória para demonstração. O veículo real pode diferir.
              </p>
            </div>

            <div className="space-y-6">
              <div className="space-y-2">
                <p className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-accent">
                  {CATEGORY_LABELS[car.category]}
                </p>
                <h1 className="heading-1 text-foreground">{car.name}</h1>
                <p className="text-muted-foreground">{car.description}</p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <PriceTag
                  amount={selectedVersion?.priceAoa ?? 0}
                  prefix="A partir de"
                  className="text-xl"
                />
                <Badge variant={isAvailable ? "secondary" : "outline"}>
                  {isAvailable ? (
                    <>
                      <CheckCircle2 className="text-success" />
                      Disponível
                    </>
                  ) : (
                    <>
                      <XCircle className="text-destructive" />
                      Indisponível
                    </>
                  )}
                </Badge>
              </div>

              <div className="space-y-3">
                <p className="text-sm font-medium text-foreground">Versão</p>
                <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Versão">
                  {car.versions.map((version) => {
                    const active = version.id === selectedVersionId
                    return (
                      <button
                        key={version.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => updateSelection(version.id, selectedColorId)}
                        className={cn(
                          "min-h-11 rounded-lg border px-4 py-2 text-left text-sm transition-colors",
                          active
                            ? "border-primary bg-primary/5 text-primary"
                            : "border-border hover:border-primary/40"
                        )}
                      >
                        <span className="block font-medium">{version.name}</span>
                        <span className="block text-xs text-muted-foreground">
                          {formatKz(version.priceAoa)}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-sm font-medium text-foreground">Cor exterior</p>
                <div className="flex flex-wrap gap-3" role="radiogroup" aria-label="Cor exterior">
                  {car.colors.map((color) => {
                    const active = color.id === selectedColorId
                    return (
                      <button
                        key={color.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        aria-label={color.name}
                        onClick={() => updateSelection(selectedVersionId, color.id)}
                        className={cn(
                          "flex min-h-11 items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors",
                          active
                            ? "border-primary bg-primary/5"
                            : "border-border hover:border-primary/40"
                        )}
                      >
                        <span
                          className="size-5 rounded-full border border-border"
                          style={{ backgroundColor: color.hex }}
                          aria-hidden="true"
                        />
                        <span>{color.name}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {actionData?.error && (
                <p className="text-sm text-destructive" role="alert">
                  {actionData.error}
                </p>
              )}

              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Form method="post">
                  <input type="hidden" name="intent" value="add-to-cart" />
                  <input type="hidden" name="versionId" value={selectedVersionId} />
                  <input type="hidden" name="colorId" value={selectedColorId} />
                  <Button type="submit" size="lg" disabled={!isAvailable || isSubmitting}>
                    <ShoppingCart className="size-4" />
                    {isAvailable ? "Comprar este veículo" : "Indisponível"}
                  </Button>
                </Form>

                <Button
                  variant="outline"
                  size="lg"
                  nativeButton={false}
                  render={<Link to={`/test-drive?modelo=${car.slug}`} />}
                >
                  <CalendarDays className="size-4" />
                  Agendar test drive
                </Button>
              </div>

              <div className="flex flex-wrap gap-3">
                <Form method="post">
                  <input type="hidden" name="intent" value="favorite" />
                  <input type="hidden" name="favorite" value={String(!isFavorite)} />
                  <Button
                    type="submit"
                    variant="ghost"
                    disabled={isSubmitting}
                    className="min-h-11"
                  >
                    <Heart
                      className={cn("size-4", isFavorite && "fill-current text-accent")}
                    />
                    {isFavorite ? "Remover dos favoritos" : "Adicionar aos favoritos"}
                  </Button>
                </Form>

                <Button
                  variant="ghost"
                  className="min-h-11"
                  nativeButton={false}
                  render={<Link to={`/comparar?m=${car.slug}`} />}
                >
                  <ArrowLeftRight className="size-4" />
                  Comparar
                </Button>

                {!isAuthenticated && (
                  <p className="w-full text-xs text-muted-foreground">
                    Para guardar favoritos, será necessário iniciar sessão.
                  </p>
                )}
              </div>
            </div>
          </div>

          <Section className="py-0">
            <SectionHeader
              label="Especificações"
              title="Detalhes técnicos e equipamento"
              description="As informações abaixo são ilustrativas e podem variar consoante a versão."
            />
            <div className="grid gap-8 lg:grid-cols-2">
              <div className="space-y-6">
                <div className="rounded-xl border border-border bg-card p-6">
                  <h3 className="mb-2 font-heading text-lg font-semibold">
                    Resumo
                  </h3>
                  <dl>
                    <SpecRow
                      label="Combustível"
                      value={car.fuel}
                    />
                    <SpecRow
                      label="Transmissão"
                      value={car.transmission}
                    />
                    <SpecRow label="Potência" value={car.power} />
                    <SpecRow label="Lugares" value={car.seats} />
                    <SpecRow label="Consumo" value={car.consumption} />
                  </dl>
                </div>

                {car.specs.map((group) => (
                  <div
                    key={group.group}
                    className="rounded-xl border border-border bg-card p-6"
                  >
                    <h3 className="mb-2 font-heading text-lg font-semibold">
                      {group.group}
                    </h3>
                    <dl>
                      {group.items.map((item) => (
                        <SpecRow
                          key={`${group.group}-${item.label}`}
                          label={item.label}
                          value={item.value}
                        />
                      ))}
                    </dl>
                  </div>
                ))}
              </div>

              <div className="rounded-xl border border-border bg-card p-6">
                <h3 className="mb-4 font-heading text-lg font-semibold">
                  Destaques de equipamento
                </h3>
                <ul className="space-y-3">
                  {car.highlights.map((highlight) => (
                    <li key={highlight} className="flex items-start gap-3 text-sm">
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Section>

          {car.versions.length === 0 || car.colors.length === 0 ? (
            <EmptyState
              title="Configuração indisponível"
              description="Este modelo não tem versões ou cores disponíveis neste momento."
            />
          ) : null}
        </div>
      </div>
    </PublicLayout>
  )
}
