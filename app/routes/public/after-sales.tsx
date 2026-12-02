import * as React from "react"
import {
  Form,
  Link,
  useNavigation,
} from "react-router"
import { CalendarDays, Wrench } from "lucide-react"
import type { Route } from "./+types/after-sales"
import { PublicLayout } from "~/components/layout/PublicLayout"
import { DatePicker } from "~/components/ui/date-picker"
import {
  FormErrorSummary,
  FormSuccess,
} from "~/components/forms/FormStatus"
import { PageHeader } from "~/components/shared/PageHeader"
import { PublicErrorBoundary } from "~/components/shared/PublicErrorBoundary"
import { Button } from "~/components/ui/button"
import { Field, FieldError, FieldLabel } from "~/components/ui/field"
import { Input } from "~/components/ui/input"
import { Textarea } from "~/components/ui/textarea"
import { SERVICE_OPTIONS } from "~/lib/constants"
import { formatDate, formatDateInput, parseDateInput } from "~/lib/format"
import { pageMeta } from "~/lib/meta"
import { optionalStringField, stringField, toFieldErrors } from "~/lib/validation"
import { serviceBookingSchema } from "~/schemas"
import { listCars } from "~/services/cars.server"
import { listDealerships } from "~/services/dealerships.server"
import { createMessage } from "~/services/messages.server"
import { getUser } from "~/services/session.server"

export { PublicErrorBoundary as ErrorBoundary }

export function meta() {
  return pageMeta({
    title: "Pós-venda e marcações | Hyundai Angola",
    description:
      "Solicite uma marcação de pós-venda: revisão periódica, garantia, peças e acessórios ou diagnóstico.",
  })
}

export async function loader({ request }: Route.LoaderArgs) {
  const [cars, dealerships, user] = await Promise.all([
    listCars(),
    listDealerships(),
    getUser(request),
  ])
  return { cars, dealerships, user }
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData()

  const values = {
    customerName: stringField(formData, "customerName"),
    customerEmail: stringField(formData, "customerEmail"),
    customerPhone: stringField(formData, "customerPhone"),
    carId: stringField(formData, "carId"),
    dealershipId: stringField(formData, "dealershipId"),
    service: stringField(formData, "service"),
    preferredDate: stringField(formData, "preferredDate"),
    notes: optionalStringField(formData, "notes") ?? "",
  }

  const parsed = serviceBookingSchema.safeParse(values)
  if (!parsed.success) {
    return { errors: toFieldErrors(parsed.error), values }
  }

  const [cars, dealerships] = await Promise.all([
    listCars(),
    listDealerships(),
  ])
  const car = cars.find((candidate) => candidate.id === parsed.data.carId)
  const dealership = dealerships.find(
    (candidate) => candidate.id === parsed.data.dealershipId
  )
  const date = parseDateInput(parsed.data.preferredDate)

  const message = await createMessage({
    name: parsed.data.customerName,
    email: parsed.data.customerEmail,
    phone: parsed.data.customerPhone,
    subject: `Marcação de pós-venda: ${parsed.data.service}`,
    message: [
      `Serviço: ${parsed.data.service}`,
      `Veículo: ${car?.name ?? parsed.data.carId}`,
      `Concessionário: ${dealership?.name ?? parsed.data.dealershipId}`,
      `Data pretendida: ${date ? formatDate(date) : parsed.data.preferredDate}`,
      `Observações: ${parsed.data.notes || "Sem observações."}`,
    ].join("\n"),
  })

  return { success: true as const, message }
}

const selectClassName =
  "h-11 w-full rounded-md border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

