import { Form, Link, data, redirect, useNavigation } from "react-router"
import type { Route } from "./+types/checkout"
import { PublicLayout } from "~/components/layout/PublicLayout"
import { FormErrorSummary } from "~/components/forms/FormStatus"
import { PageHeader } from "~/components/shared/PageHeader"
import { PriceTag } from "~/components/shared/PriceTag"
import { Button } from "~/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card"
import { Field, FieldLabel } from "~/components/ui/field"
import { Input } from "~/components/ui/input"
import { Progress } from "~/components/ui/progress"
import { formatKz } from "~/lib/format"
import { toFieldErrors } from "~/lib/validation"
import {
  CHECKOUT_BUYER_SCHEMA,
  CHECKOUT_CONFIGURATION_SCHEMA,
  CHECKOUT_CONFIRMATION_SCHEMA,
  createOrderSchema,
} from "~/schemas"
import { getCarBySlug } from "~/services/cars.server"
import {
  commitCheckoutSession,
  destroyCheckoutSession,
  getCheckoutSession,
  type CheckoutDraft,
} from "~/services/checkout.server"
import { listDealerships } from "~/services/dealerships.server"
import { createOrder } from "~/services/orders.server"
import { requireCustomer } from "~/services/session.server"
import { getStockForCar, getStockQuantity } from "~/services/stock.server"

export function meta() {
  return [
    { title: "Comprar | Hyundai Angola" },
    { name: "description", content: "Conclua a compra do seu veículo." },
  ]
}

const STEP_LABELS = ["Configuração", "Dados do comprador", "Confirmação"]

type CheckoutFormValues = Record<string, string | string[] | boolean>

function failure(
  step: number,
  errors: Record<string, string>,
  formError: string | null,
  values: CheckoutFormValues = {}
) {
  return data(
    { step, errors, formError, values },
    { status: 400 }
  )
}

export async function loader({ request, params }: Route.LoaderArgs) {
  const user = await requireCustomer(request)
  const car = await getCarBySlug(params.slug)

  if (!car) {
    throw new Response("Veículo não encontrado", {
      status: 404,
      statusText: "Veículo não encontrado",
    })
  }

  const [dealerships, stock] = await Promise.all([
    listDealerships(),
    getStockForCar(car.id),
  ])
  const url = new URL(request.url)
  const session = await getCheckoutSession(request.headers.get("Cookie"))
  const storedDraft = session.get("draft")
  const draft =
    storedDraft && storedDraft.carSlug === car.slug ? storedDraft : null
  const requestedStep = Number(url.searchParams.get("step") ?? "1")
  const step =
    requestedStep === 2 || requestedStep === 3 ? requestedStep : 1

  if (step > 1 && !draft) {
    return redirect(`/checkout/${car.slug}`)
  }
  if (step === 3 && !draft?.customerName) {
    return redirect(`/checkout/${car.slug}?step=2`)
  }

  const versionId = url.searchParams.get("versao")
  const colorId = url.searchParams.get("cor")
  const initialVersionId =
    versionId && car.versions.some((version) => version.id === versionId)
      ? versionId
      : draft
        ? draft.versionId
        : car.versions[0]?.id ?? ""
  const initialColorId =
    colorId && car.colors.some((color) => color.id === colorId)
      ? colorId
      : draft
        ? draft.colorId
        : car.colors[0]?.id ?? ""

  const buyer = draft ?? undefined

  return {
    user,
    car,
    dealerships,
    stock,
    step,
    draft,
    initial: {
      versionId: initialVersionId,
      colorId: initialColorId,
      dealershipId: buyer?.dealershipId ?? dealerships[0]?.id ?? "",
      accessoryIds: buyer?.accessoryIds ?? [],
      customerName: buyer?.customerName ?? user.name,
      customerEmail: buyer?.customerEmail ?? user.email,
      customerPhone: buyer?.customerPhone ?? user.phone,
      customerNif: buyer?.customerNif ?? user.nif,
      customerBi: buyer?.customerBi ?? "",
    },
  }
}

