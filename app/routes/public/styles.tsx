import { AlertCircle, CheckCircle2, Info, Search } from "lucide-react"
import { PublicLayout } from "~/components/layout/PublicLayout"
import { CarCard } from "~/components/cars/CarCard"
import { EmptyState } from "~/components/shared/EmptyState"
import { ErrorState } from "~/components/shared/ErrorState"
import { Logo } from "~/components/shared/Logo"
import { PageHeader } from "~/components/shared/PageHeader"
import { PriceTag } from "~/components/shared/PriceTag"
import { Section, SectionHeader } from "~/components/shared/Section"
import { StatusBadge, type GenericStatus, type OrderStatus } from "~/components/shared/StatusBadge"
import { Alert, AlertDescription, AlertTitle } from "~/components/ui/alert"
import { Badge } from "~/components/ui/badge"
import { Button } from "~/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card"
import { Input } from "~/components/ui/input"
import { Label } from "~/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select"
import { Separator } from "~/components/ui/separator"
import { Skeleton } from "~/components/ui/skeleton"
import { Textarea } from "~/components/ui/textarea"

export function meta() {
  return [
    { title: "Sistema de Design | Hyundai Angola" },
    { name: "description", content: "Guia temporário de estilos e tokens visuais da Hyundai Angola." },
  ]
}

const COLOR_TOKENS = [
  { name: "Primária", token: "--primary", swatchClass: "bg-primary text-primary-foreground" },
  { name: "Acento", token: "--accent", swatchClass: "bg-accent text-accent-foreground" },
  { name: "Fundo", token: "--background", swatchClass: "bg-background text-foreground border border-border" },
  { name: "Superfície", token: "--secondary", swatchClass: "bg-secondary text-secondary-foreground border border-border" },
  { name: "Borda", token: "--border", swatchClass: "bg-border text-foreground" },
  { name: "Texto principal", token: "--foreground", swatchClass: "bg-foreground text-background" },
  { name: "Texto secundário", token: "--muted-foreground", swatchClass: "bg-muted-foreground text-background" },
  { name: "Sucesso", token: "--success", swatchClass: "bg-success text-success-foreground" },
  { name: "Aviso", token: "--warning", swatchClass: "bg-warning text-warning-foreground" },
  { name: "Erro", token: "--destructive", swatchClass: "bg-destructive text-destructive-foreground" },
  { name: "Informação", token: "--info", swatchClass: "bg-info text-info-foreground" },
] as const

const ORDER_STATUSES: OrderStatus[] = [
  "created",
  "awaiting_payment",
  "proof_submitted",
  "payment_confirmed",
  "ready_for_delivery",
  "completed",
  "rejected",
  "cancelled",
]

const GENERIC_STATUSES: GenericStatus[] = ["active", "inactive", "draft", "archived"]

const SHAPE_TOKENS = [
  { name: "Botões e campos", value: "8 px", radiusClass: "rounded-md" },
  { name: "Raio base", value: "10 px", radiusClass: "rounded-lg" },
  { name: "Cartões", value: "12 px", radiusClass: "rounded-xl" },
] as const

