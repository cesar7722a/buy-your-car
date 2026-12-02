import { useEffect } from "react"
import {
  Form,
  Link,
  data,
  redirect,
  useNavigation,
  useSubmit,
} from "react-router"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import type { Route } from "./+types/login"
import { AuthShell } from "~/components/forms/AuthShell"
import { FormErrorSummary } from "~/components/forms/FormStatus"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card"
import { Button } from "~/components/ui/button"
import { Field, FieldError, FieldGroup, FieldLabel } from "~/components/ui/field"
import { Input } from "~/components/ui/input"
import { dashboardPathForRole } from "~/lib/auth"
import { DEMO_ACCOUNTS } from "~/lib/constants"
import { toFieldErrors } from "~/lib/validation"
import { loginSchema, type LoginInput } from "~/schemas"
import {
  commitSession,
  getSafeRedirect,
  getSession,
  getUser,
} from "~/services/session.server"
import { authenticateUser } from "~/services/users.server"

export function meta() {
  return [
    { title: "Entrar | Hyundai Angola" },
    { name: "description", content: "Inicie sessão na sua conta Hyundai Angola." },
  ]
}

export async function loader({ request }: Route.LoaderArgs) {
  const user = await getUser(request)
  if (user) return redirect(dashboardPathForRole(user.role))

  return {
    redirectTo: new URL(request.url).searchParams.get("redirectTo") ?? "",
  }
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData()
  const submission = loginSchema.safeParse({
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
    redirectTo: formData.get("redirectTo") || undefined,
  })

  if (!submission.success) {
    return data(
      {
        errors: toFieldErrors(submission.error),
        formError: null,
        values: { email: String(formData.get("email") ?? "") },
        redirectTo: String(formData.get("redirectTo") ?? ""),
      },
      { status: 400 }
    )
  }

  const user = await authenticateUser(
    submission.data.email,
    submission.data.password
  )

  if (!user) {
    return data(
      {
        errors: {},
        formError:
          "Email ou palavra-passe incorrectos. Confirme os dados e tente novamente.",
        values: { email: submission.data.email },
        redirectTo: submission.data.redirectTo ?? "",
      },
      { status: 400 }
    )
  }

  const session = await getSession(request.headers.get("Cookie"))
  session.set("userId", user.id)

  return redirect(getSafeRedirect(request, user, submission.data.redirectTo), {
    headers: {
      "Set-Cookie": await commitSession(session),
    },
  })
}

export default function LoginPage({
  actionData,
  loaderData,
}: Route.ComponentProps) {
  const submit = useSubmit()
  const navigation = useNavigation()
  const isSubmitting = navigation.state !== "idle"
  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: actionData?.values.email ?? "",
      password: "",
      redirectTo: actionData?.redirectTo ?? loaderData.redirectTo,
    },
  })

  useEffect(() => {
    if (!actionData?.errors) return
    for (const [field, message] of Object.entries(actionData.errors)) {
      if (field === "email" || field === "password" || field === "redirectTo") {
        form.setError(field, { message })
      }
    }
  }, [actionData, form])

  function fillDemoAccount(email: string, password: string) {
    form.setValue("email", email, { shouldValidate: true })
    form.setValue("password", password, { shouldValidate: true })
  }

  return (
    <AuthShell
      title="Entrar"
      description="Aceda à sua conta para acompanhar pedidos, test drives e favoritos."
      footer={
        <>
          <Link
            to="/recuperar-palavra-passe"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Esqueci a palavra-passe
          </Link>
          <Link
            to="/registar"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Criar conta
          </Link>
        </>
      }
      after={
        <Card size="sm">
          <CardHeader>
            <CardTitle>Contas de demonstração</CardTitle>
            <CardDescription>
              Preencha as credenciais para testar a área de cliente ou a
              administração.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {DEMO_ACCOUNTS.map((account) => (
              <div
                key={account.email}
                className="rounded-lg border border-border bg-muted/40 p-3 text-sm"
              >
                <p className="font-medium text-foreground">{account.label}</p>
                <p className="mt-1 text-muted-foreground">
                  Email: <code className="text-foreground">{account.email}</code>
                </p>
                <p className="text-muted-foreground">
                  Palavra-passe:{" "}
                  <code className="text-foreground">{account.password}</code>
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-3"
                  onClick={() => fillDemoAccount(account.email, account.password)}
                >
                  Usar esta conta
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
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
        <input type="hidden" {...form.register("redirectTo")} />

        <FormErrorSummary message={actionData?.formError} />

        <FieldGroup>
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

          <Field data-invalid={Boolean(form.formState.errors.password)}>
            <FieldLabel htmlFor="password">Palavra-passe</FieldLabel>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              aria-invalid={Boolean(form.formState.errors.password)}
              {...form.register("password")}
            />
            <FieldError>{form.formState.errors.password?.message}</FieldError>
          </Field>
        </FieldGroup>

        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "A entrar…" : "Entrar"}
        </Button>
      </Form>
    </AuthShell>
  )
}
