import { Link } from "react-router"
import type { Route } from "./+types/favourites"
import { AccountLayout } from "~/components/layout/AccountLayout"
import { CarCard } from "~/components/cars/CarCard"
import { EmptyState } from "~/components/shared/EmptyState"
import { PageHeader } from "~/components/shared/PageHeader"
import { Button } from "~/components/ui/button"
import { listFavoriteCars } from "~/services/favorites.server"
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
  const cars = await listFavoriteCars(user.id)
  const images = await getImageAssets(cars.map((car) => car.cardImageId))
  return { user, cars, images }
}

export default function FavouritesPage({ loaderData }: Route.ComponentProps) {
  return (
    <AccountLayout user={loaderData.user}>
      <PageHeader
        title="Favoritos"
        description="Veículos que guardou para consultar mais tarde."
      />

      {loaderData.cars.length === 0 ? (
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
          {loaderData.cars.map((car) => {
            const image = loaderData.images[car.cardImageId]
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
    </AccountLayout>
  )
}
