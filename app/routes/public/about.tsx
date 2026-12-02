import { Link } from "react-router"
import {
  ArrowRight,
  Banknote,
  Car,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  Users,
} from "lucide-react"
import { PublicLayout } from "~/components/layout/PublicLayout"
import { PageHeader } from "~/components/shared/PageHeader"
import { PublicErrorBoundary } from "~/components/shared/PublicErrorBoundary"
import { Section, SectionHeader } from "~/components/shared/Section"
import { Button } from "~/components/ui/button"
import { APP_CONFIG } from "~/lib/constants"
import { pageMeta } from "~/lib/meta"

export { PublicErrorBoundary as ErrorBoundary }

export function meta() {
  return pageMeta({
    title: "Sobre nós | Hyundai Angola",
    description:
      "Conheça a proposta da Hyundai Angola: catálogo de veículos, compra online acompanhada e rede de concessionários em Angola.",
  })
}

const VALUES = [
  {
    icon: ShieldCheck,
    title: "Confiança",
    description:
      "Informação clara sobre modelos, versões, preços e disponibilidade antes de qualquer decisão.",
  },
  {
    icon: Users,
    title: "Proximidade",
    description:
      "Acompanhamento pela equipa e pelos concessionários ao longo de todo o processo.",
  },
  {
    icon: Car,
    title: "Mobilidade",
    description:
      "Uma gama pensada para a cidade, a família e as estradas de Angola.",
  },
  {
    icon: Banknote,
    title: "Transparência",
    description:
      "Processo de compra online com estados de pedido e instruções de pagamento visíveis.",
  },
]

export default function AboutPage() {
  return (
    <PublicLayout>
      <div className="section-padding">
        <div className="container-main space-y-12">
          <PageHeader
            title="Sobre a Hyundai Angola"
            description="Esta aplicação demonstra uma experiência digital de compra de veículos para o mercado angolano. Todos os dados, contactos e imagens são provisórios e fictícios."
          />

          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-center">
            <div className="space-y-4">
              <h2 className="heading-2">
                Uma forma mais simples de escolher e comprar
              </h2>
              <p className="text-muted-foreground">
                A plataforma reúne o catálogo de veículos, a comparação de
                modelos, a simulação de financiamento e o pedido de compra num
                único percurso. O cliente pode explorar a gama sem iniciar
                sessão e criar conta apenas quando decide avançar.
              </p>
              <p className="text-muted-foreground">
                A compra é simulada através de transferência bancária. O pedido
                fica associado à conta do cliente, que pode acompanhar o estado
                e enviar o comprovativo. Nenhum pagamento real é processado
                nesta fase.
              </p>
              <ul className="grid gap-2 text-sm sm:grid-cols-2">
                {[
                  "Catálogo com filtros e comparação",
                  "Marcação de test drive online",
                  "Simulador de prestação mensal",
                  "Área de cliente e acompanhamento",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {[
                { value: "9", label: "modelos no catálogo" },
                { value: "4", label: "províncias com rede" },
                { value: "4", label: "passos até à entrega" },
                { value: "100%", label: "processo acompanhado" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border border-border bg-card p-5 text-center"
                >
                  <p className="font-heading text-3xl font-extrabold text-primary">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <Section className="py-0">
            <SectionHeader
              label="Valores"
              title="O que orienta esta experiência"
              description="Princípios aplicados à informação, aos formulários e ao acompanhamento do pedido."
            />
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
              {VALUES.map(({ icon: Icon, title, description }) => (
                <div
                  key={title}
                  className="flex flex-col gap-3 rounded-xl border border-border bg-card p-6"
                >
                  <div className="flex size-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="size-5" />
                  </div>
                  <h3 className="font-heading text-lg font-semibold">{title}</h3>
                  <p className="text-sm text-muted-foreground">{description}</p>
                </div>
              ))}
            </div>
          </Section>

          <div className="rounded-xl border border-border bg-muted/30 p-6">
            <h2 className="font-heading text-lg font-semibold">
              Nota importante
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              A Hyundai Angola aqui apresentada é uma demonstração técnica. Não
              são usados logótipos ou fotografias oficiais da marca. Os dados de
              exemplo, incluindo preços, IBAN, moradas e pessoas, são fictícios.
              Para contactos de demonstração: {APP_CONFIG.supportPhone} ·{" "}
              {APP_CONFIG.supportEmail}.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Button
                nativeButton={false}
                render={<Link to="/carros" />}
              >
                Explorar catálogo
                <ArrowRight className="size-4" />
              </Button>
              <Button
                variant="outline"
                nativeButton={false}
                render={<Link to="/concessionarios" />}
              >
                <MapPin className="size-4" />
                Ver concessionários
              </Button>
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  )
}
