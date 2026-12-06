import { data, redirect } from "react-router"
import type { Route } from "./+types/vehicle-edit"
import { VehicleForm } from "~/components/admin/VehicleForm"
import { AdminLayout } from "~/components/layout/AdminLayout"
import { PageHeader } from "~/components/shared/PageHeader"
import { carToFormValues } from "~/lib/car-form"
import { feedbackPath } from "~/lib/feedback"
import { toFieldErrors } from "~/lib/validation"
import {
  carAdminFormSchema,
  carAdminFormToInput,
  carSchema,
} from "~/schemas"
import { getCarById, updateCar } from "~/services/cars.server"
import { requireRole } from "~/services/session.server"

export function meta() {
  return [
    { title: "Editar Veículo | Administração" },
    { name: "description", content: "Editar veículo do catálogo." },
  ]
}

export async function loader({ request, params }: Route.LoaderArgs) {
  const user = await requireRole(request, ["admin"])
  const car = await getCarById(params.id)

  if (!car) {
    throw new Response("Veículo não encontrado", {
      status: 404,
      statusText: "Veículo não encontrado",
    })
  }

  return { user, car, defaultValues: carToFormValues(car) }
}

export async function action({ request, params }: Route.ActionArgs) {
  await requireRole(request, ["admin"])
  const car = await getCarById(params.id)

  if (!car) {
    throw new Response("Veículo não encontrado", {
      status: 404,
      statusText: "Veículo não encontrado",
    })
  }

  let payload: { values?: unknown }
  try {
    payload = await request.json()
  } catch {
    return data(
      { errors: {}, formError: "Dados do formulário inválidos." },
      { status: 400 }
    )
  }

  const formResult = carAdminFormSchema.safeParse(payload.values)
  if (!formResult.success) {
    return data(
      {
        errors: toFieldErrors(formResult.error),
        formError: "Corrija os campos assinalados.",
      },
      { status: 400 }
    )
  }

  const carResult = carSchema.safeParse(carAdminFormToInput(formResult.data))
  if (!carResult.success) {
    return data(
      {
        errors: toFieldErrors(carResult.error),
        formError: "Os dados do veículo não são válidos.",
      },
      { status: 400 }
    )
  }

  try {
    await updateCar(car.id, carResult.data)
  } catch (error) {
    return data(
      {
        errors: {},
        formError:
          error instanceof Error
            ? error.message
            : "Não foi possível actualizar o veículo.",
      },
      { status: 400 }
    )
  }

  return redirect(
    feedbackPath("/admin/veiculos", "success", "Veículo actualizado com sucesso.")
  )
}

export default function AdminVehicleEditPage({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  return (
    <AdminLayout user={loaderData.user}>
      <PageHeader
        title={`Hyundai ${loaderData.car.name}`}
        description="Actualize os dados do modelo, versões, cores e imagens."
      />

      <VehicleForm
        defaultValues={loaderData.defaultValues}
        errors={actionData?.errors}
        formError={actionData?.formError}
      />
    </AdminLayout>
  )
}
