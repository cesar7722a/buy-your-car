import * as React from "react"
import { Link, useSearchParams } from "react-router"
import { Calculator, Info, ShoppingCart } from "lucide-react"
import type { Route } from "./+types/simulator"
import { PublicLayout } from "~/components/layout/PublicLayout"
import { PageHeader } from "~/components/shared/PageHeader"
import { PriceTag } from "~/components/shared/PriceTag"
import { PublicErrorBoundary } from "~/components/shared/PublicErrorBoundary"
import { Button } from "~/components/ui/button"
import { Field, FieldLabel } from "~/components/ui/field"
import { Input } from "~/components/ui/input"
import {
  FINANCE_DEFAULT_ANNUAL_RATE,
  FINANCE_MAX_ANNUAL_RATE,
  FINANCE_MIN_ANNUAL_RATE,
  FINANCE_TERM_OPTIONS,
} from "~/lib/constants"
import { calculateFinance } from "~/lib/finance"
import { formatKz } from "~/lib/format"
import { pageMeta } from "~/lib/meta"
import { listCars } from "~/services/cars.server"
import { getSettings } from "~/services/settings.server"

export { PublicErrorBoundary as ErrorBoundary }

export function meta() {
  return pageMeta({
    title: "Simulador de financiamento | Hyundai Angola",
    description:
      "Simule a prestação mensal de um veículo Hyundai em Angola. Valores meramente informativos, sem aprovação de crédito.",
  })
}

export async function loader() {
  const [cars, settings] = await Promise.all([listCars(), getSettings()])
  return { cars, annualRate: settings.simulatorAnnualRate }
}

const selectClassName =
  "h-11 w-full rounded-md border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