export default function StylesPage() {
  return (
    <PublicLayout>
      <Section>
        <PageHeader
          title="Sistema de Design — Hyundai Angola"
          description="Página temporária para validação de tokens, tipografia, componentes base e estados (a remover na Parte 9)."
        >
          <Badge variant="outline">Rota temporária /estilos</Badge>
        </PageHeader>

        <div className="space-y-16">
          {/* ── Marca & Cores ────────────────────────────────────────────── */}
          <div className="space-y-6">
            <SectionHeader
              label="Identidade"
              title="Logótipo e Paleta de Cores"
              description="Modo claro exclusivo. Azul-marinho institucional, ciano de destaque e superfícies neutras."
            />
            <div className="flex flex-wrap items-center gap-8 rounded-xl border border-border bg-card p-6">
              <Logo size="sm" />
              <Logo size="md" />
              <Logo size="lg" />
              <div className="rounded-lg bg-primary p-4">
                <Logo size="md" variant="light" />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-6">
              {COLOR_TOKENS.map((item) => (
                <div key={item.token} className="overflow-hidden rounded-xl border border-border bg-card">
                  <div className={`flex h-20 items-end p-3 text-xs font-medium ${item.swatchClass}`}>
                    {item.token}
                  </div>
                  <div className="p-3">
                    <p className="text-sm font-semibold text-foreground">{item.name}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <Separator />

          {/* ── Tipografia ──────────────────────────────────────────────── */}
          <div className="space-y-6">
            <SectionHeader
              label="Tipografia"
              title="Manrope & Inter"
              description="Escala fluida com clamp() nos títulos (Manrope 700/800) e texto base de 16 px (Inter)."
            />
            <Card>
              <CardContent className="space-y-4 pt-6">
                <p className="heading-display">Display — Mobilidade para Angola</p>
                <p className="heading-1">Título 1 — Conheça a gama completa</p>
                <p className="heading-2">Título 2 — Compra simples por transferência</p>
                <p className="heading-3">Título 3 — Atendimento nos concessionários</p>
                <p className="text-base leading-relaxed text-foreground">
                  Corpo (16 px) — Agende o seu test drive ou solicite uma simulação personalizada em
                  Luanda, Benguela ou Huíla com total transparência.
                </p>
                <p className="text-sm text-muted-foreground">
                  Texto secundário — Valores indicativos em kwanzas (AOA). Sujeito a confirmação de stock.
                </p>
                <div className="pt-2">
                  <PriceTag amount={28500000} prefix="desde" size="xl" />
                </div>
              </CardContent>
            </Card>
          </div>

          <Separator />

          {/* ── Forma & Espaçamento ─────────────────────────────────────── */}
          <div className="space-y-6">
            <SectionHeader
              label="Forma & Espaçamento"
              title="Raios, sombras e alvos de toque"
              description="Raio base de 10 px, cartões de 12 px, botões e campos de 8 px. Contentor máximo de 1280 px, secções entre 64 e 96 px e alvos de toque a partir de 44 px."
            />
            <div className="grid gap-4 sm:grid-cols-3">
              {SHAPE_TOKENS.map((item) => (
                <div
                  key={item.name}
                  className={`flex h-28 flex-col justify-between border border-border bg-card p-4 shadow-sm ${item.radiusClass}`}
                >
                  <span className="text-sm font-semibold text-foreground">{item.name}</span>
                  <span className="text-xs text-muted-foreground">{item.value}</span>
                </div>
              ))}
            </div>
            <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-foreground">Alvo de toque</p>
                <p className="text-xs text-muted-foreground">Mínimo de 44 px em botões e campos.</p>
              </div>
              <Button size="sm">Acção de exemplo</Button>
            </div>
          </div>

          <Separator />

          {/* ── Botões e Badges ─────────────────────────────────────────── */}
          <div className="space-y-6">
            <SectionHeader label="Acções & Etiquetas" title="Botões e Badges" />
            <Card>
              <CardContent className="space-y-6 pt-6">
                <div className="flex flex-wrap items-center gap-3">
                  <Button>Primário</Button>
                  <Button variant="secondary">Secundário</Button>
                  <Button variant="outline">Contorno</Button>
                  <Button variant="ghost">Discreto</Button>
                  <Button variant="destructive">Eliminar</Button>
                  <Button variant="link">Ligação</Button>
                  <Button disabled>Desactivado</Button>
                </div>

                <Separator />

                <div className="flex flex-wrap items-center gap-2">
                  {ORDER_STATUSES.map((status) => (
                    <StatusBadge key={status} status={status} />
                  ))}
                  {GENERIC_STATUSES.map((status) => (
                    <StatusBadge key={status} status={status} />
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <Separator />

          {/* ── Formulários ─────────────────────────────────────────────── */}
          <div className="space-y-6">
            <SectionHeader label="Formulários" title="Campos e Selecção" />
            <Card>
              <CardHeader>
                <CardTitle>Exemplo de campos</CardTitle>
                <CardDescription>Alvos de toque confortáveis e rótulos claros.</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-6 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="style-name">Nome completo</Label>
                  <Input id="style-name" placeholder="Ex.: Manuel dos Santos" className="min-h-11" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="style-phone">Telemóvel</Label>
                  <Input id="style-phone" type="tel" placeholder="+244 923 000 000" className="min-h-11" />
                </div>

                <div className="space-y-2">
                  <Label>Concessionário</Label>
                  <Select defaultValue="luanda-sul">
                    <SelectTrigger className="min-h-11 w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="luanda-sul">Luanda Sul — Talatona</SelectItem>
                      <SelectItem value="luanda-centro">Luanda Centro — Maianga</SelectItem>
                      <SelectItem value="benguela">Benguela — Lobito</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="style-notes">Observações</Label>
                  <Textarea id="style-notes" placeholder="Escreva a sua mensagem..." />
                </div>
              </CardContent>
            </Card>
          </div>

          <Separator />

          {/* ── Cartões de Veículo ──────────────────────────────────────── */}
          <div className="space-y-6">
            <SectionHeader label="Catálogo" title="Cartão de Veículo" />
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              <CarCard
                slug="tucson-2026"
                name="Tucson 2.0 Elegance"
                category="SUV"
                basePrice={34900000}
                imageAlt="Ilustração provisória do Tucson"
              />
              <CarCard
                slug="creta-2026"
                name="Creta 1.5 Comfort"
                category="SUV Compacto"
                basePrice={23500000}
                imageAlt="Ilustração provisória do Creta"
              />
              <CarCard
                slug="grand-i10-2026"
                name="Grand i10 1.2"
                category="Citadino"
                basePrice={14800000}
                imageAlt="Ilustração provisória do Grand i10"
              />
            </div>
          </div>

          <Separator />

          {/* ── Estados ─────────────────────────────────────────────────── */}
          <div className="space-y-6">
            <SectionHeader
              label="Feedback"
              title="Estados de Carregamento, Vazio, Erro e Sucesso"
            />
            <div className="grid gap-6 md:grid-cols-2">
              <Alert>
                <Info className="size-4" />
                <AlertTitle>Informação</AlertTitle>
                <AlertDescription>
                  Os pedidos pagos por transferência bancária são validados em até 24 horas úteis.
                </AlertDescription>
              </Alert>

              <Alert className="border-success/40 bg-success/5 text-foreground">
                <CheckCircle2 className="size-4 text-success" />
                <AlertTitle>Operação concluída</AlertTitle>
                <AlertDescription>
                  O seu pedido de test drive foi registado com sucesso.
                </AlertDescription>
              </Alert>

              <Alert variant="destructive" className="md:col-span-2">
                <AlertCircle className="size-4" />
                <AlertTitle>Falha de validação</AlertTitle>
                <AlertDescription>
                  Verifique os campos obrigatórios antes de submeter o formulário.
                </AlertDescription>
              </Alert>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Carregamento</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Skeleton className="aspect-[4/3] w-full rounded-lg" />
                  <Skeleton className="h-5 w-2/3" />
                  <Skeleton className="h-4 w-1/2" />
                </CardContent>
              </Card>

              <EmptyState
                title="Nenhum veículo encontrado"
                description="Ajuste os filtros de pesquisa para ver outros modelos disponíveis."
                icon={<Search className="size-7" />}
              >
                <Button variant="outline" size="sm">
                  Limpar filtros
                </Button>
              </EmptyState>

              <ErrorState
                title="Erro ao carregar catálogo"
                description="Não foi possível obter a lista de veículos de momento."
                onRetry={() => undefined}
              />
            </div>
          </div>
        </div>
      </Section>
    </PublicLayout>
  )
}
