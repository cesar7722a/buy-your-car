import { cn } from "cn"
import { Badge } from "~/components/ui/badge"
import type { OrderStatus } from "~/types"

export type { OrderStatus }

export type GenericStatus = "active" | "inactive" | "draft" | "archived"

type StatusVariant = "default" | "secondary" | "destructive" | "outline"

interface StatusConfig {
  label: string
  variant: StatusVariant
  className?: string
}

const ORDER_STATUS_MAP: Record<OrderStatus, StatusConfig> = {
  created: {
    label: "Criado",
    variant: "outline",
    className: "text-muted-foreground",
  },
  awaiting_payment: {
    label: "A aguardar pagamento",
    variant: "secondary",
    className: "border-warning/50 bg-warning/10 text-warning",
  },
  proof_submitted: {
    label: "Comprovativo enviado",
    variant: "secondary",
    className: "border-info/50 bg-info/10 text-info",
  },
  payment_confirmed: {
    label: "Pagamento confirmado",
    variant: "secondary",
    className: "border-success/50 bg-success/10 text-success",
  },
  ready_for_delivery: {
    label: "Pronto para entrega",
    variant: "secondary",
    className: "border-accent/50 bg-accent/10 text-accent",
  },
  completed: {
    label: "Concluído",
    variant: "secondary",
    className: "border-success/40 bg-success/15 text-success",
  },
  rejected: {
    label: "Rejeitado",
    variant: "destructive",
  },
  cancelled: {
    label: "Cancelado",
    variant: "outline",
    className: "text-muted-foreground",
  },
}

const GENERIC_STATUS_MAP: Record<GenericStatus, StatusConfig> = {
  active:   { label: "Activo",    variant: "secondary", className: "bg-success/10 text-success border-success/40" },
  inactive: { label: "Inactivo",  variant: "outline" },
  draft:    { label: "Rascunho",  variant: "secondary", className: "bg-warning/10 text-warning border-warning/40" },
  archived: { label: "Arquivado", variant: "secondary" },
}

interface StatusBadgeProps {
  status: OrderStatus | GenericStatus
  className?: string
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config =
    (ORDER_STATUS_MAP as Record<string, StatusConfig>)[status] ??
    (GENERIC_STATUS_MAP as Record<string, StatusConfig>)[status] ??
    { label: status, variant: "outline" as StatusVariant }

  return (
    <Badge
      variant={config.variant}
      className={cn("whitespace-nowrap text-xs font-medium", config.className, className)}
    >
      {config.label}
    </Badge>
  )
}