export async function action({ request, params }: Route.ActionArgs) {
  const user = await requireCustomer(request)
  const car = await getCarBySlug(params.slug)

  if (!car) {
    throw new Response("Veículo não encontrado", {
      status: 404,
      statusText: "Veículo não encontrado",
    })
  }

  const formData = await request.formData()
  const step = String(formData.get("step") ?? "1")
  const session = await getCheckoutSession(request.headers.get("Cookie"))
  const storedDraft = session.get("draft")
  const draft =
    storedDraft && storedDraft.carSlug === car.slug ? storedDraft : null

  if (step === "1") {
    const submission = CHECKOUT_CONFIGURATION_SCHEMA.safeParse({
      versionId: String(formData.get("versionId") ?? ""),
      colorId: String(formData.get("colorId") ?? ""),
      dealershipId: String(formData.get("dealershipId") ?? ""),
      accessoryIds: formData.getAll("accessoryIds").map(String),
    })
    const values = {
      versionId: String(formData.get("versionId") ?? ""),
      colorId: String(formData.get("colorId") ?? ""),
      dealershipId: String(formData.get("dealershipId") ?? ""),
      accessoryIds: formData.getAll("accessoryIds").map(String),
    }

    if (!submission.success) {
      return failure(1, toFieldErrors(submission.error), null, values)
    }

    const version = car.versions.find(
      (candidate) => candidate.id === submission.data.versionId
    )
    const color = car.colors.find(
      (candidate) => candidate.id === submission.data.colorId
    )
    if (!version || !color) {
      return failure(
        1,
        {},
        "A versão ou a cor seleccionada já não está disponível.",
        values
      )
    }

    const dealership = (
      await listDealerships()
    ).find((candidate) => candidate.id === submission.data.dealershipId)
    if (!dealership) {
      return failure(1, {}, "Seleccione um concessionário válido.", values)
    }

    const quantity = await getStockQuantity(car.id, version.id, color.id)
    if (quantity < 1) {
      return failure(
        1,
        {},
        "Esta combinação de versão e cor não tem stock disponível.",
        values
      )
    }

    const nextDraft: CheckoutDraft = {
      ...(draft ?? {}),
      carSlug: car.slug,
      carId: car.id,
      versionId: version.id,
      colorId: color.id,
      dealershipId: dealership.id,
      accessoryIds: submission.data.accessoryIds.filter((id) =>
        car.accessories.some((accessory) => accessory.id === id)
      ),
    }
    session.set("draft", nextDraft)

    return redirect(`/checkout/${car.slug}?step=2`, {
      headers: { "Set-Cookie": await commitCheckoutSession(session) },
    })
  }

  if (step === "2") {
    if (!draft) {
      return failure(
        2,
        {},
        "A configuração do veículo expirou. Volte ao primeiro passo."
      )
    }

    const submission = CHECKOUT_BUYER_SCHEMA.safeParse({
      customerName: String(formData.get("customerName") ?? ""),
      customerEmail: String(formData.get("customerEmail") ?? ""),
      customerPhone: String(formData.get("customerPhone") ?? ""),
      customerNif: String(formData.get("customerNif") ?? ""),
      customerBi: String(formData.get("customerBi") ?? ""),
    })
    const values = {
      customerName: String(formData.get("customerName") ?? ""),
      customerEmail: String(formData.get("customerEmail") ?? ""),
      customerPhone: String(formData.get("customerPhone") ?? ""),
      customerNif: String(formData.get("customerNif") ?? ""),
      customerBi: String(formData.get("customerBi") ?? ""),
    }

    if (!submission.success) {
      return failure(2, toFieldErrors(submission.error), null, values)
    }

    session.set("draft", { ...draft, ...submission.data })

    return redirect(`/checkout/${car.slug}?step=3`, {
      headers: { "Set-Cookie": await commitCheckoutSession(session) },
    })
  }

  if (step === "3") {
    if (!draft) {
      return failure(
        3,
        {},
        "Os dados do pedido expiraram. Volte ao primeiro passo."
      )
    }

    const confirmation = CHECKOUT_CONFIRMATION_SCHEMA.safeParse({
      acceptTerms: formData.get("acceptTerms") === "on",
    })
    if (!confirmation.success) {
      return failure(
        3,
        toFieldErrors(confirmation.error),
        null,
        { acceptTerms: false }
      )
    }

    const submission = createOrderSchema.safeParse({
      ...draft,
      carId: car.id,
    })
    if (!submission.success) {
      return failure(
        3,
        toFieldErrors(submission.error),
        "Os dados do pedido estão incompletos. Volte ao passo anterior."
      )
    }

    try {
      const order = await createOrder(user.id, submission.data)
      return redirect(`/conta/pedidos/${order.id}/pagamento`, {
        headers: { "Set-Cookie": await destroyCheckoutSession(session) },
      })
    } catch (error) {
      return failure(
        3,
        {},
        error instanceof Error
          ? error.message
          : "Não foi possível criar o pedido. Tente novamente."
      )
    }
  }

  return failure(1, {}, "Passo inválido.")
}

