import { Form, Link } from "react-router"
import { RotateCcw, SlidersHorizontal } from "lucide-react"
import { Button } from "~/components/ui/button"
import { Field, FieldLabel } from "~/components/ui/field"
import { Input } from "~/components/ui/input"
import {
  CAR_CATEGORY_OPTIONS,
  CAR_SORT_OPTIONS,
  FUEL_FILTER_OPTIONS,
  TRANSMISSION_FILTER_OPTIONS,
} from "~/lib/constants"
import type { CarSort } from "~/types"

const selectClassName =
  "h-11 w-full rounded-md border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

export interface CarFiltersValues {
  search: string
  category: string
  fuel: string
  transmission: string
  minPrice: string
  maxPrice: string
  sort: CarSort
}

interface CarFiltersFormProps {
  values: CarFiltersValues
  idPrefix: string
  onSubmitted?: () => void
  onReset?: () => void
  showSort?: boolean
}

export function CarFiltersForm({
  values,
  idPrefix,
  onSubmitted,
  onReset,
  showSort = true,
}: CarFiltersFormProps) {
  return (
    <Form method="get" className="space-y-5" onSubmit={onSubmitted}>
      <Field>
        <FieldLabel htmlFor={`${idPrefix}-q`}>Pesquisar</FieldLabel>
        <Input
          id={`${idPrefix}-q`}
          name="q"
          type="search"
          placeholder="Modelo, equipamento ou característica"
          defaultValue={values.search}
        />
      </Field>

      <Field>
        <FieldLabel htmlFor={`${idPrefix}-categoria`}>Categoria</FieldLabel>
        <select
          id={`${idPrefix}-categoria`}
          name="categoria"
          defaultValue={values.category}
          className={selectClassName}
        >
          <option value="">Todas as categorias</option>
          {CAR_CATEGORY_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </Field>

      <Field>
        <FieldLabel htmlFor={`${idPrefix}-combustivel`}>Combustível</FieldLabel>
        <select
          id={`${idPrefix}-combustivel`}
          name="combustivel"
          defaultValue={values.fuel}
          className={selectClassName}
        >
          <option value="">Todos</option>
          {FUEL_FILTER_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </Field>

      <Field>
        <FieldLabel htmlFor={`${idPrefix}-transmissao`}>Transmissão</FieldLabel>
        <select
          id={`${idPrefix}-transmissao`}
          name="transmissao"
          defaultValue={values.transmission}
          className={selectClassName}
        >
          <option value="">Todas</option>
          {TRANSMISSION_FILTER_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </Field>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Faixa de preço (Kz)</legend>
        <div className="grid grid-cols-2 gap-2">
          <Field>
            <FieldLabel htmlFor={`${idPrefix}-preco-min`} className="sr-only">
              Preço mínimo
            </FieldLabel>
            <Input
              id={`${idPrefix}-preco-min`}
              name="precoMin"
              type="number"
              inputMode="numeric"
              min={0}
              step={500000}
              placeholder="Mínimo"
              defaultValue={values.minPrice}
              aria-label="Preço mínimo em kwanzas"
            />
          </Field>
          <Field>
            <FieldLabel htmlFor={`${idPrefix}-preco-max`} className="sr-only">
              Preço máximo
            </FieldLabel>
            <Input
              id={`${idPrefix}-preco-max`}
              name="precoMax"
              type="number"
              inputMode="numeric"
              min={0}
              step={500000}
              placeholder="Máximo"
              defaultValue={values.maxPrice}
              aria-label="Preço máximo em kwanzas"
            />
          </Field>
        </div>
      </fieldset>

      {showSort && (
        <Field>
          <FieldLabel htmlFor={`${idPrefix}-ordenar`}>Ordenar por</FieldLabel>
          <select
            id={`${idPrefix}-ordenar`}
            name="ordenar"
            defaultValue={values.sort}
            className={selectClassName}
          >
            {CAR_SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </Field>
      )}

      <div className="flex flex-col gap-2 pt-1">
        <Button type="submit" className="w-full">
          <SlidersHorizontal className="size-4" />
          Aplicar filtros
        </Button>
        <Button
          type="button"
          variant="outline"
          className="w-full"
          nativeButton={false}
          render={<Link to="/carros" onClick={onReset} />}
        >
          <RotateCcw className="size-4" />
          Limpar filtros
        </Button>
      </div>
    </Form>
  )
}
