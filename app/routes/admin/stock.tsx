import type { Route } from "./+types/stock"
import { AdminLayout } from "~/components/layout/AdminLayout"
import { PageHeader } from "~/components/shared/PageHeader"
import { Badge } from "~/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table"
import { requireRole } from "~/services/session.server"
import { listStock } from "~/services/stock.server"

export function meta() {
  return [
    { title: "Stock | Administração Hyundai Angola" },
    { name: "description", content: "Inventário por veículo, versão e cor." },
  ]
}

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireRole(request, ["admin", "operator"])
  const stock = await listStock()
  return { user, stock }
}

export default function AdminStockPage({ loaderData }: Route.ComponentProps) {
  const totalUnits = loaderData.stock.reduce(
    (total, entry) => total + entry.quantity,
    0
  )

  return (
    <AdminLayout user={loaderData.user}>
      <PageHeader
        title="Stock"
        description={`${loaderData.stock.length} combinações registadas · ${totalUnits} unidades no total.`}
      />

      <div className="rounded-xl border border-border bg-card p-4">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Veículo</TableHead>
              <TableHead>Versão</TableHead>
              <TableHead>Cor</TableHead>
              <TableHead>Quantidade</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loaderData.stock.map((entry) => (
              <TableRow key={`${entry.carId}-${entry.versionId}-${entry.colorId}`}>
                <TableCell className="font-medium">Hyundai {entry.carName}</TableCell>
                <TableCell>{entry.versionName}</TableCell>
                <TableCell>
                  <span className="flex items-center gap-2">
                    <span
                      className="size-3 rounded-full border border-border"
                      style={{ backgroundColor: entry.colorHex }}
                      aria-hidden
                    />
                    {entry.colorName}
                  </span>
                </TableCell>
                <TableCell>
                  {entry.quantity === 0 ? (
                    <Badge variant="destructive">Esgotado</Badge>
                  ) : entry.quantity <= 2 ? (
                    <Badge variant="outline">Stock baixo ({entry.quantity})</Badge>
                  ) : (
                    <span>{entry.quantity} unidades</span>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </AdminLayout>
  )
}
