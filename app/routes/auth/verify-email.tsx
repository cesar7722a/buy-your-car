import { Form, data, useActionData, useNavigation } from "react-router"
import type { Route } from "./+types/verify-email"
import { AuthShell } from "~/components/forms/AuthShell"
import { FormSuccess } from "~/components/forms/FormStatus"
import { Button } from "~/components/ui/button"
import { getUser } from "~/services/session.server"
import { updateUser } from "~/services/users.server"

export function meta() {
  return [
    { title: "Verificar email | Hyundai Angola" },
    {
      name: "description",
      content: "Confirme o endereço de email da sua conta Hyundai Angola.",
    },
  ]
}

export async function loader({ request }: Route.LoaderArgs) {
  const user = await getUser(request)
  return {
    isAuthenticated: Boolean(user),
    alreadyVerified: user?.emailVerified ?? false,
  }
}

export async function action({ request }: Route.ActionArgs) {
  const user = await getUser(request)
  if (user && !user.emailVerified) {
    await updateUser(user.id, { emailVerified: true })
  }

  return data({ success: true })
}

export default function VerifyEmailPage({
  loaderData,
}: Route.ComponentProps) {
  const actionData = useActionData<typeof action>()
  const navigation = useNavigation()
  const verified = actionData?.success || loaderData.alreadyVerified

  return (
    <AuthShell
      title="Verificar email"
      description="Confirme o endereço de email associado à sua conta."
    >
      {verified ? (
        <FormSuccess
          title="Email confirmado"
          description="O endereço de email foi confirmado nesta demonstração."
        />
      ) : (
        <Form method="post">
          <p className="mb-4 text-sm text-muted-foreground">
            Nesta demonstração não é enviado qualquer email real. Use o botão
            abaixo para simular a confirmação do endereço.
          </p>
          <Button type="submit" disabled={navigation.state !== "idle"}>
            {navigation.state !== "idle"
              ? "A confirmar…"
              : "Confirmar email"}
          </Button>
        </Form>
      )}
    </AuthShell>
  )
}
