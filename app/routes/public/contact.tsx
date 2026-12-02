import {
  Form,
  Link,
  useNavigation,
} from "react-router"
import { Mail, MapPin, MessageSquare, Phone } from "lucide-react"
import type { Route } from "./+types/contact"
import { PublicLayout } from "~/components/layout/PublicLayout"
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
import { pageMeta } from "~/lib/meta"
import { optionalStringField, stringField, toFieldErrors } from "~/lib/validation"
import { contactMessageSchema } from "~/schemas"
import { listDealerships } from "~/services/dealerships.server"
import { createMessage } from "~/services/messages.server"
import { getUser } from "~/services/session.server"
import { getSettings } from "~/services/settings.server"

export { PublicErrorBoundary as ErrorBoundary }

export function meta() {
  return pageMeta({
    title: "Contacto | Hyundai Angola",
    description:
      "Contacte a equipa Hyundai Angola ou encontre o concessionário mais próximo. Envie uma mensagem através do formulário de contacto.",
  })
}

export async function loader({ request }: Route.LoaderArgs) {
  const [settings, dealerships, user] = await Promise.all([
    getSettings(),
    listDealerships(),
    getUser(request),
  ])
  return { settings, dealerships, user }
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData()

  const values = {
    name: stringField(formData, "name"),
    email: stringField(formData, "email"),
    phone: stringField(formData, "phone"),
    subject: stringField(formData, "subject"),
    message: stringField(formData, "message"),
  }

  const parsed = contactMessageSchema.safeParse({
    ...values,
    notes: optionalStringField(formData, "notes"),
  })

  if (!parsed.success) {
    return { errors: toFieldErrors(parsed.error), values }
  }

  const message = await createMessage(parsed.data)
  return { success: true as const, message }
}

export default function ContactPage({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  const { settings, dealerships, user } = loaderData
  const navigation = useNavigation()

  const success =
    actionData && "success" in actionData ? actionData : undefined
  const errors =
    actionData && "errors" in actionData ? actionData.errors : undefined
  const values =
    actionData && "values" in actionData ? actionData.values : undefined
  const isSubmitting = navigation.state === "submitting"

  return (
    <PublicLayout>
      <div className="section-padding">
        <div className="container-main space-y-8">
          <PageHeader
            title="Contacto"
            description="Fale com a equipa Hyundai Angola ou encontre o concessionário mais próximo. Os contactos apresentados são fictícios e servem apenas para demonstração."
          />

          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div className="space-y-4">
              {success ? (
                <FormSuccess
                  title="Mensagem enviada"
                  description="Obrigado pelo contacto. A equipa Hyundai Angola responderá assim que possível."
                >
                  <Button nativeButton={false} render={<Link to="/" />}>
                    Voltar ao início
                  </Button>
                </FormSuccess>
              ) : (
                <>
                  <h2 className="flex items-center gap-2 font-heading text-xl font-semibold">
                    <MessageSquare className="size-5 text-primary" />
                    Enviar mensagem
                  </h2>
                  <FormErrorSummary errors={errors} />
                  <Form
                    method="post"
                    className="space-y-5 rounded-xl border border-border bg-card p-6"
                  >
                    <div className="grid gap-5 sm:grid-cols-2">
                      <Field>
                        <FieldLabel htmlFor="name">Nome completo</FieldLabel>
                        <Input
                          id="name"
                          name="name"
                          autoComplete="name"
                          defaultValue={values?.name ?? user?.name ?? ""}
                          aria-invalid={Boolean(errors?.name)}
                        />
                        {errors?.name && <FieldError>{errors.name}</FieldError>}
                      </Field>

                      <Field>
                        <FieldLabel htmlFor="email">Email</FieldLabel>
                        <Input
                          id="email"
                          name="email"
                          type="email"
                          autoComplete="email"
                          defaultValue={values?.email ?? user?.email ?? ""}
                          aria-invalid={Boolean(errors?.email)}
                        />
                        {errors?.email && (
                          <FieldError>{errors.email}</FieldError>
                        )}
                      </Field>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                      <Field>
                        <FieldLabel htmlFor="phone">Telemóvel</FieldLabel>
                        <Input
                          id="phone"
                          name="phone"
                          type="tel"
                          inputMode="tel"
                          autoComplete="tel"
                          placeholder="923 000 000"
                          defaultValue={values?.phone ?? user?.phone ?? ""}
                          aria-invalid={Boolean(errors?.phone)}
                        />
                        {errors?.phone ? (
                          <FieldError>{errors.phone}</FieldError>
                        ) : (
                          <p className="text-xs text-muted-foreground">
                            9 dígitos, começado por 9.
                          </p>
                        )}
                      </Field>

                      <Field>
                        <FieldLabel htmlFor="subject">Assunto</FieldLabel>
                        <Input
                          id="subject"
                          name="subject"
                          defaultValue={values?.subject ?? ""}
                          aria-invalid={Boolean(errors?.subject)}
                        />
                        {errors?.subject && (
                          <FieldError>{errors.subject}</FieldError>
                        )}
                      </Field>
                    </div>

                    <Field>
                      <FieldLabel htmlFor="message">Mensagem</FieldLabel>
                      <Textarea
                        id="message"
                        name="message"
                        rows={5}
                        maxLength={1000}
                        placeholder="Como podemos ajudar?"
                        defaultValue={values?.message ?? ""}
                        aria-invalid={Boolean(errors?.message)}
                      />
                      {errors?.message && (
                        <FieldError>{errors.message}</FieldError>
                      )}
                    </Field>

                    <Button
                      type="submit"
                      size="lg"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? "A enviar…" : "Enviar mensagem"}
                    </Button>
                  </Form>
                </>
              )}
            </div>

            <aside className="space-y-4">
              <div className="rounded-xl border border-border bg-card p-6">
                <h2 className="font-heading text-lg font-semibold">
                  Apoio central
                </h2>
                <ul className="mt-4 space-y-3 text-sm">
                  <li className="flex items-start gap-2">
                    <Phone className="mt-0.5 size-4 shrink-0 text-primary" />
                    <span>{settings.supportPhone}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Mail className="mt-0.5 size-4 shrink-0 text-primary" />
                    <span>{settings.supportEmail}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                    <span>{settings.headquarters}</span>
                  </li>
                </ul>
                <p className="mt-4 rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground">
                  Horário de apoio: segunda a sexta, 08h00–17h00. Contactos
                  fictícios para demonstração.
                </p>
              </div>

              <div className="rounded-xl border border-border bg-card p-6">
                <h2 className="font-heading text-lg font-semibold">
                  Concessionários
                </h2>
                <ul className="mt-4 space-y-4 text-sm">
                  {dealerships.map((dealer) => (
                    <li key={dealer.id}>
                      <p className="font-medium">{dealer.name}</p>
                      <p className="text-muted-foreground">
                        {dealer.address}
                      </p>
                      <p className="text-muted-foreground">
                        {dealer.phone} · {dealer.email}
                      </p>
                    </li>
                  ))}
                </ul>
                <Button
                  variant="outline"
                  className="mt-4 w-full"
                  nativeButton={false}
                  render={<Link to="/concessionarios" />}
                >
                  Ver no mapa
                </Button>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </PublicLayout>
  )
}
