import { useMemo } from "react"
import { Form, Link, redirect, useSearchParams } from "react-router"
import type { ColumnDef } from "@tanstack/react-table"
import { MoreHorizontalIcon } from "lucide-react"
import type { Route } from "./+types/orders"
import { ConfirmSubmit } from "~/components/admin/ConfirmSubmit"
import { AdminLayout } from "~/components/layout/AdminLayout"
import { PageHeader } from "~/components/shared/PageHeader"
import { StatusBadge } from "~/components/shared/StatusBadge"
import { DataTable } from "~/components/data-table/data-table"
import { DataTableColumnHeader } from "~/components/data-table/data-table-column-header"
import type { DataTableFeatures } from "~/components/data-table/data-table-features"
import { Button } from "~/components/ui/button"
import { Checkbox } from "~/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select"
import { feedbackPath } from "~/lib/feedback"
import { formatDate, formatKz } from "~/lib/format"
import { listOrders, updateOrderStatus } from "~/services/orders.server"
import { requireRole } from "~/services/session.server"
import type { Order } from "~/types"

export function meta() {
  return [
    { title: "Pedidos | Administração Hyundai Angola" },
    { name: "description", content: "Gestão de pedidos de compra." },
  ]
}

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireRole(request, ["admin", "operator"])
  const searchParams = new URL(request.url).searchParams
  const from = searchParams.get("from") ?? ""
  const to = searchParams.get("to") ?? ""

  const orders = (await listOrders()).filter((order) => {
    const day = order.createdAt.slice(0, 10)
    if (from && day < from) return false
    if (to && day > to) return false
    return true
  })

  return { user, orders, from, to }
}

export async function action({ request }: Route.ActionArgs) {
  const user = await requireRole(request, ["admin", "operator"])
  const formData = await request.formData()
  const intent = String(formData.get("intent") ?? "")

  if (intent !== "bulk-cancel") {
    return redirect(feedbackPath("/admin/pedidos", "error", "Acção inválida."))
  }

  const ids = formData.getAll("orderIds").map(String).filter(Boolean)
  if (ids.length === 0) {
    return redirect(
      feedbackPath(
        "/admin/pedidos",
        "error",
        "Seleccione pelo menos um pedido."
      )
    )
  }

  let changed = 0
  for (const id of ids) {
    try {
      await updateOrderStatus(
        id,
        {
          status: "cancelled",
          note: "Pedido cancelado em lote pela administração.",
        },
        user.name
      )
      changed += 1
    } catch {
      continue
    }
  }

  if (changed === 0) {
    return redirect(
      feedbackPath(
        "/admin/pedidos",
        "error",
        "Nenhum dos pedidos seleccionados pode ser cancelado."
      )
    )
  }

  return redirect(
    feedbackPath(
      "/admin/pedidos",
      "success",
      changed === 1
        ? "Pedido cancelado com sucesso."
        : `${changed} pedidos cancelados com sucesso.`
    )
  )
}

const columnLabels: Record<string, string> = {
  select: "Selecção",
  reference: "Referência",
  customerName: "Cliente",
  carName: "Veículo",
  createdAt: "Data",
  totalAoa: "Total",
  status: "Estado",
  actions: "Acções",
}

