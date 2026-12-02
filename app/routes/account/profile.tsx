import type { Route } from "./+types/profile"
import { AccountLayout } from "~/components/layout/AccountLayout"
import { PageHeader } from "~/components/shared/PageHeader"
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card"
import { ROLE_LABELS } from "~/lib/auth"
import { requireCustomerArea } from "~/services/session.server"

export function meta() {
  return [
    { title: "Perfil | Hyundai Angola" },
    { name: "description", content: "Consulte e actualize os seus dados pessoais." },
  ]
}

export async function loader({ request }: Route.LoaderArgs) {
  return { user: await requireCustomerArea(request) }
}

export default function ProfilePage({ loaderData }: Route.ComponentProps) {
  const { user } = loaderData

  return (
    <AccountLayout user={user}>
      <PageHeader
        title="Perfil"
        description="Dados actuais da conta. A edição de perfil será disponibilizada numa fase seguinte."
      />

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle className="font-heading text-xl">Dados pessoais</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-sm text-muted-foreground">Nome</dt>
              <dd className="font-medium">{user.name}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">Email</dt>
              <dd className="font-medium">{user.email}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">Telemóvel</dt>
              <dd className="font-medium">{user.phone}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">NIF</dt>
              <dd className="font-medium">{user.nif}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">Província</dt>
              <dd className="font-medium">{user.province}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">Perfil</dt>
              <dd className="font-medium">{ROLE_LABELS[user.role]}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-sm text-muted-foreground">Morada</dt>
              <dd className="font-medium">{user.address}</dd>
            </div>
          </dl>
        </CardContent>
      </Card>
    </AccountLayout>
  )
}