export default function AfterSalesPage({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  const { cars, dealerships, user } = loaderData
  const navigation = useNavigation()

  const success =
    actionData && "success" in actionData ? actionData : undefined
  const errors =
    actionData && "errors" in actionData ? actionData.errors : undefined
  const values =
    actionData && "values" in actionData ? actionData.values : undefined

  const [preferredDate, setPreferredDate] = React.useState<Date | undefined>(
    values?.preferredDate ? parseDateInput(values.preferredDate) : undefined
  )

  const isSubmitting = navigation.state === "submitting"
  const today = React.useMemo(() => {
    const date = new Date()
    date.setHours(0, 0, 0, 0)
    return date
  }, [])

  return (
    <PublicLayout>
      <div className="section-padding">
        <div className="container-main max-w-3xl space-y-8">
          <PageHeader
            title="Pós-venda"
            description="Marque uma revisão periódica ou outro serviço no concessionário da sua preferência. A marcação é enviada à equipa de pós-venda."
          />

          {success ? (
            <FormSuccess
              title="Pedido de marcação enviado"
              description="Recebemos o seu pedido. A equipa de pós-venda entrará em contacto para confirmar a data e o serviço."
            >
              <Button nativeButton={false} render={<Link to="/" />}>
                Voltar ao início
              </Button>
            </FormSuccess>
          ) : (
            <>
              <div className="flex items-center gap-2 rounded-lg bg-muted/50 p-3 text-sm text-muted-foreground">
                <Wrench className="size-4 text-primary" />
                Serviços disponíveis: revisão periódica, garantia, peças e
                acessórios e diagnóstico.
              </div>

              <FormErrorSummary errors={errors} />

              <Form
                method="post"
                className="space-y-6 rounded-xl border border-border bg-card p-6"
              >
                <input
                  type="hidden"
                  name="preferredDate"
                  value={preferredDate ? formatDateInput(preferredDate) : ""}
                />

                <div className="grid gap-5 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="customerName">Nome completo</FieldLabel>
                    <Input
                      id="customerName"
                      name="customerName"
                      autoComplete="name"
                      defaultValue={values?.customerName ?? user?.name ?? ""}
                      aria-invalid={Boolean(errors?.customerName)}
                    />
                    {errors?.customerName && (
                      <FieldError>{errors.customerName}</FieldError>
                    )}
                  </Field>

                  <Field>
                    <FieldLabel htmlFor="customerEmail">Email</FieldLabel>
                    <Input
                      id="customerEmail"
                      name="customerEmail"
                      type="email"
                      autoComplete="email"
                      defaultValue={values?.customerEmail ?? user?.email ?? ""}
                      aria-invalid={Boolean(errors?.customerEmail)}
                    />
                    {errors?.customerEmail && (
                      <FieldError>{errors.customerEmail}</FieldError>
                    )}
                  </Field>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="customerPhone">Telemóvel</FieldLabel>
                    <Input
                      id="customerPhone"
                      name="customerPhone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      placeholder="923 000 000"
                      defaultValue={values?.customerPhone ?? user?.phone ?? ""}
                      aria-invalid={Boolean(errors?.customerPhone)}
                    />
                    {errors?.customerPhone ? (
                      <FieldError>{errors.customerPhone}</FieldError>
                    ) : (
                      <p className="text-xs text-muted-foreground">
                        9 dígitos, começado por 9.
                      </p>
                    )}
                  </Field>

                  <Field>
                    <FieldLabel htmlFor="service">Serviço</FieldLabel>
                    <select
                      id="service"
                      name="service"
                      className={selectClassName}
                      defaultValue={values?.service ?? SERVICE_OPTIONS[0]}
                    >
                      {SERVICE_OPTIONS.map((service) => (
                        <option key={service} value={service}>
                          {service}
                        </option>
                      ))}
                    </select>
                    {errors?.service && (
                      <FieldError>{errors.service}</FieldError>
                    )}
                  </Field>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="carId">Veículo</FieldLabel>
                    <select
                      id="carId"
                      name="carId"
                      className={selectClassName}
                      defaultValue={values?.carId ?? cars[0]?.id ?? ""}
                    >
                      {cars.map((car) => (
                        <option key={car.id} value={car.id}>
                          Hyundai {car.name}
                        </option>
                      ))}
                    </select>
                    {errors?.carId && <FieldError>{errors.carId}</FieldError>}
                  </Field>

                  <Field>
                    <FieldLabel htmlFor="dealershipId">Concessionário</FieldLabel>
                    <select
                      id="dealershipId"
                      name="dealershipId"
                      className={selectClassName}
                      defaultValue={
                        values?.dealershipId ?? dealerships[0]?.id ?? ""
                      }
                    >
                      {dealerships.map((dealer) => (
                        <option key={dealer.id} value={dealer.id}>
                          {dealer.name} — {dealer.city}
                        </option>
                      ))}
                    </select>
                    {errors?.dealershipId && (
                      <FieldError>{errors.dealershipId}</FieldError>
                    )}
                  </Field>
                </div>

                <Field>
                  <FieldLabel>Data pretendida</FieldLabel>
                  <DatePicker
                    date={preferredDate}
                    onSelect={setPreferredDate}
                    minDate={today}
                    placeholder="Seleccione a data"
                  />
                  {errors?.preferredDate ? (
                    <FieldError>{errors.preferredDate}</FieldError>
                  ) : (
                    <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <CalendarDays className="size-3.5" />
                      A data será confirmada pela equipa de pós-venda.
                    </p>
                  )}
                </Field>

                <Field>
                  <FieldLabel htmlFor="notes">Observações (opcional)</FieldLabel>
                  <Textarea
                    id="notes"
                    name="notes"
                    rows={3}
                    maxLength={500}
                    placeholder="Descreva o serviço pretendido ou alguma anomalia."
                    defaultValue={values?.notes ?? ""}
                  />
                  {errors?.notes && <FieldError>{errors.notes}</FieldError>}
                </Field>

                <Button type="submit" size="lg" disabled={isSubmitting}>
                  {isSubmitting ? "A enviar…" : "Pedir marcação"}
                </Button>
                <p className="text-xs text-muted-foreground">
                  Dados de demonstração. A marcação não é automaticamente
                  confirmada.
                </p>
              </Form>
            </>
          )}
        </div>
      </div>
    </PublicLayout>
  )
}