function getColumns(): Array<ColumnDef<DataTableFeatures, Order, unknown>> {
  return [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={table.getIsAllPageRowsSelected()}
          indeterminate={
            table.getIsSomePageRowsSelected() &&
            !table.getIsAllPageRowsSelected()
          }
          onCheckedChange={(value) =>
            table.toggleAllPageRowsSelected(value === true)
          }
          aria-label="Seleccionar todas as linhas"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          disabled={!row.getCanSelect()}
          onCheckedChange={(value) => row.toggleSelected(value === true)}
          aria-label={`Seleccionar pedido ${row.original.reference}`}
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "reference",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Referência" />
      ),
      cell: ({ row }) => (
        <span className="font-medium">{row.original.reference}</span>
      ),
    },
    {
      accessorKey: "customerName",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Cliente" />
      ),
      cell: ({ row }) => row.original.customerName,
    },
    {
      id: "carName",
      accessorFn: (row) => `Hyundai ${row.carName}`,
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Veículo" />
      ),
      cell: ({ row }) => `Hyundai ${row.original.carName}`,
    },
    {
      accessorKey: "createdAt",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Data" />
      ),
      cell: ({ row }) => formatDate(row.original.createdAt),
      sortFn: "datetime",
    },
    {
      accessorKey: "totalAoa",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Total" />
      ),
      cell: ({ row }) => (
        <span className="whitespace-nowrap">
          {formatKz(row.original.totalAoa)}
        </span>
      ),
    },
    {
      accessorKey: "status",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Estado" />
      ),
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
      filterFn: "includesString",
    },
    {
      id: "actions",
      enableHiding: false,
      cell: ({ row }) => {
        const order = row.original
        return (
          <div className="text-right">
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Acções para ${order.reference}`}
                  >
                    <MoreHorizontalIcon className="size-4" />
                  </Button>
                }
              />
              <DropdownMenuContent align="end" className="min-w-44">
                <DropdownMenuLabel>Acções</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() =>
                    void navigator.clipboard.writeText(order.reference)
                  }
                >
                  Copiar referência
                </DropdownMenuItem>
                <DropdownMenuItem
                  render={<Link to={`/admin/pedidos/${order.id}`} />}
                >
                  Abrir pedido
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )
      },
    },
  ]
}

export default function AdminOrdersPage({ loaderData }: Route.ComponentProps) {
  const columns = useMemo(() => getColumns(), [])
  const [searchParams] = useSearchParams()
  const from = searchParams.get("from") ?? loaderData.from
  const to = searchParams.get("to") ?? loaderData.to

  return (
    <AdminLayout user={loaderData.user}>
      <PageHeader
        title="Pedidos"
        description="Todos os pedidos, comprovativos e estados."
      />

      <DataTable
        columns={columns}
        data={loaderData.orders}
        searchColumn="reference"
        searchPlaceholder="Pesquisar por referência..."
        columnLabels={columnLabels}
        mobileHiddenColumnIds={["createdAt"]}
        initialSorting={[{ id: "createdAt", desc: true }]}
        getRowId={(row) => row.id}
        toolbar={(table) => {
          const statusColumn = table.getColumn("status")
          const value = (statusColumn?.getFilterValue() as string) ?? "all"
          return (
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <Select
                value={value}
                onValueChange={(next) => {
                  if (!next || next === "all")
                    statusColumn?.setFilterValue(undefined)
                  else statusColumn?.setFilterValue(next)
                }}
              >
                <SelectTrigger
                  className="w-full sm:w-55"
                  aria-label="Filtrar por estado"
                >
                  <SelectValue placeholder="Todos os estados" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os estados</SelectItem>
                  <SelectItem value="created">Criado</SelectItem>
                  <SelectItem value="awaiting_payment">
                    A aguardar pagamento
                  </SelectItem>
                  <SelectItem value="proof_submitted">
                    Comprovativo enviado
                  </SelectItem>
                  <SelectItem value="payment_confirmed">
                    Pagamento confirmado
                  </SelectItem>
                  <SelectItem value="ready_for_delivery">
                    Pronto para entrega
                  </SelectItem>
                  <SelectItem value="completed">Concluído</SelectItem>
                  <SelectItem value="rejected">Rejeitado</SelectItem>
                  <SelectItem value="cancelled">Cancelado</SelectItem>
                </SelectContent>
              </Select>
              <Form method="get" className="flex flex-wrap items-end gap-2">
                <label className="text-muted-foreground text-xs">
                  De
                  <input
                    type="date"
                    name="from"
                    defaultValue={from}
                    className="border-input mt-1 block h-9 rounded-md border bg-transparent px-2 text-sm"
                  />
                </label>
                <label className="text-muted-foreground text-xs">
                  Até
                  <input
                    type="date"
                    name="to"
                    defaultValue={to}
                    className="border-input mt-1 block h-9 rounded-md border bg-transparent px-2 text-sm"
                  />
                </label>
                <Button type="submit" size="sm" variant="outline">
                  Filtrar
                </Button>
                {(from || to) && (
                  <Button
                    size="sm"
                    variant="ghost"
                    nativeButton={false}
                    render={<Link to="/admin/pedidos" />}
                  >
                    Limpar datas
                  </Button>
                )}
              </Form>
            </div>
          )
        }}
        bulkActions={(table) => {
          const selected = table
            .getSelectedRowModel()
            .rows.filter(
              (row) =>
                row.original.status !== "completed" &&
                row.original.status !== "cancelled"
            )
            .map((row) => ({ name: "orderIds", value: row.original.id }))

          if (selected.length === 0) {
            return (
              <p className="text-muted-foreground text-sm">
                Os pedidos seleccionados não podem ser cancelados.
              </p>
            )
          }

          return (
            <ConfirmSubmit
              intent="bulk-cancel"
              title="Cancelar pedidos"
              description={`Serão cancelados ${selected.length} pedidos e o stock reservado será libertado.`}
              triggerLabel={`Cancelar ${selected.length}`}
              confirmLabel="Cancelar pedidos"
              hiddenFields={selected}
            />
          )
        }}
      />
    </AdminLayout>
  )
}
