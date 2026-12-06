import { useEffect } from "react"
import { Link, data, redirect, useNavigation, useSubmit } from "react-router"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { PencilIcon } from "lucide-react"
import type { Route } from "./+types/content"
import { ConfirmSubmit } from "~/components/admin/ConfirmSubmit"
import { FormErrorSummary } from "~/components/forms/FormStatus"
import { AdminLayout } from "~/components/layout/AdminLayout"
import { PageHeader } from "~/components/shared/PageHeader"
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
import { Textarea } from "~/components/ui/textarea"
import { feedbackPath } from "~/lib/feedback"
import { toFieldErrors } from "~/lib/validation"
import {
  bannerItemSchema,
  faqItemSchema,
} from "~/schemas"
import {
  createBanner,
  createFaq,
  deleteBanner,
  deleteFaq,
  listBanners,
  listFaq,
  updateBanner,
  updateFaq,
} from "~/services/content.server"
import { requireRole } from "~/services/session.server"
import type { BannerItem, FaqItem } from "~/types"

export function meta() {
  return [
    { title: "Conteúdo | Administração Hyundai Angola" },
    { name: "description", content: "Gestão de FAQ e banners." },
  ]
}

const FAQ_CATEGORIES = [
  "Compra Online",
  "Transferência Bancária",
  "Test Drive",
  "Garantia & Pós-venda",
] as const

type BannerFormInput = Omit<BannerItem, "id">
type FaqFormInput = Omit<FaqItem, "id">

function emptyBanner(): BannerFormInput {
  return {
    title: "",
    subtitle: "",
    ctaLabel: "",
    ctaHref: "/",
    imageId: "",
    active: true,
    order: 0,
  }
}

function bannerToValues(banner: BannerItem): BannerFormInput {
  const { id: _id, ...values } = banner
  return values
}

function emptyFaq(): FaqFormInput {
  return {
    category: "Compra Online",
    question: "",
    answer: "",
    order: 0,
  }
}

function faqToValues(item: FaqItem): FaqFormInput {
  const { id: _id, ...values } = item
  return values
}

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireRole(request, ["admin"])
  const [faq, banners] = await Promise.all([listFaq(), listBanners(false)])
  const searchParams = new URL(request.url).searchParams

  const editingBannerId = searchParams.get("editar-banner")
  const editingFaqId = searchParams.get("editar-faq")
  const editingBanner = editingBannerId
    ? (banners.find((banner) => banner.id === editingBannerId) ?? null)
    : null
  const editingFaq = editingFaqId
    ? (faq.find((item) => item.id === editingFaqId) ?? null)
    : null

  return {
    user,
    faq,
    banners,
    editingBanner,
    editingFaq,
    bannerDefaults: editingBanner ? bannerToValues(editingBanner) : emptyBanner(),
    faqDefaults: editingFaq ? faqToValues(editingFaq) : emptyFaq(),
  }
}

export async function action({ request }: Route.ActionArgs) {
  await requireRole(request, ["admin"])
  const contentType = request.headers.get("content-type") ?? ""
  const searchParams = new URL(request.url).searchParams

  if (contentType.includes("application/json")) {
    const payload = (await request.json()) as {
      kind?: string
      values?: unknown
    }

    if (payload.kind === "banner") {
      const parsed = bannerItemSchema.omit({ id: true }).safeParse(payload.values)
      if (!parsed.success) {
        return data(
          {
            kind: "banner" as const,
            errors: toFieldErrors(parsed.error),
            formError: "Corrija os campos do banner.",
          },
          { status: 400 }
        )
      }
      const editingId = searchParams.get("editar-banner")
      try {
        if (editingId) await updateBanner(editingId, parsed.data)
        else await createBanner(parsed.data)
      } catch (error) {
        return data(
          {
            kind: "banner" as const,
            errors: {},
            formError:
              error instanceof Error
                ? error.message
                : "Não foi possível guardar o banner.",
          },
          { status: 400 }
        )
      }
      return redirect(
        feedbackPath(
          "/admin/conteudo",
          "success",
          editingId ? "Banner actualizado." : "Banner criado."
        )
      )
    }

    if (payload.kind === "faq") {
      const parsed = faqItemSchema.omit({ id: true }).safeParse(payload.values)
      if (!parsed.success) {
        return data(
          {
            kind: "faq" as const,
            errors: toFieldErrors(parsed.error),
            formError: "Corrija os campos da pergunta.",
          },
          { status: 400 }
        )
      }
      const editingId = searchParams.get("editar-faq")
      try {
        if (editingId) await updateFaq(editingId, parsed.data)
        else await createFaq(parsed.data)
      } catch (error) {
        return data(
          {
            kind: "faq" as const,
            errors: {},
            formError:
              error instanceof Error
                ? error.message
                : "Não foi possível guardar a pergunta.",
          },
          { status: 400 }
        )
      }
      return redirect(
        feedbackPath(
          "/admin/conteudo",
          "success",
          editingId ? "Pergunta actualizada." : "Pergunta criada."
        )
      )
    }

    return redirect(
      feedbackPath("/admin/conteudo", "error", "Tipo de conteúdo inválido.")
    )
  }

  const formData = await request.formData()
  const intent = String(formData.get("intent") ?? "")
  const id = String(formData.get("id") ?? "")

  try {
    if (intent === "delete-banner") await deleteBanner(id)
    else if (intent === "delete-faq") await deleteFaq(id)
    else throw new Error("Acção inválida.")
  } catch (error) {
    return redirect(
      feedbackPath(
        "/admin/conteudo",
        "error",
        error instanceof Error ? error.message : "Não foi possível remover."
      )
    )
  }

  return redirect(
    feedbackPath("/admin/conteudo", "success", "Conteúdo removido.")
  )
}

