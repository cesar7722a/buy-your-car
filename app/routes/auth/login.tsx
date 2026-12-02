import { data, Form, Link, redirect, useNavigation } from "react-router"
import type { Route } from "./+types/login"
import { PublicLayout } from "~/components/layout/PublicLayout"
import { Alert, AlertDescription, AlertTitle } from "~/components/ui/alert"
import { Button } from "~/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card"
import { Field, FieldError, FieldGroup, FieldLabel } from "~/components/ui/field"
import { Input } from "~/components/ui/input"
import { DEMO_ACCOUNTS } from "~/lib/constants"
import { loginSchema } from "~/schemas"
import {
  commitSession,
  getSession,
  getUser,
  safeRedirectTo,
} from "~/services/session.server"
import { authenticateUser } from "~/services/users.server"
import { dashboardPathForRole } from "~/lib/auth"

export function meta() {
  return [
    { title: "Entrar | Hyundai Angola" },
    { name: "description", content: "Inicie sessão na sua conta Hyundai Angola." },
  ]
}

export async function loader({ request }: Route.LoaderArgs) {
  const user = await getUser(request)
  if (user) {
    const redirectTo = new URL(request.url).searchParams.get("redirectTo")
    return redirect(safeRedirectTo(redirectTo, dashboardPathForRole(user.role)))
  }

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
    const errors: Record<string, string> = {}
    for (const issue of submission.error.issues) {
      const field = issue.path[0]
      if (typeof field === "string" && !errors[field]) {
        errors[field] = issue.message
      }
    }

    return data(
      {
        errors,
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
    const errors: Record<string, string> = {}
    return data(
      {
        errors,
        formError: "Email ou palavra-passe incorrectos. Confirme os dados e tente novamente.",
        values: { email: submission.data.email },
        redirectTo: submission.data.redirectTo ?? "",
      },
      { status: 400 }
    )
  }

  const session = await getSession(request.headers.get("Cookie"))
  session.set("userId", user.id)

  return redirect(
    safeRedirectTo(
      submission.data.redirectTo,
      dashboardPathForRole(user.role)
    ),
    {
      headers: {
        "Set-Cookie": await commitSession(session),
      },
    }
  )
}

export default function LoginPage({
  actionData,
  loaderData,
}: Route.ComponentProps) {
  const navigation = useNavigation()
  const isSubmitting = navigation.state !== "idle"
  const redirectTo = actionData?.redirectTo ?? loaderData.redirectTo

  return (
    <PublicLayout>
      <section className="section-padding">
        <div className="container-main flex justify-center">
          <div className="w-full max-w-md space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="font-heading text-2xl">Entrar</CardTitle>
                <CardDescription>
                  Aceda à sua conta para acompanhar pedidos, test drives e favoritos.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Form method="post" className="space-y-5">
                  {redirectTo && (
                    <input type="hidden" name="redirectTo" value={redirectTo} />
                  )}

                  {actionData?.formError && (
                    <Alert variant="destructive">
                      <AlertTitle>Não foi possível entrar</AlertTitle>
                      <AlertDescription>{actionData.formError}</AlertDescription>
                    </Alert>
                  )}

                  <FieldGroup>
                    <Field data-invalid={Boolean(actionData?.errors.email)}>
                      <FieldLabel htmlFor="email">Email</FieldLabel>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        placeholder="nome@exemplo.ao"
                        defaultValue={actionData?.values.email}
                        aria-invalid={Boolean(actionData?.errors.email)}
                        required
                      />
                      <FieldError>{actionData?.errors.email}</FieldError>
                    </Field>

                    <Field data-invalid={Boolean(actionData?.errors.password)}>
                      <FieldLabel htmlFor="password">Palavra-passe</FieldLabel>
                      <Input
                        id="password"
                        name="password"
                        type="password"
                        autoComplete="current-password"
                        aria-invalid={Boolean(actionData?.errors.password)}
                        required
                      />
                      <FieldError>{actionData?.errors.password}</FieldError>
                    </Field>
                  </FieldGroup>

                  <Button type="submit" className="w-full" disabled={isSubmitting}>
                    {isSubmitting ? "A entrar…" : "Entrar"}
                  </Button>
                </Form>

                <div className="mt-5 flex flex-wrap justify-between gap-2 text-sm">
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
                </div>
              </CardContent>
            </Card>

            <Card size="sm">
              <CardHeader>
                <CardTitle>Contas de demonstração</CardTitle>
                <CardDescription>
                  Utilize uma destas contas para testar a área de cliente e a administração.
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
                      Palavra-passe: <code className="text-foreground">{account.password}</code>
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </PublicLayout>
  )
}
