import { useMemo } from "react"
import { Form, redirect, useNavigation } from "react-router"
import type { ColumnDef } from "@tanstack/react-table"
import type { Route } from "./+types/stock"
import { AdminLayout } from "~/components/layout/AdminLayout"
import { PageHeader } from "~/components/shared/PageHeader"
import { DataTable } from "~/components/data-table/data-table"
import { DataTableColumnHeader } from "~/components/data-table/data-table-column-header"
import type { DataTableFeatures } from "~/components/data-table/data-table-features"
import { Alert, AlertDescription, AlertTitle } from "~/components/ui/alert"
import { Badge } from "~/components/ui/badge"
import { Button } from "~/components/ui/button"
import { Input } from "~/components/ui/input"
import { feedbackPath } from "~/lib/feedback"
import { requireRole } from "~/services/session.server"
import { listStock, updateStockQuantity } from "~/services/stock.server"
import type { StockItem } from "~/types"

export function meta() {
  return [
    { title: "Stock | Administração Hyundai Angola" },
    { name: "description", content: "Inventário por veículo, versão e cor." },
  ]
}

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireRole(request, ["admin"])
  const stock = await listStock()
  return { user, stock }
}

export async function action({ request }: Route.ActionArgs) {
  await requireRole(request, ["admin"])
  const formData = await request.formData()
  const carId = String(formData.get("carId") ?? "")
  const versionId = String(formData.get("versionId") ?? "")
  const colorId = String(formData.get("colorId") ?? "")
  const quantity = Number(formData.get("quantity"))

  if (!carId || !versionId || !colorId) {
    return redirect(
      feedbackPath("/admin/stock", "error", "Combinação de stock inválida.")
    )
  }

  try {
    await updateStockQuantity(carId, versionId, colorId, quantity)
  } catch (error) {
    return redirect(
      feedbackPath(
        "/admin/stock",
        "error",
        error instanceof Error
          ? error.message
          : "Não foi possível actualizar o stock."
      )
    )
  }

  return redirect(
    feedbackPath("/admin/stock", "success", "Quantidade de stock actualizada.")
  )
}

const columnLabels: Record<string, string> = {
  carName: "Veículo",
  versionName: "Versão",
  colorName: "Cor",
  quantity: "Quantidade",
}

function getColumns(): Array<ColumnDef<DataTableFeatures, StockItem, unknown>> {
  return [
    {
      accessorKey: "carName",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Veículo" />,
      cell: ({ row }) => (
        <span className="font-medium">Hyundai {row.original.carName}</span>
      ),
    },
    {
      accessorKey: "versionName",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Versão" />,
    },
    {
      accessorKey: "colorName",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Cor" />,
      cell: ({ row }) => (
        <span className="flex items-center gap-2">
          <span
            className="size-3 rounded-full border border-border"
            style={{ backgroundColor: row.original.colorHex }}
            aria-hidden
          />
          {row.original.colorName}
        </span>
      ),
    },
    {
      id: "quantity",
      accessorFn: (row) => row.quantity,
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Quantidade" />
      ),
      cell: ({ row }) => {
        const entry = row.original
        return (
          <Form
            method="post"
            className="flex flex-wrap items-center justify-end gap-2"
          >
            <input type="hidden" name="carId" value={entry.carId} />
            <input type="hidden" name="versionId" value={entry.versionId} />
            <input type="hidden" name="colorId" value={entry.colorId} />
            <Input
              type="number"
              name="quantity"
              min={0}
              step={1}
              defaultValue={entry.quantity}
              className="h-9 w-24"
              aria-label={`Quantidade de Hyundai ${entry.carName}, ${entry.versionName}, ${entry.colorName}`}
            />
            <Button type="submit" size="sm" variant="outline">
              Guardar
            </Button>
            {entry.quantity === 0 ? (
              <Badge variant="destructive">Esgotado</Badge>
            ) : entry.quantity <= 2 ? (
              <Badge variant="outline">Stock baixo</Badge>
            ) : null}
          </Form>
        )
      },
    },
  ]
}

export default function AdminStockPage({ loaderData }: Route.ComponentProps) {
  const columns = useMemo(() => getColumns(), [])
  const navigation = useNavigation()
  const isSaving = navigation.state !== "idle"

  const totalUnits = loaderData.stock.reduce(
    (total, entry) => total + entry.quantity,
    0
  )
  const lowStock = loaderData.stock.filter(
    (entry) => entry.quantity > 0 && entry.quantity <= 2
  ).length
  const outOfStock = loaderData.stock.filter(
    (entry) => entry.quantity === 0
  ).length

  return (
    <AdminLayout user={loaderData.user}>
      <PageHeader
        title="Stock"
        description={`${loaderData.stock.length} combinações registadas · ${totalUnits} unidades no total.`}
      />

      {lowStock + outOfStock > 0 && (
        <Alert className="mb-6">
          <AlertTitle>Atenção ao stock</AlertTitle>
          <AlertDescription>
            {outOfStock} combinações esgotadas e {lowStock} com stock baixo
            (1–2 unidades).
          </AlertDescription>
        </Alert>
      )}

      {isSaving && (
        <p className="mb-3 text-sm text-muted-foreground">A guardar alterações...</p>
      )}

      <DataTable
        columns={columns}
        data={loaderData.stock}
        searchColumn="carName"
        searchPlaceholder="Pesquisar por veículo..."
        columnLabels={columnLabels}
        initialSorting={[{ id: "carName", desc: false }]}
        getRowId={(row) => `${row.carId}-${row.versionId}-${row.colorId}`}
        emptyMessage="Não existem combinações de stock registadas."
        initialPageSize={20}
      />
    </AdminLayout>
  )
}
