import * as React from "react"
import { Form, Link, useLocation, useRouteLoaderData } from "react-router"
import { Menu, ChevronDown, LogOut } from "lucide-react"
import { cn } from "cn"
import { Button } from "~/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "~/components/ui/sheet"
import { Logo } from "~/components/shared/Logo"
import {
  dashboardLabelForRole,
  dashboardPathForRole,
} from "~/lib/auth"
import type { loader as rootLoader } from "~/root"

interface NavItem {
  label: string
  href: string
  children?: { label: string; href: string }[]
}

const NAV_ITEMS: NavItem[] = [
  { label: "Veículos", href: "/carros" },
  { label: "Comparar", href: "/comparar" },
  { label: "Simulador", href: "/simulador" },
  { label: "Test Drive", href: "/test-drive" },
  {
    label: "Empresa",
    href: "/sobre",
    children: [
      { label: "Sobre nós", href: "/sobre" },
      { label: "Concessionários", href: "/concessionarios" },
      { label: "Pós-venda", href: "/pos-venda" },
      { label: "FAQ", href: "/faq" },
    ],
  },
  { label: "Contacto", href: "/contacto" },
]

function NavLink({ item }: { item: NavItem }) {
  const { pathname } = useLocation()
  const menuId = React.useId()
  const [open, setOpen] = React.useState(false)
  const isActive = pathname === item.href || pathname.startsWith(item.href + "/")

  if (!item.children) {
    return (
      <Link
        to={item.href}
        aria-current={isActive ? "page" : undefined}
        className={cn(
          "relative flex min-h-11 items-center px-3 py-2 text-sm font-medium transition-colors hover:text-primary focus-visible:rounded-md",
          isActive ? "text-primary" : "text-foreground/80"
        )}
      >
        {item.label}
        {isActive && (
          <span className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-accent" />
        )}
      </Link>
    )
  }

  return (
    <div
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onKeyDown={(event) => {
        if (event.key === "Escape") setOpen(false)
      }}
      onBlur={(event) => {
        const nextTarget = event.relatedTarget
        if (!(nextTarget instanceof Node) || !event.currentTarget.contains(nextTarget)) {
          setOpen(false)
        }
      }}
    >
      <button
        type="button"
        className="flex min-h-11 items-center gap-1 px-3 py-2 text-sm font-medium text-foreground/80 transition-colors hover:text-primary"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((value) => !value)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown") {
            event.preventDefault()
            setOpen(true)
          }
        }}
      >
        {item.label}
        <ChevronDown className={cn("size-3.5 transition-transform", open && "rotate-180")} />
      </button>
      <div
        id={menuId}
        role="menu"
        className={cn(
          "absolute left-0 top-full z-50 min-w-[180px] rounded-lg border border-border bg-popover p-1 shadow-md",
          open ? "block" : "hidden"
        )}
      >
        {item.children.map((child) => (
          <Link
            key={child.href}
            to={child.href}
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex min-h-11 items-center rounded-md px-3 py-2 text-sm text-foreground/80 hover:bg-muted hover:text-primary"
          >
            {child.label}
          </Link>
        ))}
      </div>
    </div>
  )
}

/**
 * Cabeçalho fixo da área pública.
 * No telemóvel colapsa para um Sheet lateral.
 */
