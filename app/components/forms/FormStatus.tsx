import type { ReactNode } from "react"
import { AlertCircle, CheckCircle2 } from "lucide-react"
import { cn } from "~/lib/utils"

interface FormErrorSummaryProps {
  message?: string | null
  errors?: Record<string, string>
  className?: string
}

export function FormErrorSummary({
  message,
  errors,
  className,
}: FormErrorSummaryProps) {
  const uniqueErrors = Array.from(
    new Set(
      Object.values(errors ?? {}).filter(
        (error): error is string => Boolean(error)
      )
    )
  )

  if (!message && uniqueErrors.length === 0) return null

  return (
    <div
      role="alert"
      className={cn(
        "flex gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive",
        className
      )}
    >
      <AlertCircle className="mt-0.5 size-4 shrink-0" />
      <div className="space-y-1">
        {message && <p className="font-medium">{message}</p>}
        {uniqueErrors.length > 0 && (
          <ul className="list-inside list-disc space-y-0.5">
            {uniqueErrors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

interface FormSuccessProps {
  title: string
  description?: string
  children?: ReactNode
  className?: string
}

export function FormSuccess({
  title,
  description,
  children,
  className,
}: FormSuccessProps) {
  return (
    <div
      role="status"
      className={cn(
        "flex flex-col items-start gap-3 rounded-xl border border-success/30 bg-success/5 p-6",
        className
      )}
    >
      <CheckCircle2 className="size-8 text-success" />
      <div>
        <p className="font-heading text-lg font-semibold text-foreground">
          {title}
        </p>
        {description && (
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      {children}
    </div>
  )
}
