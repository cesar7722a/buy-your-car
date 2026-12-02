import type { Route } from "./+types/settings"
import { AdminLayout } from "~/components/layout/AdminLayout"
import { PageHeader } from "~/components/shared/PageHeader"
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card"
import { requireRole } from "~/services/session.server"
import { getSettings } from "~/services/settings.server"

export function meta() {
  return [
    { title: "Definições | Administração Hyundai Angola" },
    { name: "description", content: "Configurações gerais e dados bancários." },
  ]
}

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireRole(request, ["admin", "operator"])
  const settings = await getSettings()
  return { user, settings }
}

export default function AdminSettingsPage({ loaderData }: Route.ComponentProps) {
  const { settings } = loaderData

  return (
    <AdminLayout user={loaderData.user}>
      <PageHeader
        title="Definições"
        description="Dados da empresa, suporte e pagamento. Todos os valores são fictícios."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-xl">Empresa e suporte</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>
              <span className="text-muted-foreground">Empresa: </span>
              {settings.companyName}
            </p>
            <p>
              <span className="text-muted-foreground">Telefone: </span>
              {settings.supportPhone}
            </p>
            <p>
              <span className="text-muted-foreground">Email: </span>
              {settings.supportEmail}
            </p>
            <p>
              <span className="text-muted-foreground">Sede: </span>
              {settings.headquarters}
            </p>
            <p>
              <span className="text-muted-foreground">Prazo de pagamento: </span>
              {settings.paymentDeadlineHours} horas
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-xl">Dados bancários fictícios</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>
              <span className="text-muted-foreground">Banco: </span>
              {settings.bankDetails.bankName}
            </p>
            <p>
              <span className="text-muted-foreground">Titular: </span>
              {settings.bankDetails.accountHolder}
            </p>
            <p>
              <span className="text-muted-foreground">IBAN: </span>
              {settings.bankDetails.iban}
            </p>
            <p>
              <span className="text-muted-foreground">SWIFT: </span>
              {settings.bankDetails.swift}
            </p>
            <p className="rounded-lg bg-muted/50 p-3 text-muted-foreground">
              {settings.bankDetails.notice}
            </p>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  )
}
