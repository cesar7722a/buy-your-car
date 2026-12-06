import { useEffect } from "react"
import { Link, data, redirect, useNavigation, useSubmit } from "react-router"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { MapPin, PencilIcon } from "lucide-react"
import type { Route } from "./+types/dealers"
import { ConfirmSubmit } from "~/components/admin/ConfirmSubmit"
import { FormErrorSummary } from "~/components/forms/FormStatus"
import { AdminLayout } from "~/components/layout/AdminLayout"
import { PageHeader } from "~/components/shared/PageHeader"
import { Button } from "~/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "~/components/ui/field"
import { Input } from "~/components/ui/input"
import { feedbackPath } from "~/lib/feedback"
import { toFieldErrors } from "~/lib/validation"
import {
  dealershipFormSchema,
  dealershipFormToInput,
  type DealershipFormInput,
} from "~/schemas"
import {
  createDealership,
  deleteDealership,
  listDealerships,
  updateDealership,
} from "~/services/dealerships.server"
import { requireRole } from "~/services/session.server"
import type { Dealership } from "~/types"

export function meta() {
  return [
    { title: "Concessionários | Administração Hyundai Angola" },
    { name: "description", content: "Gestão da rede de concessionários." },
  ]
}

function emptyValues(): DealershipFormInput {
  return {
    name: "",
    province: "Luanda",
    city: "Luanda",
    address: "",
    phone: "",
    email: "",
    scheduleWeekdays: "",
    scheduleSaturday: "",
    lat: -8.8383,
    lng: 13.2344,
    servicesText: "",
  }
}

function dealerToValues(dealer: Dealership): DealershipFormInput {
  return {
    name: dealer.name,
    province: dealer.province,
    city: dealer.city,
    address: dealer.address,
    phone: dealer.phone,
    email: dealer.email,
    scheduleWeekdays: dealer.scheduleWeekdays,
    scheduleSaturday: dealer.scheduleSaturday,
    lat: dealer.coordinates.lat,
    lng: dealer.coordinates.lng,
    servicesText: dealer.services.join(", "),
  }
}

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireRole(request, ["admin"])
  const dealerships = await listDealerships()
  const editingId = new URL(request.url).searchParams.get("editar")
  const editing = editingId
    ? (dealerships.find((dealer) => dealer.id === editingId) ?? null)
    : null

  return {
    user,
    dealerships,
    editing,
    defaultValues: editing ? dealerToValues(editing) : emptyValues(),
  }
}

export async function action({ request }: Route.ActionArgs) {
  await requireRole(request, ["admin"])
  const contentType = request.headers.get("content-type") ?? ""
  const editingId = new URL(request.url).searchParams.get("editar")

  if (contentType.includes("application/json")) {
    const payload = (await request.json()) as { values?: unknown }
    const parsed = dealershipFormSchema.safeParse(payload.values)
    if (!parsed.success) {
      return data(
        {
          errors: toFieldErrors(parsed.error),
          formError: "Corrija os campos assinalados.",
        },
        { status: 400 }
      )
    }

    try {
      if (editingId) {
        await updateDealership(editingId, dealershipFormToInput(parsed.data))
      } else {
        await createDealership(dealershipFormToInput(parsed.data))
      }
    } catch (error) {
      return data(
        {
          errors: {},
          formError:
            error instanceof Error
              ? error.message
              : "Não foi possível guardar o concessionário.",
        },
        { status: 400 }
      )
    }

    return redirect(
      feedbackPath(
        "/admin/concessionarios",
        "success",
        editingId
          ? "Concessionário actualizado."
          : "Concessionário criado."
      )
    )
  }

  const formData = await request.formData()
  if (String(formData.get("intent")) === "delete") {
    const id = String(formData.get("id") ?? "")
    try {
      await deleteDealership(id)
    } catch (error) {
      return redirect(
        feedbackPath(
          "/admin/concessionarios",
          "error",
          error instanceof Error
            ? error.message
            : "Não foi possível remover o concessionário."
        )
      )
    }
    return redirect(
      feedbackPath(
        "/admin/concessionarios",
        "success",
        "Concessionário removido."
      )
    )
  }

  return redirect(
    feedbackPath("/admin/concessionarios", "error", "Acção inválida.")
  )
}

function FieldMessage({ message }: { message?: string }) {
  if (!message) return null
  return <FieldError errors={[{ message }]} />
}


