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
    title: "Política de privacidade | Hyundai Angola",
    description:
      "Política de privacidade provisória da demonstração da Hyundai Angola. Saiba que dados são recolhidos e para que finalidades.",
  })
}

const SECTIONS = [
  {
    title: "1. Responsável pelo tratamento",
    paragraphs: [
      `Esta aplicação de demonstração é operada pela equipa do projecto Hyundai Angola. Contacto para questões de privacidade: ${APP_CONFIG.supportEmail}.`,
      "Os dados tratados nesta fase são fictícios ou fornecidos voluntariamente pelo utilizador para testar os fluxos da aplicação.",
    ],
  },
  {
    title: "2. Dados recolhidos",
    paragraphs: [
      "Nome, email, telemóvel, província e morada, quando fornecidos em formulários de contacto, test drive, pós-venda ou criação de conta.",
      "Dados de utilização necessários ao funcionamento da aplicação, como preferências de navegação e estado da sessão.",
    ],
  },
  {
    title: "3. Finalidades",
    paragraphs: [
      "Responder a pedidos de contacto, gerir marcações de test drive e pós-venda, processar pedidos de compra simulados e permitir o acompanhamento na área de cliente.",
      "Melhorar a experiência de utilização e corrigir erros da aplicação.",
    ],
  },
  {
    title: "4. Fundamento e conservação",
    paragraphs: [
      "O tratamento baseia-se no consentimento do utilizador ao submeter cada formulário e no interesse legítimo em manter a aplicação funcional.",
      "Os dados de demonstração são conservados apenas durante o período necessário aos testes e podem ser reiniciados ou eliminados a qualquer momento.",
    ],
  },
  {
    title: "5. Partilha",
    paragraphs: [
      "Não são partilhados dados com terceiros para fins comerciais. Nesta fase, não existem integrações com serviços externos de pagamento, análise ou marketing.",
    ],
  },
  {
    title: "6. Direitos do utilizador",
    paragraphs: [
      "O utilizador pode solicitar acesso, correcção ou eliminação dos seus dados, bem como retirar o consentimento, através do contacto indicado acima.",
      "Por se tratar de uma demonstração, alguns pedidos podem implicar a reposição dos dados de exemplo.",
    ],
  },
  {
    title: "7. Cookies e sessão",
    paragraphs: [
      "A aplicação utiliza cookies estritamente necessários para manter a sessão autenticada. Não são usados cookies de publicidade ou de rastreamento.",
    ],
  },
  {
    title: "8. Segurança",
    paragraphs: [
      "São aplicadas medidas técnicas adequadas a uma demonstração. Ainda assim, nenhum sistema é totalmente seguro e não devem ser introduzidos dados pessoais sensíveis.",
    ],
  },
  {
    title: "9. Alterações",
    paragraphs: [
      "Esta política é provisória e será actualizada antes da entrada em produção, em articulação com os termos e condições definitivos.",
    ],
  },
]

export default function PrivacyPage() {
  return (
    <PublicLayout>
      <div className="section-padding">
        <div className="container-main max-w-3xl space-y-8">
          <PageHeader
            title="Política de privacidade"
            description="Documento provisório de demonstração. Descreve, de forma simplificada, como os dados são tratados nesta aplicação."
          />

          <div className="flex gap-3 rounded-lg border border-accent/30 bg-accent/5 p-4 text-sm">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-accent" />
            <p>
              <strong>Documento provisório.</strong> Esta política será
              substituída pela versão legal definitiva antes da entrada em
              produção.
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
            <Button nativeButton={false} render={<Link to="/termos" />}>
              Termos e condições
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
