import { useEffect } from "react"
import { Link, useNavigation, useSubmit } from "react-router"
import { useFieldArray, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { PlusIcon, Trash2Icon } from "lucide-react"
import { FormErrorSummary } from "~/components/forms/FormStatus"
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
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "~/components/ui/field"
import { Input } from "~/components/ui/input"
import { Textarea } from "~/components/ui/textarea"
import {
  carAdminFormSchema,
  type CarAdminFormInput,
} from "~/schemas"

interface VehicleFormProps {
  defaultValues: CarAdminFormInput
  errors?: Record<string, string>
  formError?: string | null
}

function FieldMessage({ message }: { message?: string }) {
  if (!message) return null
  return <FieldError errors={[{ message }]} />
}

const selectClassName =
  "h-11 w-full rounded-md border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

export function VehicleForm({
  defaultValues,
  errors,
  formError,
}: VehicleFormProps) {
  const submit = useSubmit()
  const navigation = useNavigation()
  const isSubmitting = navigation.state !== "idle"

  const form = useForm<CarAdminFormInput>({
    resolver: zodResolver(carAdminFormSchema),
    defaultValues,
  })

  const versionFields = useFieldArray({
    control: form.control,
    name: "versions",
  })

  const colorFields = useFieldArray({
    control: form.control,
    name: "colors",
  })

  useEffect(() => {
    form.reset(defaultValues)
  }, [form, defaultValues])

  useEffect(() => {
    if (!errors) return
    for (const [field, message] of Object.entries(errors)) {
      form.setError(field as keyof CarAdminFormInput, { message })
    }
  }, [errors, form])

  const onSubmit = form.handleSubmit((values) => {
    submit(
      { intent: "save", values },
      { method: "post", encType: "application/json" }
    )
  })

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <FormErrorSummary message={formError} errors={errors} />

      <Card>
        <CardHeader>
          <CardTitle className="font-heading text-xl">Informação geral</CardTitle>
          <CardDescription>
            Identificação e características principais do modelo.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup className="grid gap-5 md:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="name">Nome do modelo</FieldLabel>
              <Input id="name" {...form.register("name")} />
              <FieldMessage message={form.formState.errors.name?.message} />
            </Field>

            <Field>
              <FieldLabel htmlFor="slug">Slug</FieldLabel>
              <Input
                id="slug"
                placeholder="ex.: tucson"
                {...form.register("slug")}
              />
              <FieldDescription>
                Usado no endereço público do veículo.
              </FieldDescription>
              <FieldMessage message={form.formState.errors.slug?.message} />
            </Field>

            <Field>
              <FieldLabel htmlFor="category">Categoria</FieldLabel>
              <select
                id="category"
                className={selectClassName}
                {...form.register("category")}
              >
                <option value="citadino">Citadino</option>
                <option value="sedan">Sedan</option>
                <option value="suv">SUV</option>
              </select>
            </Field>

            <Field>
              <FieldLabel htmlFor="fuel">Combustível</FieldLabel>
              <select
                id="fuel"
                className={selectClassName}
                {...form.register("fuel")}
              >
                <option value="Gasolina">Gasolina</option>
                <option value="Gasóleo">Gasóleo</option>
                <option value="Híbrido">Híbrido</option>
                <option value="Eléctrico">Eléctrico</option>
              </select>
            </Field>

            <Field>
              <FieldLabel htmlFor="transmission">Transmissão</FieldLabel>
              <select
                id="transmission"
                className={selectClassName}
                {...form.register("transmission")}
              >
                <option value="Manual">Manual</option>
                <option value="Automática">Automática</option>
              </select>
            </Field>

            <Field>
              <FieldLabel htmlFor="seats">Lugares</FieldLabel>
              <Input
                id="seats"
                type="number"
                min={2}
                max={9}
                {...form.register("seats", { valueAsNumber: true })}
              />
              <FieldMessage message={form.formState.errors.seats?.message} />
            </Field>

            <Field>
              <FieldLabel htmlFor="power">Potência</FieldLabel>
              <Input id="power" placeholder="ex.: 150 cv" {...form.register("power")} />
              <FieldMessage message={form.formState.errors.power?.message} />
            </Field>

            <Field>
              <FieldLabel htmlFor="consumption">Consumo</FieldLabel>
              <Input
                id="consumption"
                placeholder="ex.: 6,5 l/100 km"
                {...form.register("consumption")}
              />
              <FieldMessage
                message={form.formState.errors.consumption?.message}
              />
            </Field>

            <Field className="md:col-span-2">
              <FieldLabel htmlFor="description">Descrição</FieldLabel>
              <Textarea id="description" rows={4} {...form.register("description")} />
              <FieldMessage
                message={form.formState.errors.description?.message}
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="status">Estado</FieldLabel>
              <select
                id="status"
                className={selectClassName}
                {...form.register("status")}
              >
                <option value="active">Activo</option>
                <option value="archived">Arquivado</option>
              </select>
            </Field>

            <Field orientation="horizontal" className="items-center pt-6">
              <Input
                id="featured"
                type="checkbox"
                className="size-5"
                {...form.register("featured")}
              />
              <FieldLabel htmlFor="featured">Destacar na página inicial</FieldLabel>
            </Field>
          </FieldGroup>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex-row items-start justify-between gap-4">
          <div>
            <CardTitle className="font-heading text-xl">Versões</CardTitle>
            <CardDescription>Preços e equipamento de cada versão.</CardDescription>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={versionFields.fields.length >= 3}
            onClick={() =>
              versionFields.append({
                id: crypto.randomUUID(),
                name: "",
                priceAoa: 0,
                equipmentText: "",
              })
            }
          >
            <PlusIcon /> Adicionar versão
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {versionFields.fields.map((field, index) => (
            <div key={field.id} className="space-y-4 rounded-lg border border-border p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="font-medium">Versão {index + 1}</p>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  disabled={versionFields.fields.length <= 1}
                  onClick={() => versionFields.remove(index)}
                  aria-label={`Remover versão ${index + 1}`}
                >
                  <Trash2Icon />
                </Button>
              </div>
              <FieldGroup className="grid gap-4 md:grid-cols-2">
                <Field>
                  <FieldLabel>Nome</FieldLabel>
                  <Input {...form.register(`versions.${index}.name`)} />
                  <FieldMessage
                    message={form.formState.errors.versions?.[index]?.name?.message}
                  />
                </Field>
                <Field>
                  <FieldLabel>Preço (AOA)</FieldLabel>
                  <Input
                    type="number"
                    min={0}
                    step={1000}
                    {...form.register(`versions.${index}.priceAoa`, {
                      valueAsNumber: true,
                    })}
                  />
                  <FieldMessage
                    message={
                      form.formState.errors.versions?.[index]?.priceAoa?.message
                    }
                  />
                </Field>
                <Field className="md:col-span-2">
                  <FieldLabel>Equipamento</FieldLabel>
                  <Textarea
                    rows={3}
                    placeholder="Um equipamento por linha"
                    {...form.register(`versions.${index}.equipmentText`)}
                  />
                  <FieldMessage
                    message={
                      form.formState.errors.versions?.[index]?.equipmentText
                        ?.message
                    }
                  />
                </Field>
              </FieldGroup>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex-row items-start justify-between gap-4">
          <div>
            <CardTitle className="font-heading text-xl">Cores</CardTitle>
            <CardDescription>Entre 3 e 5 cores disponíveis.</CardDescription>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={colorFields.fields.length >= 5}
            onClick={() =>
              colorFields.append({
                id: crypto.randomUUID(),
                name: "",
                hex: "#002C5F",
              })
            }
          >
            <PlusIcon /> Adicionar cor
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {colorFields.fields.map((field, index) => (
            <div
              key={field.id}
              className="grid gap-4 rounded-lg border border-border p-4 md:grid-cols-[1fr_140px_auto]"
            >
              <Field>
                <FieldLabel>Nome da cor</FieldLabel>
                <Input {...form.register(`colors.${index}.name`)} />
                <FieldMessage
                  message={form.formState.errors.colors?.[index]?.name?.message}
                />
              </Field>
              <Field>
                <FieldLabel>Código hex</FieldLabel>
                <Input type="color" {...form.register(`colors.${index}.hex`)} />
                <FieldMessage
                  message={form.formState.errors.colors?.[index]?.hex?.message}
                />
              </Field>
              <div className="flex items-end">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  disabled={colorFields.fields.length <= 3}
                  onClick={() => colorFields.remove(index)}
                  aria-label={`Remover cor ${index + 1}`}
                >
                  <Trash2Icon />
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="font-heading text-xl">Imagens</CardTitle>
          <CardDescription>
            Indique URLs de imagem. A galeria deve ter entre 4 e 6 imagens.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup className="grid gap-5 md:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="cardImageId">Imagem do cartão</FieldLabel>
              <Input
                id="cardImageId"
                placeholder="https://..."
                {...form.register("cardImageId")}
              />
              <FieldMessage
                message={form.formState.errors.cardImageId?.message}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="heroImageId">Imagem de destaque</FieldLabel>
              <Input
                id="heroImageId"
                placeholder="https://..."
                {...form.register("heroImageId")}
              />
            </Field>
            <Field className="md:col-span-2">
              <FieldLabel htmlFor="galleryText">Galeria</FieldLabel>
              <Textarea
                id="galleryText"
                rows={5}
                placeholder="Uma URL por linha"
                {...form.register("galleryText")}
              />
              <FieldMessage
                message={form.formState.errors.galleryText?.message}
              />
            </Field>
          </FieldGroup>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="font-heading text-xl">
            Destaques, especificações e acessórios
          </CardTitle>
          <CardDescription>
            Cada especificação segue o formato Grupo | Rótulo | Valor. Cada
            acessório segue Nome | Descrição | Preço.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup className="grid gap-5">
            <Field>
              <FieldLabel htmlFor="highlightsText">Destaques</FieldLabel>
              <Textarea
                id="highlightsText"
                rows={4}
                placeholder="Um destaque por linha"
                {...form.register("highlightsText")}
              />
              <FieldMessage
                message={form.formState.errors.highlightsText?.message}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="specsText">Especificações</FieldLabel>
              <Textarea
                id="specsText"
                rows={6}
                placeholder="Motor | Cilindrada | 1.6"
                {...form.register("specsText")}
              />
              <FieldMessage message={form.formState.errors.specsText?.message} />
            </Field>
            <Field>
              <FieldLabel htmlFor="accessoriesText">Acessórios</FieldLabel>
              <Textarea
                id="accessoriesText"
                rows={4}
                placeholder="Tapetes | Tapetes originais Hyundai | 45000"
                {...form.register("accessoriesText")}
              />
              <FieldMessage
                message={form.formState.errors.accessoriesText?.message}
              />
            </Field>
          </FieldGroup>
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "A guardar..." : "Guardar veículo"}
        </Button>
        <Button
          type="button"
          variant="outline"
          nativeButton={false}
          render={<Link to="/admin/veiculos" />}
        >
          Cancelar
        </Button>
      </div>
    </form>
  )
}
