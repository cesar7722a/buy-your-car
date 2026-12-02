import type { Route } from "./+types/faq"
import { PublicLayout } from "~/components/layout/PublicLayout"
import { PageHeader } from "~/components/shared/PageHeader"
import { PublicErrorBoundary } from "~/components/shared/PublicErrorBoundary"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "~/components/ui/accordion"
import { pageMeta } from "~/lib/meta"
import { listFaq } from "~/services/content.server"

export { PublicErrorBoundary as ErrorBoundary }

export function meta() {
  return pageMeta({
    title: "Perguntas frequentes | Hyundai Angola",
    description:
      "Respostas sobre compra online, transferência bancária, test drives, garantia e pós-venda.",
  })
}

export async function loader() {
  return { faq: await listFaq() }
}

export default function FaqPage({ loaderData }: Route.ComponentProps) {
  const groups = loaderData.faq.reduce<Record<string, typeof loaderData.faq>>(
    (accumulator, item) => {
      accumulator[item.category] ??= []
      accumulator[item.category].push(item)
      return accumulator
    },
    {}
  )

  return (
    <PublicLayout>
      <div className="section-padding">
        <div className="container-main max-w-4xl">
          <PageHeader
            title="Perguntas frequentes"
            description="Informação de demonstração sobre compra, pagamento e acompanhamento do veículo."
          />

          <div className="space-y-10">
            {Object.entries(groups).map(([category, items]) => (
              <section key={category} className="space-y-3">
                <h2 className="font-heading text-xl font-semibold text-foreground">
                  {category}
                </h2>
                <Accordion
                  multiple
                  className="rounded-xl border border-border bg-card px-4"
                >
                  {items?.map((item) => (
                    <AccordionItem key={item.id} value={item.id}>
                      <AccordionTrigger className="min-h-11 py-4 text-base">
                        {item.question}
                      </AccordionTrigger>
                      <AccordionContent className="pb-4 text-muted-foreground">
                        {item.answer}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </section>
            ))}
          </div>
        </div>
      </div>
    </PublicLayout>
  )
}
