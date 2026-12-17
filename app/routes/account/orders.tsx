import { useMemo } from "react"
import { Link } from "react-router"
import type { ColumnDef } from "@tanstack/react-table"
import { MoreHorizontalIcon } from "lucide-react"
import type { Route } from "./+types/orders"
import { AccountLayout } from "~/components/layout/AccountLayout"
import { DataTable } from "~/components/data-table/data-table"
import { DataTableColumnHeader } from "~/components/data-table/data-table-column-header"
import type { DataTableFeatures } from "~/components/data-table/data-table-features"
import { EmptyState } from "~/components/shared/EmptyState"
import { PageHeader } from "~/components/shared/PageHeader"
import { StatusBadge } from "~/components/shared/StatusBadge"
import { Button } from "~/components/ui/button"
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
import { formatDate, formatKz } from "~/lib/format"
import {
  canSubmitPaymentProof,
  paymentActionLabel,
} from "~/lib/order-status"
import { listOrders } from "~/services/orders.server"
import { requireCustomerArea } from "~/services/session.server"
import type { Order } from "~/types"

export function meta() {
  return [
    { title: "Os Meus Pedidos | Hyundai Angola" },
    { name: "description", content: "Acompanhe os seus pedidos de veículos." },
  ]
}

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireCustomerArea(request)
  const orders = await listOrders({ userId: user.id })
  return { user, orders }
}

const columnLabels: Record<string, string> = {
  reference: "Referência",
  carName: "Veículo",
  createdAt: "Data",
  totalAoa: "Total",
  status: "Estado",
  actions: "Acções",
}

function getColumns(): Array<ColumnDef<DataTableFeatures, Order, unknown>> {
  return [
    {
      accessorKey: "reference",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Referência" />
      ),
      cell: ({ row }) => (
        <Link
          to={`/conta/pedidos/${row.original.id}`}
          className="font-medium text-foreground hover:text-primary"
        >
          {row.original.reference}
        </Link>
      ),
      filterFn: "includesString",
    },
    {
      id: "carName",
      accessorFn: (row) => `Hyundai ${row.carName} · ${row.versionName}`,
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Veículo" />
      ),
      cell: ({ row }) => `Hyundai ${row.original.carName} · ${row.original.versionName}`,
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
        const canPay = canSubmitPaymentProof(order.status)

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
              <DropdownMenuContent align="end" className="min-w-48">
                <DropdownMenuLabel>Acções</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  render={<Link to={`/conta/pedidos/${order.id}`} />}
                >
                  Ver detalhes
                </DropdownMenuItem>
                {canPay && (
                  <DropdownMenuItem
                    render={
                      <Link to={`/conta/pedidos/${order.id}/pagamento`} />
                    }
                  >
                    {paymentActionLabel(order.status)}
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem
                  onClick={() =>
                    void navigator.clipboard.writeText(order.reference)
                  }
                >
                  Copiar referência
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )
      },
    },
  ]
}

export default function AccountOrdersPage({ loaderData }: Route.ComponentProps) {
  const columns = useMemo(() => getColumns(), [])

  return (
    <AccountLayout user={loaderData.user}>
      <PageHeader
        title="Os meus pedidos"
        description="Consulte referências, valores e estado de cada pedido."
      />

      {loaderData.orders.length === 0 ? (
        <EmptyState
          title="Ainda não tem pedidos"
          description="Explore o catálogo e inicie a compra de um veículo."
        >
          <Button nativeButton={false} render={<Link to="/carros" />}>
            Ver catálogo
          </Button>
        </EmptyState>
      ) : (
        <DataTable
          columns={columns}
          data={loaderData.orders}
          searchColumn="reference"
          searchPlaceholder="Pesquisar por referência..."
          columnLabels={columnLabels}
          mobileHiddenColumnIds={["createdAt"]}
          initialSorting={[{ id: "createdAt", desc: true }]}
          getRowId={(row) => row.id}
          emptyMessage="Nenhum pedido corresponde aos filtros aplicados."
          toolbar={(table) => {
            const statusColumn = table.getColumn("status")
            const value =
              (statusColumn?.getFilterValue() as string) ?? "all"

            return (
              <Select
                value={value}
                onValueChange={(next) => {
                  if (!next || next === "all") {
                    statusColumn?.setFilterValue(undefined)
                  } else {
                    statusColumn?.setFilterValue(next)
                  }
                }}
              >
                <SelectTrigger
                  className="w-full sm:w-[220px]"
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
            )
          }}
        />
      )}
    </AccountLayout>
  )
}