export function PublicHeader() {
  const [mobileOpen, setMobileOpen] = React.useState(false)
  const [scrolled, setScrolled] = React.useState(false)
  const user = useRouteLoaderData<typeof rootLoader>("root")?.user

  // Sombra ao fazer scroll
  React.useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 8)
    window.addEventListener("scroll", handler, { passive: true })
    return () => window.removeEventListener("scroll", handler)
  }, [])

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-40 border-b bg-background/95 backdrop-blur-sm transition-shadow",
          scrolled ? "shadow-sm border-border" : "border-transparent"
        )}
      >
        <div className="container-main flex h-16 items-center justify-between gap-4">
          <Logo size="md" />

          {/* Navegação desktop */}
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Navegação principal">
            {NAV_ITEMS.map((item) => (
              <NavLink key={item.href} item={item} />
            ))}
          </nav>

          {/* Acções */}
          <div className="flex items-center gap-2">
            {user ? (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  nativeButton={false}
                  render={<Link to={dashboardPathForRole(user.role)} />}
                  className="hidden min-h-11 sm:inline-flex"
                >
                  {dashboardLabelForRole(user.role)}
                </Button>
                <Form method="post" action="/sair">
                  <Button type="submit" variant="outline" size="sm" className="min-h-11">
                    <LogOut className="size-3.5" />
                    <span className="hidden sm:inline">Sair</span>
                  </Button>
                </Form>
              </>
            ) : (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  nativeButton={false}
                  render={<Link to="/entrar" />}
                  className="hidden min-h-11 sm:inline-flex"
                >
                  Entrar
                </Button>
                <Button
                  size="sm"
                  nativeButton={false}
                  render={<Link to="/registar" />}
                  className="min-h-11"
                >
                  Criar conta
                </Button>
              </>
            )}

            {/* Botão menu mobile */}
            <button
              className="flex size-11 items-center justify-center rounded-md text-foreground hover:bg-muted lg:hidden"
              aria-label="Abrir menu"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen(true)}
            >
              <Menu className="size-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Offset do header fixo */}
      <div className="h-16" aria-hidden />

      {/* Menu mobile em Sheet */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-80 p-0">
          <SheetHeader className="border-b border-border px-6 py-4">
            <SheetTitle className="sr-only">Menu de navegação</SheetTitle>
            <Logo size="md" />
          </SheetHeader>
          <nav className="flex flex-col gap-1 p-4" aria-label="Navegação mobile">
            {NAV_ITEMS.flatMap((item) =>
              item.children
                ? [
                    <span
                      key={`label-${item.href}`}
                      className="mt-3 mb-1 px-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground"
                    >
                      {item.label}
                    </span>,
                    ...item.children.map((child) => (
                      <Link
                        key={child.href}
                        to={child.href}
                        onClick={() => setMobileOpen(false)}
                        className="flex min-h-11 items-center rounded-md px-3 py-2.5 text-sm font-medium text-foreground/80 hover:bg-muted hover:text-primary"
                      >
                        {child.label}
                      </Link>
                    )),
                  ]
                : [
                    <Link
                      key={item.href}
                      to={item.href}
                      onClick={() => setMobileOpen(false)}
                      className="flex min-h-11 items-center rounded-md px-3 py-2.5 text-sm font-medium text-foreground/80 hover:bg-muted hover:text-primary"
                    >
                      {item.label}
                    </Link>,
                  ]
            )}
          </nav>
          <div className="space-y-2 border-t border-border p-4">
            {user ? (
              <>
                <p className="px-3 text-sm text-muted-foreground">
                  Sessão iniciada como <strong className="text-foreground">{user.name}</strong>
                </p>
                <Button
                  variant="outline"
                  className="min-h-11 w-full"
                  nativeButton={false}
                  render={
                    <Link
                      to={dashboardPathForRole(user.role)}
                      onClick={() => setMobileOpen(false)}
                    />
                  }
                >
                  {dashboardLabelForRole(user.role)}
                </Button>
                <Form method="post" action="/sair">
                  <Button type="submit" variant="outline" className="min-h-11 w-full">
                    <LogOut className="size-4" />
                    Terminar sessão
                  </Button>
                </Form>
              </>
            ) : (
              <>
                <Button
                  variant="outline"
                  className="min-h-11 w-full"
                  nativeButton={false}
                  render={<Link to="/entrar" onClick={() => setMobileOpen(false)} />}
                >
                  Entrar
                </Button>
                <Button
                  className="min-h-11 w-full"
                  nativeButton={false}
                  render={<Link to="/registar" onClick={() => setMobileOpen(false)} />}
                >
                  Criar conta
                </Button>
              </>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </>
  )
}