export default function AdminDealersPage({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  const submit = useSubmit()
  const navigation = useNavigation()
  const isSubmitting = navigation.state !== "idle"
  const editing = loaderData.editing

  const form = useForm<DealershipFormInput>({
    resolver: zodResolver(dealershipFormSchema),
    defaultValues: loaderData.defaultValues,
  })

  useEffect(() => {
    form.reset(loaderData.defaultValues)
  }, [form, loaderData.defaultValues])

  useEffect(() => {
    if (!actionData?.errors) return
    for (const [field, message] of Object.entries(actionData.errors)) {
      if (typeof message !== "string") continue
      form.setError(field as keyof DealershipFormInput, { message })
    }
  }, [actionData, form])

  const onSubmit = form.handleSubmit((values) => {
    submit(
      { intent: "save", values },
      { method: "post", encType: "application/json" }
    )
  })

  return (
    <AdminLayout user={loaderData.user}>
      <PageHeader
        title="Concessionários"
        description="Rede oficial de demonstração, horários e serviços."
      >
        {editing && (
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link to="/admin/concessionarios" />}
          >
            Cancelar edição
          </Button>
        )}
      </PageHeader>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="font-heading text-xl">
            {editing ? `Editar ${editing.name}` : "Novo concessionário"}
          </CardTitle>
          <CardDescription>
            Os dados são fictícios e usados apenas na demonstração.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} noValidate className="space-y-5">
            <FormErrorSummary
              message={actionData?.formError}
              errors={actionData?.errors}
            />
            <FieldGroup className="grid gap-5 md:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="name">Nome</FieldLabel>
                <Input id="name" {...form.register("name")} />
                <FieldMessage message={form.formState.errors.name?.message} />
              </Field>
              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input id="email" type="email" {...form.register("email")} />
                <FieldMessage message={form.formState.errors.email?.message} />
              </Field>
              <Field>
                <FieldLabel htmlFor="province">Província</FieldLabel>
                <Input id="province" {...form.register("province")} />
                <FieldMessage message={form.formState.errors.province?.message} />
              </Field>
              <Field>
                <FieldLabel htmlFor="city">Cidade</FieldLabel>
                <Input id="city" {...form.register("city")} />
                <FieldMessage message={form.formState.errors.city?.message} />
              </Field>
              <Field className="md:col-span-2">
                <FieldLabel htmlFor="address">Morada</FieldLabel>
                <Input id="address" {...form.register("address")} />
                <FieldMessage message={form.formState.errors.address?.message} />
              </Field>
              <Field>
                <FieldLabel htmlFor="phone">Telefone</FieldLabel>
                <Input id="phone" {...form.register("phone")} />
                <FieldMessage message={form.formState.errors.phone?.message} />
              </Field>
              <Field>
                <FieldLabel htmlFor="servicesText">Serviços</FieldLabel>
                <Input
                  id="servicesText"
                  placeholder="Vendas, Pós-venda, Peças"
                  {...form.register("servicesText")}
                />
                <FieldMessage
                  message={form.formState.errors.servicesText?.message}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="scheduleWeekdays">Horário (dias úteis)</FieldLabel>
                <Input
                  id="scheduleWeekdays"
                  placeholder="Segunda a sexta, 08h–17h"
                  {...form.register("scheduleWeekdays")}
                />
                <FieldMessage
                  message={form.formState.errors.scheduleWeekdays?.message}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="scheduleSaturday">Horário (sábado)</FieldLabel>
                <Input
                  id="scheduleSaturday"
                  placeholder="Sábado, 09h–13h"
                  {...form.register("scheduleSaturday")}
                />
                <FieldMessage
                  message={form.formState.errors.scheduleSaturday?.message}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="lat">Latitude</FieldLabel>
                <Input
                  id="lat"
                  type="number"
                  step="0.0001"
                  {...form.register("lat", { valueAsNumber: true })}
                />
                <FieldMessage message={form.formState.errors.lat?.message} />
              </Field>
              <Field>
                <FieldLabel htmlFor="lng">Longitude</FieldLabel>
                <Input
                  id="lng"
                  type="number"
                  step="0.0001"
                  {...form.register("lng", { valueAsNumber: true })}
                />
                <FieldMessage message={form.formState.errors.lng?.message} />
              </Field>
            </FieldGroup>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? "A guardar..."
                : editing
                  ? "Guardar alterações"
                  : "Criar concessionário"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        {loaderData.dealerships.map((dealer) => (
          <Card key={dealer.id}>
            <CardHeader className="flex-row items-start justify-between gap-3">
              <div>
                <CardTitle className="font-heading text-xl">{dealer.name}</CardTitle>
                <p className="text-sm text-muted-foreground">
                  {dealer.city}, {dealer.province}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  nativeButton={false}
                  render={
                    <Link to={`/admin/concessionarios?editar=${dealer.id}`} />
                  }
                >
                  <PencilIcon /> Editar
                </Button>
                <ConfirmSubmit
                  intent="delete"
                  title="Remover concessionário"
                  description={`${dealer.name} será removido da rede de demonstração.`}
                  triggerLabel="Remover"
                  confirmLabel="Remover"
                  hiddenFields={[{ name: "id", value: dealer.id }]}
                />
              </div>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p className="flex items-center gap-2">
                <MapPin className="size-4 text-muted-foreground" />
                {dealer.address}
              </p>
              <p className="text-muted-foreground">
                {dealer.phone} · {dealer.email}
              </p>
              <p className="text-muted-foreground">{dealer.scheduleWeekdays}</p>
              <p className="text-muted-foreground">{dealer.scheduleSaturday}</p>
              <p className="pt-2 text-xs text-muted-foreground">
                {dealer.services.join(" · ")}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </AdminLayout>
  )
}