export default function SimulatorPage({ loaderData }: Route.ComponentProps) {
  const { cars, annualRate: defaultAnnualRate } = loaderData
  const [searchParams] = useSearchParams()

  const initialSlug =
    searchParams.get("modelo") &&
    cars.some((c) => c.slug === searchParams.get("modelo"))
      ? searchParams.get("modelo")!
      : cars[0]?.slug ?? ""

  const [modelSlug, setModelSlug] = React.useState(initialSlug)
  const car = cars.find((c) => c.slug === modelSlug) ?? cars[0]

  const initialVersionId =
    searchParams.get("versao") &&
    car?.versions.some((v) => v.id === searchParams.get("versao"))
      ? searchParams.get("versao")!
      : car?.versions[0]?.id ?? ""

  const [versionId, setVersionId] = React.useState(initialVersionId)
  const version =
    car?.versions.find((v) => v.id === versionId) ?? car?.versions[0]

  const price = version?.priceAoa ?? 0

  const [downPayment, setDownPayment] = React.useState(() =>
    Math.round((car?.versions[0]?.priceAoa ?? 0) * 0.2)
  )
  const safeDownPayment = Math.min(Math.max(downPayment, 0), price)
  const [annualRate, setAnnualRate] = React.useState(
    defaultAnnualRate || FINANCE_DEFAULT_ANNUAL_RATE
  )
  const [months, setMonths] = React.useState<number>(
    FINANCE_TERM_OPTIONS[2]
  )

  const financedAmount = Math.max(price - safeDownPayment, 0)
  const result = React.useMemo(
    () =>
      calculateFinance({
        amount: financedAmount,
        annualRate,
        months,
      }),
    [financedAmount, annualRate, months]
  )

  function handleModelChange(slug: string) {
    const nextCar = cars.find((c) => c.slug === slug)
    setModelSlug(slug)
    setVersionId(nextCar?.versions[0]?.id ?? "")
    setDownPayment(Math.round((nextCar?.versions[0]?.priceAoa ?? 0) * 0.2))
  }

  function handleVersionChange(id: string) {
    const nextVersion = car?.versions.find((v) => v.id === id)
    setVersionId(id)
    if (nextVersion) {
      setDownPayment(Math.round(nextVersion.priceAoa * 0.2))
    }
  }

  if (!car || !version) {
    return (
      <PublicLayout>
        <div className="section-padding">
          <div className="container-main">
            <PageHeader
              title="Simulador de financiamento"
              description="Não existem veículos disponíveis para simulação neste momento."
            />
          </div>
        </div>
      </PublicLayout>
    )
  }

  return (
    <PublicLayout>
      <div className="section-padding">
        <div className="container-main space-y-8">
          <PageHeader
            title="Simulador de financiamento"
            description="Escolha o modelo, a entrada e o prazo para estimar a prestação mensal. A simulação não representa uma proposta de crédito."
          />

          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_400px]">
            <div className="rounded-xl border border-border bg-card p-6">
              <h2 className="mb-4 flex items-center gap-2 font-heading text-lg font-semibold">
                <Calculator className="size-5 text-primary" />
                Dados da simulação
              </h2>

              <div className="space-y-5">
                <Field>
                  <FieldLabel htmlFor="modelo">Modelo</FieldLabel>
                  <select
                    id="modelo"
                    className={selectClassName}
                    value={modelSlug}
                    onChange={(e) => handleModelChange(e.target.value)}
                  >
                    {cars.map((option) => (
                      <option key={option.id} value={option.slug}>
                        {option.name}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field>
                  <FieldLabel htmlFor="versao">Versão</FieldLabel>
                  <select
                    id="versao"
                    className={selectClassName}
                    value={version.id}
                    onChange={(e) => handleVersionChange(e.target.value)}
                  >
                    {car.versions.map((option) => (
                      <option key={option.id} value={option.id}>
                        {option.name} — {formatKz(option.priceAoa)}
                      </option>
                    ))}
                  </select>
                </Field>

                <div className="rounded-lg bg-muted/40 p-4">
                  <p className="text-sm text-muted-foreground">Preço do veículo</p>
                  <PriceTag amount={price} size="lg" />
                </div>

                <Field>
                  <FieldLabel htmlFor="entrada">
                    Entrada inicial ({formatKz(safeDownPayment)})
                  </FieldLabel>
                  <Input
                    id="entrada"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={price}
                    step={100000}
                    value={downPayment}
                    onChange={(e) => setDownPayment(Number(e.target.value) || 0)}
                  />
                  <input
                    type="range"
                    min={0}
                    max={price}
                    step={100000}
                    value={safeDownPayment}
                    onChange={(e) => setDownPayment(Number(e.target.value))}
                    className="mt-2 w-full accent-primary"
                    aria-label="Percentagem de entrada inicial"
                  />
                  <p className="text-xs text-muted-foreground">
                    Valor a financiar: {formatKz(financedAmount)}
                  </p>
                </Field>

                <Field>
                  <FieldLabel htmlFor="prazo">Prazo (meses)</FieldLabel>
                  <select
                    id="prazo"
                    className={selectClassName}
                    value={months}
                    onChange={(e) => setMonths(Number(e.target.value))}
                  >
                    {FINANCE_TERM_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option} meses
                      </option>
                    ))}
                  </select>
                </Field>

                <Field>
                  <FieldLabel htmlFor="taxa">
                    Taxa de juro anual ({annualRate}%)
                  </FieldLabel>
                  <input
                    id="taxa"
                    type="range"
                    min={FINANCE_MIN_ANNUAL_RATE}
                    max={FINANCE_MAX_ANNUAL_RATE}
                    step={0.5}
                    value={annualRate}
                    onChange={(e) => setAnnualRate(Number(e.target.value))}
                    className="w-full accent-primary"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>{FINANCE_MIN_ANNUAL_RATE}%</span>
                    <span>{FINANCE_MAX_ANNUAL_RATE}%</span>
                  </div>
                </Field>
              </div>
            </div>

            <aside className="lg:sticky lg:top-24 lg:self-start">
              <div className="rounded-xl border border-border bg-primary p-6 text-primary-foreground">
                <p className="text-sm text-primary-foreground/70">
                  Prestação mensal estimada
                </p>
                <p className="mt-1 font-heading text-4xl font-extrabold">
                  {formatKz(result.monthlyPayment)}
                </p>
                <p className="mt-1 text-xs text-primary-foreground/70">
                  {months} meses · taxa {annualRate}% / ano
                </p>

                <dl className="mt-6 space-y-3 border-t border-primary-foreground/15 pt-4 text-sm">
                  <div className="flex justify-between gap-4">
                    <dt className="text-primary-foreground/70">Valor financiado</dt>
                    <dd className="font-medium">{formatKz(financedAmount)}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-primary-foreground/70">Total de juros</dt>
                    <dd className="font-medium">{formatKz(result.totalInterest)}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-primary-foreground/70">Total a pagar</dt>
                    <dd className="font-medium">{formatKz(result.totalPayment)}</dd>
                  </div>
                </dl>

                <Button
                  variant="secondary"
                  className="mt-6 w-full"
                  nativeButton={false}
                  render={
                    <Link
                      to={`/checkout/${car.slug}?versao=${version.id}&cor=${car.colors[0]?.id ?? ""}`}
                    />
                  }
                >
                  <ShoppingCart className="size-4" />
                  Iniciar compra
                </Button>
              </div>

              <div className="mt-4 flex gap-2 rounded-lg border border-border bg-muted/40 p-4 text-xs text-muted-foreground">
                <Info className="mt-0.5 size-4 shrink-0" />
                <p>
                  Simulação meramente informativa. As condições reais de
                  financiamento dependem de análise e aprovação da instituição
                  financeira. Os valores são exemplos fictícios.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </PublicLayout>
  )
}
