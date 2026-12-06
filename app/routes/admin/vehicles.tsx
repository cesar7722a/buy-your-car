import { useMemo } from "react"
import { Form, Link, data, redirect } from "react-router"
import type { ColumnDef } from "@tanstack/react-table"
import type { Route } from "./+types/vehicles"
import { ConfirmSubmit } from "~/components/admin/ConfirmSubmit"
import { AdminLayout } from "~/components/layout/AdminLayout"
import { PageHeader } from "~/components/shared/PageHeader"
import { StatusBadge } from "~/components/shared/StatusBadge"
import { DataTable } from "~/components/data-table/data-table"
import { DataTableColumnHeader } from "~/components/data-table/data-table-column-header"
import type { DataTableFeatures } from "~/components/data-table/data-table-features"
import { Badge } from "~/components/ui/badge"
import { Button } from "~/components/ui/button"
import { Checkbox } from "~/components/ui/checkbox"
import { feedbackPath } from "~/lib/feedback"
import { formatKz } from "~/lib/format"
import {
  activateCar,
  archiveCars,
  getCarBasePrice,
  getCarTotalStock,
  listCars,
} from "~/services/cars.server"
import { requireRole } from "~/services/session.server"
import type { Car } from "~/types"

export function meta() {
  return [
    { title: "Veículos | Administração Hyundai Angola" },
    { name: "description", content: "Gestão de veículos e versões." },
  ]
}

type CarRow = Car & { basePrice: number; totalStock: number }

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireRole(request, ["admin"])
  const cars = (await listCars({ includeArchived: true })).map((car) => ({
    ...car,
    basePrice: getCarBasePrice(car),
    totalStock: getCarTotalStock(car),
  }))
  return { user, cars }
}

export async function action({ request }: Route.ActionArgs) {
  await requireRole(request, ["admin"])
  const formData = await request.formData()
  const intent = String(formData.get("intent") ?? "")

  if (intent === "activate") {
    const id = String(formData.get("id") ?? "")
    if (!id) {
      return data({ formError: "Veículo inválido." }, { status: 400 })
    }
    try {
      await activateCar(id)
    } catch (error) {
      return data(
        {
          formError:
            error instanceof Error
              ? error.message
              : "Não foi possível reactivar o veículo.",
        },
        { status: 400 }
      )
    }
    return redirect(
      feedbackPath("/admin/veiculos", "success", "Veículo reactivado.")
    )
  }

  if (intent !== "archive") {
    return data({ formError: "Acção inválida." }, { status: 400 })
  }

  const ids = formData.getAll("ids").map(String).filter(Boolean)
  if (ids.length === 0) {
    return data({ formError: "Seleccione pelo menos um veículo." }, { status: 400 })
  }

  const changed = await archiveCars(ids)
  return redirect(
    feedbackPath(
      "/admin/veiculos",
      "success",
      changed === 1
        ? "Veículo arquivado com sucesso."
        : `${changed} veículos arquivados com sucesso.`
    )
  )
}

const columnLabels: Record<string, string> = {
  select: "Selecção",
  name: "Modelo",
  category: "Categoria",
  versions: "Versões",
  price: "Preço base",
  stock: "Stock",
  status: "Estado",
  featured: "Destaque",
  actions: "Acções",
}

function getColumns(): Array<ColumnDef<DataTableFeatures, CarRow, unknown>> {
  return [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={table.getIsAllPageRowsSelected()}
          indeterminate={
            table.getIsSomePageRowsSelected() && !table.getIsAllPageRowsSelected()
          }
          onCheckedChange={(value) =>
            table.toggleAllPageRowsSelected(value === true)
          }
          aria-label="Seleccionar todos os veículos"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          disabled={!row.getCanSelect()}
          onCheckedChange={(value) => row.toggleSelected(value === true)}
          aria-label={`Seleccionar Hyundai ${row.original.name}`}
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "name",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Modelo" />,
      cell: ({ row }) => (
        <Link
          to={`/admin/veiculos/${row.original.id}`}
          className="font-medium hover:text-primary"
        >
          Hyundai {row.original.name}
        </Link>
      ),
    },
    {
      accessorKey: "category",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Categoria" />
      ),
      cell: ({ row }) => (
        <span className="capitalize">{row.original.category}</span>
      ),
    },
    {
      id: "versions",
      accessorFn: (row) => row.versions.length,
      header: ({ column }) => <DataTableColumnHeader column={column} title="Versões" />,
    },
    {
      accessorKey: "basePrice",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Preço base" />
      ),
      cell: ({ row }) => (
        <span className="whitespace-nowrap">
          {formatKz(row.original.basePrice)}
        </span>
      ),
    },
    {
      accessorKey: "totalStock",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Stock" />,
      cell: ({ row }) =>
        row.original.totalStock === 0 ? (
          <Badge variant="destructive">Esgotado</Badge>
        ) : (
          <span>{row.original.totalStock} unidades</span>
        ),
    },
    {
      accessorKey: "status",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Estado" />,
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
      filterFn: "includesString",
    },
    {
      accessorKey: "featured",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Destaque" />,
      cell: ({ row }) =>
        row.original.featured ? <Badge variant="secondary">Sim</Badge> : "Não",
    },
    {
      id: "actions",
      enableHiding: false,
      cell: ({ row }) =>
        row.original.status === "archived" ? (
          <div className="flex justify-end">
            <Form method="post">
              <input type="hidden" name="intent" value="activate" />
              <input type="hidden" name="id" value={row.original.id} />
              <Button type="submit" size="sm" variant="outline">
                Reactivar
              </Button>
            </Form>
          </div>
        ) : (
          <div className="flex justify-end">
            <ConfirmSubmit
              intent="archive"
              title="Arquivar veículo"
              description={`O Hyundai ${row.original.name} deixa de aparecer no catálogo público.`}
              triggerLabel="Arquivar"
              confirmLabel="Arquivar"
              variant="ghost"
              hiddenFields={[{ name: "ids", value: row.original.id }]}
            />
          </div>
        ),
    },
  ]
}

export default function AdminVehiclesPage({ loaderData }: Route.ComponentProps) {
  const columns = useMemo(() => getColumns(), [])

  return (
    <AdminLayout user={loaderData.user}>
      <PageHeader
        title="Veículos"
        description="Modelos, versões, preços e estado de publicação."
      >
        <Button nativeButton={false} render={<Link to="/admin/veiculos/novo" />}>
          Novo veículo
        </Button>
      </PageHeader>

      <DataTable
        columns={columns}
        data={loaderData.cars}
        searchColumn="name"
        searchPlaceholder="Pesquisar por modelo..."
        columnLabels={columnLabels}
        mobileHiddenColumnIds={["price", "featured", "category"]}
        initialSorting={[{ id: "name", desc: false }]}
        getRowId={(row) => row.id}
        emptyMessage="Ainda não existem veículos registados."
        bulkActions={(table) => {
          const selected = table
            .getSelectedRowModel()
            .rows.filter((row) => row.original.status !== "archived")
            .map((row) => ({ name: "ids", value: row.original.id }))

          if (selected.length === 0) {
            return (
              <p className="text-sm text-muted-foreground">
                Os veículos seleccionados já estão arquivados.
              </p>
            )
          }

          return (
            <ConfirmSubmit
              intent="archive"
              title="Arquivar veículos"
              description={`Serão arquivados ${selected.length} veículos e deixarão de aparecer no catálogo.`}
              triggerLabel={`Arquivar ${selected.length}`}
              confirmLabel="Arquivar seleccionados"
              hiddenFields={selected}
            />
          )
        }}
      />
    </AdminLayout>
  )
}
