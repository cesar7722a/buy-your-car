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

export function AdminLayout({ user, children }: AdminLayoutProps) {
  return (
    <DashboardLayout
      areaLabel="Administração"
      items={ADMIN_NAV}
      headerActions={<SessionHeaderActions user={user} />}
    >
      {children}
    </DashboardLayout>
  )
}
