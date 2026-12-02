import type { Route } from "./+types/faq"
import { PublicLayout } from "~/components/layout/PublicLayout"
import { PageHeader } from "~/components/shared/PageHeader"
import { listFaq } from "~/services/content.server"

export function meta() {
  return [
    { title: "Perguntas frequentes | Hyundai Angola" },
    {
      name: "description",
      content:
        "Respostas sobre compra online, transferência bancária, test drives, garantia e pós-venda.",
    },
  ]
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
                <div className="space-y-2">
                  {items?.map((item) => (
                    <details
                      key={item.id}
                      className="group rounded-xl border border-border bg-card p-4"
                    >
                      <summary className="cursor-pointer list-none font-medium text-foreground marker:hidden">
                        {item.question}
                      </summary>
                      <p className="mt-3 text-sm text-muted-foreground">{item.answer}</p>
                    </details>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      </div>
    </PublicLayout>
  )
}
