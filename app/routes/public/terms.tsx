import { Link } from "react-router"
import { AlertTriangle } from "lucide-react"
import { PublicLayout } from "~/components/layout/PublicLayout"
import { PageHeader } from "~/components/shared/PageHeader"
import { PublicErrorBoundary } from "~/components/shared/PublicErrorBoundary"
import { Button } from "~/components/ui/button"
import { APP_CONFIG } from "~/lib/constants"
import { pageMeta } from "~/lib/meta"

export { PublicErrorBoundary as ErrorBoundary }

export function meta() {
  return pageMeta({
    title: "Termos e condições | Hyundai Angola",
    description:
      "Termos e condições provisórios da demonstração de compra online de veículos Hyundai em Angola.",
  })
}

const SECTIONS = [
  {
    title: "1. Objecto",
    paragraphs: [
      "Estes termos regulam a utilização desta aplicação de demonstração da Hyundai Angola, incluindo a consulta do catálogo, a comparação de modelos, a simulação de financiamento, a marcação de test drives e a submissão de pedidos de compra.",
      "A aplicação não processa pagamentos reais nem celebra contratos de compra e venda. Todos os dados apresentados são fictícios.",
    ],
  },
  {
    title: "2. Catálogo e informação",
    paragraphs: [
      "Modelos, versões, cores, equipamento, preços e disponibilidade são exemplos para demonstração e podem não corresponder à oferta comercial real.",
      "As imagens são activos provisórios. Não são utilizados logótipos ou fotografias oficiais da marca.",
    ],
  },
  {
    title: "3. Conta de cliente",
    paragraphs: [
      "A criação de conta permite guardar favoritos, submeter pedidos e acompanhar o respectivo estado. O cliente é responsável por manter as credenciais de acesso confidenciais.",
      "As contas de demonstração disponibilizadas destinam-se apenas a testes e não devem ser usadas com dados pessoais reais.",
    ],
  },
  {
    title: "4. Pedidos e pagamento simulado",
    paragraphs: [
      "O pedido de compra é submetido com os dados indicados pelo cliente. Após a submissão, é apresentada uma referência e instruções de transferência bancária fictícias.",
      "O comprovativo pode ser enviado na área de cliente. A validação do pagamento é simulada e não tem efeitos financeiros.",
    ],
  },
  {
    title: "5. Test drives e pós-venda",
    paragraphs: [
      "As marcações de test drive e de pós-venda são pedidos sujeitos a confirmação pelo concessionário seleccionado. A submissão não garante a disponibilidade da data ou do serviço.",
      "Os contactos e horários dos concessionários são fictícios.",
    ],
  },
  {
    title: "6. Responsabilidade",
    paragraphs: [
      "A aplicação é disponibilizada tal como está, para fins de demonstração. Não nos responsabilizamos por decisões tomadas com base em preços, condições ou informações simuladas.",
      "O cliente deve confirmar sempre as condições reais junto de um concessionário ou da entidade competente.",
    ],
  },
  {
    title: "7. Alterações",
    paragraphs: [
      "Estes termos são provisórios e podem ser alterados sem aviso prévio durante o desenvolvimento do projecto.",
    ],
  },
  {
    title: "8. Contacto",
    paragraphs: [
      `Para questões sobre esta demonstração: ${APP_CONFIG.supportEmail} · ${APP_CONFIG.supportPhone}.`,
    ],
  },
]

export default function TermsPage() {
  return (
    <PublicLayout>
      <div className="section-padding">
        <div className="container-main max-w-3xl space-y-8">
          <PageHeader
            title="Termos e condições"
            description="Documento provisório de demonstração. Não constitui um contrato nem reflecte necessariamente as condições comerciais reais."
          />

          <div className="flex gap-3 rounded-lg border border-accent/30 bg-accent/5 p-4 text-sm">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-accent" />
            <p>
              <strong>Documento provisório.</strong> Este texto será substituído
              pelos termos legais definitivos antes da entrada em produção.
            </p>
          </div>

          <div className="space-y-8">
            {SECTIONS.map((section) => (
              <section key={section.title} className="space-y-2">
                <h2 className="font-heading text-xl font-semibold text-foreground">
                  {section.title}
                </h2>
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph} className="text-sm text-muted-foreground">
                    {paragraph}
                  </p>
                ))}
              </section>
            ))}
          </div>

          <div className="flex flex-wrap gap-3 border-t border-border pt-6">
            <Button nativeButton={false} render={<Link to="/privacidade" />}>
              Política de privacidade
            </Button>
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link to="/contacto" />}
            >
              Falar connosco
            </Button>
          </div>
        </div>
      </div>
    </PublicLayout>
  )
}
