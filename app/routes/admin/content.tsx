import type { Route } from "./+types/content"
import { AdminLayout } from "~/components/layout/AdminLayout"
import { PageHeader } from "~/components/shared/PageHeader"
import { Badge } from "~/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card"
import { listBanners, listFaq } from "~/services/content.server"
import { requireRole } from "~/services/session.server"

export function meta() {
  return [
    { title: "Conteúdo | Administração Hyundai Angola" },
    { name: "description", content: "Gestão de FAQ e banners." },
  ]
}

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireRole(request, ["admin", "operator"])
  const [faq, banners] = await Promise.all([listFaq(), listBanners(false)])
  return { user, faq, banners }
}

export default function AdminContentPage({ loaderData }: Route.ComponentProps) {
  return (
    <AdminLayout user={loaderData.user}>
      <PageHeader
        title="Conteúdo"
        description="Perguntas frequentes e banners da página inicial."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-xl">FAQ ({loaderData.faq.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-border">
              {loaderData.faq.map((item) => (
                <li key={item.id} className="py-3">
                  <p className="font-medium">{item.question}</p>
                  <p className="text-xs text-muted-foreground">{item.category}</p>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-xl">
              Banners ({loaderData.banners.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-border">
              {loaderData.banners.map((banner) => (
                <li key={banner.id} className="space-y-1 py-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-medium">{banner.title}</p>
                    <Badge variant={banner.active ? "secondary" : "outline"}>
                      {banner.active ? "Activo" : "Inactivo"}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{banner.subtitle}</p>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  )
}
