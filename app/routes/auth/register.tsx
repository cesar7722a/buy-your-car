import { useEffect } from "react"
import {
  Form,
  Link,
  data,
  redirect,
  useNavigation,
  useSubmit,
} from "react-router"
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import type { Route } from "./+types/register"
import { AuthShell } from "~/components/forms/AuthShell"
import { FormErrorSummary } from "~/components/forms/FormStatus"
import { Checkbox } from "~/components/ui/checkbox"
import { Button } from "~/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "~/components/ui/field"
import { Input } from "~/components/ui/input"
import { dashboardPathForRole } from "~/lib/auth"
import { ANGOLA_PROVINCES } from "~/lib/constants"
import { toFieldErrors } from "~/lib/validation"
import { registerSchema, type RegisterInput } from "~/schemas"
import {
  commitSession,
  getSession,
  getUser,
} from "~/services/session.server"
import { createUser, getUserByEmail } from "~/services/users.server"

export function meta() {
  return [
    { title: "Criar conta | Hyundai Angola" },
    {
      name: "description",
      content: "Crie a sua conta de cliente Hyundai Angola.",
    },
  ]
}

const EMPTY_VALUES = {
  name: "",
  email: "",
  phone: "",
  nif: "",
  province: "",
  address: "",
  password: "",
  confirmPassword: "",
  acceptTerms: false,
}

export async function loader({ request }: Route.LoaderArgs) {
  const user = await getUser(request)
  if (user) return redirect(dashboardPathForRole(user.role))
  return null
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData()
  const raw = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    nif: String(formData.get("nif") ?? ""),
    province: String(formData.get("province") ?? ""),
    address: String(formData.get("address") ?? ""),
    password: String(formData.get("password") ?? ""),
    confirmPassword: String(formData.get("confirmPassword") ?? ""),
    acceptTerms: formData.get("acceptTerms") === "on",
  }
  const submission = registerSchema.safeParse(raw)

  if (!submission.success) {
    return data(
      {
        errors: toFieldErrors(submission.error),
        formError: null,
        values: {
          name: raw.name,
          email: raw.email,
          phone: raw.phone,
          nif: raw.nif,
          province: raw.province,
          address: raw.address,
        },
      },
      { status: 400 }
    )
  }

  const existing = await getUserByEmail(submission.data.email)
  if (existing) {
    return data(
      {
        errors: {
          email: "Já existe uma conta com este email. Inicie sessão.",
        },
        formError: null,
        values: {
          name: submission.data.name,
          email: submission.data.email,
          phone: submission.data.phone,
          nif: submission.data.nif,
          province: submission.data.province,
          address: submission.data.address,
        },
      },
      { status: 409 }
    )
  }

  const user = await createUser({
    name: submission.data.name,
    email: submission.data.email,
    phone: submission.data.phone,
    nif: submission.data.nif,
    province: submission.data.province,
    address: submission.data.address,
    demoPassword: submission.data.password,
  })

  const session = await getSession(request.headers.get("Cookie"))
  session.set("userId", user.id)

  return redirect(dashboardPathForRole(user.role), {
    headers: {
      "Set-Cookie": await commitSession(session),
    },
  })
}

