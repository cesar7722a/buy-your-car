import { useEffect, useMemo } from "react"
import { Form, data, redirect, useNavigation, useSubmit } from "react-router"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import type { ColumnDef } from "@tanstack/react-table"
import type { Route } from "./+types/users"
import { ConfirmSubmit } from "~/components/admin/ConfirmSubmit"
import { FormErrorSummary } from "~/components/forms/FormStatus"
import { AdminLayout } from "~/components/layout/AdminLayout"
import { PageHeader } from "~/components/shared/PageHeader"
import { DataTable } from "~/components/data-table/data-table"
import { DataTableColumnHeader } from "~/components/data-table/data-table-column-header"
import type { DataTableFeatures } from "~/components/data-table/data-table-features"
import { Badge } from "~/components/ui/badge"
import { Button } from "~/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "~/components/ui/field"
import { Input } from "~/components/ui/input"
import { ANGOLA_PROVINCES } from "~/lib/constants"
import { feedbackPath } from "~/lib/feedback"
import { formatDate } from "~/lib/format"
import { toFieldErrors } from "~/lib/validation"
import {
  internalUserCreateSchema,
  type InternalUserCreateInput,
} from "~/schemas"
import { requireRole } from "~/services/session.server"
import {
  createInternalUser,
  listUsers,
  setUserActive,
  updateUserRole,
} from "~/services/users.server"
import type { SessionUser, UserRole } from "~/types"

export function meta() {
  return [
    { title: "Utilizadores | Administração Hyundai Angola" },
    { name: "description", content: "Gestão de utilizadores e papéis." },
  ]
}

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireRole(request, ["admin"])
  const users = await listUsers()
  return { user, users }
}

export async function action({ request }: Route.ActionArgs) {
  const actor = await requireRole(request, ["admin"])
  const contentType = request.headers.get("content-type") ?? ""

  if (contentType.includes("application/json")) {
    const payload = (await request.json()) as { values?: unknown }
    const parsed = internalUserCreateSchema.safeParse(payload.values)
    if (!parsed.success) {
      return data(
        {
          errors: toFieldErrors(parsed.error),
          formError: "Corrija os campos assinalados.",
        },
        { status: 400 }
      )
    }

    try {
      await createInternalUser(parsed.data)
    } catch (error) {
      return data(
        {
          errors: {},
          formError:
            error instanceof Error
              ? error.message
              : "Não foi possível criar o utilizador.",
        },
        { status: 400 }
      )
    }

    return redirect(
      feedbackPath(
        "/admin/utilizadores",
        "success",
        "Utilizador interno criado com sucesso."
      )
    )
  }

  const formData = await request.formData()
  const intent = String(formData.get("intent") ?? "")
  const id = String(formData.get("id") ?? "")
  const users = await listUsers()
  const target = users.find((candidate) => candidate.id === id)

  if (!target) {
    return redirect(
      feedbackPath("/admin/utilizadores", "error", "Utilizador não encontrado.")
    )
  }

  const admins = users.filter(
    (candidate) => candidate.role === "admin" && candidate.active
  )

  if (intent === "set-role") {
    const role = String(formData.get("role") ?? "") as UserRole
    if (!["admin", "operator", "customer"].includes(role)) {
      return redirect(
        feedbackPath("/admin/utilizadores", "error", "Papel inválido.")
      )
    }
    if (id === actor.id && role !== "admin") {
      return redirect(
        feedbackPath(
          "/admin/utilizadores",
          "error",
          "Não pode remover o seu próprio acesso de administrador."
        )
      )
    }
    if (
      target.role === "admin" &&
      role !== "admin" &&
      admins.length <= 1
    ) {
      return redirect(
        feedbackPath(
          "/admin/utilizadores",
          "error",
          "Deve existir pelo menos um administrador activo."
        )
      )
    }
    await updateUserRole(id, role)
    return redirect(
      feedbackPath("/admin/utilizadores", "success", "Papel actualizado.")
    )
  }

  if (intent === "set-active") {
    const active = String(formData.get("active") ?? "") === "true"
    if (id === actor.id && !active) {
      return redirect(
        feedbackPath(
          "/admin/utilizadores",
          "error",
          "Não pode desactivar a sua própria conta."
        )
      )
    }
    if (target.role === "admin" && !active && admins.length <= 1) {
      return redirect(
        feedbackPath(
          "/admin/utilizadores",
          "error",
          "Deve existir pelo menos um administrador activo."
        )
      )
    }
    await setUserActive(id, active)
    return redirect(
      feedbackPath(
        "/admin/utilizadores",
        "success",
        active ? "Conta activada." : "Conta desactivada."
      )
    )
  }

  return redirect(
    feedbackPath("/admin/utilizadores", "error", "Acção inválida.")
  )
}

const columnLabels: Record<string, string> = {
  name: "Nome",
  email: "Email",
  role: "Papel",
  province: "Província",
  createdAt: "Registo",
  active: "Estado",
}

function FieldMessage({ message }: { message?: string }) {
  if (!message) return null
  return <FieldError errors={[{ message }]} />
}

