import { useMemo } from "react"
import { Link } from "react-router"
import type { ColumnDef } from "@tanstack/react-table"
import type { Route } from "./+types/clients"
import { AdminLayout } from "~/components/layout/AdminLayout"
import { PageHeader } from "~/components/shared/PageHeader"
import { StatusBadge } from "~/components/shared/StatusBadge"
import { DataTable } from "~/components/data-table/data-table"
import { DataTableColumnHeader } from "~/components/data-table/data-table-column-header"
import type { DataTableFeatures } from "~/components/data-table/data-table-features"
import { Badge } from "~/components/ui/badge"
import { Button } from "~/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/dialog"
import { formatDate, formatKz } from "~/lib/format"
import { listOrders } from "~/services/orders.server"
import { requireRole } from "~/services/session.server"
import { listUsersByRole } from "~/services/users.server"
import type { Order, SessionUser } from "~/types"

export function meta() {
  return [
    { title: "Clientes | Administração Hyundai Angola" },
    { name: "description", content: "Lista de clientes registados." },
  ]
}

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireRole(request, ["admin"])
  const [clients, orders] = await Promise.all([
    listUsersByRole("customer"),
    listOrders(),
  ])
  return { user, clients, orders }
}

const columnLabels: Record<string, string> = {
  name: "Nome",
  email: "Email",
  phone: "Telemóvel",
  province: "Província",
  createdAt: "Registo",
  orders: "Pedidos",
  history: "Histórico",
}

function ClientHistoryDialog({
  client,
  orders,
}: {
  client: SessionUser
  orders: Order[]
}) {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" size="sm" />}>
        Ver histórico
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Histórico de {client.name}</DialogTitle>
          <DialogDescription>
            {orders.length === 0
              ? "Este cliente ainda não fez pedidos."
              : `${orders.length} pedidos registados.`}
          </DialogDescription>
        </DialogHeader>
        <ul className="max-h-96 divide-y divide-border overflow-y-auto">
          {orders.map((order) => (
            <li key={order.id} className="space-y-1 py-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Link
                  to={`/admin/pedidos/${order.id}`}
                  className="font-medium hover:text-primary"
                >
                  {order.reference}
                </Link>
                <StatusBadge status={order.status} />
              </div>
              <p className="text-sm text-muted-foreground">
                Hyundai {order.carName} · {formatKz(order.totalAoa)} ·{" "}
                {formatDate(order.createdAt)}
              </p>
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  )
}

function getColumns(
  ordersByUser: Map<string, Order[]>
): Array<ColumnDef<DataTableFeatures, SessionUser, unknown>> {
  return [
    {
      accessorKey: "name",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Nome" />,
      cell: ({ row }) => <span className="font-medium">{row.original.name}</span>,
    },
    {
      accessorKey: "email",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Email" />,
      cell: ({ row }) => <span className="break-all">{row.original.email}</span>,
    },
    {
      accessorKey: "phone",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Telemóvel" />,
    },
    {
      accessorKey: "province",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Província" />
      ),
    },
    {
      accessorKey: "createdAt",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Registo" />,
      cell: ({ row }) => formatDate(row.original.createdAt),
      sortFn: "datetime",
    },
    {
      id: "orders",
      accessorFn: (row) => ordersByUser.get(row.id)?.length ?? 0,
      header: ({ column }) => <DataTableColumnHeader column={column} title="Pedidos" />,
      cell: ({ row }) => {
        const count = ordersByUser.get(row.original.id)?.length ?? 0
        return count === 0 ? (
          <Badge variant="outline">Sem pedidos</Badge>
        ) : (
          <Badge variant="secondary">{count}</Badge>
        )
      },
    },
    {
      id: "history",
      enableHiding: false,
      cell: ({ row }) => (
        <div className="flex justify-end">
          <ClientHistoryDialog
            client={row.original}
            orders={ordersByUser.get(row.original.id) ?? []}
          />
        </div>
      ),
    },
  ]
}

export default function AdminClientsPage({ loaderData }: Route.ComponentProps) {
  const ordersByUser = useMemo(() => {
    const map = new Map<string, Order[]>()
    for (const order of loaderData.orders) {
      const list = map.get(order.userId) ?? []
      list.push(order)
      map.set(order.userId, list)
    }
    return map
  }, [loaderData.orders])

  const columns = useMemo(() => getColumns(ordersByUser), [ordersByUser])

  return (
    <AdminLayout user={loaderData.user}>
      <PageHeader
        title="Clientes"
        description="Contas de cliente registadas e histórico de pedidos."
      />

      <DataTable
        columns={columns}
        data={loaderData.clients}
        searchColumn="name"
        searchPlaceholder="Pesquisar por nome..."
        columnLabels={columnLabels}
        mobileHiddenColumnIds={["email", "province", "createdAt"]}
        initialSorting={[{ id: "createdAt", desc: true }]}
        getRowId={(row) => row.id}
        emptyMessage="Ainda não existem clientes registados."
      />
    </AdminLayout>
  )
}
