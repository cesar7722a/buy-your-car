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
import type { Route } from "./+types/forgot-password"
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
import { forgotPasswordSchema, type ForgotPasswordInput } from "~/schemas"
import { getUser } from "~/services/session.server"

export function meta() {
  return [
    { title: "Recuperar palavra-passe | Hyundai Angola" },
    {
      name: "description",
      content: "Recupere o acesso à sua conta Hyundai Angola.",
    },
  ]
}

export async function loader({ request }: Route.LoaderArgs) {
  const user = await getUser(request)
  if (user) return redirect(dashboardPathForRole(user.role))
  return null
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData()
  const submission = forgotPasswordSchema.safeParse({
    email: String(formData.get("email") ?? ""),
  })

  if (!submission.success) {
    return data(
      {
        success: false,
        errors: toFieldErrors(submission.error),
        formError: null,
        email: String(formData.get("email") ?? ""),
      },
      { status: 400 }
    )
  }

  return data({
    success: true,
    errors: {} as Record<string, string>,
    formError: null,
    email: submission.data.email,
  })
}

export default function ForgotPasswordPage({
  actionData,
}: Route.ComponentProps) {
  const submit = useSubmit()
  const navigation = useNavigation()
  const isSubmitting = navigation.state !== "idle"
  const form = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: actionData?.email ?? "" },
  })

  useEffect(() => {
    if (!actionData?.errors?.email) return
    form.setError("email", { message: actionData.errors.email })
  }, [actionData, form])

  return (
    <AuthShell
      title="Recuperar palavra-passe"
      description="Indique o email da sua conta para receber instruções de recuperação."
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
          title="Pedido registado"
          description="Se existir uma conta associada a este email, receberá instruções para redefinir a palavra-passe."
        >
          <Button
            variant="outline"
            nativeButton={false}
            render={
              <Link to="/redefinir-palavra-passe?token=demo-token" />
            }
          >
            Abrir ligação de demonstração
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
          <FormErrorSummary
            message={actionData?.formError}
            errors={actionData?.errors}
          />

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
          </FieldGroup>

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "A enviar…" : "Enviar instruções"}
          </Button>
        </Form>
      )}
    </AuthShell>
  )
}
