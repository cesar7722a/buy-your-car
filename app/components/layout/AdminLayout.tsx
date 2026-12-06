import {
  Boxes,
  Building2,
  CalendarDays,
  Car,
  FileText,
  LayoutDashboard,
  MessageSquare,
  Settings,
  ShoppingBag,
  UserCog,
  Users,
} from "lucide-react"
import {
  DashboardLayout,
  type DashboardNavItem,
} from "~/components/layout/DashboardLayout"
import { SessionHeaderActions } from "~/components/layout/SessionHeaderActions"
import { ActionToast } from "~/components/shared/ActionToast"
import type { SessionUser } from "~/types"

const ADMIN_NAV: DashboardNavItem[] = [
  { label: "Resumo", href: "/admin", icon: LayoutDashboard },
  { label: "Veículos", href: "/admin/veiculos", icon: Car },
  { label: "Stock", href: "/admin/stock", icon: Boxes },
  { label: "Pedidos", href: "/admin/pedidos", icon: ShoppingBag },
  { label: "Test drives", href: "/admin/test-drives", icon: CalendarDays },
  { label: "Mensagens", href: "/admin/mensagens", icon: MessageSquare },
  { label: "Clientes", href: "/admin/clientes", icon: Users },
  { label: "Utilizadores", href: "/admin/utilizadores", icon: UserCog },
  { label: "Concessionários", href: "/admin/concessionarios", icon: Building2 },
  { label: "Conteúdo", href: "/admin/conteudo", icon: FileText },
  { label: "Definições", href: "/admin/definicoes", icon: Settings },
]

interface AdminLayoutProps {
  user: SessionUser
  children: React.ReactNode
}

const OPERATOR_NAV_HREFS = new Set([
  "/admin/pedidos",
  "/admin/test-drives",
  "/admin/mensagens",
])

export function AdminLayout({ user, children }: AdminLayoutProps) {
  const items =
    user.role === "operator"
      ? ADMIN_NAV.filter((item) => OPERATOR_NAV_HREFS.has(item.href))
      : ADMIN_NAV

  return (
    <DashboardLayout
      areaLabel="Administração"
      items={items}
      headerActions={<SessionHeaderActions user={user} />}
    >
      <ActionToast />
      {children}
    </DashboardLayout>
  )
}