export default function RegisterPage({ actionData }: Route.ComponentProps) {
  const submit = useSubmit()
  const navigation = useNavigation()
  const isSubmitting = navigation.state !== "idle"
  const form = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      ...EMPTY_VALUES,
      ...actionData?.values,
    },
  })

  useEffect(() => {
    if (!actionData?.errors) return
    for (const [field, message] of Object.entries(actionData.errors)) {
      form.setError(field as keyof RegisterInput, { message })
    }
  }, [actionData, form])

  return (
    <AuthShell
      title="Criar conta"
      description="Registe-se para comprar online e acompanhar os seus pedidos."
      footer={
        <p className="text-sm text-muted-foreground">
          Já tem conta?{" "}
          <Link
            to="/entrar"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Entrar
          </Link>
        </p>
      }
    >
      <Form
        method="post"
        className="space-y-5"
        onSubmit={(event) => {
          const formElement = event.currentTarget
          void form.handleSubmit(() => submit(formElement))(event)
        }}
      >
        <FormErrorSummary
          message={actionData?.formError}
          errors={actionData?.errors}
        />

        <FieldGroup>
          <Field data-invalid={Boolean(form.formState.errors.name)}>
            <FieldLabel htmlFor="name">Nome completo</FieldLabel>
            <Input
              id="name"
              autoComplete="name"
              aria-invalid={Boolean(form.formState.errors.name)}
              {...form.register("name")}
            />
            <FieldError>{form.formState.errors.name?.message}</FieldError>
          </Field>

          <Field data-invalid={Boolean(form.formState.errors.email)}>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="nome@exemplo.ao"
              aria-invalid={Boolean(form.formState.errors.email)}
              {...form.register("email")}
            />
            <FieldError>{form.formState.errors.email?.message}</FieldError>
          </Field>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field data-invalid={Boolean(form.formState.errors.phone)}>
              <FieldLabel htmlFor="phone">Telemóvel</FieldLabel>
              <Input
                id="phone"
                type="tel"
                autoComplete="tel"
                placeholder="+244 923 000 000"
                aria-invalid={Boolean(form.formState.errors.phone)}
                {...form.register("phone")}
              />
              <FieldError>{form.formState.errors.phone?.message}</FieldError>
            </Field>

            <Field data-invalid={Boolean(form.formState.errors.nif)}>
              <FieldLabel htmlFor="nif">NIF</FieldLabel>
              <Input
                id="nif"
                inputMode="numeric"
                placeholder="000000000"
                aria-invalid={Boolean(form.formState.errors.nif)}
                {...form.register("nif")}
              />
              <FieldError>{form.formState.errors.nif?.message}</FieldError>
            </Field>
          </div>

          <Field data-invalid={Boolean(form.formState.errors.province)}>
            <FieldLabel htmlFor="province">Província</FieldLabel>
            <select
              id="province"
              className="h-11 w-full rounded-md border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive"
              aria-invalid={Boolean(form.formState.errors.province)}
              {...form.register("province")}
            >
              <option value="">Seleccione a província</option>
              {ANGOLA_PROVINCES.map((province) => (
                <option key={province} value={province}>
                  {province}
                </option>
              ))}
            </select>
            <FieldError>{form.formState.errors.province?.message}</FieldError>
          </Field>

          <Field data-invalid={Boolean(form.formState.errors.address)}>
            <FieldLabel htmlFor="address">Morada</FieldLabel>
            <Input
              id="address"
              autoComplete="street-address"
              aria-invalid={Boolean(form.formState.errors.address)}
              {...form.register("address")}
            />
            <FieldError>{form.formState.errors.address?.message}</FieldError>
          </Field>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field data-invalid={Boolean(form.formState.errors.password)}>
              <FieldLabel htmlFor="password">Palavra-passe</FieldLabel>
              <Input
                id="password"
                type="password"
                autoComplete="new-password"
                aria-invalid={Boolean(form.formState.errors.password)}
                {...form.register("password")}
              />
              <FieldError>
                {form.formState.errors.password?.message}
              </FieldError>
            </Field>

            <Field
              data-invalid={Boolean(form.formState.errors.confirmPassword)}
            >
              <FieldLabel htmlFor="confirmPassword">
                Confirmar palavra-passe
              </FieldLabel>
              <Input
                id="confirmPassword"
                type="password"
                autoComplete="new-password"
                aria-invalid={Boolean(
                  form.formState.errors.confirmPassword
                )}
                {...form.register("confirmPassword")}
              />
              <FieldError>
                {form.formState.errors.confirmPassword?.message}
              </FieldError>
            </Field>
          </div>

          <Field
            orientation="horizontal"
            data-invalid={Boolean(form.formState.errors.acceptTerms)}
          >
            <Controller
              control={form.control}
              name="acceptTerms"
              render={({ field }) => (
                <Checkbox
                  id="acceptTerms"
                  name="acceptTerms"
                  checked={field.value}
                  onCheckedChange={(checked) => field.onChange(checked)}
                  aria-invalid={Boolean(form.formState.errors.acceptTerms)}
                />
              )}
            />
            <div className="space-y-1">
              <FieldLabel htmlFor="acceptTerms">
                Aceito os{" "}
                <Link
                  to="/termos"
                  className="text-primary underline-offset-4 hover:underline"
                >
                  termos e condições
                </Link>{" "}
                e a{" "}
                <Link
                  to="/privacidade"
                  className="text-primary underline-offset-4 hover:underline"
                >
                  política de privacidade
                </Link>
                .
              </FieldLabel>
              <FieldError>
                {form.formState.errors.acceptTerms?.message}
              </FieldError>
            </div>
          </Field>
        </FieldGroup>

        <FieldDescription>
          Os dados são fictícios nesta demonstração e ficam apenas em memória.
        </FieldDescription>

        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "A criar conta…" : "Criar conta"}
        </Button>
      </Form>
    </AuthShell>
  )
}
