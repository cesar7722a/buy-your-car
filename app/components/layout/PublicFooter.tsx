import { Link } from "react-router"
import { Mail, MapPin, Phone } from "lucide-react"
import { Logo } from "~/components/shared/Logo"
import { Separator } from "~/components/ui/separator"
import { APP_CONFIG } from "~/lib/constants"

const FOOTER_LINKS = {
  vehicles: [
    { label: "Catálogo completo", href: "/carros" },
    { label: "Comparar modelos", href: "/comparar" },
    { label: "Simulador de crédito", href: "/simulador" },
    { label: "Agendar Test Drive", href: "/test-drive" },
  ],
  company: [
    { label: "Sobre a Hyundai Angola", href: "/sobre" },
    { label: "Concessionários", href: "/concessionarios" },
    { label: "Serviço pós-venda", href: "/pos-venda" },
    { label: "Perguntas frequentes", href: "/faq" },
  ],
  legal: [
    { label: "Termos e condições", href: "/termos" },
    { label: "Política de privacidade", href: "/privacidade" },
    { label: "Contacte-nos", href: "/contacto" },
  ],
} as const

/**
 * Rodapé completo da área pública.
 */
export function PublicFooter() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="border-t border-border bg-primary text-primary-foreground">
      <div className="container-main py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Marca e contactos */}
          <div className="space-y-4">
            <Logo size="md" variant="light" />
            <p className="text-sm leading-relaxed text-primary-foreground/75">
              Mobilidade fiável, tecnologia e assistência oficial em todo o território angolano.
            </p>
            <ul className="space-y-2.5 text-sm text-primary-foreground/80">
              <li className="flex items-center gap-2">
                <MapPin className="size-4 shrink-0 text-accent" aria-hidden="true" />
                <span>{APP_CONFIG.headquarters}</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="size-4 shrink-0 text-accent" aria-hidden="true" />
                <a
                  href={`tel:${APP_CONFIG.supportPhone.replace(/\s+/g, "")}`}
                  className="inline-flex min-h-11 items-center hover:text-primary-foreground hover:underline"
                >
                  {APP_CONFIG.supportPhone}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="size-4 shrink-0 text-accent" aria-hidden="true" />
                <a
                  href={`mailto:${APP_CONFIG.supportEmail}`}
                  className="inline-flex min-h-11 items-center hover:text-primary-foreground hover:underline"
                >
                  {APP_CONFIG.supportEmail}
                </a>
              </li>
            </ul>
          </div>

          {/* Veículos */}
          <div className="space-y-3">
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-primary-foreground">
              Veículos
            </h3>
            <ul className="space-y-2 text-sm text-primary-foreground/75">
              {FOOTER_LINKS.vehicles.map((link) => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className="inline-flex min-h-11 items-center transition-colors hover:text-primary-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Empresa */}
          <div className="space-y-3">
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-primary-foreground">
              Empresa
            </h3>
            <ul className="space-y-2 text-sm text-primary-foreground/75">
              {FOOTER_LINKS.company.map((link) => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className="inline-flex min-h-11 items-center transition-colors hover:text-primary-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Apoio e legal */}
          <div className="space-y-3">
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-primary-foreground">
              Suporte & Legal
            </h3>
            <ul className="space-y-2 text-sm text-primary-foreground/75">
              {FOOTER_LINKS.legal.map((link) => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className="inline-flex min-h-11 items-center transition-colors hover:text-primary-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <Separator className="my-10 bg-primary-foreground/15" />

        <div className="flex flex-col items-center justify-between gap-4 text-xs text-primary-foreground/65 sm:flex-row">
          <p>
            &copy; {currentYear} {APP_CONFIG.name}. Todos os direitos reservados.
          </p>
          <p>Preços em Kwanzas (AOA). Dados e valores de exemplo fictícios.</p>
        </div>
      </div>
    </footer>
  )
}
