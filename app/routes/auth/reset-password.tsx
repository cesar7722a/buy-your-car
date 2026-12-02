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
import type { Route } from "./+types/reset-password"
import { AuthShell } from "~/components/forms/AuthShell"
import {
  FormErrorSummary,
  FormSuccess,
} from "~/components/forms/FormStatus"
import { Button } from "~/components/ui/button"
import { Field, FieldError, FieldGroup, FieldLabel } from "~/components/ui/field"
import { Input } from "~/components/ui/input"
import { dashboardPathForRole } from "~/lib/auth"
import { toFieldErrors } from "~/lib/validation"
import { resetPasswordSchema, type ResetPasswordInput } from "~/schemas"
import { getUser } from "~/services/session.server"

export function meta() {
  return [
    { title: "Redefinir palavra-passe | Hyundai Angola" },
    {
      name: "description",
      content: "Defina uma nova palavra-passe para a sua conta.",
    },
  ]
}

export async function loader({ request }: Route.LoaderArgs) {
  const user = await getUser(request)
  if (user) return redirect(dashboardPathForRole(user.role))

  return {
    token: new URL(request.url).searchParams.get("token") ?? "",
  }
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData()
  const token = String(formData.get("token") ?? "").trim()
  const submission = resetPasswordSchema.safeParse({
    password: String(formData.get("password") ?? ""),
    confirmPassword: String(formData.get("confirmPassword") ?? ""),
  })

  if (!token) {
    return data(
      {
        success: false,
        errors: {} as Record<string, string>,
        formError:
          "A ligação de recuperação é inválida ou expirou. Peça uma nova ligação.",
      },
      { status: 400 }
    )
  }

  if (!submission.success) {
    return data(
      {
        success: false,
        errors: toFieldErrors(submission.error),
        formError: null,
      },
      { status: 400 }
    )
  }

  return data({
    success: true,
    errors: {} as Record<string, string>,
    formError: null,
  })
}

export default function ResetPasswordPage({
  actionData,
  loaderData,
}: Route.ComponentProps) {
  const submit = useSubmit()
  const navigation = useNavigation()
  const isSubmitting = navigation.state !== "idle"
  const form = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  })

  useEffect(() => {
    if (!actionData?.errors) return
    for (const [field, message] of Object.entries(actionData.errors)) {
      if (field === "password" || field === "confirmPassword") {
        form.setError(field, { message })
      }
    }
  }, [actionData, form])

  return (
    <AuthShell
      title="Definir nova palavra-passe"
      description="Escolha uma palavra-passe segura com pelo menos 8 caracteres."
      footer={
        <Link
          to="/entrar"
          className="text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          Voltar ao início de sessão
        </Link>
      }
    >
      {actionData?.success ? (
        <FormSuccess
          title="Palavra-passe redefinida"
          description="Na demonstração, a alteração é simulada e não modifica as contas de exemplo."
        >
          <Button nativeButton={false} render={<Link to="/entrar" />}>
            Ir para o início de sessão
          </Button>
        </FormSuccess>
      ) : (
        <Form
          method="post"
          className="space-y-5"
          onSubmit={(event) => {
            const formElement = event.currentTarget
            void form.handleSubmit(() => submit(formElement))(event)
          }}
        >
          <input type="hidden" name="token" value={loaderData.token} />

          <FormErrorSummary
            message={actionData?.formError}
            errors={actionData?.errors}
          />

          <FieldGroup>
            <Field data-invalid={Boolean(form.formState.errors.password)}>
              <FieldLabel htmlFor="password">Nova palavra-passe</FieldLabel>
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
          </FieldGroup>

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "A guardar…" : "Guardar palavra-passe"}
          </Button>
        </Form>
      )}
    </AuthShell>
  )
}
