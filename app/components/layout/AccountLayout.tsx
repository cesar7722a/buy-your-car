import {
  CalendarDays,
  Heart,
  LayoutDashboard,
  Package,
  UserRound,
} from "lucide-react"
import {
  DashboardLayout,
  type DashboardNavItem,
} from "~/components/layout/DashboardLayout"
import { SessionHeaderActions } from "~/components/layout/SessionHeaderActions"
import type { SessionUser } from "~/types"

const ACCOUNT_NAV: DashboardNavItem[] = [
  { label: "Resumo", href: "/conta", icon: LayoutDashboard },
  { label: "Pedidos", href: "/conta/pedidos", icon: Package },
  { label: "Test drives", href: "/conta/test-drives", icon: CalendarDays },
  { label: "Favoritos", href: "/conta/favoritos", icon: Heart },
  { label: "Perfil", href: "/conta/perfil", icon: UserRound },
]

interface AccountLayoutProps {
  user: SessionUser
  children: React.ReactNode
}

export function AccountLayout({ user, children }: AccountLayoutProps) {
  return (
    <DashboardLayout
      areaLabel="Área de Cliente"
      items={ACCOUNT_NAV}
      headerActions={<SessionHeaderActions user={user} />}
    >
      {children}
    </DashboardLayout>
  )
}
