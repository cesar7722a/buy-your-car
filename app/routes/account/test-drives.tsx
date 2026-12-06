import { useMemo } from "react"
import { Form, Link, data, redirect } from "react-router"
import { CircleCheck, XCircle } from "lucide-react"
import type { ColumnDef } from "@tanstack/react-table"
import type { Route } from "./+types/test-drives"
import { DataTable } from "~/components/data-table/data-table"
import { DataTableColumnHeader } from "~/components/data-table/data-table-column-header"
import type { DataTableFeatures } from "~/components/data-table/data-table-features"
import { AccountLayout } from "~/components/layout/AccountLayout"
import { EmptyState } from "~/components/shared/EmptyState"
import { PageHeader } from "~/components/shared/PageHeader"
import { Alert, AlertDescription, AlertTitle } from "~/components/ui/alert"
import { Badge } from "~/components/ui/badge"
import { Button } from "~/components/ui/button"
import { formatDate, formatDateTime } from "~/lib/format"
import { requireCustomerArea } from "~/services/session.server"
import {
  listTestDrives,
  updateTestDriveStatus,
} from "~/services/test-drives.server"
import type { TestDriveRequest, TestDriveStatus } from "~/types"

const STATUS_CONFIG: Record<
  TestDriveStatus,
  { label: string; className: string }
> = {
  pending: {
    label: "Pendente",
    className: "border-warning/50 bg-warning/10 text-warning",
  },
  confirmed: {
    label: "Confirmado",
    className: "border-info/50 bg-info/10 text-info",
  },
  completed: {
    label: "Concluído",
    className: "border-success/40 bg-success/10 text-success",
  },
  cancelled: {
    label: "Cancelado",
    className: "text-muted-foreground",
  },
}

const CANCELLABLE_STATUSES: readonly TestDriveStatus[] = [
  "pending",
  "confirmed",
]

const COLUMN_LABELS: Record<string, string> = {
  carName: "Veículo",
  dealershipName: "Concessionário",
  preferredDate: "Data pretendida",
  preferredSlot: "Período",
  status: "Estado",
  createdAt: "Pedido em",
  actions: "Acção",
}

function getColumns(): Array<
  ColumnDef<DataTableFeatures, TestDriveRequest, unknown>
> {
  return [
    {
      accessorKey: "carName",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Veículo" />
      ),
      cell: ({ row }) => (
        <span className="font-medium">Hyundai {row.original.carName}</span>
      ),
    },
    {
      accessorKey: "dealershipName",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Concessionário" />
      ),
    },
    {
      accessorKey: "preferredDate",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Data pretendida" />
      ),
      cell: ({ row }) => formatDate(row.original.preferredDate),
    },
    {
      accessorKey: "preferredSlot",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Período" />
      ),
    },
    {
      accessorKey: "status",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Estado" />
      ),
      cell: ({ row }) => {
        const config = STATUS_CONFIG[row.original.status]
        return (
          <Badge variant="outline" className={config.className}>
            {config.label}
          </Badge>
        )
      },
    },
    {
      accessorKey: "createdAt",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Pedido em" />
      ),
      cell: ({ row }) => formatDateTime(row.original.createdAt),
    },
    {
      id: "actions",
      enableHiding: false,
      enableSorting: false,
      header: () => <span className="sr-only">Acção</span>,
      cell: ({ row }) => {
        const canCancel = CANCELLABLE_STATUSES.includes(row.original.status)
        if (!canCancel) {
          return (
            <span className="text-xs text-muted-foreground">Sem acções</span>
          )
        }

        return (
          <Form method="post" className="flex justify-end">
            <input type="hidden" name="id" value={row.original.id} />
            <input type="hidden" name="intent" value="cancel" />
            <Button type="submit" variant="destructive" size="sm">
              Cancelar
            </Button>
          </Form>
        )
      },
    },
  ]
}

export function meta() {
  return [
    { title: "Os Meus Test Drives | Hyundai Angola" },
    { name: "description", content: "Consulte as suas marcações de test drive." },
  ]
}

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireCustomerArea(request)
  const testDrives = await listTestDrives({ userId: user.id })
  return {
    user,
    testDrives,
    cancelled: new URL(request.url).searchParams.get("cancelado") === "1",
  }
}

export async function action({ request }: Route.ActionArgs) {
  const user = await requireCustomerArea(request)
  const formData = await request.formData()
  const id = String(formData.get("id") ?? "")
  const intent = String(formData.get("intent") ?? "")

  if (intent !== "cancel") {
    return data({ formError: "Acção inválida." }, { status: 400 })
  }

  const testDrives = await listTestDrives({ userId: user.id })
  const testDrive = testDrives.find((candidate) => candidate.id === id)

  if (!testDrive) {
    throw new Response("Marcação não encontrada", {
      status: 404,
      statusText: "Marcação não encontrada",
    })
  }

  if (!CANCELLABLE_STATUSES.includes(testDrive.status)) {
    return data(
      {
        formError:
          "Esta marcação já não pode ser cancelada. Contacte o concessionário.",
      },
      { status: 400 }
    )
  }

  try {
    await updateTestDriveStatus(testDrive.id, "cancelled")
    return redirect("/conta/test-drives?cancelado=1")
  } catch (error) {
    return data(
      {
        formError:
          error instanceof Error
            ? error.message
            : "Não foi possível cancelar a marcação.",
      },
      { status: 400 }
    )
  }
}

export default function AccountTestDrivesPage({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  const { user, testDrives, cancelled } = loaderData
  const columns = useMemo(() => getColumns(), [])

  return (
    <AccountLayout user={user}>
      <PageHeader
        title="Os meus test drives"
        description="Marcações de demonstração associadas à sua conta."
      >
        <Button nativeButton={false} render={<Link to="/test-drive" />}>
          Marcar test drive
        </Button>
      </PageHeader>

      {cancelled && (
        <Alert className="mb-6">
          <CircleCheck className="text-success" />
          <AlertTitle>Marcação cancelada</AlertTitle>
          <AlertDescription>
            A marcação de test drive foi cancelada com sucesso.
          </AlertDescription>
        </Alert>
      )}

      {actionData?.formError && (
        <Alert variant="destructive" className="mb-6">
          <XCircle />
          <AlertTitle>Não foi possível cancelar</AlertTitle>
          <AlertDescription>{actionData.formError}</AlertDescription>
        </Alert>
      )}

      {testDrives.length === 0 ? (
        <EmptyState
          title="Sem marcações"
          description="Ainda não existem pedidos de test drive para esta conta. Marque uma demonstração num concessionário."
        >
          <Button nativeButton={false} render={<Link to="/test-drive" />}>
            Marcar test drive
          </Button>
        </EmptyState>
      ) : (
        <DataTable
          columns={columns}
          data={testDrives}
          columnLabels={COLUMN_LABELS}
          mobileHiddenColumnIds={[
            "dealershipName",
            "preferredSlot",
            "createdAt",
          ]}
          initialSorting={[{ id: "createdAt", desc: true }]}
          getRowId={(row) => row.id}
          emptyMessage="Ainda não existem marcações."
        />
      )}
    </AccountLayout>
  )
}
