import { data, redirect } from "react-router"
import type { Route } from "./+types/vehicle-new"
import { VehicleForm } from "~/components/admin/VehicleForm"
import { AdminLayout } from "~/components/layout/AdminLayout"
import { PageHeader } from "~/components/shared/PageHeader"
import { emptyCarFormValues } from "~/lib/car-form"
import { feedbackPath } from "~/lib/feedback"
import { toFieldErrors } from "~/lib/validation"
import {
  carAdminFormSchema,
  carAdminFormToInput,
  carSchema,
} from "~/schemas"
import { createCar } from "~/services/cars.server"
import { requireRole } from "~/services/session.server"

export function meta() {
  return [
    { title: "Novo Veículo | Administração Hyundai Angola" },
    { name: "description", content: "Criar novo veículo no catálogo." },
  ]
}

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireRole(request, ["admin"])
  return { user, defaultValues: emptyCarFormValues() }
}

export async function action({ request }: Route.ActionArgs) {
  await requireRole(request, ["admin"])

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
    await createCar(carResult.data)
  } catch (error) {
    return data(
      {
        errors: {},
        formError:
          error instanceof Error
            ? error.message
            : "Não foi possível criar o veículo.",
      },
      { status: 400 }
    )
  }

  return redirect(
    feedbackPath("/admin/veiculos", "success", "Veículo criado com sucesso.")
  )
}

export default function AdminVehicleNewPage({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  return (
    <AdminLayout user={loaderData.user}>
      <PageHeader
        title="Novo veículo"
        description="Preencha os dados do modelo, versões, cores e imagens."
      />

      <VehicleForm
        defaultValues={loaderData.defaultValues}
        errors={actionData?.errors}
        formError={actionData?.formError}
      />
    </AdminLayout>
  )
}
