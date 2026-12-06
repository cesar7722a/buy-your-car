import { Form, Link, data, redirect } from "react-router"
import { CircleCheck, Trash2, XCircle } from "lucide-react"
import type { Route } from "./+types/favourites"
import { AccountLayout } from "~/components/layout/AccountLayout"
import { CarCard } from "~/components/cars/CarCard"
import { EmptyState } from "~/components/shared/EmptyState"
import { PageHeader } from "~/components/shared/PageHeader"
import { Alert, AlertDescription, AlertTitle } from "~/components/ui/alert"
import { Button } from "~/components/ui/button"
import { listFavoriteCarsDetailed, removeFavorite } from "~/services/favorites.server"
import { getImageAssets } from "~/services/images.server"
import { requireCustomerArea } from "~/services/session.server"

export function meta() {
  return [
    { title: "Favoritos | Hyundai Angola" },
    { name: "description", content: "Veículos guardados na sua conta." },
  ]
}

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireCustomerArea(request)
  const favorites = await listFavoriteCarsDetailed(user.id)
  const images = await getImageAssets(
    favorites.map((favorite) => favorite.car.cardImageId)
  )
  return {
    user,
    favorites,
    images,
    removed: new URL(request.url).searchParams.get("removido") === "1",
  }
}

export async function action({ request }: Route.ActionArgs) {
  const user = await requireCustomerArea(request)
  const formData = await request.formData()
  const intent = String(formData.get("intent") ?? "")
  const carId = String(formData.get("carId") ?? "")

  if (intent !== "remove" || !carId) {
    return data({ formError: "Acção inválida." }, { status: 400 })
  }

  try {
    await removeFavorite(user.id, carId)
    return redirect("/conta/favoritos?removido=1")
  } catch (error) {
    return data(
      {
        formError:
          error instanceof Error
            ? error.message
            : "Não foi possível remover o favorito.",
      },
      { status: 400 }
    )
  }
}

export default function FavouritesPage({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  const { user, favorites, images, removed } = loaderData

  return (
    <AccountLayout user={user}>
      <PageHeader
        title="Favoritos"
        description="Veículos que guardou para consultar mais tarde."
      />

      {removed && (
        <Alert className="mb-6">
          <CircleCheck className="text-success" />
          <AlertTitle>Favorito removido</AlertTitle>
          <AlertDescription>
            O veículo foi removido da sua lista de favoritos.
          </AlertDescription>
        </Alert>
      )}

      {actionData?.formError && (
        <Alert variant="destructive" className="mb-6">
          <XCircle />
          <AlertTitle>Não foi possível remover</AlertTitle>
          <AlertDescription>{actionData.formError}</AlertDescription>
        </Alert>
      )}

      {favorites.length === 0 ? (
        <EmptyState
          title="Sem favoritos"
          description="Explore o catálogo e guarde os modelos de que mais gosta."
        >
          <Button nativeButton={false} render={<Link to="/carros" />}>
            Ver catálogo
          </Button>
        </EmptyState>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {favorites.map(({ car }) => {
            const image = images[car.cardImageId]

            return (
              <div key={car.id} className="relative">
                <CarCard
                  slug={car.slug}
                  name={car.name}
                  category={car.category}
                  basePrice={Math.min(
                    ...car.versions.map((version) => version.priceAoa)
                  )}
                  imageUrl={image?.url}
                  imageAlt={image?.alt}
                />
                <Form
                  method="post"
                  className="absolute top-2 right-2 z-10"
                >
                  <input type="hidden" name="intent" value="remove" />
                  <input type="hidden" name="carId" value={car.id} />
                  <Button
                    type="submit"
                    variant="secondary"
                    size="icon-sm"
                    className="shadow-sm"
                    aria-label={`Remover ${car.name} dos favoritos`}
                    title="Remover dos favoritos"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </Form>
              </div>
            )
          })}
        </div>
      )}
    </AccountLayout>
  )
}
