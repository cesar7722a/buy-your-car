import * as React from "react"
import {
  Form,
  Link,
  useNavigation,
  useSearchParams,
} from "react-router"
import { CalendarDays, CheckCircle2 } from "lucide-react"
import type { Route } from "./+types/test-drive"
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
import { formatDate, formatDateInput, parseDateInput } from "~/lib/format"
import { pageMeta } from "~/lib/meta"
import { optionalStringField, stringField, toFieldErrors } from "~/lib/validation"
import { testDriveSchema } from "~/schemas"
import { listCars } from "~/services/cars.server"
import { listDealerships } from "~/services/dealerships.server"
import { getUser } from "~/services/session.server"
import { createTestDrive } from "~/services/test-drives.server"

export { PublicErrorBoundary as ErrorBoundary }

export function meta() {
  return pageMeta({
    title: "Agendar test drive | Hyundai Angola",
    description:
      "Agende um test drive gratuito num concessionário Hyundai em Angola. Escolha o modelo, a data e o período pretendido.",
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
    carId: stringField(formData, "carId"),
    dealershipId: stringField(formData, "dealershipId"),
    customerName: stringField(formData, "customerName"),
    customerEmail: stringField(formData, "customerEmail"),
    customerPhone: stringField(formData, "customerPhone"),
    preferredDate: stringField(formData, "preferredDate"),
    preferredSlot: stringField(formData, "preferredSlot"),
    notes: optionalStringField(formData, "notes") ?? "",
  }

  const parsed = testDriveSchema.safeParse(values)
  if (!parsed.success) {
    return { errors: toFieldErrors(parsed.error), values }
  }

  const user = await getUser(request)
  const testDrive = await createTestDrive(parsed.data, user?.id)

  return { success: true as const, testDrive }
}

const selectClassName =
  "h-11 w-full rounded-md border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

export default function TestDrivePage({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  const { cars, dealerships, user } = loaderData
  const navigation = useNavigation()
  const [searchParams] = useSearchParams()

  const success =
    actionData && "testDrive" in actionData ? actionData : undefined
  const errors =
    actionData && "errors" in actionData ? actionData.errors : undefined
  const values =
    actionData && "values" in actionData ? actionData.values : undefined

  const preselectedCar =
    searchParams.get("modelo") &&
    cars.some((car) => car.slug === searchParams.get("modelo"))
      ? cars.find((car) => car.slug === searchParams.get("modelo"))?.id
      : undefined

  const [preferredDate, setPreferredDate] = React.useState<Date | undefined>(
    values?.preferredDate ? parseDateInput(values.preferredDate) : undefined
  )

  const isSubmitting = navigation.state === "submitting"
  const today = React.useMemo(() => {
    const date = new Date()
    date.setHours(0, 0, 0, 0)
    return date
  }, [])

  const request = success?.testDrive

  if (request) {
    return (
      <PublicLayout>
        <div className="section-padding">
          <div className="container-main max-w-2xl">
            <FormSuccess
              title="Pedido de test drive enviado"
              description="Recebemos a sua marcação. A equipa do concessionário entrará em contacto para confirmar a data e o período."
            >
              <dl className="w-full space-y-2 rounded-lg bg-background/60 p-4 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Veículo</dt>
                  <dd className="font-medium">{request.carName}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Concessionário</dt>
                  <dd className="text-right font-medium">
                    {request.dealershipName}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Data pretendida</dt>
                  <dd className="font-medium">
                    {formatDate(request.preferredDate)}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Período</dt>
                  <dd className="font-medium">{request.preferredSlot}</dd>
                </div>
              </dl>
              <div className="flex flex-wrap gap-3">
                <Button nativeButton={false} render={<Link to="/" />}>
                  Voltar ao início
                </Button>
                <Button
                  variant="outline"
                  nativeButton={false}
                  render={<Link to="/carros" />}
                >
                  Explorar catálogo
                </Button>
              </div>
            </FormSuccess>
          </div>
        </div>
      </PublicLayout>
    )
  }

  return (
    <PublicLayout>
      <div className="section-padding">
        <div className="container-main max-w-3xl space-y-8">
          <PageHeader
            title="Agendar test drive"
            description="Escolha o modelo, o concessionário e a data pretendida. A marcação é gratuita e não exige compra."
          />

          {user && (
            <div className="flex items-center gap-2 rounded-lg bg-muted/50 p-3 text-sm text-muted-foreground">
              <CheckCircle2 className="size-4 text-success" />
              Sessão iniciada como {user.name}. O pedido ficará associado à sua
              conta.
            </div>
          )}

          <FormErrorSummary message={errors ? undefined : null} errors={errors} />

          <Form method="post" className="space-y-6 rounded-xl border border-border bg-card p-6">
            <input
              type="hidden"
              name="preferredDate"
              value={preferredDate ? formatDateInput(preferredDate) : ""}
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="carId">Veículo</FieldLabel>
                <select
                  id="carId"
                  name="carId"
                  className={selectClassName}
                  defaultValue={values?.carId ?? preselectedCar ?? cars[0]?.id ?? ""}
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
                  defaultValue={values?.dealershipId ?? dealerships[0]?.id ?? ""}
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
                    9 dígitos, começado por 9. Exemplo: 923 000 000.
                  </p>
                )}
              </Field>

              <Field>
                <FieldLabel htmlFor="preferredSlot">Período pretendido</FieldLabel>
                <select
                  id="preferredSlot"
                  name="preferredSlot"
                  className={selectClassName}
                  defaultValue={values?.preferredSlot ?? "Manhã (09h–12h)"}
                >
                  <option value="Manhã (09h–12h)">Manhã (09h–12h)</option>
                  <option value="Tarde (14h–17h)">Tarde (14h–17h)</option>
                </select>
                {errors?.preferredSlot && (
                  <FieldError>{errors.preferredSlot}</FieldError>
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
                  A data será confirmada pelo concessionário.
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
                placeholder="Indique alguma preferência ou necessidade de acessibilidade."
                defaultValue={values?.notes ?? ""}
              />
              {errors?.notes && <FieldError>{errors.notes}</FieldError>}
            </Field>

            <Button type="submit" size="lg" disabled={isSubmitting}>
              {isSubmitting ? "A enviar…" : "Confirmar marcação"}
            </Button>
            <p className="text-xs text-muted-foreground">
              Ao enviar, aceita ser contactado pelo concessionário seleccionado.
              Dados de demonstração.
            </p>
          </Form>
        </div>
      </div>
    </PublicLayout>
  )
}