function getColumns(
  actor: SessionUser
): Array<ColumnDef<DataTableFeatures, SessionUser, unknown>> {
  return [
    {
      accessorKey: "name",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Nome" />,
      cell: ({ row }) => (
        <span className="font-medium">
          {row.original.name}
          {row.original.id === actor.id ? " (você)" : ""}
        </span>
      ),
    },
    {
      accessorKey: "email",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Email" />,
      cell: ({ row }) => <span className="break-all">{row.original.email}</span>,
    },
    {
      accessorKey: "role",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Papel" />,
      cell: ({ row }) => (
        <Form method="post" className="flex items-center gap-2">
          <input type="hidden" name="intent" value="set-role" />
          <input type="hidden" name="id" value={row.original.id} />
          <select
            name="role"
            defaultValue={row.original.role}
            className="h-9 rounded-md border border-input bg-transparent px-2 text-sm"
            aria-label={`Papel de ${row.original.name}`}
          >
            <option value="customer">Cliente</option>
            <option value="operator">Operador</option>
            <option value="admin">Administrador</option>
          </select>
          <Button type="submit" size="sm" variant="outline">
            Guardar
          </Button>
        </Form>
      ),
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
      accessorKey: "active",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Estado" />,
      cell: ({ row }) => {
        if (row.original.active) {
          return (
            <div className="flex items-center gap-2">
              <Badge variant="secondary">Activo</Badge>
              <ConfirmSubmit
                intent="set-active"
                title="Desactivar conta"
                description={`${row.original.name} deixará de conseguir iniciar sessão.`}
                triggerLabel="Desactivar"
                confirmLabel="Desactivar conta"
                variant="ghost"
                hiddenFields={[
                  { name: "id", value: row.original.id },
                  { name: "active", value: "false" },
                ]}
              />
            </div>
          )
        }

        return (
          <Form method="post" className="flex items-center gap-2">
            <input type="hidden" name="intent" value="set-active" />
            <input type="hidden" name="id" value={row.original.id} />
            <input type="hidden" name="active" value="true" />
            <Badge variant="outline">Inactivo</Badge>
            <Button type="submit" size="sm" variant="outline">
              Activar
            </Button>
          </Form>
        )
      },
    },
  ]
}

export default function AdminUsersPage({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  const submit = useSubmit()
  const navigation = useNavigation()
  const isSubmitting = navigation.state !== "idle"
  const columns = useMemo(() => getColumns(loaderData.user), [loaderData.user])

  const form = useForm<InternalUserCreateInput>({
    resolver: zodResolver(internalUserCreateSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      nif: "",
      province: "Luanda",
      address: "",
      role: "operator",
      demoPassword: "",
    },
  })

  useEffect(() => {
    if (!actionData?.errors) return
    for (const [field, message] of Object.entries(actionData.errors)) {
      if (typeof message !== "string") continue
      form.setError(field as keyof InternalUserCreateInput, { message })
    }
  }, [actionData, form])

  const onSubmit = form.handleSubmit((values) => {
    submit(
      { intent: "create", values },
      { method: "post", encType: "application/json" }
    )
  })

  return (
    <AdminLayout user={loaderData.user}>
      <PageHeader
        title="Utilizadores"
        description="Contas internas, papéis e estado de acesso."
      />

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="font-heading text-xl">
            Criar utilizador interno
          </CardTitle>
          <CardDescription>
            Operadores acedem apenas a pedidos, test drives e mensagens.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} noValidate className="space-y-5">
            <FormErrorSummary
              message={actionData?.formError}
              errors={actionData?.errors}
            />
            <FieldGroup className="grid gap-5 md:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="name">Nome completo</FieldLabel>
                <Input id="name" {...form.register("name")} />
                <FieldMessage message={form.formState.errors.name?.message} />
              </Field>
              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input id="email" type="email" {...form.register("email")} />
                <FieldMessage message={form.formState.errors.email?.message} />
              </Field>
              <Field>
                <FieldLabel htmlFor="phone">Telemóvel</FieldLabel>
                <Input id="phone" {...form.register("phone")} />
                <FieldMessage message={form.formState.errors.phone?.message} />
              </Field>
              <Field>
                <FieldLabel htmlFor="nif">NIF</FieldLabel>
                <Input id="nif" inputMode="numeric" {...form.register("nif")} />
                <FieldMessage message={form.formState.errors.nif?.message} />
              </Field>
              <Field>
                <FieldLabel htmlFor="province">Província</FieldLabel>
                <select
                  id="province"
                  className="h-11 w-full rounded-md border border-input bg-transparent px-2.5 text-sm"
                  {...form.register("province")}
                >
                  {ANGOLA_PROVINCES.map((province) => (
                    <option key={province} value={province}>
                      {province}
                    </option>
                  ))}
                </select>
                <FieldMessage message={form.formState.errors.province?.message} />
              </Field>
              <Field>
                <FieldLabel htmlFor="role">Papel</FieldLabel>
                <select
                  id="role"
                  className="h-11 w-full rounded-md border border-input bg-transparent px-2.5 text-sm"
                  {...form.register("role")}
                >
                  <option value="operator">Operador</option>
                  <option value="admin">Administrador</option>
                </select>
                <FieldMessage message={form.formState.errors.role?.message} />
              </Field>
              <Field className="md:col-span-2">
                <FieldLabel htmlFor="address">Morada</FieldLabel>
                <Input id="address" {...form.register("address")} />
                <FieldMessage message={form.formState.errors.address?.message} />
              </Field>
              <Field>
                <FieldLabel htmlFor="demoPassword">Palavra-passe inicial</FieldLabel>
                <Input
                  id="demoPassword"
                  type="password"
                  autoComplete="new-password"
                  {...form.register("demoPassword")}
                />
                <FieldMessage
                  message={form.formState.errors.demoPassword?.message}
                />
              </Field>
            </FieldGroup>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "A criar..." : "Criar utilizador"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <DataTable
        columns={columns}
        data={loaderData.users}
        searchColumn="name"
        searchPlaceholder="Pesquisar por nome..."
        columnLabels={columnLabels}
        mobileHiddenColumnIds={["email", "province", "createdAt"]}
        initialSorting={[{ id: "createdAt", desc: true }]}
        getRowId={(row) => row.id}
        emptyMessage="Ainda não existem utilizadores."
      />
    </AdminLayout>
  )
}
