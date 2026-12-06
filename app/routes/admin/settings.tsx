import { useEffect } from "react"
import { data, redirect, useNavigation, useSubmit } from "react-router"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import type { Route } from "./+types/settings"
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
import { Textarea } from "~/components/ui/textarea"
import { feedbackPath } from "~/lib/feedback"
import { toFieldErrors } from "~/lib/validation"
import { appSettingsSchema, type AppSettingsInput } from "~/schemas"
import { requireRole } from "~/services/session.server"
import { getSettings, updateSettings } from "~/services/settings.server"
import { resetDemoData } from "~/services/store.server"

export function meta() {
  return [
    { title: "Definições | Administração Hyundai Angola" },
    { name: "description", content: "Configurações gerais e dados bancários." },
  ]
}

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireRole(request, ["admin"])
  const settings = await getSettings()
  return { user, settings }
}

export async function action({ request }: Route.ActionArgs) {
  await requireRole(request, ["admin"])
  const contentType = request.headers.get("content-type") ?? ""

  if (contentType.includes("application/json")) {
    const payload = (await request.json()) as { values?: unknown }
    const parsed = appSettingsSchema.safeParse(payload.values)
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
      await updateSettings(parsed.data)
    } catch (error) {
      return data(
        {
          errors: {},
          formError:
            error instanceof Error
              ? error.message
              : "Não foi possível guardar as definições.",
        },
        { status: 400 }
      )
    }

    return redirect(
      feedbackPath("/admin/definicoes", "success", "Definições actualizadas.")
    )
  }

  const formData = await request.formData()
  if (String(formData.get("intent")) === "reset-demo") {
    resetDemoData()
    return redirect(
      feedbackPath(
        "/admin/definicoes",
        "success",
        "Dados de demonstração repostos."
      )
    )
  }

  return redirect(
    feedbackPath("/admin/definicoes", "error", "Acção inválida.")
  )
}

function FieldMessage({ message }: { message?: string }) {
  if (!message) return null
  return <FieldError errors={[{ message }]} />
}