function FieldMessage({ message }: { message?: string }) {
  if (!message) return null
  return <FieldError errors={[{ message }]} />
}

const selectClassName =
  "h-11 w-full rounded-md border border-input bg-transparent px-2.5 text-sm"

export default function AdminContentPage({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  const submit = useSubmit()
  const navigation = useNavigation()
  const isSubmitting = navigation.state !== "idle"

  const bannerForm = useForm<BannerFormInput>({
    resolver: zodResolver(bannerItemSchema.omit({ id: true })),
    defaultValues: loaderData.bannerDefaults,
  })

  const faqForm = useForm<FaqFormInput>({
    resolver: zodResolver(faqItemSchema.omit({ id: true })),
    defaultValues: loaderData.faqDefaults,
  })

  useEffect(() => {
    bannerForm.reset(loaderData.bannerDefaults)
  }, [bannerForm, loaderData.bannerDefaults])

  useEffect(() => {
    faqForm.reset(loaderData.faqDefaults)
  }, [faqForm, loaderData.faqDefaults])

  useEffect(() => {
    if (!actionData?.errors) return
    const target = actionData.kind === "banner" ? bannerForm : faqForm
    for (const [field, message] of Object.entries(actionData.errors)) {
      if (typeof message !== "string") continue
      target.setError(field as never, { message })
    }
  }, [actionData, bannerForm, faqForm])

  const submitBanner = bannerForm.handleSubmit((values) => {
    submit(
      { kind: "banner", values },
      { method: "post", encType: "application/json" }
    )
  })

  const submitFaq = faqForm.handleSubmit((values) => {
    submit(
      { kind: "faq", values },
      { method: "post", encType: "application/json" }
    )
  })

  return (
    <AdminLayout user={loaderData.user}>
      <PageHeader
        title="Conteúdo"
        description="Perguntas frequentes e banners da página inicial."
      >
        {loaderData.editingBanner && (
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link to="/admin/conteudo" />}
          >
            Cancelar edição do banner
          </Button>
        )}
        {loaderData.editingFaq && (
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link to="/admin/conteudo" />}
          >
            Cancelar edição da pergunta
          </Button>
        )}
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-xl">
              {loaderData.editingBanner
                ? "Editar banner"
                : "Novo banner"}
            </CardTitle>
            <CardDescription>
              Imagem por URL ou identificador interno.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={submitBanner} noValidate className="space-y-5">
              {actionData?.kind === "banner" && (
                <FormErrorSummary
                  message={actionData.formError}
                  errors={actionData.errors}
                />
              )}
              <FieldGroup className="grid gap-5">
                <Field>
                  <FieldLabel htmlFor="banner-title">Título</FieldLabel>
                  <Input id="banner-title" {...bannerForm.register("title")} />
                  <FieldMessage
                    message={bannerForm.formState.errors.title?.message}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="banner-subtitle">Subtítulo</FieldLabel>
                  <Input
                    id="banner-subtitle"
                    {...bannerForm.register("subtitle")}
                  />
                  <FieldMessage
                    message={bannerForm.formState.errors.subtitle?.message}
                  />
                </Field>
                <Field className="grid grid-cols-2 gap-4">
                  <div>
                    <FieldLabel htmlFor="banner-cta">Texto do botão</FieldLabel>
                    <Input
                      id="banner-cta"
                      {...bannerForm.register("ctaLabel")}
                    />
                    <FieldMessage
                      message={bannerForm.formState.errors.ctaLabel?.message}
                    />
                  </div>
                  <div>
                    <FieldLabel htmlFor="banner-href">Destino</FieldLabel>
                    <Input
                      id="banner-href"
                      {...bannerForm.register("ctaHref")}
                    />
                    <FieldMessage
                      message={bannerForm.formState.errors.ctaHref?.message}
                    />
                  </div>
                </Field>
                <Field>
                  <FieldLabel htmlFor="banner-image">Imagem</FieldLabel>
                  <Input
                    id="banner-image"
                    placeholder="https://... ou banner-tucson"
                    {...bannerForm.register("imageId")}
                  />
                  <FieldMessage
                    message={bannerForm.formState.errors.imageId?.message}
                  />
                </Field>
                <FieldGroup className="grid grid-cols-2 gap-4">
                  <Field>
                    <FieldLabel htmlFor="banner-order">Ordem</FieldLabel>
                    <Input
                      id="banner-order"
                      type="number"
                      min={0}
                      {...bannerForm.register("order", {
                        valueAsNumber: true,
                      })}
                    />
                    <FieldMessage
                      message={bannerForm.formState.errors.order?.message}
                    />
                  </Field>
                  <Field orientation="horizontal" className="items-center pt-6">
                    <Input
                      id="banner-active"
                      type="checkbox"
                      className="size-5"
                      {...bannerForm.register("active")}
                    />
                    <FieldLabel htmlFor="banner-active">Activo</FieldLabel>
                  </Field>
                </FieldGroup>
              </FieldGroup>
              <Button type="submit" disabled={isSubmitting}>
                {loaderData.editingBanner ? "Guardar banner" : "Criar banner"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-xl">
              {loaderData.editingFaq ? "Editar pergunta" : "Nova pergunta"}
            </CardTitle>
            <CardDescription>Perguntas da página de ajuda.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={submitFaq} noValidate className="space-y-5">
              {actionData?.kind === "faq" && (
                <FormErrorSummary
                  message={actionData.formError}
                  errors={actionData.errors}
                />
              )}
              <FieldGroup className="grid gap-5">
                <Field>
                  <FieldLabel htmlFor="faq-category">Categoria</FieldLabel>
                  <select
                    id="faq-category"
                    className={selectClassName}
                    {...faqForm.register("category")}
                  >
                    {FAQ_CATEGORIES.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field>
                  <FieldLabel htmlFor="faq-question">Pergunta</FieldLabel>
                  <Input
                    id="faq-question"
                    {...faqForm.register("question")}
                  />
                  <FieldMessage
                    message={faqForm.formState.errors.question?.message}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="faq-answer">Resposta</FieldLabel>
                  <Textarea
                    id="faq-answer"
                    rows={4}
                    {...faqForm.register("answer")}
                  />
                  <FieldMessage
                    message={faqForm.formState.errors.answer?.message}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="faq-order">Ordem</FieldLabel>
                  <Input
                    id="faq-order"
                    type="number"
                    min={0}
                    {...faqForm.register("order", { valueAsNumber: true })}
                  />
                  <FieldMessage
                    message={faqForm.formState.errors.order?.message}
                  />
                </Field>
              </FieldGroup>
              <Button type="submit" disabled={isSubmitting}>
                {loaderData.editingFaq
                  ? "Guardar pergunta"
                  : "Criar pergunta"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-xl">
              Banners ({loaderData.banners.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-border">
              {loaderData.banners.map((banner) => (
                <li key={banner.id} className="space-y-2 py-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-medium">{banner.title}</p>
                    <Badge variant={banner.active ? "secondary" : "outline"}>
                      {banner.active ? "Activo" : "Inactivo"}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {banner.subtitle}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      nativeButton={false}
                      render={
                        <Link
                          to={`/admin/conteudo?editar-banner=${banner.id}`}
                        />
                      }
                    >
                      <PencilIcon /> Editar
                    </Button>
                    <ConfirmSubmit
                      intent="delete-banner"
                      title="Remover banner"
                      description={`${banner.title} será removido da página inicial.`}
                      triggerLabel="Remover"
                      confirmLabel="Remover banner"
                      hiddenFields={[{ name: "id", value: banner.id }]}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-xl">
              FAQ ({loaderData.faq.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-border">
              {loaderData.faq.map((item) => (
                <li key={item.id} className="space-y-2 py-3">
                  <p className="font-medium">{item.question}</p>
                  <p className="text-xs text-muted-foreground">
                    {item.category} · ordem {item.order}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      nativeButton={false}
                      render={
                        <Link to={`/admin/conteudo?editar-faq=${item.id}`} />
                      }
                    >
                      <PencilIcon /> Editar
                    </Button>
                    <ConfirmSubmit
                      intent="delete-faq"
                      title="Remover pergunta"
                      description={`"${item.question}" será removida da FAQ.`}
                      triggerLabel="Remover"
                      confirmLabel="Remover pergunta"
                      hiddenFields={[{ name: "id", value: item.id }]}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  )
}
