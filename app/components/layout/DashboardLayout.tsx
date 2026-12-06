import { Fragment } from "react"
import { Link, useLocation } from "react-router"
import { ArrowLeft } from "lucide-react"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "~/components/ui/breadcrumb"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "~/components/ui/sidebar"
import { Separator } from "~/components/ui/separator"
import { Logo } from "~/components/shared/Logo"
import { RouteProgress } from "~/components/shared/RouteProgress"

export interface DashboardNavItem {
  label: string
  href: string
  icon: React.ComponentType<{ className?: string }>
}

interface DashboardLayoutProps {
  areaLabel: string
  items: DashboardNavItem[]
  children: React.ReactNode
  headerActions?: React.ReactNode
}

/**
 * Layout com barra lateral para Área de Cliente e Administração.
 * Colapsa automaticamente para Sheet no telemóvel.
 */
export function DashboardLayout({
  areaLabel,
  items,
  children,
  headerActions,
}: DashboardLayoutProps) {
  const { pathname } = useLocation()
  const rootItem = items[0]
  const rootHref = rootItem?.href ?? "/"

  const matchedItem = items
    .filter(
      (item) =>
        item.href !== rootHref &&
        (pathname === item.href || pathname.startsWith(`${item.href}/`))
    )
    .sort((a, b) => b.href.length - a.href.length)[0]

  const breadcrumbItems: { label: string; href?: string }[] = [
    { label: "Início", href: "/" },
    { label: areaLabel, href: rootHref },
  ]

  if (matchedItem) {
    breadcrumbItems.push({ label: matchedItem.label, href: matchedItem.href })
    if (pathname !== matchedItem.href) {
      breadcrumbItems.push({
        label:
          matchedItem.href === "/conta/pedidos"
            ? "Detalhe do pedido"
            : "Detalhe",
      })
    }
  }

  return (
    <SidebarProvider>
      <RouteProgress />
      <a
        href="#conteudo-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
      >
        Saltar para o conteúdo principal
      </a>
      <Sidebar collapsible="icon">
        <SidebarHeader className="border-b border-sidebar-border px-4 py-3">
          <Logo size="sm" />
        </SidebarHeader>

        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>{areaLabel}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {items.map((item) => {
                  const Icon = item.icon
                  const isActive =
                    pathname === item.href ||
                    (item.href !== "/conta" &&
                      item.href !== "/admin" &&
                      pathname.startsWith(item.href + "/"))

                  return (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        isActive={isActive}
                        tooltip={item.label}
                        render={<Link to={item.href} />}
                      >
                        <Icon className="size-4" />
                        <span>{item.label}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter className="border-t border-sidebar-border p-2">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="Voltar ao site" render={<Link to="/" />}>
                <ArrowLeft className="size-4" />
                <span>Voltar ao site</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset>
        <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-border bg-background px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <SidebarTrigger className="size-11" aria-label="Alternar barra lateral" />
            <Separator orientation="vertical" className="h-4" />
            <Breadcrumb className="min-w-0">
              <BreadcrumbList className="flex-nowrap overflow-hidden">
                {breadcrumbItems.map((item, index) => {
                  const isLast = index === breadcrumbItems.length - 1

                  return (
                    <Fragment key={`${item.label}-${index}`}>
                      <BreadcrumbItem className="shrink-0">
                        {isLast || !item.href ? (
                          <BreadcrumbPage className="truncate">
                            {item.label}
                          </BreadcrumbPage>
                        ) : (
                          <BreadcrumbLink
                            render={<Link to={item.href} />}
                            className="truncate"
                          >
                            {item.label}
                          </BreadcrumbLink>
                        )}
                      </BreadcrumbItem>
                      {!isLast && (
                        <BreadcrumbSeparator className="hidden sm:block" />
                      )}
                    </Fragment>
                  )
                })}
              </BreadcrumbList>
            </Breadcrumb>
          </div>
          {headerActions && <div className="flex items-center gap-2">{headerActions}</div>}
        </header>

        <main id="conteudo-principal" tabIndex={-1} className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  )
}