function valueOf(
  values: CheckoutFormValues | undefined,
  key: string,
  fallback: string
): string {
  const value = values?.[key]
  return typeof value === "string" && value.length > 0 ? value : fallback
}

export default function CheckoutPage({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  const { car, dealerships, stock, step, initial } = loaderData
  const navigation = useNavigation()
  const isSubmitting = navigation.state !== "idle"
  const values = actionData?.values

  const selectedVersionId = valueOf(values, "versionId", initial.versionId)
  const selectedColorId = valueOf(values, "colorId", initial.colorId)
  const selectedDealershipId = valueOf(
    values,
    "dealershipId",
    initial.dealershipId
  )
  const submittedAccessories = Array.isArray(values?.accessoryIds)
    ? values.accessoryIds
    : initial.accessoryIds

  const selectedVersion =
    car.versions.find((version) => version.id === selectedVersionId) ??
    car.versions[0]
  const selectedColor =
    car.colors.find((color) => color.id === selectedColorId) ?? car.colors[0]
  const selectedDealership =
    dealerships.find((dealer) => dealer.id === selectedDealershipId) ??
    dealerships[0]
  const selectedAccessories = car.accessories.filter((accessory) =>
    submittedAccessories.includes(accessory.id)
  )
  const basePrice = selectedVersion?.priceAoa ?? 0
  const accessoriesTotal = selectedAccessories.reduce(
    (total, accessory) => total + accessory.priceAoa,
    0
  )
  const total = basePrice + accessoriesTotal
  const currentStock = stock.find(
    (item) =>
      item.versionId === selectedVersion?.id &&
      item.colorId === selectedColor?.id
  )

  return (
    <PublicLayout>
      <div className="section-padding">
        <div className="container-main max-w-5xl">
          <PageHeader
            title={`Comprar Hyundai ${car.name}`}
            description="Três passos para configurar o veículo, indicar os dados do comprador e confirmar o pedido."
          >
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link to={`/carros/${car.slug}`} />}
            >
              Voltar ao veículo
            </Button>
          </PageHeader>

          <div className="mb-8 space-y-3">
            <div className="flex flex-wrap justify-between gap-2 text-sm">
              {STEP_LABELS.map((label, index) => (
                <span
                  key={label}
                  className={
                    index + 1 === step
                      ? "font-semibold text-foreground"
                      : "text-muted-foreground"
                  }
                >
                  {index + 1}. {label}
                </span>
              ))}
            </div>
            <Progress value={(step / 3) * 100} />
          </div>

          {actionData?.formError && (
            <FormErrorSummary
              message={actionData.formError}
              errors={actionData.errors}
              className="mb-6"
            />
          )}

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
            <div>
              {step === 1 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="font-heading text-xl">
                      Configuração
                    </CardTitle>
                    <CardDescription>
                      Escolha a versão, a cor, os acessórios e o concessionário.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Form method="post" className="space-y-6">
                      <input type="hidden" name="step" value="1" />

                      <fieldset className="space-y-3">
                        <legend className="text-sm font-medium">Versão</legend>
                        <div className="grid gap-3 sm:grid-cols-2">
                          {car.versions.map((version) => (
                            <label
                              key={version.id}
                              className="flex cursor-pointer items-start gap-3 rounded-lg border border-border p-3 text-sm has-checked:border-primary has-checked:bg-primary/5"
                            >
                              <input
                                type="radio"
                                name="versionId"
                                value={version.id}
                                defaultChecked={version.id === selectedVersionId}
                                className="mt-1"
                              />
                              <span>
                                <span className="block font-medium">
                                  {version.name}
                                </span>
                                <span className="block text-muted-foreground">
                                  {formatKz(version.priceAoa)}
                                </span>
                              </span>
                            </label>
                          ))}
                        </div>
                      </fieldset>

                      <fieldset className="space-y-3">
                        <legend className="text-sm font-medium">
                          Cor exterior
                        </legend>
                        <div className="flex flex-wrap gap-3">
                          {car.colors.map((color) => (
                            <label
                              key={color.id}
                              className="flex cursor-pointer items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm has-checked:border-primary has-checked:bg-primary/5"
                            >
                              <input
                                type="radio"
                                name="colorId"
                                value={color.id}
                                defaultChecked={color.id === selectedColorId}
                              />
                              <span
                                className="size-4 rounded-full border border-border"
                                style={{ backgroundColor: color.hex }}
                                aria-hidden="true"
                              />
                              {color.name}
                            </label>
                          ))}
                        </div>
                      </fieldset>

                      {car.accessories.length > 0 && (
                        <fieldset className="space-y-3">
                          <legend className="text-sm font-medium">
                            Acessórios
                          </legend>
                          <div className="space-y-2">
                            {car.accessories.map((accessory) => (
                              <label
                                key={accessory.id}
                                className="flex cursor-pointer items-start gap-3 rounded-lg border border-border p-3 text-sm"
                              >
                                <input
                                  type="checkbox"
                                  name="accessoryIds"
                                  value={accessory.id}
                                  defaultChecked={submittedAccessories.includes(
                                    accessory.id
                                  )}
                                  className="mt-1"
                                />
                                <span>
                                  <span className="block font-medium">
                                    {accessory.name}
                                  </span>
                                  <span className="block text-muted-foreground">
                                    {accessory.description} ·{" "}
                                    {formatKz(accessory.priceAoa)}
                                  </span>
                                </span>
                              </label>
                            ))}
                          </div>
                        </fieldset>
                      )}

                      <Field>
                        <FieldLabel htmlFor="dealershipId">
                          Concessionário
                        </FieldLabel>
                        <select
                          id="dealershipId"
                          name="dealershipId"
                          defaultValue={selectedDealershipId}
                          className="h-11 w-full rounded-md border border-input bg-transparent px-2.5 text-sm"
                        >
                          {dealerships.map((dealer) => (
                            <option key={dealer.id} value={dealer.id}>
                              {dealer.name} — {dealer.city}, {dealer.province}
                            </option>
                          ))}
                        </select>
                      </Field>

                      {currentStock && (
                        <p className="text-sm text-muted-foreground">
                          Stock actual para esta combinação:{" "}
                          <strong className="text-foreground">
                            {currentStock.quantity} unidade(s)
                          </strong>
                        </p>
                      )}

                      <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting ? "A validar…" : "Continuar"}
                      </Button>
                    </Form>
                  </CardContent>
                </Card>
              )}

              {step === 2 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="font-heading text-xl">
                      Dados do comprador
                    </CardTitle>
                    <CardDescription>
                      Estes dados serão associados ao pedido e ao pagamento.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Form method="post" className="space-y-5">
                      <input type="hidden" name="step" value="2" />

                      <Field>
                        <FieldLabel htmlFor="customerName">
                          Nome completo
                        </FieldLabel>
                        <Input
                          id="customerName"
                          name="customerName"
                          autoComplete="name"
                          defaultValue={valueOf(
                            values,
                            "customerName",
                            initial.customerName
                          )}
                        />
                      </Field>

                      <Field>
                        <FieldLabel htmlFor="customerEmail">Email</FieldLabel>
                        <Input
                          id="customerEmail"
                          name="customerEmail"
                          type="email"
                          autoComplete="email"
                          defaultValue={valueOf(
                            values,
                            "customerEmail",
                            initial.customerEmail
                          )}
                        />
                      </Field>

                      <div className="grid gap-5 sm:grid-cols-2">
                        <Field>
                          <FieldLabel htmlFor="customerPhone">
                            Telemóvel
                          </FieldLabel>
                          <Input
                            id="customerPhone"
                            name="customerPhone"
                            type="tel"
                            autoComplete="tel"
                            defaultValue={valueOf(
                              values,
                              "customerPhone",
                              initial.customerPhone
                            )}
                          />
                        </Field>

                        <Field>
                          <FieldLabel htmlFor="customerNif">NIF</FieldLabel>
                          <Input
                            id="customerNif"
                            name="customerNif"
                            inputMode="numeric"
                            defaultValue={valueOf(
                              values,
                              "customerNif",
                              initial.customerNif
                            )}
                          />
                        </Field>
                      </div>

                      <Field>
                        <FieldLabel htmlFor="customerBi">
                          Número do BI
                        </FieldLabel>
                        <Input
                          id="customerBi"
                          name="customerBi"
                          placeholder="000000000LA000"
                          defaultValue={valueOf(
                            values,
                            "customerBi",
                            initial.customerBi
                          )}
                        />
                      </Field>

                      <div className="flex flex-wrap gap-3">
                        <Button
                          type="submit"
                          disabled={isSubmitting}
                        >
                          {isSubmitting ? "A validar…" : "Continuar"}
                        </Button>
                        <Button
                          variant="outline"
                          nativeButton={false}
                          render={
                            <Link to={`/checkout/${car.slug}?step=1`} />
                          }
                        >
                          Voltar
                        </Button>
                      </div>
                    </Form>
                  </CardContent>
                </Card>
              )}

              {step === 3 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="font-heading text-xl">
                      Confirmar pedido
                    </CardTitle>
                    <CardDescription>
                      Revise os dados antes de gerar o pedido e as instruções de
                      pagamento.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-5">
                    <dl className="grid gap-3 text-sm sm:grid-cols-2">
                      <div>
                        <dt className="text-muted-foreground">Veículo</dt>
                        <dd className="font-medium">
                          Hyundai {car.name} · {selectedVersion?.name}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Cor</dt>
                        <dd className="font-medium">{selectedColor?.name}</dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">
                          Concessionário
                        </dt>
                        <dd className="font-medium">
                          {selectedDealership?.name}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Comprador</dt>
                        <dd className="font-medium">{initial.customerName}</dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Email</dt>
                        <dd className="font-medium">{initial.customerEmail}</dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Telemóvel</dt>
                        <dd className="font-medium">{initial.customerPhone}</dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">NIF</dt>
                        <dd className="font-medium">{initial.customerNif}</dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">BI</dt>
                        <dd className="font-medium">{initial.customerBi}</dd>
                      </div>
                    </dl>

                    <Form method="post" className="space-y-5">
                      <input type="hidden" name="step" value="3" />

                      <label className="flex items-start gap-3 rounded-lg border border-border p-3 text-sm">
                        <input
                          type="checkbox"
                          name="acceptTerms"
                          className="mt-1"
                        />
                        <span>
                          Confirmo que os dados estão correctos e aceito os{" "}
                          <Link
                            to="/termos"
                            className="text-primary underline-offset-4 hover:underline"
                          >
                            termos e condições
                          </Link>
                          .
                        </span>
                      </label>

                      <div className="flex flex-wrap gap-3">
                        <Button type="submit" disabled={isSubmitting}>
                          {isSubmitting
                            ? "A criar pedido…"
                            : "Criar pedido e pagar"}
                        </Button>
                        <Button
                          variant="outline"
                          nativeButton={false}
                          render={
                            <Link to={`/checkout/${car.slug}?step=2`} />
                          }
                        >
                          Voltar
                        </Button>
                      </div>
                    </Form>
                  </CardContent>
                </Card>
              )}
            </div>

            <Card className="h-fit">
              <CardHeader>
                <CardTitle className="font-heading text-xl">Resumo</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p className="font-medium">Hyundai {car.name}</p>
                <p className="text-muted-foreground">
                  {selectedVersion?.name} · {selectedColor?.name}
                </p>
                <div className="flex justify-between gap-3 border-t border-border pt-2">
                  <span className="text-muted-foreground">Versão</span>
                  <span>{formatKz(basePrice)}</span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-muted-foreground">Acessórios</span>
                  <span>{formatKz(accessoriesTotal)}</span>
                </div>
                <div className="flex justify-between gap-3 border-t border-border pt-2 font-semibold">
                  <span>Total</span>
                  <span>{formatKz(total)}</span>
                </div>
                <div className="pt-2">
                  <PriceTag amount={total} />
                </div>
                <p className="text-xs text-muted-foreground">
                  Valores fictícios. O pagamento é feito por transferência
                  bancária simulada.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </PublicLayout>
  )
}