export default function AdminSettingsPage({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  const submit = useSubmit()
  const navigation = useNavigation()
  const isSubmitting = navigation.state !== "idle"

  const form = useForm<AppSettingsInput>({
    resolver: zodResolver(appSettingsSchema),
    defaultValues: loaderData.settings,
  })

  useEffect(() => {
    form.reset(loaderData.settings)
  }, [form, loaderData.settings])

  useEffect(() => {
    if (!actionData?.errors) return
    for (const [field, message] of Object.entries(actionData.errors)) {
      if (typeof message !== "string") continue
      form.setError(field as keyof AppSettingsInput, { message })
    }
  }, [actionData, form])

  const onSubmit = form.handleSubmit((values) => {
    submit(
      { values },
      { method: "post", encType: "application/json" }
    )
  })

  return (
    <AdminLayout user={loaderData.user}>
      <PageHeader
        title="Definições"
        description="Dados da empresa, pagamento, textos legais e simulador. Todos os valores são fictícios."
      />

      <form onSubmit={onSubmit} noValidate className="space-y-6">
        <FormErrorSummary
          message={actionData?.formError}
          errors={actionData?.errors}
        />

        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-xl">Empresa e suporte</CardTitle>
          </CardHeader>
          <CardContent>
            <FieldGroup className="grid gap-5 md:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="companyName">Nome da empresa</FieldLabel>
                <Input id="companyName" {...form.register("companyName")} />
                <FieldMessage
                  message={form.formState.errors.companyName?.message}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="headquarters">Sede</FieldLabel>
                <Input id="headquarters" {...form.register("headquarters")} />
                <FieldMessage
                  message={form.formState.errors.headquarters?.message}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="supportPhone">Telefone de apoio</FieldLabel>
                <Input id="supportPhone" {...form.register("supportPhone")} />
                <FieldMessage
                  message={form.formState.errors.supportPhone?.message}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="supportEmail">Email de apoio</FieldLabel>
                <Input
                  id="supportEmail"
                  type="email"
                  {...form.register("supportEmail")}
                />
                <FieldMessage
                  message={form.formState.errors.supportEmail?.message}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="paymentDeadlineHours">
                  Prazo de pagamento (horas)
                </FieldLabel>
                <Input
                  id="paymentDeadlineHours"
                  type="number"
                  min={1}
                  {...form.register("paymentDeadlineHours", {
                    valueAsNumber: true,
                  })}
                />
                <FieldMessage
                  message={form.formState.errors.paymentDeadlineHours?.message}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="simulatorAnnualRate">
                  Taxa anual do simulador (%)
                </FieldLabel>
                <Input
                  id="simulatorAnnualRate"
                  type="number"
                  min={0}
                  max={100}
                  step="0.1"
                  {...form.register("simulatorAnnualRate", {
                    valueAsNumber: true,
                  })}
                />
                <FieldMessage
                  message={form.formState.errors.simulatorAnnualRate?.message}
                />
              </Field>
              <Field orientation="horizontal" className="items-center md:col-span-2">
                <Input
                  id="maintenanceMode"
                  type="checkbox"
                  className="size-5"
                  {...form.register("maintenanceMode")}
                />
                <FieldLabel htmlFor="maintenanceMode">
                  Activar modo de manutenção
                </FieldLabel>
              </Field>
            </FieldGroup>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-xl">
              Dados bancários fictícios
            </CardTitle>
            <CardDescription>
              Nunca use dados reais nesta demonstração.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FieldGroup className="grid gap-5 md:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="bankName">Banco</FieldLabel>
                <Input
                  id="bankName"
                  {...form.register("bankDetails.bankName")}
                />
                <FieldMessage
                  message={form.formState.errors.bankDetails?.bankName?.message}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="accountHolder">Titular</FieldLabel>
                <Input
                  id="accountHolder"
                  {...form.register("bankDetails.accountHolder")}
                />
                <FieldMessage
                  message={
                    form.formState.errors.bankDetails?.accountHolder?.message
                  }
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="iban">IBAN</FieldLabel>
                <Input id="iban" {...form.register("bankDetails.iban")} />
                <FieldMessage
                  message={form.formState.errors.bankDetails?.iban?.message}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="swift">SWIFT</FieldLabel>
                <Input id="swift" {...form.register("bankDetails.swift")} />
                <FieldMessage
                  message={form.formState.errors.bankDetails?.swift?.message}
                />
              </Field>
              <Field className="md:col-span-2">
                <FieldLabel htmlFor="notice">Aviso</FieldLabel>
                <Textarea
                  id="notice"
                  rows={2}
                  {...form.register("bankDetails.notice")}
                />
                <FieldMessage
                  message={form.formState.errors.bankDetails?.notice?.message}
                />
              </Field>
            </FieldGroup>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-xl">Textos legais</CardTitle>
            <CardDescription>
              Textos apresentados como conteúdo de demonstração.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FieldGroup className="grid gap-5">
              <Field>
                <FieldLabel htmlFor="legalNotice">Aviso legal</FieldLabel>
                <Textarea
                  id="legalNotice"
                  rows={3}
                  {...form.register("legalNotice")}
                />
                <FieldMessage
                  message={form.formState.errors.legalNotice?.message}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="privacyPolicy">
                  Política de privacidade
                </FieldLabel>
                <Textarea
                  id="privacyPolicy"
                  rows={4}
                  {...form.register("privacyPolicy")}
                />
                <FieldMessage
                  message={form.formState.errors.privacyPolicy?.message}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="termsAndConditions">
                  Termos e condições
                </FieldLabel>
                <Textarea
                  id="termsAndConditions"
                  rows={4}
                  {...form.register("termsAndConditions")}
                />
                <FieldMessage
                  message={form.formState.errors.termsAndConditions?.message}
                />
              </Field>
            </FieldGroup>
          </CardContent>
        </Card>

        <div className="flex flex-wrap gap-3">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "A guardar..." : "Guardar definições"}
          </Button>
        </div>
      </form>

      <Card className="mt-6 border-destructive/30">
        <CardHeader>
          <CardTitle className="font-heading text-xl">
            Repor dados de demonstração
          </CardTitle>
          <CardDescription>
            Repõe veículos, stock, pedidos e restantes dados simulados. Esta
            acção não pode ser revertida.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ConfirmSubmit
            intent="reset-demo"
            title="Repor dados de demonstração"
            description="Todos os dados simulados serão substituídos pelos valores iniciais. Confirma?"
            triggerLabel="Repor dados"
            confirmLabel="Repor dados"
            variant="destructive"
            size="default"
          />
        </CardContent>
      </Card>
    </AdminLayout>
  )
}
